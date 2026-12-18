"""Analyse colour/normal/position statistics per face to design material zoning."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, colorsys
from common import *

reset_scene()
ob = import_building()
img, px, w, h = load_pixels(os.path.join(SRC, "texture_diffuse.png"))
cen, nor, area, col = face_samples(ob, px, w, h)
print("BBOX", cen.min(0).round(2), cen.max(0).round(2))
hsv = np.array([colorsys.rgb_to_hsv(*c) for c in col])
H, S, V = hsv[:, 0] * 360, hsv[:, 1], hsv[:, 2]

def rep(name, m):
    print(f"{name:28s} faces {m.sum():6d} area {area[m].sum():8.1f} m2")

# coarse histogram of hue/sat/val weighted by area
print("HUE histogram (area, S>0.12):")
for h0 in range(0, 360, 15):
    m = (H >= h0) & (H < h0 + 15) & (S > 0.12)
    if area[m].sum() > 1: print(f"  {h0:3d}-{h0+15:3d}: {area[m].sum():8.1f}  meanS {S[m].mean():.2f} meanV {V[m].mean():.2f}")
m = S <= 0.12
print(f"low-sat area {area[m].sum():.1f}; V hist:", np.histogram(V[m], bins=10, range=(0, 1), weights=area[m])[0].round(1))

# facing
up = nor[:, 2] > 0.8; down = nor[:, 2] < -0.8
front = nor[:, 1] < -0.6; back = nor[:, 1] > 0.6; side = np.abs(nor[:, 0]) > 0.6
for nm, m in [("up", up), ("down", down), ("front(-Y)", front), ("back(+Y)", back), ("side(+-X)", side)]:
    rep(nm, m)
# front-zone depth distribution (Y of front-facing faces)
print("front-facing Y histogram:", np.histogram(cen[front, 1], bins=12, weights=area[front]))
np.savez(os.path.join(WORK, "analysis", "faces.npz"), cen=cen, nor=nor, area=area, col=col)
print("SAVED")
