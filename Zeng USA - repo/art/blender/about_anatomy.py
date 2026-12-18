"""About — Infrastructure anatomy: exploded GPU server, scroll-scrubbed (64 frames).
Timeline units match the page's GSAP timeline (0 → 7):
 0.0–0.5 assembled · 0.5–1.5 chassis opens, compute rises · 1.8 power · 3.0 cooling · 4.2 network · 5.4–6.4 reassembles.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

reset()
setup_render(1100, 1170, samples=72)
world(0.35, rot=2.2)
m = M()
import hw
acc = {k: mat_emit(f"acc_{k}", strength=0) for k in ("compute", "power", "cooling", "network")}
srv = hw.server("srv", (0, 0, 0), m=m)
TARGET = Vector((0, 0.02, 0.03))

# Lights tuned for an ink background: strong rims, soft key.
area_light("key", (-1.6, -1.5, 1.7), TARGET, size=1.6, size_y=1.0, energy=170)
area_light("rimL", (-1.3, 1.5, 0.9), TARGET, size=1.2, size_y=0.25, energy=380, color=(0.86, 0.9, 1.0))
area_light("rimR", (1.6, 0.8, 0.8), TARGET, size=1.0, size_y=0.25, energy=330)
area_light("top", (0.3, 0.2, 2.0), TARGET, size=1.6, energy=70)
area_light("front", (0.4, -2.0, 0.3), TARGET, size=1.4, size_y=0.5, energy=90)
glow = area_light("signal_glow", (0, 0.0, -0.4), TARGET, size=0.7, energy=0, color=SIGNAL)
cam = camera((0, -2, 1), TARGET, lens=50)

# Stage accents: thin emissive details that light up while their system is in focus.
for ob in list(srv["compute"].children):
    if "_acc" in ob.name and ob.type == "EMPTY":
        box(ob.name + "_edge", (0.07, 0.0016, 0.0007), (0, -0.049, 0.0013), acc["compute"], parent=ob)
for k, x in enumerate((-0.208, -0.192)):
    box(f"bus_glow{k}", (0.004, 0.5, 0.0012), (x, 0.08, -0.0889 + 0.0152), acc["power"], parent=srv["power"])
for k in range(2):
    box(f"man_glow{k}", (0.36, 0.0025, 0.0016), (0, 0.255 + k * 0.018 - 0.0075, 0.058), acc["cooling"], parent=srv["cooling"])
for k in range(2):
    for p in range(4):
        x = -0.054 + p * 0.036
        z = -0.0889 + 0.03 + k * 0.034 + 0.007
        tube(f"fiber{k}{p}", [(x, 0.098, z), (x, 0.16 + 0.015 * p, z), (x + 0.04, 0.24 + 0.02 * p, z - 0.03 - 0.025 * k)], 0.0017,
             acc["network"], parent=srv["network"], smooth_corners=0.04)

KEYS = ("lid", "bezel", "fans", "cpu", "compute", "cooling", "power", "network")
base = {k: srv[k].location.copy() for k in KEYS}
sides = [o for o in srv["chassis"].children if "_side" in o.name or "_ear" in o.name or "_handle" in o.name]
side0 = {o.name: o.location.copy() for o in sides}

EXPLODE = {
    "lid": Vector((0, 0.02, 0.42)),
    "cooling": Vector((0, 0.0, 0.2)),
    "compute": Vector((0, 0.0, 0.07)),
    "cpu": Vector((0, -0.04, 0.02)),
    "fans": Vector((0, -0.11, 0.02)),
    "bezel": Vector((0, -0.2, 0.0)),
    "power": Vector((-0.04, 0.2, 0.0)),
    "network": Vector((0.06, 0.24, 0.03)),
}


def pulse(T, a, b, w=0.35):
    return seg(T, a, a + w) * (1 - seg(T, b - w, b))


def apply(t):
    T = t * 7.0
    ex = seg(T, 0.5, 1.5) * (1 - seg(T, 5.4, 6.4))
    for k, off in EXPLODE.items():
        extra = Vector((0, 0, 0))
        # The stage in focus steps a little further out.
        if k == "compute":
            extra = Vector((0, 0, 0.04)) * pulse(T, 1.4, 2.6)
        if k == "power":
            extra = Vector((-0.06, 0.06, 0)) * pulse(T, 1.8, 3.6)
        if k == "cooling":
            extra = Vector((0, 0, 0.07)) * pulse(T, 3.0, 4.8)
        if k == "network":
            extra = Vector((0.06, 0.05, 0.02)) * pulse(T, 4.2, 6.0)
        srv[k].location = base[k] + off * ex + extra
    for o in sides:
        s = 1 if side0[o.name].x > 0 else -1
        o.location = side0[o.name] + Vector((s * 0.09 * ex, 0, 0))
    set_emit(acc["compute"], 9 * pulse(T, 1.4, 2.6))
    set_emit(acc["power"], 7 * pulse(T, 1.8, 3.6))
    set_emit(acc["cooling"], 8 * pulse(T, 3.0, 4.8))
    set_emit(acc["network"], 10 * pulse(T, 4.2, 6.0))
    glow.data.energy = 14 * max(pulse(T, 1.4, 2.6), pulse(T, 1.8, 3.6), pulse(T, 3.0, 4.8), pulse(T, 4.2, 6.0))
    # Controlled camera: settles from a front three-quarter view to a higher inspection angle and back.
    az = lerp(-34, -46, ex) + 8 * seg(T, 3.0, 5.0) * (1 - seg(T, 5.4, 6.6))
    el = lerp(22, 33, ex)
    dist = lerp(1.5, 2.1, ex)
    place_cam(cam, TARGET + Vector((0.03, -0.05, 0.12)) * ex, az, el, dist)


def notes(t):
    pts = {
        "chassis": wpos(srv["lid"]) + Vector((0.16, -0.25, 0)),
        "compute": wpos(srv["compute"]) + Vector((0.2, -0.1, 0.0)),
        "power": wpos(srv["power"]) + Vector((-0.165, 0.3, -0.06)),
        "cooling": wpos(srv["cooling"]) + Vector((0.19, 0.26, 0.05)),
        "network": wpos(srv["network"]) + Vector((0.07, 0.02, -0.04)),
    }
    return {k: norm(v) for k, v in pts.items()}


run(64, apply, "anatomy_", annotate=notes)
