"""Export a web-ready GLB from a WORKING COPY of the enhanced scene.

blender -b blend/student_cribs_building_v001.blend --python scripts/12_export_web.py -- <out.glb>

- Original-mesh faces keep the Phase-3 zoning, mapped to glTF-friendly PBR materials.
- New per-face box-projected UVs in real-world metres (texture tile baked into the UVs),
  because glTF cannot carry Blender's triplanar/procedural nodes.
- Interior faces split into dark / softly-lit rooms per window (same rule as the render).
- Hidden broken rail fragments are dropped from the web copy (they were invisible already).
- Detail objects joined by material to minimise draw calls. Context (ground, hedges, lights)
  is NOT exported: the website builds its own environment.
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from common import WORK, TEX

out_glb = sys.argv[sys.argv.index("--") + 1]
os.makedirs(os.path.dirname(out_glb), exist_ok=True)
webtex = os.path.join(WORK, "textures", "web"); os.makedirs(webtex, exist_ok=True)

# save as a separate working copy first: the v001 file is never modified by this script
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(WORK, "blend", "student_cribs_building_web_export.blend"), copy=False)

# ------------------------------------------------------------- texture prep (numpy, written to textures/web)
def load_np(path):
    im = bpy.data.images.load(path); im.colorspace_settings.name = "Non-Color"
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(h, w, 4)

def save_np(arr, name, size, fmt="JPEG"):
    h, w = arr.shape[:2]
    im = bpy.data.images.new(name, w, h, alpha=False); im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(np.clip(arr, 0, 1).astype(np.float32).ravel())
    if size != w: im.scale(size, size)
    path = os.path.join(webtex, name + (".jpg" if fmt == "JPEG" else ".png"))
    im.filepath_raw = path; im.file_format = fmt
    bpy.context.scene.render.image_settings.quality = 88
    im.save(filepath=path, quality=88) if hasattr(im, "save") else None
    bpy.data.images.remove(im)
    return path

def ph(asset, kind):
    d = os.path.join(TEX, asset); return os.path.join(d, [f for f in os.listdir(d) if f"_{kind}_" in f][0])

def srgb_to_lin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def lin_to_srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)

def prep_color(asset, name, size, gain=1.0, tint=(1, 1, 1), ao_mix=0.5):
    d = load_np(ph(asset, "diff")); ao = load_np(ph(asset, "ao"))[..., :1]
    lin = srgb_to_lin(d[..., :3]) * gain * np.array(tint) * (1 - ao_mix + ao_mix * srgb_to_lin(ao))
    d[..., :3] = lin_to_srgb(lin); return save_np(d, name, size)

def prep_orm(asset, name, size, rough_mul=1.0):
    r = load_np(ph(asset, "rough")); o = np.zeros_like(r)
    o[..., 0] = 1.0; o[..., 1] = np.clip(r[..., 0] * rough_mul, 0, 1); o[..., 2] = 0.0; o[..., 3] = 1
    return save_np(o, name, size)

def prep_normal(asset, name, size):
    return save_np(load_np(ph(asset, "nor_gl")), name, size)

T = {
    "brick_c": prep_color("red_bricks_04", "brick_basecolor", 2048, gain=0.95, ao_mix=0.55),
    "brick_orm": prep_orm("red_bricks_04", "brick_orm", 1024),
    "brick_n": prep_normal("red_bricks_04", "brick_normal", 2048),
    "conc_c": prep_color("concrete_wall_008", "concrete_basecolor", 1024, gain=1.55, tint=(1.0, 0.93, 0.80), ao_mix=0.3),
    "conc_orm": prep_orm("concrete_wall_008", "concrete_orm", 1024, 0.95),
    "conc_n": prep_normal("concrete_wall_008", "concrete_normal", 1024),
}
print("WEB TEXTURES", {k: os.path.getsize(v) for k, v in T.items()})

# ------------------------------------------------------------- glTF-friendly materials
def gmat(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0, tex=None, emis=None, estr=0.0):
    m = bpy.data.materials.new(name); nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1); b.inputs["Emission Strength"].default_value = estr
    if tex:
        c, orm, n = tex
        ti = nt.nodes.new("ShaderNodeTexImage"); ti.image = bpy.data.images.load(c)
        nt.links.new(ti.outputs["Color"], b.inputs["Base Color"])
        to = nt.nodes.new("ShaderNodeTexImage"); to.image = bpy.data.images.load(orm); to.image.colorspace_settings.name = "Non-Color"
        sp = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(to.outputs["Color"], sp.inputs[0])
        nt.links.new(sp.outputs[1], b.inputs["Roughness"]); nt.links.new(sp.outputs[2], b.inputs["Metallic"])
        tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = bpy.data.images.load(n); tn.image.colorspace_settings.name = "Non-Color"
        nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(tn.outputs["Color"], nm.inputs["Color"]); nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m

BR = (T["brick_c"], T["brick_orm"], T["brick_n"]); CO = (T["conc_c"], T["conc_orm"], T["conc_n"])
W = {
    "Brick_RedBrown": gmat("M_Brick", tex=BR),
    "Concrete_Balcony": gmat("M_Concrete", tex=CO),
    "Concrete_Soffit": gmat("M_Soffit", tex=CO),
    "Concrete_Roof": gmat("M_Roof", tex=CO),
    "Interior_Dark": gmat("M_Interior", (0.02, 0.019, 0.018), 0.8),
    "Garage_Door_Aluminium": gmat("M_Garage", (0.34, 0.34, 0.335), 0.42, 0.55),
    "Metal_Anthracite": gmat("M_Metal", (0.045, 0.047, 0.05), 0.38, 0.85),
    "Interior_Lobby_Warm": gmat("M_Lobby", (0.30, 0.26, 0.20), 0.7, emis=(1.0, 0.75, 0.5), estr=1.2),
    "Hidden_RailFragments": None,
}
M_LIT = gmat("M_InteriorLit", (0.30, 0.26, 0.21), 0.8, emis=(1.0, 0.68, 0.40), estr=0.6)
M_GLASS = gmat("M_Glass", (0.05, 0.06, 0.065), 0.04, 0.0)
M_STONE = gmat("M_Stone", tex=CO)
M_METAL = W["Metal_Anthracite"]
TILE = {"M_Brick": 2.5, "M_Concrete": 2.71, "M_Soffit": 2.71, "M_Roof": 2.71, "M_Stone": 2.71}

def box_uv(bm, tile_of_face):
    uvl = bm.loops.layers.uv.verify()
    for f in bm.faces:
        t = tile_of_face(f); n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co
            if ax == 0:   u, v = (p.y if n.x > 0 else -p.y), p.z
            elif ax == 1: u, v = (-p.x if n.y > 0 else p.x), p.z
            else:         u, v = p.x, (p.y if n.z > 0 else -p.y)
            l[uvl].uv = (u / t, v / t)

# ------------------------------------------------------------- building copy
b = bpy.data.objects["Building_Original"]
me = b.data
old = [m.name for m in me.materials]
bm = bmesh.new(); bm.from_mesh(me)
# drop hidden fragments
hid = old.index("Hidden_RailFragments")
bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index == hid], context="FACES")
new_slots = []
def slot(mat):
    if mat not in new_slots: new_slots.append(mat)
    return new_slots.index(mat)
remap = {i: slot(W[nm]) for i, nm in enumerate(old) if W.get(nm) is not None}
lit_slot = slot(M_LIT)
int_old = old.index("Interior_Dark")
def h(i, j): return (math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1.0
for f in bm.faces:
    oi = f.material_index
    if oi == int_old:
        c = f.calc_center_median(); i, j = math.floor((c.x + 7.1) / 4.75), math.floor((c.z + 0.3) / 3.35)
        f.material_index = lit_slot if h(i, j) > 0.62 else remap[oi]
    else:
        f.material_index = remap[oi]
for uvname in [l.name for l in me.uv_layers]:
    pass
bm.loops.layers.uv.remove(bm.loops.layers.uv.active) if bm.loops.layers.uv.active else None
box_uv(bm, lambda f: TILE.get(new_slots[f.material_index].name, 2.5))
# slots must exist BEFORE writing the mesh: materials.clear() resets per-face indices
me.materials.clear()
for m in new_slots: me.materials.append(m)
bm.to_mesh(me); bm.free()
while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[0])
_chk = np.empty(len(me.polygons), dtype=np.int32); me.polygons.foreach_get("material_index", _chk)
print("WEB SLOT COUNTS", {new_slots[i].name: int(c) for i, c in enumerate(np.bincount(_chk, minlength=len(new_slots)))})
b.name = "Building"

# ------------------------------------------------------------- details joined by material
def join(names, newname, mat):
    objs = [bpy.data.objects[n] for n in names if n in bpy.data.objects]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object; o.name = newname
    o.data.materials.clear(); o.data.materials.append(mat)
    bm = bmesh.new(); bm.from_mesh(o.data)
    for f in bm.faces: f.material_index = 0
    box_uv(bm, lambda f: TILE.get(mat.name, 2.71)); bm.to_mesh(o.data); bm.free()
    return o
metal = join(["Window_Frames", "Louvres", "Balcony_Railings"], "Details_Metal", M_METAL)
stone = join(["Window_Sills", "Balcony_Copings"], "Details_Stone", M_STONE)
glass = join(["Window_Glass"], "Glass", M_GLASS)

# ------------------------------------------------------------- export
bpy.ops.object.select_all(action="DESELECT")
for o in (b, metal, stone, glass): o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=out_glb, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6,
    export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=12,
    export_image_format="JPEG", export_image_quality=88, export_lights=False, export_cameras=False,
    export_materials="EXPORT", export_texcoords=True, export_normals=True,
)
bpy.ops.wm.save_mainfile()
print("EXPORTED", out_glb, os.path.getsize(out_glb), "slots", [m.name for m in new_slots])
