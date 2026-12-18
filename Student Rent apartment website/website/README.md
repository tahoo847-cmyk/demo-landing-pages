# Student Cribs · The Shoe & Boot Factory: 3D hero (v0.1)

Real-time, scroll-driven architectural hero. Vite + React 19 + three r187 + React Three Fiber + drei + GSAP ScrollTrigger + Lenis.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Structure
| File | Role |
|---|---|
| `src/App.jsx` | Layout, Lenis smooth scroll, pinned ScrollTrigger timeline, entrance timeline, pointer input, WebGL fallback |
| `src/hero/heroState.js` | Shared non-React state + camera keyframes (0/25/50/75/100 %) as Catmull-Rom curves |
| `src/hero/CameraRig.jsx` | Per-frame camera: scroll path + entrance offset + damped pointer parallax, level camera with lens shift |
| `src/hero/Building.jsx` | Loads the enhanced GLB (Draco, self-hosted decoder) and tunes materials for real time |
| `src/hero/Surroundings.jsx` | Golden-hour sun + shadows, sky-based IBL, paving, instanced shrubs, bollards, fog |
| `public/models/student-cribs-building.glb` | Exported from `3d-model-working/scripts/12_export_web.py` (3.6 MB) |

## Layering
CSS sky → DOM headline → transparent WebGL canvas → UI. The building therefore physically covers the headline. The CSS horizon is driven by the 3D camera (`--horizon`) so both always agree.

## Notes
- Scroll is a pure function of progress, so it is fully reversible (verified forward/back/stress/resize).
- `window.__hero` is exposed in dev only for inspection.
- If WebGL2 is unavailable or the context is lost, the page shows `public/images/hero-fallback.jpg` (the Cycles render) with the same UI.
- Credits: model "Apartment Building - Modern Brick Architecture" by soysascha (CC BY 4.0, modified); textures from Poly Haven (CC0).
