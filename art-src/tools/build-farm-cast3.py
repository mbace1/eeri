# EERI: the farm's big things: the windmill and its baskets, the hay wagon, and crates of
# apples, packed into one sheet. Run from the root of the repo with the delivery folder as
# argument. Prints the table js/farm-cast.js holds (WORKS).
import sys
from PIL import Image
SRC, W, PAD = sys.argv[1].rstrip('/'), 2048, 8
def parts(im, q=4):
    """what is not see-through, piece by piece, row by row"""
    a = im.getchannel('A').resize((im.width // q, im.height // q)); w, h = a.size; p = a.load(); seen = set(); out = []
    for y in range(h):
        for x in range(w):
            if p[x, y] <= 30 or (x, y) in seen: continue
            st = [(x, y)]; seen.add((x, y)); b = [x, y, x, y]; n = 0
            while st:
                i, j = st.pop(); n += 1; b = [min(b[0], i), min(b[1], j), max(b[2], i), max(b[3], j)]
                for u in (-1, 0, 1):
                    for v in (-1, 0, 1):
                        c = (i + u, j + v)
                        if 0 <= c[0] < w and 0 <= c[1] < h and c not in seen and p[c] > 30: seen.add(c); st.append(c)
            if n > 60: out.append((max(0, b[0] * q - 5), max(0, b[1] * q - 5), min(im.width, b[2] * q + q + 5), min(im.height, b[3] * q + q + 5)))
    return sorted(out, key=lambda b: ((b[1] + b[3]) // 2 // (im.height // 2), b[0]))
SHEETS = {   # file: how much smaller, and what its pieces are, in reading order ('-' = not used)
    'works/windmill-parts': (0.8, ['tower', 'sails', '-', '-']), 'works/sail-basket': (0.5, ['basket']),
    'works/crates': (0.5, ['apples0', 'apples1', 'crate0', 'spill', 'crate1', 'crateEyes']),
    'works/haywagon-parts': (0.62, ['wagon', 'wheel', 'load']),
    'inside/barn-things': (0.6, ['ladder', 'trough', 'bales', 'collar', 'lantern', 'fork', 'rope', 'swallow']),
}
ims = []
for f, (k, names) in SHEETS.items():
    sheet = Image.open(f'{SRC}/{f}.png').convert('RGBA'); boxes = parts(sheet)
    if f == 'works/windmill-parts': boxes = sorted(boxes, key=lambda b: -(b[2] - b[0]) * (b[3] - b[1])); names = ['sails', 'tower', '-', '-'] if (boxes[0][2] - boxes[0][0]) > (boxes[0][3] - boxes[0][1]) * 0.8 else names
    print(f, len(boxes), file=sys.stderr)
    for n, b in zip(names, boxes):
        if n != '-': im = sheet.crop(b); ims.append((n, im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)))
ims.sort(key=lambda q: -q[1].height); x = y = PAD; row = 0; at = {}
for n, im in ims:
    if x + im.width + PAD > W: x = PAD; y += row + PAD; row = 0
    at[n] = (x, y, im); x += im.width + PAD; row = max(row, im.height)
H = 0
while H < y + row + PAD: H += 256
out = Image.new('RGBA', (W, H))
for x, y, im in at.values(): out.paste(im, (x, y))
out.save('assets/2d/farm_cast3_v1.webp', quality=88, method=6)
print(f'{H}|' + ', '.join(f'{n}: [{x}, {y}, {im.width}, {im.height}]' for n, (x, y, im) in sorted(at.items())))
