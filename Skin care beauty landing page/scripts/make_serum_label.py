"""Unwrap the printed artwork of the real Sacred Frankincense serum (client packshot)
into a cylindrical texture for the 3D bottle body. Ink is extracted from the photo
(no invented artwork) and composited over the measured frosted-aqua body colour."""
import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
CX, R = 803.5, 103.5          # body centre / radius in the packshot (px)
TOP, BOT = 500, 958           # collar base -> body bottom (px)
UP = 6                        # supersample factor
x0, x1, y0, y1 = int(CX - R) - 2, int(CX + R) + 2, TOP, BOT
crop = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * UP, (y1 - y0) * UP), Image.LANCZOS)
g = np.asarray(crop.convert('L')).astype(np.float32)
# local paper (frosted body) brightness: dilate then blur
bg = np.asarray(crop.convert('L').filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(25))).astype(np.float32)
ink = np.clip((bg - g) / np.maximum(bg - 35, 1), 0, 1)
ink = np.clip((ink - 0.18) / 0.5, 0, 1); ink = ink * ink * (3 - 2 * ink)   # crisp edges
TW, TH = 2048, 1436                                     # pi*D : 2.1*D
u = (np.arange(TW) + 0.5) / TW; v = (np.arange(TH) + 0.5) / TH
th = (u - 0.5) * 2 * np.pi
px = (CX - x0 + R * np.sin(th)) * UP                    # orthographic photo -> angle
py = v * (y1 - y0) * UP
PX, PY = np.meshgrid(px, py)
valid = np.broadcast_to((np.abs(th) < np.radians(72))[None, :], PX.shape)
xi = np.clip(PX.round().astype(int), 0, ink.shape[1] - 1); yi = np.clip(PY.round().astype(int), 0, ink.shape[0] - 1)
a = np.where(valid, ink[yi, xi], 0)
# keep top/bottom 4% clean (caps sample there)
a[: int(TH * .04)] = 0; a[-int(TH * .04):] = 0
base = np.array([206, 233, 230], np.float32)            # frosted pale aqua
col = np.array([38, 28, 24], np.float32)                # print ink
rgb = base[None, None] * (1 - a[..., None]) + col[None, None] * a[..., None]
Image.fromarray(rgb.astype(np.uint8)).save(out, quality=90)
print('ok', out, rgb.shape)
