# EERI: one kind of tree. The felt trees are the good ones (owner, 2026-12-27), so the trees
# that DO something in World 3 (fall, or get climbed through) are cut from the same three pictures.
from PIL import Image, ImageFilter
import numpy as np
A = 'assets/2d/'
def load(n):
    im = np.array(Image.open(A + n).convert('RGBA')).astype(float); r, g, b, a = (im[..., i] for i in range(4))
    bad = (r > g * 1.25) & (r > 60) & (r > b * 1.35) & (g < 70)          # what is left of the red background
    im[..., 3][bad] = 0; return im
def cut(im, box): return im[box[1]:box[3], box[0]:box[2]].copy()
def tint(im, k):
    v = im[..., :3].mean(-1, keepdims=True); im[..., :3] = np.clip(v / max(1, np.percentile(v[im[..., 3] > 200], 80)) * np.array(k) * 1.02, 0, 255); return im
def trim(im):
    a = im[..., 3] > 40; ys, xs = np.where(a); return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
birch, oak = load('world3_tree_birch_v1.webp'), load('world3_tree_oak_v1.webp')
crown = cut(birch, (0, 0, 455, 385)); leaf = crown[..., 2] < crown[..., 1] * 0.72
gold = tint(crown.copy(), (255, 186, 44)); crown[..., :3] = np.where(leaf[..., None], gold[..., :3], crown[..., :3])
bark = cut(birch, (213, 455, 249, 775))
light = cut(oak, (118, 0, 612, 178)); ok = (light[..., 3] > 40) & (light[..., 1] > light[..., 2] * 1.22) & (light[..., 1] > light[..., 0] * 1.12)
for q in range(light.shape[1]):                                          # down each column, as far as the light green goes
    col = ok[:, q]; top = int(np.argmax(col)); end = next((k for k in range(top, len(col)) if not col[k:k + 5].any()), len(col))
    light[:top, q, 3] = 0; light[end:, q, 3] = 0
light[..., 3] *= np.array(Image.fromarray((light[..., 3] > 40).astype('uint8') * 255).filter(ImageFilter.MedianFilter(9))) > 127
light[:, :24, 3] = 0; light[:, -26:, 3] = 0; cap = trim(light)
shade = lambda im, k: np.concatenate([np.clip(im[..., :3] * np.array(k), 0, 255), im[..., 3:]], -1)
P = {'birch': trim(crown),
     'cap': cap, 'capMid': shade(cap, (.62, .84, .74)), 'capDark': shade(cap, (.30, .66, .62)),
     'wood': trim(cut(oak, (322, 590, 432, 900)))}
W, x, y, row, at = 1024, 8, 8, 0, {}
sheet = Image.new('RGBA', (W, 1024))
for n, im in sorted(P.items(), key=lambda q: -q[1].shape[0]):
    im = Image.fromarray(im.astype('uint8'))
    if x + im.width + 8 > W: x, y, row = 8, y + row + 8, 0
    sheet.paste(im, (x, y)); at[n] = [x, y, im.width, im.height]; x += im.width + 8; row = max(row, im.height)
sheet.save(A + 'trees_v1.webp', quality=90, method=6); print(at)
# the bark goes round a trunk, so it is its own picture, mirrored to join
b = Image.fromarray(bark.astype('uint8')).convert('RGB').resize((128, 1024), Image.LANCZOS); t = Image.new('RGB', (256, 1024)); t.paste(b, (0, 0)); t.paste(b.transpose(Image.FLIP_LEFT_RIGHT), (128, 0)); t.save(A + 'birchbark_v1.webp', quality=88, method=6)
