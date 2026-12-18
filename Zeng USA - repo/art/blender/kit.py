"""
ZenG render kit — shared materials, procedural hardware, lighting and export helpers.
Run scenes with:  blender -b -P art/blender/<scene>.py -- <out_dir> [--preview]
All geometry is original and procedural. The only external input is Blender's bundled
CC0 studio HDRI (Poly Haven), used for reflections.
"""
import bpy, math, os, sys, json, random
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = ARGS[0] if ARGS else os.path.join(os.getcwd(), "render-out")
PREVIEW = "--preview" in ARGS
ONLY = None
for a in ARGS:
    if a.startswith("--only="):
        ONLY = a.split("=", 1)[1]
os.makedirs(OUT, exist_ok=True)

BL_DIR = os.path.dirname(bpy.app.binary_path)
HDRI = None
for root, _, files in os.walk(BL_DIR):
    if "studio.exr" in files and "world" in root:
        HDRI = os.path.join(root, "studio.exr")
        break

SIGNAL = (1.0, 0.102, 0.012)  # #ff5a1f in linear


def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


# ---------------------------------------------------------------- scene / render
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)


def setup_render(w, h, samples=64, transparent=True, exposure=0.0, look="AgX - Medium High Contrast"):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    device = "CPU"
    for kind in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == kind]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == kind
                device = "GPU"
                break
        except Exception:
            pass
    sc.cycles.device = device
    sc.cycles.samples = max(8, samples // 4) if PREVIEW else samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPTIX" if device == "GPU" else "OPENIMAGEDENOISE"
    except Exception:
        pass
    sc.cycles.max_bounces = 8
    sc.cycles.glossy_bounces = 4
    sc.cycles.transmission_bounces = 8
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.use_persistent_data = True
    sc.render.resolution_x = w
    sc.render.resolution_y = h
    sc.render.resolution_percentage = 50 if PREVIEW else 100
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = look
    except Exception:
        pass
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    sc.render.image_settings.color_depth = "8"
    sc.render.image_settings.compression = 15
    print("[kit] device:", device, "samples:", sc.cycles.samples)


def world(strength=0.7, rot=0.0, color=None):
    wd = bpy.data.worlds.new("World")
    bpy.context.scene.world = wd
    wd.use_nodes = True
    nt = wd.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    if HDRI and color is None:
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(HDRI)
        mp = nt.nodes.new("ShaderNodeMapping")
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp.inputs["Rotation"].default_value = (0, 0, rot)
        nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (*(color or (0.5, 0.5, 0.5)), 1)
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def area_light(name, loc, target, size=2.0, energy=400, color=(1, 1, 1), shape="RECTANGLE", size_y=None):
    ld = bpy.data.lights.new(name, "AREA")
    ld.energy = energy
    ld.color = color
    ld.shape = shape
    ld.size = size
    if size_y is not None:
        ld.size_y = size_y
    ob = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    return ob


def studio_lights(target=(0, 0, 0), scale=1.0, key=600, warm=False):
    t = Vector(target)
    s = scale
    area_light("key", t + Vector((-2.6, -2.2, 3.0)) * s, t, size=2.2 * s, size_y=1.4 * s, energy=key * s * s)
    area_light("fill", t + Vector((3.2, -1.2, 1.4)) * s, t, size=3.0 * s, energy=key * 0.28 * s * s)
    area_light("rim", t + Vector((0.8, 3.2, 2.6)) * s, t, size=1.6 * s, size_y=0.4 * s, energy=key * 0.9 * s * s,
               color=(1.0, 0.93, 0.86) if warm else (1, 1, 1))
    area_light("top", t + Vector((0, 0, 4.2)) * s, t, size=3.5 * s, energy=key * 0.35 * s * s)


def camera(loc, target, lens=50, dof=None, fstop=4.0, sensor=36, name="Camera", ortho=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = sensor
    cd.clip_start = 0.005
    cd.clip_end = 500
    if ortho:
        cd.type = "ORTHO"
        cd.ortho_scale = ortho
    cam = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(cam)
    cam.location = loc
    look_at(cam, target)
    if dof is not None:
        cd.dof.use_dof = True
        cd.dof.focus_distance = dof
        cd.dof.aperture_fstop = fstop
    bpy.context.scene.camera = cam
    return cam


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def shadow_catcher(size=40, z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, z))
    p = bpy.context.active_object
    p.name = "shadow_catcher"
    p.is_shadow_catcher = True
    p.data.materials.append(mat_plain("catcher", (0.8, 0.8, 0.8), 0.9))
    return p


def render_still(path):
    sc = bpy.context.scene
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("[kit] wrote", path, flush=True)


def project(co, cam=None):
    """World point → pixel coordinates in the final image."""
    sc = bpy.context.scene
    cam = cam or sc.camera
    v = world_to_camera_view(sc, cam, Vector(co))
    return [round(v.x * sc.render.resolution_x, 1), round((1 - v.y) * sc.render.resolution_y, 1)]


def save_json(name, data):
    with open(os.path.join(OUT, name), "w") as f:
        json.dump(data, f, indent=1)


# ---------------------------------------------------------------- materials
_MATS = {}


def _principled(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    return m, nt, b


def mat_plain(name, color, rough=0.5, metallic=0.0, coat=0.0):
    key = ("plain", name)
    if key in _MATS:
        return _MATS[key]
    m, nt, b = _principled(name)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Coat Weight"].default_value = coat
    _MATS[key] = m
    return m


def _brush(nt, b, scale=(260, 3, 260), rmin=0.18, rmax=0.36, bump=0.04, axis_obj=True):
    tg = nt.nodes.new("ShaderNodeTangent")
    tg.direction_type = "RADIAL"
    tg.axis = "X"
    nt.links.new(tg.outputs["Tangent"], b.inputs["Tangent"])
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = scale
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 6.0
    nz.inputs["Detail"].default_value = 8.0
    nt.links.new(tc.outputs["Object" if axis_obj else "Generated"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    rmp = nt.nodes.new("ShaderNodeMapRange")
    rmp.inputs["To Min"].default_value = rmin
    rmp.inputs["To Max"].default_value = rmax
    nt.links.new(nz.outputs["Fac"], rmp.inputs["Value"])
    nt.links.new(rmp.outputs["Result"], b.inputs["Roughness"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump * 0.5
    bp.inputs["Distance"].default_value = 0.0004
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])


def mat_metal(name, color, rough=(0.2, 0.34), aniso=0.4, brushed=True, scale=(260, 3, 260)):
    key = ("metal", name)
    if key in _MATS:
        return _MATS[key]
    m, nt, b = _principled(name)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Anisotropic"].default_value = aniso if brushed else 0.0
    if brushed:
        _brush(nt, b, scale=scale, rmin=rough[0], rmax=rough[1])
    else:
        b.inputs["Roughness"].default_value = rough[0]
    _MATS[key] = m
    return m


def mat_emit(name, color=SIGNAL, strength=8.0):
    key = ("emit", name)
    if key in _MATS:
        return _MATS[key]
    m, nt, b = _principled(name)
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Emission Color"].default_value = (*color, 1)
    b.inputs["Emission Strength"].default_value = strength
    b.inputs["Roughness"].default_value = 0.4
    _MATS[key] = m
    return m


def mat_glass(name, tint=(0.92, 0.95, 0.97), rough=0.04):
    key = ("glass", name)
    if key in _MATS:
        return _MATS[key]
    m, nt, b = _principled(name)
    b.inputs["Base Color"].default_value = (*tint, 1)
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = rough
    b.inputs["IOR"].default_value = 1.47
    _MATS[key] = m
    return m


def mat_perforated(name, plate=(0.55, 0.56, 0.58), hole=(0.004, 0.004, 0.005), density=180.0, glow=0.0):
    """Hex-perforated metal bezel (holes as dark, slightly glowing pockets)."""
    key = ("perf", name)
    if key in _MATS:
        return _MATS[key]
    m, nt, b = _principled(name)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.3
    N = nt.nodes
    L = nt.links
    tc = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    L.new(tc.outputs["Object"], sep.inputs["Vector"])

    def math(op, a, bb=None, val=None):
        n = N.new("ShaderNodeMath")
        n.operation = op
        if isinstance(a, (int, float)):
            n.inputs[0].default_value = a
        else:
            L.new(a, n.inputs[0])
        if bb is not None:
            if isinstance(bb, (int, float)):
                n.inputs[1].default_value = bb
            else:
                L.new(bb, n.inputs[1])
        return n.outputs[0]

    # hex grid in the panel's X/Z plane
    u = math("MULTIPLY", sep.outputs["X"], density)
    v = math("MULTIPLY", sep.outputs["Z"], density * 1.1547)
    row = math("FLOOR", v)
    odd = math("MULTIPLY", math("MODULO", row, 2.0), 0.5)
    fu = math("SUBTRACT", math("FRACT", math("ADD", u, odd)), 0.5)
    fv = math("SUBTRACT", math("FRACT", v), 0.5)
    d = math("SQRT", math("ADD", math("MULTIPLY", fu, fu), math("MULTIPLY", math("MULTIPLY", fv, fv), 0.75)))
    holemask = math("LESS_THAN", d, 0.33)
    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value = (*plate, 1)
    mix.inputs[7].default_value = (*hole, 1)
    L.new(holemask, mix.inputs[0])
    L.new(mix.outputs[2], b.inputs["Base Color"])
    rough = N.new("ShaderNodeMapRange")
    rough.inputs["To Min"].default_value = 0.3
    rough.inputs["To Max"].default_value = 0.85
    L.new(holemask, rough.inputs["Value"])
    L.new(rough.outputs["Result"], b.inputs["Roughness"])
    met = N.new("ShaderNodeMapRange")
    met.inputs["To Min"].default_value = 1.0
    met.inputs["To Max"].default_value = 0.0
    L.new(holemask, met.inputs["Value"])
    L.new(met.outputs["Result"], b.inputs["Metallic"])
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.6
    bp.invert = True
    L.new(holemask, bp.inputs["Height"])
    L.new(bp.outputs["Normal"], b.inputs["Normal"])
    if glow > 0:
        b.inputs["Emission Color"].default_value = (*SIGNAL, 1)
        g = math("MULTIPLY", holemask, glow)
        L.new(g, b.inputs["Emission Strength"])
    _MATS[key] = m
    return m


def mat_pcb(name="pcb"):
    """Graphite solder-mask board with fine copper traces and vias."""
    key = ("pcb", name)
    if key in _MATS:
        return _MATS[key]
    m, nt, b = _principled(name)
    N, L = nt.nodes, nt.links
    b.inputs["Coat Weight"].default_value = 0.12
    b.inputs["Coat Roughness"].default_value = 0.35
    tc = N.new("ShaderNodeTexCoord")
    mp = N.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (60, 60, 60)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    vor = N.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.voronoi_dimensions = "2D"
    vor.inputs["Scale"].default_value = 2.2
    L.new(mp.outputs["Vector"], vor.inputs["Vector"])
    edge = N.new("ShaderNodeMath")
    edge.operation = "LESS_THAN"
    edge.inputs[1].default_value = 0.025
    L.new(vor.outputs["Distance"], edge.inputs[0])
    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value = (*srgb("#121519"), 1)
    mix.inputs[7].default_value = (*srgb("#4a3b30"), 1)
    L.new(edge.outputs[0], mix.inputs[0])
    L.new(mix.outputs[2], b.inputs["Base Color"])
    rough = N.new("ShaderNodeMapRange")
    rough.inputs["To Min"].default_value = 0.5
    rough.inputs["To Max"].default_value = 0.3
    L.new(edge.outputs[0], rough.inputs["Value"])
    L.new(rough.outputs["Result"], b.inputs["Roughness"])
    met = N.new("ShaderNodeMath")
    met.operation = "MULTIPLY"
    met.inputs[1].default_value = 0.7
    L.new(edge.outputs[0], met.inputs[0])
    L.new(met.outputs[0], b.inputs["Metallic"])
    _MATS[key] = m
    return m


# Library of brand materials (created lazily)
def M():
    return {
        "alu": mat_metal("brushed_aluminum", srgb("#c9ccd0")),
        "alu_dark": mat_metal("aluminum_dark", srgb("#8d939b"), rough=(0.26, 0.4)),
        "ti": mat_metal("titanium", srgb("#a4a7ab"), rough=(0.24, 0.3), aniso=0.3),
        "graphite": mat_metal("graphite", srgb("#2a2e34"), rough=(0.34, 0.48), aniso=0.25),
        "black": mat_metal("black_anodized", srgb("#121417"), rough=(0.32, 0.42), aniso=0.2),
        "steel": mat_metal("steel", srgb("#7c838c"), rough=(0.18, 0.28), aniso=0.4),
        "chrome": mat_metal("polished", srgb("#d7dade"), rough=(0.06, 0.06), brushed=False),
        "copper": mat_metal("copper", srgb("#e0a083"), rough=(0.2, 0.3), aniso=0.2),
        "gold": mat_metal("gold_contacts", srgb("#e4c27d"), rough=(0.18, 0.18), brushed=False),
        "silicon": mat_metal("silicon_die", srgb("#3c4048"), rough=(0.08, 0.08), brushed=False),
        "pcb": mat_pcb(),
        "substrate": mat_plain("substrate", srgb("#1d2420"), 0.38, coat=0.4),
        "rubber": mat_plain("rubber", srgb("#16181b"), 0.7),
        "plastic": mat_plain("plastic_dark", srgb("#1c1f23"), 0.45),
        "paint_signal": mat_plain("signal_paint", srgb("#ff5a1f"), 0.38, coat=0.6),
        "emit": mat_emit("signal_emit"),
        "emit_soft": mat_emit("signal_emit_soft", strength=2.5),
        "emit_white": mat_emit("white_emit", color=(1, 1, 1), strength=3.0),
        "glass": mat_glass("glass"),
        "fiber": mat_glass("fiber_glass", tint=(1.0, 0.8, 0.7), rough=0.1),
        "perf": mat_perforated("bezel_perf", plate=srgb("#b9bdc2")),
        "perf_dark": mat_perforated("bezel_perf_dark", plate=srgb("#2a2e34"), density=160),
        "concrete": mat_plain("concrete", srgb("#b8b8b2"), 0.85),
        "paper": mat_plain("paper", srgb("#ecece9"), 0.75),
        "paper2": mat_plain("paper2", srgb("#e3e4e1"), 0.8),
        "ink": mat_plain("ink", srgb("#1b1f26"), 0.6),
    }


# ---------------------------------------------------------------- geometry
def _link(ob, coll=None):
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob


def collection(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def empty(name, loc=(0, 0, 0), parent=None, coll=None):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    _link(e, coll)
    if parent:
        e.parent = parent
    return e


def _finish(ob, mat, bevel, segments, coll, parent, smooth=True):
    if mat:
        ob.data.materials.append(mat)
    if bevel and bevel > 0:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = segments
        md.limit_method = "ANGLE"
        md.harden_normals = True
    if smooth:
        for p in ob.data.polygons:
            p.use_smooth = True
    if parent:
        ob.parent = parent
    return ob


_MESH_CACHE = {}


def box(name, size, loc=(0, 0, 0), mat=None, bevel=0.0, segments=3, coll=None, parent=None, rot=(0, 0, 0)):
    """Box centred on loc with real dimensions (unit cube mesh scaled — shared mesh data)."""
    me = _MESH_CACHE.get("cube")
    if me is None:
        import bmesh
        me = bpy.data.meshes.new("unit_cube")
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bm.to_mesh(me)
        bm.free()
        _MESH_CACHE["cube"] = me
    # bevel needs real dimensions, so give each beveled box its own copy
    data = me.copy() if (bevel or mat) else me
    ob = bpy.data.objects.new(name, data)
    _link(ob, coll)
    ob.location = loc
    ob.rotation_euler = rot
    ob.scale = size
    if bevel:
        # apply scale so the bevel width is metric
        data.transform(Matrix.Diagonal((*size, 1)))
        ob.scale = (1, 1, 1)
    return _finish(ob, mat, bevel, segments, None, parent, smooth=bool(bevel))


def cyl(name, r, depth, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, verts=48, bevel=0.0, coll=None, parent=None):
    import bmesh
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    _link(ob, coll)
    ob.location = loc
    ob.rotation_euler = rot
    return _finish(ob, mat, bevel, 3, None, parent)


def torus(name, R, r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, major=96, minor=24, coll=None, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=major, minor_segments=minor,
                                     location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    for c in ob.users_collection:
        c.objects.unlink(ob)
    _link(ob, coll)
    return _finish(ob, mat, 0, 0, None, parent)


def ring_box(name, R_out, R_in, depth, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, verts=128, bevel=0.002, coll=None, parent=None):
    """Machined flat ring (washer) with rectangular cross-section."""
    import bmesh
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    outer = bmesh.ops.create_circle(bm, cap_ends=False, radius=R_out, segments=verts)["verts"]
    inner = bmesh.ops.create_circle(bm, cap_ends=False, radius=R_in, segments=verts)["verts"]
    for i in range(verts):
        bm.faces.new((outer[i], outer[(i + 1) % verts], inner[(i + 1) % verts], inner[i]))
    faces = list(bm.faces)
    ext = bmesh.ops.extrude_face_region(bm, geom=faces)
    vs = [g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=vs, vec=(0, 0, depth))
    bmesh.ops.translate(bm, verts=list(bm.verts), vec=(0, 0, -depth / 2))
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    _link(ob, coll)
    ob.location = loc
    ob.rotation_euler = rot
    return _finish(ob, mat, bevel, 2, None, parent)


def tube(name, points, radius, mat=None, coll=None, parent=None, res=12, smooth_corners=0.0):
    """A pipe / cable along a polyline (optionally with rounded corners)."""
    cd = bpy.data.curves.new(name, "CURVE")
    cd.dimensions = "3D"
    cd.bevel_depth = radius
    cd.bevel_resolution = res // 3
    cd.use_fill_caps = True
    sp = cd.splines.new("POLY")
    pts = [Vector(p) for p in points]
    if smooth_corners > 0 and len(pts) > 2:
        out = [pts[0]]
        for i in range(1, len(pts) - 1):
            a, b, c = pts[i - 1], pts[i], pts[i + 1]
            da = (a - b).normalized()
            dc = (c - b).normalized()
            r = min(smooth_corners, (a - b).length / 2, (c - b).length / 2)
            p0, p1 = b + da * r, b + dc * r
            for k in range(7):
                t = k / 6
                out.append((1 - t) ** 2 * p0 + 2 * (1 - t) * t * b + t * t * p1)
        out.append(pts[-1])
        pts = out
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*p, 1)
    ob = bpy.data.objects.new(name, cd)
    _link(ob, coll)
    if mat:
        cd.materials.append(mat)
    if parent:
        ob.parent = parent
    return ob


def instance(name, src_coll, loc=(0, 0, 0), rot=(0, 0, 0), coll=None, parent=None, scale=(1, 1, 1)):
    e = bpy.data.objects.new(name, None)
    e.instance_type = "COLLECTION"
    e.instance_collection = src_coll
    e.location = loc
    e.rotation_euler = rot
    e.scale = scale
    _link(e, coll)
    if parent:
        e.parent = parent
    return e


def hide_collection_from_render(c):
    """Keep a source collection out of the render (it is only instanced)."""
    lc = bpy.context.view_layer.layer_collection
    def find(l):
        if l.collection == c:
            return l
        for ch in l.children:
            r = find(ch)
            if r:
                return r
    l = find(lc)
    if l:
        l.exclude = True


# ---------------------------------------------------------------- hardware library
def fan(name, size, depth, loc, mat_frame, mat_blade, coll=None, parent=None, axis="Y"):
    """Square fan module: frame + hub + blades (faces along axis)."""
    root = empty(name, loc, parent, coll)
    rot = (math.pi / 2, 0, 0) if axis == "Y" else (0, 0, 0)
    ring_box(name + "_frame", size * 0.5, size * 0.44, depth, (0, 0, 0), rot, mat_frame, coll=coll, parent=root)
    box(name + "_corner", (size, depth if axis == "Y" else size, size if axis == "Y" else depth), (0, 0, 0), None, coll=coll, parent=root).hide_render = True
    cyl(name + "_hub", size * 0.17, depth * 0.9, (0, 0, 0), rot, mat_blade, verts=32, coll=coll, parent=root)
    for k in range(7):
        a = k / 7 * math.tau
        b = box(name + f"_blade{k}", (size * 0.26, size * 0.02, depth * 0.6), (0, 0, 0), mat_blade, coll=coll, parent=root)
        if axis == "Y":
            b.rotation_euler = (0, a, 0.35)
            b.location = (math.cos(a) * size * 0.3, 0, math.sin(a) * size * 0.3)
            b.rotation_euler = Euler((0.0, -a, 0.0)) if False else (0.35, -a, 0)
        else:
            b.location = (math.cos(a) * size * 0.3, math.sin(a) * size * 0.3, 0)
            b.rotation_euler = (0.35, 0, a)
    return root


def heatsink(name, w, d, h, loc, mat, fins=None, coll=None, parent=None):
    root = empty(name, loc, parent, coll)
    box(name + "_base", (w, d, h * 0.12), (0, 0, -h * 0.44), mat, bevel=0.0008, coll=coll, parent=root)
    n = fins or max(8, int(w / 0.0028))
    pitch = w / n
    for i in range(n):
        box(name + f"_fin{i}", (pitch * 0.32, d, h * 0.88), (-w / 2 + pitch * (i + 0.5), 0, h * 0.06), mat, coll=coll, parent=root)
    return root


def gpu_board(name, loc=(0, 0, 0), coll=None, parent=None, with_cooler=False, mats=None, glow=True):
    """Conceptual accelerator module (~0.27 × 0.11 m) with package, HBM stacks, VRM and connectors."""
    m = mats or M()
    root = empty(name, loc, parent, coll)
    W, D, T = 0.268, 0.112, 0.0022
    box(name + "_pcb", (W, D, T), (0, 0, 0), m["pcb"], bevel=0.0006, segments=2, coll=coll, parent=root)
    # package + die + HBM
    box(name + "_substrate", (0.062, 0.062, 0.0018), (0.02, 0, T / 2 + 0.0009), m["substrate"], bevel=0.0005, coll=coll, parent=root)
    box(name + "_die", (0.034, 0.028, 0.0012), (0.02, 0, T / 2 + 0.0024), m["silicon"], bevel=0.0003, coll=coll, parent=root)
    for i, (dx, dy) in enumerate([(-1, -1), (-1, 1), (1, -1), (1, 1), (-1, 0), (1, 0)]):
        if dy == 0:
            continue
        box(name + f"_hbm{i}", (0.009, 0.011, 0.0016), (0.02 + dx * 0.0245, dy * 0.0185, T / 2 + 0.0026), m["silicon"], bevel=0.0003, coll=coll, parent=root)
    # stiffener frame
    for sx, sz in [((0.07, 0.003), (0.02, 0.035)), ((0.07, 0.003), (0.02, -0.035))]:
        box(name + f"_stiff{sz[1]}", (sx[0], sx[1], 0.0025), (sz[0], sz[1], T / 2 + 0.0012), m["steel"], bevel=0.0004, coll=coll, parent=root)
    # VRM: inductors + caps
    rnd = random.Random(hash(name) & 0xffff)
    for i in range(12):
        x = -0.06 - (i % 6) * 0.011
        y = -0.03 + (i // 6) * 0.06
        box(name + f"_ind{i}", (0.0085, 0.0085, 0.005), (x, y, T / 2 + 0.0025), m["graphite"], bevel=0.0006, coll=coll, parent=root)
    for i in range(22):
        x = -0.11 + rnd.random() * 0.06
        y = -0.045 + rnd.random() * 0.09
        cyl(name + f"_cap{i}", 0.0016, 0.004, (x, y, T / 2 + 0.002), mat=m["alu"], verts=16, coll=coll, parent=root)
    for i in range(40):
        x = 0.062 + rnd.random() * 0.06
        y = -0.048 + rnd.random() * 0.096
        box(name + f"_smd{i}", (0.0018, 0.001, 0.0006), (x, y, T / 2 + 0.0003), m["black"], coll=coll, parent=root)
    # mezzanine connectors
    for k, y in enumerate((-0.042, 0.042)):
        box(name + f"_conn{k}", (0.05, 0.008, 0.0045), (-0.095 + 0.15 * (k), y, -T / 2 - 0.0022), m["plastic"], bevel=0.0004, coll=coll, parent=root)
    # gold edge fingers
    for i in range(18):
        box(name + f"_gold{i}", (0.0016, 0.006, 0.0003), (-0.125 + i * 0.0028 + 0.08, -D / 2 + 0.004, T / 2 + 0.0001), m["gold"], coll=coll, parent=root)
    if glow:
        box(name + "_led", (0.004, 0.002, 0.0012), (0.12, 0.045, T / 2 + 0.0006), m["emit"], coll=coll, parent=root)
    if with_cooler:
        cold = empty(name + "_cooler", (0.02, 0, T / 2 + 0.003), root, coll)
        box(name + "_coldplate", (0.07, 0.07, 0.008), (0, 0, 0.004), m["copper"], bevel=0.001, coll=coll, parent=cold)
        box(name + "_coldtop", (0.062, 0.062, 0.006), (0, 0, 0.011), m["alu"], bevel=0.0012, coll=coll, parent=cold)
        for k, y in enumerate((-0.018, 0.018)):
            cyl(name + f"_port{k}", 0.0055, 0.012, (0.0, y, 0.019), mat=m["steel"], verts=24, bevel=0.0006, coll=coll, parent=cold)
    return root


def server(name, loc=(0, 0, 0), coll=None, parent=None, units=4, open_lid=False, gpus=8, mats=None, detail=True, lid_name=None):
    """Conceptual 19-inch GPU server. Returns dict of part roots for animation."""
    m = mats or M()
    U = 0.04445
    W, Dp, H = 0.44, 0.80, units * U - 0.001
    root = empty(name, loc, parent, coll)
    parts = {"root": root}
    # chassis tray
    chassis = empty(name + "_chassis", (0, 0, 0), root, coll)
    parts["chassis"] = chassis
    box(name + "_floor", (W, Dp, 0.0015), (0, 0, -H / 2 + 0.00075), m["graphite"], bevel=0.0004, coll=coll, parent=chassis)
    for s in (-1, 1):
        box(name + f"_side{s}", (0.0015, Dp, H), (s * (W / 2 - 0.00075), 0, 0), m["graphite"], bevel=0.0004, coll=coll, parent=chassis)
    box(name + "_rear", (W, 0.0015, H), (0, Dp / 2 - 0.00075, 0), m["graphite"], bevel=0.0004, coll=coll, parent=chassis)
    # rack ears + handles
    for s in (-1, 1):
        box(name + f"_ear{s}", (0.022, 0.004, H), (s * (W / 2 + 0.011), -Dp / 2 + 0.004, 0), m["ti"], bevel=0.0012, coll=coll, parent=chassis)
        tube(name + f"_handle{s}", [(s * (W / 2 + 0.012), -Dp / 2 - 0.002, -H * 0.3), (s * (W / 2 + 0.012), -Dp / 2 - 0.03, -H * 0.3),
                                     (s * (W / 2 + 0.012), -Dp / 2 - 0.03, H * 0.3), (s * (W / 2 + 0.012), -Dp / 2 - 0.002, H * 0.3)],
             0.0045, m["chrome"], coll=coll, parent=chassis, smooth_corners=0.01)
    # front bezel: perforated plate + signal light bar
    bez = empty(name + "_bezel", (0, -Dp / 2, 0), root, coll)
    parts["bezel"] = bez
    box(name + "_bezel_plate", (W - 0.004, 0.006, H - 0.004), (0, -0.003, 0), m["perf"], bevel=0.0015, coll=coll, parent=bez)
    box(name + "_bezel_frame_t", (W, 0.01, 0.006), (0, -0.004, H / 2 - 0.003), m["alu"], bevel=0.002, coll=coll, parent=bez)
    box(name + "_bezel_frame_b", (W, 0.01, 0.006), (0, -0.004, -H / 2 + 0.003), m["alu"], bevel=0.002, coll=coll, parent=bez)
    box(name + "_lightbar", (0.12, 0.004, 0.0035), (-W / 2 + 0.09, -0.0075, H / 2 - 0.014), m["emit"], bevel=0.0008, coll=coll, parent=bez)
    box(name + "_badge", (0.03, 0.003, 0.008), (W / 2 - 0.05, -0.0075, H / 2 - 0.014), m["alu_dark"], bevel=0.001, coll=coll, parent=bez)
    # lid
    lid = empty(lid_name or (name + "_lid"), (0, 0, H / 2), root, coll)
    parts["lid"] = lid
    box(name + "_lid_plate", (W, Dp, 0.002), (0, 0, 0.001), m["alu"], bevel=0.0006, coll=coll, parent=lid)
    box(name + "_lid_rib", (W * 0.92, 0.004, 0.0018), (0, -0.12, 0.0027), m["alu_dark"], bevel=0.0006, coll=coll, parent=lid)
    if not detail:
        box(name + "_core", (W - 0.01, Dp - 0.02, H - 0.01), (0, 0, 0), m["black"], coll=coll, parent=root)
        return parts
    # interior
    gpu_root = empty(name + "_gpus", (0, 0.06, -H / 2 + 0.012), root, coll)
    parts["gpus"] = gpu_root
    cols = 2
    rows = max(1, gpus // cols)
    for i in range(gpus):
        cx = (-0.1 + (i % cols) * 0.2)
        cy = -0.16 + (i // cols) * (0.3 / max(1, rows - 1) if rows > 1 else 0) + 0.0
        g = gpu_board(name + f"_gpu{i}", (cx, cy, 0.0), coll=coll, parent=gpu_root, with_cooler=True, mats=m, glow=False)
        g.rotation_euler = (0, 0, math.pi / 2)
        g.scale = (0.72, 0.72, 0.72)
    # cooling: manifold + tubes
    cool = empty(name + "_cooling", (0, 0, 0), root, coll)
    parts["cooling"] = cool
    box(name + "_manifold", (0.36, 0.022, 0.03), (0, 0.27, -H / 2 + 0.03), m["steel"], bevel=0.003, coll=coll, parent=cool)
    for i in range(gpus):
        cx = (-0.1 + (i % cols) * 0.2)
        cy = -0.16 + (i // cols) * (0.3 / max(1, rows - 1)) + 0.06
        z0 = -H / 2 + 0.012 + 0.0185
        for k, dx in enumerate((-0.013, 0.013)):
            tube(name + f"_hose{i}_{k}", [(cx + dx, cy, z0 + 0.012), (cx + dx, cy, z0 + 0.03), (cx + dx, 0.27 - 0.011, z0 + 0.03),
                                          (cx + dx, 0.27 - 0.011, -H / 2 + 0.03)], 0.0034,
                 m["copper"] if k == 0 else m["steel"], coll=coll, parent=cool, smooth_corners=0.012)
    for k, x in enumerate((-0.15, 0.15)):
        cyl(name + f"_qd{k}", 0.008, 0.03, (x, 0.29, -H / 2 + 0.03), (math.pi / 2, 0, 0), m["chrome"], verts=32, bevel=0.001, coll=coll, parent=cool)
    # fan wall
    fans = empty(name + "_fans", (0, -0.33, 0), root, coll)
    parts["fans"] = fans
    nf = 5
    for i in range(nf):
        fan(name + f"_fan{i}", min(H * 0.86, 0.08), 0.038, (-W / 2 + 0.05 + i * (W - 0.1) / (nf - 1), 0, -H / 2 + min(H * 0.86, 0.08) / 2 + 0.006),
            m["black"], m["graphite"], coll=coll, parent=fans)
    # power: two PSUs at the rear + busbar
    pwr = empty(name + "_power", (0, 0.33, 0), root, coll)
    parts["power"] = pwr
    for k, x in enumerate((-0.15, -0.06)):
        box(name + f"_psu{k}", (0.075, 0.2, min(0.04, H * 0.45)), (x, 0.0, -H / 2 + 0.024), m["alu_dark"], bevel=0.002, coll=coll, parent=pwr)
        box(name + f"_psu_grille{k}", (0.07, 0.004, min(0.034, H * 0.4)), (x, 0.101, -H / 2 + 0.024), m["perf_dark"], coll=coll, parent=pwr)
        box(name + f"_psu_led{k}", (0.006, 0.003, 0.003), (x + 0.025, 0.103, -H / 2 + 0.04), m["emit"], coll=coll, parent=pwr)
    box(name + "_busbar", (0.3, 0.012, 0.004), (0.0, -0.1, -H / 2 + 0.006), m["copper"], bevel=0.001, coll=coll, parent=pwr)
    # networking: NIC cards + optical transceivers
    net = empty(name + "_network", (0.14, 0.36, 0), root, coll)
    parts["network"] = net
    for k in range(2):
        box(name + f"_nic{k}", (0.12, 0.07, 0.0018), (0, -0.04, -H / 2 + 0.03 + k * 0.03), m["pcb"], bevel=0.0004, coll=coll, parent=net)
        for p in range(4):
            box(name + f"_qsfp{k}_{p}", (0.016, 0.06, 0.01), (-0.042 + p * 0.028, 0.03, -H / 2 + 0.036 + k * 0.03), m["steel"], bevel=0.0012, coll=coll, parent=net)
            box(name + f"_qsfp_tab{k}_{p}", (0.012, 0.016, 0.004), (-0.042 + p * 0.028, 0.068, -H / 2 + 0.036 + k * 0.03), m["paint_signal"] if p == 0 else m["plastic"], bevel=0.001, coll=coll, parent=net)
    return parts


def rack(name, loc=(0, 0, 0), coll=None, parent=None, mats=None, fill=None, door=False, height_u=42, srv_coll=None):
    """42U cabinet with graphite frame. `fill` is a list of (u_start, units, collection) server instances."""
    m = mats or M()
    U = 0.04445
    W, Dp = 0.6, 1.2
    H = height_u * U + 0.12
    root = empty(name, loc, parent, coll)
    # frame posts
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(name + f"_post{sx}{sy}", (0.03, 0.03, H), (sx * (W / 2 - 0.015), sy * (Dp / 2 - 0.015), H / 2), m["graphite"], bevel=0.003, coll=coll, parent=root)
    for sz in (0.0, H):
        for sy in (-1, 1):
            box(name + f"_rail{sz}{sy}", (W, 0.03, 0.03), (0, sy * (Dp / 2 - 0.015), sz + (0.015 if sz == 0 else -0.015)), m["graphite"], bevel=0.003, coll=coll, parent=root)
        for sx in (-1, 1):
            box(name + f"_rails{sz}{sx}", (0.03, Dp, 0.03), (sx * (W / 2 - 0.015), 0, sz + (0.015 if sz == 0 else -0.015)), m["graphite"], bevel=0.003, coll=coll, parent=root)
    # side panels + roof
    for sx in (-1, 1):
        box(name + f"_panel{sx}", (0.004, Dp - 0.06, H - 0.06), (sx * (W / 2 - 0.004), 0, H / 2), m["black"], bevel=0.002, coll=coll, parent=root)
    box(name + "_roof", (W - 0.02, Dp - 0.02, 0.006), (0, 0, H - 0.003), m["black"], bevel=0.002, coll=coll, parent=root)
    box(name + "_plinth", (W - 0.02, Dp - 0.04, 0.06), (0, 0, 0.03), m["black"], bevel=0.003, coll=coll, parent=root)
    # vertical mounting rails (titanium accent)
    for sx in (-1, 1):
        box(name + f"_mount{sx}", (0.018, 0.006, H - 0.14), (sx * (W / 2 - 0.06), -Dp / 2 + 0.09, H / 2), m["ti"], bevel=0.001, coll=coll, parent=root)
    # top signal strip
    box(name + "_strip", (W - 0.1, 0.004, 0.012), (0, -Dp / 2 + 0.002, H - 0.04), m["emit_soft"], bevel=0.001, coll=coll, parent=root)
    if door:
        box(name + "_door", (W - 0.02, 0.012, H - 0.08), (0, -Dp / 2 - 0.004, H / 2), m["perf_dark"], bevel=0.003, coll=coll, parent=root)
    items = []
    if fill:
        for (u0, units, src) in fill:
            z = 0.07 + u0 * U + units * U / 2
            items.append(instance(name + f"_srv{u0}", src, (0, -Dp / 2 + 0.5, z), coll=coll, parent=root))
    return root, items


def server_proxy_collection(name="srv_proxy", units=2, mats=None, lit=True):
    """Lightweight server for racks: shell + perforated front + light bar (instanced many times)."""
    m = mats or M()
    U = 0.04445
    H = units * U - 0.002
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    box(name + "_shell", (0.44, 0.78, H), (0, 0, 0), m["graphite"], bevel=0.0015, coll=c)
    box(name + "_front", (0.432, 0.006, H - 0.004), (0, -0.393, 0), m["perf"], bevel=0.0012, coll=c)
    box(name + "_ears", (0.48, 0.004, H), (0, -0.392, 0), m["ti"], bevel=0.001, coll=c)
    if lit:
        box(name + "_bar", (0.07, 0.004, 0.003), (-0.15, -0.398, H / 2 - 0.008), m["emit"], coll=c)
    hide_collection_from_render(c)
    return c


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def ease_io(t, p=3):
    t = max(0.0, min(1.0, t))
    return 4 * t ** 3 if t < 0.5 and p == 3 else (1 - (-2 * t + 2) ** 3 / 2 if p == 3 else t)


def seg(t, a, b):
    """0→1 over [a,b] with smoothstep."""
    if b <= a:
        return 1.0 if t >= b else 0.0
    return ease((t - a) / (b - a))


def lerp(a, b, t):
    return a + (b - a) * t


def vlerp(a, b, t):
    return Vector(a).lerp(Vector(b), t)


def render_sequence(n, apply, prefix="", start=0, step=1, stills=None):
    """apply(t) mutates the scene; renders n frames t∈[0,1] to OUT/prefix####.png."""
    sc = bpy.context.scene
    for i in range(start, n, step):
        t = i / (n - 1) if n > 1 else 0
        apply(t)
        bpy.context.view_layer.update()
        p = os.path.join(OUT, f"{prefix}{i:04d}.png")
        if os.path.exists(p) and "--resume" in ARGS:
            continue
        sc.render.filepath = p
        bpy.ops.render.render(write_still=True)
        print(f"[kit] frame {i + 1}/{n}", flush=True)


def frame_arg():
    for a in ARGS:
        if a.startswith("--t="):
            return float(a.split("=", 1)[1])
    return None


def run(n, apply, prefix="f", annotate=None):
    """Render a sequence, or one preview frame with --t=0.4. annotate(t) → dict saved per frame."""
    t1 = frame_arg()
    if t1 is not None:
        apply(t1)
        bpy.context.view_layer.update()
        render_still(os.path.join(OUT, f"{prefix}_preview_{t1:.2f}.png"))
        return
    notes = []
    sc = bpy.context.scene
    for i in range(n):
        t = i / (n - 1) if n > 1 else 0
        apply(t)
        bpy.context.view_layer.update()
        if annotate:
            notes.append(annotate(t))
        p = os.path.join(OUT, f"{prefix}{i:04d}.png")
        if os.path.exists(p) and "--resume" in ARGS:
            continue
        sc.render.filepath = p
        bpy.ops.render.render(write_still=True)
        print(f"[kit] {prefix} frame {i + 1}/{n}", flush=True)
    if annotate:
        save_json(f"{prefix}_notes.json", notes)


def norm(co, cam=None):
    """World point → normalised [x, y] in the final frame (0..1, y down)."""
    sc = bpy.context.scene
    v = world_to_camera_view(sc, cam or sc.camera, Vector(co))
    return [round(v.x, 4), round(1 - v.y, 4)]


def wpos(ob):
    bpy.context.view_layer.update()
    return ob.matrix_world.translation.copy()


def set_emit(mat, strength):
    b = mat.node_tree.nodes.get("Principled BSDF")
    b.inputs["Emission Strength"].default_value = strength


def orbit(target, az, el, dist):
    t = Vector(target)
    a, e = math.radians(az), math.radians(el)
    return t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist


def place_cam(cam, target, az, el, dist, lens=None):
    cam.location = orbit(target, az, el, dist)
    look_at(cam, target)
    if lens:
        cam.data.lens = lens
