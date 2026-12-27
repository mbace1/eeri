# EERI: the houses of Worlds 1, 2 and 4: a wall and a roof each, and one sheet of what goes on
# them. Same argument as build-farm-cast.py. Prints the table js/farm-cast.js holds.
import sys
from PIL import Image
SRC, OUT = sys.argv[1].rstrip('/') + '/kits/', 'assets/2d/'
for a, o in (('cardhouse', 'house'), ('station', 'station'), ('depot', 'depot')):
    for q in ('wall', 'roof'): Image.open(f'{SRC}{a}-{q}.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(f'{OUT}{o}{q}_v1.webp', quality=88, method=6)
P = [('house', 'cardhouse', .62, dict(Door=(68, 96, 312, 468), Window=(800, 104, 1096, 480), Gable=(1156, 148, 1508, 424), Chimney=(836, 600, 1064, 932), Balcony=(1168, 628, 1496, 932), Trim=(396, 708, 728, 808))),
     ('station', 'station', .62, dict(Door=(64, 64, 320, 456), Window=(1204, 76, 1480, 432), Port=(808, 108, 1108, 416), Pipes=(72, 544, 312, 964), Chimney=(440, 560, 708, 936), Dial=(816, 616, 1096, 900), Trim=(1204, 724, 1480, 784))),
     ('depot', 'depot', .62, dict(Shutter=(28, 144, 356, 448), Half=(416, 144, 744, 448), Window=(800, 144, 1136, 448), Port=(1216, 172, 1464, 420), Fan=(1176, 580, 1508, 916), Lamp=(808, 604, 1124, 864), Trim=(380, 696, 756, 820)))]
ims = []
for n, f, k, d in P:
    s = Image.open(f'{SRC}{f}-pieces.png').convert('RGBA')
    for w, b in d.items(): im = s.crop(b); ims.append((n + w, im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)))
ims.sort(key=lambda q: -q[1].height); out = Image.new('RGBA', (1024, 1024)); x = y = 8; row = 0; at = []
for n, im in ims:
    if x + im.width + 8 > 1024: x, y, row = 8, y + row + 8, 0
    out.paste(im, (x, y)); at.append(f'{n}: [{x}, {y}, {im.width}, {im.height}]'); x += im.width + 8; row = max(row, im.height)
assert y + row < 1024, y + row
out.save(OUT + 'houses_v1.webp', quality=88, method=6); print(', '.join(at))
