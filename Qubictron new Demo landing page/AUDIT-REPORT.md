# Qubictron — Section 03 fixes, full-site audit, GPU optimisation

Date: 2026-11-06 · Desktop only (tested at 1440×900, DPR 1)

> **Verification limits (read first)**
> - The browser pane was hidden for this whole session, so the page could not paint. Every check below was done
>   by rendering frames through the page's own deterministic hook (`__qx`) and measuring DOM geometry, pixels
>   and GPU work. **No screenshots have been captured yet, and real-time scroll FPS has not been measured.**
>   Both need the pane visible.
> - The only GPU available is an **Intel UHD Graphics 620** (integrated), well below a GTX 1650/1660/RTX 3050.
>   The numbers below are before/after comparisons on that iGPU. **They do not show 60 FPS on a mid-range GPU.**
>   That still needs testing on representative hardware.

---

## 1. Section 03 fixes

| Issue | Fix |
|---|---|
| Antenna-like 3D elements above the containers | Removed the 3D beacon stems, ring "caps" and A–B–C arcs (`section03.js`). |
| Dotted vertical connectors + glowing dots | Removed the `#s3-stems` SVG (`index.html`, `main.js`, `styles.css`) and the glowing anchor dot under each card (`.dtag::before`). |
| Three cards remained visible over the Connected View | New choreography (below). Each card is fully absorbed (opacity 0, `visibility:hidden`) before any shipment row appears. |
| Text over text, wrong opacity | Rows are at opacity 0 (not 14%) until all three cards are gone. Card text and cell text hand off one after the other, never at the same time. |
| Blurred headlines during scene changes | Removed the 8px CSS `blur()` from the Section 03 headlines and the panel exit. They now rise in and lift out with opacity only. |
| Cards in wrong positions / slipping | Overlays were projected with the previous frame's camera (see Root causes). Fixed. |
| Cards A/B touching, card A touching the first headline | Horizontal spacing added (`TAG_DX`). Minimum clearance is now 16 px to headline text, and cards never overlap. |

**New consolidation (all values are a pure function of Section 03 scroll progress `r`, so it plays the same in both directions):**

1. `0.21–0.29`: three cards (Carrier Tracking / Vessel Schedule / Port Updates) settle over shipments A, B, C.
2. `0.37`: the cards turn Qubictron blue (picked up by the platform).
3. `0.375–0.425`, **gather**: the three move together toward the Connected View, in their left-to-right order so their paths never cross. They shrink uniformly until each sits exactly on its source cell.
4. `0.405–0.44`, **frame**: the Connected View shell forms around the three mini cards. It scales about the cell row, so nothing slides under the cards.
5. `0.423–0.446`, **condense**: each card's text fades out, then the cell's matching label fades in at the same place. The card bodies are absorbed and the cells light up.
6. `0.46–0.50`: the shipment rows (QBC-231 / 248 / 265) and footer appear.

The source strip in the Connected View is now three labelled cells: *Carrier tracking (Location & movement)*, *Vessel schedule (Vessel timing)*, *Port updates (Terminal status)*. These are descriptive labels only. All shipment IDs, routes, ETAs (Nov 18 → Nov 21) and risk text are unchanged.

## 2. Root causes

- **Overlap:** the panel faded in at r 0.38–0.44 with rows already at 14% opacity. The cards flew *onto the rows* until r ≈ 0.51 and faded over them, so two half-transparent text layers were stacked for ~0.1 of the section.
- **Card position lag:** `updateS3()` (and Section 02's leader line) project 3D anchors with `camera.matrixWorldInverse`. three.js only refreshes that matrix inside `render()`, which runs *after* the overlays are placed. The overlays used the previous frame's camera, so their screen position depended on the previous scroll position. Measured: up to ~500 px difference at the same `r` depending on where you came from. Fixed with `camera.updateMatrixWorld()` right after the camera is set.
- **Blur:** the headline transitions used `filter: blur(8px)` on both enter and exit, so every phase change showed a soft, unreadable headline.
- **Antennas:** there were two separate marker systems, 3D (stems, rings, arcs) and 2D SVG (dotted stems, dots), plus a CSS anchor dot.

## 3. Full-site audit

Method: deterministic rendering at 261 scroll positions across all sections, checking every pair of visible text and card boxes for overlap. Section 03 got a separate 161-step forward + backward + double round-trip state comparison.

| Area | Finding | Status |
|---|---|---|
| Section 01 (hero, hybrid frames) | Frame cache is bounded (12 decoded ImageBitmaps, LRU), works in both directions, no overlaps (eyebrow and headline never coincide). | OK, unchanged |
| Section 02 | The shipment light rig (spot 150 with shadows, key, point) **stayed lit through all of Section 03**: `update()` returned early without zeroing it. | **Fixed** |
| Section 02 | Leader line had the same one-frame camera lag. | **Fixed** (same camera fix) |
| Section 02 | Headlines still use the 8–10px blur rise/lift. Same effect you flagged in Section 03, but it is Section 02's approved style. | **Not changed**, your decision |
| Section 03 | Harbour light rig kept its last intensities after scrolling back out. | **Fixed** |
| Section 03 | Hidden cards and cells kept `live`/`on` classes at r = 0 (invisible). | **Fixed** (clean reset) |
| Shader compiles | First visits and some backward boundaries compiled shaders mid-scroll: 90–535 ms hitches (shadow depth shaders, tilt-shift pass). | **Fixed**: background pre-warm. A forward + backward traversal now compiles 0 shaders, and no frame is over 60 ms on the iGPU. |
| Overlays | 0 overlaps in the full sweep (only the intended card landing on cells). | OK |
| Runtime | 0 JS errors. One `requestAnimationFrame` loop, one WebGL context (plus the 2D frame canvas). | OK |
| Warnings | `PCFSoftShadowMap` was removed in three r187 (it already fell back to PCF). Now set to PCF explicitly: same output, warning gone. `THREE.Clock` deprecation warning remains; it is harmless. | Partly fixed |
| Determinism | The digital-twin point clouds (`world.js`) use `Math.random()`, so they differ slightly on every page load. Not visible as a defect. | Noted |
| Assets | `port-crane-terminal-building.glb` is 14.8 MB and makes up most of Section 03's ~0.9 M triangles. Textures are not GPU-compressed (no KTX2). `40ft-iso-container-pack.glb` (20.7 MB) is on disk but never loaded. | Not changed, see §8 |
| Dev server | `server.js` sends no cache headers and no `.glb` MIME type (fine for local dev; set both on the production host). | Noted |

## 4. Performance: before vs after

Intel UHD Graphics 620, 1440×900, DPR 1. Each frame is timed with a forced GPU sync (`readPixels`): median of 24 frames per point, same method and points before and after.

| Scroll point | Before | After | Draw calls (before → after) | Triangles (before → after) |
|---|---|---|---|---|
| S2 q=0.50 | 63.0 ms | **42.1 ms** (−33%) | 140 → 92 | 431k → 115k |
| S2 q=0.95 | 47.3 ms | **33.3 ms** (−30%) | 145 → 97 | 432k → 115k |
| S3 r=0.10 | 62.7 ms | **44.3 ms** (−29%) | 290 → 148 | 1.32M → 0.93M |
| S3 r=0.30 | 72.5 ms | **39.5 ms** (−46%) | 210 → 73 | 1.27M → 0.89M |
| S3 r=0.45 | 81.4 ms | **42.2 ms** (−48%) | 226 → 89 | 1.28M → 0.89M |
| S3 r=0.70 | 93.2 ms | **50.7 ms** (−46%) | 220 → 83 | 1.27M → 0.89M |
| S3 r=0.97 | 82.4 ms | **46.7 ms** (−43%) | 266 → 129 | 1.30M → 0.92M |

- Shader-compile hitches went from 90–535 ms on first visit to **none** after pre-warm.
- Memory after 5 full round trips (S1 → S3 → S1): GPU geometries 135, textures 80 and programs 155 stay constant. JS heap is 39–41 MB (GC noise) and the DOM stays at 337 nodes. **No growth.**
- Not measured: real-time FPS and frame pacing while scrolling (the pane was hidden, so rAF was paused), GPU memory, and load time on a cold cache.

On this iGPU the site still runs at roughly 20–30 FPS in Sections 02–03. The remaining cost is per-pixel: full-resolution PBR lighting, bloom and the 0.9M-triangle port model.

## 5. GPU optimisations implemented

1. **Light rigs:** the Section 01/02 rig and the Section 03 rig never overlap in time. A rig is removed from the light set while all its lights are at intensity 0. Every standard-material pixel previously evaluated all 16 lights (5 with shadows), whatever their intensity.
2. **Cached shadow maps:** no shadow caster moves, so shadow maps are re-rendered only when visibility or the light set changes, instead of 3 shadow passes every frame.
3. **Shader pre-warm:** all three light configurations are compiled with `compileAsync` after load. Shadow depth shaders and the tilt pass are then warmed by rendering real frames at 9 scroll states. This runs one per idle task, only after the intro and only when you are not scrolling, and never on screen.
4. **Sky skipped behind the opaque Section 03 dome** (r ≥ 0.07).
5. **Shared environment map:** Sections 02 and 03 now reuse one RoomEnvironment PMREM instead of two identical copies. All three PMREM generators are disposed after baking.
6. Removed the per-frame CSS blur filters in Section 03.

**Rollback switch:** add `?budget=off` to the URL to restore the old rendering path (all lights, shadows every frame, sky always drawn). `?render=live` still disables the hybrid frames.

## 6. Visual quality

The optimised render was compared with `?budget=off` in the same page load at six states (S2 q=0.5, S2 q=0.95, S2/S3 edge r=0.05, S3 r=0.3 / 0.7 / 0.97). Result: **bit-for-bit identical, maximum pixel difference 0/255.** No texture, model, shadow, light, bloom or animation quality was reduced. Removing the Section 03 antennas and connectors and replacing the card choreography were the only intentional visual changes.

## 7. Scrolling

- Section 03, 161 positions forward then backward: every visible element matches state-for-state (within 3 px for the intended camera "breathe" motion).
- Two extra round trips (S1 → S2 → S3 → mid-S3 → S1 → end) then re-checking: no accumulated state errors.
- Whole site, 261 positions: no text or card overlaps.
- Section boundaries: S2 → S3 (shader and shadow changes): no compiles, no hitch. S3 → S2 backward: lights and overlays restored.

## 8. Remaining issues (need your call or hardware)

1. **Screenshots** of corrected Section 03 and other sections: needs the browser pane visible.
2. **Real-time FPS on a mid-range GPU:** not measured; there is no such hardware here.
3. **Section 02 headline blur:** keep it as the approved style, or align it with Section 03 (no blur)?
4. **Bigger GPU wins need asset work (visual-risk, needs approval):** decimate or LOD the 14.8 MB port terminal, KTX2/Basis texture compression, and optionally an adaptive resolution scale on slow GPUs. Each could change perceived quality slightly, so none was done.
5. `THREE.Clock` deprecation warning (harmless).

## 9. Files modified

- `src/main.js`: Section 03 choreography, camera-matrix fix, light rigs, shadow caching, pre-warm, `?budget=off`
- `src/section03.js`: removed 3D antennas/arcs and their helpers, shared env map, lights zeroed when hidden, rig and ready hooks
- `src/shipment.js`: lights zeroed when hidden, env map and lights exported, PMREM disposed
- `index.html`: removed `#s3-stems`, source strip turned into three labelled cells
- `styles.css`: removed stem and anchor-dot styles, card/cell cross-fade variables, cell layout, panel scale origin
- `AUDIT-REPORT.md`: this file (new)

## 10. Backup and restore

Backup (everything except `node_modules`, 199 files, 66.5 MB, made before any change):
`D:\Tahoor\Demo landing pages\Qubictron-backup-20261106-085423`

Restore the five modified files (PowerShell, from the project folder):

```powershell
$b = "D:\Tahoor\Demo landing pages\Qubictron-backup-20261106-085423"
Copy-Item "$b\index.html","$b\styles.css" . -Force
Copy-Item "$b\src\main.js","$b\src\section03.js","$b\src\shipment.js" .\src -Force
```

Full restore: `robocopy "<backup>" "<project>" /E`. `node_modules` was not modified; `npm install` recreates it if needed.
