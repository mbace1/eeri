# EERI: WORLD 5's painted lanes, put together from the delivered farm pictures.
#   python3 art-src/tools/build-farm.py <farm-world/delivery dir>
# The sizes and rects are js/layers.js's own (LAYER_PX, LAYER_RECTS). A piece is placed
# in world units on the lane's own ground line, so nothing is ever stretched.
import sys, random
from PIL import Image, ImageEnhance
SRC, OUT = sys.argv[1].rstrip('/') + '/', 'assets/2d/'
RECT = {'skyline': (-30, 130, 0, 30, 4096, 900, 3.0), 'far': (-20, 120, 0, 20, 4096, 600, 3.47),
        'mid': (-12, 110, 0, 14, 8192, 940, 3.84), 'near': (-8, 104, 0, 8, 8192, 586, 3.93)}
cache = {}
def art(f):
    if f not in cache:
        im = Image.open(SRC + f + '.png').convert('RGBA')
        cache[f] = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
    return cache[f]
class Lane:
    def __init__(s, name):
        s.name = name; s.x0, s.x1, s.y0, s.y1, s.W, s.H, s.foot = RECT[name]
        s.im = Image.new('RGBA', (s.W, s.H)); s.px, s.py = s.W / (s.x1 - s.x0), s.H / (s.y1 - s.y0)
    def put(s, f, x, h, flip=False, sink=0.08, tint=None, w=None, part=None):
        a = art(f) if isinstance(f, str) else f
        if part: a = a.crop(tuple(int(v * d) for v, d in zip(part, (a.width, a.height) * 2)))
        w = w or h * a.width / a.height
        a = a.resize((max(1, round(w * s.px)), max(1, round(h * s.py))), Image.LANCZOS)
        if flip: a = a.transpose(Image.FLIP_LEFT_RIGHT)
        if tint: a = Image.merge('RGBA', (*Image.blend(a.convert('RGB'), Image.new('RGB', a.size, tint[0]), tint[1]).split(), a.getchannel('A')))
        s.im.alpha_composite(a, (0, 0)) if False else s.lay(a, round((x - w / 2 - s.x0) * s.px), round((s.y1 - s.foot + sink) * s.py) - a.height)
        return w
    def lay(s, a, X, Y):
        box = (max(0, -X), max(0, -Y), min(a.width, s.W - X), min(a.height, s.H - Y))
        if box[2] > box[0] and box[3] > box[1]: s.im.alpha_composite(a.crop(box), (max(0, X), max(0, Y)))
    def ground(s, files, grass, felt):
        # the cut earth is the other worlds' own; the turf is torn felt
        top = round((s.y1 - s.foot) * s.py)
        for i, f in enumerate(files):
            e = Image.open(OUT + f).convert('RGBA'); row = next(y for y in range(e.height) if e.getpixel((9, y))[3] > 250 and e.getpixel((e.width // 2, y))[3] > 250 and e.getpixel((e.width - 9, y))[3] > 250)
            s.im.alpha_composite(e.crop((0, row, e.width, e.height)).resize((s.W // len(files), s.H - top)), (i * s.W // len(files), top))
        t = Image.new('RGBA', (s.W, round(grass * s.py)), felt); px = t.load(); rnd = random.Random(5); lip = [0] * s.W
        v = 0
        for x in range(s.W): v = max(0, min(7, v + rnd.choice((-1, 0, 0, 0, 1)))); lip[x] = v
        for x in range(s.W):
            for y in range(t.height):
                n = rnd.randint(-7, 7); c = tuple(max(0, min(255, q + n - (18 if y > t.height - 9 - lip[x] else 0))) for q in felt[:3]); px[x, y] = (*c, 255 if y < t.height - lip[x] else 0)
        s.im.alpha_composite(t, (0, top - round(0.04 * s.py)))
    def save(s, *names):
        w = s.W // len(names)
        for i, n in enumerate(names): s.im.crop((i * w, 0, (i + 1) * w, s.H)).save(f'{OUT}farm_{n}.webp', quality=86, method=6)

Image.open(SRC + 'sky/farm-morning.png').convert('RGB').resize((4096, 1380), Image.LANCZOS).save(OUT + 'farm_sky_v1.webp', quality=88, method=6)

L = Lane('skyline')
for x, h, f in ((-14, 9, 0), (22, 7.4, 1), (58, 9.4, 0), (95, 7.8, 1), (126, 9, 0)): L.put('scenery/skyline-hills', x, h, f, w=46)
for x, h, f in ((4, 13, 0), (76, 14.5, 1)): L.put('scenery/skyline-windmill', x, h, f, sink=-1.6)
L.save('skyline_v1')

F = Lane('far'); F.ground(['groundworks_far_v5.webp'], 0.9, (150, 178, 92))
for x, h, f in ((-8, 6.4, 0), (38, 5.6, 1), (78, 6.6, 0), (116, 5.8, 1)): F.put('scenery/far-wheat-hill', x, h, f, w=27)
for x, h, f in ((15, 4.6, 0), (57, 5, 1), (98, 4.6, 0)): F.put('scenery/far-orchard-row', x, h, f)
F.save('far_v1')

# every piece stands clear of the next: js/street.js cuts the sheet along the gaps, and each
# level sets the pieces down where it has flat ground
def row(lane, x, gap, items):
    for f, h, fl in items:
        w = h * art('scenery/' + f).width / art('scenery/' + f).height; lane.put('scenery/' + f, x + w / 2, h, fl); x += w + gap
    print(lane.name, 'ends at', round(x, 1), 'of', lane.x1)

M = Lane('mid'); M.ground(['groundworks_mid_a_v5.webp', 'groundworks_mid_b_v5.webp'], 0.55, (122, 172, 74))
row(M, -11, 1.25, (('mid-henhouse', 4.4, 0), ('mid-apple-tree', 5.2, 0), ('mid-farmhouse', 7.2, 0), ('mid-haystack', 5.2, 0), ('mid-barn-open', 6.7, 0), ('mid-apple-tree', 4.6, 1), ('mid-dairy', 6, 0), ('mid-stable', 5.1, 0),
                   ('mid-apple-tree', 5.4, 0), ('far-tractor-shed', 4.7, 0), ('mid-pigsty', 4.2, 0), ('mid-apple-tree', 4.8, 1), ('far-greenhouse', 3.7, 0), ('mid-haystack', 4.6, 1), ('mid-henhouse', 4.6, 1), ('mid-barn-open', 6.3, 0)))
M.save('mid_a_v2', 'mid_b_v2')

N = Lane('near'); N.ground(['groundworks_near_a_v5.webp', 'groundworks_near_b_v5.webp'], 0.5, (112, 176, 62))
def fence(x, n):
    for k in range(n): x += N.put('scenery/near-fence', x, 1.25, sink=0.1) - 0.06
for x, n in ((-4, 3), (24, 3), (48, 2), (66, 4), (94, 3)): fence(x, n)
for x, h in ((13, 2.1), (15.3, 1.7), (42, 2.2), (86, 2.2), (88.3, 1.8)): N.put('scenery/near-bale-round', x, h, x % 2 > 1)
for f, x, h in (('mid-scarecrow', 9, 3), ('near-sunflowers', 19.2, 1.9), ('near-beehives', 38, 2.2), ('near-laundry', 58.5, 2.2), ('near-cart', 62.8, 1.7), ('mid-scarecrow', 83, 2.8), ('near-pumpkins', 102, 1.3)): N.put('scenery/' + f, x, h)
N.save('near_a_v2', 'near_b_v2')
