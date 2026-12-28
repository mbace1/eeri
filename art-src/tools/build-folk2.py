# EERI: the farm's own workers, the small animals of every world, and the gates (art PR #39).
#   python3 art-src/tools/build-folk2.py <delivery folder>
# Prints the tables for js/folk-cast.js (FARM), js/life.js (BOX) and js/gate.js (DRAWN).
import sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
SCALE = 0.4
def disc(im, cy):
    """a whole wheel out of one with a strut painted over it: the lower half, and the lower half again"""
    r = im.height - cy - 1; c = im.crop((im.width // 2 - r, cy - r, im.width // 2 + r, cy + r)); low = c.crop((0, r, 2 * r, 2 * r)); c.paste(low.rotate(180), (0, 0)); return c
def strut(im, x0, x1, y1): return im.crop((round(im.width * x0), 0, round(im.width * x1), round(im.height * y1)))
# part: [where it is on its sheet, how much bigger or smaller it is on the whole one]
PARTS = {
    'barrow': {'Tray': [(184, 72, 872, 424), 0.95], 'Wheel': [(1040, 64, 1344, 364), 0.86], 'Face': [(104, 468, 368, 692), 1], 'Wink': [(476, 468, 736, 692), 1], 'Arm': [(876, 512, 1408, 600), 1], 'Hay': [(452, 756, 1084, 960), 0.87]},
    'churnbot': {'Lid': [(596, 152, 980, 288), 0.95], 'Eyes': [(1084, 164, 1468, 284), 1], 'Shut': [(1084, 376, 1468, 496), 1], 'Body': [(68, 212, 548, 832), 1.05], 'Spring': [(684, 564, 916, 852), 1], 'Milk': [(1052, 652, 1388, 864), 0.8]},
    'crowbot': {'Body': [(52, 48, 596, 588), 0.95], 'Head': [(644, 92, 1020, 448), 0.93], 'Wink': [(1112, 92, 1484, 444), 0.93], 'Hat': [(48, 688, 560, 920), 0.78], 'Wheel': [(1148, 516, 1464, 968), 0.8]},
    'mower': {'Dome': [(312, 68, 904, 432), 1.12], 'Wheel': [(1056, 136, 1316, 436), 0.9], 'Box': [(152, 524, 540, 948), 0.97], 'Eyes': [(700, 532, 944, 664), 0.65], 'Shut': [(1144, 532, 1392, 664), 0.65], 'Grass': [(768, 712, 1200, 960), 0.7]},
    'watercan': {'Body': [(92, 60, 536, 648), 1.19], 'Spout': [(620, 224, 1016, 452), 1.15], 'Face': [(1136, 128, 1444, 348), 1.07], 'Wink': [(1140, 404, 1444, 624), 1.07], 'Leg': [(432, 700, 572, 964), 1], 'Wet': [(752, 668, 1068, 968), 1]},
}
NAME = {'churnbot': 'churn', 'crowbot': 'crow', 'watercan': 'can'}
out = []
for who, parts in PARTS.items():
    n = NAME.get(who, who)
    for part, (b, k) in parts.items():
        im = cut(f'robots/{who}-parts.png', b)
        if part == 'Wheel' and who != 'barrow':
            crow = who == 'crowbot'; out.append((n + 'Strut', strut(im, 0.39, 0.62, 0.71) if crow else strut(im, 0.33, 0.67, 0.4), SCALE * k)); im = disc(im, round(im.height * (0.64 if crow else 0.575)))
        out.append((n + part, im, SCALE * k))
pack('folk2_v1', 2048, out)
LIFE = {
    'flying': 'flutterA flutterB beeA beeB ladyB ladyA dragonA dragonB', 'birds': 'swallowA swallowB swallow sparrow sparrowA magpie magpieA dove',
    'crawling': 'hedgehog ball snail shell mouse mouseA creepA creepB', 'pond': 'frog frogA fishA fishB tadpole lily flower reed',
}
out = []
for f, names in LIFE.items():
    t = islands(f'life/{f}.png'); names = names.split(); assert len(t) == 8, (f, len(t)); out += [(n, im, 0.62) for n, im in zip(names, t)]
for f, names in (('farm-day', 'sun cloud kite martin bumble clover'), ('weather', 'rain rainbow dawn moon star puff')):
    t = islands(f'hang/{f}.png'); names = names.split(); assert len(t) == 6, (f, len(t)); out += [(n, im, 0.66) for n, im in zip(names, t) if n in ('cloud', 'kite', 'martin', 'bumble', 'clover', 'rain', 'rainbow', 'puff')]
pack('life_v1', 2048, out)
for w, f in (('groundworks', 'site'), ('pipeworks', 'pipes'), ('grove', 'forest'), ('nightshift', 'night'), ('farm', 'farm')):
    im = cut(f'prizes/gate-{f}.png'); im = im.resize((round(im.width * 960 / im.height), 960), Image.LANCZOS); im.save(f'{A}gate_{w}_v1.webp', quality=88, method=6)
    a = np.array(im); col = a[:, im.width // 2]; pale = (col[:, 3] > 200) & (col[:, 0] > 225) & (col[:, 1] > 210) & (col[:, 2] > 180); ys = np.nonzero(pale[:480])[0]
    print(f"  {w}: {{ art: 'gate_{w}', w: {round(5.18 * im.width / 960, 2)}, share: 960 / {im.width}, sign: {round(1 - (ys.min() + ys.max()) / 2 / 960, 3)} }},")
