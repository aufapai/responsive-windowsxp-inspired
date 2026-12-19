import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const sql = getSql();

    // Public: Submit contact form message
    if (req.method === 'POST') {
      const { name, email, phone = '', whatsapp = '', subject = '', message } = req.body || {};
      const cleanPhone = String(phone || whatsapp || '').trim().slice(0, 40);
      if (!name?.trim() || !email?.trim() || !message?.trim()) {
        return sendJson(res, 400, { error: 'Nama, email, dan pesan wajib diisi' });
      }
      const rows = await sql`
        INSERT INTO contact_messages (name, email, phone, subject, message)
        VALUES (${name.trim()}, ${email.trim()}, ${cleanPhone}, ${subject.trim()}, ${message.trim()})
        RETURNING id, created_at
      `;
      return sendJson(res, 201, { success: true, id: rows[0].id });
    }

    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'GET') {
      const rows = await sql`SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200`;
      return sendJson(res, 200, rows);
    }

    if (req.method === 'PATCH') {
      const id = req.query?.id || req.body?.id;
      const status = req.body?.status;
      if (!id || !['unread', 'read', 'replied'].includes(status)) {
        return sendJson(res, 400, { error: 'Invalid message id or status' });
      }
      await sql`UPDATE contact_messages SET status = ${status} WHERE id = ${Number(id)}`;
      return sendJson(res, 200, { success: true });
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (!id) return sendJson(res, 400, { error: 'Message id is required' });
      await sql`DELETE FROM contact_messages WHERE id = ${Number(id)}`;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Messages API error', detail: err.message });
  }
}
