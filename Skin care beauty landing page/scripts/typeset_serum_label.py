"""High-resolution, legible serum label texture (4096 x 2872 = body circumference x height).

Composed from the client's own artwork, not invented: the logo block (emblem, "Natural Beauty", SKINCARE, ®) is the
client's logo file (public/img/logo.png), thresholded to crisp print ink; the text lines are re-set with the same words,
order and centring as the printed bottle (photo version: scripts/serum-label-photo.jpg). The photo unwrap was too
low-resolution for close-ups (wavy lines, "30ml" cut off by the packshot crop). Fonts are Windows system faces close to
the print: Candara (humanist sans) and Cambria (serif, lining figures).
Usage: python scripts/typeset_serum_label.py public/img/logo.png scripts/serum-label.jpg
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

logo_path, out = sys.argv[1], sys.argv[2]
S = 2  # layout below is in the old 2048-wide units
W, H = 2048 * S, 1436 * S
BASE = (206, 233, 230)  # frosted pale aqua (as make_serum_label.py measured it)
INK = (38, 28, 24)
CX = 1036  # centre column of the printed artwork

# texture pixels are ~5% wider than tall on the cylinder (pi*D/W vs 2.1*D/H): draw on a pre-squeezed layer
SQ = (3.14159 / 2048) / (2.1 / 1436)
LW = int(W / SQ)
mask = Image.new('L', (LW, H), 0)

# logo block: ink = opacity x darkness, upscaled then re-sharpened into clean edges
lg = Image.open(logo_path).convert('RGBA')
a = np.asarray(lg, np.float32)
ink = (a[..., 3] / 255) * (1 - (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]) / 255)
ink = Image.fromarray((np.clip(ink, 0, 1) * 255).astype(np.uint8))
lw = int(650 * S / SQ)  # printed logo block width
ink = ink.resize((lw, round(ink.height * lw / ink.width)), Image.LANCZOS)
e = np.asarray(ink, np.float32) / 255
e = np.clip((e - 0.32) / 0.36, 0, 1)
e = e * e * (3 - 2 * e)
ink = Image.fromarray((e * 255).astype(np.uint8))
mask.paste(ink, (int(CX * S / SQ - lw / 2), 318 * S), ink)

d = ImageDraw.Draw(mask)
F = 'C:/Windows/Fonts/'
sans, serif = F + 'Candara.ttf', F + 'cambria.ttc'
lines = [  # (text, font, size, top) in 2048-wide units
    ('since 1994', serif, 42, 626),
    ('Organic', sans, 92, 738),
    ('Sacred', sans, 92, 820),
    ('Frankincense', sans, 66, 912),
    ('Hyaluronic Acid', sans, 66, 970),
    ('Serum', sans, 90, 1030),
    ('Hydrate &', sans, 56, 1140),
    ('Rejuvenate', sans, 56, 1192),
    ('VEGAN', serif, 76, 1260),
    ('30ml', serif, 48, 1334),
]
for text, face, size, y in lines:
    d.text((CX * S / SQ, y * S), text, font=ImageFont.truetype(face, size * S), fill=255, anchor='mt')

m = mask.resize((W, H), Image.LANCZOS)
im = Image.new('RGB', (W, H), BASE)
im.paste(Image.new('RGB', (W, H), INK), (0, 0), m)
im.save(out, quality=90, optimize=True)
print('ok', out, im.size)
