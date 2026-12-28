#!/usr/bin/env python3
"""ADE, the second player: assets/3d/ade_v1.glb out of assets/3d/eeri_v5.glb.

She has his height, his build and his skeleton (so every pose in js/acting.js is hers too),
and nothing else of his: the head is made here, the hair is made here, and the clothes are
painted afresh by WHERE a point is on the body, so no seam of his old picture shows.
The look is the owner's pick, number 1 in art-src/farm-world/delivery/ade/looks.png, and
the picture on her shirt is taken from that drawing.   python3 art-src/tools/build-ade.py
"""
import io, json, math, os, struct
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
SRC, OUT = ROOT + '/assets/3d/eeri_v5.glb', ROOT + '/assets/3d/ade_v1.glb'
LOOK = Image.open(ROOT + '/art-src/farm-world/delivery/ade/looks.png').convert('RGB')
rng = np.random.default_rng(6)
SKIN, SKIN_LIT, SKIN_DK = (163, 104, 66), (188, 127, 86), (122, 73, 45)
CREAM, VIOLET, VIOLET_DK, TEAL, TEAL_DK = (250, 238, 214), (104, 72, 148), (80, 54, 118), (52, 158, 146), (36, 118, 110)
HAIR, HAIR_LIT, HAIR_DK, CORAL, LILAC, INK = (58, 43, 38), (104, 80, 68), (34, 25, 22), (244, 112, 108), (190, 172, 208), (26, 22, 24)

# ---- his model, read -------------------------------------------------------------
raw = open(SRC, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + n]); BIN = raw[28 + n:]
TYPE = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
SIZE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def read(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = np.dtype(TYPE[a['componentType']]); c = SIZE[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or c * t.itemsize
    r = np.frombuffer(BIN, np.uint8)[o + np.arange(a['count'])[:, None] * st + np.arange(c * t.itemsize)[None]].copy().view(t).reshape(a['count'], c)
    return r.astype(np.float32) / np.iinfo(t).max if a.get('normalized') else r
prim = J['meshes'][0]['primitives'][0]; A = prim['attributes']
P, N, U, Jo, We = [read(A[k]) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')]; F = read(prim['indices']).reshape(-1, 3).astype(int)
bones = [J['nodes'][x]['name'] for x in J['skins'][0]['joints']]; HEAD, NECK = bones.index('Head'), bones.index('neck')
dom = Jo[np.arange(len(P)), We.argmax(1)]

# ---- the picture she wears: 2048 x 1024. Left half his body's old layout, right half the head and the hair
W, H = 2048, 1024
tex = np.zeros((H, W, 3), np.float32); tex[:] = SKIN; done = np.zeros((H, W), bool)
mixc = lambda a, b, k: np.asarray(a, np.float32) * (1 - k) + np.asarray(b, np.float32) * k
step = lambda lo, hi, v: np.clip((v - lo) / (hi - lo), 0, 1)

look = np.asarray(LOOK, np.float32)
def shirt(x, y):                                                       # the rocket, off the drawing
    px, py = 850 + x * 330, 692 - (y + 1) * 330; x0, y0 = np.floor(px).astype(int), np.floor(py).astype(int); fx, fy = (px - x0)[:, None], (py - y0)[:, None]
    g = lambda a, b: look[np.clip(b, 0, 723), np.clip(a, 0, 2171)]
    c = (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
    sat = c.max(1) - c.min(1); warm = np.abs(c[:, 0] - c[:, 2] - (c.max(1) * 0.16)); dark = c.max(1) < 150
    k = np.where((warm > 34) | dark, 1, step(20, 34, warm)) * ((np.abs(x) < 0.112) & (y < 0.012) & (y > -0.285))
    return np.clip(c * 1.12, 0, 255), k[:, None].astype(np.float32)

def dress(p, bone):
    """The colour of a point of the body, by where it is"""
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(x); c = np.tile(np.asarray(CREAM, np.float32), (len(p), 1))
    arm = np.isin(bone, [bones.index(b) for b in bones if 'Arm' in b or 'Hand' in b]); limb = ax > 0.405
    c = np.where((y > 0.085)[:, None] & ~limb[:, None], mixc(CREAM, (232, 214, 184), 1), c)          # the collar
    art, k = shirt(x, y); k = k * ((z > 0) & ~limb)[:, None]; c = c * (1 - k) + art * k
    sx = 0.15 + (0.08 - y) * 0.08; d = np.abs(ax - sx); strap = (d < 0.042) & ~limb & (y > -0.32) & (y < 0.2) & ~(arm & (ax > 0.24))
    c = np.where(strap[:, None], np.where((d > 0.034)[:, None], VIOLET_DK, VIOLET), c)
    legs = (y < -0.30) & ~limb; c = np.where(legs[:, None], VIOLET, c)
    c = np.where((legs & (np.abs(y + 0.378) < 0.006))[:, None], VIOLET_DK, c); c = np.where((legs & (np.abs(y + 0.304) < 0.005))[:, None], VIOLET_DK, c)
    pocket = legs & (np.abs(y + 0.40 + (ax - 0.16) * 0.5) < 0.006) & (ax > 0.13) & (z > 0) & (y < -0.38); c = np.where(pocket[:, None], VIOLET_DK, c)
    c = np.where((legs & (ax < 0.006) & (y < -0.38))[:, None], mixc(VIOLET, VIOLET_DK, 0.6), c)
    boot = (y < -0.808) & ~limb; c = np.where(boot[:, None], TEAL, c)
    c = np.where((boot & (y < -0.968))[:, None], TEAL_DK, c); c = np.where((boot & (np.abs(y + 0.845) < 0.006))[:, None], TEAL_DK, c)
    c = np.where(limb[:, None], np.where((ax > 0.432)[:, None], SKIN, np.asarray(CREAM) * 0.94), c)
    return c

body = F[~(dom[F] == HEAD).any(1)]
hw = W // 2
for t in body:                                                          # every bit of the old picture, painted again
    uv = U[t] * [hw, H] - 0.5; lo = np.maximum(np.floor(uv.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(uv.max(0)).astype(int) + 2, [hw, H])
    if (hi <= lo).any(): continue
    gx, gy = np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1])); a, b, c = uv; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(den) < 1e-9: continue
    l0 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / den; l1 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den; l = np.stack([l0, l1, 1 - l0 - l1], -1)
    near = l.min(-1); ok = (near > -1.2 * math.sqrt(2 / max(abs(den), 1e-3)) / 1) & (near > -0.9); first = (near < -1e-4) & done[gy, gx]; ok &= ~first
    if not ok.any(): continue
    q = np.clip(l[ok], 0, 1); q /= q.sum(1, keepdims=True); tex[gy[ok], gx[ok]] = dress(q @ P[t], np.full(len(q), dom[t[0]])); done[gy[near > -1e-4], gx[near > -1e-4]] = True

V = {'p': [], 'n': [], 'u': [], 'j': [], 'w': []}; tris = []; count = 0
def add(p, nn, u, f, j, w):
    global count
    V['p'].append(p); V['n'].append(nn); V['u'].append(u); V['j'].append(j); V['w'].append(w); tris.append(np.asarray(f) + count); count += len(p)
used = np.unique(body); back = np.zeros(len(P), int); back[used] = np.arange(len(used))
add(P[used], N[used], U[used] * [0.5, 1], back[body], Jo[used], We[used])

def on(k, m): j = np.zeros((m, 4), np.uint8); j[:, 0] = k; w = np.zeros((m, 4), np.float32); w[:, 0] = 1; return j, w
def normals(p, f):
    nn = np.zeros_like(p); fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); [np.add.at(nn, f[:, k], fn) for k in range(3)]
    return nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
def ball(nu, nv, place, box, bone):
    """A closed round thing: place(direction, u, v) → points; box = its part of the picture"""
    u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); u, v = u.ravel(), v.ravel(); lon, lat = (u - 0.5) * 2 * np.pi, (0.5 - v) * np.pi
    d = np.stack([np.sin(lon) * np.cos(lat), np.sin(lat), np.cos(lon) * np.cos(lat)], 1); p = place(d); f = []
    for b in range(nv):
        for a in range(nu): i = b * (nu + 1) + a; f += [[i, i + nu + 1, i + 1], [i + 1, i + nu + 1, i + nu + 2]]
    f = np.array(f); nn = normals(p, f); g = nn.reshape(nv + 1, nu + 1, 3)          # one normal down the seam, one at each pole
    s = g[:, 0] + g[:, -1]; g[:, 0] = g[:, -1] = s; g[0] = g[0].sum(0); g[-1] = g[-1].sum(0); nn = g.reshape(-1, 3); nn = nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
    bx, by, bw, bh = box; uv = np.stack([(bx + 1 + u * (bw - 2)) / W, (by + 1 + v * (bh - 2)) / H], 1); add(p, nn, uv, f, *on(bone, len(p)))
def swatch(k): return (hw + 8 + k * 40, H - 40, 32, 32)
for k, c in enumerate([SKIN, CORAL, LILAC]): x, y, w, h = swatch(k); tex[y - 4:y + h + 4, x - 4:x + w + 4] = c

# ---- the head ---------------------------------------------------------------------
MID = np.array([0, 0.435, 0.0]); R = np.array([0.336, 0.37, 0.325])
def skull(d):
    r = R[None] * np.where(d[:, 2:3] < 0, [[1, 1, 1.12]], [[1, 1, 1]]); return MID + d * (np.abs(d / r) ** 2.3).sum(1, keepdims=True) ** (-1 / 2.3)
def wave(p, f, seed):                                                     # a soft uneven number for a point
    r = np.random.default_rng(seed); s = 0
    for _ in range(5): s = s + np.sin(p @ (r.normal(size=3) * f) + r.uniform(0, 6.28))
    return s / 5
def hairy(p):
    """How far inside the hair a point of the head is: over 0 is hair"""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; front = 0.355 + 0.268 * np.sqrt(np.clip(1 - (x / 0.327) ** 2, 0, 1)); nape = 0.215 + 0.03 * np.cos(p[:, 0] * 9)
    k = step(-0.03, 0.09, z + (x > 0.30) * 0 ); k = k * k * (3 - 2 * k); return y - (front * k + nape * (1 - k)) + 0.006 * wave(p, 60, 3)
def parted(p): return (np.abs(p[:, 0]) - 0.0085 - 0.002 * wave(p, 30, 5)) + 0.05 * step(-0.05, -0.24, p[:, 2]) + 10 * (p[:, 1] < 0.55)
def head(d):
    p = skull(d); h = hairy(p); t = 0.030 * np.sqrt(step(0, 0.055, h)) * step(-0.002, 0.026, parted(p)); q = p + d * t[:, None]
    nose = np.exp(-(((p[:, 0]) / 0.034) ** 2 + ((p[:, 1] - 0.297) / 0.028) ** 2)) * (p[:, 2] > 0); q[:, 2] += nose * 0.036; return q
HB = (hw, 0, 1024, 512); ball(112, 72, head, HB, HEAD)
u, v = np.meshgrid((np.arange(1024) + 0.0) / 1022, (np.arange(512) + 0.0) / 510); lon, lat = (u.ravel() - 0.5) * 2 * np.pi, (0.5 - v.ravel()) * np.pi
d = np.stack([np.sin(lon) * np.cos(lat), np.sin(lat), np.cos(lon) * np.cos(lat)], 1); p = skull(d); face = np.tile(np.asarray(SKIN, np.float32), (len(p), 1)); front = p[:, 2] > 0.05
lit = np.exp(-((p[:, 0] / 0.2) ** 2 + ((p[:, 1] - 0.50) / 0.13) ** 2)) * front; face = face * (1 - lit[:, None] * 0.55) + np.asarray(SKIN_LIT) * lit[:, None] * 0.55
under = step(0.24, 0.10, p[:, 1]); face = face * (1 - 0.35 * under[:, None]) + np.asarray(SKIN_DK) * 0.35 * under[:, None]
for s in (-1, 1): cheek = np.exp(-(((p[:, 0] - s * 0.235) / 0.05) ** 2 + ((p[:, 1] - 0.235) / 0.04) ** 2)) * front; face = face * (1 - cheek[:, None] * 0.34) + np.asarray((222, 112, 92)) * cheek[:, None] * 0.34
def spot(cx, cy, rx, ry, colour, soft=0.004):
    global face
    r = np.hypot((p[:, 0] - cx) / rx, (p[:, 1] - cy) / ry); k = (step(1 + soft / rx, 1 - soft / rx, r) * front)[:, None]; face = face * (1 - k) + np.asarray(colour) * k
for s in (-1, 1): spot(s * 0.174, 0.350, 0.073, 0.073, SKIN_DK); spot(s * 0.174, 0.352, 0.070, 0.070, (252, 250, 246)); spot(s * 0.166, 0.352, 0.054, 0.058, INK); spot(s * 0.166 + 0.018, 0.374, 0.014, 0.014, (255, 255, 255))
spot(0.004, 0.305, 0.012, 0.010, SKIN_LIT, 0.01)
mouth = 0.205 + 6.5 * p[:, 0] ** 2; m = (step(0.0085, 0.0045, np.abs(p[:, 1] - mouth)) * (np.abs(p[:, 0]) < 0.052) * front)[:, None]; face = face * (1 - m) + np.asarray((74, 36, 28)) * m
# …and the hair on it: short strokes, combed toward the two puffs, thinning out to the skin at the edge
def strokes(w, h, many, size, bend, dark, base, flow=None, seed=1):
    r = np.random.default_rng(seed); im = Image.new('RGB', (w * 2, h * 2), base); dr = ImageDraw.Draw(im)
    for _ in range(many):
        x, y = r.uniform(0, w * 2), r.uniform(0, h * 2); a = flow(x / 2, y / 2) + r.normal() * 0.5 if flow else r.uniform(0, 6.28); k = r.uniform(); c = tuple(int(v) for v in (mixc(base, HAIR_LIT, k * 0.9) if r.uniform() > dark else mixc(base, HAIR_DK, k)))
        pts = [(x, y)]; b = r.choice([-1, 1]) * bend * r.uniform(0.5, 1.3)
        for _ in range(7): x += math.cos(a) * size; y += math.sin(a) * size; a += b; pts.append((x, y))
        for ox in (-w * 2, 0, w * 2): dr.line([(q + ox, s) for q, s in pts], fill=c, width=int(r.integers(2, 5)), joint='curve')
    return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32)
def comb(x, y):
    s = 1 if (x % 1024) > 512 else -1; tx, ty = 512 + s * 215, 175; return math.atan2(ty - y, tx - x)
locks = strokes(1024, 512, 15000, 5, 0.10, 0.5, HAIR, comb, 2).reshape(-1, 3)
h = hairy(p); edge = h + 0.012 * wave(p, 170, 8); k = (step(-0.004, 0.010, edge) * step(-0.001, 0.004, parted(p)))[:, None]; rim = (step(0.05, 0.0, h) * 0.25)[:, None]
face = face * (1 - k) + (locks * (1 - rim) + np.asarray(HAIR_DK) * rim) * k; tex[0:512, hw:hw + 1024] = face.reshape(512, 1024, 3)

# ---- ears, neck, puffs, bands, buttons -----------------------------------------------
for s in (-1, 1): ball(20, 14, lambda d: np.array([s * 0.338, 0.318, -0.005]) + d * [0.034, 0.060, 0.042], swatch(0), HEAD)
ball(20, 10, lambda d: np.array([0, 0.06, 0.0]) + d * [0.150, 0.095, 0.150], swatch(0), NECK)
cells = rng.normal(size=(150, 3)); cells /= np.linalg.norm(cells, axis=1, keepdims=True)
def curls(d, seed):                                                       # round tufts, pushed out, with dents between
    c = np.roll(cells, seed, 0) * [1, 1, 1 if seed else -1]; a = np.sort(np.arccos(np.clip(d @ c.T, -1, 1)), 1); return np.clip(1 - (a[:, 0] / 0.26) ** 2, 0, 1)
PUFF = [(hw, 512, 460, 440), (hw + 500, 512, 460, 440)]
for i, s in enumerate((-1, 1)):
    mid = np.array([s * 0.392, 0.742, -0.03]); shape = lambda d: 0.212 * (0.93 + 0.10 * curls(d, i * 7) + 0.022 * wave(d, 7, 20 + i))
    ball(56, 40, lambda d: mid + d * [1.0, 1.0, 0.95] * shape(d)[:, None], PUFF[i], HEAD)
    x, y, w, hh = PUFF[i]; pu, pv = np.meshgrid(np.arange(w) / (w - 2), np.arange(hh) / (hh - 2)); lo, la = (pu.ravel() - 0.5) * 2 * np.pi, (0.5 - pv.ravel()) * np.pi
    dd = np.stack([np.sin(lo) * np.cos(la), np.sin(la), np.cos(lo) * np.cos(la)], 1); deep = curls(dd, i * 7)[:, None]; coil = strokes(w, hh, 9000, 3.4, 0.75, 0.42, HAIR, None, 30 + i).reshape(-1, 3)
    tex[y:y + hh, x:x + w] = (coil * (0.52 + 0.62 * deep)).reshape(hh, w, 3)
    ax = mid - (MID + [0, 0.06, 0]); L = np.linalg.norm(ax); ax = ax / L; e1 = np.cross(ax, [0, 0, 1.0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); at = mid - ax * 0.158       # the band
    nu, nv, big, wide, thick = 36, 12, 0.150, 0.040, 0.030; pp, nn, f = [], [], []
    for a in range(nu + 1):
        for b in range(nv + 1):
            A1, B1 = a / nu * 2 * np.pi, b / nv * 2 * np.pi; out = e1 * math.cos(A1) + e2 * math.sin(A1) * 1.05; pp.append(at + out * (big + thick * math.cos(B1)) + ax * wide * math.sin(B1)); q = out * math.cos(B1) / thick + ax * math.sin(B1) / wide; nn.append(q / np.linalg.norm(q))
            if a < nu and b < nv: o = a * (nv + 1) + b; f += [[o, o + nv + 1, o + 1], [o + 1, o + nv + 1, o + nv + 2]]
    pp, nn, f = np.array(pp), np.array(nn), np.array(f); t0 = np.cross(pp[f[0, 1]] - pp[f[0, 0]], pp[f[0, 2]] - pp[f[0, 0]]); f = f if t0 @ nn[f[0, 0]] > 0 else f[:, ::-1]; x, y, w, hh = swatch(1); add(pp, nn, np.tile([(x + 16) / W, (y + 16) / H], (len(pp), 1)), f, *on(HEAD, len(pp)))
for s in (-1, 1):
    q = np.where(P[:, 2] > 0.05, np.hypot(P[:, 0] - s * 0.18, P[:, 1] + 0.335), 9); i = q.argmin(); c = np.array([s * 0.18, -0.335, P[i, 2] + 0.004]); ball(16, 10, lambda d: c + d * [0.034, 0.034, 0.018], swatch(2), 0); V['j'][-1][:] = Jo[i]; V['w'][-1][:] = We[i]

# ---- written out, as small as his ------------------------------------------------------
for _ in range(10):                                                     # colour runs a little past every edge
    grow = np.zeros_like(tex[:, :hw]); c = np.zeros((H, hw)); 
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): r = np.roll(done[:, :hw], (dy, dx), (0, 1)); grow += np.roll(tex[:, :hw], (dy, dx), (0, 1)) * r[..., None]; c += r
    new = ~done[:, :hw] & (c > 0); tex[:, :hw][new] = (grow[new] / c[new][:, None]); done[:, :hw] |= new
buf = io.BytesIO(); Image.fromarray(np.clip(tex, 0, 255).astype(np.uint8)).save(buf, 'WEBP', quality=88, method=6); pic = buf.getvalue()
p, nn, u, jo, w = [np.concatenate(V[k]) for k in 'pnujw']; f = np.concatenate(tris).astype(np.uint16); assert len(p) < 65536 and np.abs(p).max() <= 1, (len(p), np.abs(p).max())
w8 = np.round(w * 255).astype(int); w8[np.arange(len(w8)), w8.argmax(1)] += 255 - w8.sum(1)
q = lambda a, t: np.round(a * np.iinfo(t).max).astype(t); pad4 = lambda a: np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1); ibm = read(J['skins'][0]['inverseBindMatrices']).astype('<f4')
parts = [(pic, None), (f.tobytes(), 34963), (pad4(q(p, np.int16)).tobytes(), 34962), (pad4(q(nn, np.int16)).tobytes(), 34962), (q(np.clip(u, 0, 1), np.uint16).tobytes(), 34962), (jo.astype(np.uint8).tobytes(), 34962), (w8.astype(np.uint8).tobytes(), 34962), (ibm.tobytes(), None)]
views, blob = [], b''
for d, target in parts:
    blob += b'\0' * (-len(blob) % 4); v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(d)}; blob += d
    if target: v['target'] = target
    views.append(v)
views[2]['byteStride'] = views[3]['byteStride'] = 8; m = len(p); qp = q(p, np.int16)
acc = [dict(bufferView=1, componentType=5123, type='SCALAR', count=int(f.size)), dict(bufferView=2, componentType=5122, normalized=True, type='VEC3', count=m, min=qp.min(0).tolist(), max=qp.max(0).tolist()), dict(bufferView=3, componentType=5122, normalized=True, type='VEC3', count=m),
       dict(bufferView=4, componentType=5123, normalized=True, type='VEC2', count=m), dict(bufferView=5, componentType=5121, type='VEC4', count=m), dict(bufferView=6, componentType=5121, normalized=True, type='VEC4', count=m), dict(bufferView=7, componentType=5126, type='MAT4', count=len(ibm))]
skin = {**J['skins'][0], 'inverseBindMatrices': 6}; nodes = [{k: v for k, v in nd.items() if k != 'extras'} for nd in J['nodes']]
out = dict(asset={'version': '2.0', 'generator': 'art-src/tools/build-ade.py'}, scene=0, scenes=J['scenes'], nodes=nodes, skins=[skin], extensionsUsed=J['extensionsUsed'], extensionsRequired=J['extensionsRequired'], samplers=J['samplers'], images=[{'mimeType': 'image/webp', 'bufferView': 0}], textures=J['textures'], materials=J['materials'],
           meshes=[{'name': 'ade', 'primitives': [{'attributes': {'POSITION': 1, 'NORMAL': 2, 'TEXCOORD_0': 3, 'JOINTS_0': 4, 'WEIGHTS_0': 5}, 'indices': 0, 'material': 0}]}], accessors=acc, bufferViews=views, buffers=[{'byteLength': len(blob) + (-len(blob) % 4)}])
js = json.dumps(out, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); blob += b'\0' * (-len(blob) % 4)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(blob)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
print('ade_v1.glb', len(p), 'points', len(f), 'triangles', os.path.getsize(OUT) // 1024, 'KB')
if os.environ.get('LOOK'): Image.fromarray(np.clip(tex, 0, 255).astype(np.uint8)).save(os.environ['LOOK'])
