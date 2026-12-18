import { getSql, sendJson, setCors, requireAdmin, slugify } from './_lib/db.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const sql = getSql();

    if (req.method === 'GET') {
      const { id, slug, published } = req.query || {};

      if (slug) {
        const rows = await sql`SELECT * FROM blog_posts WHERE slug = ${slug} LIMIT 1`;
        if (rows.length === 0) return sendJson(res, 404, { error: 'Article not found' });
        return sendJson(res, 200, normalizeBlog(rows[0]));
      }

      if (id) {
        const rows = await sql`SELECT * FROM blog_posts WHERE id = ${Number(id)} LIMIT 1`;
        if (rows.length === 0) return sendJson(res, 404, { error: 'Article not found' });
        return sendJson(res, 200, normalizeBlog(rows[0]));
      }

      if (published === '1' || published === 'true') {
        const rows = await sql`
          SELECT * FROM blog_posts WHERE published = TRUE ORDER BY created_at DESC
        `;
        return sendJson(res, 200, rows.map(normalizeBlog));
      }

      const rows = await sql`SELECT * FROM blog_posts ORDER BY created_at DESC`;
      return sendJson(res, 200, rows.map(normalizeBlog));
    }

    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (req.method === 'POST') {
      const b = req.body || {};
      if (!b.title) return sendJson(res, 400, { error: 'Title is required' });
      const slug = b.slug ? slugify(b.slug) : slugify(b.title);
      const rows = await sql`
        INSERT INTO blog_posts (slug, title, category, excerpt, content_md, cover_image, author, read_time, published)
        VALUES (
          ${slug}, ${b.title}, ${b.category || 'General'}, ${b.excerpt || ''},
          ${b.content_md || b.content || ''}, ${b.cover_image || b.coverImage || ''},
          ${b.author || 'Your Name'}, ${b.read_time || b.readTime || '5 min read'},
          ${b.published !== false}
        )
        RETURNING *
      `;
      return sendJson(res, 201, { success: true, id: rows[0].id, post: normalizeBlog(rows[0]) });
    }

    if (req.method === 'PUT') {
      const id = req.query?.id || req.body?.id;
      if (!id) return sendJson(res, 400, { error: 'Article id is required' });
      const b = req.body || {};
      const rows = await sql`
        UPDATE blog_posts SET
          slug = COALESCE(NULLIF(${b.slug ? slugify(b.slug) : ''}, ''), slug),
          title = ${b.title || ''},
          category = ${b.category || 'General'},
          excerpt = ${b.excerpt || ''},
          content_md = ${b.content_md || b.content || ''},
          cover_image = ${b.cover_image || b.coverImage || ''},
          author = ${b.author || 'Your Name'},
          read_time = ${b.read_time || b.readTime || '5 min read'},
          published = ${b.published !== false},
          updated_at = NOW()
        WHERE id = ${Number(id)}
        RETURNING *
      `;
      if (rows.length === 0) return sendJson(res, 404, { error: 'Article not found' });
      return sendJson(res, 200, { success: true, post: normalizeBlog(rows[0]) });
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id;
      if (!id) return sendJson(res, 400, { error: 'Article id is required' });
      await sql`DELETE FROM blog_posts WHERE id = ${Number(id)}`;
      return sendJson(res, 200, { success: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Blogs API error', detail: err.message });
  }
}

function normalizeBlog(row) {
  return {
    ...row,
    content: row.content_md,
    coverImage: row.cover_image,
    readTime: row.read_time,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
