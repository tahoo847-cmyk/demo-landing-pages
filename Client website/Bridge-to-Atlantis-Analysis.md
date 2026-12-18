# Bridge to Atlantis — Echo Featherston
## Reference Analysis, Landing Page Proposal & Minimum Asset Plan

*Status: direction approved with refinements. Where this document differs from these decisions, the decisions win:*
- *Palette: obsidian, deep indigo, iridescent silver, subtle spectral gradients. Type: Cormorant Garamond + Spline Sans Mono.*
- *No Matter.js (procedural buoyancy instead), no sound, landing page only.*
- *Abstract architectural chamber instead of an underwater temple. No Blender: the chamber is procedural and its lightmaps are baked by `scripts/bake-lightmaps.mjs`.*
- *No post-processing pass (no bloom composer). The artwork is protected by draw order instead (see `src/scene/artwork.js`).*
- *New Pathways section (business model) and an Optical Matrix teaser.*
- *Prepared files and measured sizes: see `ASSET-INVENTORY.md`.*
*Reference: https://olhalazarieva.com/ (inspected live: DOM, network, bundle, 3D model). Client site https://bridgetoatlantis.org/ could not be loaded, so all client content still has to come from Echo.*

---

## 1. Reference Website Analysis

### 1.1 Technical architecture (measured, not guessed)

| Layer | What the reference uses | Evidence |
|---|---|---|
| Framework | React single-page app (Create-React-App build) | `/static/js/main.[hash].js`, `/static/css/main.[hash].css` |
| 3D | Three.js **r157** + `@react-three/fiber` + `drei` | `REVISION "157"`, r3f/drei signatures in bundle |
| Loaders | GLTFLoader + DRACOLoader + MeshoptDecoder + KTX2Loader + RGBELoader/PMREM | bundle strings |
| Scroll | **Lenis** smooth scroll on a custom `.scroll-container` (not window) | `html.lenis.lenis-smooth` |
| Animation | **GSAP + ScrollTrigger** | bundle strings |
| Physics | **Matter.js** (falling-letters manifesto) | `Matter.` ×13 |
| Lighting | SpotLight, RectAreaLight, ACES Filmic tone mapping, MeshPhysical/Standard materials, Fog | bundle strings |
| Canvases | **3 canvases**: 2 WebGL (1536×1152 + 1008×768) + 1 Canvas2D used as a text texture | DOM |
| Analytics | Google Analytics (gtag) | network |

**Payload (uncompressed):**
- JS bundle: **1.61 MB** (one chunk, no code splitting)
- `final-scene.glb`: **1.39 MB**. A *single merged mesh* (`Cylinder.008`) with 7 materials (wall, floor, projector, emissive strips) and 5 embedded baked textures (4 PNG + 1 JPEG), Draco-compressed. The whole gallery room is **baked in Blender**: lighting lives in the textures, not in real-time lights.
- `beam_linear_1024x2048.png`: 12 KB. Gradient texture for the projector light cone.
- `texture.png` (17 KB) and `texture-services.png` (10 KB): grain/noise overlays.
- Fonts: 4 self-hosted woff2 files (Sofia Sans Condensed 600/700, Spline Sans Mono 300/400).
- Images: around 40 JPEGs (awards, services, 9 project images at about 96 KB each, portrait at 72 KB), **all loaded eagerly at startup**.

**Takeaway:** the polish comes from *one baked GLB + a few tiny gradient/noise textures + procedural text*, not from many assets. That's the model to copy. Its weak spots are a 1.6 MB monolithic bundle, three separate GL contexts and eager image loading, and we can beat all three.

### 1.2 Section-by-section breakdown

| # | Section | Layout & hierarchy | Motion / interaction |
|---|---|---|---|
| 0 | **Preloader** | Plain off-white screen, `0%` counter | Counter ticks to 100%, then fades out. Lenis stays stopped until the intro ends |
| 1 | **Intro: text cylinder** | Centred ring of text ("…DESIGN THAT CHANGES THE WORLD…") in 3D space | Text drawn to a Canvas2D → `CanvasTexture` → mapped on an open cylinder. Scroll rotates and tilts it; the back face shows mirrored text, which gives a convincing 3D read at almost zero cost |
| 2 | **Hero** | Full-bleed condensed display "CREATIVE DESIGNER" across the full width; portrait card centred; discipline list `/ART DIRECTION /WEB DESIGN…`; small mono paragraph; "Recent work" link bottom-right; email bottom-left; bracketed nav `[ ABOUT ME ]` | Per-letter rise/stagger, odometer counters (0–9 digit columns rolling to a year/number), portrait reveal. Header uses `mix-blend-mode: difference` so it inverts over light/dark sections |
| 3 | **Physics manifesto** | Black, pinned (~1920 px of scroll), large condensed words | Matter.js: words drop and pile up ("DESIGN IS NOT JUST DECORATION, BUT A TOOL FOR INFLUENCE AND GROWTH"), mixed grey/white weights |
| 4 | **Works: 3D gallery** | Full-screen WebGL room, dark | Camera starts **top-down** and descends/tilts into a concrete gallery: emissive light strips along the walls, a projector hanging from a ceiling rod casts a light cone onto a wall screen showing the current project, stools on the floor. Overlay UI: "Swipe slider", `1/9`, `[ VIEW CASE ]`. Swipe/drag changes the projected image |
| 5 | **About** | Huge "ABOUT ME" with letters split/offset, B&W portrait, long mono copy blocks (Experience / Philosophy / Lifestyle) | Scroll-scrubbed letter displacement, line reveals |
| 6 | **Services** | 5 equal vertical columns with thin dividers, index `00-1…00-5` | Hover expands a column, reveals image + bullet list; grain texture overlay |
| 7 | **Awards** | Left: list with counts `AWWWARDS (7)…`; right: stacked cards | Hover row → arrow shift; card stack shuffles |
| 8 | **Contact** | Scroll-driven giant text "GREAT DESIGN STARTS WITH GREAT COLLABORATION", budget pill selector, "DISCUSS THE PROJECT" | Words assemble on scroll; pill toggles |
| 9 | **Footer** | Phone/email large, socials, address, live local time `KYIV (GMT+3) 14:52` | Live clock, underline hovers |

### 1.3 3D environment, lighting, textures, shaders
- **Environment:** one closed concrete room built in Blender. Walls and floor are dark grey tiles, and white emissive strips at the floor/wall seams give leading lines toward the screen.
- **Lighting:** baked into textures (zero runtime cost), plus a few real-time spot lights and the `KHR_materials_emissive_strength` emissive strips. ACES tone mapping gives the soft filmic falloff.
- **Projector beam:** a mesh cone with an additive gradient texture (the 12 KB beam PNG). Fake volumetrics that cost almost nothing.
- **Shaders:** custom `ShaderMaterial`/`RawShaderMaterial` and `onBeforeCompile` patches for the projected image, the beam and the transitions; the bundle also references a chromatic shift.
- **Textures:** baked colour/light maps inside the GLB; project images are swapped onto the screen material at runtime.

### 1.4 Typography, colour, spacing
- **Type:** *Sofia Sans Condensed* 600/700 (display, set tightly at roughly 15–20 vw), *Spline Sans Mono* 300/400 (body, labels, nav, all caps with wide tracking). Contrast between a heavy condensed display face and a light mono is the signature.
- **Colour:** `#F7F7F7` paper, `#101010` ink, pure black for immersive sections, mid-grey for secondary words. Colour comes **only** from imagery.
- **Spacing:** viewport-based sizing, generous whitespace, thin 1 px rules, an index/code language (`DSGN/2`, `00-3`, `1/9`).

### 1.5 Transitions, cursor, micro-interactions
- No heavy custom cursor was found in the CSS. Interaction is hover-driven: bracketed nav, arrow-shift links, column expansion, swipe on the gallery.
- Header `mix-blend-mode: difference`; odometer digits; live clock; budget pills; "Swipe slider" pill hint.
- Case pages are reached via `[ VIEW CASE ]` (single-page app routing).

### 1.6 Responsiveness & performance (observations)
- Fully viewport-unit sizing. **Mobile was not tested in this pass**, so treat mobile behaviour as unverified.
- Heavier than it needs to be: 1.6 MB JS, three GL/2D canvases, around 40 eagerly loaded images, a 1.4 MB GLB. Our target is under half of that.

---

## 2. Proposed Landing Page: "The Sanctuary of Light"

**Concept:** the visitor *descends* through light into a submerged sanctuary (Atlantis). White light enters a prism and splits into a spectrum, and that spectrum becomes the guide that leads the visitor down to the gallery chamber where Echo's photographs are shown, **untouched**, in pools of light.

**Authenticity principle (non-negotiable):** every simulated optical effect (prism, spectrum, beams, caustics, particles, grain, bloom) lives in the *environment layer*. Echo's photographs are rendered in a **separate, unprocessed layer**: no shaders, no tone mapping, no bloom, no grain, no colour shift. A small line states: *"All photographs are original optical captures, presented unaltered. Light effects surrounding them are digital."*

| # | Section | Adaptation of reference pattern | Key visual |
|---|---|---|---|
| 0 | **Preloader: "Calibrating light"** | 0–100% counter | A thin white line that splits into a spectrum as it reaches 100% (CSS + one shader) |
| 1 | **Prism intro** | Text cylinder → a text ring orbiting a glass **prism** | A white beam enters the prism and fans out into a spectrum. Ring text: *"A BRIDGE BETWEEN WORLDS · LIGHT REMEMBERS · …"*. Scroll rotates the ring and widens the spectrum |
| 2 | **Hero** | Giant display + portrait card | "BRIDGE TO ATLANTIS" in large serif display; one signature photograph in a card (unaltered); `/OPTICAL PHOTOGRAPHY /SPECTRAL LIGHT /MULTIDIMENSIONAL ART`; "Enter the Sanctuary ↓" |
| 3 | **Manifesto: "Buoyant words"** | Physics letters, with gravity **inverted** | Words *rise and float* as if underwater, gently colliding (Matter.js with negative gravity and high air friction), plus plankton-like particles |
| 4 | **The Sanctuary (3D gallery)** | Projector room → **submerged temple chamber** | Camera descends from above through a light-well. Arched stone chamber, a shaft of light from above onto a floating frame showing the current photograph; caustic light ripples on the floor; spectral light strips instead of white ones. Swipe or drag through 8–12 works, `03/12`, `[ VIEW WORK ]` |
| 5 | **Series / Dimensions** | 5 services columns → **artwork series** | e.g. *Light · Water · Spirit · Spectrum · Beyond*. Hover expands a column with one image and a short description |
| 6 | **About Echo** | Split-letter heading + portrait + long text | "THE ARTIST". Story, philosophy, **process** (authentic optical capture: no generative or digital manipulation, which is a key differentiator) |
| 7 | **Exhibitions & Collections** | Awards list | Exhibitions, publications, collectors (counts in brackets), card stack of installation photos |
| 8 | **Enquire** | Contact block | Giant text "LIGHT FINDS THOSE WHO SEEK IT". Interest pills: *Prints · Commission · Exhibition · Collaboration*. Newsletter opt-in |
| 9 | **Footer** | Live clock | Echo's local time, socials, "Original works · All rights reserved" |

**Palette (proposed):**
- Abyss `#05070D` (base)
- Deep Tide `#0B1420` (panels)
- Pearl `#ECE9E2` (text, light sections)
- Mist `#8A93A2` (secondary)
- **Spectral accents are generated, never flat brand colours.** They come from a cosine-palette shader, so the spectrum always reads as *light*, not paint.

**Typography (proposed, all free OFL from Google Fonts, self-hosted):**
- Display: **Cormorant Garamond** Light 300 + Light Italic. Timeless and sacred, with high contrast at huge sizes.
- Labels/body: **Spline Sans Mono** 300/400. Keeps the reference's technical, "optical instrument" feel.
- Alternative if you prefer the reference's boldness: Sofia Sans Extra Condensed for the display face.

---

## 3. Minimum Asset Inventory

### 3.1 Assets to source or build

| # | Asset | Purpose | Recommended source | Format | Est. size | Priority |
|---|---|---|---|---|---|---|
| A1 | **Sanctuary chamber model** | 3D gallery room (arches, light-well, plinth, floating frame) | **Custom-built in Blender (free)** from primitives, lighting **baked** into one 2K lightmap, exactly the reference's technique. No marketplace model needed | `.glb` + Meshopt compression; lightmap as KTX2 (UASTC) or WebP | **350–700 KB** | **Essential** |
| A2 | Stone/concrete surface detail | Micro-detail used only during baking (adds nothing at runtime) | Poly Haven (CC0): https://polyhaven.com/textures/concrete or ambientCG (CC0): https://ambientcg.com/list?q=concrete | 1K JPG/PNG, used in Blender only | 0 KB shipped | Optional |
| A3 | Architectural props (columns, plinth) | Extra realism in the chamber | Poly Haven models (CC0): https://polyhaven.com/models. Otherwise model them from primitives in A1 | merged into A1 | +0–150 KB | Optional |
| A4 | Environment lighting for glass/prism reflections | Reflections and refraction on the prism | **Procedural**: Three.js `RoomEnvironment` + PMREM (ships with three) | in code | **0 KB** | Essential (procedural) |
| A5 | HDRI (upgrade to A4) | Richer reflections if RoomEnvironment looks too clean | Poly Haven HDRIs (CC0): https://polyhaven.com/hdris (indoor/studio, 1K) | `.hdr` → prefiltered | ~1–1.5 MB | Optional, likely unnecessary |
| A6 | **Display font** | Headlines | Cormorant Garamond (OFL): https://fonts.google.com/specimen/Cormorant+Garamond, Latin subset | woff2 ×2 | ~50–70 KB | **Essential** |
| A7 | **Mono font** | Body, labels, nav | Spline Sans Mono (OFL): https://fonts.google.com/specimen/Spline+Sans+Mono, Latin subset | woff2 ×2 | ~40–50 KB | **Essential** |
| A8 | Icons (arrow, close, sound, menu, socials) | UI | Lucide (ISC licence): https://lucide.dev, inlined as SVG | inline SVG | < 5 KB | **Essential** |
| A9 | Ambient soundscape | Underwater/resonant drone, off by default | Freesound, filtered to CC0: https://freesound.org/search/?f=license:%22Creative+Commons+0%22, or Pixabay Music (Pixabay licence) | `.ogg`/`.mp3` loop, 30–60 s | 300–600 KB (lazy) | Optional |

### 3.2 Effects generated procedurally (0 downloads)

| Effect | Technique | Replaces |
|---|---|---|
| Glass **prism** with real spectral dispersion | `MeshPhysicalMaterial` with `transmission`, `ior`, `dispersion` (three r163+), `iridescence`; geometry from `CylinderGeometry(…, 3)` / `ExtrudeGeometry` | a crystal model |
| White beam → spectrum fan | Additive cone/plane meshes; GLSL gradient + cosine palette (Inigo Quilez) | the reference's beam PNG |
| Light shafts / god-rays | Additive cone + fresnel falloff + animated noise in GLSL | volumetric lighting |
| **Caustics** on the chamber floor | Procedural Voronoi/noise caustic shader, animated, multiplied into the floor material | caustic texture or video |
| Water haze / depth | `FogExp2` + one full-screen noise gradient | volumetric fog |
| Plankton / dust particles | One `Points` draw call, GPU-animated in the vertex shader (2–5k desktop, 800 mobile) | particle textures |
| Film grain / noise | Fragment-shader grain on the environment layer only; CSS `feTurbulence` for DOM sections | `texture.png` noise files |
| Text ring | Canvas2D → `CanvasTexture` on an open cylinder (the reference's own trick) | text models |
| Selective bloom on spectral elements | three's built-in `EffectComposer` + `UnrealBloomPass` at half resolution, **artwork excluded** | none |
| Preloader spectrum, odometer digits, hover underlines, live clock | CSS + GSAP | none |
| Page/case transitions | GSAP overlay "light wipe" or the native View Transitions API | none |

### 3.3 Client-supplied requirements (Echo Featherston)

| # | Item | Spec | Priority |
|---|---|---|---|
| C1 | **Signature hero photograph** | Original file, long edge ≥ 4000 px, max-quality JPEG/TIFF, **embedded ICC profile** (sRGB or Display P3) | **Essential** |
| C2 | **Gallery photographs** | 8–12 works for the Sanctuary, same spec as C1 | **Essential** |
| C3 | Metadata per work | Title, year, series, medium/optical technique, dimensions/edition, availability (print/sold), alt-text description | **Essential** |
| C4 | Artist portrait | 1–2 photos, ≥ 2500 px | **Essential** |
| C5 | Logo / wordmark | Vector SVG (or we typeset one) | **Essential** |
| C6 | Copy | Artist statement, bio, process description, series descriptions, manifesto line(s) | **Essential** |
| C7 | Series cover images | One per series (5), may reuse C2 | Essential if Section 5 is kept |
| C8 | Exhibitions/press/collections list | Names, years, links, optional installation photos | Optional |
| C9 | Contact details | Email, socials, location/time zone, enquiry routing | **Essential** |
| C10 | Written confirmation | Rights to all images; approval that web delivery = **resize + format conversion only** | **Essential** |

**Artwork handling rule:** the only processing is resizing and format conversion to AVIF/WebP plus a JPEG fallback (q≈90, ICC profile kept, at 2560 / 1600 / 960 px). No colour grading, sharpening, cropping (without approval) or GPU texture compression (KTX2 is lossy, so it's used for the environment only). In WebGL, artwork uses `MeshBasicMaterial`, `toneMapped: false`, correct sRGB colour space, and is drawn **after** post-processing so no effect touches its pixels.

### 3.4 Budget

| | Reference | Proposal |
|---|---|---|
| JS (gzip) | ~450 KB est. (1.6 MB raw) | **~200–230 KB** (three tree-shaken ~150, GSAP + ScrollTrigger ~45, Lenis ~5, Matter.js ~25 lazy) |
| 3D model | 1.39 MB | **0.35–0.7 MB** |
| Fonts | 4 files | 4 files, ~100 KB |
| Initial load (to first interaction) | ~3.5 MB+ | **≤ 1.2 MB** |
| Full page incl. all artwork (lazy) | — | ~4–6 MB, depending on artwork count |

---

## 4. Recommended Technical Stack

| Concern | Choice | Why |
|---|---|---|
| Build | **Vite** (vanilla JS/TS, no framework) | Fastest dev and build; no React runtime (~45 KB saved); one-page site doesn't need a framework |
| 3D | **Three.js** (current stable, r170+) plus `three/addons` (GLTFLoader, MeshoptDecoder, KTX2Loader, EffectComposer, UnrealBloomPass, RoomEnvironment) | Everything ships in one package; dispersion support |
| Animation | **GSAP 3.13+** core + **ScrollTrigger** + **SplitText** | All GSAP plugins are now free for commercial use |
| Smooth scroll | **Lenis** | Same feel as the reference; tiny |
| Physics | **Matter.js**, lazy-loaded only for the manifesto | Optional; can be swapped for a GSAP-only float animation (−25 KB) |
| Asset pipeline | Blender → glTF → `gltf-transform` (Meshopt, KTX2 for environment textures, prune/dedupe); `sharp`/Squoosh for AVIF/WebP artwork variants | Free CLI tools, reproducible |
| Hosting | Netlify / Vercel / Cloudflare Pages (free tiers), with immutable caching + Brotli | Global CDN, zero cost |
| Forms | Netlify Forms or Formspree (free tier) | No backend |
| Optional CMS (later) | JSON/Markdown file per artwork, or Sanity free tier | Lets Echo add works without a developer |

---

## 5. Animation Implementation Strategy

1. **One clock:** Lenis drives scrolling, `lenis.on('scroll', ScrollTrigger.update)`, and `gsap.ticker` runs both Lenis and the single Three.js render loop. No competing `requestAnimationFrame` loops.
2. **One canvas:** a single fixed full-screen WebGL canvas behind the DOM. Scenes (prism intro, sanctuary) are swapped or culled by scroll progress, unlike the reference's three canvases.
3. **Scroll-scrubbed timelines:** each section owns a ScrollTrigger timeline (`scrub: 1`, pinned where needed). WebGL uniforms and camera targets are tweened by GSAP, so shaders read only `uProgress`/`uTime`.
4. **Camera path (Sanctuary):** a `CatmullRomCurve3` for position plus a second curve for the look-at target, so the descent through the light-well is art-directable. Progress is damped (`lerp`) for weight. The gallery swipe uses GSAP Observer (drag/wheel/touch) to tween between artwork indices, with a cross-fade *of the frame only*.
5. **Text:** SplitText for chars/lines. Hero letters rise with stagger; the "About" heading letters displace on scroll; the contact headline assembles word-by-word.
6. **Prism intro:** ring rotation and tilt tied to scroll; the spectrum fan's width/intensity uniform tied to scroll; on reaching the hero, the beam collapses into a line that becomes the hero divider (continuity).
7. **Manifesto physics:** words are DOM elements whose transforms are synced from Matter.js bodies (inverted gravity, high air friction). The physics loop runs only while the section is in view.
8. **Micro-interactions:** small spectral-ring cursor (CSS, `mix-blend-mode: difference`) that grows on interactive elements; magnetic buttons via `gsap.quickTo`; bracketed nav; odometer counters; live clock; header blend-mode inversion as in the reference.
9. **Reduced motion:** with `prefers-reduced-motion`, Lenis is disabled, pinned sequences become static stacked sections, the camera path is replaced by 3 still viewpoints, and particles and physics are off.

---

## 6. Performance Optimisation Strategy

- **Single WebGL context**, `powerPreference: 'high-performance'`, `antialias` only when DPR < 2.
- **DPR cap:** `min(devicePixelRatio, 1.75)` on desktop, 1.5 on mobile. Adaptive: measure the first ~90 frames; if they average over 20 ms, drop DPR, then bloom, then particle count (no extra library).
- **Render only when needed:** pause the loop when the canvas section is off-screen (IntersectionObserver) or the tab is hidden; post-processing at half resolution.
- **Baked lighting** (as in the reference): at most 1–2 real-time lights; emissive strips via emissive material only.
- **Geometry:** one merged mesh per material; Meshopt compression (faster decode than Draco, smaller decoder); instancing for repeated props.
- **Textures:** KTX2/Basis for environment textures (GPU-compressed, low VRAM); artwork as AVIF/WebP with responsive sizes, **lazy-loaded by proximity** (current ±1 work), disposed when far.
- **Code splitting:** three.js and scene code load after the DOM hero is visible; Matter.js and audio are dynamic imports.
- **Fast LCP:** the hero headline and image are real DOM (not canvas), preloaded font, `fetchpriority="high"` on the hero image.
- **Fonts:** self-hosted, Latin-subset woff2, `font-display: swap`, 2 families only.
- **Mobile tier:** no bloom, fewer particles, a simpler caustic shader, static manifesto fallback, touch-swipe gallery.
- **No-WebGL fallback:** a clean DOM gallery with the same artwork and copy.
- **Accessibility/SEO:** all canvas text mirrored in semantic HTML, alt text from the client's metadata, keyboard-operable gallery, visible focus states, structured data for `VisualArtwork`.
- **Targets:** Lighthouse Performance ≥ 85 on mobile and ≥ 95 on desktop; 60 fps on mid-range laptops; ≥ 45 fps on recent mid-range phones.

---

## 7. Decisions Needed Before Development

1. **Palette direction:** deep abyss/dark-first (proposed), or light/dark alternating like the reference?
2. **Typography:** Cormorant Garamond + Spline Sans Mono (proposed), or a bold condensed display like the reference?
3. **Physics manifesto:** keep Matter.js (floating words), or a lighter GSAP-only float?
4. **Ambient sound:** include an opt-in soundscape or not?
5. **Scope:** single landing page only, or also individual artwork/case pages?
6. **Client content:** since bridgetoatlantis.org is unreachable, can you obtain items C1–C10 from Echo (especially the original photo files and written approval of the "resize/convert only" rule)?
7. **Chamber model:** approve building it ourselves in Blender (recommended: unique, smallest file) rather than adapting CC0 models.
