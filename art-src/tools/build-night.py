# EERI: a night out, for the night shift: the clock tower, the kiosk, the crane, the paper moon and its stars (art PR #39).
#   python3 art-src/tools/build-night.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
out = []
def one(f):
    im = Image.open(SRC + f'{f}.png').convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
# the clock, taken apart to be built up again with the bell on top: the roof, the bell's house, the face, the foot. Its hands
# and its bell come off it, because they are the parts that move
c = Image.open(SRC + 'more/night-clock.png').convert('RGBA').crop((280, 20, 760, 1504)); a = np.array(c); Y, X = np.mgrid[:c.height, :c.width]
face = np.hypot(X - 232, Y - 643) < 172; cream = a[700:790, 180:300, :3].reshape(-1, 3)
hand = face & ((a[..., 2].astype(int) - a[..., 0].astype(int) > 5) | (a[..., :3].sum(-1) < 520) | (np.hypot(X - 232, Y - 643) < 34))
from PIL import ImageFilter
m = np.array(Image.fromarray((hand * 255).astype('uint8')).filter(ImageFilter.MaxFilter(15))) > 0; m &= np.hypot(X - 232, Y - 643) < 166
# …and paper where they were, from the part of the face that has none
sy = np.clip(np.where(1346 - Y > 800, 1600 - (1346 - Y), 1346 - Y), 690, 800); XX = 232 + (X - 232) * 0.8; sy = np.minimum(sy, 643 + np.sqrt(np.clip(150 ** 2 - (XX - 232) ** 2, 0, None))).astype(int); fill = a[sy, np.clip(XX, 0, c.width - 1).astype(int), :3]
fade = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)))[..., None] / 255; a[..., :3] = (a[..., :3] * (1 - fade) + fill * fade).astype('uint8')
# the bell: brown on dark blue
B = np.array(c)[940:1150, 150:320]; brown = (B[..., 0].astype(int) - B[..., 2].astype(int) > 14) & (B[..., 3] > 200); yy, xx = np.mgrid[:210, :170]; brown &= (yy > 34) | (abs(xx - 85) < 16)
bm = np.array(Image.fromarray((brown * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))); w = B.copy(); w[..., 3] = bm; bell = Image.fromarray(w); bell = bell.crop(box(bell)); out.append(('bell', bell, 0.9))
g = np.array(Image.fromarray((brown * 255).astype('uint8')).filter(ImageFilter.MaxFilter(11))) > 0; deep = B[60:200, 8:150]; deep = np.median(deep[deep[..., 0].astype(int) < 40][:, :3], 0); dark = np.tile(np.array([*deep, 255], 'uint8'), (210, 170, 1)); n = np.random.default_rng(4).integers(-5, 6, (210, 170, 1)); dark[..., :3] = np.clip(dark[..., :3].astype(int) + n, 0, 255); hole = a[940:1150, 150:320]; hole[g] = dark[g]
C = Image.fromarray(a)
for name, y0, y1 in (('roof', 0, 432), ('belfry', 900, 1240), ('face', 402, 900), ('foot', 1240, 1484)):
    p = C.crop((0, y0, c.width, y1)); q = np.array(p)
    if name == 'face': q[:30][(q[:30, :, 3] > 0) & ((X[:30] < 32) | (X[:30] > 430))] = 0
    p = Image.fromarray(q); b = box(p); print(name, b); out.append((name, p.crop(b), 0.85))
k = one('more/night-kiosk'); print('kiosk', k.size); out.append(('kiosk', k, 0.8))
t = islands('hang/weather.png', 900); print('weather', [i.size for i in t]); assert len(t) >= 6; out += [('moon', t[3], 1), ('star', t[4], 0.5), ('cloud', t[0], 0.6)]
pack('nightout_v1', 2048, out)
