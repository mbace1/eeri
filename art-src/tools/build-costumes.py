# EERI: the cardboard costumes: animals and vehicles he wears around his middle, out of the pictures the
# game already has. An animal is a body, a head and a tail (his own legs do the walking); a vehicle keeps
# its wheels apart, so that they turn.
#   python3 art-src/tools/build-costumes.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
import re
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
from PIL import ImageDraw
js = open('js/farm-cast.js').read()
def table(n): return {m[0]: [int(v) for v in m[1].split(',')] for m in re.findall(r'(\w+): \[([\d, ]+)\]', re.search(r'const ' + n + r' = \{(.*?)\};', js, re.S)[1])}
out = []
for sheet, n, who in (('farm_cast', 'CAST', 'sheep pig hen'), ('forest_cast', 'FOREST', 'moose bear fox hare squirrel badger'), ('farm_cast2', 'YARD', 'cow horse goat dog duck rooster')):
    f = re.search(r'"' + sheet + r'": \{\s*"file": "([^"]+)"', open('assets/manifest.json').read())[1]; im = Image.open('assets/' + f).convert('RGBA'); T = table(n)
    for w in who.split():
        for p in ('Body', 'Head', 'Tail') + (('Gift',) if w in ('cow', 'horse') else ()): x, y, a, b = T[w + p]; out.append((w + p, im.crop((x, y, x + a, y + b)), 0.9))

def disc(im, cx, cy, r):                             # a wheel out of a picture, on its own
    k = Image.new('L', (im.width * 4, im.height * 4)); ImageDraw.Draw(k).ellipse([4 * (cx - r), 4 * (cy - r), 4 * (cx + r), 4 * (cy + r)], fill=255); w = im.copy(); w.putalpha(Image.fromarray(np.minimum(np.array(k.resize(im.size, Image.LANCZOS)), np.array(im.getchannel('A'))))); return w.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
def whole(im):                                       # the biggest thing in it, with whatever it closes in
    m = np.array(im) > 0; seen = np.zeros_like(m); best = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; got = []
        while st:
            v, u = st.pop(); got.append((v, u))
            for i, j in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                if 0 <= i < m.shape[0] and 0 <= j < m.shape[1] and m[i, j] and not seen[i, j]: seen[i, j] = True; st.append((i, j))
        if len(got) > len(best): best = got
    k = np.zeros(m.shape, 'uint8'); k[tuple(zip(*best))] = 255; p = Image.fromarray(np.pad(k, 1)).copy(); ImageDraw.floodfill(p, (0, 0), 128); return Image.fromarray(((np.array(p)[1:-1, 1:-1] != 128) * 255).astype('uint8'))

# the digger off its badge: what is not the cream felt behind it, nor a shadow on that
b = Image.open(SRC + 'prizes/badges.png').convert('RGBA').crop((0, 0, 512, 512)); a = np.array(b).astype(float); hi, lo = a[..., :3].max(2), a[..., :3].min(2); sat = (hi - lo) / np.maximum(hi, 1); yy, xx = np.mgrid[:512, :512]
m = (((sat > 0.52) | (hi < 122) | (a[..., 2] > a[..., 0] + 12)) & (np.hypot(xx - 276, yy - 266) < 184) & (a[..., 3] > 200)); k = whole(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)))
b.putalpha(k.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.9))); out.append(('digger', b.crop(box(b)), 0.72))
# the barn off its ticket
t = Image.open(SRC + 'prizes/tickets.png').convert('RGBA').crop((1000, 0, 1536, 512)); k = Image.new('L', (t.width * 4, t.height * 4)); ImageDraw.Draw(k).polygon([(4 * (x - 1000), 4 * y) for x, y in ((1129, 296), (1173, 213), (1272, 168), (1369, 213), (1411, 296), (1395, 306), (1395, 421), (1145, 421), (1145, 306))], fill=255)
t.putalpha(k.resize(t.size, Image.LANCZOS)); out.append(('barn', t.crop(box(t)), 0.72))
tr = islands('prizes/farm-treasure.png'); print('treasure', [i.size for i in tr]); out.append(('chest', tr[0], 0.5)); out.append(('tractor', tr[2].transpose(Image.FLIP_LEFT_RIGHT), 0.6))                              # it looks the way he goes
e = islands('train/engine-parts.png', 1200); out += [('engine', e[0], 0.32), ('engineBig', e[2], 0.32), ('engineRod', e[5], 0.32)]; print('engine', [i.size for i in e])
w = islands('train/wagon-pipes-parts.png'); out += [('tank', w[0], 0.3), ('tankWheel', w[1], 0.3)]; w = islands('train/wagon-night-parts.png'); out.append(('coach', w[0], 0.3)); print('coach', [i.size for i in w])
r = islands('robots/mower-parts.png', 1200); print('mower', [i.size for i in r]); out += [('mower', r[0], 0.42), ('mowerEyes', r[1], 0.42), ('mowerWheel', disc(r[2], 129, 171, 127), 0.42)]
s = cut('water/boat.png'); print('boat', s.size); out.append(('boat', s, 0.33))
pack('costumes_v1', 2048, out)
