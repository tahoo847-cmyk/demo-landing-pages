"""Clean, legible version of the serum label texture.

The photo-unwrapped label (scripts/serum-label-photo.jpg, from make_serum_label.py) keeps the real logo, wordmark and
"since 1994" line. Below that the photo text was wavy and the "30ml" line was cut off by the packshot crop, so those
lines are re-set here with the same words, order and centring as the printed label (no new copy). Fonts are Windows
system faces close to the print: Candara (humanist sans) and Cambria (serif, for VEGAN / 30ml).
Usage: python scripts/typeset_serum_label.py scripts/serum-label-photo.jpg scripts/serum-label.jpg
"""
import sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
W, H = im.size  # 2048 x 1436: full circumference x body height
BASE = (206, 233, 230)  # frosted pale aqua (same as make_serum_label.py)
INK = (38, 28, 24)
CUT = 712  # everything below "since 1994" is re-set
CX = 1036  # centre column of the printed artwork

ImageDraw.Draw(im).rectangle((0, CUT, W, H), fill=BASE)

# the texture's pixels are ~5% wider than tall on the cylinder (pi*D/2048 vs 2.1*D/1436): set type on a layer
# that is pre-squeezed horizontally so letters keep their true proportions on the bottle
SQ = (3.14159 / 2048) / (2.1 / 1436)
layer = Image.new('L', (int(W / SQ), H), 0)
d = ImageDraw.Draw(layer)
F = 'C:/Windows/Fonts/'
sans, serif = F + 'Candara.ttf', F + 'cambria.ttc'  # Cambria: lining figures, so 30 never reads as '3o'
cx = CX / SQ
lines = [  # (text, font, size px, top y)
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
    f = ImageFont.truetype(face, size)
    d.text((cx, y), text, font=f, fill=255, anchor='mt')
mask = layer.resize((W, H), Image.LANCZOS)
im.paste(Image.new('RGB', (W, H), INK), (0, 0), mask)
im.save(out, quality=92)
print('ok', out)
