# Natural Beauty — Sections 01–03: assets and provenance

## Serum 3D model — `public/models/sacred-frankincense-serum.glb`
- Base: "Cosmetic airless pump bottle 50 mL", Innerscene Free Parts Library, **CC0 1.0** (public domain).
  Source GLB kept at `scripts/airless-50ml-cc0.glb`. (The page's own download link serves a "bulk downloads" placeholder
  to scripted clients; the real file is the one the site's 3D viewer loads.)
- Customised by `npm run build:serum` (`scripts/build-serum.mjs`), not a uniform resize:
  each part refitted to the 30 ml packshot proportions (body 2.10 D, collar ring, faceted 12-panel gold sleeve added,
  white actuator, clear PETG over-cap to 3.75 D); metal base cup removed (the real bottle is frosted glass to the floor).
- Label: the real printed artwork, unwrapped from the client packshot (`scripts/serum-packshot.webp`, Drive "Product Assets")
  by `scripts/make_serum_label.py` (ink extracted, arc-corrected for the cylinder). No artwork was invented.
  The text below "since 1994" was re-set for legibility by `scripts/typeset_serum_label.py` (same words, order and
  centring as the print, Candara / Cambria); the photo version is kept as `scripts/serum-label-photo.jpg`.

## Photography
Client-supplied product photography from the approved build (`_backup/approved-hero-3dweb`), Whole Foods badges excluded.

## Copy
Product names, descriptions and URLs verified against naturalbeautyskincare.ca product pages; brand facts from the
About page (1994 North Vancouver, GMP manufacturing in Gibsons BC, Whole Foods Canada since 2012, standards list).
Frankincense resin note from the client's own serum asset.

## Fonts
Familjen Grotesk, Martian Mono and Inter Tight (SIL OFL 1.1, via next/font).

## Motion
GSAP 3 + ScrollTrigger (all triggers in one context in `components/Experience.tsx`, writing shared state in `lib/motion.ts`),
Lenis smooth scroll, React Three Fiber. Layout and timing measured from trionn.com: see `REFERENCE_NOTES.md`.

## Logo
`public/img/logo-light.png`, `emblem-ink.png`, `emblem-light.png`: recoloured, transparent crops of the client's `logo.png`.

## Sections 04–08 (content in `lib/chapters.ts`, checked 2026-12-19)
- Ritual steps: client's /pages/skincare-routine (cleanse → tone → serum → hydrate → moisturize), mapped to the five products.
- Story: client's /pages/about-us (founder Suzanne Laurin-Seale, 1994 North Vancouver, 3+ years of formulation, standards,
  GMP in Gibsons, Whole Foods Canada since 2012). No founder portrait was supplied: set `FOUNDER_PORTRAIT` when one is approved.
- Reviews: five Loox "Verified" reviews on the client store, quoted verbatim (trimmed with "…"), names as the store shows them.
  Summary 4.9 / 5 from 403 reviews as displayed on the store in December 2026.
- Gifting: Organic Rose Travel Set ($69.99), gift cards ($50–$150), holiday gift collection; free-shipping thresholds from the
  store banner. The gift-with-purchase offer in the project brief is marked "pending approval" there, so it is not shown.
- Contact, social and policy links: the store footer and /pages/contact-us. All links returned HTTP 200.
- New images (client store CDN, recompressed to WebP): `story-studio`, `gift-travel-set`, `gift-pouch`, `gift-card`,
  `gift-frank-trio`, `cut-milk` in `public/img/`.

## 3D sequence (light theme, 2026-12-21)
- One product only: the Sacred Frankincense serum bursts with the hero scroll and reassembles in the vision section.
  The Face Therapy / Face Complex / Rosewater / Cleansing Milk 3D sequence, `components/productModels.ts` and
  `public/img/label-*.webp` were removed. The collection section still lists all five products.

## Client photography of women (naturalbeautyskincare.ca, 2026-12-21)
- `hero-woman.webp` / `-760`: Deep Cleansing banner on the home page (`OIlycongestedgirl.png`), hero background.
- `woman-face-oil.webp`: Aroma GLOW Face Complex campaign (`AromaGLOWFaceComplexfacecopy_1.png`), cropped to the
  woman applying the oil (product, badge and text cropped out); About section.
- `suzanne.webp`: `Suzanne_in_the_store.jpg`, shown on the home page as "Meet the Founder & Formulator Suzanne
  Laurin-Seale" and in /blogs/press/non-toxic-beauty-solutions-should-be-the-natural-choice; Meet Suzanne section.
- `hero-girl.webp` (Sacred Frankincense artwork) now sits in a ritual orb.

## Drive refresh (Creative Production, added 16 Dec)
- Hero backdrop `public/img/hero-girl.webp`: the woman from the client's Sacred Frankincense artwork
  (Drive › Product Assets › 05 › Frankincensewomancopy.png), cropped clear of its ad text, darkened under the 3D canvas.
- 3D labels for Face Complex, Rosewater and Cleansing Milk re-cropped from the new Creative Production front-on shots.
- Collection/ritual photos `c-serum`, `c-complex`, `c-rosewater`, `c-milk` and story images `story-roses`,
  `story-ritual`, `story-composition` replaced with Creative Production images. Face Therapy has no new creative yet.

## Hero banners (2026-12-21) — 3D bottle and loading screen removed
- 01 Rosewater: `banner-rosewater.webp` = Drive › Creative Production › 03 › "Organic Rosewater Facial Mist and Roses.png"
  (placeholder until the client's rosewater photo with a model is supplied; none exists in the shared Drive).
- 02 Sacred Frankincense: `hero-girl.webp` (Drive › Product Assets › 05 › Frankincensewomancopy.png).
- 03 Deep cleansing: `hero-woman.webp` (naturalbeautyskincare.ca home page, Deep Cleansing banner).
