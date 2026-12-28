# EERI: what stands and hangs close to the lens in the construction yard, and its gate.
#   python3 art-src/tools/build-yard2.py <farm-world/delivery dir>
# Same cutting as build-front2.py. Prints the rectangles for js/front.js and js/gate.js.
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS = {')])
# blue steel goes nearly black in the game's warm light, on a backdrop that is blue as well: lighter here
_load = load
def load(f):
    im = _load(f); a = np.array(im).astype(float); blue = np.clip((a[..., 2] - a[..., 0] - 14) / 34, 0, 1)[..., None]
    a[..., :3] = np.clip(a[..., :3] * (1 + 0.42 * blue) + 16 * blue, 0, 255); return Image.fromarray(a.astype('uint8'))
t = islands('front/yard-top.png'); assert len(t) == 4, len(t)
pack('front_yard_v1', 2048, [(n, im, 900 / im.width) for n in ('girders', 'tools') for im in [cut(f'front/yard-{n}.png')]] + [(n, im, 0.85) for n, im in zip(('hook', 'girder', 'bucket', 'lamp'), t)], blur=1.6)
g = cut('prizes/gate-yard.png'); g = g.resize((1024, round(g.height * 1024 / g.width)), Image.LANCZOS); 
# a cream paper edge round the gate, so it stands off what is behind it
p = Image.new('RGBA', (g.width + 32, g.height + 16)); p.paste(g, (16, 16)); edge = p.getchannel('A').point(lambda v: 255 * (v > 90)).filter(ImageFilter.MaxFilter(19)).filter(ImageFilter.GaussianBlur(1.2))
g = Image.new('RGBA', p.size, (255, 244, 220, 255)); g.putalpha(edge); g.alpha_composite(p); g.save(A + 'gate_yard_v1.webp', quality=88, method=6)
a = np.array(g)[..., 3] > 60; mid = [x for x in range(g.width) if not a[int(g.height * 0.75), x]]
print('gate', g.size, 'way through', min(m for m in mid if m > 60), max(m for m in mid if m < 960))
