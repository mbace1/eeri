# EERI: the approved pictures out of the fourth list (art brief, PROMPTS-4): what stands
# close to the lens and what hangs there, one sheet to a world, and the one family of trees.
#   python3 art-src/tools/build-front2.py <delivery folder>
# Prints the rectangles for js/front.js, js/paper.js and js/trees.js.
import sys
from PIL import Image, ImageFilter
import numpy as np
SRC, A = sys.argv[1].rstrip('/') + '/', 'assets/2d/'
def box(im): return im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()
def load(f):                                        # a few came with a ghost of something in the clear part
    im = Image.open(SRC + f).convert('RGBA'); im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 40 else v)); return im
def cut(f, b=None):
    im = load(f); im = im.crop(b) if b else im; return im.crop(box(im))
def islands(f, least=2500):
    # the separate things on a sheet, left to right in rows: flood on a small mask, no scipy
    im = load(f); q = 4; m = np.array(im.getchannel('A').resize((im.width // q, im.height // q), Image.BOX)) > 24; m = np.array(Image.fromarray(m).convert('L').filter(ImageFilter.MaxFilter(7))) > 0
    seen = np.zeros_like(m); out = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; a = b = x; c = d = y; n = 0
        while st:
            v, u = st.pop(); n += 1; a = min(a, u); b = max(b, u); c = min(c, v); d = max(d, v)
            for s, t in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                if 0 <= s < m.shape[0] and 0 <= t < m.shape[1] and m[s, t] and not seen[s, t]: seen[s, t] = True; st.append((s, t))
        if n * q * q > least: out.append((a * q, c * q, (b + 1) * q, (d + 1) * q))
    out.sort(key=lambda r: (round((r[1] + r[3]) / 2 / (im.height / 2.5)), r[0])); return [cut(f, r) for r in out]
def soft(im, r):
    if not r: return im
    p = Image.new('RGBA', (im.width + 16, im.height + 16)); p.paste(im, (8, 8)); a = np.array(p).astype(float); al = a[..., 3:] / 255
    pm = Image.fromarray(np.concatenate([a[..., :3] * al, a[..., 3:]], 2).astype('uint8')).filter(ImageFilter.GaussianBlur(r)); b = np.array(pm).astype(float); b[..., :3] = np.clip(b[..., :3] / (np.maximum(b[..., 3:], 1) / 255), 0, 255); return Image.fromarray(b.astype('uint8'))
def pack(out, W, pieces, blur=0, pad=8):
    ims = sorted(((n, soft(im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS), blur)) for n, im, k in pieces), key=lambda q: -q[1].height); x = y = pad; row = 0; at = []
    for n, im in ims:
        if x + im.width + pad > W: x = pad; y += row + pad; row = 0
        at.append((n, x, y, im)); x += im.width + pad; row = max(row, im.height)
    H = 256
    while H < y + row: H += 256
    s = Image.new('RGBA', (W, H)); [s.paste(im, (x, y)) for n, x, y, im in at]; s.save(f'{A}{out}.webp', quality=88, method=6)
    print(f"  {out.rsplit('_', 1)[0]}: [[{W}, {H}], {{ " + ', '.join(f"{n}: [{x}, {y}, {im.width}, {im.height}]" for n, x, y, im in sorted(at, key=lambda q: q[0])) + ' }],')
WORLDS = {'site': (['barrier', 'toolbox', 'sand'], ['hook', 'flags', 'swing', 'lamp']), 'pipes': (['bend', 'reeds', 'barrels'], ['tap', 'valve', 'ivy', 'porthole']), 'forest': (['stump', 'log', 'birch'], ['spruce', 'leaves', 'house', 'ladder']), 'night': (['crates', 'flood', 'drum'], ['lamps', 'chain', 'bulbs', 'bat']), 'farm': (['pumpkins', 'wheel', 'trough'], ['apples', 'flags', 'onions', 'lantern'])}
for w, (low, top) in WORLDS.items():
    t = islands(f'front/{w}-top.png'); assert len(t) == 4, (w, len(t))
    pack(f'front_{w}_v1', 2048, [(n, im, 900 / im.width) for n in low for im in [cut(f'front/{w}-{n}.png')]] + [(n, im, 0.85) for n, im in zip(top, t)], blur=1.6)
for n in ('spruce', 'birch', 'pine', 'oak', 'apple'):
    im = cut(f'trees/{n}.png'); im = im.resize((round(im.width * 960 / im.height), 960), Image.LANCZOS); im.save(f'{A}tree_{n}_v2.webp', quality=88, method=6); print(n, im.size)
b, f = islands('trees/bushes.png'), islands('trees/falling-parts.png')
oak, pine = cut('trees/oak.png'), cut('trees/pine.png')
def top(im, share): im = im.crop((0, 0, im.width, round(im.height * share))); return im.crop(box(im))
def mid(im, y0, y1): im = im.crop((0, round(im.height * y0), im.width, round(im.height * y1))); return im.crop(box(im))
t = mid(cut('trees/birch.png'), 0.6, 0.98); k = round(t.width * 0.1); t = t.crop((k, 0, t.width - k, t.height)).convert('RGB').resize((256, 1024), Image.LANCZOS)      # goes round a trunk, mirrored to join
b2 = Image.new('RGB', (512, 1024)); b2.paste(t, (0, 0)); b2.paste(t.transpose(Image.FLIP_LEFT_RIGHT), (256, 0)); b2.save(A + 'birchbark_v2.webp', quality=88, method=6)
f += [top(oak, 0.685), mid(pine, 0.55, 0.985)]
def biggest(im):                                  # one piece of it: the crumbs go
    a = np.array(im); m = a[..., 3] > 60; seen = np.zeros_like(m); best = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; got = []
        while st:
            v, u = st.pop(); got.append((v, u))
            for i, j in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                if 0 <= i < m.shape[0] and 0 <= j < m.shape[1] and m[i, j] and not seen[i, j]: seen[i, j] = True; st.append((i, j))
        if len(got) > len(best): best = got
    k = np.zeros_like(m); k[tuple(zip(*best))] = True; a[..., 3] = np.minimum(a[..., 3], np.array(Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))))
    im = Image.fromarray(a); return im.crop(box(im))
def torn(r):                                      # the bare card where bark has come off, without the bark
    im = load('trees/oak.png').crop(r); a = np.array(im).astype(int); ok = (a[..., 1] - a[..., 2] < 62) & (a[..., 1] > 146)
    k = Image.fromarray((ok * 255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)); a[..., 3] = np.minimum(a[..., 3], np.array(k)); im = Image.fromarray(a.astype('uint8'))
    return biggest(im)
f += [torn((345, 1100, 570, 1222)), torn((468, 1176, 670, 1302)), torn((326, 1286, 572, 1412))]
pack('trees_v2', 1024, [(f'bush{i}', im, 0.6) for i, im in enumerate(b)] + [(n, im, 0.95) for n, im in zip(('birchTop', 'spruceTop', 'birchLog', 'birchStump', 'chips', 'spruceStump', 'spruceLog', 'oakTop', 'wood', 'torn0', 'torn1', 'torn2'), f)])
