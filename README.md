# Responsive Windows XP & Frutiger Aero Inspired Portfolio CMS

An open-source, responsive **Windows XP Luna + Frutiger Aero** personal portfolio and CMS starter built with **React 19**, **Vite 7**, **Tailwind CSS 3**, **Anime.js v4**, **Vercel Serverless Functions**, and **Neon Postgres**.

Repository: [https://github.com/aufapai/responsive-windowsxp-inspired](https://github.com/aufapai/responsive-windowsxp-inspired)

---

## Key Features

- **Authentic Windows XP & Frutiger Aero Shell:**
  - Interactive `<XpWindow>` containers with 1:1 glossy Luna Minimize, Maximize/Restore, Help, and Close buttons.
  - Bottom Windows XP Start Taskbar with live clock, 2-column Start Menu, and **Bliss Day / Night Aero** theme switcher.
  - Optional XP Welcome Screen with startup audio (`/audio/xp-startup.mp3`) and matching `/admin` XP login screen.
- **Microsoft Word XP Blog Reader:**
  - Markdown articles render inside an authentic Word XP document workspace (`<slug>.doc - Microsoft Word`) with formatting toolbar, ruler, and print support.
- **Windows XP Control Panel CMS (`/admin`):**
  - Modeled after the classic XP Control Panel (Category View + Classic View toggle).
  - **Appearance & Themes:** Edit site name, tagline, hero copy, theme mode, transparent logo, and portraits.
  - **Panel & Window Icons:** Swap icons for every window from the bundled XP Icon Pack or upload custom 1:1 PNGs via Vercel Blob.
  - **Portfolio, Blog, About/CV, Inbox & Analytics:** Full CRUD backed by Neon Postgres.
  - **Security Center:** Update admin email/password (`scrypt` hashed) and verify database schema in one click.
- **Zero-Config Defaults:**
  - Works out of the box via `template.config.json` even before connecting a database.

---

## Quick Start (Local Demo — No Database Required)

You can run the full portfolio **and** the `/admin` Windows XP Control Panel CMS locally without setting up Neon Postgres or any backend:

1. **Clone & Install**
   ```bash
   git clone https://github.com/aufapai/responsive-windowsxp-inspired.git
   cd responsive-windowsxp-inspired
   npm install
   ```
2. **Run Locally (Zero-Backend Demo Mode)**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` for the desktop portfolio or `http://localhost:5173/admin` for the Control Panel CMS. When no backend API is detected, `/admin` automatically enters **Local Demo Mode** (persisting settings in `localStorage`).

---

## Connect Your Own Backend (PHP, Node, Python, Go, or Neon Postgres)

The frontend communicates with a clean REST JSON contract defined in `src/utils/apiConfig.js`. You can point it to **any backend** by setting `VITE_API_BASE_URL` in `.env.local`:

- **PHP / Laravel / Express / FastAPI / Go:**
  ```env
  VITE_API_BASE_URL=http://localhost:8000/api
  ```
  Implement JSON endpoints for `/auth`, `/settings`, `/portfolio`, `/blogs`, `/about`, `/messages`, `/traffic`, and `/upload`.
- **Included Vercel Serverless + Neon Postgres (`/api`):**
  1. Push your repository to GitHub and import it into **Vercel**.
  2. Connect **Neon Postgres** in Vercel Storage (automatically sets `DATABASE_URL`).
  3. Set `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` in Vercel Environment Variables.
  4. *(Optional)* Connect **Vercel Blob** for direct image/icon uploads (`BLOB_READ_WRITE_TOKEN`).
  5. Visit `https://<your-domain>.vercel.app/api/setup` to initialize the tables, then log in at `/admin`.

---

## Update Log (v3.0.0)

- **Windows XP Control Panel CMS (`/admin`):** Added modular Category View & Classic View Control Panel UI to customize branding, theme mode, panel icons, welcome screen, portfolio projects, blog posts, about/CV, inbox, traffic analytics, and security settings.
- **1:1 Glossy Window Controls:** Replaced plain text window controls with custom 1:1 Luna Blue & Red PNG assets (`minimize`, `maximize`, `restore`, `close`, `help`) with interactive minimize/maximize/help/close behaviors.
- **Curated XP Icon Pack & Picker:** Bundled curated Windows XP icons in `public/icons/xp/` with a CMS Icon Picker and Vercel Blob upload support.
- **Clean Open-Source Bootstrap:** Removed all personal portfolio data, emails, and legacy PHP/cPanel artifacts while preserving template attribution and credits.

---

## Credits & Attribution

- **Template Author & Watermark:** Created by **Aufa Rafii Hadibrata** ([@aufapai](https://github.com/aufapai)) — Website: [aufarafii.my.id](https://aufarafii.my.id) · Email: [aufatea1@gmail.com](mailto:aufatea1@gmail.com) · Repo: [https://github.com/aufapai/responsive-windowsxp-inspired](https://github.com/aufapai/responsive-windowsxp-inspired). Please keep the footer template attribution watermark intact when using this starter.
- **Frutiger Aero Aesthetic Inspiration:** Glossy glassmorphism, translucent taskbar, specular highlights, and aero UI elements inspired by [ashexs/FrutigerAero](https://github.com/ashexs/FrutigerAero/).
- **Windows XP High Resolution Icon Pack:** Curated XP icon assets in `public/icons/xp/` are sourced from **marchmountain**'s [Windows-XP-High-Resolution-Icon-Pack (Release 02)](https://github.com/marchmountain/-Windows-XP-High-Resolution-Icon-Pack/releases/tag/02).
- **License:** Source code and template architecture are released under the [MIT License](LICENSE).
