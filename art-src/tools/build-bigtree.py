# EERI: the giant tree, out of the same card as everything round it (owner, 2026-12-27:
# "big tree is nice, but still looks very different from other assets"). Bark is torn strips
# of the approved stump; the moss, the shelves and the toadstools are cut from the same pictures.
import random
import numpy as np
from PIL import Image, ImageFilter, ImageOps
A = 'assets/2d/'; random.seed(7)
st, tu = (Image.open(A + n).convert('RGBA') for n in ('world3_stump_clearing_lib_v1.webp', 'world3_log_tunnel_lib_v1.webp'))
W, H = 1024, 1024
bark = Image.new('RGB', (W, H), '#4a2b20')
src = [(640, 578, 692, 772), (600, 676, 690, 780), (612, 600, 676, 772)]
def strip(w):                                             # one long torn strip, patches end to end, turned over so they join
    b = random.choice(src); p = st.crop(b).convert('RGB'); k = w / p.width * random.uniform(.95, 1.15); p = p.resize((w, max(60, round(p.height * k))), Image.LANCZOS)
    if random.random() < .5: p = ImageOps.mirror(p)
    s = Image.new('RGB', (w, H)); y = 0; f = False
    while y < H: s.paste(ImageOps.flip(p) if f else p, (0, y)); y += p.height; f = not f
    v = random.uniform(.82, 1.16); return s.point(lambda q: min(255, int(q * v)))
def torn(w):                                              # its outline
    m = np.zeros((H, w), 'uint8'); l = np.cumsum(np.random.default_rng(random.randrange(9**6)).normal(0, 1.0, H)); r = np.cumsum(np.random.default_rng(random.randrange(9**6)).normal(0, 1.0, H))
    ramp = np.linspace(0, 1, H); l, r = l - ramp * l[-1], r - ramp * r[-1]; l, r = 7 + 5 * np.tanh(l / 9), w - 7 + 5 * np.tanh(r / 9); x = np.arange(w)
    for y in range(H): m[y] = ((x >= l[y]) & (x <= r[y])) * 255
    return Image.fromarray(m)
xs = list(range(-20, W, 62)); random.shuffle(xs)
for x in xs:
    w = random.randrange(78, 118); s, m = strip(w), torn(w)
    for ox in (0, W, -W):
        if x + ox > W or x + ox + w < 0: continue
        sh = Image.new('L', (W, H)); sh.paste(m, (x + ox + 6, 4)); bark.paste('#24130d', (0, 0), sh.filter(ImageFilter.GaussianBlur(6)).point(lambda q: int(q * .8)))
        rim = Image.new('L', (W, H)); rim.paste(m, (x + ox - 3, 0)); bark.paste('#a87450', (0, 0), rim)      # the pale torn edge
        bark.paste(s, (x + ox, 0), m)
bark.save(A + 'bark_v1.webp', quality=86, method=6)
def cut(im, box, test):
    c = np.array(im.crop(box)).astype(float); r, g, b, a = (c[..., i] for i in range(4)); m = Image.fromarray(((test(r, g, b) & (a > 60)) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(3))
    c[..., 3] = np.array(m.filter(ImageFilter.GaussianBlur(.8))); o = Image.fromarray(c.astype('uint8')); return o.crop(o.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox())
green = lambda r, g, b: (g > r * 1.06) & (g > b * 1.2) & (g > 50)
P = {'shelf': cut(st, (452, 548, 626, 668), lambda r, g, b: (r > 150) & (r > b * 1.25)), 'moss': cut(st, (624, 440, 842, 650), green), 'drip': cut(tu, (180, 285, 440, 374), green), 'hang': cut(tu, (440, 285, 560, 470), green),
     'lump': cut(tu, (455, 650, 580, 860), green), 'toad': cut(st, (436, 760, 566, 896), lambda r, g, b: (r > 140) & (r > b * 1.12)), 'pair': cut(tu, (480, 205, 584, 292), lambda r, g, b: (r > 140) & (r > g * 1.05)), 'leaves': cut(tu, (60, 180, 250, 268), green)}
sheet = Image.new('RGBA', (1024, 512)); x = y = 8; row = 0; at = {}
for n, im in sorted(P.items(), key=lambda q: -q[1].height):
    im = im.resize((round(im.width * 1.3), round(im.height * 1.3)), Image.LANCZOS)
    if x + im.width + 8 > 1024: x, y, row = 8, y + row + 8, 0
    sheet.paste(im, (x, y)); at[n] = [x, y, im.width, im.height]; x += im.width + 8; row = max(row, im.height)
sheet.save(A + 'bigtree_v1.webp', quality=90, method=6); print(at)
