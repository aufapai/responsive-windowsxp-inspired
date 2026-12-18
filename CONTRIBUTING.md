# Contributing to WinXP & Frutiger Aero Portfolio Bootstrap

Thank you for helping improve this open-source portfolio & CMS template.

## Development Workflow
1. Fork this repository and create a feature branch: `git checkout -b feat/your-feature`
2. Install dependencies: `npm install`
3. Start the frontend dev server: `npm run dev` (or `vercel dev` to test `/api/*` locally)
4. Verify your changes before opening a PR:
   - `npm run build`
   - `npm run lint`
   - `npm run pack:template`

## Asset & Icon Guidelines
- All custom window control icons belong in `public/icons/controls/` as 1:1 transparent PNGs.
- Curated Windows XP icons live in `public/icons/xp/` and must be registered in `public/icons/xp/manifest.json` to appear in the Control Panel Icon Picker.
- Keep personal data out of template defaults (`template.config.json` and `scripts/pack-template.mjs`).
- Windows XP / Frutiger Aero visual motifs are nostalgic community tributes; ensure all code contributions remain MIT-compatible.
