# 3d-model-working: Phase 3 enhancement (first preview)

The originals in `../3d-model-source/` are untouched. Everything here works from a copy.

| Path | Contents |
|---|---|
| `source-copy/` | Copy of the original `base.obj` and its maps |
| `textures/polyhaven/` | CC0 2K PBR sets from Poly Haven: `red_bricks_04`, `concrete_wall_008`, `concrete_pavement` |
| `blend/student_cribs_building_v001.blend` | Enhanced scene (relative texture paths) |
| `renders/student_cribs_hero_v001.png` | First 1920×1080 Cycles preview (128 samples, OIDN denoise, 208 s on CPU) |
| `scripts/` | Reproducible pipeline (Blender 5.3, run headless) |
| `analysis/` | Measurements, zone-check and test renders |

## Rebuild
```
blender -b --factory-startup --python scripts/10_build_scene.py
blender -b blend/student_cribs_building_v001.blend --python scripts/11_lookdev.py
blender -b blend/student_cribs_building_v001.blend --python scripts/20_render.py -- final renders/out.png 128 100
```

## What was changed
- **Original mesh (`Building_Original`)**: geometry untouched. Only per-face material assignment changed, done by geometry (position relative to the facade plane, face direction, and the measured balcony, window and roof zones), never by the old UV atlas.
- **New materials** use box (triplanar) projection in real-world metres, not the original UVs.
- **Added detail objects** (separate, removable): `Window_Glass`, `Window_Frames`, `Window_Sills`, `Louvres`, `Balcony_Railings`, `Balcony_Copings`, plus context (paving, hedges, planters, bollards, road).
- **Hidden, not deleted**: thin broken rail fragments in the original mesh (material `Hidden_RailFragments`, transparent). These are replaced by the new railings.
- **Scale**: ×13.5, so the building is 25.7 m tall.

## Credits
- Model: "Apartment Building - Modern Brick Architecture" by soysascha, CC BY 4.0 (modified).
- Textures: Poly Haven (CC0).
