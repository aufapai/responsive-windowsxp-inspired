import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured in environment variables.');
  }
  return neon(url);
}

export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export function sendJson(res, status, data) {
  setCors(res);
  res.status(status).json(data);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getTokenFromRequest(req) {
  const authHeader = req.headers?.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers?.cookie || '';
  const match = cookieHeader.match(/(?:^|;\s*)winxp_admin_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : '';
}

export async function requireAdmin(req, res) {
  const token = getTokenFromRequest(req);
  if (!token) {
    sendJson(res, 401, { error: 'Unauthorized: missing session token' });
    return null;
  }
  try {
    const sql = getSql();
    const tokenHash = hashToken(token);
    const rows = await sql`
      SELECT s.user_id, u.email, u.name
      FROM admin_sessions s
      JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = ${tokenHash} AND s.expires_at > NOW()
      LIMIT 1
    `;
    if (rows.length === 0) {
      sendJson(res, 401, { error: 'Unauthorized: invalid or expired session' });
      return null;
    }
    return rows[0];
  } catch (err) {
    sendJson(res, 500, { error: 'Auth verification failed', detail: err.message });
    return null;
  }
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}
