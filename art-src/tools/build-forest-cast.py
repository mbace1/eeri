# EERI: the six animals of the forest, packed into one sheet. Run from the root of the repo with
# the delivery folder as argument. Prints the table js/farm-cast.js holds (FOREST).
import sys
from PIL import Image
SRC, W, PAD, K = sys.argv[1].rstrip('/') + '/animals/', 2048, 8, 0.72
BOX = {
    'moose': dict(Body=(42, 131, 343, 364), Head=(433, 122, 718, 372), Wink=(817, 122, 1102, 372), Talk=(1202, 122, 1487, 372), Leg=(141, 627, 241, 892), Tail=(893, 682, 1025, 838), Gift=(1205, 656, 1482, 863)),
    'bear': dict(Body=(41, 130, 344, 363), Head=(465, 143, 686, 350), Wink=(851, 143, 1070, 350), Talk=(1231, 143, 1456, 350), Leg=(143, 651, 240, 867), Tail=(911, 711, 1010, 808), Gift=(1253, 673, 1434, 844)),
    'fox': dict(Body=(42, 155, 344, 339), Head=(462, 141, 689, 354), Wink=(846, 140, 1073, 354), Talk=(1229, 139, 1460, 353), Leg=(145, 643, 238, 874), Tail=(854, 600, 1065, 919), Gift=(1280, 657, 1408, 862)),
    'hare': dict(Body=(57, 161, 327, 334), Head=(426, 138, 727, 356), Wink=(810, 138, 1111, 356), Talk=(1194, 138, 1495, 356), Leg=(127, 634, 257, 885), Hind=(492, 629, 660, 889), Tail=(885, 672, 1034, 846), Gift=(1248, 651, 1442, 867)),
    'squirrel': dict(Body=(53, 156, 332, 338), Head=(471, 119, 680, 376), Wink=(855, 119, 1064, 376), Talk=(1238, 119, 1450, 376), Leg=(143, 641, 240, 877), Tail=(809, 597, 1112, 922), Gift=(1273, 675, 1415, 843)),
    'badger': dict(Body=(42, 135, 343, 360), Head=(450, 136, 701, 359), Wink=(831, 136, 1088, 359), Talk=(1216, 135, 1473, 359), Leg=(123, 637, 260, 880), Tail=(876, 681, 1045, 838), Gift=(1234, 700, 1453, 820)),
}
ims = []
for a, parts in BOX.items():
    sheet = Image.open(f'{SRC}{a}-parts.png').convert('RGBA')
    for n, b in parts.items():
        im = sheet.crop(b); ims.append((a + n, im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)))
ims.sort(key=lambda q: -q[1].height); x = y = PAD; row = 0; at = {}
for n, im in ims:
    if x + im.width + PAD > W: x = PAD; y += row + PAD; row = 0
    at[n] = (x, y, im); x += im.width + PAD; row = max(row, im.height)
H = 0
while H < y + row + PAD: H += 256
out = Image.new('RGBA', (W, H))
for x, y, im in at.values(): out.paste(im, (x, y))
out.save('assets/2d/forest_cast_v1.webp', quality=88, method=6)
print(f'[{W}, {H}]\n' + ', '.join(f'{n}: [{x}, {y}, {im.width}, {im.height}]' for n, (x, y, im) in sorted(at.items())))
