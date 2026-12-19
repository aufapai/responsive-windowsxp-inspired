import { put } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';
import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';

const ALLOWED_IMAGE_TYPES = [
  'image/webp',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/avif',
];
const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
];
const ALLOWED_TYPES = new Set([...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES]);
const MAX_BASE64_BYTES = 4 * 1024 * 1024; // 4MB safe under Vercel 4.5MB serverless limit
const MAX_CLIENT_VIDEO_BYTES = 25 * 1024 * 1024; // 25MB direct blob upload

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });

  const body = req.body || {};

  // Vercel Blob Client Direct Upload flow (for larger images & videos)
  if (body?.type === 'blob.generate-client-token' || body?.type === 'blob.upload-completed') {
    try {
      if (body.type === 'blob.generate-client-token') {
        const admin = await requireAdmin(req, res);
        if (!admin) return;
      }

      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        return sendJson(res, 503, {
          error: 'Vercel Blob belum aktif (BLOB_READ_WRITE_TOKEN belum diatur di Vercel Environment Variables).',
        });
      }

      const jsonResponse = await handleUpload({
        body,
        request: req,
        onBeforeGenerateToken: async () => ({
          allowedContentTypes: [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES],
          maximumSizeInBytes: MAX_CLIENT_VIDEO_BYTES,
          addRandomSuffix: true,
        }),
        onUploadCompleted: async ({ blob }) => {
          try {
            const sql = getSql();
            await sql`
              INSERT INTO media_assets (url, pathname, mime_type, size_bytes)
              VALUES (${blob.url}, ${blob.pathname}, ${blob.contentType || 'application/octet-stream'}, ${0})
            `;
          } catch (dbErr) {
            console.error('Failed to record client-uploaded blob:', dbErr.message);
          }
        },
      });
      return sendJson(res, 200, jsonResponse);
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Client upload failed' });
    }
  }

  // Standard Base64 upload (auto-compressed WebP images & small clips)
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const { filename, contentType, base64Data } = body;
    if (!filename || !contentType || !base64Data) {
      return sendJson(res, 400, { error: 'filename, contentType, and base64Data are required' });
    }
    if (!ALLOWED_TYPES.has(contentType)) {
      return sendJson(res, 400, {
        error: 'Format harus gambar (WebP/JPG/PNG/GIF/AVIF) atau video (MP4/WebM)',
      });
    }

    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength > MAX_BASE64_BYTES) {
      return sendJson(res, 400, {
        error: 'Ukuran payload melebihi 4MB. Gunakan Direct Blob Upload untuk file lebih besar.',
      });
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const folder = contentType.startsWith('video/') ? 'videos' : 'portfolio';
    const pathname = `${folder}/${Date.now()}-${safeName}`;

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return sendJson(res, 503, {
        error: 'Vercel Blob belum aktif (BLOB_READ_WRITE_TOKEN belum diatur di Vercel Environment Variables). Kamu tetap bisa paste URL langsung.',
      });
    }

    const blob = await put(pathname, buffer, {
      access: 'public',
      contentType,
    });

    const sql = getSql();
    const inserted = await sql`
      INSERT INTO media_assets (url, pathname, mime_type, size_bytes, uploaded_by)
      VALUES (${blob.url}, ${blob.pathname}, ${contentType}, ${buffer.byteLength}, ${admin.user_id})
      RETURNING id, url, pathname, mime_type, size_bytes, created_at
    `;

    return sendJson(res, 201, {
      success: true,
      id: inserted[0]?.id,
      url: blob.url,
      pathname: blob.pathname,
      mimeType: contentType,
      sizeBytes: buffer.byteLength,
    });
  } catch (err) {
    return sendJson(res, 500, { error: 'Upload failed', detail: err.message });
  }
}
