# EERI: WORLD 6's painted lanes, the construction yard, put together from the delivered pictures.
#   python3 art-src/tools/build-yard.py <farm-world/delivery dir>
# The lanes are build-farm.py's own; what is the yard's is the concrete, and what stands on it.
import sys
src = open('art-src/tools/build-farm.py').read(); exec(src[:src.index("Image.open(SRC + 'sky/")])
src = open('art-src/tools/build-farm-cast3.py').read(); exec(src[src.index('def parts('):src.index('SHEETS')])
kit = {}
def kitart(f, *names):
    sheet = Image.open(SRC + f + '.png').convert('RGBA')
    for n, b in zip(names, parts(sheet)): kit[n] = sheet.crop(b)
kitart('yard/equipment', 'generator', 'reel', 'pump', 'mixer', 'bench', 'lamp'); kitart('yard/heaps', 'gravel', 'sand', 'rock')
kitart('yard/girder-stacks', 'stack3', 'stack2', 'stack1'); kitart('yard/stacks', 'pipes', 'rods', 'bricks', 'bags'); kitart('yard/girder-pieces', 'girder', 'square', 'plate', 'ramp', 'ladder')
def concrete(s, k, tint=None):
    top = round((s.y1 - s.foot) * s.py); t = Image.open(SRC + 'ground/yard-concrete.png').convert('RGB'); n = max(64, round(k * s.px)); t = t.resize((n, n), Image.LANCZOS)
    lid = art('ground/yard-top'); h = round(k * 0.2 * s.py); lid = lid.resize((round(h * lid.width / lid.height), h), Image.LANCZOS)
    for x in range(0, s.W, n):
        for y in range(top, s.H, n): s.im.paste(t, (x, y))
    for x in range(0, s.W, lid.width - 2): s.lay(lid, x, top - round(0.05 * s.py))
    if tint:
        a = s.im.getchannel('A'); c = Image.blend(s.im.convert('RGB'), Image.new('RGB', s.im.size, tint[0]), tint[1]); s.im = Image.merge('RGBA', (*c.split(), a))
def save(s, *names):
    w = s.W // len(names)
    for i, n in enumerate(names): s.im.crop((i * w, 0, (i + 1) * w, s.H)).save(f'{OUT}yard_{n}.webp', quality=86, method=6)

Image.open(SRC + 'sky/yard-morning.png').convert('RGB').resize((4096, 1380), Image.LANCZOS).save(OUT + 'yard_sky_v1.webp', quality=88, method=6)
L = Lane('skyline')
for x, f in ((-10, 0), (27, 1), (64, 0), (101, 1), (138, 0)): L.put('scenery/skyline-yard', x, 13.5, f, w=39)
save(L, 'skyline_v1')
F = Lane('far'); concrete(F, 4, ((176, 204, 226), 0.45))
for x, f in ((-6, 0), (22, 1), (50, 0), (78, 1), (106, 0)): F.put('scenery/far-yard', x, 8, f, w=29, tint=((176, 210, 236), 0.28))
save(F, 'far_v1')
M = Lane('mid'); concrete(M, 4)
for f, x, h, fl in (('more/site-cabin', -2, 6.6, 0), ('gravel', 7, 1.9, 0), ('yard/girder-frame', 15.5, 9.2, 0), ('stack2', 21.5, 2.2, 0), ('generator', 26.5, 2.2, 0), ('more/site-tower', 33, 9.4, 0), ('sand', 39, 2.1, 0), ('pipes', 45.5, 2.6, 0),
                    ('more/site-cabin', 55, 6.6, 1), ('mixer', 62.5, 2.5, 0), ('bricks', 66.5, 2.1, 0), ('yard/girder-frame', 74, 9.2, 1), ('rock', 80, 2, 0), ('stack3', 86, 2.9, 0), ('more/site-tower', 94, 9.4, 1), ('pump', 100, 2.3, 1), ('bags', 104.5, 2.1, 0)): M.put(kit.get(f, f), x, h, fl)
save(M, 'mid_a_v1', 'mid_b_v1')
N = Lane('near'); concrete(N, 3.4)
for f, x, h, fl in (('stack1', -3, 1.3, 0), ('reel', 3, 1.7, 0), ('rods', 12, 1.1, 0), ('lamp', 17, 2.2, 0), ('girder', 24, 1.25, 0), ('girder', 26.9, 1.25, 0), ('bricks', 36, 1.4, 0), ('bags', 38.4, 1.4, 0), ('rock', 47, 1.2, 0), ('bench', 53, 1.5, 0), ('stack1', 60, 1.3, 1),
                    ('girder', 68, 1.25, 0), ('girder', 70.9, 1.25, 0), ('sand', 78, 1.2, 0), ('reel', 83, 1.7, 0), ('rods', 90, 1.1, 1), ('lamp', 95, 2.2, 0), ('gravel', 101, 1.2, 0)): N.put(kit[f], x, h, fl)
save(N, 'near_a_v1', 'near_b_v1')
