# EERI: the farm's second six (cow, horse, goat, dog, duck, rooster) and the pieces of the new
# barn, packed into one sheet. Run from the root of the repo with the delivery folder as
# argument. Prints the table js/farm-cast.js holds (YARD).
import sys
from PIL import Image
SRC, W, PAD, K = sys.argv[1].rstrip('/'), 2048, 8, 0.72
P = ('Body', 'Head', 'Wink', 'Talk', 'Leg', 'Tail', 'Gift')
BOX = {
    'cow': [(39, 135, 349, 357), (447, 139, 705, 353), (831, 139, 1089, 357), (1215, 139, 1473, 357), (143, 643, 241, 877), (883, 635, 1037, 881), (1263, 643, 1429, 873)],
    'horse': [(39, 87, 349, 409), (439, 123, 713, 373), (823, 119, 1097, 373), (1207, 123, 1481, 373), (143, 591, 241, 925), (847, 591, 1073, 925), (1223, 675, 1465, 841)],
    'goat': [(35, 131, 349, 365), (447, 95, 705, 401), (831, 95, 1089, 401), (1211, 95, 1477, 401), (127, 615, 257, 905), (891, 679, 1029, 837), (1231, 655, 1457, 861)],
    'dog': [(39, 135, 349, 357), (455, 143, 697, 349), (835, 143, 1081, 349), (1219, 143, 1469, 349), (135, 647, 249, 873), (863, 655, 1057, 861), (1287, 703, 1401, 817)],
    'duck': [(39, 119, 349, 373), (439, 107, 713, 385), (823, 107, 1097, 385), (1203, 107, 1485, 389), (87, 623, 297, 897), (863, 663, 1061, 857), (1199, 611, 1489, 905)],
    'rooster': [(43, 131, 341, 365), (451, 91, 701, 401), (835, 91, 1085, 401), (1219, 91, 1469, 405), (127, 647, 261, 873), (819, 595, 1105, 925), (1267, 783, 1425, 869)],
}
BARN = {'lintel': (507, 163, 871, 244), 'leaf': (127, 243, 250, 432), 'nest': (1219, 195, 1453, 437), 'arch': (951, 195, 1157, 425), 'post': (95, 543, 197, 901), 'gableB': (623, 547, 1173, 897), 'vane': (1215, 563, 1465, 877), 'frill': (235, 683, 613, 769)}
ims = []
def cut(sheet, name, b):
    im = sheet.crop(b); ims.append((name, im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)))
for a, boxes in BOX.items():
    sheet = Image.open(f'{SRC}/animals/{a}-parts.png').convert('RGBA')
    for n, b in zip(P, boxes): cut(sheet, a + n, b)
sheet = Image.open(f'{SRC}/kits/barn-pieces.png').convert('RGBA')
for n, b in BARN.items(): cut(sheet, n, b)
ims.sort(key=lambda q: -q[1].height); x = y = PAD; row = 0; at = {}
for n, im in ims:
    if x + im.width + PAD > W: x = PAD; y += row + PAD; row = 0
    at[n] = (x, y, im); x += im.width + PAD; row = max(row, im.height)
H = 0
while H < y + row + PAD: H += 256
out = Image.new('RGBA', (W, H))
for x, y, im in at.values(): out.paste(im, (x, y))
out.save('assets/2d/farm_cast2_v1.webp', quality=88, method=6)
print(f'{H}|' + ', '.join(f'{n}: [{x}, {y}, {im.width}, {im.height}]' for n, (x, y, im) in sorted(at.items())))
