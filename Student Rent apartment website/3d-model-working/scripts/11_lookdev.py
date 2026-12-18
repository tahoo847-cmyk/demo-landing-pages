"""Look-dev pass on the saved scene: golden-hour daylight, interior warmth, landscaping,
hero camera. Opens student_cribs_building_v001.blend and saves it in place.

Run:  blender -b blend/student_cribs_building_v001.blend --python 11_lookdev.py
"""
import sys, os, math, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Vector, Matrix
from common import WORK

sc = bpy.context.scene
YF = json.load(open(os.path.join(WORK, "analysis", "measure.json")))["Yf"]
b = bpy.data.objects["Building_Original"]; me = b.data

# 1. facade studs back to brick (they were brick-coloured in the original; dark metal read as holes)
mi = np.empty(len(me.polygons), dtype=np.int32); me.polygons.foreach_get("material_index", mi)
metal_slot = [i for i, m in enumerate(me.materials) if m.name.startswith("Metal")][0]
mi[mi == metal_slot] = 0; me.polygons.foreach_set("material_index", mi); me.update()

# 2. interiors: per-window variation, ~1/3 of rooms softly lit (warm) behind the glass
m = bpy.data.materials["Interior_Dark"]; nt = m.node_tree
bsdf = nt.nodes["Principled BSDF"]
# one random value per window: snap object coords to the facade grid (4.75 m bays x 3.35 m floors)
for n_ in [n for n in nt.nodes if n.type in ("TEX_VORONOI", "VALTORGB")]: nt.nodes.remove(n_)
tc = [n for n in nt.nodes if n.type == "TEX_COORD"][0]
sxyz = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sxyz.inputs[0])
def snap(sock, off, pitch):
    a = nt.nodes.new("ShaderNodeMath"); a.operation = "ADD"; a.inputs[1].default_value = off; nt.links.new(sock, a.inputs[0])
    d = nt.nodes.new("ShaderNodeMath"); d.operation = "DIVIDE"; d.inputs[1].default_value = pitch; nt.links.new(a.outputs[0], d.inputs[0])
    f = nt.nodes.new("ShaderNodeMath"); f.operation = "FLOOR"; nt.links.new(d.outputs[0], f.inputs[0]); return f.outputs[0]
cxyz = nt.nodes.new("ShaderNodeCombineXYZ")
nt.links.new(snap(sxyz.outputs[0], 7.1, 4.75), cxyz.inputs[0]); nt.links.new(snap(sxyz.outputs[2], 0.3, 3.35), cxyz.inputs[2])
wn_ = nt.nodes.new("ShaderNodeTexWhiteNoise"); wn_.noise_dimensions = "3D"; nt.links.new(cxyz.outputs[0], wn_.inputs["Vector"])
# base colour: dark room / drawn curtain, per window
cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "CONSTANT"
cr.color_ramp.elements[0].color = (0.02, 0.019, 0.018, 1); cr.color_ramp.elements[1].position = 0.78; cr.color_ramp.elements[1].color = (0.30, 0.26, 0.21, 1)
nt.links.new(wn_.outputs["Value"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], bsdf.inputs["Base Color"])
# ~1/3 of windows softly lit, with a gentle top-to-bottom falloff like a ceiling light
ramp_e = nt.nodes.new("ShaderNodeMapRange"); ramp_e.interpolation_type = "STEPPED"
gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0.66
nt.links.new(wn_.outputs["Color"], gt.inputs[0])
fz = nt.nodes.new("ShaderNodeMath"); fz.operation = "FRACT"
zz = nt.nodes.new("ShaderNodeMath"); zz.operation = "DIVIDE"; zz.inputs[1].default_value = 3.35
z0 = nt.nodes.new("ShaderNodeMath"); z0.operation = "ADD"; z0.inputs[1].default_value = 0.3
nt.links.new(sxyz.outputs[2], z0.inputs[0]); nt.links.new(z0.outputs[0], zz.inputs[0]); nt.links.new(zz.outputs[0], fz.inputs[0])
grad = nt.nodes.new("ShaderNodeMapRange"); grad.inputs["To Min"].default_value = 0.45; grad.inputs["To Max"].default_value = 1.0
nt.links.new(fz.outputs[0], grad.inputs["Value"])
m1 = nt.nodes.new("ShaderNodeMath"); m1.operation = "MULTIPLY"; nt.links.new(gt.outputs[0], m1.inputs[0]); nt.links.new(grad.outputs["Result"], m1.inputs[1])
mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 0.35
nt.links.new(m1.outputs[0], mul.inputs[0])
bsdf.inputs["Emission Color"].default_value = (1.0, 0.68, 0.40, 1)
nt.links.new(mul.outputs[0], bsdf.inputs["Emission Strength"])
bpy.data.materials["Interior_Lobby_Warm"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 4.0

# glass: slightly darker transmission so reflections read as premium tinted glazing
g = bpy.data.materials["Glass_Architectural"].node_tree
[n for n in g.nodes if n.type == "BSDF_TRANSPARENT"][0].inputs["Color"].default_value = (0.42, 0.48, 0.48, 1)

# 3. golden-hour daylight
SUN_EL, SUN_AZ = math.radians(10), math.radians(-60)
sun = bpy.data.objects["Sun"]; sun.data.energy = 4.6; sun.data.color = (1.0, 0.74, 0.50); sun.data.angle = math.radians(1.5)
to_sun = Vector((math.cos(SUN_EL) * math.sin(SUN_AZ), -math.cos(SUN_EL) * math.cos(SUN_AZ), math.sin(SUN_EL)))
sun.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()
wn = sc.world.node_tree
sky = [n for n in wn.nodes if n.type == "TEX_SKY"][0]
sky.sun_elevation = SUN_EL; sky.sun_rotation = SUN_AZ + math.pi
wn.nodes["Background"].inputs["Strength"].default_value = 0.10

# 4. landscaping: clipped hedges in planters + bollard path lights (simple, procedural)
ctx = bpy.data.collections["Context"]
def link(o):
    ctx.objects.link(o); return o
hedge_m = bpy.data.materials.new("Hedge_Foliage"); hn = hedge_m.node_tree; hb = hn.nodes["Principled BSDF"]
tc = hn.nodes.new("ShaderNodeTexCoord"); vz = hn.nodes.new("ShaderNodeTexVoronoi"); vz.inputs["Scale"].default_value = 22
hn.links.new(tc.outputs["Object"], vz.inputs["Vector"])
cr = hn.nodes.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].color = (0.010, 0.030, 0.008, 1); cr.color_ramp.elements[1].color = (0.075, 0.13, 0.035, 1)
hn.links.new(vz.outputs["Distance"], cr.inputs["Fac"]); hn.links.new(cr.outputs["Color"], hb.inputs["Base Color"])
hb.inputs["Roughness"].default_value = 0.65
try:
    hb.inputs["Subsurface Weight"].default_value = 0.15; hb.inputs["Subsurface Radius"].default_value = (0.1, 0.2, 0.05)
except Exception: pass
bump = hn.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.9
hn.links.new(vz.outputs["Distance"], bump.inputs["Height"]); hn.links.new(bump.outputs["Normal"], hb.inputs["Normal"])
planter_m = bpy.data.materials["Stone_Sills_Copings"]
tex = bpy.data.textures.new("hedge_noise", "CLOUDS"); tex.noise_scale = 0.22; tex.noise_depth = 4
vz.inputs["Scale"].default_value = 45

def hedge(name, x0, x1, y0, y1, h=0.85, planter=True):
    base = 0.36 if planter else 0.0
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object; o.name = name
    o.scale = ((x1 - x0) / 2, (y1 - y0) / 2, h / 2); o.location = ((x0 + x1) / 2, (y0 + y1) / 2, base + h / 2)
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new("bevel", "BEVEL"); bev.width = 0.15; bev.segments = 3
    rem = o.modifiers.new("remesh", "REMESH"); rem.mode = "VOXEL"; rem.voxel_size = 0.06 if planter else 0.12
    dsp = o.modifiers.new("leaf", "DISPLACE"); dsp.texture = tex; dsp.strength = 0.10; dsp.mid_level = 0.6; dsp.texture_coords = "GLOBAL"
    o.data.materials.append(hedge_m)
    for c in list(o.users_collection): c.objects.unlink(o)
    link(o)
    if not planter:
        return
    # planter box under it
    bpy.ops.mesh.primitive_cube_add(size=1); p = bpy.context.active_object; p.name = name + "_Planter"
    p.scale = ((x1 - x0) / 2 + 0.08, (y1 - y0) / 2 + 0.08, 0.22); p.location = ((x0 + x1) / 2, (y0 + y1) / 2, 0.22)
    bpy.ops.object.transform_apply(scale=True)
    bv = p.modifiers.new("bevel", "BEVEL"); bv.width = 0.02; bv.segments = 2
    p.data.materials.append(planter_m)
    for c in list(p.users_collection): c.objects.unlink(p)
    link(p)

# planters frame the entrance; gaps left in front of entrance (xâ‰ˆ0), shop (xâ‰ˆ4.6) and garage (xâ‰ˆ-4.7)
for nm, x0, x1 in (("Hedge_W", -13.5, -7.2), ("Hedge_E", 7.4, 13.5), ("Hedge_C1", -2.4, -1.9 + 0.01), ("Hedge_C2", 2.0, 2.6)):
    if x1 - x0 < 1.0: continue
    hedge(nm, x0, x1, YF - 3.9, YF - 2.9)
hedge("Hedge_Front_W", -13.5, -6.0, -15.4, -14.6, 0.7)
hedge("Hedge_Front_E", 6.2, 13.5, -15.4, -14.6, 0.7)

bol_m = bpy.data.materials.new("Bollard_Light"); bn = bol_m.node_tree.nodes["Principled BSDF"]
bn.inputs["Base Color"].default_value = (0.03, 0.03, 0.032, 1); bn.inputs["Metallic"].default_value = 0.8; bn.inputs["Roughness"].default_value = 0.4
glow_m = bpy.data.materials.new("Bollard_Glow"); gn = glow_m.node_tree.nodes["Principled BSDF"]
gn.inputs["Emission Color"].default_value = (1, 0.72, 0.45, 1); gn.inputs["Emission Strength"].default_value = 12
for i, x in enumerate((-5.6, -2.0, 2.0, 5.6)):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.75, location=(x, -14.2, 0.375), vertices=24)
    o = bpy.context.active_object; o.name = f"Bollard_{i}"; o.data.materials.append(bol_m)
    for c in list(o.users_collection): c.objects.unlink(o)
    link(o)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.072, depth=0.08, location=(x, -14.2, 0.66), vertices=24)
    o = bpy.context.active_object; o.name = f"Bollard_{i}_Lens"; o.data.materials.append(glow_m)
    for c in list(o.users_collection): c.objects.unlink(o)
    link(o)

# warm soffit downlights in the entrance porch and shop arcade
lc = bpy.data.collections["Lighting_Camera"]
for i, x in enumerate((-1.0, 1.0, 3.7, 5.5)):
    ld = bpy.data.lights.new(f"Soffit_{i}", "SPOT"); ld.energy = 60; ld.color = (1, 0.75, 0.5); ld.spot_size = math.radians(80); ld.spot_blend = 0.6
    ld.shadow_soft_size = 0.05
    lo = bpy.data.objects.new(f"Soffit_{i}", ld); lo.location = (x, -6.2, 3.38); lc.objects.link(lo)

# 5. hero camera: low eye-level front three-quarter, building to the right of frame
cam = sc.camera; cd = cam.data
THETA = math.radians(35); D = 31.0; H = 1.6
cam.location = (D * math.sin(THETA), YF - D * math.cos(THETA), H)
look = Vector((-2.0, YF + 3, H)) - cam.location; look.z = 0
cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
cd.lens = 22
dist = math.hypot(cam.location.x, cam.location.y - YF)
cd.shift_y = ((13.0 - H) / dist * cd.lens) / 36           # level camera + lens shift = vertical lines stay vertical
cd.shift_x = -0.17

# plaza: push the street behind the camera so the foreground is paving + planting
for nm in ("Road", "Kerb"):
    bpy.data.objects[nm].location.y = -26.0
# landscaped boundary: tall clipped hedges enclose the plaza and replace the bare CG horizon
hedge("Boundary_W", -18.0, -16.6, -40.0, 16.0, 2.4, planter=False)
hedge("Boundary_N", -18.0, 30.0, 14.6, 16.0, 2.4, planter=False)
hedge("Boundary_E", 28.6, 30.0, -10.0, 16.0, 2.4, planter=False)
sc.view_settings.exposure = 0.15

bpy.ops.wm.save_mainfile()
print("LOOKDEV SAVED")

