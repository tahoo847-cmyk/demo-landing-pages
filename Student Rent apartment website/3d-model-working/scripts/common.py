"""Shared helpers for the Student Cribs model-enhancement pipeline (Blender 5.3).

Run scripts with:  blender -b --factory-startup --python <script> -- <args>
The original files in 3d-model-source/ are never opened for writing; everything
works from 3d-model-working/source-copy/.
"""
import os, bpy, bmesh, numpy as np, colorsys, math
from mathutils import Vector

WORK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(WORK, "source-copy")
TEX = os.path.join(WORK, "textures", "polyhaven")

# Real-world scale: ~8 storeys + plant room = ~25.6 m over 1.9006 model units.
SCALE = 13.5


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_building():
    bpy.ops.wm.obj_import(filepath=os.path.join(SRC, "base.obj"), forward_axis="NEGATIVE_Z", up_axis="Y")
    ob = bpy.context.selected_objects[0]
    ob.name = "Building_Original"
    ob.scale = (SCALE, SCALE, SCALE)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    # sit on ground, centred in X/Y
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb)))
    mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
    ob.location = (-(mn.x + mx.x) / 2, -(mn.y + mx.y) / 2, -mn.z)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return ob


def load_pixels(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    return img, px.reshape(h, w, 4), w, h


def face_samples(ob, px, w, h):
    """Per face: centroid, normal, area, mean sRGB colour sampled at UV corners+centroid."""
    me = ob.data
    uv = me.uv_layers.active.data
    n = len(me.polygons)
    cen = np.zeros((n, 3)); nor = np.zeros((n, 3)); area = np.zeros(n); col = np.zeros((n, 3))
    for p in me.polygons:
        cen[p.index] = p.center; nor[p.index] = p.normal; area[p.index] = p.area
        us = [uv[li].uv for li in p.loop_indices]
        pts = us + [sum(us, Vector((0, 0))) / len(us)]
        acc = np.zeros(3)
        for q in pts:
            x = min(w - 1, max(0, int(q.x * w))); y = min(h - 1, max(0, int(q.y * h)))
            acc += px[y, x, :3]
        col[p.index] = acc / len(pts)
    # Blender image pixels are linear for sRGB images -> convert to display sRGB 0..1
    srgb = np.where(col <= 0.0031308, col * 12.92, 1.055 * np.power(np.clip(col, 0, 1), 1 / 2.4) - 0.055)
    return cen, nor, area, srgb
