// EERI: THE NIGHT SHIFT, ANOTHER KIND EVERY TIME. The lamp on the truck, whoever it wakes, the things on
// strings that sing when he lands on them and the lights he puts on by walking under them: 5-1 has the first of
// each, and 5-2 and 5-3 have these. All of them play the way the first one does.
//   fireflies  the lamp is a jam jar. They fly where it points, and some stay with whoever woke up
//   stars      the lamp is a projector, and the beam is full of stars
//   mushrooms  asleep, a mushroom is a shut umbrella; awake, it is a table with spots that glow
//   zodiac     animals drawn in stars: first the dots, then the lines between them, and a cloud to stand on
//   umbrellas  shut until he lands on one. Then it opens under him and turns
//   bells      brass, and heavy: they swing, and go on ringing
//   neon       a sign for each lamp, and it stutters before it catches
//   floats     paper lanterns with a candle in. They let go of their thread and go up
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M, lit } from './domino-events.js?v=126';
import { buildLamp } from './light.js?v=126';

const { sin, cos, PI, max, min, abs, hypot, atan2, floor } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), ease = (k) => k * k * (3 - 2 * k);
const glowing = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false });
const quiet = (o) => { o.castShadow = o.receiveShadow = false; o.userData.noShadow = true; return o; };
const halo = (g, x, y, r, colour, i, z) => { const o = buildLamp(THREE, { x, y, r, colour, i, z }); g.add(o); return o; };
const Q = new THREE.Object3D();
export const starShape = (r, k = 0.5) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, d = i % 2 ? r * k : r; i ? s.lineTo(sin(a) * d, cos(a) * d) : s.moveTo(0, d); } return s; };
/** many small lights, one draw */
function sparks(o, geo, mat, n) { const m = quiet(new THREE.InstancedMesh(geo, mat, n)); m.frustumCulled = false; m.renderOrder = 2.8; o.add(m); m.at = (i, x, y, z, s, a = 0) => { Q.position.set(x, y, z); Q.rotation.set(0, 0, a); Q.scale.setScalar(max(s, 1e-4)); Q.updateMatrix(); m.setMatrixAt(i, Q.matrix); }; m.done = () => { m.instanceMatrix.needsUpdate = true; }; return m; }

// ---- the lamp on the truck ---------------------------------------------------------------
export const LAMPS = {
  fireflies(P, w) {
    const n = P.n.lamps; for (const c of n.children) c.visible = false; const g = group(n, 0.1, 0.02), lid = M('#e2574c');
    // the jar lies on its side, the open end to the front
    const glass = put(g, new THREE.Mesh(new THREE.LatheGeometry([[0, -0.72], [0.4, -0.72], [0.52, -0.6], [0.54, 0], [0.52, 0.3], [0.38, 0.5], [0.38, 0.62]].map(([x, y]) => new THREE.Vector2(x, y)), 30), new THREE.MeshLambertMaterial({ color: '#cdeeff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }))); glass.rotation.z = -PI / 2; glass.castShadow = false; glass.renderOrder = 4;
    const neck = ring(g, 0.39, 0.055, 0.6, 0, 0, M('#efb63c')); neck.rotation.y = PI / 2; const flap = group(g, 0.62, 0.42); const top = cyl(flap, 0.43, 0.43, 0.12, 0.02, -0.42, 0, lid); top.rotation.z = PI / 2; const leaf = ball(g, 0.2, -0.3, -0.34, 0.1, M('#5fae5a')); leaf.scale.set(1.8, 0.3, 1); const strap = ring(g, 0.55, 0.045, -0.2, 0, 0, M('#3a3a3f')); strap.rotation.y = PI / 2;
    const shine = halo(g, 0, 0, 1.9, '#ffe68a', 0.35, 0.2), geo = new THREE.PlaneGeometry(1, 1), mat = new THREE.MeshBasicMaterial({ map: shine.material.map, color: '#ffd23a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), dot = new THREE.SphereGeometry(0.5, 8, 6), N = 46, home = P.group.parent;
    const aura = sparks(home, geo, mat, N), core = sparks(home, dot, glowing('#ffe95a'), N), J = new THREE.Vector3(), S = { out: 0, open: 0, stay: 0 };
    const list = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, z: 0, u: (i * 0.618) % 1, a: rnd(0, 6.3), r: rnd(0.1, 0.36), sp: rnd(0.7, 1.4), f: null, new: true }));
    return { beam: 0.3,
      /** somebody woke up: a few of them move in */
      woke(f) { let k = 0; for (const p of list) if (!p.f && k < 7) { p.f = f; k++; } S.stay += k; },
      step(dt) {
        const h = min(dt, 0.04), t = P.t, L = P.lamp(), ax = cos(P.aim), ay = sin(P.aim), far = P.want ? min(15, hypot(P.want.x - L.x, P.want.y - L.y)) : 11; S.out = P.on; S.open += ((P.on > 0.3 ? 1 : 0) - S.open) * min(1, 7 * h); flap.rotation.z = S.open * 2.1; shine.material.opacity = 0.16 + 0.24 * P.on + sin(t * 3) * 0.03;
        g.updateWorldMatrix(true, false);
        list.forEach((p, i) => {
          p.a += h * p.sp * 2.4; let x, y, z, q = 5;
          if (p.f) { x = p.f.x + cos(p.a * 0.8) * (0.75 + p.r); y = p.f.g.position.y + p.f.tall * p.f.up + 0.55 + sin(p.a * 1.3) * 0.45; z = 0.4 + sin(p.a * 0.8) * 0.5; q = 2.4; }
          else if (P.on > 0.25) { p.u += h * 0.62 * p.sp; if (p.u > 1) { p.u -= 1; p.back = true; } const d = 0.6 + p.u * far, s = (0.25 + d * 0.12) * sin(p.a * 0.9 + p.r * 20); x = L.x + ax * d - ay * s; y = L.y + ay * d + ax * s; z = 0.7 + cos(p.a) * 0.3; q = 8; if (p.back) { p.back = false; p.x = L.x; p.y = L.y; } }
          else { J.set(-0.12 + cos(p.a) * p.r * 1.2, sin(p.a * 1.7) * p.r * 0.9, sin(p.a) * p.r * 0.8); g.localToWorld(J); x = J.x; y = J.y; z = J.z; q = 9; }
          if (p.new) { p.new = false; p.x = x; p.y = y; p.z = z; } const e = min(1, q * h); p.x += (x - p.x) * e; p.y += (y - p.y) * e; p.z += (z - p.z) * e; const b = 0.62 + 0.38 * sin(t * 4 * p.sp + i * 2); aura.at(i, p.x, p.y, p.z, 1.15 * b); core.at(i, p.x, p.y, p.z + 0.02, 0.13 + 0.05 * b);
        }); aura.done(); core.done();
      },
      debug: () => ({ out: +S.out.toFixed(2), stay: S.stay }) };
  },

  stars(P, w) {
    const n = P.n.lamps; for (const c of n.children) c.visible = false; const g = group(n, 0.1, 0.02), teal = M('#2c9d97'), gold = M('#efb63c'), cream = M('#fff1d2');
    const tube = (r0, r1, l, x, m) => { const q = cyl(g, r0, r1, l, x, 0, 0, m, 30); q.rotation.z = PI / 2; return q; }; tube(0.5, 0.5, 0.75, -0.3, teal); tube(0.36, 0.36, 0.5, 0.3, cream); tube(0.44, 0.38, 0.3, 0.62, teal); for (const [x, r] of [[-0.66, 0.5], [0.06, 0.5], [0.76, 0.44]]) { const q = ring(g, r, 0.05, x, 0, 0, gold); q.rotation.y = PI / 2; }
    const wheel = group(g, -0.3, 0.72); ring(wheel, 0.34, 0.05, 0, 0, 0, gold); const plate = put(wheel, new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.05, 28), M('#4a4f86'))); plate.rotation.x = PI / 2; for (let k = 0; k < 6; k++) { const s = quiet(put(wheel, new THREE.Mesh(new THREE.ShapeGeometry(starShape(0.085)), glowing('#ffe27a')), cos(k * PI / 3) * 0.2, sin(k * PI / 3) * 0.2, 0.04)); void s; }
    const lens = quiet(put(g, new THREE.Mesh(new THREE.ShapeGeometry(starShape(0.34)), P.glass), 0.79, 0, 0)); lens.rotation.y = PI / 2; const N = 34, m = sparks(P.group.parent, new THREE.ShapeGeometry(starShape(0.5)), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), N), list = Array.from({ length: N }, (_, i) => ({ u: i / N, s: rnd(-0.9, 0.9), r: rnd(0.12, 0.32), a: rnd(0, 6) }));
    return { beam: 0.75, step(dt) {
      const h = min(dt, 0.04), L = P.lamp(), ax = cos(P.aim), ay = sin(P.aim); wheel.rotation.z -= h * (0.3 + P.on * 2.2); m.visible = P.on > 0.02; if (!m.visible) return;
      list.forEach((p, i) => { p.u = (p.u + h * 0.16) % 1; p.a += h; const d = 0.8 + p.u * 14, s = p.s * (0.3 + d * 0.13); m.at(i, L.x + ax * d - ay * s, L.y + ay * d + ax * s, 0.97, p.r * P.on * min(1, p.u * 8) * min(1, (1 - p.u) * 4), p.a); }); m.done();
    }, debug: () => ({ out: +P.on.toFixed(2) }) };
  },
};

// ---- who it wakes: `f.up` is how far it is, `f.k` how much light it has had, y how high it stands ------
const CAP = [['#d8473f', '#fff3d6'], ['#4aa7c9', '#fff3d6'], ['#e58a2e', '#fff3d6']];
const TORTOISE = { p: [[-1, 0.3], [-0.66, 0.42], [-0.5, 1.0], [0, 1.36], [0.5, 1.0], [0.62, 0.42], [1.02, 0.86], [1.12, 0.5], [-0.4, 0.04], [0.38, 0.04]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [5, 7], [7, 6], [6, 4], [1, 8], [5, 9], [2, 4]] };
const CAT = { p: [[-0.62, 0.06], [0.6, 0.06], [0.72, 1.2], [0.36, 2.1], [0.64, 2.62], [0.62, 3.42], [0.28, 3.08], [-0.2, 3.08], [-0.54, 3.42], [-0.56, 2.62], [-0.28, 2.1], [-0.76, 1.1], [-1.12, 0.42], [-1.04, 1.24]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 0], [0, 12], [12, 13], [10, 3]] };
const GIRAFFE = { p: [[-0.86, 0.06], [-0.72, 1.5], [0.12, 0.06], [0.2, 1.6], [-0.8, 2.3], [0.16, 2.66], [0.36, 4.7], [0.98, 4.62], [0.9, 5.0], [0.44, 5.24], [0.38, 5.66], [-1.08, 1.7], [-0.02, 4.2]], l: [[0, 1], [2, 3], [1, 3], [1, 4], [4, 5], [5, 12], [12, 9], [9, 8], [8, 7], [7, 6], [6, 3], [9, 10], [4, 11], [5, 3]] };
export const BEDS = {
  mushrooms(scene, x, foot, tall, i) {
    const g = group(scene, x, foot, -0.3), [hue, spot] = CAP[i % 3], cream = M('#f3e3c2', 'felt'), cap = M(hue, 'felt'), dots = lit(spot, 0.1), gill = M('#e8cf9f', 'balsa');
    ball(g, 0.75, 0, 0, 0, M('#4c8a5a', 'felt')).scale.set(1.25, 0.32, 0.9); const stem = put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1, 20).translate(0, 0.5, 0), cream)); const skirt = group(g), sk = cyl(skirt, 0.28, 0.5, 0.2, 0, 0, 0, cream); void sk;
    for (const [dx, s] of [[-0.8, 0.5], [0.85, 0.36]]) { const m = group(g, dx, 0.1, 0.3); cyl(m, 0.1, 0.13, s, 0, s / 2, 0, cream); put(m, new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 10, 0, PI * 2, 0, PI / 2), cap), 0, s); }
    const head = group(g), dome = put(head, new THREE.Mesh(new THREE.SphereGeometry(1.12, 34, 16, 0, PI * 2, 0, PI / 2), cap), 0, -0.44); dome.scale.y = 0.4; const under = cyl(head, 1.1, 0.4, 0.2, 0, -0.54, 0, gill); void under; for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.16 + (k % 4) * 0.26, y = sqrtCap(r); const d = ball(head, 0.13 + (k % 3) * 0.035, cos(a) * r, -0.44 + y * 0.4, sin(a) * r, dots); d.scale.y = 0.35; }
    const glow = halo(g, 0, tall - 0.4, 2.6, spot, 0, 0.4);
    return { g, show(f, y, t) { const o = clamp(f.up, 0, 1), s = 1 - o; stem.scale.y = max(0.1, y - 0.5); skirt.position.y = max(0.3, y - 1.0); head.position.set(-0.25 * s, y, 0.05); head.rotation.z = s * (0.42 + sin(t * 1.4 + x) * 0.05 - f.k * 0.3); head.scale.set(1 - 0.56 * s, 1 + 1.3 * s, 1 - 0.56 * s); dots.emissiveIntensity = 0.1 + 0.8 * max(o, f.k * 0.8); glow.material.opacity = 0.2 * max(o, f.k * 0.7); } };
  },
  zodiac(scene, x, foot, tall, i) {
    const F = tall < 3 ? TORTOISE : tall < 5 ? CAT : GIRAFFE, g = group(scene, x, foot, -0.2), dim = new THREE.Color('#5a6cb0'), hot = new THREE.Color('#fff3b0'), geo = new THREE.ExtrudeGeometry(starShape(0.15), { depth: 0.05, bevelEnabled: false });
    const dots = F.p.map(([a, b], k) => { const m = glowing('#5a6cb0'), o = quiet(put(g, new THREE.Mesh(geo, m), a, b, 0.06)); o.rotation.z = k; return { m, o }; }), bar = new THREE.BoxGeometry(1, 0.05, 0.05).translate(0.5, 0, 0);
    const lines = F.l.map(([a, b]) => { const [p, q] = [F.p[a], F.p[b]], o = quiet(put(g, new THREE.Mesh(bar, glowing('#9fc4ff')), p[0], p[1], 0)); o.rotation.z = atan2(q[1] - p[1], q[0] - p[0]); o.len = hypot(q[0] - p[0], q[1] - p[1]); return o; });
    const cloud = group(g, 0, tall), felt = lit('#f4f7ff', 0.28); for (const [a, r, z] of [[-0.68, 0.34, 0], [-0.25, 0.44, 0.1], [0.25, 0.44, 0.1], [0.68, 0.34, 0], [0, 0.42, -0.25]]) ball(cloud, r, a, -r * 0.62, z, felt).scale.y = 0.62; block(cloud, 1.86, 0.08, 0.9, 0, -0.05, 0, felt);
    // the one to shine on: it is the biggest, and it is breathing
    const heart = put(g, quiet(new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(0.34), { depth: 0.07, bevelEnabled: false }), glowing('#8fa4e8'))), -0.35, tall * 0.62 - 0.3, 0.12), glow = halo(g, 0, tall * 0.6, 1.6 + tall * 0.4, '#8fb4ff', 0, -0.1);
    return { g, show(f, y, t) { const o = clamp(f.up, 0, 1), n = dots.length, say = f.awake ? 1 : f.k; dots.forEach((d, k) => { const on = clamp(say * n - k, 0, 1), tw = 1 + 0.16 * sin(t * 3 + k * 1.9); d.m.color.lerpColors(dim, hot, on); d.o.scale.setScalar((0.8 + 0.6 * on) * tw); }); f.draw = f.awake ? min(1, (f.draw || 0) + 0.018) : 0; lines.forEach((l, k) => { l.scale.x = max(1e-3, l.len * clamp(f.draw * 1.6 * lines.length - k * 1.05, 0, 1)); l.visible = l.scale.x > 0.01; });
      cloud.visible = o > 0.02; cloud.scale.set(o, max(0.05, f.up), o); heart.material.color.lerpColors(new THREE.Color('#8fa4e8'), hot, f.awake ? 1 : f.k); heart.scale.setScalar(f.awake ? max(0.45, 1 - f.draw) : 1 + 0.14 * sin(t * 2.4) + f.k * 0.5); heart.rotation.z = t * 0.4; glow.material.opacity = f.awake ? 0.2 : 0.08 + f.k * 0.2; } };
  },
};
const sqrtCap = (r) => Math.sqrt(max(0, 1.12 * 1.12 - r * r));

// ---- what hangs on a string and sings ------------------------------------------------------
const COVER = [['#f0705a', '#ffe9c9'], ['#f6c445', '#58b7a8'], ['#58b7a8', '#fff1d2'], ['#f29bb0', '#c8437a'], ['#7fa6e0', '#ffe27a']];
/** eight panels of cloth between eight ribs, sagging a little; two colours turn by turn */
function canopy(a, b) {
  const pos = [], col = [], A = new THREE.Color(a), B = new THREE.Color(b), P = 8, U = 6, V = 7, R = 1.02, at = (p, u, v) => { const ang = (p + u) * PI * 2 / P, s = sin(u * PI), r = R * v * (1 - 0.055 * s * v); return [cos(ang) * r, -0.46 * v * v - 0.02 + (0.07 * s) * v * v, sin(ang) * r]; };
  for (let p = 0; p < P; p++) for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const q = [at(p, i / U, j / V), at(p, (i + 1) / U, j / V), at(p, (i + 1) / U, (j + 1) / V), at(p, i / U, (j + 1) / V)], c = p % 2 ? A : B; for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...q[k]); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export const HUNG = {
  umbrellas(g, k) {
    const [a, b] = COVER[k % 5], wood = M('#8a5a34', 'balsa'), S = { o: 0, v: 0, spin: 0 }, turn = group(g), cloth = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: a, emissiveIntensity: 0.03 }), top = put(turn, new THREE.Mesh(canopy(a, b), cloth)); cyl(g, 0.05, 0.05, 1.5, 0, -0.72, 0, wood); const hook = put(g, new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 18, PI), wood), 0.16, -1.47); hook.rotation.z = PI; ball(g, 0.075, 0, 0.01, 0, M('#efb63c'));
    const ribs = Array.from({ length: 8 }, (_, i) => { const r = ball(turn, 0.045, 0, 0, 0, M('#efb63c')); return { r, a: i * PI / 4 }; }), glow = halo(g, 0, -0.6, 3.4, a, 0, -0.7);
    return { sing: [0, 4, 7, 9, 7, 4, 12], root: 330, land(audio) { S.v += 7; S.spin += 9; audio._noise(0.16, 0.2, 480, 0.8); },
      step(q, h, w, t) { S.v += (((q.on ? 1 : 0) - S.o) * 130 - S.v * 11) * h; S.o += S.v * h; const o = clamp(S.o, 0, 1.15), r = 0.6 + 0.4 * o, y = 1.75 - 0.75 * o; top.scale.set(r, y, r); for (const p of ribs) p.r.position.set(cos(p.a) * 1.02 * r, -0.48 * y, sin(p.a) * 1.02 * r); S.spin *= 1 - 0.8 * h; turn.rotation.y += (S.spin + (q.on && !w.reduced ? 0.35 : 0)) * h; cloth.emissiveIntensity = 0.03 + 0.42 * q.k; glow.visible = q.on; glow.material.opacity = 0.22 * q.k; } };
  },
  bells(g, k) {
    const s = 1 - (k % 7) * 0.045, dark = new THREE.Color('#7d6a4a'), gold = new THREE.Color('#f2b83a'), brass = new THREE.MeshStandardMaterial({ color: '#7d6a4a', roughness: 0.38, metalness: 0.35, emissive: '#ffb428', emissiveIntensity: 0.02 }), wood = M('#b9793f', 'balsa'), S = { a: 0, v: 0, n: 0, tick: 0 };
    block(g, 1.7, 0.17, 0.62, 0, -0.085, 0, wood); block(g, 1.76, 0.07, 0.68, 0, -0.03, 0, M('#efd9ae', 'balsa')); for (const d of [-1, 1]) cyl(g, 0.07, 0.07, 0.72, d * 0.72, -0.1, 0, M('#3a3a3f')).rotation.x = PI / 2;
    const swing = group(g, 0, -0.17), bell = put(swing, new THREE.Mesh(new THREE.LatheGeometry([[0, -0.1], [0.2, -0.12], [0.34, -0.24], [0.4, -0.5], [0.46, -0.82], [0.6, -1.06], [0.68, -1.12], [0.66, -1.18], [0.56, -1.14], [0.42, -0.84]].map(([x, y]) => new THREE.Vector2(x * s, y * s)), 32), brass)); brass.side = THREE.DoubleSide; void bell; ring(swing, 0.12, 0.04, 0, -0.06, 0, M('#3a3a3f')); const band = ring(swing, 0.46 * s, 0.03, 0, -0.8 * s, 0, M(['#e2574c', '#58b7a8', '#f29bb0', '#7fa6e0'][k % 4], 'felt')); band.rotation.x = PI / 2;
    const tongue = group(swing, 0, -0.3); cyl(tongue, 0.035, 0.035, 0.7, 0, -0.4, 0, M('#3a3a3f')); ball(tongue, 0.13, 0, -0.86 * s, 0, M('#3a3a3f')); const waves = Array.from({ length: 2 }, () => { const o = quiet(put(g, new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.022, 6, 44), glowing('#ffe28a', 0.6)), 0, -0.8, 0.2)); o.material.transparent = true; o.visible = false; o.t = 9; return o; }), glow = halo(g, 0, -0.8, 3.4, '#ffc65a', 0, -0.7);
    return { sing: [0, 2, 4, 0, 0, 2, 4], root: 392, bell: true, land(audio, dir) { S.v += dir * 5 + 1.5; waves.forEach((o, i) => { o.t = -i * 0.22; }); },
      step(q, h, w) { S.v += (-S.a * 30 - S.v * 0.9) * h; S.a = clamp(S.a + S.v * h, -0.6, 0.6); const a = w.reduced ? S.a * 0.3 : S.a; swing.rotation.z = a; tongue.rotation.z = -a * 1.7; brass.color.lerpColors(dark, gold, q.k); brass.emissiveIntensity = 0.02 + 0.22 * q.k; for (const o of waves) { o.t += h; const u = o.t / 0.9; o.visible = u > 0 && u < 1; if (o.visible) { o.scale.setScalar(0.7 + u * 1.5); o.material.opacity = 0.55 * (1 - u); } } glow.visible = q.on; glow.material.opacity = 0.22 * q.k; } };
  },
};

// ---- lights he puts on by going past ---------------------------------------------------------
const arc = (x, y, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [x + cos(a) * r, y + sin(a) * r]; });
const SIGNS = [
  ['#ff6b7a', [[[0, -0.42], [-0.42, 0.02], ...arc(-0.21, 0.13, 0.22, 200, 20, 9), ...arc(0.21, 0.13, 0.22, 160, -20, 9), [0.42, 0.02], [0, -0.42]]]],                                                                         // a heart
  ['#6fd8ff', [[...arc(-0.06, 0, 0.3, 35, 325, 18).map(([x, y]) => [x * 1.25, y]), [0.46, 0.27], [0.46, -0.27], arc(-0.06, 0, 0.3, 35, 325)[0].map((v, i) => (i ? v : v * 1.25))], arc(-0.24, 0.08, 0.04, 0, 360, 8)]],       // a fish
  ['#ffe27a', [[...arc(0, 0, 0.42, 60, 300, 18), ...arc(0.2, 0, 0.4, 247, 113, 14), arc(0, 0, 0.42, 60, 300)[0]]]],                                                                                                              // the moon
  ['#ffb45e', [[[-0.34, 0.1], [-0.27, -0.38], [0.17, -0.38], [0.24, 0.1], [-0.34, 0.1]], arc(0.24, -0.1, 0.15, 80, -100, 9), [[-0.15, 0.2], [-0.1, 0.3], [-0.16, 0.42]], [[0.06, 0.2], [0.11, 0.3], [0.05, 0.42]]]],              // cocoa
  ['#8cf0b0', [[[-0.42, -0.42], [-0.42, 0.02], [0, 0.42], [0.42, 0.02], [0.42, -0.42], [-0.42, -0.42]], [[-0.12, -0.42], [-0.12, -0.12], [0.12, -0.12], [0.12, -0.42]]]],                                                           // a house
  ['#ff9ee0', [[[0, -0.46], [-0.24, 0.06], [0.24, 0.06], [0, -0.46]], arc(0, 0.12, 0.26, -8, 188, 14)]],                                                                                                                           // an ice cream
  ['#ffe27a', [Array.from({ length: 11 }, (_, i) => { const a = i * PI / 5, d = i % 2 ? 0.2 : 0.46; return [sin(a) * d, cos(a) * d]; })]],                                                                                         // a star
  ['#c79bff', [arc(-0.22, -0.28, 0.13, 0, 360), arc(0.24, -0.18, 0.13, 0, 360), [[-0.09, -0.28], [-0.09, 0.34], [0.37, 0.44], [0.37, -0.18]]]],                                                                                    // a tune
  ['#6fd8ff', [[[-0.46, -0.1], [0.46, -0.1], [0.3, -0.38], [-0.3, -0.38], [-0.46, -0.1]], [[0, -0.1], [0, 0.46], [0.34, 0.02], [0, 0.02]]]],                                                                                       // a boat
  ['#8cf0b0', [[[0, -0.46], [0, 0.1]], arc(0, 0.26, 0.17, 0, 360), [[0, -0.32], [0.28, -0.12], [0.24, -0.34], [0, -0.42]], [[0, -0.2], [-0.28, 0], [-0.24, -0.22], [0, -0.3]]]],                                                     // a flower
];
export const STRINGS = {
  neon(scene, def) {
    const w = def.c1 - def.c0, n = max(3, Math.round(w / 1.6)), post = M('#efb63c'), card = M('#262b52'), rail = M('#3a3f6e', 'balsa'), first = floor(def.c0 * 0.31), off = new THREE.Color('#565d8c'), white = new THREE.Color('#ffffff');
    block(scene, w + 0.3, 0.14, 0.2, (def.c0 + def.c1) / 2, def.y + 0.42, -0.4, rail); for (const x of [def.c0, def.c0 + w / 2, def.c1]) block(scene, 0.14, def.y + 0.42 - 4, 0.14, x, 4 + (def.y + 0.42 - 4) / 2, -0.52, post);
    return Array.from({ length: n + 1 }, (_, q) => {
      const [c, lines] = SIGNS[(first + q) % SIGNS.length], x = def.c0 + q * w / n, g = group(scene, x, def.y + 0.36, -0.3), board = quiet(block(g, 1.16, 1.16, 0.08, 0, -0.78, -0.06, card)); void board; for (const s of [-0.4, 0.4]) quiet(block(g, 0.03, 0.24, 0.03, s, -0.1, -0.06, rail)); const mat = glowing('#565d8c'), on = new THREE.Color(c).lerp(white, 0.08), glow = halo(g, 0, -0.78, 1.9, c, 0, 0.12); glow.visible = false;
      for (const l of lines) { const p = new THREE.CurvePath(); for (let i = 1; i < l.length; i++) if (hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) > 1e-4) p.add(new THREE.LineCurve3(new THREE.Vector3(...l[i - 1], 0), new THREE.Vector3(...l[i], 0))); quiet(put(g, new THREE.Mesh(new THREE.TubeGeometry(p, l.length * 5, 0.042, 7), mat), 0, -0.78, 0.05)); }
      let t = -1, a = 0, v = 0;
      return { g, x, c, k: 0, pop: 0, on: false, step(dt, W) { const h = min(dt, 0.03); v += (-a * 26 - v * 1.2) * h; a += v * h; g.rotation.z = W.reduced ? 0 : a; if (!this.on) return; if (t < 0) { t = 0; v = 0.9; W.audio._noise(0.16, 0.05, 3200, 6); } t += h; const s = t > 0.62 || W.reduced ? 1 : (floor(t * 15) % 3 === 0 ? 0.95 : 0.2); mat.color.lerpColors(off, on, s); glow.visible = true; glow.material.opacity = 0.5 * s; } };
    });
  },
  floats(scene, def, level) {
    const w = def.c1 - def.c0, n = max(3, Math.round(w / 1.6)), geo = new THREE.LatheGeometry([[0.2, -0.5], [0.3, -0.42], [0.4, 0.05], [0.4, 0.34], [0.26, 0.52], [0, 0.58]].map(([x, y]) => new THREE.Vector2(x, y)), 8), thread = new THREE.BoxGeometry(0.025, 1, 0.025).translate(0, -0.5, 0);
    return Array.from({ length: n + 1 }, (_, q) => {
      const c = ['#ffb03a', '#ff8a4c', '#ffd070'][q % 3], x = def.c0 + q * w / n, g = group(scene), paper = new THREE.MeshLambertMaterial({ color: '#b9a588', emissive: c, emissiveIntensity: 0.02, side: THREE.DoubleSide }), body = put(g, new THREE.Mesh(geo, paper)); body.castShadow = false; const hoop = ring(g, 0.2, 0.025, 0, -0.5, 0, M('#8a5a34')); hoop.rotation.x = PI / 2; const flame = quiet(put(g, new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glowing('#fff2b0')), 0, -0.44, 0)); flame.scale.y = 1.7; flame.visible = false; const line = quiet(put(g, new THREE.Mesh(thread, M('#7c86b8')), 0, -0.5)), glow = halo(g, 0, 0, 2, c, 0, 0.1); glow.visible = false;
      const z = -0.05 - (q % 3) * 0.07, high = def.y - 0.6 + (q * 0.618 % 1) * 1.6; let y = null, v = 0, t = 0, long = 0, cut = 0;
      return { g, x, c, k: 0, pop: 0, on: false, step(dt, W) {
        const h = min(dt, 0.03); t += h; if (y === null) { const at = level.groundTop(x, 20); y = min(high - 2, max(at, 4) + 2 + (q % 2) * 0.7); long = y - max(at, 4) - 0.5; }
        if (this.on) { cut += h; if (cut > 0.35) { v += ((high - y) * 2.2 - v * 1.7) * h; y += v * h; } flame.visible = glow.visible = true; flame.scale.x = 1 + sin(t * 17 + q) * 0.15; const e = min(1, cut * 2.5); paper.emissiveIntensity = 0.02 + e * (0.75 + sin(t * 9 + q * 2) * 0.05); paper.color.set('#b9a588').lerp(Q.tint || (Q.tint = new THREE.Color('#ffe2b0')), e); glow.material.opacity = 0.3 * e; long = cut > 0.35 ? max(0.5, long - h * 6) : long; }
        const sway = W.reduced ? 0 : sin(t * 0.8 + q * 1.3); line.scale.y = max(0.01, long); g.position.set(x + sway * (this.on ? 0.25 : 0.06), y + (W.reduced ? 0 : sin(t * 1.1 + q) * 0.08), z); g.rotation.z = sway * 0.06;
      } };
    });
  },
};
