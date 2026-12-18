# Open-Source Windows XP / Frutiger Aero CMS Bootstrap Template Specification

**Document ID:** `OPEN-SOURCE-BOOTSTRAP-SPEC.md`  
**Target Version:** `v3.0.0` (Open-Source Bootstrap Release)  
**Target Git Branch:** `feat/opensource-xp-bootstrap`  
**License:** MIT (Codebase & Template Architecture)  
**Stack:** React 19, Vite 7, Tailwind CSS 3, Anime.js v4, Vercel Serverless Functions, Neon Postgres (`@neondatabase/serverless`), Vercel Blob (`@vercel/blob`)

---

## 1. Executive Summary & Purpose

This document defines the architecture, asset pipeline, CMS schema, and open-source folder restructuring required to transform the existing `aufa-porto` repository into a clean, reusable, CMS-driven **Windows XP Luna + Frutiger Aero Portfolio Bootstrap Template** ready for public GitHub distribution and one-click package download.

Every UI shell, window icon, brand logo, welcome screen, theme mode, SEO/GEO profile, portfolio case study, blog article, and CV section will be editable from a redesigned **Windows XP Control Panel CMS** (`/admin`) backed by **Neon Postgres**, while shipping with zero-config offline/fallback defaults via `template.config.json`.

---

## 2. Project Evolution & Version History (Understanding Previous Versions)

Understanding what already exists in the codebase prevents regressions and clarifies what must be refactored, decoupled, or cleaned up for open-source distribution:

| Version | Era / Branch State | Architecture & Visual Identity | Known Limitations & Legacy Clutter |
| :--- | :--- | :--- | :--- |
| **v1.0** | Initial Portfolio + cPanel/PHP | Dark Tailwind AI-default (`#0F172A`, blur blobs, blue-purple gradients). PHP REST endpoints (`admin/api/*.php`), MySQL (`admin/schema.sql`), `.cpanel.yml`. | Static hardcoded homepage projects, plaintext dev fallback password in `adminStore.js`, tracked `dist/` + multiple zip archives (`deploy-full*.zip`, `deploy-v3/`). |
| **v2.0** | `redesign/anime-neon-postgres` (Phase 1) | Migrated backend to Vercel Serverless (`/api/*.js`), Neon Postgres (`db/schema.sql`), and `@vercel/blob` uploads. Added `animejs` v4 and removed frontend plaintext password fallback. | Streetwear Mono aesthetic lacked owner's personal portrait photos and Windows XP nostalgia. |
| **v2.5** | `main` (Current `MyPortfolio_OS`) | Full Windows XP Luna + Frutiger Aero desktop (`Bliss Day` and `Night Aero` toggle), `<XpWindow>`, bottom XP Start Taskbar, MS Word XP Blog Reader (`WordDocumentShell.jsx`), transparent Batik cutout portrait, XP Welcome Screen + `xp-startup.mp3`, `/admin` XP Login, synced PDF CV, and SEO/GEO (`@graph` JSON-LD, `public/llms.txt`, `usePageMeta.js`). | 1) `public/images/xp-logo.png` has a solid white rectangle inside a white pill wrapper in `XpWelcomeScreen.jsx`.<br>2) `<XpWindow>` titlebar buttons use ASCII `_`, `[]`, `x` instead of 1:1 glossy Luna control icons.<br>3) Panel/window icons are not yet connected to the `asset/Windows XP Icons/` pack or editable in CMS.<br>4) `/admin` dashboard still uses the old dark violet glassmorphism UI instead of a Windows XP Control Panel.<br>5) Personal data, legacy PHP scripts, and cPanel zip bundles are mixed into the repo root, preventing clean open-source template reuse. |
| **v3.0** | **Target Open-Source Bootstrap** | **Decoupled Template + XP Control Panel CMS:** `site_settings` table + `template.config.json`, transparent XP logo, 5 generated 1:1 window control PNGs, curated XP icon pack with CMS Icon Picker, authentic XP Control Panel admin UI, and `npm run pack:template` zip builder. | All legacy PHP/cPanel/personal artifacts archived or excluded from the bootstrap distribution package. |

---

## 3. Detailed Requirements & Technical Design

### Requirement 1: Transparent Windows XP Logo (`XpWelcomeScreen.jsx` & `public/images/xp-logo.png`)

**Current Problem:**
- `public/images/xp-logo.png` has an opaque white background, and `src/components/xp/XpWelcomeScreen.jsx` (lines 66-70) wraps it in `bg-white/95 px-3 py-2 rounded-lg border border-white/60`, creating a boxy white sticker over the Luna Blue Welcome gradient.

**Target Solution:**
1. Convert `public/images/xp-logo.png` into a clean, high-resolution RGBA PNG with true alpha transparency (removing the white rectangular background while keeping crisp edges on the 4-color flag and typography, styled cleanly for light-on-blue visibility).
2. Update `src/components/xp/XpWelcomeScreen.jsx` to remove the `bg-white/95 px-3 py-2 rounded-lg border border-white/60` wrapper classes and render the transparent PNG directly with `drop-shadow-md`.
3. Bind the welcome logo source to `site_settings.branding.welcomeLogoUrl` (defaulting to `/images/xp-logo.png`) so template adopters can upload their own transparent brand logo directly from the CMS without editing code.

---

### Requirement 2: Curated Windows XP Icon Pack & CMS-Editable Panel Icons

**Current Problem:**
- `asset/Windows XP Icons/` contains ~500 PNG files outside `public/`, so Vite does not serve them at runtime, and `<XpWindow>` currently renders a static CSS gradient square instead of authentic XP icons.

**Target Solution:**
1. **Curate & Publish Essential Icon Pack (`public/icons/xp/`):**
   - Extract a lightweight, well-organized subset (~35-40 PNG icons) from `asset/Windows XP Icons/` into `public/icons/xp/` and generate `public/icons/xp/manifest.json` containing `{ id, label, file, category }`.
   - Keep `asset/Windows XP Icons/` out of the production `dist/` and out of the slim starter zip (or reference it optionally in `CONTRIBUTING.md`) so the bootstrap package stays fast and lightweight.
2. **Verified Default Icon Mapping (from `asset/Windows XP Icons/`):**
   - **Desktop / Hero Window (`hero`):** `My Computer.png` (alt: `Desktop.png`)
   - **System Message Dialog (`systemDialog`):** `Help and Support.png`
   - **Picture Viewer (`pictureViewer`):** `My Pictures.png`
   - **Now Playing Widget (`nowPlaying`):** `Media Center.png` (alt: `Audio Devices.png`)
   - **Portfolio Explorer (`portfolio`):** `Folder Opened.png` (alt: `Briefcase.png`)
   - **About & CV Window (`about`):** `User Accounts.png`
   - **Blog Reader (`blog`) & MS Word Doc (`wordDoc`):** `My Documents.png` / `Notepad.png`
   - **Contact Messenger (`contact`):** `OE Create Mail.png`
   - **Control Panel Categories (CMS):**
     - Appearance & Themes: `Appearance.png`
     - Panel & Window Icons: `Folder Options.png`
     - Portfolio Projects: `Briefcase.png`
     - Blog & Word Documents: `My Documents.png`
     - User Accounts & Profile: `User Accounts.png`
     - Mail & Contact Inbox: `OE Create Mail.png`
     - Performance & Traffic: `Performance.png`
     - Sounds & Welcome Screen: `Audio Devices.png`
     - SEO, GEO & Network: `Network and Internet.png`
     - Security Center: `Security Center.png`
     - Explorer Toolbar Icons: `Back.png`, `Search.png`, `Folder View.png`
3. **CMS Icon Picker & Custom Upload:**
   - Update `XpWindow.jsx` to accept an `icon` prop (or `windowKey` resolved from `SiteSettingsContext`) and render the 18x18 / 20x20 crisp icon inside the titlebar.
   - In the Control Panel CMS (**Panel & Window Icons**), allow the admin to choose any icon from `public/icons/xp/manifest.json` via a visual grid picker OR upload a custom 1:1 PNG via `/api/upload` (Vercel Blob).

---

### Requirement 3: Five Newly Generated 1:1 Glossy XP Luna Window Control Icons (Ref 1)

**Current Problem:**
- `src/components/xp/XpWindow.jsx` renders plain text characters (`_`, `[]`, `x`) inside `.xp-btn-ctrl` spans/buttons, and the Maximize (`[]`) and Help (`?`) behaviors are not wired.

**Target Solution:**
1. **Generate 5 Crisp 1:1 Square Transparent PNG Assets** modeled closely after the glossy 3D beveled style in Ref 1 (bright Luna Blue gel tiles with white specular top highlight and deep border, plus XP Red gel tile for Close):
   - `public/icons/controls/win-minimize.png` (1:1 Luna Blue glossy `_`)
   - `public/icons/controls/win-maximize.png` (1:1 Luna Blue glossy single window square)
   - `public/icons/controls/win-restore.png` (1:1 Luna Blue glossy overlapping restore squares)
   - `public/icons/controls/win-close.png` (1:1 XP Red glossy `X`)
   - `public/icons/controls/win-help.png` (1:1 Luna Blue glossy `?`)
2. **Interactive Window Controls in `XpWindow.jsx`:**
   - Replace ASCII button labels with `<img>` elements using the 1:1 control PNGs (22x22px on desktop, 28x28px touch-friendly wrapper on mobile while keeping WCAG/usability alignment).
   - Wire real functional actions (Anti-Slop R-26):
     - **Help (`?`):** Toggles a crisp contextual info bar inside the window explaining what the panel does and where its data comes from.
     - **Minimize (`_`):** Collapses the window body down to its titlebar (clicking again restores).
     - **Maximize / Restore:** Expands the window into an enlarged, focused desktop overlay (`fixed inset-4 z-50` with Escape key support) and switches the button icon to `win-restore.png`.
     - **Close (`X`):** Collapses/dismisses the window with a clean "Re-open window" pill or restores via the bottom XP Taskbar.

---

### Requirement 4: Editable Bootstrap Template & Windows XP Control Panel CMS (Ref 2)

**Current Problem:**
- `src/pages/AdminPanel.jsx` is a monolithic 1,200+ line file styled with dark violet/cyan glassmorphism (`bg-[#0a0a1a]`), which clashes visually with the Windows XP / Frutiger Aero theme and exposes no settings for branding, icons, welcome screen, or SEO/GEO.

**Target Solution:**
1. **Authentic Windows XP Control Panel UI (`src/components/admin/`):**
   Refactor `AdminPanel.jsx` into a modular suite of components replicating **Ref 2**:
   - **Window Chrome:** Luna Blue titlebar (`Control Panel - <SiteName> CMS`) using the 1:1 generated control icons.
   - **Menu & Explorer Toolbar:**
     - Menu Bar: `File`, `Edit`, `View`, `Favorites`, `Tools`, `Help`.
     - Action Toolbar: Functional `Back` (returns to Category Home), `Up`, `Search` (filters CMS tools/items), `Folders / Classic View` toggle, and `Preview Site` link.
     - Address Bar: `Address: [Control Panel Icon] Control Panel \ <ActiveSection>` + green `Go` button.
   - **Left XP Task Pane Sidebar:**
     - **Control Panel** card: `Switch to Classic View` / `Switch to Category View` toggle button.
     - **See Also** card: Quick actions for `Preview Live Desktop`, `Export template.config.json`, `Sync / Check Neon DB`, and `Log Off`.
   - **Right Periwinkle-Blue Category Canvas (`#6375D6` Day / `#162B52` Night):**
     - **"Pick a category"** 2-column grid matching Ref 2, pairing authentic XP icons from `public/icons/xp/` with clear titles and action sub-links:
       1. **Appearance & Themes** (`Appearance.png`): Site title, OS window prefix, tagline, default theme (`light` Bliss Day / `dark` Night Aero), hero headline/subheadline, custom transparent welcome logo, and portrait photos.
       2. **Panel & Window Icons** (`Folder Options.png`): Interactive visual Icon Picker + custom upload for every window (`hero`, `pictureViewer`, `nowPlaying`, `portfolio`, `about`, `blog`, `contact`, `startMenu`).
       3. **Portfolio Projects** (`Briefcase.png`): Full CRUD, category manager, `featured` toggle, tools array, status label, and Vercel Blob image upload.
       4. **Blog & Word Documents** (`My Documents.png`): Full CRUD, Markdown editor, MS Word document filename/read-time metadata, cover upload.
       5. **User Accounts & Profile** (`User Accounts.png`): About bio, work experience, education, skills badges, social links, personal details, section drag/reorder, and CV Markdown editor.
       6. **Mail & Contact Inbox** (`OE Create Mail.png`): View incoming contact messages, mark as `read` / `replied`, delete spam.
       7. **Performance & Traffic** (`Performance.png`): Total/today/7-day views, top pages table, recent visitor log, clear log action.
       8. **Sounds & Welcome Screen** (`Audio Devices.png`): Toggle XP Welcome Screen on/off, customize welcome prompt text, enable/disable or swap startup sound URL.
       9. **SEO, GEO & Network** (`Network and Internet.png`): Canonical URL, meta title/description, keywords, `llms.txt` / JSON-LD person & organization fields.
       10. **Security Center** (`Security Center.png`): Change admin email/password (`scrypt` hashed in Neon), session verification, and one-click database health/schema check (`/api/setup`).
     - Selecting any category transitions smoothly into its high-contrast XP Property Sheet editor inside the workspace while keeping the left task pane and `Back` toolbar button accessible.

2. **Database & API Extension (`site_settings` in Neon Postgres):**
   - Add a `site_settings` table (`id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1)`, `config JSONB NOT NULL`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`) to `db/schema.sql` and `api/_lib/bootstrap.js`.
   - Create `api/settings.js`:
     - `GET /api/settings`: Public endpoint returning merged settings (`site_settings` row from Neon, or `template.config.json` defaults if not yet seeded).
     - `PUT /api/settings`: Admin-authenticated endpoint (`requireAdmin`) validating and saving updated `config` JSONB into Neon.
   - Create `src/context/SiteSettingsContext.jsx`:
     - Wraps the React app, loads `GET /api/settings` on boot (using `template.config.json` immediately so there is zero render blocking or blank flash), and exposes `settings`, `refreshSettings()`, and `updateSettings()`.

---

### Requirement 5: Open-Source Release & Downloadable Bootstrap Package

**Current Problem:**
- The repo currently mixes active React/Vercel/Neon code with legacy PHP scripts (`admin/*.php`), cPanel staging folders (`deploy-admin/`, `deploy-full/`, `deploy-full-v2/`, `deploy-v3/`, `deploy-*.zip`), root `assets/` & `images/` duplicates, `demo-videos/`, and hardcoded personal profile strings inside components.

**Target Solution:**
1. **Clean Open-Source Repository Structure:**
   ```text
   winxp-aero-portfolio-cms/
   ├── api/                        # Vercel Serverless Functions (Neon Postgres + Vercel Blob)
   │   ├── _lib/
   │   │   ├── bootstrap.js        # Auto-DDL + config-driven initial seed
   │   │   └── db.js               # Neon client, scrypt auth, token verification
   │   ├── about.js
   │   ├── auth.js
   │   ├── blogs.js
   │   ├── messages.js
   │   ├── portfolio.js
   │   ├── settings.js             # NEW: Public GET / Admin PUT site_settings
   │   ├── setup.js
   │   ├── traffic.js
   │   └── upload.js
   ├── db/
   │   ├── schema.sql              # Complete PostgreSQL schema (9 tables incl. site_settings)
   │   └── seed.mjs                # CLI seeder reading template.config.json + env vars
   ├── public/
   │   ├── audio/
   │   │   └── xp-startup.mp3
   │   ├── icons/
   │   │   ├── controls/           # 5 generated 1:1 glossy Luna window buttons
   │   │   └── xp/                 # ~35-40 curated XP icons + manifest.json
   │   ├── images/
   │   │   ├── xp-logo.png         # Transparent RGBA Windows XP flag + wordmark
   │   │   └── ...                 # Active portraits / template starter placeholders
   │   ├── llms.txt
   │   └── robots.txt
   ├── scripts/
   │   └── pack-template.mjs       # Builds clean downloadable starter zip (npm run pack:template)
   ├── src/
   │   ├── components/
   │   │   ├── admin/              # Modular XP Control Panel views & IconPicker
   │   │   ├── layout/             # Navbar (Taskbar + Start Menu), Footer
   │   │   ├── sections/           # Hero, Projects, About, LatestBlog, Contact
   │   │   └── xp/                 # XpWindow, XpWelcomeScreen, WordDocumentShell, CategoryExplorerPage
   │   ├── context/
   │   │   └── SiteSettingsContext.jsx
   │   ├── hooks/
   │   ├── pages/
   │   ├── utils/
   │   ├── App.jsx
   │   └── index.css
   ├── .env.example                # Documented env vars (DATABASE_URL, BLOB_READ_WRITE_TOKEN, etc.)
   ├── CONTRIBUTING.md             # Open-source contribution guide & icon attribution rules
   ├── DESIGN.md                   # Visual direction & contrast contract
   ├── LICENSE                     # MIT License
   ├── OPEN-SOURCE-BOOTSTRAP-SPEC.md
   ├── README.md                   # English open-source guide, 1-click Vercel deploy, CMS guide
   ├── package.json
   ├── template.config.json        # Editable zero-code starter configuration
   └── vercel.json
   ```

2. **Legacy Clutter Cleanup (on the new branch before release):**
   - Remove redundant cPanel/PHP deployment artifacts from the active template tree (`deploy-admin/`, `deploy-full/`, `deploy-full-v2/`, `deploy-v3/`, `deploy-*.zip`, `deploy.py`, `.cpanel.yml`, root `assets/` & `images/` build copies, `build_log.txt`, `agent-tools-cheatsheet.md`, `antigravity-cli-setup.md`, `admin/*.php` if superseded or clearly moved/dropped).
   - Keep `dist/` gitignored in the open-source template (Vercel builds `npm run build` automatically on push), and keep `demo-videos/` out of git so cloning/downloading the repo stays fast and small.

3. **Downloadable Bootstrap Package Generator (`scripts/pack-template.mjs`):**
   - Add `"pack:template": "node scripts/pack-template.mjs"` to `package.json`.
   - When run, it creates `dist-template/winxp-aero-portfolio-starter.zip` containing only clean template source files, `template.config.example.json` (neutral demo owner, sample project, sample blog post, neutral avatar placeholder), `db/`, `api/`, `public/icons/`, `public/images/xp-logo.png`, `README.md`, and `LICENSE`, ready to attach to a **GitHub Release** as a downloadable bootstrap zip or cloned via GitHub's **"Use this template"** button.
   - Users can also export their customized `template.config.json` directly from the Control Panel CMS (**See Also -> Export Template Config**).

4. **Licensing & Asset Notes:**
   - All React/Node/SQL source code is released under the **MIT License**.
   - `README.md` will explicitly note that Windows XP / Frutiger Aero visual motifs are nostalgic community styling inspirations and that users can replace the welcome logo, window icons, and startup audio directly from the Control Panel CMS for any personal or commercial brand.

---

## 4. Database Schema Additions (`site_settings` + Password Change Support)

```sql
CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

And a new `PATCH /api/auth` action (or `POST /api/auth?action=change-password`) protected by `requireAdmin()` so the **Security Center** category in the Control Panel lets the owner update their email or password directly in Neon Postgres without needing CLI access.

---

## 5. Phased Implementation Plan

| Phase | Scope | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1: Visual Assets & Icons** | Logo, 1:1 controls, curated icon pack | Transparent `public/images/xp-logo.png`, 5 generated 1:1 PNGs in `public/icons/controls/`, ~35-40 curated XP icons + `manifest.json` in `public/icons/xp/`. |
| **Phase 2: Config & Neon Backend** | Decouple settings from hardcoded JSX | `template.config.json`, `site_settings` table in `db/schema.sql` & `bootstrap.js`, `api/settings.js`, `PATCH /api/auth` password update, `SiteSettingsContext.jsx`. |
| **Phase 3: XP Shell & Window Upgrade** | Welcome screen + interactive titlebar | Clean transparent logo in `XpWelcomeScreen.jsx`, 1:1 generated control PNGs + working Minimize/Maximize/Help/Close in `XpWindow.jsx`, dynamic CMS icons on every section/page. |
| **Phase 4: XP Control Panel CMS** | Redesign `/admin` per Ref 2 | Modular `src/components/admin/*` with XP Control Panel Category View, Classic View toggle, Icon Picker modal, Appearance, Sounds, SEO/GEO, Security Center, Portfolio, Blog, About/CV, Inbox, and Traffic tabs. |
| **Phase 5: Open-Source Packaging** | Clean repo & bootstrap zip script | `LICENSE`, English `README.md`, `CONTRIBUTING.md`, `.env.example`, `scripts/pack-template.mjs`, and removal of legacy cPanel/PHP/zip clutter on branch `feat/opensource-xp-bootstrap`. |
| **Phase 6: QA & Delivery Gate** | Build, lint, visual & functional verification | `npm run build`, `npm run lint`, `npm run pack:template` dry-run, Bliss Day & Night Aero contrast checks, keyboard/mobile checks, and final report. |

---

## 6. Pending Confirmations Before Starting Phase 1

Please review this specification and confirm:
1. **Repository & Legacy Cleanup:** On the new open-source branch (`feat/opensource-xp-bootstrap`), is it okay to remove the old cPanel/PHP folders (`admin/*.php`, `deploy-*`, `deploy*.zip`, `.cpanel.yml`, `deploy.py`) since the project now runs on Vercel + Neon Postgres? (The old files will still remain safely in git history on earlier commits if ever needed.)
2. **Open-Source License:** Confirm **MIT License** for the template codebase.
3. **Ready to Start:** Say the word and we will begin **Phase 1** (transparent XP logo + generating the 5x 1:1 Ref 1 window control icons + curating `public/icons/xp/`)!
