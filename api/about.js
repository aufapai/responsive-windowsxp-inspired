import { getSql, sendJson, setCors, requireAdmin } from './_lib/db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const rows = await sql`SELECT * FROM about_profile WHERE id = 1 LIMIT 1`;
      if (rows.length === 0) return sendJson(res, 404, { error: 'Profile not initialized' });
      const p = rows[0];
      return sendJson(res, 200, {
        ...p,
        title: p.headline,
        content: p.cv_markdown,
      });
    }

    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'PUT' || req.method === 'POST') {
      const b = req.body || {};

      // Support CV-only update if only content/cv_markdown is passed
      if ((b.cv_markdown !== undefined || b.content !== undefined) && b.name === undefined) {
        const cvText = b.cv_markdown ?? b.content ?? '';
        await sql`
          UPDATE about_profile SET cv_markdown = ${cvText}, updated_at = NOW() WHERE id = 1
        `;
        return sendJson(res, 200, { success: true });
      }

      await sql`
        INSERT INTO about_profile (
          id, name, headline, bio, availability_status, skills, custom_skills,
          experience, education, details, social, portfolio_links, achievements,
          section_order, cv_markdown, contact_menu_target, updated_at
        ) VALUES (
          1,
          ${b.name || "Your Name"},
          ${b.headline || b.title || ''},
          ${b.bio || ''},
          ${b.availability_status || ''},
          ${JSON.stringify(b.skills || [])}::jsonb,
          ${JSON.stringify(b.custom_skills || [])}::jsonb,
          ${JSON.stringify(b.experience || [])}::jsonb,
          ${JSON.stringify(b.education || [])}::jsonb,
          ${JSON.stringify(b.details || {})}::jsonb,
          ${JSON.stringify(b.social || {})}::jsonb,
          ${JSON.stringify(b.portfolio_links || [])}::jsonb,
          ${JSON.stringify(b.achievements || [])}::jsonb,
          ${JSON.stringify(b.section_order || ['profile', 'experience', 'education', 'skills', 'portfolio', 'details', 'achievements'])}::jsonb,
          ${b.cv_markdown || b.content || ''},
          ${b.contact_menu_target || 'section'},
          NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          headline = EXCLUDED.headline,
          bio = EXCLUDED.bio,
          availability_status = EXCLUDED.availability_status,
          skills = EXCLUDED.skills,
          custom_skills = EXCLUDED.custom_skills,
          experience = EXCLUDED.experience,
          education = EXCLUDED.education,
          details = EXCLUDED.details,
          social = EXCLUDED.social,
          portfolio_links = EXCLUDED.portfolio_links,
          achievements = EXCLUDED.achievements,
          section_order = EXCLUDED.section_order,
          cv_markdown = COALESCE(NULLIF(EXCLUDED.cv_markdown, ''), about_profile.cv_markdown),
          contact_menu_target = EXCLUDED.contact_menu_target,
          updated_at = NOW()
      `;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'About API error', detail: err.message });
  }
}
