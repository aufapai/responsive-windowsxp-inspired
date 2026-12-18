import { put } from '@vercel/blob';
import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const { filename, contentType, base64Data } = req.body || {};
    if (!filename || !contentType || !base64Data) {
      return sendJson(res, 400, { error: 'filename, contentType, and base64Data are required' });
    }
    if (!ALLOWED_TYPES.has(contentType)) {
      return sendJson(res, 400, { error: 'Format gambar harus JPG, PNG, WebP, GIF, atau AVIF' });
    }

    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength > MAX_BYTES) {
      return sendJson(res, 400, { error: 'Ukuran gambar maksimal 5MB' });
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const pathname = `portfolio/${Date.now()}-${safeName}`;

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return sendJson(res, 503, {
        error: 'Vercel Blob belum aktif (BLOB_READ_WRITE_TOKEN belum diatur di Vercel Environment Variables). Kamu tetap bisa paste URL gambar langsung.',
      });
    }

    const blob = await put(pathname, buffer, {
      access: 'public',
      contentType,
    });

    const sql = getSql();
    await sql`
      INSERT INTO media_assets (url, pathname, mime_type, size_bytes, uploaded_by)
      VALUES (${blob.url}, ${blob.pathname}, ${contentType}, ${buffer.byteLength}, ${admin.user_id})
    `;

    return sendJson(res, 201, { success: true, url: blob.url, pathname: blob.pathname });
  } catch (err) {
    return sendJson(res, 500, { error: 'Upload failed', detail: err.message });
  }
}
