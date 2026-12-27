# EERI: the farm family in PARTS, one sheet (js/family.js).
#   python3 art-src/tools/build-family.py <delivery folder>
# Prints each part as [x, y, w, h, pin x, pin y]: the pin is where its brass pin is, in shares of the part.
import re, sys
src = open('art-src/tools/build-front2.py').read(); exec(src[:src.index('WORLDS =')])
PARTS = {   # name: (cut from the sheet, its pin on the sheet)
    'farmgirl': dict(Torso=((96, 108, 296, 428), (202, 385)), Head=((404, 96, 692, 440), (576, 305)), Wink=((792, 92, 1080, 440), (965, 304)), Talk=((1176, 96, 1460, 440), (1345, 305)),
                     Arm=((48, 608, 148, 880), (110, 634)), Mug=((252, 592, 508, 768), (320, 620)), Leg=((616, 612, 736, 884), (678, 645)), Hat=((1104, 608, 1472, 852), (1288, 730))),
    'grandma': dict(Torso=((72, 152, 340, 452), (211, 425)), Head=((412, 152, 708, 412), (578, 385)), Wink=((796, 152, 1092, 412), (962, 385)), Talk=((1172, 152, 1464, 412), (1337, 385)),
                    Arm=((76, 620, 180, 852), (146, 648)), Mug=((312, 608, 548, 772), (364, 638)), Leg=((676, 652, 780, 844), (717, 680))),
    'grandpa': dict(Torso=((64, 128, 332, 416), (200, 385)), Head=((416, 128, 712, 392), (557, 355)), Wink=((804, 128, 1104, 392), (949, 355)), Talk=((1192, 128, 1492, 392), (1336, 355)),
                    Arm=((56, 580, 164, 848), (118, 610)), Mug=((276, 564, 516, 732), (334, 595)), Leg=((620, 584, 740, 808), (687, 625)), Hat=((1116, 572, 1472, 796), (1294, 684))),
}
K, out, pins = 0.6, [], {}
for who, parts in PARTS.items():
    im = load(f'people/{who}-parts.png')
    for n, (r, p) in parts.items():
        c = im.crop(r); b = box(c); c = c.crop(b); out.append((who + n, c, K)); pins[who + n] = ((p[0] - r[0] - b[0]) / c.width, (p[1] - r[1] - b[1]) / c.height)
import io, contextlib
f = io.StringIO()
with contextlib.redirect_stdout(f): pack('family_v1', 1024, out)
print(re.sub(r'(\w+): \[(\d+), (\d+), (\d+), (\d+)\]', lambda m: f"{m[1]}: [{m[2]}, {m[3]}, {m[4]}, {m[5]}, {pins[m[1]][0]:.3f}, {pins[m[1]][1]:.3f}]", f.getvalue()))
