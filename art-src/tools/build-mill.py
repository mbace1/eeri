# EERI: the sawmill's walls, roof and pieces. Same argument as build-farm-cast.py.
import sys
from PIL import Image, ImageOps
SRC, OUT = sys.argv[1].rstrip('/') + '/', 'assets/2d/'
# the wall is drawn with a log end down each side, which in a long wall would be a column of
# them every few steps: so the middle of it, and the same again turned round, which has no join
w = Image.open(SRC + 'kits/mill-wall.png').convert('RGB'); W, H = w.size
half = w.crop((round(W * .09), 0, round(W * .91), H)).resize((512, 512), Image.LANCZOS); two = Image.new('RGB', (1024, 512))
two.paste(half, (0, 0)); two.paste(ImageOps.mirror(half), (512, 0)); two.save(OUT + 'millwall_v1.webp', quality=88, method=6)
Image.open(SRC + 'kits/mill-roof.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(OUT + 'millroof_v1.webp', quality=88, method=6)
P = Image.open(SRC + 'kits/mill-pieces.png').convert('RGBA'); out = Image.new('RGBA', (1024, 512)); x = y = 8; row = 0; at = []
for n, b, k in [('door', (28, 144, 364, 452), .7), ('open', (408, 144, 824, 452), .7), ('window', (868, 152, 1140, 440), .7), ('saw', (1176, 124, 1508, 456), .7),
                ('ends', (92, 536, 236, 904), .62), ('awning', (308, 660, 808, 804), .62), ('flue', (860, 548, 1080, 908), .62), ('planks', (1136, 560, 1468, 896), .62)]:
    im = P.crop(b); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if x + im.width + 8 > 1024: x, y, row = 8, y + row + 8, 0
    out.paste(im, (x, y)); at.append(f'{n}: [{x}, {y}, {im.width}, {im.height}]'); x += im.width + 8; row = max(row, im.height)
assert y + row < 512, y + row
out.save(OUT + 'mill_kit_v1.webp', quality=88, method=6); print(', '.join(at))
