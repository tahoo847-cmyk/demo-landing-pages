"""About — Vision sculpture: modular metallic blocks expanding outward on an architectural lattice (paper panel).
40 frames: a compact 2×2×2 core grows into a 56-module structure in two shells while the piece turns."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
setup_render(900, 900, samples=96)
world(0.85, rot=0.3)
m = M()
ZC = 0.56
P = 0.15   # lattice pitch
C = 0.128  # module size
root = empty("sculpt", (0, 0, ZC))

coords = [(x, y, z) for x in (-1.5, -0.5, 0.5, 1.5) for y in (-1.5, -0.5, 0.5, 1.5) for z in (-1.5, -0.5, 0.5, 1.5)]
mods = []
mats = [m["alu"], m["ti"], m["alu"], m["graphite"], m["alu_dark"]]
for i, c in enumerate(coords):
    shell = sum(abs(v) for v in c)
    if shell > 3.6 or (shell > 3 and (i * 5) % 3 == 0):
        continue
    v = Vector(c)
    start = Vector([math.copysign(min(abs(a), 0.5), a) for a in c])  # nearest core position
    e = empty(f"mod{i}", start * P, root)
    k = (i * 7) % 5
    box(f"body{i}", (C, C, C), (0, 0, 0), mats[k], bevel=0.009, segments=3, parent=e)
    # a recessed face panel on the outward faces gives each block a machined, equipment-like read
    for ax in range(3):
        if (i * 3) % 4 == 0 and abs(c[ax]) == max(abs(a) for a in c):
            sz = [C * 0.72] * 3
            sz[ax] = 0.004
            loc = [0, 0, 0]
            loc[ax] = math.copysign(C / 2 + 0.0015, c[ax])
            box(f"face{i}{ax}", tuple(sz), tuple(loc), m["perf"] if k in (0, 2) else m["perf_dark"], bevel=0.001, parent=e)
    if shell in (2.5,) and i % 6 == 0:
        sz = [C * 0.5, C * 0.5, C * 0.5]
        box(f"sig{i}", (C * 0.6, 0.004, 0.004), (0, -C / 2 - 0.002, C * 0.36), m["emit"], parent=e)
    end = v * P * (1.0 if shell == 1.5 else 1.24)
    rod = None
    if shell > 1.5:
        d = (end - start * P)
        rod = cyl(f"arm{i}", 0.006, 1.0, (0, 0, 0), mat=m["chrome"], verts=16, parent=root)
        rod.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    mods.append((e, start * P, end, shell, rod))

shadow_catcher(z=0)
T = Vector((0, 0, ZC))
studio_lights(T, scale=1.2, key=300)
cam = camera((0, -3, 1), T, lens=60)
WIN = {1.5: (0.0, 0.0), 2.5: (0.08, 0.55), 3.5: (0.4, 0.92)}


def apply(t):
    for e, a, b, shell, rod in mods:
        lo, hi = WIN[shell]
        k = seg(t, lo, hi) if hi > lo else 1.0
        # core blocks open their seams slightly as the structure grows
        if shell == 1.5:
            e.location = a * (1 + 0.04 * seg(t, 0.0, 0.5))
            s = 1.0
        else:
            e.location = a.lerp(b, k)
            s = max(0.001, seg(t, lo, lo + (hi - lo) * 0.35))
        e.scale = (s, s, s)
        if rod:
            L = (e.location - a).length
            rod.location = (a + e.location) / 2
            rod.scale = (1, 1, max(0.001, L))
    root.rotation_euler = (0, 0, math.radians(-10 + 55 * t))
    place_cam(cam, T + Vector((0, 0, 0.04)), -30, 18 + 6 * t, lerp(2.25, 3.0, seg(t, 0.0, 0.95)))


run(40, apply, "vision_")
