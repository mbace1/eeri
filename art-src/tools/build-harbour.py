# EERI: the harbour for the Pipes world: boat, fish, things that float, the lock and the waterfall (art PR #39).
#   python3 art-src/tools/build-harbour.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
out = []
def one(f):
    im = Image.open(SRC + f'water/{f}.png').convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
# the boat in two: the hull stands in front of whoever is aboard, the funnel behind them
b = one('boat'); a = np.array(b); top = next(i for i, n in enumerate((a[..., 3] > 128).sum(1)) if n > b.width * 0.8) - 2; f = Image.fromarray(a[:top]); q = np.nonzero((np.array(f)[..., 3] > 128).sum(0) > 30)[0]
f = f.crop((int(q[0]), 0, int(q[-1]) + 1, top)); f = f.crop(box(f)); a[top:top + 24, q[0] - 6:q[-1] + 8] = a[top:top + 24, q[-1] + 40:q[-1] + 40 + (q[-1] - q[0]) + 14]; h = Image.fromarray(a[top:]); print('boat', b.size, 'deck at', top, 'funnel', q[0], q[-1])
out += [('hull', h, 0.75), ('funnel', f, 0.75)]
for n, names, k in [('fish', 'gold stripy puffer turtle octopus', 0.6), ('floats', 'lily barrel ring planks duck', 0.55)]:
    t = islands(f'water/{n}.png', 900); names = names.split(); print(n, [i.size for i in t]); assert len(t) == len(names); out += [(m, im, k) for m, im in zip(names, t)]
# the lock in three: the posts, the gate that goes up, the wheel that turns
s = one('sluice'); a = np.array(s); print('sluice', s.size); Y, X = np.mgrid[:s.height, :s.width]; far = np.hypot(X - 462, Y - 170); r, g_, b_ = (a[..., k].astype(int) for k in range(3))
red = (far < 176) & (a[..., 3] > 0) & (((r > g_ * 1.7) & (r > b_ * 1.7)) | (far < 34)); w = a.copy(); w[~red] = 0; out.append(('turn', Image.fromarray(w[:346, 286:638]), 0.6))
felt = a[354:410, 416:510].copy(); a[red] = 0; stem = np.tile(felt, (5, 1, 1))[:230]; hole = a[140:370, 416:510]; m = hole[..., 3] < 250; hole[m] = stem[m]; a[:168] = 0
gate = np.zeros_like(a); m = ((X >= 200) & (X < 730) & (Y >= 500) & (Y < 1346)) | ((X >= 386) & (X < 544) & (Y >= 457) & (Y < 501)); bars = np.zeros_like(m)
for y in (562, 860, 1160): bars |= (X >= 169) & (X < 758) & (Y >= y) & (Y < y + 55)
gate[m | bars] = a[m | bars]; out.append(('gate', Image.fromarray(gate[457:1346, 169:758]), 0.6))
for y in (556, 854, 1154):
    for x0, x1 in ((160, 200), (730, 768)): a[y:y + 66, x0:x1] = a[y - 74:y - 8, x0:x1]
a[(X >= 200) & (X < 730) & (Y >= 457)] = 0; out.append(('lock', Image.fromarray(a[168:]), 0.6))
t = islands('water/waterfall-ends.png', 900); out.append(('lip', t[0], 0.6))
v = Image.open(SRC + 'water/waterfall.png').convert('RGBA'); v = v.crop((v.getbbox()[0], 0, v.getbbox()[2], v.height)); print('fall', v.size); out.append(('fall', v, 0.5))
pack('harbour_v1', 2048, out)
