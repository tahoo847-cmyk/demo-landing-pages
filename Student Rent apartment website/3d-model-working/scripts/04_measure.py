"""Measure facade plane, balcony drums, window recesses (read-only analysis)."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from common import *

d = np.load(os.path.join(WORK, "analysis", "faces.npz"))
cen, nor, area = d["cen"], d["nor"], d["area"]
front = nor[:, 1] < -0.9
# facade plane: area-weighted mode of Y among front-facing faces
hist, edges = np.histogram(cen[front, 1], bins=400, range=(-9.7, -3), weights=area[front])
i = hist.argmax(); Yf = (edges[i] + edges[i + 1]) / 2
print("facade plane Y ~", round(Yf, 3), "area there", round(hist[i], 1))
print("top front Y bins (Y, area):", [(round((edges[k]+edges[k+1])/2, 3), round(hist[k], 1)) for k in np.argsort(hist)[::-1][:12]])

# balcony drums: in front of facade by >0.3 m
bal = cen[:, 1] < Yf - 0.3
print("balcony-zone faces", bal.sum(), "x range", cen[bal, 0].min().round(2), cen[bal, 0].max().round(2), "z", cen[bal, 2].min().round(2), cen[bal, 2].max().round(2), "Ymin", cen[bal,1].min().round(2))
zs = np.sort(cen[bal, 2]); gaps = np.where(np.diff(zs) > 0.4)[0]
bands = np.split(zs, gaps + 1)
print("balcony z-bands:", [(round(b.min(), 2), round(b.max(), 2), len(b)) for b in bands])

# recess back faces: front-facing, behind facade by >0.05
rec = front & (cen[:, 1] > Yf + 0.05) & (cen[:, 1] < Yf + 1.5)
print("recess back faces", rec.sum(), "Y values:", np.percentile(cen[rec, 1], [5, 50, 95]).round(3))
# 2D grid clustering in x/z at 5 cm
pts = cen[rec][:, [0, 2]]; ys = cen[rec, 1]
cell = 0.08
keys = {}
for k, (x, z) in enumerate(pts):
    keys.setdefault((int(np.floor(x / cell)), int(np.floor(z / cell))), []).append(k)
seen = set(); clusters = []
for key in keys:
    if key in seen: continue
    stack = [key]; seen.add(key); members = []
    while stack:
        c = stack.pop(); members += keys[c]
        for dx in (-1, 0, 1):
            for dz in (-1, 0, 1):
                nb = (c[0] + dx, c[1] + dz)
                if nb in keys and nb not in seen: seen.add(nb); stack.append(nb)
    m = np.array(members)
    a = area[rec][m].sum()
    if a < 0.15: continue
    x0, z0 = pts[m].min(0); x1, z1 = pts[m].max(0)
    clusters.append(dict(x0=float(x0), x1=float(x1), z0=float(z0), z1=float(z1), y=float(np.median(ys[m])), ymax=float(ys[m].max()), area=float(a), n=len(m)))
clusters.sort(key=lambda c: (-c["z0"], c["x0"]))
for c in clusters:
    print(f"recess x[{c['x0']:6.2f},{c['x1']:6.2f}] z[{c['z0']:6.2f},{c['z1']:6.2f}] w={c['x1']-c['x0']:.2f} h={c['z1']-c['z0']:.2f} depth={c['y']-Yf:.3f} area={c['area']:.2f} n={c['n']}")
json.dump(dict(Yf=float(Yf), recesses=clusters), open(os.path.join(WORK, "analysis", "measure.json"), "w"), indent=1)
print("roof: up-facing z>24:", area[(nor[:, 2] > 0.9) & (cen[:, 2] > 20)].sum().round(1), "m2; max z", cen[:, 2].max().round(2))
print("up-facing z-levels (area>2):", [(round(z,2), round(a,1)) for z, a in zip(*np.unique(np.round(cen[nor[:,2]>0.9,2],1), return_counts=True)) if a > 40][:30])
