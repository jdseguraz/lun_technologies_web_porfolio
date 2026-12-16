# Luna Technologies portfolio — v1

Static portfolio site for the studio: websites, apps, automation, AI and business software. No build step, no dependencies.

## Run locally

```bash
node scripts/serve.mjs
```

Open `http://localhost:4321`.

## What to edit

| To change | File |
|---|---|
| Projects (add, remove, reorder) | `js/projects.js` |
| All visible text, in 10 languages | `js/i18n.js` |
| Order of services and steps, tools marquee | `js/main.js` (`SERVICES`, `STEPS`, `TOOLS`) |
| Contact email and WhatsApp | `js/main.js` (`CONTACT`) |
| Colours and fonts | `css/styles.css` (`:root`) |
| 3D moon in the hero | `scripts/blender/moon.py` builds the isotipo in Blender and renders `assets/moon/frame-00…40.webp`; re-render with `blender -b -P scripts/blender/moon.py -- --frames` (`--preview` for one still) |
| Intro animation | `scripts/blender/intro.py` renders the logo assembling itself (`-- --frames --out=<folder>`, `--test` for five stills); encode the PNGs onto `#0a0c11` into `assets/intro/intro.mp4` (1600×900) and `intro-960.mp4` with ffmpeg. Its last frame must stay identical to `frame-20.webp`, which `js/intro.js` swaps in and flies to the hero |
| Logo | `assets/lun-isotipo.svg`, `assets/lun-wordmark.svg` (web, `currentColor`); originals from Figma in `assets/brand/` |

### Add a project

Append an object to `window.PROJECTS` in `js/projects.js` with `cover: { src, width, height, alt }` pointing to a screenshot in `assets/work/` saved as WebP (up to 1600 px wide) with an 800 px copy beside it named `<name>-800.webp`, which phones and the grid use, a `glow` colour for the featured carousel, and set `url` when the site is live. Every project appears twice: on the featured 3D carousel (`js/warp-carousel.js`, cards painted in `js/main.js`) and in the "All projects" masonry below it. A tall full-page screenshot keeps its height in the masonry, which is what gives it the Pinterest look. Then add `p.<slug>.client`, `p.<slug>.summary` (and `p.<slug>.status` if any) to each language in `js/i18n.js`; English is the fallback for anything missing.

### Languages

The site ships in the 10 most spoken languages (Ethnologue 2025, total speakers): English, Mandarin Chinese, Hindi, Spanish, Arabic (right-to-left), French, Bengali, Portuguese, Russian and Indonesian. The first visit follows the browser language; a choice in the globe menu is remembered. Translations were drafted for v1 and should get a native-speaker review before launch.

## Before launch

- Add LauDesign's live URL once it is published. Only projects whose clients allow it get a link (today CONTRA/LUZ and ESSENCS); the rest stay private.
- Have native speakers review the translations.
