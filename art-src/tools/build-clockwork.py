# EERI: what works away behind him: a pump house, a water tower, a fish tank, a harbour crane, a silo, a site
# cabin, a conveyor and a weathercock (the pictures of the farm-world delivery nobody had used), each cut into
# the part that stands and the parts that move, with what was behind a moving part painted in.
#   python3 art-src/tools/build-clockwork.py art-src/farm-world/delivery
# Prints the rectangles for js/clockwork.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
out = []; Y, X = None, None
def arr(f): return np.array(Image.open(SRC + f + '.png').convert('RGBA')).astype(float)
def disc(a, x, y, r): Y, X = np.mgrid[:a.shape[0], :a.shape[1]]; return (X - x) ** 2 + (Y - y) ** 2 <= r * r
def rect(a, x0, y0, x1, y1): m = np.zeros(a.shape[:2], bool); m[y0:y1, x0:x1] = True; return m
def grow(m, n): return np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(n * 2 + 1))) > 0
def shut(m, n): k = Image.fromarray((m * 255).astype('uint8')); return np.array(k.filter(ImageFilter.MaxFilter(n * 2 + 1)).filter(ImageFilter.MinFilter(n * 2 + 1))) > 0
def biggest(m):
    seen = np.zeros_like(m); best = []
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; got = []
        while st:
            v, u = st.pop(); got.append((v, u))
            for i, j in ((v + 1, u), (v - 1, u), (v, u + 1), (v, u - 1)):
                if 0 <= i < m.shape[0] and 0 <= j < m.shape[1] and m[i, j] and not seen[i, j]: seen[i, j] = True; st.append((i, j))
        if len(got) > len(best): best = got
    k = np.zeros_like(m); k[tuple(zip(*best))] = True; return k
def lift(a, m, pad=2, square=None):
    """the pixels of a mask, as a piece of their own; `square` = (x, y, r) keeps it centred on its axle"""
    p = a.copy(); k = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))).astype(float); p[..., 3] = np.minimum(p[..., 3], k); im = Image.fromarray(p.astype('uint8'))
    if square: x, y, r = square; return im.crop((x - r, y - r, x + r, y + r))
    return im.crop(box(im))
def fill(a, hole, frm=None):
    """paint a hole in from what is round it (smaller and smaller pictures, then back up), with the grain of the paper on top"""
    c = a[..., :3]; ok = (~hole) & (a[..., 3] > 200)
    if frm is not None: ok &= frm
    lv = [(c * ok[..., None], ok.astype(float))]
    while min(lv[-1][1].shape) > 2:
        p, w = lv[-1]; h, l = (p.shape[0] + 1) // 2, (p.shape[1] + 1) // 2; q = np.zeros((h * 2, l * 2, 3)); v = np.zeros((h * 2, l * 2)); q[:p.shape[0], :p.shape[1]] = p; v[:p.shape[0], :p.shape[1]] = w
        P = q.reshape(h, 2, l, 2, 3).sum((1, 3)); V = v.reshape(h, 2, l, 2).sum((1, 3)); k = np.where(V > 0, np.minimum(1, V) / np.maximum(V, 1e-6), 0); lv.append((P * k[..., None], V * k))
    up = lv[-1][0] / np.maximum(lv[-1][1], 1e-6)[..., None]
    for p, w in reversed(lv[:-1]): big = np.repeat(np.repeat(up, 2, 0), 2, 1)[:p.shape[0], :p.shape[1]]; up = p + big * (1 - w)[..., None]
    sm = np.array(Image.fromarray(np.clip(up, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float)
    fine = c - np.array(Image.fromarray(np.clip(np.where(ok[..., None], c, up), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float); inner = ~grow(~ok, 7); ys, xs = np.nonzero(inner & grow(hole, 60)); n = len(ys)
    out_ = a.copy(); hy, hx = np.nonzero(hole); 
    if n:                                             # the grain, from a clean spot, a tile at a time
        T = 24; best = None
        for y, x in zip(ys[:: max(1, n // 4000)], xs[:: max(1, n // 4000)]):
            if y + T < a.shape[0] and x + T < a.shape[1] and inner[y:y + T, x:x + T].all(): best = (y, x); break
        g = fine[best[0]:best[0] + T, best[1]:best[1] + T] if best else np.zeros((T, T, 3)); g = np.concatenate([np.concatenate([g, g[:, ::-1]], 1), np.concatenate([g[::-1], g[::-1, ::-1]], 1)], 0); out_[hy, hx, :3] = np.clip(sm[hy, hx] + g[hy % (2 * T), hx % (2 * T)] * 0.9, 0, 255)
    else: out_[hy, hx, :3] = sm[hy, hx]
    return out_
def plain(a, hole, frm):
    """one flat felt: every row its own middle colour, and the grain"""
    out_ = a.copy(); mid = np.median(a[frm][:, :3], 0); rng = np.random.default_rng(3); g = np.array(Image.fromarray(rng.integers(96, 160, hole.shape).astype('uint8')).filter(ImageFilter.GaussianBlur(1))).astype(float) - 128
    m = np.array(Image.fromarray((hole * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float)[..., None] / 255 * hole[..., None]; out_[..., :3] = np.clip(a[..., :3] * (1 - m) + (mid + g[..., None] * 0.7) * m, 0, 255); return out_
def rgb(a): return a[..., 0], a[..., 1], a[..., 2]
def whole(a): im = Image.fromarray(a.astype('uint8')); b = box(im); print('   from', b); return im.crop(b)

# --- the pump house: two gears in a window and a wheel on the door
a = arr('more/pipes-pumphouse'); r, g, b = rgb(a); win = disc(a, 366, 619, 151)
big = disc(a, 317, 590, 108) & win & (r > 150) & (g > 105) & (b < 90) & (r - g < 95); hub = disc(a, 317, 590, 26); big = biggest(shut(big | hub, 3))
small = disc(a, 433, 684, 80) & win & (r > 170) & (g < 150) & (b < 100) & (r - g >= 80); small = biggest(shut(small | disc(a, 433, 684, 20), 3))
G = lift(a, big, square=(317, 590, 112)); T = G.rotate(160, Image.BICUBIC); T.alpha_composite(G); out.append(('gearBig', T, 0.8)); out.append(('gearSmall', lift(a, small, square=(433, 684, 82)), 0.8))
v = disc(a, 717, 716, 94) & (((r > 150) & (g < 90) & (b < 90)) | disc(a, 717, 716, 24)); v = biggest(shut(v, 2)); out.append(('valve', lift(a, v, square=(717, 716, 94)), 0.8))
p = plain(a, disc(a, 366, 619, 153) , win & ~grow(big | small, 14) & (a[..., :3].sum(2) < 260))
for x in range(612, 822):                              # the planks go straight on behind the wheel
    t, f = p[588:598, x, :3].mean(0), p[846:856, x, :3].mean(0)
    for y in range(598, 846): k = (y - 598) / 248; p[y, x, :3] = np.clip(t + (f - t) * k + ((a[540 + (y - 598) % 48, x, :3] - a[540:588, x, :3].mean(0)) if 662 < x < 772 else 0), 0, 255)
out.append(('pump', whole(p), 0.72))
# --- the water tower: the needle of its dial
a = arr('more/pipes-watertower'); r, g, b = rgb(a); n = rect(a, 440, 530, 600, 680) & (r > 140) & (g < 100) & (b < 100); n = biggest(shut(n | disc(a, 490, 628, 18), 2)); nd = lift(a, n).rotate(0); I = Image.fromarray(a.astype('uint8'))
out.append(('needle', lift(a, n, square=(490, 628, 126)).rotate(-48.5 + 0, Image.BICUBIC), 0.62)); p = fill(a, grow(n, 9), disc(a, 490, 628, 112)); out.append(('tower', whole(p), 0.62))
# --- the fish tank: three fish, and nothing where they and their bubbles were
a = arr('more/pipes-aquarium'); r, g, b = rgb(a); sea = rect(a, 140, 350, 882, 640); hole = np.zeros(a.shape[:2], bool)
for name, q in (('fishA', (246, 404, 408, 528)), ('fishB', (418, 514, 572, 626)), ('fishC', (602, 354, 764, 466))):
    m = rect(a, *q); w = np.median(a[360:400, 460:560, :3], (0, 1)); far = np.abs(a[..., :3] - w).sum(2); lum = a[..., :3].sum(2); m &= (far > 105) & ~((r < g - 40) & (b < 190) & (g > b - 25) & (lum < w.sum())); m = biggest(shut(m, 3)); out.append((name, lift(a, m), 0.7)); hole |= grow(m, 22)
for q in ((406, 368, 440, 464), (550, 448, 588, 552), (776, 338, 818, 418)): m = rect(a, *q) & (a[..., :3].sum(2) > 560); hole |= grow(m, 9)
p = plain(a, hole & sea & ((a[..., 2] > a[..., 0] + 40) | (a[..., :3].sum(2) > 560) | True) & rect(a, 200, 356, 800, 640) & ~rect(a, 595, 580, 800, 720) & ~rect(a, 140, 440, 246, 720), sea & ~hole & (a[..., 2] > a[..., 0] + 40) & (a[..., 1] > 150)); out.append(('tank', whole(p), 0.72))
# --- the harbour crane: its box, and a length of its chain
a = arr('more/night-crane'); boxm = rect(a, 664, 734, 982, 982); out.append(('container', lift(a, boxm & (a[..., 3] > 40)), 0.72)); out.append(('chain', Image.fromarray(a.astype('uint8')).crop((880, 436, 912, 726)), 0.72))
a[boxm | rect(a, 730, 458, 768, 740) | rect(a, 874, 419, 922, 740), 3] = 0; whl = disc(a, 887, 361, 51); out.append(('sheave', lift(a, whl, square=(887, 361, 52)), 0.72)); out.append(('crane', whole(a), 0.72))
# --- the silo, whole; the cabin, with its window panes out
out.append(('silo', cut('more/site-tower.png'), 0.6)); a = arr('more/site-cabin'); r, g, b = rgb(a)
for x0, y0, x1, y1 in ((291, 213, 371, 308), (393, 213, 470, 308), (386, 626, 450, 712), (459, 626, 513, 712)): a[y0:y1, x0:x1, 3] = 0
out.append(('cabin', whole(a), 0.75))
for n, f, names in (('belt', 'yard/conveyor-parts', ['belt', 'roller', 'trestle', 'hopper', 'rock']), ('cock', 'works/weathercock-parts', None)):
    got = islands(f + '.png'); print(f, [i.size for i in got])
    for i, im in enumerate(got): out.append((names[i] if names and i < len(names) else f'{n}{i}', im, 0.6))
pack('clockwork_v1', 2048, out)
