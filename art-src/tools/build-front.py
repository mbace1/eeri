# EERI: what stands close to the lens (js/front.js), and what is in the farmhouse.
# Everything here is cut from approved pictures. Run after build-farm-cast.py, same argument.
import sys, importlib.util
from PIL import Image
SRC = sys.argv[1].rstrip('/') + '/'; A = 'assets/2d/'
sys.path.insert(0, 'art-src/tools')
def pack(out, W, pieces, pad=8):
    ims = []
    for name, f, box, k in pieces:
        im = Image.open(f).convert('RGBA'); im = im.crop(box) if box else im
        im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); ims.append((name, im))
    ims.sort(key=lambda q: -q[1].height); x = y = pad; row = 0; at = {}
    for n, im in ims:
        if x + im.width + pad > W: x = pad; y += row + pad; row = 0
        at[n] = (x, y, im); x += im.width + pad; row = max(row, im.height)
    H = 1
    while H < y + row + pad: H *= 2
    s = Image.new('RGBA', (W, H))
    for x, y, im in at.values(): s.paste(im, (x, y))
    s.save(A + out + '.webp', quality=88, method=6)
    print(f"{out}: size [{W}, {H}]\n  " + ', '.join(f"{n}: [{x}, {y}, {im.width}, {im.height}]" for n, (x, y, im) in sorted(at.items())))
pa, pb, yd, bd, lv = A + 'pipeworks_near_a_v3.webp', A + 'pipeworks_near_b_v3.webp', SRC + 'farm/yard-things.png', SRC + 'inside/bedroom-things.png', SRC + 'inside/livingroom-things.png'
pack('front_v1', 2048, [
    ('planks', A + 'world1_plank_stack_lib_v1.webp', None, .62), ('sawhorse', A + 'world1_sawhorse_lib_v1.webp', None, .68), ('studs', A + 'world1_stud_frame_lib_v1.webp', None, .8), ('barrow', A + 'world1_wheelbarrow_lib_v1.webp', None, .72),
    ('brash', A + 'world3_brash_pile_lib_v1.webp', None, .62), ('log', A + 'world3_felled_log_lib_v1.webp', None, .6), ('fern', A + 'world3_fern_clump_lib_v1.webp', None, .56), ('stump', A + 'world3_stump_clearing_lib_v1.webp', None, .52),
    ('cargo', A + 'world4_cargo_v1.webp', (180, 0, 960, 630), .62),
    ('pipes', pa, (2550, 20, 2915, 298), 1.4), ('valve', pa, (1045, 35, 1155, 298), 1.4), ('grate', pa, (570, 180, 692, 298), 1.4), ('pump', pa, (1555, 95, 1980, 298), 1.25),
    ('bale', SRC + 'scenery/near-bale-round.png', None, .4), ('fence', SRC + 'scenery/near-fence.png', None, .32), ('stack', SRC + 'scenery/mid-haystack.png', None, .3), ('roses', yd, (824, 648, 1096, 888), 1.1), ('can', yd, (64, 648, 320, 888), 1), ('boots', yd, (1216, 176, 1472, 336), 1), ('post', yd, (888, 120, 1032, 392), 1.2), ('gate', yd, (444, 636, 708, 896), 1.1)])
pack('farm_home_v1', 1024, [
    ('bed', bd, (48, 152, 336, 360), .75), ('bunk', bd, (820, 120, 1100, 392), .75), ('wardrobe', bd, (1200, 100, 1488, 412), .75), ('tractor', bd, (60, 640, 324, 896), .5), ('teddy', bd, (456, 616, 696, 916), .5), ('night', bd, (820, 632, 1100, 904), .6),
    ('sofa', lv, (24, 144, 360, 368), .75), ('fire', lv, (444, 100, 708, 408), .75), ('books', lv, (856, 96, 1064, 416), .75), ('lamp', lv, (1252, 84, 1436, 428), .75), ('piano', lv, (44, 628, 340, 908), .75), ('sheepart', lv, (448, 668, 704, 868), .6), ('yarn', lv, (844, 632, 1076, 904), .5), ('clock', lv, (1256, 588, 1428, 944), .75),
    ('bench', yd, (60, 148, 324, 364), .75), ('washing', yd, (412, 132, 740, 380), .85), ('table', yd, (1224, 648, 1464, 888), .7)])
im = Image.open(SRC + 'inside/farmhouse-front.png').convert('RGBA').crop((88, 68, 1444, 1460)); im.resize((1024, 1050), Image.LANCZOS).save(A + 'farmhouse_v1.webp', quality=88, method=6)
for n, o in (('livingroom-wall', 'livingroom'), ('bedroom-wall', 'bedroom')): Image.open(SRC + f'inside/{n}.png').convert('RGB').resize((768, 768), Image.LANCZOS).save(f'{A}{o}_v1.webp', quality=86, method=6)
