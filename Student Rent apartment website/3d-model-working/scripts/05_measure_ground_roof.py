import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, colorsys
from common import *
d = np.load(os.path.join(WORK, "analysis", "faces.npz"))
cen, nor, area, col = d["cen"], d["nor"], d["area"], d["col"]
Yf = json.load(open(os.path.join(WORK, "analysis", "measure.json")))["Yf"]
V = col.max(1)
g = (cen[:, 2] < 3.6)
for nm, xr in [("left", (-6.6, -2.7)), ("centre", (-2.7, 2.7)), ("right", (2.7, 6.6))]:
    m = g & (cen[:, 0] > xr[0]) & (cen[:, 0] < xr[1])
    fr = m & (nor[:, 1] < -0.9)
    ys = np.round(cen[fr, 1], 2); u, c = np.unique(ys, return_counts=True)
    top = sorted(zip(u, c), key=lambda t: -t[1])[:6]
    print(nm, "front-facing Y levels (Y,count):", top)
    for yv, _ in top[:3]:
        mm = fr & (np.abs(cen[:, 1] - yv) < 0.03)
        print(f"   Y={yv}: x[{cen[mm,0].min():.2f},{cen[mm,0].max():.2f}] z[{cen[mm,2].min():.2f},{cen[mm,2].max():.2f}] meanV {V[mm].mean():.2f}")
# side walls of openings: x-facing faces at ground floor between Yf and Yf+3.5
sw = g & (np.abs(nor[:, 0]) > 0.9) & (cen[:, 1] > Yf + 0.05) & (cen[:, 1] < Yf + 3.6)
print("ground x-facing reveal faces x values:", np.unique(np.round(cen[sw, 0], 1), return_counts=True))
top = cen[:, 2] > 23.0
fr = top & (nor[:, 1] < -0.9)
u, c = np.unique(np.round(cen[fr, 1], 2), return_counts=True)
print("roof-level front Y levels:", sorted(zip(u, c), key=lambda t: -t[1])[:6])
pr = fr & (cen[:, 2] > 24.0)
print("plant room front: Y", np.percentile(cen[pr, 1], [5, 50, 95]).round(2), "x", cen[pr, 0].min().round(2), cen[pr, 0].max().round(2), "z", cen[pr, 2].min().round(2), cen[pr, 2].max().round(2))
dark = pr & (V < 0.55)
print("plant-room dark faces:", dark.sum())
xs = np.sort(cen[dark, 0])
if len(xs):
    gaps = np.where(np.diff(xs) > 0.25)[0]
    for b in np.split(np.arange(len(xs)), gaps + 1):
        sel = dark & (cen[:, 0] >= xs[b[0]] - 1e-6) & (cen[:, 0] <= xs[b[-1]] + 1e-6)
        print(f"   window x[{xs[b[0]]:.2f},{xs[b[-1]]:.2f}] z[{cen[sel,2].min():.2f},{cen[sel,2].max():.2f}] Y {np.median(cen[sel,1]):.2f}")
# parapet top & roof
up = nor[:, 2] > 0.9
for zl in (23.0, 23.5, 24.0, 25.0):
    m = up & (cen[:, 2] > zl)
    print(f"up faces z>{zl}: area {area[m].sum():.1f}, z-range {cen[m,2].min():.2f}-{cen[m,2].max():.2f}")
