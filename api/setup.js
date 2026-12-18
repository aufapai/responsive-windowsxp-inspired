import { getSql, sendJson, setCors } from './_lib/db.js';
import { ensureDatabaseReady } from './_lib/bootstrap.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const sql = getSql();
    const result = await ensureDatabaseReady(sql);
    return sendJson(res, 200, {
      success: true,
      message: 'Neon Postgres schema & initial data are ready.',
      adminEmail: result.adminEmail,
      tablesCreated: result.tables,
    });
  } catch (err) {
    return sendJson(res, 500, {
      error: 'Database setup failed',
      detail: err.message,
    });
  }
}
