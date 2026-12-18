"""About — Mission sculpture: a stable, interlocking machined structure on a stepped plinth (ink panel).
40 frames: a quarter turntable rotation with a gentle rise in camera elevation (4-fold symmetric, so it loops)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
setup_render(900, 900, samples=80)
world(0.3, rot=0.6)
m = M()
root = empty("sculpt")
S = 0.46  # frame edge
B = 0.052  # beam section
Z0 = 0.15 + 0.03 + 0.025  # plinth height

# Stepped plinth
for i, (w, h) in enumerate([(0.98, 0.06), (0.8, 0.05), (0.64, 0.04)]):
    z = sum(x[1] for x in [(0.98, 0.06), (0.8, 0.05), (0.64, 0.04)][:i]) + h / 2
    box(f"plinth{i}", (w, w, h), (0, 0, z), m["alu_dark"] if i != 1 else m["graphite"], bevel=0.006, parent=root)
box("plinth_inlay", (0.66, 0.006, 0.004), (0, -0.322, 0.15 - 0.012), m["emit"], parent=root)
zc = Z0 + S / 2 + 0.01
# Frame: 12 beams + 8 machined nodes
h = S / 2
for ax in range(3):
    for a in (-1, 1):
        for b in (-1, 1):
            loc = [0, 0, 0]
            size = [B, B, B]
            size[ax] = S - 0.02
            o = [i for i in range(3) if i != ax]
            loc[o[0]] = a * h
            loc[o[1]] = b * h
            loc[2] += zc
            box(f"beam{ax}{a}{b}", tuple(size), tuple(loc), m["ti"], bevel=0.006, segments=3, parent=root)
for x in (-1, 1):
    for y in (-1, 1):
        for z in (-1, 1):
            box(f"node{x}{y}{z}", (0.088, 0.088, 0.088), (x * h, y * h, zc + z * h), m["graphite"], bevel=0.012, segments=4, parent=root)
            cyl(f"bolt{x}{y}{z}", 0.012, 0.094, (x * h, y * h, zc + z * h), (0, math.pi / 2, 0), m["chrome"], verts=24, parent=root)
# Cross bracing on the four sides
for k, (ax, sgn) in enumerate([(0, -1), (0, 1), (1, -1), (1, 1)]):
    for d in (-1, 1):
        p0 = Vector((0, 0, zc - h + 0.04))
        p1 = Vector((0, 0, zc + h - 0.04))
        if ax == 0:
            p0.x, p1.x = sgn * h, sgn * h
            p0.y, p1.y = -d * (h - 0.04), d * (h - 0.04)
        else:
            p0.y, p1.y = sgn * h, sgn * h
            p0.x, p1.x = -d * (h - 0.04), d * (h - 0.04)
        tube(f"brace{k}{d}", [p0, p1], 0.0075, m["steel"], parent=root)
# Suspended core with a signal seam
box("core", (0.2, 0.2, 0.2), (0, 0, zc), m["black"], bevel=0.018, segments=4, parent=root)
box("core_seam", (0.206, 0.206, 0.006), (0, 0, zc + 0.02), m["emit"], bevel=0.002, parent=root)
for x in (-1, 1):
    for y in (-1, 1):
        for z in (-1, 1):
            tube(f"tie{x}{y}{z}", [(x * 0.09, y * 0.09, zc + z * 0.09), (x * (h - 0.04), y * (h - 0.04), zc + z * (h - 0.04))], 0.004, m["chrome"], parent=root)

T = Vector((0, 0, 0.36))
area_light("key", (-1.8, -1.6, 2.2), T, size=1.8, size_y=1.2, energy=240)
area_light("rimL", (-1.7, 1.6, 1.2), T, size=1.4, size_y=0.3, energy=520, color=(0.85, 0.9, 1.0))
area_light("rimR", (1.9, 0.9, 1.0), T, size=1.2, size_y=0.3, energy=420)
area_light("top", (0, 0, 2.6), T, size=2.0, energy=110)
area_light("warm", (0.0, -1.5, -0.2), T, size=0.8, energy=12, color=SIGNAL)
cam = camera((0, -3, 1), T, lens=58)


def apply(t):
    root.rotation_euler.z = math.radians(90 * t)
    place_cam(cam, T, -32, 20 + 6 * math.sin(math.pi * t), 3.05)


run(40, apply, "mission_")
