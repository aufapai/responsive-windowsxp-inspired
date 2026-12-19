import { hashPassword } from './db.js';

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT 'Aufa Rafii',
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
    author TEXT NOT NULL DEFAULT 'Aufa Rafii',
    read_time TEXT NOT NULL DEFAULT '5 min read',
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_blogs_published ON blog_posts(published, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS about_profile (
    id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name TEXT NOT NULL DEFAULT 'Aufa Rafii'' Hadibrata',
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
    phone TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT ''`,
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
    slug: 'workflow-lare-music',
    title: 'Lare Music School Operational Workflow & Admin System',
    category: 'business',
    summary: 'Restructured attendance verification, instructor payroll, and student billing workflows, cutting monthly administrative turnaround from 7 days to 3 business days.',
    cover_image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    tools: ['AppSheet', 'Google Workspace', 'Digital SOP'],
    status_label: 'Implemented',
    featured: true,
    sort_order: 1,
  },
  {
    slug: 'spmb-pgri-12',
    title: 'Integrated School Admissions (SPMB) Portal - SMP PGRI 12',
    category: 'business',
    summary: 'Centralized student admissions portal built on AppSheet & Google Workspace with automated installment tracking, PDF acceptance letters, and role-based audit logs.',
    cover_image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
    tools: ['AppSheet', 'Google Sheets', 'Google Docs Automation'],
    status_label: 'Pilot Testing',
    featured: true,
    sort_order: 2,
  },
  {
    slug: 'penjadwalan-lare-music',
    title: 'Multi-Campus Instructor Scheduling Matrix - Lare Music',
    category: 'business',
    summary: 'Conflict-free studio and instructor scheduling matrix across 3 branches (Depok & Kota Wisata) factoring transit buffers and room availability.',
    cover_image: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1200&q=80',
    tools: ['AppSheet', 'Google Sheets', 'Google Calendar'],
    status_label: 'Approved Prototype',
    featured: true,
    sort_order: 3,
  },
  {
    slug: 'dataset-hotel-bintang-5',
    title: '600+ Item 5-Star Hotel Certification Dataset Automation',
    category: 'business',
    summary: 'Automated validation and export pipeline for 600+ luxury hotel audit items, reducing delivery time from 2+ weeks to 3 days.',
    cover_image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    tools: ['Google Flow', 'Gemini API', 'Document Automation'],
    status_label: 'Completed',
    featured: true,
    sort_order: 4,
  },
  {
    slug: 'survival-id',
    title: 'Survival.ID Smart Personal Finance PWA',
    category: 'ui-ux',
    summary: 'Progressive Web App for daily expense tracking connected to Gemini API and Google Workspace for spending pattern insights.',
    cover_image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80',
    tools: ['PWA', 'Gemini API', 'JavaScript'],
    status_label: 'Live Prototype',
    featured: false,
    sort_order: 5,
  },
  {
    slug: 'sambalin-aza',
    title: 'Sambalin Aza Culinary Branding & Kitchen SOP System',
    category: 'graphic-design',
    summary: 'Packaging visual identity, exclusive menu book, standardized kitchen recipe SOPs, and a 6-month content calendar for a Sundanese culinary brand.',
    cover_image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80',
    tools: ['Adobe Illustrator', 'Photoshop', 'Content Calendar'],
    status_label: 'Shipped',
    featured: true,
    sort_order: 6,
  },
  {
    slug: 'startech-enterprise',
    title: 'StarTech Enterprise B2B Copy & Visual System',
    category: 'digital-marketing',
    summary: 'English B2B company profile copywriting and enterprise software module visuals designed for C-level presentations.',
    cover_image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    tools: ['B2B Copywriting', 'Figma', 'Art Direction'],
    status_label: 'Delivered',
    featured: false,
    sort_order: 7,
  },
];

export async function ensureDatabaseReady(sql, { resetAdminPassword = false } = {}) {
  for (const stmt of SCHEMA_STATEMENTS) {
    await sql.query(stmt);
  }

  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'aufatea1@gmail.com';
  const defaultPassword = process.env.ADMIN_SEED_PASSWORD || '1234aufa';

  const existingAdmin = await sql`SELECT id FROM admin_users WHERE LOWER(email) = LOWER(${adminEmail}) LIMIT 1`;
  if (existingAdmin.length === 0) {
    await sql`
      INSERT INTO admin_users (email, password_hash, name)
      VALUES (${adminEmail}, ${hashPassword(defaultPassword)}, 'Aufa Rafii')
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

  await sql`
    INSERT INTO blog_posts (slug, title, category, excerpt, content_md, cover_image, author, read_time, published)
    VALUES
      (
        'sistem-dan-proyek',
        'Sistem & Proyek: Otomasi Alur Kerja dari Sekolah hingga Enterprise',
        'Business Strategy',
        'Rangkuman studi kasus nyata: sistem pendaftaran siswa SPMB, penjadwalan multi-gedung Lare, otomasi workflow 1 minggu jadi 3 hari, hingga dataset hotel bintang 5.',
        'Membangun sistem bukan sekadar merapikan tampilan, melainkan memangkas inefisiensi operasional harian. Artikel ini merangkum 6 proyek nyata dari pendidikan, kuliner, hingga enterprise.',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        'Aufa Rafii', '7 min read', TRUE
      ),
      (
        'transformasi-bisnis',
        'Transformasi Bisnis Digital: Dari Zero Cost Shop ke Strategi Pertumbuhan',
        'Business',
        'Membangun fondasi kuat di dunia pemasaran dan kewirausahaan, mulai dari Zero Cost Shop hingga manajemen strategi digital.',
        'Perjalanan membangun sistem bisnis dan branding dari 2016 hingga saat ini: pelajaran dari Tokopedia marketplace, B2B growth, dan manajemen konten.',
        'https://images.pexels.com/photos/7289746/pexels-photo-7289746.jpeg?auto=compress&cs=tinysrgb&w=1200',
        'Aufa Rafii', '5 min read', TRUE
      )
    ON CONFLICT (slug) DO NOTHING
  `;

  await sql`
    INSERT INTO about_profile (id, name, headline, bio, availability_status)
    VALUES (
      1,
      'Aufa Rafii Hadibrata',
      'Business Development Supervisor, B2B @ HOTs Trading | Systems & Operations (CRM, SQL, ERP, Apps Script) | Digital Marketing & Brand Design',
      'Business Administration graduate (IPB University, GPA 3.35/4.00) with hands-on experience in B2B business development, digital marketing, and brand design. Strongest at turning messy commercial processes into structured systems: market mapping, CRM and pipeline structure, SOPs, and ERP-style workflow logic, backed by working SQL and Google Apps Script.',
      'Open for B2B Business Development, Operations Systems & Brand Consulting'
    )
    ON CONFLICT (id) DO NOTHING
  `;

  return { adminEmail, tables: 8 };
}
