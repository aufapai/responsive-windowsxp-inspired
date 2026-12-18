import { hashPassword } from './db.js';

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT 'Your Name',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login TIMESTAMPTZ
  )`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    token_hash TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_expires ON admin_sessions(expires_at)`,
  `CREATE TABLE IF NOT EXISTS portfolio_projects (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    content_md TEXT NOT NULL DEFAULT '',
    cover_image TEXT NOT NULL DEFAULT '',
    gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    tools TEXT[] NOT NULL DEFAULT '{}',
    metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
    external_link TEXT NOT NULL DEFAULT '',
    status_label TEXT NOT NULL DEFAULT '',
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_projects_category ON portfolio_projects(category)`,
  `CREATE INDEX IF NOT EXISTS idx_projects_featured ON portfolio_projects(featured, sort_order)`,
  `CREATE TABLE IF NOT EXISTS blog_posts (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT '',
    excerpt TEXT NOT NULL DEFAULT '',
    content_md TEXT NOT NULL DEFAULT '',
    cover_image TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL DEFAULT 'Your Name',
    read_time TEXT NOT NULL DEFAULT '5 min read',
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_blogs_published ON blog_posts(published, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS about_profile (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name TEXT NOT NULL DEFAULT 'Your Name',
    headline TEXT NOT NULL DEFAULT 'Business Development | Business Growth Consultant | Digital Marketing',
    bio TEXT NOT NULL DEFAULT '',
    availability_status TEXT NOT NULL DEFAULT '',
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    custom_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    experience JSONB NOT NULL DEFAULT '[]'::jsonb,
    education JSONB NOT NULL DEFAULT '[]'::jsonb,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    social JSONB NOT NULL DEFAULT '{}'::jsonb,
    portfolio_links JSONB NOT NULL DEFAULT '[]'::jsonb,
    achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
    section_order JSONB NOT NULL DEFAULT '["profile","experience","education","skills","portfolio","details","achievements"]'::jsonb,
    cv_markdown TEXT NOT NULL DEFAULT '',
    contact_menu_target TEXT NOT NULL DEFAULT 'section',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_messages_created ON contact_messages(created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS traffic_events (
    id BIGSERIAL PRIMARY KEY,
    page TEXT NOT NULL,
    referrer TEXT NOT NULL DEFAULT 'Direct',
    user_agent TEXT NOT NULL DEFAULT '',
    screen_size TEXT NOT NULL DEFAULT '',
    ip_address TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    device_type TEXT NOT NULL DEFAULT 'desktop',
    visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE traffic_events ADD COLUMN IF NOT EXISTS ip_address TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE traffic_events ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE traffic_events ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE traffic_events ADD COLUMN IF NOT EXISTS device_type TEXT NOT NULL DEFAULT 'desktop'`,
  `CREATE INDEX IF NOT EXISTS idx_traffic_date ON traffic_events(visit_date)`,
  `CREATE TABLE IF NOT EXISTS media_assets (
    id SERIAL PRIMARY KEY,
    url TEXT NOT NULL,
    pathname TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INT NOT NULL DEFAULT 0,
    uploaded_by INT REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
];

const INITIAL_PROJECTS = [
  {
    slug: 'sample-systems-project',
    title: 'Sample Operations & Systems Case Study',
    category: 'business',
    summary: 'Starter case study showing how to document workflow, systems architecture, and measurable impact.',
    cover_image: '',
    tools: ['React', 'Postgres', 'Systems Design'],
    status_label: 'Live',
    featured: true,
    sort_order: 1,
  },
  {
    slug: 'sample-design-project',
    title: 'Sample Brand & UI/UX Case Study',
    category: 'ui-ux',
    summary: 'Starter case study for visual identity, UI/UX, or digital marketing work.',
    cover_image: '',
    tools: ['Figma', 'Tailwind CSS'],
    status_label: 'Live',
    featured: true,
    sort_order: 2,
  },
];

export async function ensureDatabaseReady(sql, { resetAdminPassword = false } = {}) {
  for (const stmt of SCHEMA_STATEMENTS) {
    await sql.query(stmt);
  }

  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@example.com';
  const defaultPassword = process.env.ADMIN_SEED_PASSWORD || 'change-me-now';

  const existingAdmin = await sql`SELECT id FROM admin_users WHERE LOWER(email) = LOWER(${adminEmail}) LIMIT 1`;
  if (existingAdmin.length === 0) {
    await sql`
      INSERT INTO admin_users (email, password_hash, name)
      VALUES (${adminEmail}, ${hashPassword(defaultPassword)}, 'Your Name')
    `;
  } else if (resetAdminPassword) {
    await sql`
      UPDATE admin_users SET password_hash = ${hashPassword(defaultPassword)}
      WHERE LOWER(email) = LOWER(${adminEmail})
    `;
  }

  for (const p of INITIAL_PROJECTS) {
    await sql`
      INSERT INTO portfolio_projects (slug, title, category, summary, content_md, cover_image, tools, status_label, featured, sort_order, published)
      VALUES (${p.slug}, ${p.title}, ${p.category}, ${p.summary}, ${p.summary}, ${p.cover_image}, ${p.tools}, ${p.status_label}, ${p.featured}, ${p.sort_order}, TRUE)
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  // Seed sample blog post if empty
  const blogCount = await sql`SELECT COUNT(*)::int AS count FROM blog_posts`;
  if ((blogCount[0]?.count ?? 0) === 0) {
    await sql`
      INSERT INTO blog_posts (slug, title, category, excerpt, content_md, cover_image, author, read_time, published)
      VALUES (
        'welcome-to-portfolio-os',
        'Welcome to Your Windows XP & Frutiger Aero Portfolio',
        'Systems',
        'A starter article rendered inside the Microsoft Word XP reader. Edit or delete this from /admin.',
        '## Getting Started\n\nCustomize your branding, icons, portfolio projects, and blog posts in **/admin**.',
        '',
        'Your Name', '3 min read', TRUE
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  // Seed default about_profile if empty
  await sql`
    INSERT INTO about_profile (
      id, name, headline, bio, skills, experience, education, social, details, portfolio_links, section_order
    )
    VALUES (
      1,
      'Your Name',
      'Product Builder, Designer & Strategist',
      'Customize your bio, work experience, education, and skills from /admin.',
      '["Product Strategy","Systems Design","UI/UX Design","Brand Identity"]'::jsonb,
      '[{"role":"Your Current Role","company":"Your Company","period":"2024 - Present","location":"Your City, Country","description":"Describe your key outcomes here."}]'::jsonb,
      '[{"degree":"Your Degree","school":"Your University","period":"2020 - 2024","gpa":""}]'::jsonb,
      '{"email":"hello@your-domain.com","linkedin":"https://linkedin.com","instagram":"https://instagram.com"}'::jsonb,
      '{"location":"Your City, Country","website":"your-domain.com"}'::jsonb,
      '[{"label":"LinkedIn","url":"https://linkedin.com"}]'::jsonb,
      '["bio","experience","education","skills","details"]'::jsonb
    )
    ON CONFLICT (id) DO NOTHING
  `;

  return { adminEmail, tables: 8 };
}
