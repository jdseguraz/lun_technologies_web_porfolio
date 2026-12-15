# Luna Technologies portfolio — v1

Static portfolio site for the studio. No build step, no dependencies.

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
| Contact email | `index.html` |
| Colours and fonts | `css/styles.css` (`:root`) |
| Logo | `assets/lun-isotipo.svg`, `assets/lun-wordmark.svg` (web, `currentColor`); originals from Figma in `assets/brand/` |

### Add a project

Append an object to `window.PROJECTS` in `js/projects.js` with `cover: { src, alt }` pointing to a 1600×1000 screenshot in `assets/work/`, and set `url` when the site is live. Then add `p.<slug>.client`, `p.<slug>.summary` (and `p.<slug>.status` if any) to each language in `js/i18n.js`; English is the fallback for anything missing.

### Languages

The site ships in the 10 most spoken languages (Ethnologue 2025, total speakers): English, Mandarin Chinese, Hindi, Spanish, Arabic (right-to-left), French, Bengali, Portuguese, Russian and Indonesian. The first visit follows the browser language; a choice in the globe menu is remembered. Translations were drafted for v1 and should get a native-speaker review before launch.

## Before launch

- Replace the sample contact email in `index.html`.
- Add live URLs for each project.
- Have native speakers review the translations.
