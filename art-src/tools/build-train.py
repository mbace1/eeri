# EERI: the train that takes him from one world to the next (js/journey.js).
#   python3 art-src/tools/build-train.py <delivery folder>
# The engine as it was painted, the whole width of the sheet, and one of its wheels by
# itself: that one goes on top of the painted four, and turns.
import sys
from PIL import Image, ImageDraw
src = sys.argv[1]
im = Image.open(f'{src}/train/engine-whole.png').convert('RGBA'); im = im.crop(im.getbbox())
W, H = 1024, round(im.height * 1024 / im.width); k = im.width / 1000
sheet = Image.new('RGBA', (W, 768)); sheet.paste(im.resize((W, H), Image.LANCZOS), (0, 0))
cx, cy, r = 224.5 * k, 426 * k, 77.5 * k; q = 4
w = im.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r))).resize((200, 200), Image.LANCZOS)
m = Image.new('L', (200 * q, 200 * q)); ImageDraw.Draw(m).ellipse((q, q, 199 * q, 199 * q), fill=255); m = m.resize((200, 200), Image.LANCZOS)
w.putalpha(m); sheet.paste(w, (8, 552))
sheet.save('assets/2d/train_v1.webp', quality=90, method=6); print(sheet.size, H)
