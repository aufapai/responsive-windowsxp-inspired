import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'dist-template');
const PKG_NAME = 'responsive-windowsxp-inspired';
const STAGE_DIR = path.join(OUT_DIR, PKG_NAME);
const ZIP_PATH = path.join(OUT_DIR, `${PKG_NAME}.zip`);

const REPO_URL = 'https://github.com/aufapai/responsive-windowsxp-inspired';
const FRUTIGER_AERO_URL = 'https://github.com/ashexs/FrutigerAero/';
const ICON_PACK_URL = 'https://github.com/marchmountain/-Windows-XP-High-Resolution-Icon-Pack/releases/tag/02';

const INCLUDE_PATHS = [
  'api',
  'db',
  'public/audio',
  'public/icons',
  'public/images/xp-logo.png',
  'public/robots.txt',
  'public/favicon.ico',
  'public/favicon.png',
  'scripts',
  'src',
  '.env.example',
  '.gitignore',
  'CONTRIBUTING.md',
  'DESIGN.md',
  'eslint.config.js',
  'index.html',
  'LICENSE',
  'OPEN-SOURCE-BOOTSTRAP-SPEC.md',
  'package.json',
  'postcss.config.cjs',
  'README.md',
  'tailwind.config.cjs',
  'template.config.json',
  'vercel.json',
  'vite.config.js',
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function readStage(rel) {
  return fs.readFileSync(path.join(STAGE_DIR, rel), 'utf8');
}

function writeStage(rel, content) {
  const target = path.join(STAGE_DIR, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}

function replaceBlock(source, startMarker, endMarker, replacement) {
  const startIdx = source.indexOf(startMarker);
  const endIdx = source.indexOf(endMarker, startIdx);
  if (startIdx === -1 || endIdx === -1) return source;
  return source.slice(0, startIdx) + replacement + source.slice(endIdx);
}

function sanitizeCommonStrings(text) {
  return text
    .replace(/https:\/\/aufarafii\.id/g, 'https://your-domain.com')
    .replace(/aufarafii\.id/g, 'your-domain.com')
    .replace(/aufatea1@gmail\.com/g, 'hello@your-domain.com')
    .replace(/change-me-now/g, 'change-me-now')
    .replace(/https:\/\/www\.linkedin\.com\/in\/aufa-hadibrata\/?/g, 'https://linkedin.com')
    .replace(/https:\/\/www\.instagram\.com\/aufapai\/?/g, 'https://instagram.com')
    .replace(/https:\/\/linktr\.ee\/aufarh\/?/g, '')
    .replace(/https:\/\/aufatea\.my\.id\/?/g, 'https://your-domain.com/blog')
    .replace(/\/images\/aufa-batik-laptop\.jpg/g, '/icons/xp/User Accounts.png')
    .replace(/\/images\/aufa-batik-cutout\.png/g, '/icons/xp/My Computer.png')
    .replace(/\/images\/aufa-casual-portrait\.jpg/g, '/icons/xp/My Pictures.png')
    .replace(/\/data\/cv-aufa\.md/g, '/data/cv-template.md')
    .replace(/winxp_admin_token/g, 'winxp_admin_token')
    .replace(/winxp_os_entered/g, 'winxp_os_entered')
    .replace(/winxp_aero_theme/g, 'winxp_aero_theme')
    .replace(/Your Name/g, 'Your Name')
    .replace(/Your Name/g, 'Your Name')
    .replace(/Your Name/g, 'Your Name')
    .replace(/Your Name/g, 'Your Name')
    .replace(/Your Name/g, 'Your Name')
    .replace(/MyPortfolio_OS/g, 'MyPortfolio_OS')
    .replace(/About_Aufa\.exe/g, 'About_Me.exe')
    .replace(/About Me/g, 'About Me')
    .replace(/Contact Messenger/g, 'Contact Messenger')
    .replace(/C:\\Users\\Desktop\\/g, 'C:\\Users\\Desktop\\')
    .replace(/C:\\\\Users\\\\Aufa\\\\/g, 'C:\\\\Users\\\\Desktop\\\\')
    .replace(/C:\\Portfolio\\/g, 'C:\\Portfolio\\')
    .replace(/C:\\\\Aufa\\\\/g, 'C:\\\\Portfolio\\\\')
    .replace(/Bogor \/ Jakarta, Indonesia/g, 'Your City, Country')
    .replace(/Bogor \/ Jakarta, ID/g, 'Your City')
    .replace(/Your City, Country/g, 'Your City, Country')
    .replace(/Your City/g, 'Your City')
    .replace(/YOUR NAME/g, 'YOUR NAME')
    .replace(/Template Starter Easter Egg/g, 'Template Starter Easter Egg')
    .replace(/About_Aufa\.doc/g, 'About_Me.doc')
    .replace(/Profile Navigation/g, 'Profile Navigation')
    .replace(/Portfolio OS Start Menu/g, 'Portfolio OS Start Menu')
    .replace(/Owner Avatar/g, 'Owner Avatar')
    .replace(/'Owner'/g, "'Owner'")
    .replace(/Owner Photos/g, 'Owner Photos')
    .replace(/Product Builder & Designer/g, 'Product Builder & Designer')
    .replace(
      /Lulusan Bisnis IPB University dengan fokus pada pengembangan bisnis, optimasi proses operasional, pemasaran digital, dan identitas visual\./g,
      'Customize your bio, experience, and skills directly from the Windows XP Control Panel CMS (/admin).'
    )
    .replace(
      /CV lengkap Your Name \(IPB University BBA GPA 3\.35\/4\.00\): B2B Business Development Supervisor @ HOTs Trading, CRM, SQL, Google Apps Script, ERP Workflow, Digital Marketing, HR Consulting & Brand Design\./g,
      'Full resume, experience, education, and skills powered by Windows XP & Frutiger Aero Portfolio CMS.'
    )
    .replace(
      /Muat data profil lengkap dari CV \/ LinkedIn \(10 Pengalaman, IPB, Skills Badges, Kontak, dsb\)\?/g,
      'Load sample starter profile data into the editor?'
    )
    .replace(/Company \(contoh: Hots Trading\)\.\.\./g, 'Company (e.g. Acme Corp)...')
    .replace(/a product builder and designer/g, 'a product builder and designer')
    .replace(/IPB University \| Bogor/g, 'Portfolio OS | Ready')
    .replace(/PORTFOLIO & CREATIVE SYSTEMS/g, 'PORTFOLIO & CREATIVE SYSTEMS');
}

function walkAndSanitize(dir) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walkAndSanitize(full);
    } else if (/\.(js|jsx|mjs|cjs|html|sql|txt|md|json|css)$/i.test(entry)) {
      const original = fs.readFileSync(full, 'utf8');
      const cleaned = sanitizeCommonStrings(original);
      if (cleaned !== original) {
        fs.writeFileSync(full, cleaned, 'utf8');
      }
    }
  }
}

if (fs.existsSync(STAGE_DIR)) fs.rmSync(STAGE_DIR, { recursive: true, force: true });
if (fs.existsSync(ZIP_PATH)) fs.rmSync(ZIP_PATH, { force: true });
fs.mkdirSync(STAGE_DIR, { recursive: true });

for (const rel of INCLUDE_PATHS) {
  const src = path.join(ROOT, rel);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(STAGE_DIR, rel));
  }
}

// 1. Clean common personal strings across all staged text/code files
walkAndSanitize(STAGE_DIR);

// 2. Clean package.json metadata
const pkg = JSON.parse(readStage('package.json'));
pkg.name = PKG_NAME;
pkg.version = '3.0.0';
pkg.description = 'Responsive Windows XP & Frutiger Aero inspired portfolio & Control Panel CMS template.';
pkg.repository = {
  type: 'git',
  url: `git+${REPO_URL}.git`,
};
writeStage('package.json', JSON.stringify(pkg, null, 2) + '\n');

// 3. Write neutral starter template.config.json (preserving template watermark in footerNote)
const starterConfig = {
  branding: {
    siteName: 'MyPortfolio_OS',
    ownerName: 'Your Name',
    ownerRole: 'Product Builder, Designer & Strategist',
    tagline: 'Turning complex ideas into clear systems and memorable brands.',
    heroTitle: "Hi, I'm Your Name",
    heroDescription:
      'Customize this headline, your portraits, portfolio case studies, and icons directly from /admin (Windows XP Control Panel CMS).',
    welcomeLogoUrl: '/images/xp-logo.png',
    avatarUrl: '/icons/xp/User Accounts.png',
    cutoutPortraitUrl: '/icons/xp/My Computer.png',
    casualPortraitUrl: '/icons/xp/My Pictures.png',
    locationLabel: 'Your City, Country',
    footerNote: 'WinXP & Frutiger Aero Template by Your Name (@aufapai) · MIT',
  },
  theme: { defaultMode: 'light' },
  welcomeScreen: {
    enabled: true,
    title: 'MyPortfolio_OS',
    adminTitle: 'Control Panel CMS',
    promptText: 'To begin, click your user name',
    adminPromptText: 'Type your password to open Control Panel CMS',
    soundEnabled: true,
    soundUrl: '/audio/xp-startup.mp3',
  },
  panelIcons: {
    hero: '/icons/xp/My Computer.png',
    systemDialog: '/icons/xp/Help and Support.png',
    pictureViewer: '/icons/xp/My Pictures.png',
    nowPlaying: '/icons/xp/Media Center.png',
    portfolio: '/icons/xp/Folder Opened.png',
    about: '/icons/xp/User Accounts.png',
    blog: '/icons/xp/My Documents.png',
    wordDoc: '/icons/xp/Notepad.png',
    contact: '/icons/xp/OE Create Mail.png',
    startMenu: '/icons/xp/Control Panel.png',
  },
  seoGeo: {
    canonicalUrl: 'https://your-domain.com',
    metaTitle: 'Your Name | Portfolio & Case Studies',
    metaDescription:
      'Personal portfolio, case studies, and blog powered by Responsive Windows XP & Frutiger Aero Portfolio CMS.',
    email: 'hello@your-domain.com',
    linkedinUrl: 'https://linkedin.com',
    instagramUrl: 'https://instagram.com',
    linktreeUrl: '',
  },
};
writeStage('template.config.json', JSON.stringify(starterConfig, null, 2) + '\n');

// 4. Write clean index.html without personal bio / Schema.org details
const cleanIndexHtml = `<!doctype html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" type="image/png" href="/favicon.png" />
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <link rel="apple-touch-icon" href="/favicon.png" />
  <meta name="theme-color" content="#0F66C2" />

  <title>Your Name | Portfolio &amp; Case Studies</title>
  <meta name="description" content="Personal portfolio, case studies, and blog powered by Responsive Windows XP &amp; Frutiger Aero Portfolio CMS." />
  <meta name="author" content="Your Name" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="https://your-domain.com/" />

  <!-- Open Graph / Facebook -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://your-domain.com/" />
  <meta property="og:title" content="Your Name | Portfolio &amp; Case Studies" />
  <meta property="og:description" content="Personal portfolio, case studies, and blog powered by Responsive Windows XP &amp; Frutiger Aero Portfolio CMS." />
  <meta property="og:image" content="https://your-domain.com/images/xp-logo.png" />
  <meta property="og:site_name" content="MyPortfolio_OS" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="https://your-domain.com/" />
  <meta name="twitter:title" content="Your Name | Portfolio &amp; Case Studies" />
  <meta name="twitter:description" content="Personal portfolio, case studies, and blog powered by Responsive Windows XP &amp; Frutiger Aero Portfolio CMS." />
  <meta name="twitter:image" content="https://your-domain.com/images/xp-logo.png" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
</head>

<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>

</html>
`;
writeStage('index.html', cleanIndexHtml);

// 5. Preserve watermark in Footer.jsx while keeping owner branding customizable
const footerContent = readStage('src/components/layout/Footer.jsx');
const watermarkBlock = `      </div>
      <div className="max-w-7xl mx-auto mt-2 px-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/85 drop-shadow-sm">
        <span>
          Template by{' '}
          <a
            href="https://aufarafii.my.id"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white font-semibold"
          >
            Your Name (@aufapai)
          </a>
          {' · '}
          <a
            href="mailto:hello@your-domain.com"
            className="underline hover:text-white"
          >
            hello@your-domain.com
          </a>
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <a
            href="${FRUTIGER_AERO_URL}"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white"
          >
            Frutiger Aero
          </a>
          {' · '}
          <a
            href="${ICON_PACK_URL}"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white"
          >
            XP Icon Pack
          </a>
        </span>
      </div>
    </footer>`;
if (footerContent.includes('      </div>\n    </footer>')) {
  writeStage('src/components/layout/Footer.jsx', footerContent.replace('      </div>\n    </footer>', watermarkBlock));
} else if (footerContent.includes('      </div>\r\n    </footer>')) {
  writeStage('src/components/layout/Footer.jsx', footerContent.replace('      </div>\r\n    </footer>', watermarkBlock));
}

// 6. Clean personal seed data in src/utils/adminStore.js
let adminStore = readStage('src/utils/adminStore.js');

const cleanDefaultBlogs = `const DEFAULT_BLOGS = [
  {
    id: 'welcome-to-portfolio-os',
    title: 'Welcome to Your Windows XP & Frutiger Aero Portfolio',
    slug: 'welcome-to-portfolio-os',
    category: 'Systems',
    excerpt: 'A starter article rendered inside the Microsoft Word XP reader. Edit or delete this from /admin.',
    content: \`## Getting Started

This sample article is rendered inside the **Microsoft Word XP Document Reader**.

- Open **/admin** to customize your branding, icons, portfolio projects, and blog posts.
- Switch between **Bliss Day** and **Night Aero** using the taskbar theme toggle.\`,
    cover_image: '',
    author: 'Your Name',
    date: '2026-01-01',
    read_time: '3 min read',
    published: true,
    created_at: '2026-01-01T00:00:00.000Z',
  },
];

`;

const cleanAboutData = `export const LINKEDIN_ABOUT_DATA = {
  name: "Your Name",
  title: "Product Builder, Designer & Strategist",
  bio: "Customize your bio, work experience, education, skills, and social links directly from the Windows XP Control Panel CMS (/admin).",
  skills: [
    "Product Strategy",
    "Systems Design",
    "UI/UX Design",
    "Digital Marketing",
    "Brand Identity"
  ],
  social: {
    instagram: "@yourhandle",
    email: "hello@your-domain.com",
    linkedin: "https://linkedin.com",
    blog: "https://your-domain.com/blog",
    linktree: ""
  },
  experience: [
    {
      role: "Your Current Role",
      company: "Your Company",
      period: "2024 - Present",
      location: "Your City, Country",
      description: "Describe your key responsibilities and measurable outcomes here."
    }
  ],
  education: [
    {
      degree: "Your Degree / Major",
      school: "Your University",
      period: "2020 - 2024",
      gpa: ""
    }
  ],
  details: {
    website: "your-domain.com",
    email: "hello@your-domain.com",
    phone: "",
    location: "Your City, Country",
    availability: "Open for new projects & collaborations"
  },
  portfolio_links: [
    { label: "LinkedIn Profile", url: "https://linkedin.com" }
  ],
  section_order: ["bio", "experience", "education", "skills", "details"]
};

`;

const cleanDefaultPortfolio = `export const DEFAULT_PORTFOLIO = [
  {
    id: 'sample-systems-project',
    title: 'Sample Operations & Systems Case Study',
    category: 'business',
    image_url: '',
    description: \`## Overview
Replace this sample project with your own case study in **/admin -> Portfolio Projects**.

### Problem & Approach
Describe the challenge, your workflow or system design, and the final measurable result.

**Tools:** React · Postgres · Systems Design\`,
    external_link: ''
  },
  {
    id: 'sample-design-project',
    title: 'Sample Brand & UI/UX Case Study',
    category: 'ui-ux',
    image_url: '',
    description: \`## Overview
Showcase your visual identity, UI/UX, or digital marketing work here.

**Tools:** Figma · Tailwind CSS\`,
    external_link: ''
  }
];

`;

adminStore = replaceBlock(adminStore, 'const DEFAULT_BLOGS = [', 'export const blogStore = {', cleanDefaultBlogs);
adminStore = replaceBlock(adminStore, 'export const LINKEDIN_ABOUT_DATA = {', 'export const aboutStore = {', cleanAboutData);
adminStore = replaceBlock(adminStore, 'export const DEFAULT_PORTFOLIO = [', 'export const portfolioStore = {', cleanDefaultPortfolio);
writeStage('src/utils/adminStore.js', adminStore);

// 7. Clean personal seed data in api/_lib/bootstrap.js
let bootstrapJs = readStage('api/_lib/bootstrap.js');
const cleanInitialProjects = `const INITIAL_PROJECTS = [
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

`;
bootstrapJs = replaceBlock(
  bootstrapJs,
  'const INITIAL_PROJECTS = [',
  'export async function ensureDatabaseReady',
  cleanInitialProjects
);

const cleanSeedBlock = `  for (const p of INITIAL_PROJECTS) {
    await sql\`
      INSERT INTO portfolio_projects (slug, title, category, summary, content_md, cover_image, tools, status_label, featured, sort_order, published)
      VALUES (\${p.slug}, \${p.title}, \${p.category}, \${p.summary}, \${p.summary}, \${p.cover_image}, \${p.tools}, \${p.status_label}, \${p.featured}, \${p.sort_order}, TRUE)
      ON CONFLICT (slug) DO NOTHING
    \`;
  }

  // Seed sample blog post if empty
  const blogCount = await sql\`SELECT COUNT(*)::int AS count FROM blog_posts\`;
  if ((blogCount[0]?.count ?? 0) === 0) {
    await sql\`
      INSERT INTO blog_posts (slug, title, category, excerpt, content_md, cover_image, author, read_time, published)
      VALUES (
        'welcome-to-portfolio-os',
        'Welcome to Your Windows XP & Frutiger Aero Portfolio',
        'Systems',
        'A starter article rendered inside the Microsoft Word XP reader. Edit or delete this from /admin.',
        '## Getting Started\\n\\nCustomize your branding, icons, portfolio projects, and blog posts in **/admin**.',
        '',
        'Your Name', '3 min read', TRUE
      )
      ON CONFLICT (slug) DO NOTHING
    \`;
  }

  // Seed default about_profile if empty
  await sql\`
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
  \`;

  return { adminEmail, tables: 8 };
}`;

const seedStart = bootstrapJs.indexOf('  for (const p of INITIAL_PROJECTS) {');
if (seedStart !== -1) {
  bootstrapJs = bootstrapJs.slice(0, seedStart) + cleanSeedBlock + '\n';
}
bootstrapJs = bootstrapJs.replace(
  "const adminEmail = process.env.ADMIN_SEED_EMAIL || 'hello@your-domain.com';",
  "const adminEmail = process.env.ADMIN_SEED_EMAIL || 'admin@example.com';"
);
writeStage('api/_lib/bootstrap.js', bootstrapJs);

// 8. Add clean starter CV markdown
writeStage(
  'public/data/cv-template.md',
  `# Your Name

**Product Builder, Designer & Strategist**  
Location: Your City, Country · Email: hello@your-domain.com

## Summary
Replace this starter CV in \`public/data/cv-template.md\` or edit your profile directly in **/admin**.

## Experience
- **Your Current Role** — Your Company (2024 – Present)

## Education
- **Your Degree** — Your University
`
);

// 9. Write clean README.md with Credits & Watermark for responsive-windowsxp-inspired
const cleanReadme = `# Responsive Windows XP & Frutiger Aero Inspired Portfolio CMS

An open-source, responsive **Windows XP Luna + Frutiger Aero** personal portfolio and CMS starter built with **React 19**, **Vite 7**, **Tailwind CSS 3**, **Anime.js v4**, **Vercel Serverless Functions**, and **Neon Postgres**.

Repository: [${REPO_URL}](${REPO_URL})

---

## Key Features

- **Authentic Windows XP & Frutiger Aero Shell:**
  - Interactive \`<XpWindow>\` containers with 1:1 glossy Luna Minimize, Maximize/Restore, Help, and Close buttons.
  - Bottom Windows XP Start Taskbar with live clock, 2-column Start Menu, and **Bliss Day / Night Aero** theme switcher.
  - Optional XP Welcome Screen with startup audio (\`/audio/xp-startup.mp3\`) and matching \`/admin\` XP login screen.
- **Microsoft Word XP Blog Reader:**
  - Markdown articles render inside an authentic Word XP document workspace (\`<slug>.doc - Microsoft Word\`) with formatting toolbar, ruler, and print support.
- **Windows XP Control Panel CMS (\`/admin\`):**
  - Modeled after the classic XP Control Panel (Category View + Classic View toggle).
  - **Appearance & Themes:** Edit site name, tagline, hero copy, theme mode, transparent logo, and portraits.
  - **Panel & Window Icons:** Swap icons for every window from the bundled XP Icon Pack or upload custom 1:1 PNGs via Vercel Blob.
  - **Portfolio, Blog, About/CV, Inbox & Analytics:** Full CRUD backed by Neon Postgres.
  - **Security Center:** Update admin email/password (\`scrypt\` hashed) and verify database schema in one click.
- **Zero-Config Defaults:**
  - Works out of the box via \`template.config.json\` even before connecting a database.

---

## Quick Start (Local Demo — No Database Required)

You can run the full portfolio **and** the \`/admin\` Windows XP Control Panel CMS locally without setting up Neon Postgres or any backend:

1. **Clone & Install**
   \`\`\`bash
   git clone ${REPO_URL}.git
   cd ${PKG_NAME}
   npm install
   \`\`\`
2. **Run Locally (Zero-Backend Demo Mode)**
   \`\`\`bash
   npm run dev
   \`\`\`
   Open \`http://localhost:5173/\` for the desktop portfolio or \`http://localhost:5173/admin\` for the Control Panel CMS. When no backend API is detected, \`/admin\` automatically enters **Local Demo Mode** (persisting settings in \`localStorage\`).

---

## Connect Your Own Backend (PHP, Node, Python, Go, or Neon Postgres)

The frontend communicates with a clean REST JSON contract defined in \`src/utils/apiConfig.js\`. You can point it to **any backend** by setting \`VITE_API_BASE_URL\` in \`.env.local\`:

- **PHP / Laravel / Express / FastAPI / Go:**
  \`\`\`env
  VITE_API_BASE_URL=http://localhost:8000/api
  \`\`\`
  Implement JSON endpoints for \`/auth\`, \`/settings\`, \`/portfolio\`, \`/blogs\`, \`/about\`, \`/messages\`, \`/traffic\`, and \`/upload\`.
- **Included Vercel Serverless + Neon Postgres (\`/api\`):**
  1. Push your repository to GitHub and import it into **Vercel**.
  2. Connect **Neon Postgres** in Vercel Storage (automatically sets \`DATABASE_URL\`).
  3. Set \`ADMIN_SEED_EMAIL\` and \`ADMIN_SEED_PASSWORD\` in Vercel Environment Variables.
  4. *(Optional)* Connect **Vercel Blob** for direct image/icon uploads (\`BLOB_READ_WRITE_TOKEN\`).
  5. Visit \`https://<your-domain>.vercel.app/api/setup\` to initialize the tables, then log in at \`/admin\`.

---

## Update Log (v3.0.0)

- **Windows XP Control Panel CMS (\`/admin\`):** Added modular Category View & Classic View Control Panel UI to customize branding, theme mode, panel icons, welcome screen, portfolio projects, blog posts, about/CV, inbox, traffic analytics, and security settings.
- **1:1 Glossy Window Controls:** Replaced plain text window controls with custom 1:1 Luna Blue & Red PNG assets (\`minimize\`, \`maximize\`, \`restore\`, \`close\`, \`help\`) with interactive minimize/maximize/help/close behaviors.
- **Curated XP Icon Pack & Picker:** Bundled curated Windows XP icons in \`public/icons/xp/\` with a CMS Icon Picker and Vercel Blob upload support.
- **Clean Open-Source Bootstrap:** Removed all personal portfolio data, emails, and legacy PHP/cPanel artifacts while preserving template attribution and credits.

---

## Credits & Attribution

- **Template Author & Watermark:** Created by **Your Name** ([@aufapai](https://github.com/aufapai)) — Website: [aufarafii.my.id](https://aufarafii.my.id) · Email: [hello@your-domain.com](mailto:hello@your-domain.com) · Repo: [${REPO_URL}](${REPO_URL}). Please keep the footer template attribution watermark intact when using this starter.
- **Frutiger Aero Aesthetic Inspiration:** Glossy glassmorphism, translucent taskbar, specular highlights, and aero UI elements inspired by [ashexs/FrutigerAero](${FRUTIGER_AERO_URL}).
- **Windows XP High Resolution Icon Pack:** Curated XP icon assets in \`public/icons/xp/\` are sourced from **marchmountain**'s [Windows-XP-High-Resolution-Icon-Pack (Release 02)](${ICON_PACK_URL}).
- **License:** Source code and template architecture are released under the [MIT License](LICENSE).
`;
writeStage('README.md', cleanReadme);

// 10. Compress staged directory into ZIP (and keep STAGE_DIR on disk for direct git push / inspection)
if (process.platform === 'win32') {
  execFileSync('powershell', [
    '-NoProfile',
    '-Command',
    `$ProgressPreference = 'SilentlyContinue'; Compress-Archive -Path '${STAGE_DIR}\\*' -DestinationPath '${ZIP_PATH}' -Force`,
  ]);
} else {
  execFileSync('zip', ['-r', ZIP_PATH, '.'], { cwd: STAGE_DIR });
}

const sizeKb = Math.round(fs.statSync(ZIP_PATH).size / 1024);
console.log(`Created cleaned package folder: ${STAGE_DIR}`);
console.log(`Created cleaned package zip:    ${ZIP_PATH} (${sizeKb} KB)`);
