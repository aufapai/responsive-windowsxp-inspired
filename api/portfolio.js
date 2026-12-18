import { getSql, sendJson, setCors, requireAdmin, slugify } from './_lib/db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const { id, slug, category, featured, includeDrafts } = req.query || {};

      if (id || slug) {
        const lookup = slug || id;
        const rows = await sql`
          SELECT * FROM portfolio_projects
          WHERE slug = ${String(lookup)} OR CAST(id AS TEXT) = ${String(lookup)}
          LIMIT 1
        `;
        if (rows.length === 0) return sendJson(res, 404, { error: 'Project not found' });
        return sendJson(res, 200, normalizeProject(rows[0]));
      }

      if (featured === '1' || featured === 'true') {
        const rows = await sql`
          SELECT * FROM portfolio_projects
          WHERE published = TRUE AND featured = TRUE
          ORDER BY sort_order ASC, created_at DESC
        `;
        return sendJson(res, 200, rows.map(normalizeProject));
      }

      if (category && category !== 'all') {
        const rows = await sql`
          SELECT * FROM portfolio_projects
          WHERE category = ${category} AND (${includeDrafts === '1'} OR published = TRUE)
          ORDER BY sort_order ASC, created_at DESC
        `;
        return sendJson(res, 200, rows.map(normalizeProject));
      }

      const rows = await sql`
        SELECT * FROM portfolio_projects
        WHERE (${includeDrafts === '1'} OR published = TRUE)
        ORDER BY featured DESC, sort_order ASC, created_at DESC
      `;
      return sendJson(res, 200, rows.map(normalizeProject));
    }

    // Protected Admin Mutations
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'POST') {
      const b = req.body || {};
      if (!b.title || !b.category) {
        return sendJson(res, 400, { error: 'Title and category are required' });
      }
      const slug = b.slug ? slugify(b.slug) : slugify(b.title);
      const tools = Array.isArray(b.tools)
        ? b.tools
        : typeof b.tools === 'string'
        ? b.tools.split(',').map((t) => t.trim()).filter(Boolean)
        : [];
      const metrics = Array.isArray(b.metrics) ? b.metrics : [];
      const gallery = Array.isArray(b.gallery_images) ? b.gallery_images : [];

      const rows = await sql`
        INSERT INTO portfolio_projects (
          slug, title, category, summary, content_md, cover_image,
          gallery_images, tools, metrics, external_link, status_label,
          featured, sort_order, published
        ) VALUES (
          ${slug}, ${b.title}, ${b.category}, ${b.summary || b.description || ''},
          ${b.content_md || b.description || ''}, ${b.cover_image || b.image_url || ''},
          ${JSON.stringify(gallery)}::jsonb, ${tools}, ${JSON.stringify(metrics)}::jsonb,
          ${b.external_link || ''}, ${b.status_label || ''},
          ${Boolean(b.featured)}, ${Number(b.sort_order) || 0}, ${b.published !== false}
        )
        RETURNING *
      `;
      return sendJson(res, 201, { success: true, id: rows[0].id, project: normalizeProject(rows[0]) });
    }

    if (req.method === 'PUT') {
      const id = req.query?.id || req.body?.id;
      if (!id) return sendJson(res, 400, { error: 'Project id is required' });
      const b = req.body || {};
      const tools = Array.isArray(b.tools)
        ? b.tools
        : typeof b.tools === 'string'
        ? b.tools.split(',').map((t) => t.trim()).filter(Boolean)
        : [];
      const metrics = Array.isArray(b.metrics) ? b.metrics : [];
      const gallery = Array.isArray(b.gallery_images) ? b.gallery_images : [];

      const rows = await sql`
        UPDATE portfolio_projects SET
          slug = COALESCE(NULLIF(${b.slug ? slugify(b.slug) : ''}, ''), slug),
          title = ${b.title || ''},
          category = ${b.category || ''},
          summary = ${b.summary || b.description || ''},
          content_md = ${b.content_md || b.description || ''},
          cover_image = ${b.cover_image || b.image_url || ''},
          gallery_images = ${JSON.stringify(gallery)}::jsonb,
          tools = ${tools},
          metrics = ${JSON.stringify(metrics)}::jsonb,
          external_link = ${b.external_link || ''},
          status_label = ${b.status_label || ''},
          featured = ${Boolean(b.featured)},
          sort_order = ${Number(b.sort_order) || 0},
          published = ${b.published !== false},
          updated_at = NOW()
        WHERE id = ${Number(id)}
        RETURNING *
      `;
      if (rows.length === 0) return sendJson(res, 404, { error: 'Project not found' });
      return sendJson(res, 200, { success: true, project: normalizeProject(rows[0]) });
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (!id) return sendJson(res, 400, { error: 'Project id is required' });
      await sql`DELETE FROM portfolio_projects WHERE id = ${Number(id)}`;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Portfolio API error', detail: err.message });
  }
}

function normalizeProject(row) {
  return {
    ...row,
    // Keep backward-compatible aliases for existing components
    image_url: row.cover_image,
    description: row.summary || row.content_md,
  };
}
