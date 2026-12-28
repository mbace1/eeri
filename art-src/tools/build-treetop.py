# EERI: a village up in the trees, for the forest: the treehouse, the lookout, the hut, a mushroom shelf, a bucket on a pulley (art PR #39).
#   python3 art-src/tools/build-treetop.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
out = []
def one(f):
    im = Image.open(SRC + f'{f}.png').convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
for name, f, k in (('house', 'more/forest-treehouse', 0.78), ('tower', 'more/forest-lookout', 0.68), ('hut', 'more/forest-hut', 0.62), ('shelf', 'giant-tree/tree-shelf', 0.5)):
    p = one(f); print(name, p.size); out.append((name, p, k))
# the lift, in two: the wheel that stays, and the bucket that goes up. The rope between them is as long as it has to be, so it is made in the game
p = one('giant-tree/tree-lift'); print('lift', p.size); q = np.array(p); w = q[:440].copy(); X = np.arange(p.width); w[415:, :] = 0; b = q[800:].copy()
for n, a in (('wheel', w), ('bucket', b)): i = Image.fromarray(a); out.append((n, i.crop(box(i)), 0.6))
pack('treetop_v1', 2048, out)
