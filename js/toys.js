// EERI: THE TOY BOX. Machines traced off the drawings in art-src/farm-world/delivery/machines.
//
// Every one is seen from the side, so every one is drawn from the side: a drawing's own pixels
// go in, a round-cornered toy comes out, as deep as it needs to be (`drawing` below). What the
// GAME knows about a machine does not change: it turns the same joints it always has (js/rigs.js
// makes them, js/excavator.js moves them), and the toy is built round those.
//
// They are one family because they share their parts: the cab he can be seen in, the face on
// the glass, the lamp, the wheels (js/wheels.js).
import * as THREE from 'three';
import { PAL } from './palette.js?v=142';
import { craftMat, snugBox } from './craft.js?v=142';
import { buildLoaderModel, buildSkidderModel, buildPumpModel } from './rigs.js?v=142';
import { buildExcavatorModel } from './excavator.js?v=142';
import { buildCraneModel } from './crane.js?v=142';
import { buildFlattenerModel } from './flattener.js?v=142';
import { pair, chair, treads } from './wheels.js?v=142';

const RED = '#dc3a35', DEEP = '#b52b2c', CREAM = '#f3dcae', GOLD = '#efb63c', INK = '#3a3a3f', GREY = '#77787f', LAMP = '#ff8a1c', YEL = '#f3b71f', YDK = '#d08f0c', ST = '#b9bcc4', RUB = '#8b8d94';
const mats = new Map(), M = (c) => mats.get(c) || mats.set(c, craftMat(c, 'card')).get(c);
const put = (g, geo, c, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, c.isMaterial ? c : M(c)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

/** a flat shape made thick, its edges rubbed round */
function solid(g, s, d, c, z = 0, soft = 0.07) {
  const b = Math.min(soft, d / 2.2), geo = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 16 });
  geo.translate(0, 0, -d / 2 + b); return put(g, geo, c, 0, 0, z);
}
/** a shape with its corners cut round: [x, y] or [x, y, how round] */
function rounded(P, r) {
  const s = new THREE.Shape(), n = P.length, V = (k) => new THREE.Vector2(P[(k + n) % n][0], P[(k + n) % n][1]);
  for (let k = 0; k < n; k++) {
    const p = V(k), a = V(k - 1).sub(p), b = V(k + 1).sub(p), q = Math.min(P[k][2] ?? r, a.length() / 2.05, b.length() / 2.05), A = a.setLength(q).add(p), B = b.setLength(q).add(p);
    s[k ? 'lineTo' : 'moveTo'](A.x, A.y); s.quadraticCurveTo(p.x, p.y, B.x, B.y);
  }
  s.closePath(); return s;
}
/** Working in a drawing's own pixels: `mid` is what stands on the machine's middle, `ground`
 *  where it stands, and `u` of them make a tile. */
export function drawing(mid, ground, u) {
  const X = (p) => (p - mid) / u, Y = (p) => (ground - p) / u;
  const D = {
    X, Y,
    shape: (g, P, d, c, z = 0, r = 0.12, soft) => solid(g, rounded(P.map(([x, y, q]) => (q === undefined ? [X(x), Y(y)] : [X(x), Y(y), q])), r), d, c, z, soft),
    block: (g, x0, y0, x1, y1, d, c, z = 0, r = 0.12) => D.shape(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d, c, z, r),
    /** a mudguard: part of a ring round an axle */
    guard(g, x, y, r0, r1, from, to, d, c, z) { const s = new THREE.Shape(); s.absarc(X(x), Y(y), r1 / u, from, to, false); s.absarc(X(x), Y(y), r0 / u, to, from, true); s.closePath(); return solid(g, s, d, c, z); },
  };
  return D;
}
function bar(g, a, b, t, d, c, z = 0) {
  const o = put(g, new THREE.CapsuleGeometry(t / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), 6, 14), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
  o.scale.z = d / t; o.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; return o;
}
const can = (g, r, h, c, x, y, z = 0, rx = 0, r1 = r) => { const o = put(g, new THREE.CylinderGeometry(r1, r, h, 24), c, x, y, z); o.rotation.x = rx; return o; };
const pin = (g, r, d, c, x, y, z = 0) => can(g, r, d, c, x, y, z, Math.PI / 2);
const ring = (g, r, t, c, x, y, z = 0) => put(g, new THREE.TorusGeometry(r, t, 10, 28), c, x, y, z);
const pipe = (g, P, r, c) => put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), 30, r, 12), c);
/** an arm with a bend in it, lying along its bone: through these points, `t` thick */
function limb(g, P, t, d, c, z = 0) {
  const s = [], e = [], N = P.length, dir = (k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(N - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  P.forEach(([x, y], k) => { const [a, b] = dir(k); s.push([x - b * t / 2, y + a * t / 2]); e.unshift([x + b * t / 2, y - a * t / 2]); });
  const [a0, b0] = dir(0), [a1, b1] = dir(N - 1), q = t * 0.42, A = P[0], B = P[N - 1];
  s[0][0] -= a0 * q; s[0][1] -= b0 * q; e[N - 1][0] -= a0 * q; e[N - 1][1] -= b0 * q; s[N - 1][0] += a1 * q; s[N - 1][1] += b1 * q; e[0][0] += a1 * q; e[0][1] += b1 * q;
  return solid(g, rounded([...s, ...e], t * 0.5), d, c, z);
}

/** the block machine with nothing drawn on it: only its joints */
function bare(made) {
  const n = made.nodes, old = []; made.root.traverse((o) => { if (o.isMesh) old.push(o); }); for (const o of old) o.removeFromParent();
  const b = new THREE.Group(); b.position.y = -n.house.position.y; n.house.add(b); n.wheels.clear(); n.wheels.position.set(0, 0, 0); made.live = true; return { made, n, b };
}
function axles(n, D, hub, list) { const u = D.X(1) - D.X(0); for (const [x, y, r, d] of list) { const w = pair(r * u, d, hub); w.position.set(D.X(x), D.Y(y), 0); w.userData.r = r * u; n.wheels.add(w); } }

/** THE CAB. Tall enough for him, and open, so that you can see who is driving; a face on the
 *  glass, because it looks where it is going; and a lamp that goes round while nobody drives.
 *  `sill` is how high the posts start, behind and in front. */
export function cab(b, n, { back, front, sill, top, c, roof = c, wide = 1, glass = 1.86, base = GOLD, post = 0.15 }) {
  const Z = wide / 2;
  for (const z of [-Z, Z]) { bar(b, [back, sill[0]], [back + 0.06, top], post, 0.13, c, z); bar(b, [front, sill[1]], [front - 0.16, top], post, 0.13, c, z); }
  const s = new THREE.Shape(), a = back - 0.12, e = front + 0.04, h = 0.24; s.moveTo(a, top); s.lineTo(e, top); s.quadraticCurveTo(e + 0.04, top + h, e - 0.2, top + h); s.lineTo(a + 0.2, top + h); s.quadraticCurveTo(a - 0.04, top + h, a, top); solid(b, s, wide + 0.24, roof);
  // the windscreen: glass in a frame, a shine across it and a wiper (never a face)
  const pane = new THREE.Group(), G = wide - 0.18, side = Math.PI / 2; pane.position.set(front, glass, 0); pane.rotation.z = 0.08; b.add(pane);
  put(pane, new THREE.BoxGeometry(0.045, 0.62, G), c); put(pane, new THREE.BoxGeometry(0.05, 0.5, G - 0.12), '#a9d9ea', 0.006);
  for (const [z, w] of [[0.1, 0.13], [-0.09, 0.05]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.46), new THREE.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.8 })); o.rotation.set(0, side, 0.4, 'YXZ'); o.position.set(0.034, 0, z); o.userData.noShadow = true; pane.add(o); }
  put(pane, new THREE.BoxGeometry(0.02, 0.34, 0.03), '#2b2a30', 0.045, -0.1, -0.12).rotation.x = -0.7;
  const mid = (a + e) / 2; can(b, 0.2, 0.09, base, mid, top + h + 0.04);
  put(b, new THREE.CapsuleGeometry(0.14, 0.12, 8, 18), new THREE.MeshLambertMaterial({ color: LAMP, emissive: LAMP, emissiveIntensity: 0.45 }), mid, top + h + 0.18);
  if (!n) return;
  if (!n.house) { n.beacon.position.set(mid, top + h + 0.2, 0); b.add(n.beacon); return; }
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.2), new THREE.MeshBasicMaterial({ color: '#ffdc8a', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); f.position.x = 0.2; f.userData.noShadow = true;
  n.beacon.clear(); n.beacon.add(f); n.house.add(n.beacon); n.beacon.position.set(mid, top + h + 0.2 - n.house.position.y, 0);
}
/** on tracks: a belt each side, and its shoes go round */
function belts(made, x0, x1, z, h) { const n = made.nodes, t = treads(n.wheels.parent, x0, x1, z, h, RUB); n.wheels.add(...t.wheels); made.gone = 0; made.cleats = (d) => t.run(made.gone += d); }
/** where he sits, and the way up to it */
function seat(n, x, y, c) {
  n.house.add(n.seat); n.seat.position.set(x, y - n.house.position.y, 0); n.step.position.set(x + 0.32, 0.55, 0.72); const o = chair(c); o.position.set(0.04, 0.2, 0.1); n.seat.add(o);
}
/** a bent plate with ends on it, and teeth if it digs */
function scoop(g, c, side, k = 1, teeth = null) {
  const s = new THREE.Shape(); s.moveTo(-0.12, 0.42); s.quadraticCurveTo(-0.3, -0.3, 0.34, -0.36); s.lineTo(0.82, -0.36); s.lineTo(0.82, -0.29); s.lineTo(0.36, -0.27); s.quadraticCurveTo(-0.16, -0.22, -0.02, 0.42); s.closePath();
  const o = new THREE.Group(); o.scale.setScalar(k); g.add(o); const both = craftMat(c, 'balsa'); both.side = THREE.DoubleSide;
  put(o, new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 10 }), both, 0, 0, -0.75);
  const e = new THREE.Shape(); e.moveTo(-0.1, 0.42); e.quadraticCurveTo(-0.28, -0.3, 0.34, -0.36); e.lineTo(0.8, -0.36); e.closePath();
  for (const z of [-0.77, 0.73]) put(o, new THREE.ExtrudeGeometry(e, { depth: 0.04, bevelEnabled: false }), craftMat(side, 'balsa'), 0, 0, z);
  if (teeth) for (const z of [-0.6, -0.3, 0, 0.3, 0.6]) put(o, new THREE.CapsuleGeometry(0.075, 0.16, 6, 12), teeth, 0.86, -0.33, z).rotation.z = Math.PI / 2;
}

// ---- World 5: the tractor ---------------------------------------------------------------
export function buildTractorModel() {
  const { made, n, b } = bare(buildLoaderModel()), D = drawing(790, 928, 285), { X, Y } = D;

  axles(n, D, CREAM, [[519, 712, 216, 1.72], [1062, 786, 142, 1.44]]);

  // the body, back to front
  D.block(b, 430, 510, 760, 790, 0.76, DEEP); D.block(b, 720, 596, 900, 786, 0.86, RED);
  D.block(b, 878, 446, 1222, 772, 0.92, RED, 0, 0.26); D.block(b, 1212, 520, 1236, 700, 0.66, CREAM, 0, 0.05); D.block(b, 1190, 706, 1256, 800, 0.8, GOLD, 0, 0.08);
  for (const z of [-1, 1]) {
    D.guard(b, 519, 712, 230, 292, 0.32, 2.62, 0.46, RED, z * 0.62); D.guard(b, 1062, 786, 152, 200, 0.5, 2.95, 0.38, RED, z * 0.54);
    D.block(b, 742, 682, 888, 788, 0.16, GOLD, z * 0.5, 0.06);
    for (const p of [935, 982, 1029]) D.block(b, p - 9, 520, p + 9, 580, 0.03, DEEP, z * 0.465, 0.03);
  }
  // the pipe, with its lid, and the ring behind
  can(b, 0.175, 0.1, INK, X(1062), Y(438)); can(b, 0.15, 0.5, INK, X(1062), Y(360)); can(b, 0.11, 0.32, INK, X(1062), Y(256)); made.lid = bar(b, [X(1050), Y(205)], [X(1118), Y(158)], 0.09, 0.24, INK, 0);
  bar(b, [X(290), Y(655)], [X(420), Y(655)], 0.16, 0.16, GOLD, 0); const eye = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 10, 24), M(GOLD)); eye.position.set(X(248), Y(634), 0); b.add(eye);

  cab(b, n, { back: X(520), front: X(866), sill: [1.6, 1.3], top: 3.3, c: RED });

  // where he sits, and the way up to it
seat(n, -0.42, 0.98, GOLD);

  // the arms, outside the bonnet, and the scoop between them
  made.arm = { x: 0.65, y: 1.18, a: 1.35, b: 0.42 };
  n.boom.position.set(0.65, 1.18 - n.house.position.y, 0); n.stick.position.set(1.35, 0, 0); n.bucket.position.set(0.42, 0, 0);
  for (const z of [-0.62, 0.62]) {
    bar(n.boom, [0, 0], [1.35, 0], 0.2, 0.15, GOLD, z); can(n.boom, 0.17, 0.2, INK, 0, 0, z, Math.PI / 2); can(n.boom, 0.14, 0.2, INK, 1.35, 0, z, Math.PI / 2); bar(n.stick, [0, 0], [0.42, 0], 0.17, 0.13, GOLD, z);
  }
  can(n.boom, 0.06, 1.24, INK, 1.0, 0, 0, Math.PI / 2);
  scoop(n.bucket, PAL.STEEL[1], PAL.STEEL[2]);
  n.boom.rotation.z = 0.24; n.stick.rotation.z = -0.9; n.bucket.rotation.z = 0.5; made.live = true;
  return made;
}

// ---- World 3: the tree feller --------------------------------------------------------------
// Six fat wheels, a bent green arm, and on the end of it the yellow head: two jaws to hold the
// tree, two rollers to run it, and under them a saw you can see.
export function buildFellerModel() {
  const { made, n, b } = bare(buildSkidderModel()), D = drawing(475, 922, 240), { X, Y } = D, G = '#34713f', DK = '#27552f';
  axles(n, D, G, [[205, 780, 140, 1.86], [475, 780, 140, 1.86], [745, 780, 140, 1.86]]);
  D.block(b, 100, 630, 830, 790, 0.7, INK); D.block(b, 78, 588, 372, 645, 1.24, GREY, 0, 0.1);
  D.shape(b, [[90, 592], [88, 478, 0.2], [150, 420, 0.24], [350, 420], [360, 592]], 1.16, G); D.shape(b, [[165, 428], [205, 390], [344, 390], [344, 428]], 0.8, G);
  D.shape(b, [[356, 452], [442, 484, 0.1], [470, 584, 0.12], [845, 584], [845, 645], [385, 645], [356, 600]], 1.24, G);
  for (const z of [-1, 1]) for (let k = 0; k < 5; k++) D.block(b, 152 + k * 28, 476, 166 + k * 28, 566, 0.03, DK, z * 0.585, 0.03);
  cab(b, n, { back: X(352), front: X(634), sill: [1.5, 1.4], top: 3.24, c: G, glass: 1.9, base: DK, wide: 1.04 }); seat(n, 0.0, 0.98, GOLD);

  // the arm. Its two lengths are the game's; the bend is the drawing's
  made.arm = { x: 1.06, y: 1.6, a: 1.95, b: 1.2 };
  n.boom.position.set(1.06, 1.6 - n.house.position.y, 0.3); n.stick.position.set(1.95, 0, 0); n.bucket.position.set(1.2, 0, 0);
  can(b, 0.34, 0.3, G, 1.06, 1.5, 0.3);
  limb(n.boom, [[0, 0], [0.62, 0.34], [1.95, 0]], 0.4, 0.34, G); limb(n.stick, [[0, 0], [1.2, 0]], 0.34, 0.26, G);
  for (const [o, x, r, d] of [[n.boom, 0, 0.29, 0.44], [n.boom, 1.95, 0.25, 0.42], [n.stick, 1.2, 0.2, 0.36]]) { pin(o, r, d, G, x, 0); pin(o, r * 0.62, d + 0.05, DK, x, 0); }

  // the head hangs straight down from its pin
  const H = new THREE.Group(); H.rotation.z = 1.43; n.bucket.add(H); const K = drawing(1259, 312, 300);
  K.block(H, 1222, 330, 1296, 396, 0.26, G); K.shape(H, [[1206, 390], [1312, 390], [1326, 434], [1192, 434]], 0.42, YEL, 0, 0.05);
  K.block(H, 1164, 428, 1354, 540, 0.52, YEL); K.block(H, 1118, 488, 1400, 560, 0.4, YEL); for (const z of [-1, 1]) K.block(H, 1202, 474, 1322, 502, 0.03, '#a87708', z * 0.255, 0.04);
  K.block(H, 1236, 530, 1282, 690, 0.2, YEL);
  for (const x of [1200, 1322]) {                                                    // the rollers, with ribs to grip by
    const o = new THREE.Group(); o.position.set(K.X(x), K.Y(612), 0); H.add(o); can(o, 0.165, 0.47, INK, 0, 0);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = put(o, new THREE.CapsuleGeometry(0.03, 0.38, 4, 8), '#2b2b2f', Math.cos(a) * 0.165, 0, Math.sin(a) * 0.165); r.rotation.y = -a; }
  }
  K.shape(H, [[1092, 728], [1100, 690, 0.1], [1180, 664, 0.1], [1338, 664, 0.1], [1418, 690, 0.1], [1426, 728]], 0.5, '#e0661c', 0, 0.06);
  made.jaws = [1, -1].map((s) => {
    const j = new THREE.Group(); j.position.set(s * 0.475, K.Y(536), 0); H.add(j);
    const P = [[-0.14, 0.1], [0.02, 0.17], [0.13, 0.06], [0.24, -0.16], [0.285, -0.42], [0.22, -0.66], [0.1, -0.78], [0.02, -0.74], [0.1, -0.56], [0.13, -0.36], [0.07, -0.16], [-0.08, -0.08]].map(([x, y]) => new THREE.Vector2(s * x, y));
    const S = new THREE.Shape(new THREE.SplineCurve([...P, P[0]]).getPoints(60)); solid(j, S, 0.3, YEL, 0, 0.05); pin(j, 0.085, 0.36, GOLD, 0, 0.02); return j;
  });
  const tip = new THREE.Group(); tip.position.set(0, K.Y(738), 0); tip.rotation.x = 0.42; H.add(tip);                  // tipped our way, so that it is a saw
  const saw = made.saw = new THREE.Group(); tip.add(saw); can(saw, 0.5, 0.07, '#b9bcc4', 0, 0); can(saw, 0.15, 0.14, GREY, 0, 0);
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, c = can(saw, 0.095, 0.07, k % 2 ? '#c6c9d0' : '#a7aab3', Math.cos(a) * 0.49, 0, Math.sin(a) * 0.49); c.rotation.y = a; }
  n.boom.rotation.z = 0.5; n.stick.rotation.z = -1.35; n.bucket.rotation.z = -0.6; return made;
}

// ---- World 4: the wheel loader ---------------------------------------------------------------
export function buildWheelLoaderModel() {
  const { made, n, b } = bare(buildLoaderModel()), D = drawing(535, 932, 250), { X, Y } = D, O = '#ee7f1e', DK = '#c65f10';
  axles(n, D, '#a4a6ad', [[312, 744, 187, 1.86], [768, 744, 187, 1.86]]);
  D.block(b, 470, 600, 620, 790, 0.8, DK); D.shape(b, [[122, 606], [148, 452, 0.4], [206, 352, 0.4], [392, 352], [400, 640], [170, 640]], 1.12, O);
  D.shape(b, [[385, 470], [745, 470], [890, 520, 0.1], [902, 610], [600, 700], [490, 700], [385, 620]], 1.0, O);
  for (const z of [-1, 1]) {
    D.guard(b, 312, 744, 200, 252, 0.45, 2.72, 0.46, O, z * 0.66); D.guard(b, 768, 744, 200, 244, 0.62, 2.7, 0.46, O, z * 0.66);
    for (const y of [404, 433, 462]) D.block(b, 222, y - 7, 318, y + 7, 0.03, DK, z * 0.565, 0.03);
  }
  can(b, 0.17, 0.07, INK, X(306), Y(346)); pipe(b, [[X(306), Y(352), 0], [X(306), Y(300), 0], [X(296), Y(278), 0], [X(262), Y(274), 0]], 0.11, INK);
  cab(b, n, { back: X(410), front: X(735), sill: [2.0, 1.9], top: 3.42, c: O, glass: 2.32, wide: 0.98, post: 0.18 }); seat(n, -0.06, 1.16, GOLD);
  made.arm = { x: 1.0, y: 1.86, a: 1.5, b: 0.5 };
  n.boom.position.set(1.0, 1.86 - n.house.position.y, 0); n.stick.position.set(1.5, 0, 0); n.bucket.position.set(0.5, 0, 0);
  for (const z of [-0.6, 0.6]) {
    limb(n.boom, [[0, 0], [0.8, 0.2], [1.5, 0]], 0.32, 0.2, O, z); limb(n.stick, [[0, 0], [0.5, 0]], 0.28, 0.17, O, z);
    pin(n.boom, 0.26, 0.24, O, 0, 0, z); pin(n.boom, 0.15, 0.3, GOLD, 0, 0, z); pin(n.stick, 0.13, 0.26, GOLD, 0.5, 0, z);
  }
  pin(n.boom, 0.08, 1.2, INK, 1.1, 0.1); scoop(n.bucket, GREY, '#5d5e65', 1.12, '#5d5e65'); return made;
}

// ---- World 2: the pump truck -------------------------------------------------------------------
// It DRINKS. What comes out of the trench goes up behind the round window: where the water went
// is the best part of the job.
export function buildPumpTruckModel() {
  const { made, n, b } = bare(buildPumpModel()), D = drawing(905, 925, 290), { X, Y } = D, T = '#2c9d97', DK = '#1f7672', O = '#ee7a1f';
  axles(n, D, T, [[595, 768, 155, 1.62], [1110, 768, 155, 1.62]]);
  D.block(b, 420, 640, 1280, 770, 0.72, INK); D.block(b, 392, 576, 1100, 738, 0.96, GOLD); D.block(b, 1268, 648, 1425, 768, 1.2, GOLD, 0, 0.16);
  D.shape(b, [[975, 640], [990, 468], [1340, 468, 0.14], [1398, 530, 0.12], [1398, 658], [1290, 658]], 1.04, T);
  for (const z of [-1, 1]) for (const x of [595, 1110]) D.guard(b, x, 768, 166, 232, 0.12, 3.02, 0.34, GOLD, z * 0.62);
  cab(b, n, { back: X(1012), front: X(1345), sill: [1.5, 1.5], top: 3.06, c: T, glass: 1.96, wide: 1.04 }); seat(n, 0.84, 0.82, GOLD);

  // the tank, in its two cradles
  const A = new THREE.Group(); A.position.set(X(684), Y(376), 0); b.add(A); const L = 1.02, R = 0.7, q = 0.3, P = [];
  P.push([0, -L]); for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; P.push([R - q + Math.sin(a) * q, -L + q - Math.cos(a) * q]); } for (let k = 0; k <= 8; k++) { const a = k / 8 * Math.PI / 2; P.push([R - q + Math.cos(a) * q, L - q + Math.sin(a) * q]); } P.push([0, L]);
  put(A, new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 36), T).rotation.z = -Math.PI / 2;
  for (const x of [-0.72, 0.72]) { const o = put(A, new THREE.TorusGeometry(R, 0.03, 8, 40), DK, x); o.rotation.y = Math.PI / 2; }
  can(A, 0.33, 0.12, DK, 0, R + 0.02); can(A, 0.37, 0.18, T, 0, R + 0.15); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; put(A, new THREE.CapsuleGeometry(0.05, 0.1, 4, 8), T, Math.cos(a) * 0.37, R + 0.15, Math.sin(a) * 0.37); }
  for (const z of [-1, 1]) for (const x of [532, 850]) { D.shape(b, [[x - 50, 586], [x - 42, 478, 0.16], [x + 42, 478, 0.16], [x + 50, 586]], 0.22, T, z * 0.52); pin(b, 0.08, 0.06, '#b9bcc4', X(x), Y(545), z * 0.64); }
  // the window, and what is in it
  const W = new THREE.Group(); W.position.set(0, 0.06, R - 0.02); A.add(W); const r = 0.34, flat = (geo, c, z) => { const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c })); o.position.z = z; o.userData.noShadow = true; W.add(o); return o; };
  pin(W, 0.47, 0.1, CREAM, 0, 0, 0); flat(new THREE.CircleGeometry(r, 40), '#8fa3a8', 0.056); for (let k = 0; k < 4; k++) pin(W, 0.045, 0.06, '#fff1cf', Math.cos(k * Math.PI / 2) * 0.405, Math.sin(k * Math.PI / 2) * 0.405, 0.04);
  const water = flat(new THREE.CircleGeometry(r, 40), '#25b1de', 0.062), top = flat(new THREE.PlaneGeometry(1, 0.035), '#c9f3ff', 0.066), was = water.geometry.attributes.position.array.slice();
  made.fill = (k, t) => {
    const h = -r + 2 * r * Math.min(0.9, k * 0.86) + (k > 0.02 ? Math.sin(t * 6) * 0.012 : 0), half = Math.sqrt(Math.max(0, r * r - h * h)), V = water.geometry.attributes.position;
    for (let i = 0; i < V.count; i++) { const x = was[i * 3], y = was[i * 3 + 1]; if (y > h) V.setXY(i, Math.max(-half, Math.min(half, x)), h); else V.setXY(i, x, y); }
    V.needsUpdate = true; top.scale.x = half * 2; top.position.y = h; top.visible = water.visible = k > 0.02; A.scale.set(1, 1 + 0.05 * k, 1 + 0.05 * k);
  };
  made.fill(0, 0); made.tank = A; made.milk = [water, top];

  // the hose: a valve with a wheel to turn, ribs on a soft arm, and a lump that goes up it with every gulp
  made.arm = { x: 1.62, y: 1.42, a: 1.35, b: 1.35 };
  n.boom.position.set(1.62, 1.42 - n.house.position.y, 0); n.stick.position.set(1.35, 0, 0); n.bucket.position.set(1.35, 0, 0);
  put(b, new THREE.SphereGeometry(0.27, 20, 14), T, 1.62, 1.42); can(b, 0.1, 0.26, T, 1.66, 1.7); can(b, 0.05, 0.16, O, 1.66, 1.86); const wheel = ring(b, 0.2, 0.055, O, 1.66, 1.95); wheel.rotation.x = Math.PI / 2; for (const a of [0, Math.PI / 2]) { const o = put(b, new THREE.CapsuleGeometry(0.03, 0.36, 4, 8), O, 1.66, 1.95); o.rotation.set(Math.PI / 2, 0, a); }
  made.ribs = [];
  const len = (bone, l, from) => {
    const o = put(bone, new THREE.CylinderGeometry(0.13, 0.13, l, 14), '#2b2b2f', l / 2); o.rotation.z = Math.PI / 2; put(bone, new THREE.SphereGeometry(0.18, 14, 10), INK);
    for (let x = 0.1; x < l; x += 0.15) { const q = put(bone, new THREE.TorusGeometry(0.135, 0.055, 8, 18), INK, x); q.rotation.y = Math.PI / 2; made.ribs.push([q, from + x]); }
  };
  len(n.boom, 1.35, 0); len(n.stick, 1.35, 1.35);
  const both = craftMat(T, 'card'); both.side = THREE.DoubleSide; const bell = put(n.bucket, new THREE.CylinderGeometry(0.2, 0.34, 0.42, 22, 1, true), both, 0.14); bell.rotation.z = Math.PI / 2;
  const lip = put(n.bucket, new THREE.TorusGeometry(0.34, 0.07, 10, 24), T, 0.36); lip.rotation.y = Math.PI / 2; const neck = put(n.bucket, new THREE.TorusGeometry(0.2, 0.05, 8, 20), DK, -0.05); neck.rotation.y = Math.PI / 2;
  n.boom.rotation.z = 0.5; n.stick.rotation.z = -1.5; n.bucket.rotation.z = -0.4; return made;
}

// ---- World 3: the log lorry ------------------------------------------------------------------------
/** What the logs lie on and what pulls it, on `g`: the bed is one tile up, eight long, the cab in
 *  front of it. Gives back the wheels. js/world3-events.js drives it. */
export function buildLogLorry(g) {
  const G = '#4c7340', DK = '#385730', wheels = [], D = drawing(642.5, 812, 150), { X, Y } = D, box = (x0, x1, y0, y1, d, c, z = 0, r = 0.08) => solid(g, rounded([[x0, y1], [x1, y1], [x1, y0], [x0, y0]], r), d, c, z);
  box(-4.25, 4.2, 0.46, 0.8, 0.7, INK); box(-4.3, 3.7, 0.66, 0.9, 1.3, DK);
  for (let k = 0; k < 5; k++) box(-4.15, 3.5, 0.86, 1.0, 0.26, k % 2 ? '#c99a5e' : '#ddb27a', (k - 2) * 0.27, 0.04);
  for (const z of [-0.74, 0.74]) { box(-4.35, 0.35, 0.62, 1.08, 0.13, G, z); box(0.6, 3.6, 0.62, 1.08, 0.13, G, z); }                      // the trailer, and the lorry's own
  box(-4.42, -4.28, 0.62, 1.08, 1.5, G); for (const z of [-0.45, 0.45]) box(-4.5, -4.4, 0.7, 0.94, 0.26, RED, z, 0.04);
  for (const x of [-3.7, -1.9, -0.1, 1.05, 3.05]) for (const z of [-0.75, 0.75]) { can(g, 0.13, 0.5, '#d9650f', x, 0.92, z); bar(g, [x, 0.95], [x, 1.98], 0.2, 0.2, '#ff8420', z); }
  // behind the cab: a post, so that no log comes in at the window
  box(3.5, 3.72, 0.8, 2.3, 1.36, G); for (const y of [1.35, 1.95]) box(3.46, 3.76, y, y + 0.13, 1.5, CREAM, 0, 0.05);
  for (const [x, r] of [[-3.25, 0.47], [-2.2, 0.47], [1.35, 0.47], [2.4, 0.47], [4.32, 0.55]]) {
    const w = pair(r, 1.92, CREAM); w.position.set(x, r, 0); g.add(w); wheels.push([w, r]);
    for (const z of [-0.74, 0.74]) { const s = new THREE.Shape(), a = r + 0.07, e = r + 0.24; s.absarc(x, r, e, 0.25, Math.PI - 0.25, false); s.absarc(x, r, a, Math.PI - 0.25, 0.25, true); s.closePath(); solid(g, s, 0.44, CREAM, z * 1.02, 0.05); }
  }
  D.shape(g, [[1208, 560], [1440, 566, 0.14], [1462, 600], [1462, 742], [1208, 742]], 1.26, G); D.block(g, 1384, 655, 1478, 730, 1.44, CREAM); for (const z of [-0.45, 0.45]) D.block(g, 1428, 612, 1470, 650, 0.26, '#fff1cf', z, 0.05);
  cab(g, null, { back: X(1222), front: X(1420), sill: [1.6, 1.6], top: 3.0, c: G, roof: CREAM, wide: 1.12, glass: 2.02, base: CREAM });
  can(g, 0.09, 1.7, '#b9bcc4', 3.92, 2.2, -0.62); return wheels;
}

// ---- World 1: the digger -------------------------------------------------------------------------
export function buildDiggerModel() {
  const { made, n, b } = bare(buildExcavatorModel()), D = drawing(497, 845, 260), { X, Y } = D;
  belts(made, X(150), X(828), 0.76, 0.82); can(b, 0.62, 0.14, INK, 0, 0.8);
  D.block(b, 170, 586, 640, 640, 1.26, YEL, 0, 0.07); D.block(b, 170, 440, 410, 592, 1.18, YEL, 0, 0.2); D.shape(b, [[380, 470], [430, 500, 0.1], [640, 500], [640, 592], [380, 592]], 1.18, YEL);
  D.block(b, 246, 410, 378, 452, 0.66, INK, 0, 0.1); pipe(b, [[X(318), Y(414), 0], [X(318), Y(372), 0], [X(308), Y(352), 0], [X(286), Y(350), 0]], 0.075, INK);
  for (const z of [-1, 1]) { D.block(b, 232, 470, 340, 516, 0.03, YDK, z * 0.595, 0.05); D.block(b, 206, 540, 370, 552, 0.03, YDK, z * 0.595, 0.03); }
  cab(b, n, { back: X(398), front: X(672), sill: [1.3, 1.25], top: 3.04, c: YEL, glass: 1.76, base: YEL }); seat(n, -0.02, 0.86, RED);

  made.arm = { x: 0.86, y: 1.12, a: 1.95, b: 1.2 };
  n.boom.position.set(0.86, 1.12 - n.house.position.y, 0.5); n.stick.position.set(1.95, 0, 0); n.bucket.position.set(1.2, 0, 0);
  limb(n.boom, [[0, 0], [0.64, 0.38], [1.95, 0]], 0.42, 0.34, YEL); limb(n.stick, [[-0.24, 0.1], [0, 0.04], [1.2, 0]], 0.34, 0.26, YEL);
  bar(n.boom, [0.72, 0.68], [1.36, 0.46], 0.15, 0.15, YEL); bar(n.boom, [1.3, 0.48], [1.78, 0.32], 0.08, 0.08, ST); bar(n.stick, [0.2, 0.3], [0.78, 0.26], 0.13, 0.13, YEL); bar(n.stick, [0.74, 0.26], [1.12, 0.2], 0.07, 0.07, ST);
  for (const [o, x, y, r, d] of [[n.boom, 0, 0, 0.26, 0.44], [n.boom, 0.64, 0.38, 0.12, 0.38], [n.boom, 1.95, 0, 0.2, 0.42], [n.stick, 1.2, 0, 0.15, 0.34]]) { pin(o, r, d, YEL, x, y); pin(o, r * 0.6, d + 0.05, YDK, x, y); }
  // the bucket hangs from its pin, mouth toward him, teeth at the lip
  const H = new THREE.Group(); H.rotation.z = 1.43; n.bucket.add(H); const K = drawing(1249, 556, 285), P = [[1232, 604], [1300, 588], [1364, 640], [1388, 706], [1350, 784], [1280, 812], [1210, 826]].map(([x, y]) => [K.X(x), K.Y(y)]);
  limb(H, P, 0.09, 1.02, GREY); K.shape(H, [[1214, 624, 0.1], [1262, 574, 0.12], [1330, 606, 0.12], [1386, 700, 0.2], [1344, 784, 0.12], [1204, 822, 0.04]], 0.07, GREY, 0.5); K.shape(H, [[1214, 624, 0.1], [1262, 574, 0.12], [1330, 606, 0.12], [1386, 700, 0.2], [1344, 784, 0.12], [1204, 822, 0.04]], 0.07, GREY, -0.5);
  for (const z of [-0.39, -0.13, 0.13, 0.39]) bar(H, [K.X(1218), K.Y(820)], [K.X(1190), K.Y(840)], 0.13, 0.15, '#5d5e65', z);
  n.boom.rotation.z = 0.5; n.stick.rotation.z = -1.35; n.bucket.rotation.z = -0.6; return made;
}

// ---- Worlds 1 and 2: the crane with the ball ---------------------------------------------------------
export function buildBallCraneModel() {
  const { made, n, b } = bare(buildCraneModel()), D = drawing(586, 990, 266), { X, Y } = D, L = 4.2, drop = 2.65;
  belts(made, X(200), X(972), 0.78, 0.86); can(b, 0.7, 0.2, YDK, 0, 0.92);
  D.block(b, 226, 470, 470, 716, 1.18, YEL, 0, 0.18); D.shape(b, [[440, 560], [735, 560], [760, 640, 0.1], [860, 660, 0.12], [860, 716], [440, 716]], 1.14, YEL);
  can(b, 0.16, 0.06, INK, X(351), Y(466)); pipe(b, [[X(351), Y(468), 0], [X(351), Y(420), 0], [X(338), Y(392), 0], [X(300), Y(388), 0]], 0.105, INK);
  for (const z of [-1, 1]) for (const y of [541, 577, 613]) D.block(b, 278, y - 9, 408, y + 9, 0.03, YDK, z * 0.595, 0.03);
  cab(b, n, { back: X(456), front: X(752), sill: [1.6, 1.5], top: 3.26, c: YEL, glass: 1.98, base: YDK }); seat(n, -0.04, 1.06, RED);
  n.boom.position.set(0.95, 1.55 - n.house.position.y, 0); n.arm.position.set(L, 0, 0);
  for (const z of [-0.17, 0.17]) {
    for (const s of [-1, 1]) bar(n.boom, [0.1, s * 0.25], [L - 0.08, s * 0.17], 0.13, 0.13, YEL, z);
    for (let k = 0; k < 8; k++) { const x = 0.42 + k * 0.45, s = k % 2 ? 1 : -1; bar(n.boom, [x, s * 0.22], [x + 0.42, -s * 0.21], 0.09, 0.09, YDK, z); }
  }
  for (const [x, r] of [[0, 0.33], [L, 0.32]]) { pin(n.boom, r, 0.56, YEL, x, 0); pin(n.boom, r * 0.6, 0.62, YDK, x, 0); }
  n.arm.add(n.ball); n.ball.position.set(0, -drop, 0);
  for (let i = 0, k = Math.floor((drop - 0.62) / 0.235); i < k; i++) { const o = put(n.arm, new THREE.TorusGeometry(0.11, 0.045, 8, 16), INK, 0, -0.26 - i * 0.235); o.scale.y = 1.4; o.rotation.y = i % 2 ? Math.PI / 2 : 0.25; }
  put(n.ball, new THREE.SphereGeometry(0.64, 32, 22), '#5f6067'); can(n.ball, 0.17, 0.2, INK, 0, 0.66);
  made.ballDrop = drop; made.boomLen = L; n.boom.rotation.z = 0.42; return made;
}

// ---- World 1: the roller -------------------------------------------------------------------------------
export function buildRollerModel() {
  const { made, n, b } = bare(buildFlattenerModel()), D = drawing(780, 932, 240), { X, Y } = D, G = '#7f9c33';
  n.house.add(n.boom); axles(n, D, '#a4a6ad', [[432, 736, 196, 1.62]]);
  D.block(b, 520, 540, 860, 780, 0.86, YDK); D.shape(b, [[240, 600], [254, 452, 0.4], [306, 386, 0.4], [600, 356], [600, 600]], 1.14, YEL); D.block(b, 216, 556, 300, 632, 1.2, YEL);
  D.block(b, 570, 530, 940, 606, 1.24, YEL); for (const y of [650, 716]) D.block(b, 640, y, 752, y + 34, 1.2, GOLD, 0, 0.05);
  for (const z of [-1, 1]) {
    D.guard(b, 432, 736, 208, 262, 0.5, 2.86, 0.4, YEL, z * 0.6); D.block(b, 822, 652, 1298, 790, 0.14, YEL, z * 0.76, 0.1); pin(b, 0.19, 0.08, ST, X(1060), Y(722), z * 0.85);
    for (const x of [860, 1262]) for (const y of [682, 762]) pin(b, 0.05, 0.05, YDK, X(x), Y(y), z * 0.83);
    for (let k = 0; k < 5; k++) D.block(b, 318 + k * 17, 412, 327 + k * 17, 462, 0.03, INK, z * 0.575, 0.02);
  }
  D.block(b, 822, 640, 880, 790, 1.5, YEL, 0, 0.08); can(b, 0.11, 0.05, INK, X(492), Y(366)); pipe(b, [[X(492), Y(370), 0], [X(492), Y(310), 0], [X(482), Y(284), 0], [X(462), Y(274), 0]], 0.075, INK);
  const drum = made.drum = new THREE.Group(), r = 207 / 240; drum.position.set(X(1060), r, 0); drum.userData.r = r; n.wheels.parent.add(drum);
  pin(drum, r, 1.3, '#85878e', 0, 0); for (const z of [-0.6, 0.6]) pin(drum, r + 0.012, 0.09, ST, 0, 0, z); for (const s of [-1, 1]) { pin(drum, r * 0.84, 0.02, '#6f7178', 0, 0, s * 0.655); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; pin(drum, 0.07, 0.05, ST, Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66, s * 0.66); } }
  cab(b, n, { back: X(596), front: X(892), sill: [1.55, 1.55], top: 3.36, c: CREAM, roof: G, wide: 1.02, glass: 2.06, base: G }); seat(n, -0.14, 1.12, GOLD); return made;
}

// ---- the two trucks he stands on ------------------------------------------------------------------------
const joints = (...names) => { const root = new THREE.Group(), nodes = {}; for (const k of names) { const g = nodes[k] = new THREE.Group(); g.name = k; root.add(g); } return { root, nodes, live: true }; };
function truck(made, D, b, P) {                                                               // what they have in common
  const n = made.nodes; axles(n, D, '#a4a6ad', P.wheels); D.block(b, P.x0 + 40, P.y1 - 60, P.x1 - 40, P.y1, 0.7, INK); D.block(b, P.x0, P.y0, P.x1, P.y1 - 40, 1.1, YEL);
  D.block(b, P.x0 - 12, P.low, P.x0 + 46, P.low + 78, 1.24, YEL, 0, 0.1); D.block(b, P.x1 - 50, P.low - 8, P.x1 + 20, P.low + 76, 1.24, YEL, 0, 0.1);
  for (const z of [-1, 1]) for (const [x, y, r] of P.wheels) D.guard(b, x, y, r + 10, r + 54, 0.4, 2.74, 0.42, YEL, z * 0.6);
}

/** World 3's lift: a short arm that leans back and a long one that reaches over the cab, as
 *  drawn. js/picker.js says where the basket is; the arm works out how to get there. */
export function buildLiftTruckModel() {
  const made = joints('wheels', 'beacon', 'seat', 'step', 'boom', 'stick', 'basket', 'body'), n = made.nodes, D = drawing(732, 978, 219), { X, Y } = D, b = n.body;
  truck(made, D, b, { x0: 360, x1: 1096, y0: 632, y1: 850, low: 728, wheels: [[512, 843, 135, 1.62], [924, 843, 135, 1.62]] }); D.block(b, 654, 732, 782, 826, 1.2, YEL, 0, 0.1);
  D.shape(b, [[742, 640], [752, 590], [1060, 590, 0.1], [1090, 640]], 1.08, YEL); cab(b, n, { back: X(770), front: X(1040), sill: [1.7, 1.7], top: 2.44, c: YEL, wide: 0.98, glass: 2.02, base: YEL }); const c = chair(RED); c.position.set(0.72, 0.94, 0); b.add(c);
  can(b, 0.62, 0.08, INK, X(564), 1.62); can(b, 0.66, 0.26, YEL, X(564), 1.78); for (const z of [-0.34, 0.34]) D.shape(b, [[482, 575], [510, 480, 0.24], [618, 480, 0.24], [650, 575]], 0.16, YEL, z);
  const A = made.arm = { x: X(564), y: 2.12, a: 3.5, b: 4.6 };
  n.boom.position.set(A.x, A.y, -0.14); n.boom.add(n.stick); n.stick.position.set(A.a, 0, 0.3);
  limb(n.boom, [[0, 0], [A.a, 0]], 0.44, 0.27, YEL); limb(n.stick, [[0, 0], [A.b, 0]], 0.36, 0.25, YEL);
  for (const [o, x, z, d] of [[n.boom, 0, 0.14, 0.92], [n.boom, A.a, 0.15, 0.66], [n.stick, A.b, 0, 0.36]]) pin(o, 0.13, d, ST, x, 0, z);
  // the basket: his feet are at 0, and the arm has it by a post at its back
  const q = n.basket, R = '#df3f39', W = 0.68, Z = 0.5; solid(q, rounded([[-W, 0.1], [W, 0.1], [W, -0.2], [-W, -0.2]], 0.1), Z * 2 + 0.1, R);
  for (const x of [-W + 0.06, 0, W - 0.06]) for (const z of [-Z, Z]) bar(q, [x, 0], [x, 0.76], 0.11, 0.1, R, z);
  for (const z of [-Z, Z]) bar(q, [-W + 0.04, 0.78], [W - 0.04, 0.78], 0.15, 0.14, R, z); for (const x of [-W + 0.04, W - 0.04]) { const o = put(q, new THREE.CapsuleGeometry(0.075, Z * 2, 6, 12), R, x, 0.78); o.rotation.x = Math.PI / 2; }
  bar(q, [-0.75, 0], [-0.75, 2.0], 0.2, 0.2, YEL); pin(q, 0.2, 0.3, YEL, -0.75, 2.05); made.grip = [-0.75, 2.05]; return made;
}

/** World 4's lamp: he stands on the deck behind it, like whoever works the big light in a theatre. */
export function buildLampTruckModel() {
  const made = joints('wheels', 'beacon', 'body', 'mast'), n = made.nodes, D = drawing(757, 985, 248), { X } = D, b = n.body, dark = '#4d4e55';
  truck(made, D, b, { x0: 414, x1: 1094, y0: 690, y1: 880, low: 740, wheels: [[554, 862, 123, 1.5], [928, 862, 123, 1.5]] });
  D.shape(b, [[420, 712], [430, 622, 0.1], [724, 622, 0.1], [734, 712]], 1.06, YEL); D.shape(b, [[772, 700], [780, 660], [1080, 660, 0.12], [1094, 730]], 1.06, YEL);
  cab(b, n, { back: X(806), front: X(1040), sill: [1.3, 1.3], top: 2.06, c: YEL, wide: 0.94, glass: 1.68, base: YEL }); const c = chair(RED); c.scale.setScalar(0.8); c.position.set(0.72, 0.66, 0); b.add(c);
  for (const z of [-0.5, 0.5]) { bar(b, [-1.26, 1.45], [-1.26, 2.2], 0.09, 0.09, RED, z); bar(b, [-1.26, 2.2], [-0.62, 2.2], 0.1, 0.1, RED, z); }                       // …with a rail round him
  const m = n.mast; can(m, 0.34, 0.2, YEL, -0.2, 1.54); limb(m, [[-0.2, 1.72], [0.12, 2.36]], 0.32, 0.3, YEL); pin(m, 0.2, 0.36, dark, -0.2, 1.72); pin(m, 0.2, 0.36, YEL, 0.12, 2.38); pin(m, 0.11, 0.42, dark, 0.12, 2.38);
  const at = made.head = [0.34, 3.16]; put(m, new THREE.BoxGeometry(0.34, 0.12, 0.3), dark, at[0] - 0.02, 2.36);
  const h = n.lamps = new THREE.Group(); h.position.set(at[0], at[1], 0); m.add(h); const R = 0.62, P = [[0.001, -0.44]]; for (let k = 1; k <= 10; k++) { const a = k / 10 * Math.PI / 2; P.push([Math.sin(a) * R, -Math.cos(a) * 0.44]); } P.push([R + 0.03, 0.02], [R + 0.03, 0.26], [R - 0.06, 0.3], [R - 0.06, 0.2]);
  const cup = craftMat(dark, 'card'); cup.side = THREE.DoubleSide; put(h, new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 34), cup).rotation.z = -Math.PI / 2;
  made.glass = new THREE.MeshBasicMaterial({ color: '#8d8a80', toneMapped: false }); const lens = new THREE.Mesh(new THREE.SphereGeometry(R - 0.06, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), made.glass); lens.scale.y = 0.16; lens.rotation.z = -Math.PI / 2; lens.position.x = 0.22; h.add(lens);
  for (const s of [-1, 1]) { pin(h, 0.13, 0.12, INK, 0, 0, s * (R + 0.06)); const o = put(h, new THREE.CapsuleGeometry(0.06, R + 0.02, 6, 12), dark, -0.04, -0.36, s * (R + 0.05) * 0.7); o.rotation.x = s * 0.62; } return made;
}

/** World 2's washer: a jar of water with him on the lid, a reel, and an arm with a rose on the end.
 *  js/washer.js tips the arm, and knows where the water comes out. */
export function buildWashTruckModel() {
  const made = joints('wheels', 'beacon', 'body', 'mast'), n = made.nodes, D = drawing(697, 938, 250), { X, Y } = D, b = n.body, BLUE = '#2582d8', DEEP = '#1b62a8', O = '#f07a20';
  axles(n, D, GOLD, [[478, 807, 132, 1.7], [921, 807, 132, 1.7]]);
  D.block(b, 312, 652, 1140, 806, 0.78, INK); D.block(b, 300, 640, 800, 700, 1.24, '#55565d'); D.block(b, 1080, 698, 1200, 800, 1.3, GOLD, 0, 0.14);
  D.shape(b, [[790, 740], [806, 540], [1130, 540, 0.12], [1166, 580, 0.1], [1174, 740]], 1.12, BLUE);
  for (const z of [-1, 1]) { D.guard(b, 921, 807, 142, 212, 0.3, 2.84, 0.42, BLUE, z * 0.62); D.guard(b, 478, 807, 142, 182, 0.5, 2.64, 0.42, '#55565d', z * 0.62); }
  cab(b, n, { back: X(836), front: X(1096), sill: [1.45, 1.45], top: 2.26, c: BLUE, wide: 1.04, glass: 1.84, base: GOLD }); const c = chair(RED); c.scale.setScalar(0.85); c.position.set(1.0, 0.72, 0); b.add(c);

  // the jar, and what is in it; its lid is where he stands
  const J = new THREE.Group(); J.position.set(-0.86, 1.2, 0); b.add(J); const glass = (o, a) => Object.assign(new THREE.MeshLambertMaterial({ color: o, transparent: true, opacity: a, depthWrite: false }));
  can(J, 0.72, 0.16, GOLD, 0, 0.05); for (const a of [0.8, 2.34, 3.94, 5.48]) { const o = put(J, new THREE.BoxGeometry(0.34, 0.34, 0.1), GOLD, Math.cos(a) * 0.68, 0.18, Math.sin(a) * 0.68); o.rotation.y = Math.PI / 2 - a; }
  const water = n.level = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 34).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#2aaee6' })), box = new THREE.Group(); box.position.y = 0.12; box.scale.y = 0.42; box.add(water); J.add(box);
  const skin = put(J, new THREE.LatheGeometry([[0.63, 0.1], [0.65, 0.2], [0.65, 0.5], [0.58, 0.66], [0.46, 0.72]].map(([x, y]) => new THREE.Vector2(x, y)), 36), glass('#d9f2ff', 0.34)); skin.castShadow = false;
  for (const [x, y, r] of [[-0.24, 0.3, 0.05], [0.16, 0.38, 0.045], [0.02, 0.2, 0.06], [0.3, 0.22, 0.035], [-0.1, 0.42, 0.03]]) { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: '#c9f1ff' })); o.position.set(x, y, Math.sqrt(0.61 * 0.61 - x * x) + 0.01); J.add(o); }
  can(J, 0.52, 0.2, BLUE, 0, 0.8); for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; put(J, new THREE.CapsuleGeometry(0.035, 0.12, 4, 8), DEEP, Math.cos(a) * 0.52, 0.79, Math.sin(a) * 0.52); }

  // the reel, and the hose off it
  const R = new THREE.Group(); R.position.set(-1.72, 1.36, 0.2); b.add(R); D.block(b, 270, 618, 470, 662, 1.0, BLUE, 0, 0.05);
  for (const z of [-0.36, 0.36]) pin(R, 0.42, 0.07, GOLD, 0, 0, z); pin(R, 0.16, 0.86, BLUE, 0, 0); for (let k = 0; k < 4; k++) ring(R, 0.3, 0.075, O, 0, 0, -0.23 + k * 0.15);
  pipe(b, [[-1.72, 1.06, 0.62], [-1.2, 0.98, 0.78], [-0.4, 1.0, 0.8], [0.06, 1.3, 0.6], [0.16, 2.0, 0.42], [0.3, 2.62, 0.3]], 0.075, O);

  // the post, and the arm that tips on it
  bar(b, [0.3, 1.0], [0.3, 2.5], 0.36, 0.36, BLUE); can(b, 0.27, 0.2, GOLD, 0.3, 2.42);
  const g = n.mast; g.position.set(0.3, 2.86, 0); limb(g, [[0, 0], [0.62, 0]], 0.36, 0.3, BLUE); pin(g, 0.29, 0.42, BLUE, 0, 0); pin(g, 0.17, 0.48, GOLD, 0, 0);
  const rose = new THREE.Group(); rose.rotation.z = -Math.PI / 2; rose.position.x = 0.72; g.add(rose); can(rose, 0.2, 0.16, O, 0, 0); can(rose, 0.17, 0.3, O, 0, 0.2, 0, 0, 0.32); put(rose, new THREE.TorusGeometry(0.31, 0.045, 10, 28), O, 0, 0.37).rotation.x = Math.PI / 2; can(rose, 0.29, 0.03, '#c4560c', 0, 0.37);
  for (let k = 0; k < 7; k++) { const a = k * Math.PI / 3; put(rose, new THREE.SphereGeometry(0.045, 10, 8), '#ffb06a', k < 6 ? Math.cos(a) * 0.17 : 0, 0.4, k < 6 ? Math.sin(a) * 0.17 : 0); }
  bar(g, [-0.2, 0], [-0.86, 0.02], 0.1, 0.1, INK); const o = put(g, new THREE.CapsuleGeometry(0.06, 0.5, 6, 12), RED, -0.88, 0.02); o.rotation.x = Math.PI / 2; return made;   // the handle he holds
}

// ---- World 5: the combine harvester -----------------------------------------------------
// `made.reel` goes round, `made.spout` swings out over the front, `made.tank` is the grain in
// it, 0 to 1, and `made.mouth` is where the grain comes out once the spout is out.
export function buildCombineModel() {
  const { made, n, b } = bare(buildLoaderModel()), D = drawing(700, 900, 230), { X, Y } = D, G = '#6f9e36', GD = '#587f2a', Y1 = '#f6bf2b', Y2 = '#dda01a';
  axles(n, D, Y1, [[384, 770, 130, 1.9], [840, 738, 162, 2.0]]);
  // the body, the skirt over the wheels, and the box for the grain
  D.shape(b, [[256, 580], [256, 410, 0.4], [790, 410], [790, 640], [660, 760], [500, 760], [480, 620]], 1.36, G, 0, 0.14); D.block(b, 305, 455, 670, 572, 0.05, GD, 0.69, 0.1); D.block(b, 510, 640, 700, 775, 1.1, GD);
  D.shape(b, [[238, 580], [470, 580, 0.3], [545, 635, 0.2], [670, 635], [700, 700], [660, 752], [520, 752], [480, 660], [300, 640], [238, 676]], 1.44, Y1, 0, 0.12);
  for (const z of [-1, 1]) { D.guard(b, 840, 738, 176, 228, 0.55, 2.8, 0.42, Y1, z * 0.76); D.guard(b, 384, 770, 142, 176, 0.5, 2.7, 0.34, Y1, z * 0.76); }
  D.shape(b, [[375, 262], [780, 262], [768, 420], [385, 420]], 1.24, Y2, 0, 0.1);
  for (const z of [-0.7, 0.7]) D.block(b, 360, 203, 788, 272, 0.16, Y1, z, 0.1); for (const x of [[360, 396], [752, 788]]) D.block(b, x[0], 203, x[1], 272, 1.5, Y1, 0, 0.1);
  const heap = made.tank = new THREE.Group(); heap.position.set(X(574), Y(262), 0); b.add(heap);
  const pile = put(heap, new THREE.SphereGeometry(1, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2), craftMat('#f2c14a', 'felt')); pile.scale.set(0.78, 0.5, 0.6);
  // the cab
  D.block(b, 775, 470, 1088, 610, 1.24, G, 0, 0.1); D.block(b, 838, 505, 1110, 575, 1.34, G, 0, 0.1);
  cab(b, n, { back: X(812), front: X(1072), sill: [1.8, 1.8], top: 3.36, c: G, wide: 1.06, glass: 2.3 }); seat(n, X(890), 1.42, Y1);
  // the header: green sides, a yellow arm to the axle, teeth along the floor
  const Z = 0.98; for (const z of [-Z, Z]) {
    D.shape(b, [[990, 640, 0.12], [1035, 640], [1240, 745, 0.2], [1340, 760, 0.3], [1345, 892], [990, 892]], 0.12, G, z, 0.12);
    bar(b, [X(1048), Y(602)], [X(1243), Y(705)], 0.27, 0.16, Y1, z * 1.06); pin(b, 0.18, 0.2, Y1, X(1243), Y(705), z * 1.08); pin(b, 0.1, 0.26, Y2, X(1243), Y(705), z * 1.08);
  }
  D.block(b, 985, 660, 1012, 890, 1.9, GD, 0, 0.05); D.block(b, 1000, 862, 1345, 892, 1.9, GD, 0, 0.05);
  for (let k = 0; k < 9; k++) { const t = put(b, new THREE.ConeGeometry(0.075, 0.36, 8), Y1, X(1380), Y(872), -0.8 + k * 0.2); t.rotation.z = -Math.PI / 2; }
  const reel = made.reel = new THREE.Group(); reel.position.set(X(1243), Y(705), 0); b.add(reel); const R = 0.52;
  can(reel, 0.07, 1.86, RED, 0, 0, 0, Math.PI / 2);
  for (const z of [-0.84, 0.84]) { ring(reel, R, 0.062, RED, 0, 0, z); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; bar(reel, [Math.cos(a) * R, Math.sin(a) * R], [-Math.cos(a) * R, -Math.sin(a) * R], 0.09, 0.08, RED, z); } }
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; can(reel, 0.05, 1.72, RED, Math.cos(a) * R, Math.sin(a) * R, 0, Math.PI / 2); }
  // the spout, on the far side: it lies along the top until there is somewhere to pour
  const sp = made.spout = new THREE.Group(); sp.position.set(X(690), 3.16, -0.62); b.add(sp); pin(sp, 0.24, 0.3, Y1, 0, 0); can(sp, 0.17, 0.7, Y2, 0, -0.35);
  bar(sp, [0, 0], [-2.35, 0.1], 0.3, 0.3, Y1); bar(sp, [-2.35, 0.1], [-2.72, -0.32], 0.34, 0.34, Y1); const lip = ring(sp, 0.17, 0.05, Y2, -2.78, -0.42); lip.rotation.set(Math.PI / 2, 0, 0); lip.rotation.y = 0.7;
  made.mouth = [X(690) + 2.78, 2.7];
  n.boom.position.set(0, 0, 0); return made;
}

// ---- World 5: the bale loader ------------------------------------------------------------
// `made.arm` turns at `made.pivot`; `inner` slides out of it; `wrist` is the end of it, with
// the two `jaws` hanging under. js/baler.js says where the wrist has to be.
export function buildBalerModel() {
  const { made, n, b } = bare(buildLoaderModel()), D = drawing(597, 960, 226), { X, Y } = D, B = '#2a63c8', BD = '#1f4fa8', SKY = '#4aa3ea', Y1 = '#f6bf2b', Y2 = '#dda01a';
  axles(n, D, SKY, [[346, 798, 162, 1.9], [848, 798, 162, 1.9]]);
  D.shape(b, [[165, 480], [260, 480], [300, 560], [600, 560], [610, 500], [985, 500, 0.3], [1000, 690], [165, 690]], 1.12, B, 0, 0.14); D.block(b, 300, 640, 900, 800, 0.8, BD);
  D.block(b, 985, 530, 1012, 660, 0.8, CREAM, 0, 0.06); D.block(b, 990, 700, 1035, 790, 1.3, Y1, 0, 0.08);
  for (const z of [-1, 1]) {
    D.guard(b, 346, 798, 176, 232, 0.35, 2.85, 0.5, B, z * 0.7); D.guard(b, 848, 798, 176, 232, 0.3, 2.8, 0.5, B, z * 0.7);
    D.block(b, 530, 705, 708, 828, 0.2, Y1, z * 0.62, 0.08); for (const p of [655, 690, 725]) D.block(b, p - 9, 540, p + 9, 600, 0.03, BD, z * 0.575, 0.03);
  }
  bar(b, [X(110), Y(610)], [X(190), Y(610)], 0.17, 0.17, Y1); const eye = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 10, 24), M(Y1)); eye.position.set(X(100), Y(610), 0); b.add(eye);
  cab(b, n, { back: X(262), front: X(580), sill: [1.9, 1.75], top: 3.4, c: B, wide: 1.08, glass: 2.35 }); seat(n, X(400), 1.45, Y1);
  // the arm
  const P = made.pivot = [X(741), Y(428)]; D.shape(b, [[660, 520], [700, 385, 0.2], [790, 385, 0.2], [830, 520]], 0.62, B, 0, 0.1);
  const arm = made.arm = new THREE.Group(); arm.position.set(P[0], P[1], 0); b.add(arm); made.long = 1.75;
  bar(arm, [0, 0], [1.6, 0], 0.5, 0.52, B); pin(arm, 0.2, 0.62, Y1, 0, 0);
  const inner = made.inner = new THREE.Group(); arm.add(inner); bar(inner, [-0.3, 0], [1.75, 0], 0.3, 0.34, SKY); bar(inner, [-1.4, 0], [0, 0], 0.28, 0.3, SKY);
  const wr = made.wrist = new THREE.Group(); arm.add(wr); pin(wr, 0.26, 0.42, B, 0, 0); pin(wr, 0.13, 0.5, Y1, 0, 0); bar(wr, [0, 0], [0, -0.34], 0.26, 0.3, Y1);
  made.jaws = [-1, 1].map((s) => {
    const j = new THREE.Group(); j.position.set(s * 0.16, -0.36, 0); wr.add(j); pin(j, 0.17, 0.44, Y2, 0, 0);
    const P2 = [[0, 0], [s * 0.62, -0.16], [s * 1.0, -0.62], [s * 1.02, -1.12], [s * 0.84, -1.42]]; for (let k = 1; k < P2.length; k++) bar(j, P2[k - 1], P2[k], 0.24 - k * 0.015, 0.4, Y1); return j;
  });
  n.boom.position.set(0, 0, 0); return made;
}

// ---- World 6: the mixer truck ------------------------------------------------------------
// `made.drum` goes round its own length, `made.chute` folds down over the front, `made.lid` is
// where the silo fills it and `made.mouth` where it comes out again.
export function buildMixerModel() {
  const { made, n, b } = bare(buildLoaderModel()), D = drawing(768, 938, 252), { X, Y } = D, DK = '#58595f', WH = '#f6f3ea';
  axles(n, D, ST, [[258, 787, 150, 1.9], [652, 787, 150, 1.9], [1078, 787, 150, 1.9]]);
  // the frame, the deck behind, the cab's own body
  D.block(b, 330, 700, 1010, 800, 0.8, YDK, 0, 0.08); D.block(b, 66, 600, 1300, 728, 1.2, YEL, 0, 0.16); D.block(b, 360, 575, 915, 640, 1.26, YEL, 0, 0.1); D.block(b, 40, 548, 362, 636, 1.36, DK, 0, 0.07);
  for (const z of [-1, 1]) for (const x of [258, 652, 1078]) D.guard(b, x, 787, 164, 214, 0.3, 2.84, 0.46, YEL, z * 0.72);
  for (const z of [-0.6, 0.6]) pipe(b, [[X(78), Y(560), z], [X(80), Y(470), z], [X(125), Y(448), z], [X(255), Y(448), z], [X(302), Y(470), z], [X(306), Y(548), z]], 0.07, YEL);
  // what the drum lies in
  for (const z of [-0.78, 0.78]) {
    D.shape(b, [[326, 300], [410, 300], [500, 600], [368, 600]], 0.2, YEL, z, 0.16); D.block(b, 370, 520, 490, 610, 0.24, YEL, z, 0.12); D.shape(b, [[848, 370], [922, 370], [880, 600], [808, 600]], 0.2, YEL, z, 0.16); D.block(b, 788, 520, 905, 610, 0.24, YEL, z, 0.12);
    for (const [x, y] of [[369, 319], [429, 562], [885, 396], [852, 562]]) pin(b, 0.095, 0.3, ST, X(x), Y(y), z);
  }
  // the drum, tipped up at the back, with a red ribbon round it so that you see it turn
  const tip = new THREE.Group(); tip.position.set(X(618), Y(345), 0); tip.rotation.z = -0.13; b.add(tip); const drum = made.drum = new THREE.Group(); tip.add(drum);
  const prof = [[0.0, -0.99], [0.44, -0.98], [0.5, -0.9], [0.52, -0.8], [0.7, -0.52], [0.81, -0.16], [0.82, 0.14], [0.74, 0.5], [0.58, 0.8], [0.5, 0.86], [0.46, 0.94], [0, 0.95]], R = (y) => { for (let k = 1; k < prof.length; k++) if (y <= prof[k][1]) { const [a, p] = prof[k - 1], [c, q] = prof[k]; return a + (c - a) * (y - p) / (q - p); } return 0; };
  const shell = put(drum, new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 44), WH); shell.rotation.z = -Math.PI / 2; shell.material.side = THREE.DoubleSide;
  for (const [x, r] of [[-0.84, 0.54], [0.84, 0.54]]) { const o = put(drum, new THREE.TorusGeometry(r, 0.055, 10, 36), ST, x, 0); o.rotation.y = Math.PI / 2; }
  for (const from of [0, Math.PI]) {
    const P = [], ix = [], N = 60; for (let k = 0; k <= N; k++) { const u = k / N, a = from + u * Math.PI * 1.5; for (const s of [-0.12, 0.12]) { const y = -0.7 + u * 1.38 + s, r = R(y) + 0.02; P.push(y, Math.cos(a) * r, Math.sin(a) * r); } if (k) { const q = k * 2; ix.push(q - 2, q - 1, q, q, q - 1, q + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.MeshLambertMaterial({ color: RED, side: THREE.DoubleSide }); put(drum, g, m);
  }
  // the funnel at the back, where the silo fills it
  const fun = put(b, new THREE.CylinderGeometry(0.46, 0.24, 0.42, 26, 1, true), YEL, X(352), Y(196)); fun.rotation.z = 0.12; fun.material.side = THREE.DoubleSide; const rim = put(b, new THREE.TorusGeometry(0.46, 0.055, 10, 28), YDK, X(346), Y(143)); rim.rotation.set(Math.PI / 2, 0.12, 0);
  D.shape(b, [[318, 250], [390, 236], [410, 330], [330, 340]], 0.5, YEL, 0, 0.1); made.lid = [X(346), Y(170)];
  // the cab
  D.block(b, 930, 540, 1290, 660, 1.26, YEL, 0, 0.2); D.block(b, 1195, 470, 1300, 640, 1.2, YEL, 0, 0.2);
  cab(b, n, { back: X(945), front: X(1238), sill: [1.45, 1.55], top: 3.22, c: YEL, wide: 1.1, glass: 2.32 }); seat(n, X(1050), 1.38, DK);
  // the chute, folded up over the bonnet until there is somewhere to pour
  const c = made.chute = new THREE.Group(); c.position.set(X(1308), Y(560), 0); b.add(c); for (const z of [-0.5, 0.5]) { pin(b, 0.26, 0.2, YEL, X(1308), Y(560), z); pin(b, 0.1, 0.28, ST, X(1308), Y(560), z); }
  const both = craftMat(YEL, 'card'), Q = [[0, 0.16], [0.5, -0.24], [1.0, -0.66]]; both.side = THREE.DoubleSide;
  const V = [], I = [], S = 10; Q.forEach(([x, y], r) => { for (let k = 0; k <= S; k++) { const a = Math.PI * (k / S), w = 0.36 - r * 0.03; V.push(x - Math.sin(a) * 0.2, y - Math.sin(a) * 0.24 + 0.1, Math.cos(a) * w); if (r && k) { const q = r * (S + 1) + k, p = q - S - 1; I.push(p - 1, p, q - 1, q - 1, p, q); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); put(c, g, both);
  for (const z of [-0.36, 0.36]) bar(c, [-0.02, 0.24], [1.0, -0.56], 0.1, 0.1, YDK, z * 0.96); bar(c, [0, 0], [0.24, 0.04], 0.24, 0.7, YEL);
  made.mouth = [X(1308) + 1.02, Y(560) - 0.72]; n.boom.position.set(0, 0, 0); return made;
}

// ---- World 6: the crane truck ------------------------------------------------------------
// `made.jib` goes round on the mast at `made.mast`, `inner` slides out of it, `hook` hangs
// under the end with `rope`, `block` and `sling`; `made.deck` is where the girders lie.
export function buildCraneTruckModel() {
  const { made, n, b } = bare(buildLoaderModel()), D = drawing(460, 932, 190), { X, Y } = D, DK = '#4b4c52';
  axles(n, D, ST, [[262, 825, 107, 1.9], [680, 825, 107, 1.9]]);
  D.block(b, 85, 698, 835, 802, 1.2, YEL, 0, 0.12); D.block(b, 240, 760, 700, 812, 0.8, YDK, 0, 0.05); D.block(b, 93, 657, 385, 704, 1.36, DK, 0, 0.07); pin(b, 0.1, 1.24, ST, X(782), Y(740));
  for (const z of [-0.6, 0.6]) pipe(b, [[X(130), Y(665), z], [X(131), Y(590), z], [X(160), Y(573), z], [X(345), Y(573), z], [X(371), Y(590), z], [X(372), Y(660), z]], 0.06, DK);
  // the mast
  const mx = made.mast = X(449); D.shape(b, [[385, 702], [398, 620, 0.3], [430, 596, 0.2], [476, 596, 0.2], [506, 620, 0.3], [522, 702]], 0.9, DK, 0, 0.1); pin(b, 0.11, 1.0, ST, mx, Y(636));
  for (const [a, e] of [[560, 610], [462, 552], [364, 455], [300, 358]]) D.block(b, 398, a, 497, e, 0.5, YEL, 0, 0.05);
  // the jib: a dark head, the arm with its weights behind, and the arm inside the arm
  const jib = made.jib = new THREE.Group(); jib.position.set(mx, 0, 0); b.add(jib); const J = (p) => X(p) - mx, top = made.high = Y(215);
  D.shape(jib, [[389, 352], [404, 182, 0.2], [496, 182, 0.2], [517, 352]].map(([x, y]) => [x - 449 + 460, y, 0.12]), 0.86, DK, 0, 0.1); for (const y of [213, 310]) pin(jib, 0.11, 0.96, ST, 0, Y(y));
  bar(jib, [J(240), top], [J(860), top], 0.4, 0.46, YEL); pin(jib, 0.12, 0.54, ST, J(248), top); for (const y of [270, 302, 335]) D.block(jib, 186 + 11, y - 15, 320 + 11, y + 15, 0.8, YEL, 0, 0.06);
  const inner = made.inner = new THREE.Group(); jib.add(inner); bar(inner, [0.2, top], [2.4, top], 0.29, 0.34, YDK); pin(inner, 0.24, 0.4, ST, 2.5, top); pin(inner, 0.12, 0.5, YEL, 2.5, top);
  bar(jib, [J(465), Y(200)], [J(465), Y(140)], 0.3, 0.3, YEL); pin(jib, 0.1, 0.38, ST, J(465), Y(142));
  // the hook, and two chains down to whatever hangs on it
  const hook = made.hook = new THREE.Group(); hook.position.set(2.5, top, 0); jib.add(hook); const rope = made.rope = new THREE.Group(); hook.add(rope); for (const z of [-0.07, 0.07]) put(rope, new THREE.CylinderGeometry(0.03, 0.03, 1, 8).translate(0, -0.5, 0), INK, 0, 0, z);
  const block = made.block = new THREE.Group(); hook.add(block); const s = new THREE.Shape(); s.moveTo(-0.2, 0.02); s.lineTo(0.2, 0.02); s.lineTo(0.13, -0.32); s.lineTo(-0.13, -0.32); s.closePath(); solid(block, s, 0.3, RED);
  const hk = put(block, new THREE.TorusGeometry(0.11, 0.045, 10, 22, Math.PI * 1.5), INK, 0, -0.45); hk.rotation.z = Math.PI * 0.75 + 0.4;
  const legs = made.legs = new THREE.Group(); block.add(legs); for (const a of [-1.75, 1.75]) bar(legs, [0, -0.36], [a, -0.62], 0.05, 0.05, INK); legs.visible = false; made.sling = new THREE.Group(); block.add(made.sling);
  // where they lie: along the far side, their ends out behind with a red rag on
  const deck = made.deck = new THREE.Group(); made.deckY = Y(657); made.back = 1.95; deck.position.set(mx - 1.95 + 0.55, made.deckY, 0); b.add(deck);
  // the cab
  D.block(b, 526, 600, 826, 720, 1.2, YEL, 0, 0.14); cab(b, n, { back: X(545), front: X(772), sill: [1.6, 1.6], top: 3.05, c: YEL, wide: 1.06, glass: 2.3 }); seat(n, X(640), 1.36, DK);
  n.boom.position.set(0, 0, 0); return made;
}

// ---- World 6: the tower crane ------------------------------------------------------------
// `made.lift` is the cab, and it goes `made.rise` up the mast. `made.trolley` runs out along
// the arm at `made.high`; `rope`, `block` and `legs` hang under it.
export function buildTowerCraneModel() {
  const { made, n, b } = bare(buildLoaderModel()), R1 = '#e8452f', R2 = '#c23420', G1 = '#aab0b3', G2 = '#8b9296', high = made.high = 11.1, m = 0.42;
  // the bogie on its rails, and the blocks that keep it standing
  for (const x of [-1.15, 1.15]) { const w = pair(0.3, 1.5, ST); w.position.set(x, 0.42, 0); w.userData.r = 0.3; n.wheels.add(w); }
  const slab = (g, w, h, d, c, x, y, z = 0) => put(g, snugBox(w, h, d), c, x, y, z);
  slab(b, 3.1, 0.34, 1.3, R2, 0, 0.72); for (const x of [-1.0, 1.0]) slab(b, 0.95, 0.62, 1.5, G1, x, 1.18); slab(b, 0.95, 0.5, 1.2, G2, 0, 1.1);
  // the mast: four posts, rungs, and a cross between every two
  const lattice = (g, x0, x1, y0, y1, d, step, up, t = 0.13) => {
    const N = Math.round((up ? y1 - y0 : x1 - x0) / step);
    for (const z of [-d, d]) {
      if (up) for (const x of [x0, x1]) bar(g, [x, y0], [x, y1], t, t, R1, z); else for (const y of [y0, y1]) bar(g, [x0, y], [x1, y], t, t, R1, z);
      for (let k = 0; k < N; k++) { const a = k / N, e = (k + 1) / N, P = up ? [[x0, y0 + (y1 - y0) * a], [x1, y0 + (y1 - y0) * e]] : [[x0 + (x1 - x0) * a, y0], [x0 + (x1 - x0) * e, y1]], Q = up ? [[x1, P[0][1]], [x0, P[1][1]]] : [[P[0][0], y1], [P[1][0], y0]]; bar(g, P[0], P[1], t * 0.62, t * 0.62, R2, z); bar(g, Q[0], Q[1], t * 0.62, t * 0.62, R2, z); bar(g, up ? [x0, P[1][1]] : [P[1][0], y0], up ? [x1, P[1][1]] : [P[1][0], y1], t * 0.8, t * 0.8, R1, z); }
    }
  };
  lattice(b, -m, m, 1.2, high - 0.1, 0.36, 0.95, true); slab(b, 1.25, 0.32, 1.1, G2, 0, high + 0.05);
  lattice(b, 0.5, 11.4, high + 0.25, high + 0.95, 0.26, 0.9, false, 0.12); lattice(b, -3.4, -0.5, high + 0.25, high + 0.7, 0.26, 0.9, false, 0.12);
  for (const x of [-0.42, 0, 0.42]) slab(b, 0.38, 1.35, 1.0, G1, -2.9 + x, high - 0.1);
  bar(b, [0, high + 0.2], [0, high + 2.1], 0.26, 0.26, R1); for (const [x, y] of [[9.4, high + 0.95], [-2.9, high + 0.7]]) bar(b, [0, high + 2.05], [x, y], 0.05, 0.05, INK); const top = put(b, new THREE.SphereGeometry(0.17, 16, 12), YEL, 0, high + 2.2);
  top.castShadow = true;
  // the trolley, its rope, and what hangs on it
  const tr = made.trolley = new THREE.Group(); tr.position.set(6, high, 0); b.add(tr); slab(tr, 0.8, 0.2, 0.8, G2, 0, 0.1); for (const x of [-0.25, 0.25]) pin(tr, 0.12, 0.86, G1, x, 0.24);
  const hook = made.hook = new THREE.Group(); tr.add(hook); const rope = made.rope = new THREE.Group(); hook.add(rope); for (const z of [-0.1, 0.1]) put(rope, new THREE.CylinderGeometry(0.035, 0.035, 1, 8).translate(0, -0.5, 0), INK, 0, 0, z);
  const block = made.block = new THREE.Group(); hook.add(block); slab(block, 0.44, 0.42, 0.34, YEL, 0, -0.18); pin(block, 0.09, 0.4, ST, 0, -0.16); const hk = put(block, new THREE.TorusGeometry(0.13, 0.055, 10, 22, Math.PI * 1.5), INK, 0, -0.56); hk.rotation.z = Math.PI * 0.75 + 0.4;
  const legs = made.legs = new THREE.Group(); block.add(legs); for (const a of [-1.3, 1.3]) for (const z of [-0.5, 0.5]) { const o = bar(legs, [0, -0.6], [a, -1.04], 0.05, 0.05, INK); o.position.z = z / 2; o.rotation.x = 0; } legs.visible = false;
  // the cab, on the front of the mast: at the bottom until he is in it
  const lift = made.lift = new THREE.Group(); b.add(lift); made.rise = 7.7; slab(lift, 1.75, 0.2, 1.24, R2, 1.32, 1.5); slab(lift, 0.3, 1.5, 1.1, R2, 0.52, 2.2); slab(lift, 1.7, 0.62, 1.14, R1, 1.33, 1.85);
  cab(lift, n, { back: 0.62, front: 2.14, sill: [2.0, 2.0], top: 3.35, c: R1, wide: 1.06, glass: 2.6 }); seat(n, 1.2, 1.62, '#4b4c52'); lift.add(n.seat); n.seat.position.set(1.2, 1.62, 0); n.step.position.set(1.4, 0.55, 0.72);
  n.boom.position.set(0, 0, 0); return made;
}
