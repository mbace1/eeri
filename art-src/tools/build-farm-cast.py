# EERI: the farm's animals and house pieces, packed. Run after build-farm.py, same argument.
# Prints the table js/farm-cast.js holds: every piece's rectangle, in the sheet's own pixels.
import sys
from PIL import Image
SRC, OUT = sys.argv[1].rstrip('/') + '/', 'assets/2d/'
def pack(out, W, pieces, pad=8):
    ims = []
    for name, f, box, k in pieces:
        im = Image.open(SRC + f + '.png').convert('RGBA').crop(box); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); ims.append((name, im))
    ims.sort(key=lambda q: -q[1].height); x = y = pad; row = 0; at = {}
    for n, im in ims:
        if x + im.width + pad > W: x = pad; y += row + pad; row = 0
        at[n] = (x, y, im); x += im.width + pad; row = max(row, im.height)
    H = 1
    while H < y + row + pad: H *= 2
    s = Image.new('RGBA', (W, H))
    for x, y, im in at.values(): s.paste(im, (x, y))
    s.save(OUT + out + '.webp', quality=88, method=6)
    print(f"{out}: size [{W}, {H}]\n  " + ', '.join(f"{n}: [{x}, {y}, {im.width}, {im.height}]" for n, (x, y, im) in sorted(at.items())))
h, s, p = 'animals/hen-parts', 'animals/sheep-parts', 'animals/piglet-parts'
pack('farm_cast_v1', 1024, [
    ('henBody', h, (84, 200, 416, 476), .7), ('henHead', h, (492, 164, 764, 460), .7), ('henWink', h, (828, 168, 1104, 460), .7), ('henTalk', h, (1172, 164, 1452, 460), .7),
    ('henLeg', h, (152, 584, 288, 824), .6), ('henTail', h, (744, 564, 1060, 852), .5), ('egg', h, (1188, 568, 1424, 856), .5),
    ('sheepBody', s, (52, 132, 496, 468), .85), ('sheepHead', s, (552, 188, 824, 412), .85), ('sheepWink', s, (880, 188, 1152, 416), .85), ('sheepTalk', s, (1208, 188, 1484, 416), .85),
    ('sheepLeg', s, (408, 624, 508, 868), .8), ('sheepTail', s, (724, 692, 864, 800), .7), ('wool', s, (920, 664, 1128, 828), .7),
    ('pigBody', p, (56, 160, 464, 484), .75), ('pigHead', p, (524, 208, 808, 444), .8), ('pigWink', p, (848, 208, 1136, 444), .8), ('pigTalk', p, (1184, 208, 1480, 444), .8),
    ('pigLeg', p, (208, 588, 332, 884), .6), ('pigTail', p, (796, 664, 1016, 816), .6)])
f, b, w, m = 'kits/farmhouse-pieces', 'kits/barn-pieces', 'farm/wall-pictures', 'farm/mud'
pack('farm_kit_v1', 1024, [
    ('door', f, (84, 136, 312, 472), .7), ('window', f, (784, 160, 1088, 448), .7), ('gingham', f, (1168, 160, 1472, 448), .7), ('flowers', f, (28, 644, 380, 896), .7),
    ('chimney', f, (804, 524, 1068, 908), .7), ('porch', f, (1092, 556, 1500, 908), .7), ('gable', b, (624, 548, 1172, 896), .7), ('rooster', b, (1216, 564, 1460, 876), .7), ('loft', b, (952, 200, 1156, 424), .7), ('hay', b, (1220, 196, 1452, 436), .7), ('bigdoor', b, (84, 160, 428, 448), .8),
    ('picTractor', w, (44, 84, 468, 432), .5), ('picSheep', w, (556, 84, 980, 432), .5), ('picSun', w, (1068, 84, 1496, 432), .5), ('picEeri', w, (44, 592, 472, 944), .5), ('picRainbow', w, (556, 592, 980, 940), .5), ('picFish', w, (1068, 592, 1496, 944), .5),
    ('mud0', m, (28, 116, 404, 484), .6), ('mud1', m, (424, 208, 840, 416), .6), ('bale', 'scenery/near-bale-round', (64, 56, 1183, 1193), .36)])
for a, o in (('barn-wall', 'barnwall'), ('barn-roof', 'barnroof'), ('farmhouse-wall', 'farmwall'), ('farmhouse-roof', 'farmroof')):
    Image.open(f'{SRC}kits/{a}.png').convert('RGB').resize((512, 512), Image.LANCZOS).save(f'{OUT}{o}_v1.webp', quality=88, method=6)
