"""Render from the saved .blend without modifying it.
usage: blender -b <blend> --python 20_render.py -- <mode> <out.png> [samples] [scale%] [camera override json]
mode: zones | test | final
"""
import sys, os, json, math, bpy
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:]
mode, out = argv[0], argv[1]
samples = int(argv[2]) if len(argv) > 2 else 160
scale = int(argv[3]) if len(argv) > 3 else 100
sc = bpy.context.scene
sc.render.resolution_percentage = scale
if len(argv) > 4:
    c = json.loads(argv[4]); cam = sc.camera
    if "loc" in c: cam.location = c["loc"]
    if "target" in c:
        d = Vector(c["target"]) - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if "lens" in c: cam.data.lens = c["lens"]
    if "shift_y" in c: cam.data.shift_y = c["shift_y"]
    if "shift_x" in c: cam.data.shift_x = c["shift_x"]
    if "exposure" in c: sc.view_settings.exposure = c["exposure"]
if mode == "zones":
    cols = {"Brick": (0.7, 0.25, 0.2), "Concrete_Balcony": (0.95, 0.85, 0.3), "Interior": (0.1, 0.1, 0.6), "Garage": (0.3, 0.8, 0.3),
            "Concrete_Roof": (0.5, 0.5, 0.5), "Metal": (0.05, 0.05, 0.05), "Interior_Lobby": (1, 0.5, 0), "Concrete_Soffit": (0.9, 0.6, 0.9),
            "Glass": (0.3, 0.8, 1.0), "Stone": (1, 1, 1), "Paving": (0.6, 0.6, 0.55), "Asphalt": (0.2, 0.2, 0.2)}
    for m in bpy.data.materials:
        for k, v in cols.items():
            if m.name.startswith(k): m.diffuse_color = (*v, 1)
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.display.shading.color_type = "MATERIAL"; sc.display.shading.light = "STUDIO"; sc.display.shading.show_cavity = True
else:
    sc.cycles.samples = samples
    if mode == "test":
        sc.cycles.adaptive_threshold = 0.05
sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print("RENDERED", out)
