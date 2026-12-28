# EERI: something to build, for World 1: half a house, and a girder on its hook and chain (art PR #39).
#   python3 art-src/tools/build-raise.py <delivery folder>
# Prints the rectangles for js/farm-cast.js.
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
def one(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
half = one(Image.open(SRC + 'more/site-halfhouse.png').convert('RGBA')); a = np.array(half); W, H = half.size
a[round(0.172 * H):round(0.235 * H), round(0.66 * W):round(0.735 * W)] = 0                       # the felt sun goes: somebody is going to look out of there. First its string…
todo = [(round(0.292 * H), round(0.695 * W))]                                                   # …and then all that hangs together with the middle of it
while todo:
    y, x = todo.pop()
    if a[y, x, 3] > 0: a[y, x] = 0; todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
half = Image.fromarray(a); out = [('half', half, 0.86)]
g = Image.open(SRC + 'yard/girder-hanging.png').convert('RGBA')
for n, at in (('beam', (100, 20, 1436, 490)), ('hook', (140, 510, 418, 1020)), ('chain', (622, 510, 730, 1020)), ('spread', (874, 520, 1434, 1020))):
    p = one(g.crop(at)); print(n, p.size); out.append((n, p, 0.62))
    if n == 'beam':                               # the front of it, without the rings: those stand behind his boots
        a = np.array(p.getchannel('A')) > 60; y = int(np.argmax(a.mean(1) > 0.9)); print('rings', y, 'of', p.height); out.append(('face', p.crop((0, y, p.width, p.height)), 0.62))
pack('raise_v1', 2048, out)
