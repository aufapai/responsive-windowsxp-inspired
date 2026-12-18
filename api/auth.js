import crypto from 'node:crypto';
import { getSql, sendJson, setCors, verifyPassword, hashPassword, hashToken, getTokenFromRequest, requireAdmin } from './_lib/db.js';
import { ensureDatabaseReady } from './_lib/bootstrap.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const action = req.query?.action || '';

  try {
    const sql = getSql();

    // Check current session
    if (req.method === 'GET' || action === 'check') {
      const token = getTokenFromRequest(req);
      if (!token) return sendJson(res, 200, { authenticated: false });
      const rows = await sql`
        SELECT u.id, u.email, u.name
        FROM admin_sessions s
        JOIN admin_users u ON u.id = s.user_id
        WHERE s.token_hash = ${hashToken(token)} AND s.expires_at > NOW()
        LIMIT 1
      `;
      if (rows.length === 0) return sendJson(res, 200, { authenticated: false });
      return sendJson(res, 200, { authenticated: true, user: rows[0] });
    }

    // Logout
    if (req.method === 'DELETE' || action === 'logout') {
      const token = getTokenFromRequest(req);
      if (token) {
        await sql`DELETE FROM admin_sessions WHERE token_hash = ${hashToken(token)}`;
      }
      res.setHeader('Set-Cookie', 'winxp_admin_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
      return sendJson(res, 200, { success: true });
    }

    // Login
    if (req.method === 'POST') {
      const { email, password } = req.body || {};
      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email and password are required' });
      }

      // Auto-bootstrap Neon Postgres schema & default admin on first run
      await ensureDatabaseReady(sql);

      const users = await sql`
        SELECT id, email, name, password_hash
        FROM admin_users
        WHERE LOWER(email) = LOWER(${email.trim()})
        LIMIT 1
      `;

      if (users.length === 0 || !verifyPassword(password, users[0].password_hash)) {
        return sendJson(res, 401, { error: 'Email atau password salah' });
      }

      const user = users[0];
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      await sql`
        INSERT INTO admin_sessions (user_id, token_hash, expires_at)
        VALUES (${user.id}, ${tokenHash}, ${expiresAt})
      `;
      await sql`UPDATE admin_users SET last_login = NOW() WHERE id = ${user.id}`;
      await sql`DELETE FROM admin_sessions WHERE expires_at <= NOW()`;

      const isProd = process.env.VERCEL === '1';
      res.setHeader(
        'Set-Cookie',
        `winxp_admin_token=${rawToken}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 3600}${isProd ? '; Secure' : ''}`
      );

      return sendJson(res, 200, {
        success: true,
        token: rawToken,
        user: { id: user.id, email: user.email, name: user.name },
      });
    }

    // Change admin email / password (protected)
    if (req.method === 'PATCH' || action === 'change-password') {
      const admin = await requireAdmin(req, res);
      if (!admin) return;
      const { currentPassword, newPassword, newEmail } = req.body || {};
      if (!currentPassword) {
        return sendJson(res, 400, { error: 'Current password is required' });
      }
      const rows = await sql`SELECT id, email, password_hash FROM admin_users WHERE id = ${admin.user_id} LIMIT 1`;
      if (rows.length === 0 || !verifyPassword(currentPassword, rows[0].password_hash)) {
        return sendJson(res, 401, { error: 'Current password is incorrect' });
      }
      const targetEmail = (newEmail || rows[0].email).trim();
      const targetHash = newPassword && newPassword.length >= 6
        ? hashPassword(newPassword)
        : rows[0].password_hash;
      await sql`
        UPDATE admin_users
        SET email = ${targetEmail}, password_hash = ${targetHash}
        WHERE id = ${admin.user_id}
      `;
      return sendJson(res, 200, { success: true, email: targetEmail });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Auth service error', detail: err.message });
  }
}
