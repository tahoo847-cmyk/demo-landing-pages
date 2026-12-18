"""Phase 3 build: import a COPY of the original OBJ, assign material zones by geometry,
add design-preserving detail objects, set up daylight + camera, save the .blend.

Run:  blender -b --factory-startup --python 10_build_scene.py
"""
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import bpy, bmesh
from mathutils import Vector, Matrix
from common import *

M = json.load(open(os.path.join(WORK, "analysis", "measure.json")))
YF = M["Yf"]                       # main facade plane (m), facade faces -Y
DRUMS = [(3.53, 4.79), (6.58, 7.93), (9.83, 11.10), (13.12, 14.39), (16.52, 17.73), (20.20, 21.43)]
ROWS = [(4.9, 6.6), (8.1, 9.6), (11.4, 12.9), (14.8, 16.2), (18.5, 20.0), (22.4, 23.45)]
COLS = {"L": (-6.6, -2.7), "C": (-1.4, 1.4), "R": (2.7, 6.6)}
PLANT_Y = -2.04
GROUND_TOP = 3.46

reset_scene()
ob = import_building()
me = ob.data
n = len(me.polygons)
cen = np.empty(n * 3); nor = np.empty(n * 3)
me.polygons.foreach_get("center", cen); me.polygons.foreach_get("normal", nor)
cen = cen.reshape(n, 3); nor = nor.reshape(n, 3)
X, Y, Z = cen[:, 0], cen[:, 1], cen[:, 2]
front = nor[:, 1] < -0.9
depth = Y - YF

# ---------------------------------------------------------------- zones
BRICK, BALC, INTERIOR, GARAGE, ROOF, METAL, LIT, SOFFIT, HIDDEN = range(9)
zone = np.full(n, BRICK, dtype=np.int32)

in_drum = np.zeros(n, bool)
for z0, z1 in DRUMS:
    in_drum |= (Z > z0 - 0.06) & (Z < z1 + 0.06)
proud = (depth < -0.25) & (np.abs(X) > 2.5) & (Z > 3.4) & (Z < 22.2)
zone[proud & in_drum] = BALC
in_cols = ((X > 2.6) & (X < 6.7)) | ((X < -2.6) & (X > -6.7))
zone[(depth < -0.035) & in_cols & in_drum & (Z > 3.4) & (Z < 22.2)] = BALC   # drum ends where they meet the wall
zone[proud & ~in_drum] = HIDDEN                                  # broken thin rail fragments (replaced by new railings; geometry kept, made invisible)
zone[(depth < -0.012) & (np.abs(X) < 2.5) & (Z > 3.6) & (Z < 22.3) & (depth > -0.25)] = METAL   # facade studs

# window recess backs (measured per cell)
windows = []
for ri, (rz0, rz1) in enumerate(ROWS):
    for cn, (cx0, cx1) in COLS.items():
        m = front & (depth > 0.12) & (depth < 0.33) & (X > cx0) & (X < cx1) & (Z > rz0) & (Z < rz1)
        if m.sum() < 20:
            continue
        x0, x1 = np.percentile(X[m], [0.5, 99.5]); z0, z1 = np.percentile(Z[m], [0.5, 99.5])
        kind = "louvre" if (ri == len(ROWS) - 1 and cn != "C") else "window"
        windows.append(dict(row=ri, col=cn, x0=float(x0), x1=float(x1), z0=float(z0), z1=float(z1), kind=kind))
        cell = front & (depth > 0.08) & (X > x0 - 0.08) & (X < x1 + 0.08) & (Z > z0 - 0.08) & (Z < z1 + 0.08)
        zone[cell] = METAL if kind == "louvre" else INTERIOR
# make left/right columns symmetric where the measured recess got fragmented
by = {(w["row"], w["col"]): w for w in windows}
for w in windows:
    if w["col"] == "L" and (w["row"], "R") in by:
        r = by[(w["row"], "R")]
        w["x0"], w["x1"] = -r["x1"], -r["x0"]
        w["z0"], w["z1"] = min(w["z0"], r["z0"]), max(w["z1"], r["z1"])
        cell = front & (depth > 0.08) & (X > w["x0"] - 0.08) & (X < w["x1"] + 0.08) & (Z > w["z0"] - 0.08) & (Z < w["z1"] + 0.08)
        zone[cell] = METAL if w["kind"] == "louvre" else INTERIOR

# plant-room windows (measured from texture/geometry, see report)
PLANT_WIN = [(-1.91, -0.93), (-0.21, 0.25), (0.93, 1.91)]
for x0, x1 in PLANT_WIN:
    zone[front & (Y > PLANT_Y + 0.06) & (Y < PLANT_Y + 0.4) & (X > x0 - 0.05) & (X < x1 + 0.05) & (Z > 24.55) & (Z < 25.38)] = INTERIOR

# ground floor
g = Z < GROUND_TOP + 0.02
zone[g & front & (depth > 0.15) & (depth < 0.5) & (X > -6.6) & (X < -2.75)] = GARAGE
deep = g & (depth > 3.2) & front
zone[deep & (X > -1.95) & (X < 1.95)] = LIT          # lobby behind entrance glazing
zone[deep & (X > 2.6) & (X < 6.6)] = LIT             # shop behind shopfront glazing
recess_in = g & (depth > 0.1) & (depth < 3.2) & (((X > -1.95) & (X < 1.95)) | ((X > 2.6) & (X < 6.6)))
zone[recess_in & (nor[:, 2] < -0.9)] = SOFFIT        # porch / arcade ceilings
zone[(nor[:, 2] < -0.9) & in_drum & proud] = BALC     # balcony undersides
zone[(nor[:, 2] > 0.9) & (Z > 23.6)] = ROOF
zone[(nor[:, 2] > 0.9) & (Z < 0.05)] = ROOF           # ground-level slab tops
zone[(nor[:, 2] > 0.9) & (Z > 2.3) & (Z < 2.5) & (Y > 2)] = ROOF   # rear podium roof

counts = {nm: int((zone == i).sum()) for i, nm in enumerate(["BRICK", "BALC", "INTERIOR", "GARAGE", "ROOF", "METAL", "LIT", "SOFFIT", "HIDDEN"])}
print("ZONE COUNTS", counts)

# ---------------------------------------------------------------- materials
def new_mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree

def img(path, noncolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor: im.colorspace_settings.name = "Non-Color"
    return im

def tri_tex(nt, path, tile, noncolor=False, blend=0.18):
    """Box (triplanar) projection in object space, tile = metres per texture repeat."""
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / tile,) * 3
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = img(path, noncolor)
    t.projection = "BOX"; t.projection_blend = blend
    nt.links.new(mp.outputs["Vector"], t.inputs["Vector"])
    return t

def ph(asset, kind):
    d = os.path.join(TEX, asset)
    return os.path.join(d, [f for f in os.listdir(d) if f"_{kind}_" in f][0])

def pbr_tri(name, asset, tile, tint=None, rough_mul=1.0, bump=0.4, ao_dirt=0.0, value=1.0):
    m, nt = new_mat(name)
    bsdf = nt.nodes["Principled BSDF"]
    diff = tri_tex(nt, ph(asset, "diff"), tile)
    col = diff.outputs["Color"]
    if value != 1.0 or tint:
        hsv = nt.nodes.new("ShaderNodeHueSaturation"); hsv.inputs["Value"].default_value = value
        nt.links.new(col, hsv.inputs["Color"]); col = hsv.outputs["Color"]
    if tint:
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0; mix.inputs[7].default_value = (*tint, 1)
        nt.links.new(col, mix.inputs[6]); col = mix.outputs[2]
    # large-scale tonal variation to break tiling
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.08; noise.inputs["Detail"].default_value = 3
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeMapRange"); ramp.inputs["To Min"].default_value = 0.88; ramp.inputs["To Max"].default_value = 1.08
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Value"])
    vm = nt.nodes.new("ShaderNodeMix"); vm.data_type = "RGBA"; vm.blend_type = "MULTIPLY"; vm.inputs["Factor"].default_value = 1.0
    nt.links.new(col, vm.inputs[6]); nt.links.new(ramp.outputs["Result"], vm.inputs[7]); col = vm.outputs[2]
    if ao_dirt > 0:
        ao = nt.nodes.new("ShaderNodeAmbientOcclusion"); ao.inputs["Distance"].default_value = 0.6; ao.samples = 8
        aor = nt.nodes.new("ShaderNodeMapRange"); aor.inputs["To Min"].default_value = 1 - ao_dirt; aor.inputs["To Max"].default_value = 1.0
        nt.links.new(ao.outputs["AO"], aor.inputs["Value"])
        am = nt.nodes.new("ShaderNodeMix"); am.data_type = "RGBA"; am.blend_type = "MULTIPLY"; am.inputs["Factor"].default_value = 1.0
        nt.links.new(col, am.inputs[6]); nt.links.new(aor.outputs["Result"], am.inputs[7]); col = am.outputs[2]
    nt.links.new(col, bsdf.inputs["Base Color"])
    r = tri_tex(nt, ph(asset, "rough"), tile, True)
    rm = nt.nodes.new("ShaderNodeMath"); rm.operation = "MULTIPLY"; rm.inputs[1].default_value = rough_mul; rm.use_clamp = True
    nt.links.new(r.outputs["Color"], rm.inputs[0]); nt.links.new(rm.outputs[0], bsdf.inputs["Roughness"])
    dsp = tri_tex(nt, ph(asset, "disp"), tile, True)
    b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = 0.012
    nt.links.new(dsp.outputs["Color"], b.inputs["Height"]); nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    return m

def flat(name, color, rough, metal=0.0, emission=None, estr=0.0):
    m, nt = new_mat(name)
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1); b.inputs["Emission Strength"].default_value = estr
    return m

mat_brick = pbr_tri("Brick_RedBrown", "red_bricks_04", 2.5, rough_mul=1.0, bump=0.55, ao_dirt=0.35, value=0.95)
mat_balc = pbr_tri("Concrete_Balcony", "concrete_wall_008", 2.71, tint=(1.0, 0.93, 0.80), rough_mul=0.95, bump=0.15, ao_dirt=0.25, value=1.55)
mat_soffit = pbr_tri("Concrete_Soffit", "concrete_wall_008", 2.71, tint=(1.0, 0.97, 0.92), bump=0.1, value=1.2)
mat_roof = pbr_tri("Concrete_Roof", "concrete_wall_008", 2.71, value=0.8, bump=0.2)

# interior seen through glass: dark room tones with per-window variation (curtains / lit rooms)
mat_int, nt = new_mat("Interior_Dark")
b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.8
tc = nt.nodes.new("ShaderNodeTexCoord"); vor = nt.nodes.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 0.55
nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "CONSTANT"
cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[0].color = (0.018, 0.017, 0.016, 1)
cr.color_ramp.elements[1].position = 0.72; cr.color_ramp.elements[1].color = (0.32, 0.27, 0.21, 1)
e = cr.color_ramp.elements.new(0.45); e.color = (0.05, 0.045, 0.04, 1)
nt.links.new(vor.outputs["Color"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])

mat_garage = flat("Garage_Door_Aluminium", (0.55, 0.55, 0.54), 0.35, metal=0.6)
nt = mat_garage.node_tree
wv = nt.nodes.new("ShaderNodeTexWave"); wv.bands_direction = "Z"; wv.inputs["Scale"].default_value = 1.1; wv.wave_profile = "SAW"
tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
bb = nt.nodes.new("ShaderNodeBump"); bb.inputs["Strength"].default_value = 0.4
nt.links.new(wv.outputs["Fac"], bb.inputs["Height"]); nt.links.new(bb.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])
mat_metal = flat("Metal_Anthracite", (0.045, 0.047, 0.05), 0.38, metal=0.85)
mat_lit = flat("Interior_Lobby_Warm", (0.3, 0.26, 0.2), 0.7, emission=(1.0, 0.78, 0.52), estr=1.6)
mat_stone = pbr_tri("Stone_Sills_Copings", "concrete_wall_008", 2.71, tint=(1.0, 0.97, 0.9), value=1.5, bump=0.08, rough_mul=0.9)

# architectural thin glass: fresnel mix of tinted transparency and sharp reflection
mat_glass, nt = new_mat("Glass_Architectural")
for nd in list(nt.nodes):
    if nd.type == "BSDF_PRINCIPLED": nt.nodes.remove(nd)
out = [nd for nd in nt.nodes if nd.type == "OUTPUT_MATERIAL"][0]
tr = nt.nodes.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (0.55, 0.62, 0.62, 1)
gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.015; gl.inputs["Color"].default_value = (0.9, 0.93, 0.95, 1)
lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.22
mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = 0.18; mr.inputs["To Max"].default_value = 1.0
nt.links.new(lw.outputs["Fresnel"], mr.inputs["Value"])
mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(mr.outputs["Result"], mx.inputs["Fac"]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], out.inputs["Surface"])
try:
    mat_glass.blend_method = "BLEND"
except Exception:
    pass

mat_hidden, nt = new_mat("Hidden_RailFragments")
for nd in list(nt.nodes):
    if nd.type == "BSDF_PRINCIPLED": nt.nodes.remove(nd)
ht = nt.nodes.new("ShaderNodeBsdfTransparent")
nt.links.new(ht.outputs[0], [nd for nd in nt.nodes if nd.type == "OUTPUT_MATERIAL"][0].inputs["Surface"])

me.materials.clear()
for m in (mat_brick, mat_balc, mat_int, mat_garage, mat_roof, mat_metal, mat_lit, mat_soffit, mat_hidden):
    me.materials.append(m)
me.polygons.foreach_set("material_index", zone)     # must come AFTER slots exist (clear() resets indices)
me.update()
chk = np.empty(n, dtype=np.int32); me.polygons.foreach_get("material_index", chk)
print("MATERIAL INDEX CHECK", np.bincount(chk).tolist())

# ---------------------------------------------------------------- detail geometry helpers
def new_obj(name, mats):
    m = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    for mt in mats: m.materials.append(mt)
    return o, bmesh.new()

def box(bm, x0, x1, y0, y1, z0, z1, mi=0):
    v = [bm.verts.new(p) for p in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]
    for f in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
        bm.faces.new([v[i] for i in f]).material_index = mi

def quad_y(bm, x0, x1, y, z0, z1, mi=0):
    v = [bm.verts.new(p) for p in [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]]
    bm.faces.new(v).material_index = mi

def finish(o, bm):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = False

# ---------------------------------------------------------------- windows: glass, frames, sills, louvres
glass_o, gbm = new_obj("Window_Glass", [mat_glass])
frame_o, fbm = new_obj("Window_Frames", [mat_metal])
sill_o, sbm = new_obj("Window_Sills", [mat_stone])
louv_o, lbm = new_obj("Louvres", [mat_metal])
FW, GY = 0.065, YF + 0.11          # frame width, glass plane

def glazed(x0, x1, z0, z1, ygl, panes, transom=None, fw=FW, fd=0.09):
    quad_y(gbm, x0, x1, ygl, z0, z1)
    ya, yb = ygl - fd / 2, ygl + fd / 2
    box(fbm, x0, x1, ya, yb, z0, z0 + fw); box(fbm, x0, x1, ya, yb, z1 - fw, z1)
    box(fbm, x0, x0 + fw, ya, yb, z0, z1); box(fbm, x1 - fw, x1, ya, yb, z0, z1)
    for k in range(1, panes):
        xm = x0 + (x1 - x0) * k / panes
        box(fbm, xm - fw * 0.45, xm + fw * 0.45, ya, yb, z0, z1)
    if transom:
        box(fbm, x0, x1, ya, yb, transom - fw * 0.4, transom + fw * 0.4)

for w in windows:
    x0, x1, z0, z1 = w["x0"], w["x1"], w["z0"], w["z1"]
    if w["kind"] == "louvre":
        k = 0
        z = z0 + 0.04
        while z < z1 - 0.03:
            box(lbm, x0 + 0.02, x1 - 0.02, YF + 0.05, YF + 0.13, z, z + 0.025); z += 0.075
        box(lbm, x0, x1, YF + 0.03, YF + 0.15, z0, z0 + 0.05); box(lbm, x0, x1, YF + 0.03, YF + 0.15, z1 - 0.05, z1)
        box(lbm, x0, x0 + 0.05, YF + 0.03, YF + 0.15, z0, z1); box(lbm, x1 - 0.05, x1, YF + 0.03, YF + 0.15, z0, z1)
        continue
    panes = 2
    glazed(x0, x1, z0, z1, GY, panes)
    # precast sill: projects 6 cm, overhangs reveals by 5 cm
    box(sbm, x0 - 0.05, x1 + 0.05, YF - 0.06, YF + 0.25, z0 - 0.07, z0 + 0.005)

for x0, x1 in PLANT_WIN:
    glazed(x0, x1, 24.62, 25.31, PLANT_Y + 0.09, 1 if x1 - x0 < 0.6 else 2, fw=0.05, fd=0.07)

# ground floor: entrance + shopfront glazing at the back of the existing deep recesses
YB = -4.31
glazed(-1.86, 1.86, 0.02, GROUND_TOP - 0.02, YB, 3, transom=2.55, fw=0.08, fd=0.12)
glazed(2.72, 6.44, 0.02, GROUND_TOP - 0.02, YB, 3, transom=2.55, fw=0.08, fd=0.12)

finish(glass_o, gbm); finish(frame_o, fbm); finish(sill_o, sbm); finish(louv_o, lbm)
print("WINDOWS", len([w for w in windows if w["kind"] == "window"]), "LOUVRES", len([w for w in windows if w["kind"] == "louvre"]))

# ---------------------------------------------------------------- balconies: copings + railings
rail_o, rbm = new_obj("Balcony_Railings", [mat_metal])
cope_o, cbm = new_obj("Balcony_Copings", [mat_stone])
drums = []
for z0, z1 in DRUMS:
    for side in (-1, 1):
        m = (zone == BALC) & (Z > z0 - 0.06) & (Z < z1 + 0.06) & (np.sign(X) == side)
        if m.sum() < 50: continue
        xa, xb = np.percentile(X[m], [0.2, 99.8]); ymin = np.percentile(Y[m], 0.2)
        ups = m & (nor[:, 2] > 0.8)
        topz = np.percentile(Z[ups], 99) if ups.sum() > 10 else z1
        _core = m & (depth < -0.25)
        cx = (np.percentile(X[_core], 99.8) + np.percentile(X[_core], 0.2)) / 2
        # measured plan outline near the top: max radius per angle bin around (cx, YF)
        near = m & (Z > topz - 0.4)
        ang = np.arctan2(-(Y[near] - YF), X[near] - cx); rad = np.hypot(X[near] - cx, Y[near] - YF)
        NB = 48; prof = []
        for i in range(NB + 1):
            t = math.pi * i / NB
            sel = np.abs(ang - t) < (math.pi / NB) * 1.2
            prof.append(float(rad[sel].max()) if sel.sum() else None)
        for i in range(len(prof)):                      # fill gaps from neighbours
            if prof[i] is None:
                nb_ = [p for p in prof[max(0, i - 3): i + 4] if p is not None]; prof[i] = max(nb_) if nb_ else (xb - xa) / 2
        # clamp to the core drum ellipse (proud faces only) so wall bits at the drum ends can't
        # push the coping/railing outward (this caused the railing "stubs" in render v001)
        core = m & (depth < -0.25)
        ca, cb = (np.percentile(X[core], 99.8) - np.percentile(X[core], 0.2)) / 2, YF - np.percentile(Y[core], 0.2)
        ccx = (np.percentile(X[core], 99.8) + np.percentile(X[core], 0.2)) / 2
        cx = ccx
        for i in range(len(prof)):
            t = math.pi * i / NB
            ell = (ca * cb) / math.hypot(cb * math.cos(t), ca * math.sin(t))
            prof[i] = min(prof[i], ell * 1.03)
        prof = [float(np.median(prof[max(0, i - 2): i + 3])) for i in range(len(prof))]
        xa, xb = ccx - ca, ccx + ca
        drums.append(dict(cx=cx, a=(xb - xa) / 2, b=YF - ymin, z0=z0, top=float(topz), prof=prof))

def arc(cx, a, b, t):
    return Vector((cx + a * math.cos(t), YF - b * math.sin(t)))

def prof_pt(d, i, N, off):
    t = math.pi * i / N
    return Vector((d["cx"] + (d["prof"][i] + off) * math.cos(t), YF - (d["prof"][i] + off) * math.sin(t)))

for d in drums:
    cx, a, b, top = d["cx"], d["a"], d["b"], d["top"]
    # coping fitted to the MEASURED drum outline, 3 cm proud, 12 cm downstand hides the ragged top edge
    N = 48
    outer = [prof_pt(d, i, N, 0.03) for i in range(N + 1)]
    zc0, zc1 = top - 0.12, top + 0.03
    vb = [cbm.verts.new((p.x, p.y + (0.03 if i in (0, N) else 0), zc0)) for i, p in enumerate(outer)]
    vt = [cbm.verts.new((p.x, p.y + (0.03 if i in (0, N) else 0), zc1)) for i, p in enumerate(outer)]
    cbm.faces.new(vt); cbm.faces.new(list(reversed(vb)))
    for i in range(N):
        cbm.faces.new([vb[i], vb[i + 1], vt[i + 1], vt[i]])
    cbm.faces.new([vb[N], vb[0], vt[0], vt[N]])
    # railing: matches the original thin rail remnants ~0.45 m above the drum top
    rp = lambda i: prof_pt(d, i, N, -0.07)          # rail line follows the measured outline, 7 cm inside the edge
    L = sum((rp(i + 1) - rp(i)).length for i in range(N))
    for hz, hh, ww in ((top + 0.45, 0.025, 0.05), (top + 0.27, 0.014, 0.02), (top + 0.13, 0.014, 0.02)):
        for i in range(N):
            p, q = rp(i), rp(i + 1)
            mid = (p + q) / 2; dirv = (q - p); ln = dirv.length; ang = math.atan2(dirv.y, dirv.x)
            bm_tmp = bmesh.new()
            box(bm_tmp, -ln / 2 - 0.002, ln / 2 + 0.002, -ww / 2, ww / 2, -hh / 2, hh / 2)
            bmesh.ops.transform(bm_tmp, matrix=Matrix.Translation((mid.x, mid.y, hz)) @ Matrix.Rotation(ang, 4, "Z"), verts=bm_tmp.verts)
            tmp = bpy.data.meshes.new("tmp"); bm_tmp.to_mesh(tmp); bm_tmp.free(); rbm.from_mesh(tmp); bpy.data.meshes.remove(tmp)
    step = max(1, round(N / max(4, int(L / 0.55))))
    for i in list(range(0, N, step)) + [N]:
        p = rp(i)
        box(rbm, p.x - 0.015, p.x + 0.015, p.y - 0.015, p.y + 0.015, top + 0.03, top + 0.45)
finish(rail_o, rbm); finish(cope_o, cbm)
print("DRUMS", len(drums), [round(d["top"], 2) for d in drums])

# ---------------------------------------------------------------- ground & context
gnd_o, gbm2 = new_obj("Ground_Paving", [pbr_tri("Paving_Concrete", "concrete_pavement", 1.8, value=1.05, bump=0.3, rough_mul=1.0)])
s = 220
for v in [(-s, -s, -0.005), (s, -s, -0.005), (s, s, -0.005), (-s, s, -0.005)]: gbm2.verts.new(v)
gbm2.faces.new(gbm2.verts); finish(gnd_o, gbm2)
# kerb line in front of the building (simple granite-like edge), keeps the plaza readable
kerb_o, kbm = new_obj("Kerb", [mat_stone])
box(kbm, -40, 40, -16.2, -15.9, -0.01, 0.12); finish(kerb_o, kbm)
road_o, rdm = new_obj("Road", [flat("Asphalt", (0.045, 0.045, 0.047), 0.85)])
quad_y  # (unused helper reference)
for v in [(-220, -40, -0.003), (220, -40, -0.003), (220, -16.2, -0.003), (-220, -16.2, -0.003)]: rdm.verts.new(v)
rdm.faces.new(rdm.verts); finish(road_o, rdm)

# ---------------------------------------------------------------- world, sun, camera
sc = bpy.context.scene
world = bpy.data.worlds.new("Daylight_Sky"); sc.world = world
try: world.use_nodes = True
except Exception: pass
wn = world.node_tree
bg = wn.nodes["Background"]
sky = wn.nodes.new("ShaderNodeTexSky")
SUN_EL, SUN_AZ = math.radians(21), math.radians(-42)    # sun comes from front-left, warm afternoon
sky.sky_type = "MULTIPLE_SCATTERING"
for attr, val in (("sun_disc", False), ("sun_elevation", SUN_EL), ("sun_rotation", SUN_AZ + math.pi), ("altitude", 60.0), ("air_density", 1.0), ("aerosol_density", 1.2), ("dust_density", 1.2), ("ozone_density", 1.0)):
    try: setattr(sky, attr, val)
    except Exception as ex: print("sky attr skip", attr, ex)
wn.links.new(sky.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 0.11

sun_d = bpy.data.lights.new("Sun", "SUN"); sun_d.energy = 5.0; sun_d.angle = math.radians(1.2); sun_d.color = (1.0, 0.89, 0.76)
sun = bpy.data.objects.new("Sun", sun_d); sc.collection.objects.link(sun)
to_sun = Vector((math.cos(SUN_EL) * math.sin(SUN_AZ), -math.cos(SUN_EL) * math.cos(SUN_AZ), math.sin(SUN_EL)))
sun.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()

cam_d = bpy.data.cameras.new("Hero_Camera"); cam = bpy.data.objects.new("Hero_Camera", cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam_d.lens = 32; cam_d.sensor_fit = "HORIZONTAL"; cam_d.sensor_width = 36
THETA = math.radians(32)               # front three-quarter from the right
D = 46.0
cam.location = (D * math.sin(THETA), YF - D * math.cos(THETA), 1.65)
look = Vector((0.6, YF + 2, 1.65)) - cam.location; look.z = 0
cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()      # level camera = two-point perspective
dist = (Vector((0, YF, 0)) - Vector((cam.location.x, cam.location.y, 0))).length
cam_d.shift_y = ((13.4 - 1.65) / dist * cam_d.lens) / 36
cam_d.shift_x = 0.06
cam_d.clip_end = 1000

# ---------------------------------------------------------------- render settings
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.cycles.samples = 160
sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.02
sc.cycles.use_denoising = True
try: sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception: pass
sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 4; sc.cycles.transparent_max_bounces = 8
sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.cycles.blur_glossy = 1.0
vs = sc.view_settings
vs.view_transform = "AgX"
for lk in ("AgX - Medium High Contrast", "Medium High Contrast"):
    try: vs.look = lk; break
    except Exception: pass
vs.exposure = 0.0
sc.render.image_settings.file_format = "PNG"

# ---------------------------------------------------------------- organise + save
coll = {}
for nm in ("Building", "Details", "Context", "Lighting_Camera"):
    c = bpy.data.collections.new(nm); sc.collection.children.link(c); coll[nm] = c
def move(o, c):
    for uc in list(o.users_collection): uc.objects.unlink(o)
    coll[c].objects.link(o)
move(ob, "Building")
for o in (glass_o, frame_o, sill_o, louv_o, rail_o, cope_o): move(o, "Details")
for o in (gnd_o, kerb_o, road_o): move(o, "Context")
for o in (sun, cam): move(o, "Lighting_Camera")

json.dump(dict(windows=windows, drums=drums, zones=counts), open(os.path.join(WORK, "analysis", "build_report.json"), "w"), indent=1)
os.makedirs(os.path.join(WORK, "blend"), exist_ok=True)
path = os.path.join(WORK, "blend", "student_cribs_building_v001.blend")
bpy.ops.wm.save_as_mainfile(filepath=path)
try:
    bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_mainfile()
except Exception as ex:
    print("relative paths:", ex)
print("SAVED", path)

