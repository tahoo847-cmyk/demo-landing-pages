# Earth hero asset

**Model:** "Realistic- Earth- Planet" by PixelMotion4096
**Source:** https://sketchfab.com/3d-models/realistic-earth-planet-072ccdc6820c4cb698349d9b71089269
**Author:** https://sketchfab.com/pixelmotion4096
**License:** Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
(Credit required; commercial use allowed. Credit is shown in the hero, bottom-right.)

Downloaded 2026-11-06 via Sketchfab's official download (the only format offered: original `.glb`, source archive).

```
public/assets/earth/
  earth.optimized.glb              <- used by the site (1.6 MB)
  source/Realistic-Earth-Planet.glb  original download (6.0 MB), untouched
  textures/*.png                     original textures shipped in the archive
```

## Contents of the model
- `ZIEMIA` — Earth surface: day colour map, night-lights emissive map, 2K normal map
- `CHMURY` — alpha-blended cloud shell, ~3% above the surface
- ~4k vertices, 4 textures (≈2048×1024)

## Optimization
`earth.optimized.glb` was produced from the original with:

```
npx gltf-transform optimize public/assets/earth/source/Realistic-Earth-Planet.glb public/assets/earth/earth.optimized.glb --compress meshopt --texture-compress webp --texture-size 2048 --join false --flatten false --simplify false
```

Geometry is meshopt-compressed (decoded by three.js's bundled decoder, no CDN),
textures re-encoded as WebP at the original 2K resolution. No simplification.

The site loads the first file found: `earth.optimized.glb` → `scene.gltf` → `scene.glb` → `earth.glb`
(see `src/config/earthAsset.ts`).
