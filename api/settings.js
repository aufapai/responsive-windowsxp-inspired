import fs from 'node:fs';
import path from 'node:path';
import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';
import { ensureDatabaseReady } from './_lib/bootstrap.js';

function loadDefaultTemplateConfig() {
  try {
    const filePath = path.resolve(process.cwd(), 'template.config.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const defaults = loadDefaultTemplateConfig();

  try {
    const sql = getSql();

    if (req.method === 'GET') {
      try {
        const rows = await sql`SELECT config, updated_at FROM site_settings WHERE id = 1 LIMIT 1`;
        if (rows.length === 0) {
          return sendJson(res, 200, { ...defaults, source: 'template.config.json' });
        }
        const saved = rows[0].config || {};
        return sendJson(res, 200, {
          branding: { ...defaults.branding, ...(saved.branding || {}) },
          theme: { ...defaults.theme, ...(saved.theme || {}) },
          welcomeScreen: { ...defaults.welcomeScreen, ...(saved.welcomeScreen || {}) },
          heroWidgets: {
            ...(defaults.heroWidgets || {}),
            ...(saved.heroWidgets || {}),
            systemDialog: { ...(defaults.heroWidgets?.systemDialog || {}), ...(saved.heroWidgets?.systemDialog || {}) },
            nowPlaying: { ...(defaults.heroWidgets?.nowPlaying || {}), ...(saved.heroWidgets?.nowPlaying || {}) },
            portraitFrames: { ...(defaults.heroWidgets?.portraitFrames || {}), ...(saved.heroWidgets?.portraitFrames || {}) },
          },
          portfolioCategories: Array.isArray(saved.portfolioCategories) ? saved.portfolioCategories : (defaults.portfolioCategories || []),
          blogCategories: Array.isArray(saved.blogCategories) ? saved.blogCategories : (defaults.blogCategories || []),
          panelIcons: { ...defaults.panelIcons, ...(saved.panelIcons || {}) },
          seoGeo: { ...defaults.seoGeo, ...(saved.seoGeo || {}) },
          updated_at: rows[0].updated_at,
          source: 'neon',
        });
      } catch {
        return sendJson(res, 200, { ...defaults, source: 'template.config.json' });
      }
    }

    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'PUT' || req.method === 'POST') {
      await ensureDatabaseReady(sql);
      const body = req.body || {};
      const merged = {
        branding: { ...defaults.branding, ...(body.branding || {}) },
        theme: { ...defaults.theme, ...(body.theme || {}) },
        welcomeScreen: { ...defaults.welcomeScreen, ...(body.welcomeScreen || {}) },
        heroWidgets: {
          ...(defaults.heroWidgets || {}),
          ...(body.heroWidgets || {}),
          systemDialog: { ...(defaults.heroWidgets?.systemDialog || {}), ...(body.heroWidgets?.systemDialog || {}) },
          nowPlaying: { ...(defaults.heroWidgets?.nowPlaying || {}), ...(body.heroWidgets?.nowPlaying || {}) },
          portraitFrames: { ...(defaults.heroWidgets?.portraitFrames || {}), ...(body.heroWidgets?.portraitFrames || {}) },
        },
        portfolioCategories: Array.isArray(body.portfolioCategories) ? body.portfolioCategories : (defaults.portfolioCategories || []),
        blogCategories: Array.isArray(body.blogCategories) ? body.blogCategories : (defaults.blogCategories || []),
        panelIcons: { ...defaults.panelIcons, ...(body.panelIcons || {}) },
        seoGeo: { ...defaults.seoGeo, ...(body.seoGeo || {}) },
      };

      await sql`
        INSERT INTO site_settings (id, config, updated_at)
        VALUES (1, ${JSON.stringify(merged)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET
          config = EXCLUDED.config,
          updated_at = NOW()
      `;

      return sendJson(res, 200, { success: true, settings: merged });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Settings API error', detail: err.message });
  }
}
