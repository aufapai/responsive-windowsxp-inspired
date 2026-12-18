import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';
import { ensureDatabaseReady } from './_lib/bootstrap.js';

function detectDevice(ua = '') {
  const s = String(ua).toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(s)) return 'tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(s)) return 'mobile';
  return 'desktop';
}

function extractClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || '127.0.0.1';
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const action = req.query?.action || '';

  try {
    const sql = getSql();

    if (req.method === 'POST' && (!action || action === 'track')) {
      let body = req.body || {};
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch {
          body = {};
        }
      }
      const page = String(body.page || '/').slice(0, 500);
      const referrer = String(body.referrer || 'Direct').slice(0, 1000);
      const userAgent = String(body.user_agent || body.userAgent || req.headers?.['user-agent'] || '').slice(0, 500);
      const screenSize = String(body.screen_size || body.screenSize || '').slice(0, 50);
      const ipAddress = String(extractClientIp(req)).slice(0, 64);
      const country = String(req.headers?.['x-vercel-ip-country'] || '').slice(0, 64);
      const city = String(req.headers?.['x-vercel-ip-city'] || '').slice(0, 100);
      const deviceType = detectDevice(userAgent);

      try {
        await sql`
          INSERT INTO traffic_events (page, referrer, user_agent, screen_size, ip_address, country, city, device_type)
          VALUES (${page}, ${referrer}, ${userAgent}, ${screenSize}, ${ipAddress}, ${country}, ${city}, ${deviceType})
        `;
      } catch {
        await ensureDatabaseReady(sql);
        await sql`
          INSERT INTO traffic_events (page, referrer, user_agent, screen_size, ip_address, country, city, device_type)
          VALUES (${page}, ${referrer}, ${userAgent}, ${screenSize}, ${ipAddress}, ${country}, ${city}, ${deviceType})
        `;
      }
      return sendJson(res, 200, { success: true });
    }

    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'GET' && action === 'recent') {
      const rows = await sql`
        SELECT id, page, referrer, screen_size, ip_address, country, city, device_type, user_agent, created_at
        FROM traffic_events
        ORDER BY created_at DESC
        LIMIT 100
      `;
      return sendJson(res, 200, rows);
    }

    if (req.method === 'GET') {
      await ensureDatabaseReady(sql);
      const [totals] = await sql`
        SELECT
          COUNT(*)::int AS total_views,
          COUNT(*) FILTER (WHERE visit_date = CURRENT_DATE)::int AS today_views,
          COUNT(*) FILTER (WHERE visit_date >= CURRENT_DATE - INTERVAL '7 days')::int AS week_views,
          COUNT(*) FILTER (WHERE visit_date >= CURRENT_DATE - INTERVAL '30 days')::int AS month_views,
          COUNT(DISTINCT NULLIF(ip_address, ''))::int AS unique_ips
        FROM traffic_events
      `;
      const pageViews = await sql`
        SELECT page, COUNT(*)::int AS views
        FROM traffic_events
        GROUP BY page
        ORDER BY views DESC
        LIMIT 10
      `;
      const referrers = await sql`
        SELECT referrer AS source, COUNT(*)::int AS views
        FROM traffic_events
        GROUP BY referrer
        ORDER BY views DESC
        LIMIT 10
      `;
      const dailyViews = await sql`
        SELECT visit_date::text AS date, COUNT(*)::int AS views
        FROM traffic_events
        WHERE visit_date >= CURRENT_DATE - INTERVAL '14 days'
        GROUP BY visit_date
        ORDER BY visit_date ASC
      `;
      const deviceRows = await sql`
        SELECT device_type, COUNT(*)::int AS count
        FROM traffic_events
        GROUP BY device_type
      `;
      const devices = { desktop: 0, mobile: 0, tablet: 0 };
      for (const r of deviceRows) {
        if (r.device_type === 'mobile') devices.mobile = r.count;
        else if (r.device_type === 'tablet') devices.tablet = r.count;
        else devices.desktop += r.count;
      }
      const recentVisits = await sql`
        SELECT id, page, referrer, screen_size, ip_address, country, city, device_type, created_at
        FROM traffic_events
        ORDER BY created_at DESC
        LIMIT 50
      `;

      return sendJson(res, 200, {
        totalViews: totals?.total_views || 0,
        todayViews: totals?.today_views || 0,
        weekViews: totals?.week_views || 0,
        monthViews: totals?.month_views || 0,
        uniqueIps: totals?.unique_ips || 0,
        pageViews,
        dailyViews,
        referrers,
        devices,
        recentVisits,
      });
    }

    if (req.method === 'DELETE' || action === 'clear') {
      await sql`TRUNCATE TABLE traffic_events`;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Traffic API error', detail: err.message });
  }
}
