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
import { PAL } from './palette.js?v=82';
import { craftMat } from './craft.js?v=82';
import { buildLoaderModel, buildSkidderModel, buildPumpModel } from './rigs.js?v=82';
import { pair, chair } from './wheels.js?v=82';

const RED = '#dc3a35', DEEP = '#b52b2c', CREAM = '#f3dcae', GOLD = '#efb63c', INK = '#3a3a3f', GREY = '#77787f', LAMP = '#ff8a1c';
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
  const pane = new THREE.Group(); pane.position.set(front, glass, 0); pane.rotation.z = 0.08; b.add(pane); put(pane, new THREE.BoxGeometry(0.05, 0.62, wide - 0.18), CREAM);
  for (const z of [-0.19, 0.19]) put(pane, new THREE.SphereGeometry(0.07, 14, 10), '#2b2a30', 0.03, 0.08, z).scale.set(0.5, 1.5, 1);
  put(pane, new THREE.TorusGeometry(0.12, 0.02, 8, 18, Math.PI), '#2b2a30', 0.035, -0.1, 0).rotation.set(0, Math.PI / 2, Math.PI, 'YXZ');
  const mid = (a + e) / 2; can(b, 0.2, 0.09, base, mid, top + h + 0.04);
  put(b, new THREE.CapsuleGeometry(0.14, 0.12, 8, 18), new THREE.MeshLambertMaterial({ color: LAMP, emissive: LAMP, emissiveIntensity: 0.45 }), mid, top + h + 0.18);
  if (!n) return;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.2), new THREE.MeshBasicMaterial({ color: '#ffdc8a', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); f.position.x = 0.2; f.userData.noShadow = true;
  n.beacon.clear(); n.beacon.add(f); n.house.add(n.beacon); n.beacon.position.set(mid, top + h + 0.2 - n.house.position.y, 0);
}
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
  const { made, n, b } = bare(buildSkidderModel()), D = drawing(475, 922, 240), { X, Y } = D, G = '#34713f', DK = '#27552f', YEL = '#f3b71f';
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
  made.fill(0, 0);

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
