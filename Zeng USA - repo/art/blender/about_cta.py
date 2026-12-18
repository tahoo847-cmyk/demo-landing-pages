"""About — closing CTA: a precision-engineered orbital instrument (paper background, wide 1000:380).
48 frames: rings slide in along the shaft and tilt into place (0–0.55), then turn on their own axes."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
setup_render(2000, 760, samples=80)
world(0.9, rot=0.9)
m = M()
root = empty("instrument", (0, 0, 0))

# Core
core = empty("core", (0, 0, 0), root)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.15, segments=96, ring_count=48)
sph = bpy.context.active_object
for c in sph.users_collection:
    c.objects.unlink(sph)
bpy.context.scene.collection.objects.link(sph)
for p in sph.data.polygons:
    p.use_smooth = True
sph.data.materials.append(m["chrome"])
sph.parent = core
ring_box("core_groove", 0.152, 0.13, 0.018, (0, 0, 0), (0, 0, 0), m["graphite"], parent=core)
ring_box("core_signal", 0.1525, 0.149, 0.005, (0, 0, 0), (0, 0, 0), m["emit"], parent=core)
for s in (-1, 1):
    cyl(f"core_cap{s}", 0.045, 0.03, (s * 0.15, 0, 0), (0, math.pi / 2, 0), m["ti"], verts=48, bevel=0.004, parent=core)

# Shaft + end bearings (align with the page's side construction circles)
shaft = cyl("shaft", 0.012, 1.0, (0, 0, 0), (0, math.pi / 2, 0), m["steel"], verts=32, parent=root)
ends = []
for s in (-1, 1):
    e = empty(f"end{s}", (s * 1.62, 0, 0), root)
    cyl(f"end_hub{s}", 0.07, 0.06, (0, 0, 0), (0, math.pi / 2, 0), m["graphite"], verts=64, bevel=0.006, parent=e)
    ring_box(f"end_ring{s}", 0.1, 0.085, 0.03, (0, 0, 0), (0, math.pi / 2, 0), m["alu"], parent=e)
    cyl(f"end_cap{s}", 0.03, 0.07, (0, 0, 0), (0, math.pi / 2, 0), m["chrome"], verts=32, parent=e)
    box(f"end_sig{s}", (0.004, 0.05, 0.004), (s * 0.034, 0, 0.074), m["emit"], parent=e)
    ends.append(e)

# Rings: (radius, width, depth, material, final tilt (x, y), spin)
RINGS = [
    (0.34, 0.03, 0.034, m["ti"], (-24, -10), 140),
    (0.58, 0.024, 0.03, m["alu"], (-17, 13), -110),
    (0.88, 0.02, 0.026, m["graphite"], (-12, -5), 80),
    (1.22, 0.014, 0.02, m["chrome"], (-19, 9), -55),
]
rings = []
for i, (R, w, dpt, mat, tilt, spin) in enumerate(RINGS):
    g = empty(f"ringg{i}", (0, 0, 0), root)
    r = empty(f"ring{i}", (0, 0, 0), g)
    ring_box(f"ring_body{i}", R, R - w, dpt, (0, 0, 0), (0, 0, 0), mat, verts=192, parent=r)
    # machined detail: graduations on the graphite ring, bearing blocks on others
    if i == 2:
        for k in range(72):
            a = k / 72 * math.tau
            L = 0.03 if k % 9 == 0 else 0.016
            box(f"tick{k}", (L, 0.0025, 0.004), (math.cos(a) * (R + L / 2 + 0.004), math.sin(a) * (R + L / 2 + 0.004), 0), m["steel"], parent=r,
                rot=(0, 0, a))
    for k, a in enumerate((0, math.pi)):
        box(f"brg{i}{k}", (0.03, 0.03, dpt + 0.014), (math.cos(a) * (R - w / 2), math.sin(a) * (R - w / 2), 0), m["graphite"] if i != 2 else m["alu"], bevel=0.004, parent=r)
    node = empty(f"node{i}", (0, 0, 0), r)
    box(f"nodebox{i}", (0.034, 0.034, 0.034), (R + 0.024, 0, 0), m["paint_signal"] if i in (0, 2) else m["black"], bevel=0.005, parent=node)
    rings.append((g, r, node, tilt, spin, i))

T = Vector((0, 0, 0))
area_light("key", (-1.6, -2.6, 2.0), T, size=2.4, size_y=1.4, energy=520)
area_light("fill", (2.6, -2.0, 0.6), T, size=3.0, energy=200)
area_light("rim", (0.4, 2.6, 1.6), T, size=2.0, size_y=0.4, energy=600)
area_light("top", (0, 0, 3.0), T, size=3.0, energy=180)
cam = camera((0, -5.2, 0.55), T, lens=56)


def apply(t):
    a = seg(t, 0.0, 0.55)
    shaft.scale = (1, 1, max(0.001, 3.24 * seg(t, 0.0, 0.35)))
    for k, e in enumerate(ends):
        s = 1 if e.location.x > 0 else -1
        e.location.x = s * lerp(2.3, 1.62, seg(t, 0.05, 0.4))
        sc = max(0.001, seg(t, 0.05, 0.3))
        e.scale = (sc, sc, sc)
    for g, r, node, tilt, spin, i in rings:
        k = seg(t, 0.06 * i, 0.32 + 0.07 * i)
        side = -1 if i % 2 else 1
        g.location = Vector((side * (1.0 + 0.25 * i) * (1 - k), 0, 0))
        g.rotation_euler = (math.radians(lerp(0, tilt[0], k)), math.radians(lerp(90 * side, tilt[1], k)), 0)
        sc = lerp(0.5, 1.0, k)
        g.scale = (sc, sc, sc)
        r.rotation_euler.z = math.radians(spin * seg(t, 0.4, 1.0))
        node.rotation_euler.z = math.radians(70 * (i + 1) * seg(t, 0.3, 1.0) * (1 if i % 2 else -1))
    core.rotation_euler.x = math.radians(90 * seg(t, 0.2, 1.0))
    s = lerp(0.6, 1.0, seg(t, 0.0, 0.3))
    core.scale = (s, s, s)
    place_cam(cam, T, lerp(-8, 6, t), lerp(10, 5, t), 5.25)


run(48, apply, "cta_")
