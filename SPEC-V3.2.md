# WinXP & Frutiger Aero Portfolio CMS - Version 3.2 Specification

**Document ID:** `SPEC-V3.2.md`  
**Target Version:** `v3.2.0`  
**Base Version:** `v3.1.0` (Windows XP Luna + Frutiger Aero Desktop OS, Control Panel CMS, BSOD 404, Task Manager Traffic Monitor, Hero/Category CMS, Blogger Rich HTML Editor)  
**Target Repositories:**
- `aufa-porto` (`main` — Live Vercel Deployment)
- `responsive-windowsxp-inspired` (Open-Source Template & Sub-repo)

---

## 1. Overview & v3.2 Delta

Version 3.2 upgrades the content authoring, media workflow, and visitor communication flows based on **Ref 1** and **Ref 2**:

1. **Blogger & Portfolio Media Upload + Auto-Compression (Images → WebP & Video Optimization) (Ref 1)**
2. **Visual File & Media Manager (XP Explorer Card Grid) (Ref 1)**
3. **Draggable XP Notepad / Editor Popup Window (Task Manager Style) (Ref 1)**
4. **Direct WhatsApp / Phone / Email Reply in Mail Inbox & Public Contact Form Update (Ref 2)**

> **Status:** Specification only (belum mengubah kode aplikasi). Menunggu review & konfirmasi sebelum implementasi.

---

## 2. Feature Specifications

### Feature 1: Blogger & Portfolio Media Upload + Auto-Compression (Images → WebP & Video Optimization) (Ref 1)

**Goal:** Enable direct image **and** video uploads inside the Blogger/Rich HTML Editor, Blog Cover, Portfolio Cover, and Appearance settings—with automatic client-side compression to **WebP** (images) and size/resolution optimization (videos) so assets stay fast, lightweight, and easy to manage.

#### Problem Diagnosis (Current Gaps)
- `api/upload.js` currently rejects video MIME types (`ALLOWED_TYPES` only allows `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/avif`) and caps base64 JSON payloads at `5 MB`. On Vercel serverless functions, the hard request body limit is **4.5 MB**, so raw uploads larger than ~3.3 MB fail with `HTTP 413`.
- `src/utils/contentRenderer.jsx` strips `<video>`, `<source>`, `<figure>`, and `<figcaption>` because they are missing from `ALLOWED_TAGS` and `isHtmlContent()`.
- `src/components/admin/RichHtmlEditor.jsx` `handleInsertVideo()` only prompts for YouTube URLs—there is no direct video file upload, no client-side WebP compression, and no Media Library picker.

#### Client-Side Media Optimizer (`src/utils/mediaOptimizer.js`)
- **Image Auto-Compression to WebP:**
  - Convert `image/jpeg`, `image/png`, `image/bmp`, and non-animated images client-side using `HTMLCanvasElement` + `canvas.toBlob(cb, 'image/webp', 0.82)`.
  - Configurable max width `1600px` (preserve aspect ratio & alpha channel).
  - Skip conversion if the input is an animated GIF (`image/gif`) or already a smaller `image/webp`.
  - Rename output filename extension to `.webp` (e.g., `hero-banner.png` → `hero-banner.webp`).
  - Return optimization metadata:
    ```json
    {
      "file": "<Blob|File>",
      "filename": "example.webp",
      "mimeType": "image/webp",
      "originalSize": 1842310,
      "compressedSize": 214520,
      "savedPercent": 88,
      "width": 1600,
      "height": 900
    }
    ```
- **Video Auto-Compression / Optimization:**
  - Accept `video/mp4`, `video/webm`, `video/quicktime`.
  - Validate duration & file size before upload.
  - When a video exceeds the threshold and the browser supports `MediaRecorder` + canvas capture, downscale to max **720p** and cap video bitrate around **1.5–2 Mbps** (`video/webm`).
  - Graceful fallback: if browser lacks codec support, keep original MP4/WebM and show a clear compression warning.
  - Enforce configurable limits:
    - **Production (Vercel Blob Client Upload):** max `25 MB` per video.
    - **Local Demo Mode (`localStorage`):** `2 MB` warning (or temporary Object URL preview notice so `localStorage` quota does not overflow).

#### Backend Upload & Direct Blob Strategy (`api/upload.js`)
- Expand allowed MIME types:
  - Images: `image/webp`, `image/jpeg`, `image/png`, `image/gif`, `image/avif`
  - Videos: `video/mp4`, `video/webm`
- **Dual Upload Mode:**
  1. **Vercel Blob Client Direct Upload** (`@vercel/blob/client` `handleUpload` token route) for larger images & videos so uploads bypass the 4.5 MB Vercel serverless body limit.
  2. **Legacy Base64 Endpoint** retained for small compressed WebP images (`< 3 MB`) and backward compatibility.
  3. **Zero-Backend Local Demo Mode** fallback (Data URL for small images, Object URL + warning for larger videos).
- Record every uploaded asset in `media_assets` (`url`, `pathname`, `mime_type`, `size_bytes`, `uploaded_by`, `created_at`).

#### Rich HTML Editor & Content Renderer Updates
- **`src/components/admin/RichHtmlEditor.jsx`:**
  - Toolbar controls:
    - `Upload Img (Auto WebP)` — compresses image to WebP before uploading & inserting.
    - `Upload Video` — optimizes & uploads MP4/WebM directly.
    - `Media Library` — opens `<MediaManagerModal />` to reuse uploaded files.
    - Retain `Img URL` and `YouTube Embed`.
  - Insert clean responsive markup:
    - Images: `<figure><img src="..." alt="..." loading="lazy" /><figcaption>...</figcaption></figure>`
    - Videos: `<figure><video controls playsinline preload="metadata" src="..."></video></figure>`
- **`src/utils/contentRenderer.jsx`:**
  - Add `'VIDEO'`, `'SOURCE'`, `'FIGURE'`, `'FIGCAPTION'` to `ALLOWED_TAGS`.
  - Add `video` and `figure` to `isHtmlContent()`.
  - Allow safe video attributes (`controls`, `playsinline`, `preload`, `poster`, `muted`, `loop`, `src`, `type`) while continuing to strip `on*` and `javascript:` attributes.
  - Add responsive Tailwind styling classes (`[&_video]:w-full [&_video]:max-h-[520px] [&_video]:rounded [&_video]:border [&_video]:border-line [&_video]:bg-black`, `[&_figure]:my-4`, `[&_figcaption]:text-xs [&_figcaption]:text-muted [&_figcaption]:mt-1.5`).
- **`src/pages/AdminPanel.jsx`:**
  - Route Blog cover upload, Portfolio cover upload, and Control Panel branding/portrait uploads (`SettingsCategoryEditors.jsx`) through `mediaOptimizer.js` so all uploads auto-compress to WebP and show a small badge (e.g., `WebP 148 KB • saved 82%`).

---

### Feature 2: Visual File & Media Manager (XP Explorer Card Grid — Ref 1 Style)

**Goal:** Preserve the clean visual card-grid layout shown in **Ref 1** for managing Portfolio Projects, Blog Posts, and uploaded media files so everything stays organized and easy to edit or reuse.

- **Portfolio & Blog Card Grid:**
  - Keep the clean card-grid view in `PortfolioTab` (thumbnail + category badge + title + excerpt + `Edit` / `Delete` actions).
  - Add an optional card-grid view (with cover thumbnail) to `BlogsTab` alongside the list view.
- **Dedicated Media & File Manager Category + Reusable Picker Modal:**
  - Add `media` entry in `CP_CATEGORIES` (`Media & File Manager`, icon `/icons/xp/My Pictures.png`).
  - Create reusable component `src/components/admin/MediaManagerModal.jsx` triggerable from:
    - Control Panel Home (`Media & File Manager`)
    - Blog Notepad Editor & Cover Image field
    - Portfolio Notepad Editor & Cover Image field
    - `RichHtmlEditor` toolbar (`Media Library` button)
    - Appearance & Branding image fields
- **Backend Media API (`api/media.js` or `GET`/`DELETE` on `api/upload.js`):**
  - `GET /api/media?type=all|image|video&q=...`: Returns rows from `media_assets` ordered by `created_at DESC`.
  - `DELETE /api/media?id=<id>`: Deletes blob from Vercel Blob via `del(asset.url)` when `BLOB_READ_WRITE_TOKEN` is configured, then deletes the database row from `media_assets`.
  - **Local Demo Mode fallback:** Stores metadata in `localStorage` (`winxp_demo_media`) so the file manager works offline/without backend.
- **Card Grid UI:**
  - Filter tabs: `All Files`, `Images (WebP)`, `Videos`.
  - Search bar by filename/URL.
  - Drag-and-drop upload zone with live auto-compression progress indicator (`Compressing to WebP...`, `Optimizing video...`, `Uploading...`).
  - Each file card displays:
    - Thumbnail preview (or `<video>` preview frame)
    - Format & size badge (e.g. `WEBP • 142 KB` or `WEBM • 3.2 MB`)
    - Quick actions: `Insert / Select`, `Copy URL`, `Preview`, `Delete`.

---

### Feature 3: Draggable XP Notepad / Editor Popup Window (Task Manager Style — Ref 1)

**Goal:** Clicking `Edit`, `+ New Post`, or `+ New Project` on a card should open the editor as a **floating, draggable Windows XP Notepad popup window** (identical window behavior to `TaskManagerTraffic.jsx`) on top of the File/Card Grid—so the grid stays visible behind it.

#### Reusable Draggable XP Window (`src/components/admin/XpAdminPopupWindow.jsx`)
- Extract drag, position, maximize/restore, and minimize mechanics from `src/components/admin/TaskManagerTraffic.jsx` into a single shared component.
- **Props:**
  - `title` (string, e.g., `Optimasi Workflow - Project Notepad`)
  - `icon` (string, default `/icons/xp/Notepad.png`)
  - `defaultWidth` (number, default `920`)
  - `defaultHeight` (number|string, default `'82vh'`)
  - `minimized` (boolean)
  - `zIndex` (number)
  - `onFocus` / `onMinimize` / `onClose` (callbacks)
  - `menuItems` (optional Notepad menu bar items)
  - `statusLeft` / `statusRight` (status bar text)
  - `children` (editor content)
- **Behaviors:**
  - Mouse & touch dragging via the Luna Blue titlebar.
  - Maximize / Restore toggle and Minimize to the Admin XP Taskbar.
  - Close button triggers unsaved-changes confirmation when form is dirty.
  - Responsive docking: full-viewport modal on mobile screens (`< 768px`) with comfortable padding.

#### Wiring Blog & Portfolio Editors into Notepad Popups
- In `BlogsTab` and `PortfolioTab` (`src/pages/AdminPanel.jsx`):
  - Keep the **Card Grid** mounted and visible underneath.
  - Clicking `Edit` or `+ New Post` / `+ New Project` spawns an `<XpAdminPopupWindow>` styled like **Windows XP Notepad / WordPad**:
    - Titlebar: `<Title> - Blog Notepad` / `<Title> - Project Notepad`
    - Menu Bar:
      - `File` (`Save`, `Close`)
      - `Insert` (`Upload WebP`, `Upload Video`, `Media Manager`)
      - `View` (`Compose`, `HTML Source`, `Live Preview`)
    - Status Bar: auto-compress status, word/character count, and `Saved` / `Unsaved changes` state.

#### Admin XP Taskbar Integration (`src/pages/AdminPanel.jsx`)
- Every open editor popup renders as a live taskbar pill next to `Control Panel` and `Windows Task Manager` (with Notepad icon + truncated document title).
- Clicking a taskbar pill toggles minimize / restores & focuses the window.
- Dynamic `zIndex` stacking brings whichever window (`Control Panel`, `Task Manager`, `Notepad Editor`, `Media Manager`) was last clicked to the front.

---

### Feature 4: Direct WhatsApp / Phone / Email Reply in Mail Inbox & Public Contact Form Update (Ref 2)

**Goal:** Fix the missing phone/WhatsApp field shown in **Ref 2** (`Mail & Contact Inbox`) so visitors can leave their WhatsApp/phone number on the main site, owners display direct WhatsApp/phone contact options publicly, and admins can reply in 1 click via **WhatsApp**, **Call (Phone)**, or **Email** directly from the inbox.

#### Database Schema & Migration (`db/schema.sql` & `api/_lib/bootstrap.js`)
- Add `phone TEXT NOT NULL DEFAULT ''` to `contact_messages`:
  ```sql
  ALTER TABLE contact_messages
    ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '';
  ```
- Also include `phone` directly inside the `CREATE TABLE IF NOT EXISTS contact_messages` definition in both `db/schema.sql` and `api/_lib/bootstrap.js`.

#### Messages API (`api/messages.js`)
- **`POST /api/messages`:**
  - Accept optional `phone` (or alias `whatsapp`), trim/sanitize it, and insert into `contact_messages.phone`.
  - Keep `name`, `email`, and `message` as required fields (with `subject` and `phone` optional).
- **`GET /api/messages`:** Returns `id`, `name`, `email`, `phone`, `subject`, `message`, `status`, `created_at`.
- **`PATCH /api/messages`:** Existing status transition endpoint (`'unread' | 'read' | 'replied'`).
- **`DELETE /api/messages`:** Existing delete endpoint.

#### Public Main Page & `/contact` Form
- **`src/components/sections/Contact.jsx`** (used on homepage `#contact` and `/contact`):
  - Add **WhatsApp / Phone Number** input (`id="phone"`, type `tel`, placeholder `+62 812-3456-7890 / 0812...`).
  - Add optional **Subject** input (`id="subject"`, placeholder `Project / Collaboration / Inquiry`).
  - Pass `phone` and `subject` in `messageStore.send(formData)`.
  - On the left Contact Card, display clickable **WhatsApp** (`https://wa.me/...`) and **Phone** (`tel:...`) buttons alongside Email, LinkedIn, Instagram, and Linktree when configured.
- **`template.config.json` & `src/components/admin/SettingsCategoryEditors.jsx`:**
  - Add `seoGeo.whatsappNumber` (digits, e.g. `6281234567890`) and `seoGeo.phoneDisplay` (e.g. `+62 812-3456-7890`).
  - Expose both fields in Control Panel → **SEO, GEO & Network** so owners can update their public WhatsApp & phone contact without editing code.

#### Phone Normalization & Reply URL Helper (`src/utils/contactLinks.js`)
- `normalizeWhatsAppNumber(raw, defaultCountryCode = '62')`:
  - Strip all non-digit characters.
  - Leading `0` → replace with `62` (e.g., `081234567890` → `6281234567890`).
  - Leading `8` → prefix `62`.
  - Validate length (`8–15` digits); return `''` if invalid.
- `buildWhatsAppReplyUrl(msg)`:
  - Builds `https://wa.me/${waNum}?text=${encodeURIComponent(greeting)}` with pre-filled context referencing `msg.name` and optional `msg.subject`.
- `buildMailtoReplyUrl(msg)`:
  - Builds `mailto:${msg.email}?subject=${encodeURIComponent('Re: ' + (msg.subject || 'Pesan dari Website Portfolio'))}&body=${encodeURIComponent(greeting)}`.
- `buildTelUrl(raw)`:
  - Builds `tel:+${waNum}` (or cleaned phone digits).

#### Mail & Contact Inbox UI (`MessagesTab` in `src/pages/AdminPanel.jsx`)
- Card header clearly displays:
  - Subject (fallback: `No Subject`)
  - Sender Name, Email, **WhatsApp / Phone Number** (if present), and Timestamp
  - Status badge (`Unread` / `Read` / `Replied`)
- Direct 1-click reply action bar on each message card:
  - **Reply WhatsApp** (green button, opens `wa.me` in new tab and optionally marks status `replied`; shown when `normalizeWhatsAppNumber(m.phone)` is valid).
  - **Call / Phone** (`tel:` link when `m.phone` is present).
  - **Reply Email** (`mailto:` link with pre-filled `Re:` subject and greeting; always shown when `m.email` is valid).
  - **Mark Replied** toggle button (`PATCH /api/messages`).
  - **Delete** button (existing).

---

## 3. Implementation Phases & File Matrix

| Phase | Scope | Files |
| :--- | :--- | :--- |
| **Phase 1: DB & API** | Add `phone` column to `contact_messages`, expand upload MIME types & Vercel Blob client direct upload, add media list/delete API | `db/schema.sql`, `api/_lib/bootstrap.js`, `api/messages.js`, `api/upload.js`, `api/media.js` |
| **Phase 2: Media Optimizer & Manager** | Client-side WebP/video compression, allow `<video>`/`<figure>` safely, Media Manager modal & toolbar wiring | `src/utils/mediaOptimizer.js`, `src/utils/contentRenderer.jsx`, `src/components/admin/MediaManagerModal.jsx`, `src/components/admin/RichHtmlEditor.jsx` |
| **Phase 3: XP Notepad Popup & Taskbar** | Extract draggable popup shell from Task Manager, open Blog/Project editors as Notepad popups over card grid, live taskbar pills & z-index stacking | `src/components/admin/XpAdminPopupWindow.jsx`, `src/components/admin/TaskManagerTraffic.jsx`, `src/pages/AdminPanel.jsx` |
| **Phase 4: Contact WA/Phone & Inbox Reply** | Phone normalization helper, public Contact form & left card WA/Phone buttons, CMS settings fields, 1-click inbox reply buttons | `src/utils/contactLinks.js`, `src/components/sections/Contact.jsx`, `src/components/admin/SettingsCategoryEditors.jsx`, `template.config.json`, `src/pages/AdminPanel.jsx` |
| **Phase 5: Cross-Repo Sync & Verification** | Sync v3.2 changes across both `aufa-porto` and `responsive-windowsxp-inspired`, verify build & all user flows | Both repos |

---

## 4. Verification Checklist

- [ ] **Auto-Compress Image → WebP:** Uploading a large `.jpg`/`.png` converts it to `.webp` (max 1600px width), preserves PNG alpha, shows compression ratio badge, and displays correctly in Blog/Portfolio/Preview.
- [ ] **Video Upload & Playback:** Uploading `.mp4`/`.webm` succeeds via Vercel Blob direct upload (or Demo Mode notice), is not stripped by `contentRenderer.jsx`, and plays inline with controls.
- [ ] **Media & File Manager:** Card grid lists images & videos with filters (`All`, `Images`, `Videos`), `Insert / Select`, `Copy URL`, `Preview`, and `Delete` working in both Neon/Blob and Local Demo Mode.
- [ ] **XP Notepad Popup & Taskbar:** Clicking `Edit` or `+ New` opens a draggable, maximizable, minimizable XP Notepad popup over the card grid; taskbar pill focuses/minimizes cleanly; mobile docks full-width cleanly.
- [ ] **Public Contact & Direct Reply:** Homepage `#contact` and `/contact` accept WhatsApp/Phone + Subject; left card shows owner WA/Phone buttons; Mail Inbox displays sender's number + working 1-click **Reply WhatsApp**, **Call**, **Reply Email**, and **Mark Replied** buttons.
- [ ] **Build Pass:** `npm run build` passes cleanly in both `aufa-porto` and `responsive-windowsxp-inspired`.
