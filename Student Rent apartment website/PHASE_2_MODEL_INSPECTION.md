# Phase 2: Model Inspection and Premium Quality Assessment

**Project:** Student Cribs, The Shoe & Boot Factory (Leicester): cinematic 3D landing page
**Model:** *Apartment Building – Modern Brick Architecture* by soysascha (CC BY 4.0)
**Source:** https://sketchfab.com/3d-models/apartment-building-modern-brick-architecture-e6a035d1f6d844dfbeab4f0ea76a1eed
**Inspected:** 2026-11-11
**Scope:** Inspection only. No files were modified, converted, re-exported or overwritten.

---

## How the inspection was done

| Method | Used for |
|---|---|
| **Blender: not available.** Not installed on this machine, and not installed per the phase rules. | – |
| Custom read-only Python scripts (run from a temp folder, outside the project) | Parsed `base.obj` and `scene.gltf`/`scene.bin` directly: triangle/vertex counts, topology (manifold edges, connected parts), normals, UV islands, texel density, and **raycasting** through the mesh to measure wall depth and interior. |
| Pillow (image library) | Resolution, channel statistics and full-resolution crops of every texture map; UV-layout overlay. |
| Sketchfab's own viewer and Model Inspector (in the browser) | Close-up visual check, wireframe and matcap geometry views, side and rear views. Nothing in the model was changed. |

All temporary inspection images and scripts were kept in a session scratch folder, not in the project.

The conclusions below come from measurements of the files, not from file names.

---

## Section 1: Model Overview

### 1.1 Files

| Folder | File(s) | Size | Notes |
|---|---|---|---|
| `01-source-original-obj` | `base.obj` + 5 PBR maps + `shaded.png` | 41.2 MB zip | Author's original upload. Exported from **Blender 4.3.2**. No `.mtl` file. |
| `02-gltf` | `scene.gltf`, `scene.bin`, 3 textures | 14.0 MB zip | Sketchfab conversion. Textures are stored vertically flipped (normal glTF convention) and are internally consistent. |
| `03-glb-2k-textures` | `..._2k.glb` | 16.5 MB | Same mesh as glTF, 2048 px textures. **Preferred Three.js candidate.** |
| `04-glb-1k-textures` | `..._1k.glb` | 8.9 MB | Same mesh, 1024 px textures. |
| `05-usdz` | `.usdz` | 7.0 MB | For Apple AR Quick Look. Not relevant to the web build. |

### 1.2 Geometry

| Property | Measured value |
|---|---|
| Triangles | **120,000 exactly** (all triangles, no quads) |
| Vertices (OBJ) | 60,020 positions, 70,922 UVs, 59,724 normals |
| Objects in OBJ | **1** (`o model`). No groups, no material slots (`usemtl`). |
| glTF hierarchy | `Sketchfab_model` → `base.obj.cleaner.materialmerger.gles` → `Object_2/3/4`. The 3 meshes are **Sketchfab's automatic 65k-vertex buffer split**, not building parts (one of them is literally "the left half"). |
| Topology | **Fully closed, manifold, watertight.** Every one of the 180,000 edges is shared by exactly 2 triangles. No open edges, no non-manifold edges, no degenerate triangles. |
| Connected parts | **11 shells.** One main shell holds **117,778 tris (98%)**. The other 10 are small shells of 56–456 tris. |
| Normals | Consistent. 0 faces with normals pointing against their winding. |
| Up axis / units | OBJ is Y-up. The glTF root node rotates Z-up to Y-up. Unitless: bounding box **1.06 (W) × 1.90 (H) × 1.42 (D)**. |
| Estimated real scale | About 8 storeys plus a rooftop plant room. At about 3 m per storey the building is about **25–26 m tall**, so **1 unit ≈ 13.5 m** (facade about 14 m wide). |

### 1.3 Materials and textures

| Map | Resolution | Findings |
|---|---|---|
| Base colour / diffuse | 2048² RGB | Mean RGB (196,168,147): a **pale salmon-pink brick**, not a deep red/brown. Mostly free of baked lighting (`shaded.png` is a separate baked-light preview). |
| Normal | 2048² RGB | Brick-coursing detail on walls. Openings, glass and balcony faces are almost flat. |
| Roughness | 2048² L | Median 0.69 (176/255), 5–95% range 0.38–0.85. Window areas are darker (smoother). Some variation, but generic. |
| Metallic | 2048² L | **95.8% pure black.** A few small patches marked fully metallic, including one square that shows as magenta in the glTF packed map. |
| `texture_pbr.png` / glTF metallicRoughness | 2048² RGB | Packed: R = 255 (no AO data), G = roughness, B = metallic. **No ambient-occlusion map exists.** |
| `shaded.png` | 2048² RGB | Baked lit preview (directional shadows across the facade). Useful as reference only. Not a PBR map. |
| Materials | **1** (`material_0`, double-sided) | Every surface (brick, glass, frames, balconies, roof, ground) uses one material. |

---

## Section 2: Current Quality

### 2.1 Geometry

| Element | What the inspection shows |
|---|---|
| **Overall massing and silhouette** | Good and readable: a tall brick tower, two vertical stacks of six semi-circular balconies, a central column of single windows, a parapet with recessed bands, and a set-back rooftop plant room. Proportions are believable for a residential block. |
| **Structure** | The building is a **single solid, sealed volume**. Probe rays cast through it at 10–90% height enter once and exit once: **there is no interior, no wall thickness, and no openings.** The "walls" are just the outer skin of a solid block. |
| **Curved balconies** | Modelled as **solid drum-shaped volumes** (half-cylinders) fused into the facade. In matcap view they read as solid blocks. There is **no separate floor slab, no hollow interior, no upstand and no handrail geometry.** The "railings" on the facade are painted into the texture. |
| **Windows** | Windows sit in **shallow recesses** (a few cm at real scale) with a flat face where the glass would be. **No frame or mullion geometry, no glass pane.** Frames and glazing bars exist only in the texture. |
| **Entrance / ground floor** | A recessed opening with texture-painted doors. Ground-floor shopfront-style areas are flat faces with blurry glazing textures. |
| **Roof** | Flat roof with a raised parapet and a plant-room box. A plain grey texture; no real roof detail. |
| **Side and rear facades** | **Blank brick slabs with no windows.** At the rear base there is a low L-shaped podium/slab. Almost all detail is on the front: 33.6k triangles face the front versus 8.0k facing the back. |
| **Mesh quality** | The wireframe shows an **irregular, evenly-sized triangle mesh** (as produced by automatic remeshing or decimation), not architectural modelling with edge loops. Straight edges, corners and arris lines are **slightly wobbly and bevel-less**. The brick surfaces show a faint lumpy, wavy relief. |
| **Surface irregularities** | Visible as soft undulations on flat walls and slightly uneven balcony rims. At hero-shot distance it reads as "handmade". In close-ups it reads as "melted". |

### 2.2 UVs

| Metric | Value | Meaning |
|---|---|---|
| UV islands | **≈7,500** across the three glTF chunks (thousands of tiny islands, the largest only about 7,800 verts) | Automatically generated atlas. Islands follow triangle patches, not architectural elements. |
| Texel density | **Perfectly uniform**: sqrt(UV area / world area) is 0.25 at 5%–95% spread | Every surface gets the same pixels per metre: **≈512 px per model unit ≈ 38 px per metre ≈ 2.6 cm per pixel**. |
| UV space used | About 72% of the 0–1 square | Reasonable packing. No overlaps detected at island level. |
| Seams | Many | Thousands of seams, which will show as small discontinuities if the textures are re-processed or filtered heavily. |

**What 38 px/m means in practice:** a standard UK brick course is about 7.5 cm, so each brick row is about **3 pixels** tall. A single window is about 40–60 px wide. The front facade **with all 12 balconies is only about 550 × 930 px** in the atlas.

### 2.3 Textures: visual quality per element

| Element | Rating | Observations (from full-resolution crops) |
|---|---|---|
| **1. Brick walls** | ⚠️ Fair at distance, poor up close | Brick coursing is present but **wavy and sheared** (not straight courses). The colour is a pale peach-pink, quite far from Leicester's red/brown industrial brick. Large wall areas are slightly blotchy. |
| **2. Balconies / concrete** | ❌ Poor | Flat cream-yellow fills with **blocky mosaic patches** (inpainting/compression-like 8–16 px blocks). No concrete texture. |
| **3. Window glass** | ❌ Poor | Grey/blue **blurry mosaic blocks**. No reflections, no frame definition. Several facade windows are fully pixelated. |
| **4. Window frames** | ❌ Poor | Only suggested by 1–3 px lines in the texture. No geometry. |
| **5. Roof** | ⚠️ Fair | Uniform grey with noise. Acceptable for aerial glances only. |
| **6. Ground-level details** | ❌ Poor | Entrance doors and shop-style glazing are low-res and smeared. |
| **Artifacts** | – | Several **black spots** on the facade beside the central window column (one per floor), mosaic blocks across the bottom third of the facade, and small colour bleeds at island edges. |

### 2.4 Overall realism today

**At full-building distance** (whole tower in frame, around 1080 px tall) the model reads convincingly: texture and screen resolution are roughly 1:1.

**At medium distance or closer** the illusion breaks: blurry glazing, painted railings, mosaic patches and soft, irregular edges.

---

## Section 3: Identified Problems

Ranked by impact on a premium, cinematic result:

| # | Problem | Severity | Evidence |
|---|---|---|---|
| P1 | **Texture resolution is about 12× too low for close-ups.** 38 px/m vs about 400–500 px/m needed for a 1080p shot of one balcony. | 🔴 Critical | Uniform texel density measurement |
| P2 | **Single solid shell. Windows, balconies, frames and brick are not separate parts.** No glass panes, frames, railings or balcony slabs exist as geometry. | 🔴 Critical | 1 object, 1 material, 98% of tris in one manifold shell; raycasts show no interior or openings |
| P3 | **Blurry / mosaic textures on glazing, balconies and ground floor** | 🔴 Critical | Native-resolution crops |
| P4 | **Only one detailed facade.** Sides and back are blank brick with no windows, plus a rear podium slab. | 🟠 High (for orbit or scroll camera moves) | Viewer side and rear views, face-direction counts |
| P5 | **Irregular remeshed triangulation.** Soft, wobbly architectural edges, no bevels, slight surface undulation. | 🟠 High (for close-ups) | Wireframe and matcap views |
| P6 | **Brick colour and pattern.** Pale pink and wavy courses, wrong for a red/brown Leicester industrial brick look. | 🟡 Medium | Texture stats and crops |
| P7 | **No AO map, generic roughness, near-zero metallic, no glass properties** | 🟡 Medium | Map statistics |
| P8 | **Automatic UV atlas** (≈7.5k islands). Tiling brick materials can't be laid on these UVs cleanly. | 🟡 Medium | UV island analysis |
| P9 | **Not at real-world scale** (1.9 units tall) | 🟢 Low (easy fix) | Bounding box |
| P10 | OBJ has no `.mtl`. Textures must be assigned by hand on import. | 🟢 Low | File check |

---

## Section 4: Recommended Improvements (prioritized)

The rule throughout is to **keep the existing silhouette, proportions, balcony rhythm and window layout**. Every recommendation adds detail *on top of or inside* the current design. Nothing redesigns it.

### 4.1 Material-only improvements (no geometry change)

| Goal | Achievable with materials only? | How |
|---|---|---|
| Realistic red/brown brick | ✅ Mostly | Colour-grade the albedo toward red/brown **or** (better) project a tiling PBR brick using **box/triplanar mapping in world space**, which avoids the bad UVs. Blend with the original albedo using a mask. |
| Physically plausible roughness | ✅ | Rebuild roughness from masks: brick 0.8–0.9, concrete 0.7–0.85, glass 0.05, metal frames 0.3–0.5. |
| Ambient occlusion and soft contact shadows | ✅ | Bake an AO map in Blender and add it to the glTF (occlusion texture). Use contact shadows / SSAO at runtime. |
| Balanced natural lighting / cinematic grade | ✅ | HDRI environment plus sun, tone mapping and colour grading in Three.js (Phase 4+). Needs no model changes. |
| Reflective windows | ⚠️ **Only partly.** A mask can make the glass areas glossy, but since the "glass" is the same surface as the wall recess, reflections will look flat and painted. | Mask-based roughness/metal-free specular boost. Convincing only at distance. |
| Concrete or stone balconies | ⚠️ Partly | Triplanar concrete material on the balcony areas via a mask. Works at medium distance; the drum shape stays solid. |
| Distinct window frames | ❌ | Needs geometry. |
| Real depth on windows, railings and edges | ❌ | Needs geometry. |

### 4.2 Improvements that need geometry work (additive, design-preserving)

| Element | Work needed | Effect on design |
|---|---|---|
| **Split the mesh into material zones** | In Blender, select faces by region (balcony drums, window recess faces, roof, ground floor, walls) and assign separate material slots. **The geometry is unchanged.** Only face material indices change. | None |
| **Glass panes** | Add thin planar glass meshes inside each window recess (about 30 front-facade windows and balcony glazing). | None, as they sit inside existing openings |
| **Window frames and mullions** | Model simple extruded frame profiles around the recesses, matching the painted layout. | None, as they follow existing layout |
| **Balcony railings** | Add thin metal or glass balustrade geometry on the 12 balconies, following the painted railing lines. | None |
| **Balcony edge refinement** | Optionally replace the 12 balcony drums with **one clean modelled balcony, instanced 12×**, matched exactly to the existing curvature and position. | Silhouette preserved, but edges become crisp |
| **Clean architectural edges** | Optionally rebuild the main box (walls, parapet, plant room) as clean low-poly blocks with small bevels, matched to the current dimensions. | Silhouette preserved |
| **Side and rear facades** | Only if the camera will see them: either keep the camera on front-biased paths, or add window patterns to the sides. | Adding windows would change the design, so **avoid it unless you approve** |

---

## Section 5: Technical Feasibility

| Question | Answer |
|---|---|
| Can it reach premium arch-viz quality **as-is with only material and lighting work**? | **For wide hero shots: yes, reasonably.** For close-ups: **no.** |
| Can it reach premium quality **with moderate additive geometry work** (material zones, glass, frames, railings, AO bake, triplanar brick)? | **Yes, for medium-distance cinematic shots** (a few floors in frame). This is the realistic target. |
| Can it hold up to **extreme close-ups** (a single balcony or window filling the screen)? | **Only if** the balconies, windows and frames are rebuilt as clean modelled pieces. At that point the original mesh serves mainly as a layout guide. |

**Effort estimate (Blender work):**

| Level | Work | Effort |
|---|---|---|
| A. Material zones + triplanar brick + AO + grade | Material work only | ≈1 day |
| B. A + glass panes + frames + railings (instanced) | Additive geometry | ≈2–3 days |
| C. B + clean rebuilt balconies and walls | Partial remodel, layout-matched | ≈4–6 days |

---

## Section 6: Three.js Readiness

| Aspect | Current state | Assessment |
|---|---|---|
| **Triangle count** | 120k | ✅ Comfortable for desktop. Modern GPUs handle 1–3M tris at 60 fps. |
| **Draw calls** | 3 (Sketchfab chunk split), 1 material | ✅ Excellent. Material zoning (5–7 materials) would raise this to about 7–10, still trivial. |
| **Material complexity** | 1 standard PBR material | ✅ Simple. Glass (MeshPhysicalMaterial with transmission) is the only expensive future material; prefer cheap reflective glass with an env map over real transmission. |
| **Texture memory** | 3 × 2048² PNG. Decoded RGBA plus mipmaps is about **22 MB VRAM per map, ≈67 MB total** | ⚠️ Fine for desktop, but large. KTX2/Basis compression would bring this to about 12–15 MB VRAM. |
| **Download size** | 2K GLB = 16.5 MB (geometry about 6 MB, textures about 10 MB) | ⚠️ Heavy for a landing page. Target **< 5 MB**. |
| **Geometry compression** | None applied | Draco or Meshopt would bring geometry from about 6 MB to **≈0.6–1.0 MB**. |
| **Texture compression** | PNG | KTX2 (UASTC for the normal map, ETC1S for colour/roughness) or WebP gives about 70–85% smaller files. |
| **Mesh optimisation** | Remeshed with uniform density | The blank side and rear walls carry many unnecessary triangles. Decimating flat regions could save 30–50% with no visual loss. |
| **LOD** | None | Not essential for a single hero building. If needed, one 40k-tri LOD for wide or aerial shots. |
| **Desktop performance estimate** | – | With compression, about 3–5 MB download, about 60 fps on mid-range desktop GPUs with HDRI + 1 shadow-casting light + SSAO. The bottlenecks will be post-processing and shadows, not this model. |

*Nothing above has been done. These are future recommendations only.*

---

## Section 7: Phase 3 Implementation Plan (Blender, not executed)

Work always on a **copy** in a new folder (for example `3d-model-working/`). The `3d-model-source/` folder stays untouched.

1. **Setup**
   1. Install Blender 4.3+ (the source was exported from 4.3.2).
   2. Create `3d-model-working/` and copy the OBJ and maps there.
   3. Import `base.obj` and set **real-world scale** (≈13.5×, so the building is about 25.6 m tall). Apply scale.
   4. Rebuild the original material by hand: diffuse, normal (Non-Color), roughness, metallic. There is no `.mtl` file.
   5. Save `building_v001_baseline.blend` and render a reference still.
2. **Material zoning (geometry unchanged)**
   1. Create material slots: `Brick_Wall`, `Balcony_Concrete`, `Window_Recess/Glass`, `Ground_Floor`, `Roof`, `Parapet_Trim`.
   2. Select faces by region (box or linked selection plus normal-direction filters) and assign the slots.
   3. Check that the face count is still 120,000 and the silhouette is identical.
3. **Brick upgrade**
   1. Source a CC0 red/brown brick PBR set (for example from Poly Haven or ambientCG). **This needs your approval, since it's a new download.**
   2. Apply it with **box (triplanar) mapping in object space** at real scale (≈65 mm brick courses).
   3. Mix it with the original albedo to keep variation, and align the course direction.
4. **Balconies and concrete**: triplanar smooth-concrete material, a slightly warm off-white, roughness about 0.75, with an edge-wear mask from AO or curvature.
5. **Additive detail geometry** (on separate objects, never merged into the original mesh)
   1. Glass planes inside each window recess.
   2. Simple aluminium frame and mullion profiles.
   3. Balustrades for the 12 balconies (model one, then instance it).
   4. Optional: clean replacement balcony drums, matched to the originals.
6. **Bakes**
   1. Bake **AO** (at 2048² on the original UVs or a new clean UV set).
   2. Optionally bake the triplanar brick result down to a new UV2 atlas for web export.
7. **Look-dev**: neutral HDRI, sun at a low angle, Filmic/AgX view. Render 3 test frames (wide, mid and close) to check against the premium target.
8. **Hand-off**: save the `.blend` and stop. Export, optimisation and compression belong to a later phase.

---

## Section 8: Final Recommendation

**1. Is this model suitable for our premium 3D landing-page hero?**
**Yes, conditionally.** Its silhouette, curved-balcony rhythm and brick character make a strong hero subject at **wide and medium framing**. It is **not** suitable in its current state for close-up cinematic shots, and its blank sides and back mean camera paths should stay mostly on the front three-quarters.

**2. Can its existing textures be substantially improved?**
**Partially.** Colour, roughness, AO and brick realism can be improved a lot through re-grading, masks and triplanar PBR overlays. **The resolution itself cannot be recovered** (2.6 cm per pixel, mosaic patches), so glazing, frames and balcony detail have to come from new materials and geometry, not from editing the current maps.

**3. Can the windows, balconies and brick walls be assigned independent materials?**
**Yes, but only by manual face selection in Blender.** They aren't separate objects. Assigning material slots to face regions is safe and **does not change any geometry**. Accuracy will be limited by the irregular triangulation, so edges between zones will be slightly jagged unless detail geometry (frames, glass) covers them.

**4. Is the geometry detailed enough for cinematic close-up shots?**
**No.** Windows are shallow dents with no frames or glass, balconies are solid drums with painted railings, and edges are soft and irregular. Close-ups need the additive geometry from Sections 4.2 and 7.5.

**5. Which modifications are essential before website development?**

| Priority | Modification |
|---|---|
| **Essential** | Real-world scale · material zoning (brick / balcony / glass / roof / ground floor) · red/brown brick upgrade · AO bake · glass panes in window recesses · decision on camera path (front-biased vs. full orbit) |
| **Strongly recommended** | Window frames and balcony railings as geometry · mosaic-artifact cleanup on the facade texture · roughness rebuild |
| **Later (optimisation phase)** | Draco/Meshopt geometry compression · KTX2 textures · decimating blank side and rear walls |

### Recommended next step
Approve **Phase 3 at Level B** (material zoning, triplanar brick, AO, plus additive glass, frames and railings). Decide first whether the scroll camera will **orbit the whole building** or **stay on the front**, because a full orbit would also need the blank side and rear facades addressed.

**Blockers to resolve before Phase 3:**
1. **Blender** must be installed. I haven't installed it.
2. **New CC0 texture downloads** (brick, concrete) need your approval.
