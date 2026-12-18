# DESIGN.md - Aufa OS (Windows XP Luna + Frutiger Aero Edition)

## Brand Identity (Owner-Supplied Direction - R-37)
- **Owner:** Your Name (Pai)
- **Visual Direction:** Windows XP Luna + Frutiger Aero Desktop OS (explicitly chosen by the owner based on 4 desktop/Frutiger Aero reference collages, `github.com/ashexs/FrutigerAero`, and 2 personal portrait photos `aufa-batik-laptop.jpg` and `aufa-casual-portrait.jpg`).
- **Owner Override Note (R-37):** Glossy aqua gradients, translucent Frutiger Aero glass panels, Bliss sky/hill wallpaper, and Windows XP chrome are intentional brand-identity motifs supplied by the owner. Every readable content pane uses crisp high-contrast surfaces (>= 10:1 contrast) to maintain WCAG AA/AAA legibility.
- **Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 2`

## Color System (R-21, R-25, R-29, R-34)
### Day / Bliss Aero Mode (Default)
- Wallpaper: Azure Sky (`#1B78E0` -> `#5BB8FF` -> `#BCE7FF`) + Bliss Hill Green (`#4BA81E` -> `#7AD134`)
- Window Chrome: XP Luna Blue (`#0E53C6` / `#245EDB`) + Classic Silver Bevel (`#ECE9D8`)
- Readable Content Surface: `#FFFFFF` & `#F4F8FD` with Deep Ink `#102038` (Contrast > 14:1)
- Muted Text: `#3E5370` (Contrast on white: 7.8:1)
- Primary Aero Accent: Glossy Aqua Blue (`#0E6FE8`) & XP Start Green (`#3E9D22`)

### Night / Vista Midnight Aero Mode (Full Toggle Support)
- Wallpaper: Deep Twilight Sky (`#09162B` -> `#0F2C54` -> `#114B5F`) + Deep Forest Horizon (`#143B24`)
- Window Chrome: Dark Aero Glass (`#0E264D` / `#163B75`) + Slate Bevel (`#1E2D45`)
- Readable Content Surface: `#0D1829` & `#132238` with Chalk Ink `#F1F6FC` (Contrast > 13:1)
- Muted Text: `#9BB2CE` (Contrast on `#0D1829`: 8.4:1)
- Primary Aero Accent: Luminous Aqua (`#38BDF8`) & Emerald (`#34D399`)

## Typography (R-06)
- **UI Chrome & Window Titles:** `Trebuchet MS`, `Tahoma`, `Plus Jakarta Sans` (authentic Windows XP Luna system voice)
- **Readable Body & Case Studies:** `Plus Jakarta Sans` (clean modern legibility for Indonesian/English long-form reading)
- **Retro Metadata & Address Bars:** `IBM Plex Mono` & `Pixelify Sans` (sparingly for OS paths `C:\Portfolio\...`, clock, and status counters)

## Motion Choreography (R-19, Anime.js v4, MOTION 2)
- Window entrance staggered pop-in via `createTimeline()` + `stagger(65)` (runs once on load).
- Category filter & tab transitions via `animate()` + `stagger(35)`.
- Scroll-linked reading progress bar in `ProjectDetail` via `onScroll()`.
- Respects `prefers-reduced-motion: reduce` via `useAnimeScope`.
