import { del } from '@vercel/blob';
import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const type = String(req.query?.type || 'all').toLowerCase();
      const q = String(req.query?.q || '').trim().toLowerCase();

      const rows = await sql`
        SELECT id, url, pathname, mime_type, size_bytes, created_at
        FROM media_assets
        ORDER BY created_at DESC
        LIMIT 250
      `;

      const filtered = rows.filter((row) => {
        const mime = String(row.mime_type || '').toLowerCase();
        if (type === 'image' && !mime.startsWith('image/')) return false;
        if (type === 'video' && !mime.startsWith('video/')) return false;
        if (q) {
          const hay = `${row.pathname || ''} ${row.url || ''} ${mime}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      return sendJson(res, 200, filtered);
    }

    if (req.method === 'POST') {
      const { url, pathname, mime_type = 'application/octet-stream', size_bytes = 0 } = req.body || {};
      if (!url || !pathname) {
        return sendJson(res, 400, { error: 'url and pathname are required' });
      }
      const existing = await sql`SELECT id, url, pathname, mime_type, size_bytes, created_at FROM media_assets WHERE url = ${url} LIMIT 1`;
      if (existing.length > 0) {
        return sendJson(res, 200, existing[0]);
      }
      const inserted = await sql`
        INSERT INTO media_assets (url, pathname, mime_type, size_bytes, uploaded_by)
        VALUES (${url}, ${pathname}, ${mime_type}, ${Number(size_bytes) || 0}, ${admin.user_id})
        RETURNING id, url, pathname, mime_type, size_bytes, created_at
      `;
      return sendJson(res, 201, inserted[0]);
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (!id) return sendJson(res, 400, { error: 'Media id is required' });

      const rows = await sql`SELECT id, url FROM media_assets WHERE id = ${Number(id)} LIMIT 1`;
      if (rows.length === 0) {
        return sendJson(res, 404, { error: 'Media asset not found' });
      }

      if (process.env.BLOB_READ_WRITE_TOKEN && rows[0].url) {
        try {
          await del(rows[0].url);
        } catch (blobErr) {
          console.warn('Blob deletion skipped:', blobErr.message);
        }
      }

      await sql`DELETE FROM media_assets WHERE id = ${Number(id)}`;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Media API error', detail: err.message });
  }
}
