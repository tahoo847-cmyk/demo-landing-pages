# Bridge to Atlantis: landing page

Desktop-first immersive landing page for Echo Featherston. Vite + vanilla JS, Three.js, GSAP (ScrollTrigger, SplitText), Lenis.

## Run

```
npm install
npm run dev        # http://localhost:5179
npm run build      # → dist/ (static, deploy anywhere)
npm run preview    # serve dist/ on http://localhost:5180
```

## Structure

| Path | What |
|---|---|
| `index.html` | All sections, static markup (hero is real DOM for fast LCP) |
| `src/main.js` | Preloader, Lenis + ScrollTrigger choreography, gallery UI, cursor, forms |
| `src/content.js` | **All editable content**: gallery list, pathways copy, form endpoint, studio time zone |
| `src/webgl/stage.js` | One renderer and one canvas; prism and chamber scenes, drawn only when on screen |
| `src/scene/*` | Procedural chamber, prism, artwork authenticity layer |
| `src/shaders/lib.js` | Procedural GLSL (spectrum, beams, caustics, thin-film silver, particles) |
| `src/components/floatingWords.js` | Buoyant manifesto (no physics library) |
| `scripts/` | Lightmap baker, placeholder generator, artwork pipeline, inventory |

## Before launch (needs Echo)

1. Put original photographs in `assets-src/artwork/` and run `npm run artwork`. The pipeline only resizes and converts format, keeping the ICC profile.
2. In `src/content.js`: replace the temporary `ST-*` stock ids with the real ids, set `isPlaceholder: false` and `kind: 'artwork'`, add titles, series and years. Remove the `STOCK` credits once no stock photo is used.
3. Replace the hero and portrait `<picture>` sources in `index.html`, remove their `ph-tag` captions and `data-kind="stock"` (artwork is then shown whole, never cropped).
4. Replace all "Draft text" and Pathways copy, and the Optical Matrix description.
5. Set `SITE.formEndpoint` (forms validate but **send nothing** until then), `SITE.studioTimeZone`, `SITE.email` and `SITE.socials`.
6. Remove the footer stock-photo credit line (`#stockCredits`).

Temporary images: free Unsplash photographs (Unsplash License), fetched by `node scripts/fetch-stock.mjs`, credited in the footer and in `ASSET-INVENTORY.md`.
Fonts: Sofia Sans Condensed + Spline Sans Mono, the reference site's typefaces, from Google Fonts / Fontsource (SIL OFL 1.1).

## Authenticity rule

Artwork is drawn last, opaque, without tone mapping, fog or blending (`src/scene/artwork.js`). There is no post-processing pass. Gallery transitions use a clipping-plane wipe, so pixels are shown untouched or not at all.
