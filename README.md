# Beyond Walls — The Art of Transformation

A landing page for **Beyond Walls Interior Design**. As the visitor scrolls, one living room (illustrative size: 6.0 × 4.5 × 3.0 m) is built in real 3D, layer by layer:

| % of scroll | Layer | What happens |
|---|---|---|
| 0–12 | 01 Raw Structure | The concrete slab rises, the clay-brick walls go up course by course, then the columns, beam and lintels appear and the ceiling slab lowers into place |
| 12–25 | 02 Engineering | Walls move apart (exploded view); conduits draw along their routes; boxes, lighting points, concealed AC, refrigerant lines and drain appear |
| 25–40 | 03 Wall Preparation | Camera moves close to the wall; mesh, base plaster, skim, primer and paint sweep across in steps, separate outward, then return |
| 40–52 | 04 Ceiling Design | Metal framework, gypsum boards and bulkhead, cove LED, downlights and ring pendant appear, then the lights fade up |
| 52–67 | 05 Materials | Screed, then adhesive, then travertine tiles one by one; skirting, oak slats, stone feature wall, door, window, faceplates |
| 67–84 | 06 Interior Design | The rug unrolls, sofa modules glide in, the table assembles, chairs move into place, then the media wall and curtains |
| 84–100 | 07 Final Reveal | Styling objects appear, the exploded view closes and the camera moves into the room: “Your space. Reimagined.” |

Everything is scrubbed by scroll (GSAP ScrollTrigger) and fully reversible.

## v5 — editorial first view

- **First view:** a calm, light editorial hero in bone and ink: a large serif headline, a render of the finished room, and a fact strip. It replaces the v4 hero lighting.
- **On the first scroll:** the hero stays pinned while its light dims and the content steps back. The 3D blueprint emerges behind it, and the transformation follows.
- **Navbar:** transparent and minimal, with a thin underline on the active link. Dark text over the light hero, light text over the dark sections, and a blurred bar once you scroll. This replaces the v4 bronze capsule.
- The cursor glow is turned off on the home page, and the blueprint light-scan is softer.

## v4 — light & finish

- **Hero lighting:** a bright light-scan sweeps across the 3D blueprint (a custom HDR line shader that the bloom picks up), with swaying light beams, a breathing warm halo, a floor glow and floating light motes. The title has a gold shimmer, and the intro runs in CSS so it stays smooth even while the 3D is loading.
- **Navbar:** a floating bronze capsule with a gold hairline, an inner glow and soft shadows.
- **Softer UI:** pill buttons and rounded cards, panels, inputs and chips throughout.
- **Pipeline:** a centred, rounded glass capsule at the bottom of the 3D section. Each step's name appears and glows when you reach it, the connectors fill with scroll, and every node can be clicked.

## v3 — full website

Pages (hash routes, all in one file): **Home** `#home`, **Services** `#services`, **Process** `#process`, **Projects** `#projects`, **About** `#about`, **Project planner** `#start`.

- **Navbar:** an animated logo that draws itself; a pill-shaped menu with a glowing indicator that glides to the hovered or active page; a gold scroll-progress hairline; a glowing CTA; a full-screen menu on tablets and phones.
- **Light system:** a warm glow that follows the cursor; cards (`.lit`) whose border and surface catch the light under the pointer; breathing ambient glows; sheen on the buttons. Respects reduced motion.
- **Useful tools:**
  - **Service finder** (Services): pick where the space is today to see the layers and services involved.
  - **Process timeline** (Process): seven steps that light up as you scroll, each with what you receive and what we need from you.
  - **Preparation checklist:** saved on the visitor's device.
  - **FAQ** (About).
  - **Project planner** (Start): six steps → a project brief you can copy or send. The draft is kept on the device.
- **Content** lives in `src/content/site.js` (services, finder, process steps, checklist, FAQ, planner options).
- Set `FORM_CONFIG.endpoint` to receive planner briefs. Until then the planner runs in demo mode.

## v2 additions

- **Render quality:** a 4× MSAA HDR buffer, supersampling above native resolution on desktop, textures at up to 2048 px with maximum anisotropic filtering, a 4096 px soft shadow map, and a subtle bloom on the LEDs only. An adaptive-resolution loop steps the resolution down if frames get slow and back up when there's headroom.
- **Scroll annotations:** 33 numbered callouts (`src/content/annotations.js`). Each is anchored to its object in 3D (and follows it in the exploded view), connected by a leader line, and appears and disappears with the scroll. Phones show one at a time.
- **New sections:** a scroll-drifting statement, a pinned horizontal "Seven layers" showcase (a swipe row on mobile) with a message for every layer, a material library built from the engine's own textures plus the palette, and a word-by-word reveal in Philosophy.

## Open it

- **Quickest:** double-click `dist/index.html`. It is one self-contained file and works offline. The fonts load from Google Fonts when you're online.
- **Develop** (requires Node.js 18+):
  ```bash
  npm install
  npm run dev      # http://localhost:5173
  npm run build    # rebuilds dist/index.html
  ```

## Deploy

Upload `dist/index.html` to any static host (Netlify drop, Vercel, GitHub Pages, cPanel). Nothing else is needed.

## Things to edit

- **Copy for the 7 stages:** `src/content/site.js`
- **Contact form endpoint:** `FORM_CONFIG.endpoint` in `src/content/site.js`. While it's empty, the form validates and shows a *demo-mode* confirmation, and **inquiries are not sent anywhere**.
- **Projects:** `src/components/projects/projects.js`. These are currently renders of the 3D model, labelled **Concept study**. Replace them with real projects when you have them.
- **Services:** `index.html` → `#services`. Remove “Custom Furniture Design” if you don't offer it.

## Structure

```
src/
  main.js                         boot, loader, fallback switch
  content/site.js                 editorial copy, wall-section list, form config
  styles/main.css                 design system + dedicated mobile layout
  components/
    navigation/  hero/  projects/  contact/  common/
    scroll-experience/
      ScrollExperience.js         lazy-loads 3D, builds timeline, ScrollTrigger
      ExperienceOverlay.js        01/07 counter, rail, layer info, wall detail, final CTA
      fallback.js                 static stage sequence when WebGL is unavailable
  three-scene/
    SceneCanvas.js                renderer, environment, assembles layers
    CameraRig.js                  axonometric → wall close-up → ceiling → interior
    Lighting.js  Blueprint.js  materials.js  textures.js  config.js  helpers.js
    layers/  Structure  Electrical  WallPreparation  Ceiling  Finishes  Furniture  Decoration
  assets/renders/                 stills of the model (fallback + concept studies)
```

## Technical notes

- **Stack:** Vite, Three.js r18x, GSAP 3 + ScrollTrigger. The project folder was empty, so there was no existing framework to keep. Plain ES modules keep it light and make the one-file build possible. The scene modules don't depend on React, so they can be dropped into a Next.js / R3F app later.
- **Procedural geometry:** the room is built from code-modelled, independently animated groups, named to mirror the requested Blender collections (`02_STRUCTURE`, `05_CEILING`, `07_FURNITURE`, `08_DECOR`, …). **No Blender file or GLB was produced.** To upgrade to hero-quality furniture, swap individual pieces for GLB models inside the matching layer file.
- **Textures** (brick 215×65 mm with 10 mm mortar and per-brick colour variation, concrete, travertine, oak, linen, bouclé, plaster) are generated at load time from seeded tileable noise, each with a normal map. No image downloads, no licensing questions.
- **Performance:** the 3D code is lazy-loaded. Geometry and materials are shared, and the tiles and slats are instanced. Only the sun casts shadows. Rendering pauses once the 3D section is off screen. Animations write to Three.js objects directly, so there are no framework re-renders.
- **Mobile:** separate layout with the stage panel at the bottom; the camera pulls back automatically on portrait screens. Lower pixel ratio and smaller textures; weak devices drop shadows.
- **Fallbacks:** without WebGL (or if the 3D fails to start), the page shows the seven stages as still renders. `prefers-reduced-motion` turns off scroll smoothing and ambient motion.
- **Test switches:** `?webgl=off` (force the fallback), `?quality=low`, `?capture` (exposes `window.__bw.setProgress(0-100)`).

## Tested

Rendered in headless Chrome (software WebGL) at 1440×900 and 390×844 (iPhone size), from every stage forward to the final reveal, plus the no-WebGL fallback, form validation and horizontal overflow. **Not yet tested on a real iPhone (Safari) or Android (Chrome)**, so check on your own phones before launch.

The 3D room is an illustrative visualization, not construction or MEP drawings.
