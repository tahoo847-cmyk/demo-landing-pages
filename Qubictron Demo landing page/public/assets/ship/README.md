# Cargo ship asset

**Model:** "Container Ship" by RM02
**Source:** https://sketchfab.com/3d-models/container-ship-aaa41cca946b4a08bc08cf692b7757be
**Author:** https://sketchfab.com/RM02
**License:** CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ (credit required; commercial use allowed — credit shown in the hero, bottom-right; see `license.txt`)

Downloaded 2026-11-06 via Sketchfab's official download (glTF + original source archives).

```
public/assets/ship/
  ship.optimized.glb      <- used by the site (2.8 MB)
  original/               Sketchfab glTF download, untouched (scene.gltf/.bin, 4K PNG textures, license.txt)
  license.txt
assets-src/ship/          original source archive (Ship.fbx + textures), kept out of public/ so it isn't deployed
```

## Model
- Meshes: Ship_Bridge (×2), Ship_Hull (×2), Containers — ~264k vertices
- Materials: Bridge (BLEND, emissive), Hull, Containers — PBR metal/rough + normal maps
- Units: ~91 × 12.9 × 17 (long axis X, keel at y = 0); bow points to +X

## Optimization
```
npx gltf-transform optimize public/assets/ship/original/scene.gltf public/assets/ship/ship.optimized.glb --compress meshopt --texture-compress webp --texture-size 2048 --simplify false --join false --flatten false
```
35.5 MB → 2.8 MB. Geometry is not simplified; textures re-encoded from 4096² PNG to 2048² WebP
(the 4K set would need ~1 GB of GPU memory uncompressed). Unused UV sets pruned.

In-scene placement (uniform scale to 260 m, draft, heading) is in `src/config/shipAsset.ts`.
