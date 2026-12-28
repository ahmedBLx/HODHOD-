# Beyond Walls — The Art of Transformation

Website for **Beyond Walls Interior Design**. The home page builds a living room in real 3D as you scroll (illustrative size 6.0 × 4.5 × 3.0 m), layer by layer: structure → engineering → wall preparation → ceiling → materials → furniture → final touch. Further pages: Services, Process, Projects, About and Contact (a six-step project planner).

## Run it

| Goal | Command |
|---|---|
| Open the site | double-click **`dist/index.html`** (one self-contained file that works offline; fonts load online) |
| Develop with live reload | `npm install` once, then `npm run dev` |
| Rebuild `dist/index.html` | `npm run build` |

Deploy: upload `dist/index.html` to any static host.

## Project structure

```
index.html                    all page markup (views: home, services, process, projects, about, start)
src/
  main.js                     boot order: content → nav → router → smooth scroll → 3D
  router.js                   hash routes (#home, #services, …); pauses home triggers on other pages
  styles/main.css             the single stylesheet, in numbered sections:
                              1 tokens · 2 base · 3 components · 4 nav · 5 transformation
                              5b caption/ring · 6 home sections · 7 footer · 8 pages · 9 planner · 10 responsive
  content/site.js             ALL copy & settings (stages, services, process, FAQ, planner, social, endpoints)
  utils/
    scroll.js                 the one scroll system (Lenis smooth scroll + scrollToY + lockScroll)
    renders.js                every .webp in assets/renders, available by file name
    quality.js                device profile → render settings
    webgl.js                  WebGL detection
  assets/renders/*.webp       all images (hero, featured, philosophy, footer, stage stills)
  components/
    navigation/               navbar, active indicator, full-screen menu
    home/                     philosophy band, featured carousel, newsletter, social
    scroll-experience/
      ScrollExperience.js     lazy-loads 3D, GSAP timeline, ScrollTrigger, on-demand rendering
      ExperienceOverlay.js    hero → caption, stage list + progress ring, bottom pipeline
      fallback.js             still presentation when WebGL is unavailable
    pages/                    services finder, process timeline, checklist, FAQ
    planner/                  6-step project planner → copyable brief
    projects/                 projects grid
    common/reveal.js          fade-in on scroll
  three-scene/
    SceneCanvas.js            renderer, post-processing, adaptive + motion/still resolution
    CameraRig.js              camera path & framing per screen size
    Lighting.js · Blueprint.js · materials.js · textures.js · config.js · helpers.js
    layers/                   Structure · Electrical · WallPreparation · Ceiling · Finishes · Furniture · Decoration
```

**Rules that keep the project tidy:**
- Text and settings go in `content/site.js` only.
- Styles go into the matching numbered section of `main.css`; don't append override blocks at the end.
- Images go in `assets/renders` as `.webp` (about 1100–1400 px wide). Keep the originals in `_sources/`, outside `src`.
- Every scroll movement goes through `utils/scroll.js`.

## The model & the story

- **Final composition:** a vertical exploded stack, as in the hero visual. From the bottom up: the finished room on a glowing plinth, the raw brick shell with its wall services, the ceiling services and metal framework, and the finished ceiling with its cove light, all inside a thin gold frame. The levels are set in `three-scene/config.js` (`STACK`).
- **One angle:** every camera state shares the same azimuth and elevation (`CameraRig.js`, `AZ`/`EL`). Scrolling only changes the distance and target height, so the view never switches perspective.
- **First scroll:** the hero is the live 3D model, already finished. Over the first 4% of the scroll (`REWIND`) the whole build plays backwards into the gold blueprint. The rest of the scroll rebuilds it layer by layer into the same stack. The raw shell lifts off the finished walls at the end of Wall Preparation.
- **Poster:** `assets/renders/hero-stack.webp` is a still of that exact first view. It shows only while the 3D loads.

## Scroll experience: how it stays smooth and light

- **Smooth scroll:** Lenis (inertia scrolling on desktop) drives GSAP's ticker, so the 3D scrub stays in sync. Phones keep native touch scrolling, and reduced-motion users get plain scrolling.
- **On-demand rendering:** the 3D only draws when something changes. While you scroll it draws lighter frames (about 80% resolution); about 0.2 s after you stop, it draws one sharp frame (about 120%). An adaptive loop lowers the resolution on slow devices.
- **Framing:** on desktop the room sits between the caption and the stage list. On tablets it moves right, and on phones it sits below the caption.
- **Clarity:** each stage shows a large outlined number, a gold rule that draws in, and a title revealed from a mask. A progress ring around the active stage shows how far through that layer you are, and the bottom pipeline fills with scroll.

## Settings to fill in (`src/content/site.js`)

- `SOCIAL`: your Instagram, Behance, Pinterest and LinkedIn URLs.
- `NEWSLETTER.endpoint` and `FORM_CONFIG.endpoint`: where emails and project briefs are sent. Until these are set, both run in demo mode.

## Cleanup

Run **`cleanup.cmd`** once (double-click it). It removes files from earlier versions that are no longer used, and moves the original JPG images into `_sources/`.

## Notes

- The 3D room and the "3D Model Study" images are illustrative visualizations, not construction drawings.
- The "Signature Study" images are design visuals, not photographs of completed client projects.

## Arabic / English

- The page is written in English; `src/i18n/ar.js` holds the Arabic for every
  piece of copy (keyed by the exact English text) plus a few patterns
  (`3 of 8 ready`, `Stage 2: …`).
- `src/i18n/i18n.js` translates the page at start-up and keeps text that
  scripts add later translated; Arabic switches the page to RTL.
- The navbar button switches language (saved on the device; `?lang=ar` also
  works). Arabic-language browsers open in Arabic by default.
- **When you add or change English copy, add the same line to `ar.js`.**
  Anything missing simply stays in English.
