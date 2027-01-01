// EERI: THE DIGGER, THE WRECKING BALL AND THE PUMP, ANOTHER KIND EVERY TIME. The first of each that he meets is
// the plain one. All of these drive the way it does and one press still does the job; what is on the end of the
// arm is something else, what it works on is made of something else, and so is what happens to it:
//   magnet  a scrap heap. It all jumps up on to the magnet, and hangs there, until the magnet lets go
//   leaves  a heap of autumn. No bucket: a big fan on a pipe, and the leaves go everywhere
//   duck    the ball is a bath duck in a hard hat, and the wall is bathroom tiles
//   pins    a bowling ball, and the wall is ten pins. The second time the chain lets go of it
//   fish    the tank is made of glass, with fish in it, and the pool is dry (js/pool-fill.js). They move out
//   cone    the pond is milk, and there is a cornet on the tank
//   stars   the loader: they have fallen down in a heap. Out of the scoop they go back up, and make a picture
//   pumpkins  the loader: out they roll, and every bounce is a drum
// JOB is what is standing in the way (js/pieces.js asks it what to show); GEAR is what the machine wears.
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, shape, spring, M, lit } from './domino-events.js?v=144';
import { starShape } from './night-kinds.js?v=144';
import { cushion } from './farm-kinds.js?v=144';
import { buildLamp } from './light.js?v=144';

const { sin, cos, PI, max, min, abs, floor, hypot, atan2, sqrt } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ease = (k) => k * k * (3 - 2 * k);
const see = (c, o) => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });
const rod = (o, a, b, r, m, z = 0) => { const q = put(o, new THREE.Mesh(new THREE.CapsuleGeometry(r, hypot(b[0] - a[0], b[1] - a[1]), 6, 12), m), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); q.rotation.z = atan2(b[1] - a[1], b[0] - a[0]) - PI / 2; return q; };
const flat = (q) => { q.rotation.x = PI / 2; return q; }, bare = (n) => { for (const o of [...n.children]) if (!o.isGroup || !o.name) o.visible = false; };
const V = new THREE.Vector3(), Q = new THREE.Object3D();
/** a thing in the air: it comes down, bounces a little less each time, and stays */
function drop(p, dt, low, g = 24) {
  if (p.on !== 'fly') return false; p.vy -= g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz || 0) * dt; p.a += p.va * dt;
  if (p.y < low && p.vy < 0) { p.y = low; p.vy *= -0.36; p.vx *= 0.55; p.vz = (p.vz || 0) * 0.55; p.va *= 0.5; if (abs(p.vy) < 1.1) { p.on = 'rest'; p.vy = 0; } return true; } return false;
}
/** many of one thing, one draw for all of them */
function many(o, geo, mat, list, tints) {
  const m = new THREE.InstancedMesh(geo, mat, list.length), c = new THREE.Color(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m);
  list.forEach((p, i) => { if (tints) m.setColorAt(i, c.set(tints[p.c % tints.length])); });
  m.lay = () => { list.forEach((p, i) => { Q.position.set(p.x, p.y, p.z); Q.rotation.set(p.rx || 0, p.ry || 0, p.a); Q.scale.setScalar(p.s ?? 1); Q.updateMatrix(); m.setMatrixAt(i, Q.matrix); }); m.instanceMatrix.needsUpdate = true; }; m.lay(); return m;
}

// ---- scrap: one of each thing a kitchen and a garage have thrown out ------------------------
const TIN = ['#c9ced6', '#e2574c', '#4aa7c9', '#f0b93a', '#7d8792', '#6fb36a'];
const SCRAP = [
  (g, m) => { flat(cyl(g, 0.3, 0.3, 0.16, 0, 0, 0, m)); for (let k = 0; k < 8; k++) { const a = k * PI / 4; block(g, 0.13, 0.13, 0.15, cos(a) * 0.33, sin(a) * 0.33, 0, m, a); } flat(cyl(g, 0.12, 0.12, 0.18, 0, 0, 0, M('#3a3a3f'))); },      // a cog
  (g, m) => { rod(g, [-0.36, 0], [0.36, 0], 0.11, m); for (const s of [-1, 1]) { const q = cyl(g, 0.18, 0.18, 0.1, s * 0.4, 0, 0, m); q.rotation.z = PI / 2; } },                                                                             // a length of pipe
  (g, m) => { ring(g, 0.26, 0.06, 0, 0, 0, m); for (const a of [0, PI / 2]) block(g, 0.5, 0.07, 0.07, 0, 0, 0, m, a); flat(cyl(g, 0.09, 0.09, 0.2, 0, 0, 0, m)); },                                                                           // the wheel off a tap
  (g, m) => { cyl(g, 0.34, 0.28, 0.2, 0, 0, 0, m); rod(g, [0.34, 0.04], [0.8, 0.08], 0.05, M('#3a3a3f')); },                                                                                                                                 // a saucepan
  (g, m) => { cyl(g, 0.2, 0.2, 0.46, 0, 0, 0, M('#d9dde3')); cyl(g, 0.21, 0.21, 0.26, 0, 0, 0, m); },                                                                                                                                       // a tin
  (g, m) => { rod(g, [-0.3, 0], [0.26, 0], 0.07, m); const q = ring(g, 0.15, 0.06, 0.36, 0, 0, m); q.geometry = new THREE.TorusGeometry(0.15, 0.065, 8, 20, 4.6); q.rotation.z = 0.85; ring(g, 0.12, 0.05, -0.36, 0, 0, m); },                  // a spanner
  (g, m) => { ball(g, 0.3, 0, 0, 0, m).scale.set(1, 0.85, 1); rod(g, [0.2, 0], [0.46, 0.2], 0.06, m); ring(g, 0.24, 0.035, 0, 0.2, 0, M('#3a3a3f')); ball(g, 0.06, 0, 0.29, 0, M('#3a3a3f')); },                                            // a kettle
];
/** a thing made of a few parts, as one: its own colours are in it, white is whatever it is dyed */
function whole(make) {
  const g = new THREE.Group(), dye = M('#ffffff'), pos = [], nor = [], col = [], idx = [], v = new THREE.Vector3(), N = new THREE.Matrix3(); make(g, dye); g.updateMatrixWorld(true);
  g.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes, at = pos.length / 3, c = o.material === dye ? { r: 1, g: 1, b: 1 } : o.material.color; N.getNormalMatrix(o.matrixWorld); for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } const q = o.geometry.index; for (let i = 0; i < (q ? q.count : a.position.count); i++) idx.push(at + (q ? q.getX(i) : i)); });
  const b = new THREE.BufferGeometry(); for (const [n, l] of [['position', pos], ['normal', nor], ['color', col]]) b.setAttribute(n, new THREE.Float32BufferAttribute(l, 3)); b.setIndex(idx); return b;
}
const LEAF = ['#e8672c', '#f2a93b', '#d8432f', '#f6c84c', '#b9542a', '#cf8b2e'];
const leafGeo = () => { const s = new THREE.Shape(); s.moveTo(0, -0.2); s.quadraticCurveTo(0.17, -0.06, 0.12, 0.06); s.quadraticCurveTo(0.1, 0.15, 0, 0.24); s.quadraticCurveTo(-0.1, 0.15, -0.12, 0.06); s.quadraticCurveTo(-0.17, -0.06, 0, -0.2); const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, abs(p.getX(i)) * 0.5); g.computeVertexNormals(); return g; };

export const JOB = {
  // the roller: a heap of dough. It gives, and swells, and in the end there are biscuits in it
  pin(rows, W) {
    const root = new THREE.Group(), core = [], S = { h: rows, v: 0, want: rows, t: 0, out: 0 }, pale = M('#ffe9b8', 'felt'), dk = M('#f3cf8e', 'felt');
    const big = group(root, W / 2, 0, 0); for (let r = 0; r < rows; r++) { const o = put(big, new THREE.Mesh(cushion(), r % 2 ? dk : pale), (r % 2 ? 0.12 : -0.08), r + 0.5, 0); o.scale.set(W / 2 + 0.05, 0.62, 0.78); core.push(o); }
    const flour = many(root, new THREE.CircleGeometry(0.07, 7), new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), Array.from({ length: 40 }, (_, k) => ({ x: 0.3 + (k * 0.618 % 1) * (W - 0.6), y: 0.2 + (k * 0.7549 % 1) * (rows - 0.4), z: 0.82, a: k, s: 0.6 + (k % 4) * 0.25 })));
    const cuts = Array.from({ length: W }, (_, k) => { const g = group(root, k + 0.5, 0, 0.1), ic = M(['#ff8fb0', '#7fc4ea', '#ffffff', '#9fd58a'][k % 4], 'felt'), s = k % 3 === 1 ? starShape(0.42) : new THREE.Shape(); if (k % 3 === 0) s.absarc(0, 0, 0.36, 0, PI * 2); if (k % 3 === 2) { s.moveTo(0, -0.38); s.bezierCurveTo(-0.7, 0.1, -0.35, 0.55, 0, 0.2); s.bezierCurveTo(0.35, 0.55, 0.7, 0.1, 0, -0.38); } for (const [m, z, q] of [[M('#e0a55e', 'felt'), 0, 1], [ic, 0.1, 0.78]]) { const o = put(g, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }), m), 0, 0, z); o.scale.set(q, q, 1); } g.visible = false; return { g, y: 0, v: 0, a: 0 }; });
    return { root, nodes: {}, S, plain: true, show() {},
      press(left) { S.want = max(0.07, left); S.v -= 3; if (!left) S.out = 0.001; },
      step(dt) {
        const h = min(dt, 0.03); S.t += h; S.v += ((S.want - S.h) * 90 - S.v * 9) * h; S.h = max(0.05, S.h + S.v * h); const k = S.h / rows; big.scale.set(1 + (1 - k) * 0.05 - S.v * 0.004, k, 1 + (1 - k) * 0.12); flour.visible = S.want > 1.5; flour.scale.y = k;
        if (S.out) { S.out += h; cuts.forEach((c, i) => { const go = S.out - 0.25 - i * 0.09; if (go < 0) return; if (!c.g.visible) { c.g.visible = true; c.v = 7.5; c.g.position.z = -0.75 - (i % 2) * 0.12; } c.v -= 22 * h; c.y += c.v * h; if (c.y < 0.42) { c.y = 0.42; c.v = c.v < -1.5 ? -c.v * 0.42 : 0; } c.a += (c.v ? h * 6 : -c.a * h * 8); c.g.position.y = c.y; c.g.rotation.y = c.v ? c.a : 0; c.g.rotation.z = sin(S.t * 2 + i) * 0.06; }); }
      }, debug: () => ({ high: +S.h.toFixed(2), biscuits: cuts.filter((c) => c.g.visible).length }) };
  },
  magnet(rows, W) {
    const root = new THREE.Group(), list = [], core = [];
    for (let r = 0; r < rows; r++) {
      const f = block(root, W - 0.3, 0.96, 0.9, W / 2, r + 0.48, -0.1, M('#5b5f68', 'balsa')); core.push(f); const n = W * 4;
      for (let k = 0; k < n; k++) { const i = list.length; list.push({ kind: (i * 3 + r) % SCRAP.length, c: i * 5 + r, r, x: 0.32 + (k % (n / 2)) * (W - 0.64) / (n / 2 - 1), y: r + (k < n / 2 ? 0.27 : 0.72), z: 0.42 + (k % 3) * 0.13, a: k * 1.9, ry: (k % 5 - 2) * 0.22, vx: 0, vy: 0, vz: 0, va: 0, on: 'still' }); }
    }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), sets = SCRAP.map((make, k) => many(root, whole(make), mat, list.filter((p) => p.kind === k), TIN)), lay = () => sets.forEach((m) => m.lay());
    return { root, nodes: {}, list, core, lay, plain: true, show(dug) { core.forEach((f, r) => { f.visible = r < rows - dug; }); } };
  },
  leaves(rows, W) {
    const root = new THREE.Group(), core = [], list = [], heap = M('#c4602c', 'felt');
    for (let r = 0; r < rows; r++) {
      const g = group(root); core.push(g); block(g, W - 0.5, r === rows - 1 ? 0.8 : 1.02, 0.95, W / 2, r + (r === rows - 1 ? 0.4 : 0.5), -0.06, heap); for (let k = 0; k < W + 1; k++) { const s = 0.62 - (r === rows - 1 && (k === 0 || k === W) ? 0.16 : 0); ball(g, s, 0.42 + k * (W - 0.84) / W, r + 0.46, -0.1, heap).scale.set(1.12, r === rows - 1 ? 0.86 : 1, 1); }
      for (let k = 0; k < 130; k++) { const u = (k * 0.618) % 1, v = (k * 0.7549 + r * 0.3) % 1, top = r === rows - 1 && k % 3 === 0; list.push({ r, c: k * 7 + r, x: 0.05 + u * (W - 0.1), y: top ? r + 0.86 + v * 0.12 : r + 0.02 + v * 0.95, z: top ? rnd(-0.6, 0.6) : 0.5 + rnd(0, 0.16), a: rnd(0, 6.3), rx: top ? -1.2 : rnd(-0.5, 0.2), ry: rnd(-0.5, 0.5), s: rnd(0.95, 1.35), vx: 0, vy: 0, va: 0, on: 'still' }); }
    }
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), mesh = many(root, leafGeo(), mat, list, LEAF);
    return { root, nodes: {}, list, mesh, plain: true, show(dug) { core.forEach((f, r) => { f.visible = r < rows - dug; }); } };
  },
  stars(rows, W) {
    const root = new THREE.Group(), core = [], list = [], per = W * 2; for (let r = 0; r < rows; r++) { core.push(block(root, W - 0.6, 0.94, 0.7, W / 2, r + 0.47, -0.25, M('#4b5196', 'felt'))); for (let k = 0; k < per; k++) list.push({ r, c: k + r, x: 0.42 + (k % W) * (W - 0.84) / (W - 1) + (k < W ? 0 : 0.2) * (r % 2 ? -1 : 1), y: r + (k < W ? 0.3 : 0.74), z: 0.3 + (k % 3) * 0.13, a: k * 1.3 + r, ry: (k % 5 - 2) * 0.12, s: 1, vx: 0, vy: 0, vz: 0, va: 0, on: 'still' }); }
    const geo = new THREE.ExtrudeGeometry(starShape(0.5, 0.56), { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); geo.center(); const mesh = many(root, geo, new THREE.MeshLambertMaterial({ emissive: '#a07a28', emissiveIntensity: 0.75 }), list, ['#ffd84a', '#ffc21f', '#ffe88a', '#ffb347']);
    return { root, nodes: {}, list, mesh, plain: true, show(dug) { core.forEach((f, r) => { f.visible = r < rows - dug; }); } };
  },
  pumpkins(rows, W) {
    const root = new THREE.Group(), core = [], list = [], geo = whole((g, dye) => { for (let k = 0; k < 9; k++) { const a = k * PI * 2 / 9; ball(g, 0.3, cos(a) * 0.24, 0, sin(a) * 0.24, dye).scale.set(0.86, 1.12, 0.86); } cyl(g, 0.05, 0.09, 0.24, 0.02, 0.4, 0, M('#5f8f3a')); const l = ball(g, 0.14, 0.17, 0.35, 0.05, M('#6fa544')); l.scale.set(1.3, 0.18, 0.8); });
    for (let r = 0; r < rows; r++) { core.push(block(root, W - 0.8, 0.8, 0.6, W / 2, r + 0.42, -0.35, M('#b06a2a', 'felt'))); for (let k = 0; k < W + 1; k++) { const s = [1.02, 0.86, 0.95, 0.8, 0.98][(k + r * 2) % 5]; list.push({ r, c: k + r * 3, x: 0.5 + k * (W - 1) / W, y: r + 0.42 * s, z: 0.12 + (k % 2) * 0.32, a: (k % 3 - 1) * 0.22, ry: k, s, vx: 0, vy: 0, vz: 0, va: 0, on: 'still' }); } }
    const mesh = many(root, geo, new THREE.MeshLambertMaterial({ vertexColors: true }), list, ['#f08a28', '#f5a33a', '#e2701f', '#e9c04e', '#f0922c', '#d9d9a0']);
    return { root, nodes: {}, list, mesh, plain: true, show(dug) { core.forEach((f, r) => { f.visible = r < rows - dug; }); } };
  },
  duck(rows, W) {
    const root = new THREE.Group(), core = block(root, W - 0.1, rows, 1.3, W / 2, rows / 2, -0.06, M('#d9d2c4', 'balsa')), list = [], S = 0.5, nx = W / S, ny = rows / S;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) list.push({ x: (i + 0.5) * S, y: (j + 0.5) * S, z: 0.64, a: 0, c: j === ny - 3 ? 2 : (i + j) % 2, s: 1, vx: 0, vy: 0, va: 0, on: 'still' });
    const mesh = many(root, block(new THREE.Group(), 0.46, 0.46, 0.12, 0, 0, 0, M('#fff')).geometry, new THREE.MeshLambertMaterial({ color: '#ffffff' }), list, ['#f4f8f7', '#86d0dc', '#3f9fc0']);
    const cap = block(root, W + 0.16, 0.2, 1.6, W / 2, rows + 0.02, -0.02, M('#3f9fc0')), steel = M('#b9c0c8'), pipe = group(root, W - 0.6, 0, 0.82); rod(pipe, [0, 1.1], [0, 3.1], 0.05, steel); rod(pipe, [0, 3.1], [-0.5, 3.2], 0.05, steel); cyl(pipe, 0.1, 0.24, 0.16, -0.55, 3.08, 0, steel); flat(ring(pipe, 0.13, 0.045, 0, 1.1, 0.1, M('#e2574c'))).rotation.x = 0;
    return { root, nodes: {}, list, mesh, core, cap, pipe, plain: true, show(hits) { core.visible = cap.visible = hits < 2; } };
  },
  pins(rows, W) {
    const root = new THREE.Group(), list = [], P = [[0, -0.9], [0.17, -0.86], [0.36, -0.4], [0.44, 0.1], [0.36, 0.72], [0.2, 1.3], [0.16, 1.52], [0.25, 1.86], [0.24, 2.1], [0.13, 2.3], [0, 2.36]].map(([x, y]) => new THREE.Vector2(x * 1.15, y)), geo = new THREE.LatheGeometry(new THREE.SplineCurve(P).getPoints(34).map((p) => p.setX(max(0, p.x))), 26), white = M('#fff8ea'), red = M('#e23b36');
    for (let c = 0; c < 4; c++) for (let k = 0; k <= c; k++) { const g = group(root); put(g, new THREE.Mesh(geo, white), 0, 0); for (const y of [1.28, 1.52]) { const q = cyl(g, 0.245, 0.25, 0.1, 0, y, 0, red); q.scale.setScalar(1); } g.scale.setScalar(rows * 0.29); const s = rows * 0.29; list.push({ g, s, low: 0.9 * s, x: 0.5 + c * (W - 1) / 3, y: 0.9 * s, z: (k - c / 2) * 0.62 - 0.12, a: 0, av: 0, rx: 0, ry: 0, wob: 0, vx: 0, vy: 0, vz: 0, va: 0, on: 'still' }); }
    const lay = (p) => { p.g.position.set(p.x, p.y, p.z); p.g.rotation.set(p.rx, p.ry, p.a); }; list.forEach(lay);
    return { root, nodes: {}, list, lay, plain: true, show() {} };
  },
};
/** a small one of what is in the way, to pin on the job board (js/board.js) */
export function pinned(how) {
  const g = new THREE.Group(); if (JOB[how]) { const o = JOB[how](3, 4); o.root.scale.set(0.52, 0.52, 0.12); o.root.position.set(-1.04, -0.8, 0); g.add(o.root); return g; }
  if (how !== 'fish') return null; const c = ['#d8f4fa', '#45b4dc', '#2f8fc4']; c.forEach((q, k) => { const w = shape([[-1.15, -0.85], [1.15, -0.85], ...Array.from({ length: 17 }, (_, i) => [1.15 - i * 2.3 / 16, 0.35 - k * 0.22 + (i % 2) * 0.1])], M(q), 0.04); w.position.z = k * 0.05; g.add(w); });
  [['#ff7a3d', -0.45, -0.3, 1], ['#ffd23f', 0.5, -0.5, -1]].forEach(([q, x, y, f]) => { const o = group(g, x, y, 0.2); o.scale.set(f * 1.5, 1.5, 0.3); ball(o, 0.2, 0, 0, 0, M(q)).scale.set(1.35, 0.95, 0.5); o.add(shape([[-0.2, 0], [-0.44, 0.17], [-0.37, 0], [-0.44, -0.17]], M(q), 0.05)); ball(o, 0.05, 0.14, 0.05, 0.1, M('#1a1410')); }); return g;
}
/** what the water looks like when it is not water (js/pieces.js `Flood`) */
export const POND = { cone: ['#fffdf6', '#fff3dc', '#fffdf6', '#f7e6c8', '#ecd6b2'] };

// ---- what the machine wears -------------------------------------------------------------------
// `P` is the machine, `w` what it can make happen, and `job` is given to it once the level is built
export const GEAR = {
  // for flowers as tall as trees: scissors
  scissors(P, w) {
    const n = P.n, steel = M('#d5dbe0'), dk = M('#a9b2ba'), red = M('#e2503f'), pin = M('#ffc22e'); bare(n.bucket); for (const o of n.bucket.children) o.visible = false; const g = group(n.bucket), S = { k: 0, t: 0, snips: 0 }; rod(g, [0, 0], [-0.55, -0.55], 0.12, M('#34713f')); const at = group(g, -0.7, -0.75, 0.15); void w;
    const half = [1, -1].map((s) => { const q = group(at, 0, 0, s * 0.07), b = new THREE.Shape(); b.moveTo(-0.15, -s * 0.16); b.lineTo(1.75, s * 0.02); b.quadraticCurveTo(1.7, s * 0.2, 1.3, s * 0.25); b.lineTo(-0.1, s * 0.22); b.closePath(); put(q, new THREE.Mesh(new THREE.ExtrudeGeometry(b, { depth: 0.07, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }), s > 0 ? steel : dk)); rod(q, [-0.05, 0], [-0.55, -s * 0.24], 0.09, red); const o = ring(q, 0.3, 0.09, -0.86, -s * 0.34, 0.03, red); o.scale.x = 1.2; return { q, s }; });
    flat(cyl(at, 0.14, 0.14, 0.4, 0, 0, 0.03, pin));
    return { step(dt) { const h = min(dt, 0.04), on = P.sawing; S.t += h * (on ? 9 : 0); const want = on ? 0.32 + 0.3 * cos(S.t) : 0.2; S.k += (want - S.k) * min(1, h * 16); half.forEach(({ q, s }) => { q.rotation.z = s * S.k; }); const a = n.boom.rotation.z + n.stick.rotation.z + n.bucket.rotation.z; g.rotation.z = -a; g.position.set(0, 0, 0);
      const up = at.getWorldPosition(at.userData.w ||= new THREE.Vector3()).y, d = Math.max(0, 4.62 - up); g.position.set(d * Math.sin(a), d * cos(a), 0); }, hit() {}, debug: () => ({ how: 'scissors', y: at.getWorldPosition(new THREE.Vector3()).y }) };
  },
  // a rolling pin where the drum was, and a cook's hat on the roof
  pin(P, w) {
    const drum = P.suit?.drum || P.S?.drum, r = drum.userData.r, wood = M('#e0ae6c', 'balsa'), dk = M('#b9803f', 'balsa'), red = M('#d8432f'); drum.children.forEach((o) => { o.visible = false; });
    flat(cyl(drum, r, r, 1.36, 0, 0, 0, wood, 30)); for (const s of [-1, 1]) { flat(cyl(drum, r * 0.7, r * 0.7, 0.05, 0, 0, s * 0.69, dk)); flat(cyl(drum, 0.17, 0.17, 0.3, 0, 0, s * 0.82, red)); ball(drum, 0.2, 0, 0, s * 0.98, red); for (let k = 0; k < 5; k++) { const a = k * PI * 0.4; ball(drum, 0.09, cos(a) * r * 0.84, sin(a) * r * 0.84, s * 0.68, M('#fff6e2', 'felt')).scale.z = 0.4; } } for (let k = 0; k < 8; k++) block(drum, 0.05, 0.03, 1.2, cos(k * PI / 4) * r, sin(k * PI / 4) * r, 0, dk, k * PI / 4 + PI / 2);
    const hat = group(P.n.house, 0.02, 2.62, 0), white = M('#ffffff', 'felt'); cyl(hat, 0.46, 0.42, 0.36, 0, 0.1, 0, white, 28); const puff = group(hat, 0, 0.3, 0); for (let k = 0; k < 6; k++) ball(puff, 0.3, cos(k * PI / 3) * 0.32, 0.14, sin(k * PI / 3) * 0.32, white); ball(puff, 0.4, 0, 0.26, 0, white); let a = 0, v = 0, was = 0; void w;
    return { hat, step(dt) { const h = min(dt, 0.03); v += (-a * 70 - v * 5 - (P.vx - was) * 12) * h; was = P.vx; a += v * h; puff.rotation.z = clamp(a, -0.4, 0.4); }, hit() {}, debug: () => ({ how: 'pin' }) };
  },
  magnet(P, w) {
    const n = P.n, S = { sway: 0, v: 0, was: 0, wait: 0, held: 0, let: 0 }; bare(n.bucket); const g = group(n.bucket), arm = group(g), red = M('#dd3a33'), grey = M('#4a4b52'), tip = M('#e9ecef');
    cyl(arm, 0.17, 0.17, 0.34, 0, -0.12, 0, grey); const bow = put(arm, new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.2, 14, 30, PI), red), 0, -0.74, 0); bow.scale.z = 1.25;
    for (const s of [-1, 1]) { cyl(arm, 0.2, 0.2, 0.3, s * 0.44, -0.88, 0, red).scale.z = 1.25; cyl(arm, 0.21, 0.21, 0.24, s * 0.44, -1.13, 0, tip).scale.z = 1.25; }
    const sparks = Array.from({ length: 6 }, () => { const o = new THREE.Group(); for (let k = 0; k < 3; k++) { const q = block(o, 0.05, 0.17, 0.05, (k % 2) * 0.07, -k * 0.13, 0, lit('#fff2a0', 0.9), k % 2 ? 0.7 : -0.7); q.castShadow = false; } arm.add(o); o.visible = false; return o; });
    const fall = (list, W) => { for (const p of list) if (p.on === 'held') Object.assign(p, { on: 'fly', vx: rnd(-2.4, 2.4), vy: rnd(-1, 2.5), vz: rnd(-2.6, -1.1), va: rnd(-7, 7), low: rnd(0.16, 0.3) }); S.let++; S.held = 0; P.stickTarget = -1.35; w.audio.clank(); w.audio.sigh(); };
    return { over: 1.35, S,
      bite() { const J = this.job; if (!J) return; const row = max(-1, ...J.list.filter((p) => p.on === 'still').map((p) => p.r)); let k = 0; for (const p of J.list) if (p.r === row) { p.on = 'pull'; p.t = -(k++) * 0.016; p.from = [p.x, p.y, p.z]; p.i = S.held++; } S.wait = 1.5; w.audio.clank(); },
      step(dt) {
        const J = this.job, on = P.digging, h = min(dt, 0.04); S.v += (-S.sway * 60 - S.v * 4 - (P.vx - S.was) * 9) * h; S.was = P.vx; S.sway += S.v * h;
        arm.rotation.z = clamp(S.sway, -0.5, 0.5) * P.face; g.rotation.z = -n.boom.rotation.z - n.stick.rotation.z - n.bucket.rotation.z;
        sparks.forEach((o, i) => { o.visible = on && !w.reduced && sin(P.t * 31 + i * 2.3) > 0.1; o.position.set((i % 2 ? 0.44 : -0.44) + sin(i * 9 + P.t * 7) * 0.2, -1.36 - (i % 3) * 0.12, (i - 2.5) * 0.09); });
        if (!J) return; V.set(0, -1.28, 0); arm.updateWorldMatrix(true, false); arm.localToWorld(V); const O = J.at, mx = V.x - O[0], my = V.y - O[1], mz = V.z;
        for (const p of J.list) {
          if (p.on === 'still') { if (on && !w.reduced) { p.ry = sin(P.t * 37 + p.x * 9) * 0.3; } continue; }
          if (p.on === 'pull' || p.on === 'held') {      // each has its own place in the bunch
            const y = -0.1 - sqrt((p.i % 16) / 16) * 0.75, r = 0.42 + floor(p.i / 16) * 0.13 + sin((p.i % 16) / 16 * PI) * 0.2, a = p.i * 2.4, X = mx + cos(a) * r, Y = my + y * 0.95, Z = mz + sin(a) * r * 0.75 + 0.1;
            p.t += h; const k = p.on === 'held' ? 1 : clamp(p.t / 0.22, 0, 1), e = k * k; p.x = p.from[0] + (X - p.from[0]) * e; p.y = p.from[1] + (Y - p.from[1]) * e; p.z = p.from[2] + (Z - p.from[2]) * e; p.a += (1 - k) * 14 * h;
            if (k >= 1 && p.on === 'pull') { p.on = 'held'; S.v += rnd(-0.5, 0.5); if (p.i % 3 === 0) w.audio._blip(900 + (p.i * 131) % 900, 0.07, 'triangle', 0.08, 0.9); }
          } else if (drop(p, h, p.low) && p.vy > 1.5 && w.audio) w.audio._blip(500 + (p.i * 97) % 800, 0.08, 'square', 0.03, 0.8);
        }
        if (on || S.held || J.list.some((p) => p.on === 'fly')) J.lay();
        // all of it up there and nothing left to dig: high up with it, and the magnet lets go
        const last = S.held && !on && !J.list.some((p) => p.on === 'still'); this.lift = !!last; if (last) P.boomTarget = 0.95;
        if (last && (S.wait -= dt) < 0) fall(J.list);
      },
      debug: () => ({ held: S.held, let: S.let }) };
  },

  leaves(P, w) {
    const n = P.n, S = { spin: 0, blown: 0, hum: 0 }; bare(n.bucket); const g = group(n.bucket), or = M('#f0862c'), dark = M('#3a3a3f'), cream = M('#fff1d2');
    const drum = flat(cyl(g, 0.5, 0.5, 0.5, 0.05, 0, 0, or, 30)); flat(ring(g, 0.47, 0.07, 0.05, 0, 0.26, cream)).rotation.x = 0; flat(cyl(g, 0.42, 0.42, 0.02, 0.05, 0, 0.26, dark)); void drum;
    const fan = group(g, 0.05, 0, 0.29); for (let k = 0; k < 6; k++) { const q = block(fan, 0.15, 0.36, 0.03, -sin(k * PI / 3) * 0.2, cos(k * PI / 3) * 0.2, 0, cream, k * PI / 3); q.rotation.y = 0.5; } flat(cyl(fan, 0.09, 0.09, 0.06, 0, 0, 0.01, or));
    const tube = cyl(g, 0.36, 0.24, 0.95, 0.85, -0.12, 0, or); tube.rotation.z = -PI / 2; for (const x of [0.62, 0.86, 1.1]) { const q = ring(g, 0.3 + (x - 0.86) * 0.12, 0.035, x, -0.12, 0, cream); q.rotation.y = PI / 2; } const lip = ring(g, 0.36, 0.07, 1.33, -0.12, 0, dark); lip.rotation.y = PI / 2; const hole = cyl(g, 0.33, 0.33, 0.02, 1.33, -0.12, 0, M('#1f1f24')); hole.rotation.z = PI / 2;
    const puff = Array.from({ length: 9 }, (_, k) => { const m = put(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.5, 4, 8), see('#ffffff', 0.7))); m.rotation.z = PI / 2; m.castShadow = false; m.visible = false; return { m, k: k / 9, y: rnd(-0.3, 0.3), z: rnd(-0.3, 0.4) }; });
    return { still: true, S,
      // it does not dip and scoop: it holds still, low, and blows
      path: (k, gx, gy) => [gx - 2.05, max(0.75, gy * 0.72 + 0.2) + sin(P.t * 3) * 0.12],
      bite() { const J = this.job; if (!J) return; const row = max(-1, ...J.list.filter((p) => p.on === 'still').map((p) => p.r)), f = P.face; for (const p of J.list) if (p.r === row) Object.assign(p, { on: 'blow', t: 0, life: rnd(3.2, 7), vx: f * rnd(4, 15), vy: rnd(2.5, 10), vz: rnd(-3.4, 1.2), va: rnd(-9, 9), ph: rnd(0, 6), x: p.x, }); S.blown++; w.audio._noise(0.7, 0.22, 700, 0.5); },
      step(dt) {
        const J = this.job, on = P.digging, h = min(dt, 0.04); S.spin += ((on ? 26 : 1.2) - S.spin) * min(1, 4 * h); fan.rotation.z -= S.spin * h; g.rotation.z = (on ? -0.02 + sin(P.t * 5) * 0.13 : -0.35) - n.boom.rotation.z - n.stick.rotation.z - n.bucket.rotation.z;
        if (on && (S.hum -= dt) < 0) { S.hum = 0.14; w.audio._noise(0.2, 0.05, 520, 0.7); }
        for (const p of puff) { p.k = (p.k + h * 2.6) % 1; p.m.visible = on; p.m.position.set(1.5 + p.k * 2.2, -0.12 + p.y * (0.7 + p.k * 1.6), p.z * (0.7 + p.k)); p.m.material.opacity = 0.75 * (1 - p.k); }
        if (!J) return; let busy = on; for (const p of J.list) {
          if (p.on === 'still') { if (on && !w.reduced) p.ry = sin(P.t * 21 + p.x * 7 + p.y * 5) * 0.6; continue; }
          if (p.on !== 'blow') continue; busy = true; p.t += h; const q = min(1, h * 1.7); p.vx += (sin(P.t * 1.7 + p.ph) * 1.3 - p.vx) * q * 0.8; p.vy += (-1.5 + sin(P.t * 2.3 + p.ph * 2) * 0.9 - p.vy) * q; p.vz -= p.vz * q; p.x += p.vx * h; p.y += p.vy * h; p.z = clamp(p.z + p.vz * h, -3.4, 1.3); p.a += p.va * h; p.va -= p.va * q * 0.4; p.rx = sin(P.t * 3 + p.ph) * 0.9; p.ry = cos(P.t * 2.4 + p.ph) * 0.9;
          if (p.y < 0.05) { p.y = 0.05; p.vx = p.vy = p.vz = p.va = 0; p.rx = -1.35; p.ry = 0; } p.life -= h; if (p.life < 0.8) p.s *= 1 - 3 * h; if (p.life < 0) { p.on = 'gone'; p.s = 0; }
        }
        if (busy) J.mesh.lay();
      },
      debug: () => ({ blown: S.blown }) };
  },

  duck(P, w) {
    const n = P.n, S = { a: 0, v: 0, was: 'rest', hits: 0 }; bare(n.ball); const g = group(n.ball, 0, 0.2); g.scale.setScalar(0.92); const y = M('#ffd02e'), o = M('#f5762a'), k = M('#1a1410'), white = M('#ffffff'), d = group(g);
    const body = ball(d, 0.74, 0, -0.1, 0, y); body.scale.set(1.18, 0.86, 1); const t = put(d, new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 18), y), -0.82, 0.16, 0); t.rotation.z = 0.95; t.scale.z = 1.3; for (const s of [-1, 1]) { const q = ball(d, 0.4, -0.12, -0.02, s * 0.6, M('#f7bd1c')); q.scale.set(1.15, 0.7, 0.42); q.rotation.z = 0.25; }
    const head = group(d, 0.46, 0.62); ball(head, 0.47, 0, 0, 0, y); const b = ball(head, 0.24, 0.48, -0.08, 0, o); b.scale.set(1.15, 0.38, 1); const c = ball(head, 0.2, 0.44, -0.17, 0, M('#d95d18')); c.scale.set(1, 0.3, 0.9); for (const s of [-1, 1]) { ball(head, 0.085, 0.33, 0.13, s * 0.27, k); ball(head, 0.03, 0.39, 0.17, s * 0.29, white); }
    const hat = group(head, -0.05, 0.2); hat.rotation.z = 0.16; const dome = put(hat, new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 12, 0, PI * 2, 0, PI / 2), M('#ef5a3c')), 0, 0); dome.scale.y = 0.86; cyl(hat, 0.54, 0.54, 0.06, 0.05, 0.02, 0, M('#ef5a3c')); block(hat, 0.86, 0.1, 0.13, 0, 0.36, 0, M('#ffd9a0')); ring(hat, 0.1, 0.04, 0, 0.46, 0, k);
    const soap = Array.from({ length: 26 }, () => { const m = put(P.group.parent, new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), see('#dff6ff', 0.6))); m.castShadow = false; m.visible = false; const s = put(m, new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })), -0.4, 0.45, 0.7); s.castShadow = false; return { m, t: 9 }; });
    return { S,
      hit(done, x, y0) {
        const J = this.job; S.hits++; S.v += 13; w.audio.squeak(0.7); setTimeout(() => w.audio.squeak(1), 130); if (!J) return; const lx = x - J.at[0], ly = y0 - J.at[1];
        J.list.map((p) => [hypot(p.x - lx, p.y - ly), p]).sort((a, b) => a[0] - b[0]).forEach(([l, p], i) => { if (p.on !== 'still' || (!done && i > 21)) return; Object.assign(p, { on: 'fly', vx: P.face * rnd(-1.5, 5), vy: rnd(1.5, 7), vz: done ? rnd(-3.4, 1) : rnd(0.2, 0.9), va: rnd(-9, 9), low: 0.07 + rnd(0, 0.06) }); });
        if (done) { J.pipe.visible = false; w.paper(x, y0, 40, 0.8); } soap.forEach((q, i) => { if (done || i < 12) Object.assign(q, { t: -i * 0.03, x: x + rnd(-1.4, 1.8), y: y0 + rnd(-1.6, 1.2), z: rnd(0.2, 1.2), r: rnd(0.1, 0.32), ph: rnd(0, 6) }); });
      },
      step(dt) {
        const h = min(dt, 0.03), J = this.job; if (P.swing !== S.was) { if (P.swing === 'wind') { S.v -= 4; w.audio.squeak(0.45); } S.was = P.swing; }
        S.v += (-S.a * 210 - S.v * 7) * h; S.a = clamp(S.a + S.v * h, -0.4, 0.4); d.scale.set(1 - S.a, 1 + S.a * 0.7, 1 + S.a * 0.4); head.rotation.z = -n.arm.rotation.z * 0.12 + sin(P.t * 1.6) * 0.05; g.rotation.z = -n.arm.rotation.z * 0.35 - n.boom.rotation.z * 0.35;
        for (const q of soap) { q.t += h; const k = q.t / 2.6; q.m.visible = k > 0 && k < 1; if (q.m.visible) { q.m.position.set(q.x + sin(q.t * 2 + q.ph) * 0.25, q.y + q.t * 1.15, q.z); q.m.scale.setScalar(q.r * min(1, k * 9)); } }
        let go = false; if (J) for (const p of J.list) if (p.on === 'fly') { go = true; drop(p, h, p.low); p.z = min(p.z, 0.78); if (p.on === 'rest') { p.rx = -PI / 2 + rnd(-0.12, 0.12); p.a = 0; p.ry = 0; } } if (go) J.mesh.lay();
      },
      debug: () => ({ hits: S.hits }) };
  },

  pins(P, w) {
    const n = P.n, S = { hits: 0, roll: null, knock: 0 }; bare(n.ball); const make = (o) => { const g = group(o), m = M('#6a45b8'); ball(g, 0.72, 0, 0, 0, m); /* two pale bands and no finger holes: three dark dots on a ball are a face */ for (const t of [-0.3, 0.3]) { const q = ring(g, sqrt(0.72 ** 2 - t * t), 0.055, 0.055, 0, 0, M('#c9b3f5')); q.rotation.set(PI / 2, 0, 0); const turn = group(g); turn.rotation.z = 0.5; turn.add(q); q.position.set(0, t, 0); } return g; };
    const held = make(n.ball), loose = make(P.group.parent), hook = group(n.ball); cyl(hook, 0.2, 0.2, 0.2, 0, 0.74, 0, M('#3a3a3f')); loose.visible = false;
    const push = (p, vx, i) => { if (p.on !== 'still') return; Object.assign(p, { on: 'tip', vx: vx * rnd(0.5, 1), vy: rnd(1, 6), vz: rnd(-3.4, -1.2), va: -P.face * rnd(3, 8), t: 0, i }); S.knock++; w.audio._blip(rnd(620, 980), 0.09, 'triangle', 0.22, 0.7); w.audio._noise(0.05, 0.12, 1700, 2); };
    return { S,
      hit(done, x, y0) {
        const J = this.job; S.hits++; w.audio.thunk(); if (!J) return; const lx = x - J.at[0], f = P.face, near = [...J.list].filter((p) => p.on === 'still').sort((a, b) => (a.x - b.x) * f || b.z - a.z);
        if (!done) { near.slice(0, 3).forEach((p, i) => push(p, f * 5, i)); near.slice(3).forEach((p) => { p.av = -f * rnd(1.2, 2.6); }); return; }
        held.visible = false; loose.visible = true; S.roll = { x: lx, y: y0 - J.at[1], z: 0, vx: f * 10.5, vy: 1, a: 0, t: 0, x0: lx }; w.audio.toss();
      },
      step(dt) {
        const h = min(dt, 0.03), J = this.job; if (!J) return;
        for (const p of J.list) {
          if (p.on === 'still') { p.av += (-p.a * 70 - p.av * 1.7) * h; p.a += p.av * h; p.g.position.set(p.x - sin(p.a) * p.low, p.y, p.z); p.g.rotation.z = p.a; continue; }
          if (p.on !== 'tip') continue; p.vy -= 24 * h; p.x += p.vx * h; p.y += p.vy * h; p.z = max(-3.1, p.z + p.vz * h); p.a += p.va * h; const lie = abs(cos(p.a)), low = 0.36 * p.s + lie * 0.9 * p.s;
          if (p.y < low) { p.y = low; if (p.vy < -3) { p.vy *= -0.34; p.vx *= 0.7; } else p.vy = 0; p.vx *= 1 - 2.2 * h; p.vz *= 1 - 1.5 * h; const flatTo = (floor(p.a / PI) + 0.5) * PI; p.va += ((flatTo - p.a) * 60 - p.va * 5) * h; if (p.vy === 0 && abs(p.va) < 0.08 && abs(p.vx) < 0.1 && p.z < -1.05) p.on = 'rest'; if (p.z > -1.15) p.vz = min(p.vz, -1.6); } J.lay(p);
        }
        const r = S.roll; if (!r) return; r.t += h; const low = 0.72; if (r.t < 6) { r.vy -= 24 * h; r.y += r.vy * h; if (r.y < low) { r.y = low; if (r.vy < -4) { w.audio.thunk(); r.vy *= -0.25; } else r.vy = 0; } r.x += r.vx * h; const gone = abs(r.x - r.x0) - 5; if (gone > 0) { r.vx *= 1 - 1.7 * h; r.z += (-2 - r.z) * min(1, 2 * h); } r.a -= r.vx * h / low;
          J.list.forEach((p, i) => { if (p.on === 'still' && (r.x + P.face * 0.8 - p.x) * P.face > 0) push(p, r.vx, i); }); if (r.t > 0.8 && !r.told) { r.told = true; J.list.forEach((p, i) => push(p, r.vx, i)); [523, 659, 784, 1047, 1319].forEach((q, i) => setTimeout(() => w.audio._blip(q, 0.3, 'triangle', 0.18, 1), i * 95)); w.paper(J.at[0] + 2, J.at[1] + 2.5, 130, 1.2); } }
        loose.position.set(J.at[0] + r.x, J.at[1] + r.y, r.z); loose.rotation.z = r.a;
      },
      debug: () => ({ hits: S.hits, down: S.knock, loose: !!S.roll }) };
  },

  stars(P, w) {
    const S = { up: 0, end: 0, lit: 0 }, scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    return { S,
      bite() { const J = this.job; if (!J) return; const row = max(-1, ...J.list.filter((p) => p.on === 'still').map((p) => p.r)); let k = 0; for (const p of J.list) if (p.r === row) Object.assign(p, { on: 'scoop', t: -(k++) * 0.09, i: S.up++, from: [p.x, p.y, p.z] }); w.audio._noise(0.2, 0.12, 2600, 1.5); },
      step(dt) {
        const J = this.job, h = min(dt, 0.04); if (!J) return; const N = J.list.length, W = J.at && J.W || (J.W = max(...J.list.map((p) => p.x)) + 0.42); if (!J.glow) { J.glow = buildLamp(THREE, { x: W / 2, y: 6.4, r: 5.5, colour: '#ffd87a', i: 0, z: -2.6 }); J.root.parent.add(J.glow); } let busy = false;
        for (const p of J.list) {
          if (p.on === 'still') { p.s = 1 + (w.reduced ? 0 : 0.06 * sin(P.t * 2.6 + p.x * 3 + p.y * 5)); continue; } busy = true; p.t += h;
          // one big star, and its outline is made of them
          const e = p.i / N * 10, j = floor(e), q = e - j, at = (m) => { const a = m * PI / 5, d = m % 2 ? 1.15 : 2.5; return [W / 2 + sin(a) * d, 6.3 + cos(a) * d]; }, A = at(j), B = at(j + 1), X = A[0] + (B[0] - A[0]) * q, Y = A[1] + (B[1] - A[1]) * q;
          const k = clamp(p.t / 1.0, 0, 1), u = ease(k); p.x = p.from[0] + (X - p.from[0]) * u + sin(k * PI) * -1.6 * P.face; p.y = p.from[1] + (Y - p.from[1]) * (1 - (1 - k) ** 2); p.z = p.from[2] + (-2.2 - p.from[2]) * u; p.a = p.a + (1 - k) * 9 * h; p.ry *= 0.95; p.s = 1 - 0.32 * u + (k >= 1 ? 0.12 * sin(P.t * 2.5 + p.i) + max(0, 0.5 - (p.t - 1)) : 0) + S.end * 0.5;
          if (k >= 1 && !p.told) { p.told = true; S.lit++; const f = 523 * 2 ** (scale[(p.i % 10)] / 12); w.audio._blip(f, 0.32, 'sine', 0.13, 1); if (S.lit === N) { S.end = 1; [523, 659, 784, 1047, 1319, 1568].forEach((g, i) => setTimeout(() => w.audio._blip(g, 0.6, 'triangle', 0.15, 1), i * 80)); w.paper(J.at[0] + W / 2, J.at[1] + 6.3, 120, 1.3); } }
        }
        S.end = max(0, S.end - h * 1.2); J.glow.material.opacity = 0.3 * S.lit / N + S.end * 0.3; if (busy || !w.reduced) J.mesh.lay();
      },
      debug: () => ({ up: S.up, lit: S.lit }) };
  },

  pumpkins(P, w) {
    const S = { out: 0, drums: 0, rest: 0 };
    return { S,
      bite() { const J = this.job; if (!J) return; const row = max(-1, ...J.list.filter((p) => p.on === 'still').map((p) => p.r)); let k = 0; for (const p of J.list) if (p.r === row) { Object.assign(p, { on: 'wait', t: -(k++) * 0.07, vx: P.face * rnd(2.5, 8), vy: rnd(5, 9), vz: rnd(-3.2, -2), n: S.out++ }); } w.audio.toss(); },
      step(dt) {
        const J = this.job, h = min(dt, 0.03); if (!J) return; let busy = false;
        for (const p of J.list) {
          if (p.on === 'still' || p.on === 'rest') continue; busy = true; p.t += h; if (p.on === 'wait') { if (p.t > 0) p.on = 'fly'; continue; } const low = 0.4 * p.s;
          p.vy -= 24 * h; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.a -= p.vx * h / low; if (p.z < -1.75) { p.z = -1.75; p.vz *= -0.2; }
          if (p.y < low) { p.y = low; if (p.vy < -2.2) { p.vy *= -0.5; p.vx *= 0.82; S.drums++; const f = 230 - 110 * (p.s - 0.8) / 0.22; w.audio._blip(f, 0.16, 'sine', 0.24 * min(1, -p.vy + 0.5), 0.62); w.audio._noise(0.03, 0.05, 900, 2); w.dust?.('dust', J.at[0] + p.x, J.at[1] + 0.1, 0.3); } else { p.vy = 0; p.vx *= 1 - 1.6 * h; } }
          // on the ground they shove each other along, and it ends when all of them have a place
          if (!p.vy) { for (const q of J.list) if (q !== p && q.on !== 'still' && abs(q.y - p.y) < 0.4 && abs(q.z - p.z) < 0.6) { const d = p.x - q.x, m = 0.5 * (p.s + q.s) * 0.95; if (abs(d) < m) p.vx += (d < 0 ? -1 : 1) * (m - abs(d)) * 26 * h * 3; } if (abs(p.vx) < 0.12) { p.still = (p.still || 0) + h; if (p.still > 0.3) { p.on = 'rest'; S.rest++; } } else p.still = 0; if (p.t > 9) { p.on = 'rest'; S.rest++; } }
        }
        if (busy) J.mesh.lay();
      },
      debug: () => ({ out: S.out, drums: S.drums, rest: S.rest }) };
  },

  fish(P, w) {
    P.full = P.drunk = 1; const home = P.group.parent, T = P.suit.tank, S = { full: 0 }, teal = M('#2c9d97'), L = 1.02, R = 0.7; for (const o of T.children) o.visible = false;
    const skin = put(T, new THREE.Mesh(new THREE.CylinderGeometry(R, R, L * 1.72, 40, 1, true), Object.assign(see('#dff8ff', 0.26), { side: THREE.DoubleSide }))); skin.rotation.z = PI / 2; skin.castShadow = false; skin.renderOrder = 4;
    for (const s of [-1, 1]) { const e = put(T, new THREE.Mesh(new THREE.SphereGeometry(R, 32, 12, 0, PI * 2, 0, PI / 2), teal), s * L * 0.84, 0, 0); e.scale.y = 0.24; e.rotation.z = -s * PI / 2; const q = ring(T, R, 0.055, s * L * 0.84, 0, 0, M('#efb63c')); q.rotation.y = PI / 2; } cyl(T, 0.3, 0.3, 0.2, 0, R + 0.06, 0, teal); cyl(T, 0.36, 0.36, 0.07, 0, R + 0.18, 0, M('#efb63c'));
    const glint = put(T, new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.9, 4, 8), see('#ffffff', 0.8)), -0.2, 0.42, 0.57); glint.rotation.z = PI / 2; glint.castShadow = false; glint.renderOrder = 5;
    const wet = put(T, new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.03, L * 1.68, 48, 1), see('#39b6e0', 0.5))); wet.castShadow = false; wet.renderOrder = 3; wet.geometry.rotateZ(PI / 2); const V0 = wet.geometry.attributes.position.array.slice(), back = put(T, new THREE.Mesh(new THREE.PlaneGeometry(L * 1.66, R * 1.9), M('#bfe9ee')), 0, 0, -0.45); back.castShadow = false;
    const weed = group(T, -0.5, -R + 0.08, 0); for (let k = 0; k < 3; k++) rod(weed, [k * 0.12, 0], [k * 0.12 + 0.05, 0.3 + (k % 2) * 0.2], 0.035, M('#5fae5a')); ball(T, 0.13, 0.45, -R + 0.13, 0.12, M('#e7d9b8'));
    const COL = ['#ff7a3d', '#ffd23f', '#e2574c', '#c06be0', '#57c264', '#ff9ec4'], fish = COL.map((c, k) => {
      const g = group(T), m = M(c), big = k === 5 ? 1.45 : 1; const b = ball(g, 0.2, 0, 0, 0, m); b.scale.set(1.35, 0.95, 0.55); const t = group(g, -0.24, 0, 0); const q = put(t, shape([[0, 0], [-0.24, 0.17], [-0.17, 0], [-0.24, -0.17]], m, 0.05), 0, 0, -0.025); void q; put(g, shape([[-0.1, 0.13], [0.03, 0.31], [0.1, 0.13]], m, 0.04), 0, 0, -0.02); block(g, 0.05, 0.3, 0.225, 0.04, 0, 0, M('#fff6e2')).scale.y = 0.98; for (const s of [-1, 1]) { ball(g, 0.055, 0.17, 0.05, s * 0.085, M('#ffffff')); ball(g, 0.03, 0.195, 0.055, s * 0.12, M('#1a1410')); }
      return { g, t, k, s: big, x: 0, y: 0, z: 0, on: 'tank', at: 1, face: k % 2 ? 1 : -1 };
    });
    return { S,
      gulp(done) { let k = 0; for (const f of fish) if (f.on === 'tank' && k < 2) { f.on = 'hose'; f.at = -k * 0.2; f.g.visible = false; k++; } if (done) S.done = true; w.audio.splash(0.6); },
      step(dt) {
        const J = this.job, h = min(dt, 0.04), t = P.t, k = P.drunk || 0, y1 = -R + 0.08 + (R * 1.62) * k; const A = wet.geometry.attributes.position;
        if (abs(y1 - S.full) > 0.002 || k > 0.02) { S.full = y1; for (let i = 0; i < A.count; i++) { const x = V0[i * 3], y = V0[i * 3 + 1], z = V0[i * 3 + 2], u = y1 + sin(x * 4 + t * 4) * 0.02; if (y > u) { const half = sqrt(max(0, (R - 0.03) ** 2 - u * u)); A.setXYZ(i, x, u, clamp(z, -half, half)); } else A.setXYZ(i, x, y, z); } A.needsUpdate = true; } wet.visible = k > 0.03;
        weed.rotation.z = sin(t * 1.5) * 0.08; if (J) this.pool = J; const pool = this.pool, W = pool ? pool.rect.c1 - pool.rect.c0 + 1 : 0;
        for (const f of fish) {
          f.at += h; f.t.rotation.y = sin(t * 11 + f.k * 2) * 0.6;
          if (f.on === 'hose') { if (f.at < 0.5) continue; P.bucketWorld(V); f.on = 'fly'; f.at = 0; f.from = [V.x, V.y, V.z]; f.g.visible = true; home.add(f.g); w.audio._blip(520 + f.k * 90, 0.12, 'sine', 0.2, 1.8); }
          // where it swims: along the pool, and now and then out of the water and back
          const u = t * (0.5 + f.k * 0.07) + f.k * 1.9, x = pool ? pool.rect.c0 + 0.7 + (W - 1.4) * (0.5 + 0.5 * sin(u)) : 0, hop = f.on !== 'pond' || w.reduced ? 0 : max(0, sin(t * 0.9 + f.k * 2.6) - 0.86) * 8, y = pool ? max(1.3, pool.water.position.y - 0.42 - (f.k % 3) * 0.36) + hop : 0, z = 0.98 + (f.k % 2) * 0.08;
          if (f.on === 'fly') { const q = clamp(f.at / 0.7, 0, 1); f.g.position.set(f.from[0] + (x - f.from[0]) * q, f.from[1] + (y - f.from[1]) * q + sin(q * PI) * 1.6, f.from[2] + (z - f.from[2]) * q); f.g.rotation.set(0, 0, 0.9 - q * 2); f.g.scale.setScalar(f.s * (0.5 + q * 0.5)); if (q >= 1) { f.on = 'pond'; w.audio.splash(0.25); } continue; }
          if (f.on === 'pond') { f.g.position.set(x, y, z); f.g.rotation.set(0, cos(u) > 0 ? 0 : PI, hop > 0.05 ? 0.4 : sin(t * 2 + f.k) * 0.1); f.g.scale.setScalar(f.s); if (hop > 0.05 && !f.up && abs(P.x - x) < 14) w.audio.splash(0.12); f.up = hop > 0.05; continue; }
          const q = t * (0.8 + f.k * 0.1) + f.k * 1.3, room = max(0.05, y1 + R - 0.32); f.g.position.set(sin(q) * 0.62, -R + 0.2 + room * (0.12 + ((f.k * 0.37) % 1) * 0.8), 0.18 + (f.k % 3) * 0.1); f.g.rotation.set(0, cos(q) > 0 ? 0 : PI, sin(t * 2 + f.k) * 0.12); f.g.scale.setScalar(f.s * 0.72 * min(1, f.at * 4) * (1 + 0.5 * max(0, 0.4 - f.at)));
        }
      },
      debug: () => ({ home: fish.filter((f) => f.on === 'pond').length }) };
  },

  cone(P, w) {
    const S = { a: 0, v: 0, up: 0, n: 0, top: 0 }, T = P.suit.tank, g = group(T, 0, 0.92, 0), cream = lit('#fff7e6', 0.12), pink = lit('#ff9fb8', 0.12), waf = M('#dfa14e', 'balsa'), line = M('#b97a30', 'balsa');
    for (const m of P.suit.milk || []) m.material.color.set(m === P.suit.milk[1] ? '#ffffff' : '#fff1da');
    ring(g, 0.3, 0.06, 0, 0.16, 0, M('#efb63c')).rotation.x = PI / 2; for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.5; rod(g, [cos(a) * 0.3, -0.12], [cos(a) * 0.3, 0.16], 0.04, M('#efb63c'), sin(a) * 0.3); }
    const c = group(g, 0, 0, 0); const o = put(c, new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.1, 1.05, 28), waf), 0, 0.45, 0); void o; for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const P0 = Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = k * PI * 2 / 9 + s * u * 1.5, r = 0.115 + 0.4 * u; return new THREE.Vector3(cos(a) * r, -0.07 + u * 1.04, sin(a) * r); }); put(c, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P0), 12, 0.016, 5), line)).castShadow = false; } const rim = ring(c, 0.5, 0.055, 0, 0.98, 0, waf); rim.rotation.x = PI / 2;
    // what comes out: one long rope of it, wound round and round to a point
    const turns = 5.2, N = 150, at = (u) => { const r = 0.4 * (1 - u) ** 0.8, a = u * turns * PI * 2; return new THREE.Vector3(cos(a) * r, 1.05 + u * 1.25, sin(a) * r); }, path = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => at(i / 89))), tube = new THREE.TubeGeometry(path, N, 0.19, 10); const pos = tube.attributes.position, V1 = new THREE.Vector3(); for (let i = 0; i <= N; i++) { const u = i / N, m = path.getPointAt(u), q = 1 - u * 0.62; for (let j = 0; j <= 10; j++) { const id = i * 11 + j; V1.fromBufferAttribute(pos, id).sub(m).multiplyScalar(q).add(m); pos.setXYZ(id, V1.x, V1.y, V1.z); } }
    const swirl = group(g), rope = put(swirl, new THREE.Mesh(tube, cream)), all = tube.index.count, fill = ball(swirl, 0.42, 0, 1.0, 0, cream); fill.scale.y = 0.55; const nose = ball(swirl, 0.17, 0, 1.1, 0, cream);
    const cherry = group(g, 0, 2.42); ball(cherry, 0.19, 0, 0.08, 0, M('#e02f3f')); rod(cherry, [0, 0.22], [0.12, 0.5], 0.024, M('#5f8f3a')); cherry.visible = false; const stick = group(g, 0.3, 1.5, 0.05); stick.rotation.z = -0.5; for (let k = 0; k < 2; k++) block(stick, 0.17, 0.95, 0.04, k * 0.1, 0.1, k * 0.05, waf); stick.visible = false;
    const bits = Array.from({ length: 30 }, (_, k) => { const u = 0.04 + (k / 30) * 0.8, m = path.getPointAt(u), a = k * 2.4, r = 0.19 * (1 - u * 0.62), q = put(swirl, new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.07, 3, 6), M(['#e2574c', '#4aa7c9', '#f6c445', '#7dbb62', '#c06be0'][k % 5])), m.x * (1 + r / max(0.1, hypot(m.x, m.z))), m.y + 0.02, m.z * (1 + r / max(0.1, hypot(m.x, m.z)))); q.rotation.set(a, a * 2, a); q.visible = false; return q; }); void pink;
    return { S,
      gulp(done) { S.n++; S.v += 5; if (done) S.done = 0.6; [392, 494, 587].slice(0, S.n).forEach((q, i) => setTimeout(() => w.audio._blip(q, 0.14, 'sine', 0.16, 1.2), i * 80)); },
      step(dt) {
        const h = min(dt, 0.03), to = clamp(P.drunk || 0, 0, 1); S.up = to; const seg = max(0, floor(N * to)), u = seg / N; rope.geometry.setDrawRange(0, floor(all * u / 60) * 60); fill.visible = to > 0.01; fill.scale.y = 0.55 * min(1, to * 5); nose.visible = to > 0.02; path.getPointAt(clamp(u, 0, 1), nose.position); nose.scale.setScalar(1 - u * 0.5);
        S.v += (-S.a * 120 - S.v * 6) * h; S.a = clamp(S.a + S.v * h, -0.3, 0.3); swirl.scale.set(1 - S.a * 0.35, 1 + S.a, 1 - S.a * 0.35); g.rotation.z = clamp(-P.vx * 0.035, -0.12, 0.12);
        if (S.done && to > 0.97 && (S.done -= dt) < 0) { S.done = 0; S.fall = 2.4; S.fv = 0; cherry.visible = stick.visible = true; for (const q of bits) q.visible = true; }
        if (S.fall > 0) { S.fv += 16 * h; S.fall = max(0, S.fall - S.fv * h); if (!S.fall) { S.top = 1; S.v -= 4; w.audio._blip(1568, 0.7, 'sine', 0.2, 1); w.audio._blip(2093, 0.8, 'sine', 0.1, 1); V.set(0, 2.5, 0); g.localToWorld(V); w.paper(V.x, V.y, 60, 0.8); } } cherry.position.y = (2.38 + (S.fall || 0)) * swirl.scale.y;
      },
      debug: () => ({ up: +S.up.toFixed(2), top: S.top }) };
  },
};
