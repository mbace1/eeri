// EERI: THE FARM'S BIG ONES AND THE YARD'S ROAD, ANOTHER KIND THE SECOND TIME. They play the way the first one does.
//   ROUND  cheese     two cheeses roll into the hole instead of two bales
//   HANGS  nest       a nest on two ropes instead of the tyre, and somebody lives in it
//   FIELDS sunflowers instead of wheat
//   VENDS  gumballs   a gumball machine instead of the popcorn, and a pit of balls to jump in
//   HEAVY  pumpkin    a giant pumpkin on the seesaw instead of the sacks
//   DOWN   honey      a honey pot down a beehive instead of the bucket down the well
//   MOUNTS ostrich    instead of the horse: long legs, and the fences are nothing to it
//   POURED gravel     stones instead of concrete: they rattle, and jump when he runs over them
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M } from './domino-events.js?v=141';
import { Toy, eye } from './wood-kinds.js?v=141';

const { sin, cos, PI, max, min, abs, sqrt } = Math, calm = (o) => { o.traverse((q) => { q.userData.noShadow = true; q.castShadow = false; }); return o; }, rnd = (k) => { const v = sin(k * 91.7 + 3) * 4375.5; return v - Math.floor(v); };
const flat = (o) => { o.rotation.x = PI / 2; return o; }, both = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
const rod = (g, a, b, r, m, z = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], o = cyl(g, r, r, Math.hypot(dx, dy), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, m, 12); o.rotation.z = -Math.atan2(dx, dy); return o; };

export const ROUND = {
  cheese(b, R, k) {
    const wax = M(k ? '#e8a32e' : '#d9453a', 'felt'), face = M('#ffd75e', 'felt'), dk = M('#e0ab35', 'felt'), pale = M('#fff3cf'); flat(cyl(b, R, R, 1.7, 0, 0, 0, wax, 44)); for (const s of [1, -1]) { flat(cyl(b, R - 0.16, R - 0.16, 0.06, 0, 0, s * 0.86, face, 44)); const e = ring(b, R - 0.1, 0.1, 0, 0, s * 0.83, wax); void e; [[0.75, 0.35, 0.3], [-0.5, 0.75, 0.24], [-0.85, -0.3, 0.33], [0.2, -0.75, 0.27], [0.95, -0.55, 0.17], [-0.15, 1.2, 0.14], [-1.2, 0.4, 0.13]].forEach(([x, y, r]) => { const h = calm(flat(cyl(b, r, r, 0.02, x, y, s * 0.9, dk, 20))); void h; }); const l = calm(flat(cyl(b, 0.42, 0.42, 0.03, 0, 0.05, s * 0.91, pale, 24))); void l; calm(flat(cyl(b, 0.34, 0.34, 0.03, 0, 0.05, s * 0.92, wax, 24))); }
  },
};

export const HANGS = {
  /** the branch at the top, the two ropes that turn, and what hangs from them with its seat at 0 */
  nest(still, gx, r) {
    const bark = M('#8a5a36', 'balsa'), cord = M('#d8b07a', 'flutecoarse'), leaf = M('#6fb84a', 'felt'); const br = cyl(still, 0.2, 0.26, 4.2, 0.1, 0.05, -0.5, bark, 14); br.rotation.z = PI / 2 + 0.05; for (const [x, y, a] of [[-1.7, 0.35, 0.6], [1.9, 0.3, -0.5], [2.2, -0.12, -1.2], [-1.2, 0.42, 0.1], [0.7, 0.38, -0.2]]) { const l = ball(still, 0.3, x, y, -0.35, leaf); l.scale.set(0.5, 1, 0.25); l.rotation.z = a; }
    const ropes = [-1, 1].map((s) => { const q = group(still, s * 0.95, 0, -0.42); cyl(q, 0.06, 0.06, r, 0, -r / 2, 0, cord, 10); ring(q, 0.27, 0.06, 0, 0.02, -0.08, cord).rotation.y = PI / 2; return q; });
    const straw = ['#d9a24a', '#c98c36', '#ecbf68', '#b97a2e'].map((c) => M(c, 'felt')); for (let j = 0; j < 4; j++) { const R = 0.72 + j * 0.13, o = ring(gx, R, 0.15, 0, -0.5 + j * 0.16, 0, straw[j]); o.rotation.x = PI / 2; o.scale.set(1.12, 0.72, 1); } const bowl = ball(gx, 0.78, 0, -0.42, 0, straw[1]); bowl.scale.set(1.1, 0.42, 0.72); for (let k = 0; k < 22; k++) { const a = k * 2.4, o = block(gx, 0.62, 0.05, 0.05, cos(a) * 1.08, -0.42 + (k % 5) * 0.12, abs(sin(a)) * 0.78 + 0.06, straw[k % 4], (rnd(k) - 0.5) * 1.1); o.castShadow = false; }
    const Y = M('#ffd84a', 'felt'), O = M('#f2862c'), chicks = [-0.78, 0.8].map((x, k) => { const c = group(gx, x, 0.1, 0.36); ball(c, 0.27, 0, 0, 0, Y); ball(c, 0.2, 0, -0.2, 0, Y); for (const s of [-1, 1]) calm(ball(c, 0.035, s * 0.09, 0.06, 0.25, M('#2a2630'))); const b = cyl(c, 0.0, 0.07, 0.14, 0, -0.02, 0.3, O, 10); b.rotation.x = PI / 2; for (const s of [-0.4, 0, 0.4]) { const f = ball(c, 0.05, s * 0.1, 0.29, 0, Y); f.scale.y = 1.8; f.rotation.z = -s; } return { c, k }; });
    return { ropes, step(t, on, still_) { for (const { c, k } of chicks) c.position.y = 0.08 + (still_ ? 0 : on ? abs(sin(t * 9 + k)) * 0.16 : sin(t * 2.2 + k * 2) * 0.03); }, got(a) { [0, 1, 2].forEach((k) => setTimeout(() => a._blip(1350 + k * 180, 0.06, 'triangle', 0.09, 1.3), k * 90)); } };
  },
};

export const FIELDS = {
  sunflowers: {
    rows: [[-0.95, 3.0, 0.8], [-0.5, 2.35, 0.95], [0.74, 1.0, 1.15]], wide: 0.55, bits: ['#ffd23f', '#ffb52e', '#7fb84a'],
    /** `add(shape, colour, x, y, turn, sx, sy, sz)`, one tile tall */
    geo(add, ear) {
      if (!ear) return add(new THREE.CylinderGeometry(1, 1, 1, 6), '#6a9a3c', 0, 0.5, 0, 0.05, 1, 0.05); const k = 0.55; add(new THREE.CylinderGeometry(1, 1.3, 1, 6, 1, true), '#5f9a3e', 0, 0.4, 0, 0.035, 0.82, 0.035);
      for (const [s, y] of [[1, 0.3], [-1, 0.46]]) add(new THREE.SphereGeometry(1, 8, 6), s > 0 ? '#6fb04a' : '#5b9c3f', s * 0.17, y, s * 0.5, 0.19, 0.045, 0.03);
      for (let q = 0; q < 13; q++) { const a = q * PI * 2 / 13, R = 0.155; for (const [d, c, w] of [[1, q % 2 ? '#ffce35' : '#ffbe26', 0.042]]) add(new THREE.SphereGeometry(1, 7, 5), c, sin(a) * R * d / k, 0.83 + cos(a) * R * d, -a, w / k, 0.068, 0.02); } add(new THREE.SphereGeometry(1, 14, 10), '#7a4a26', 0, 0.83, 0, 0.115 / k, 0.115, 0.1); add(new THREE.SphereGeometry(1, 12, 8), '#9a6234', 0, 0.83, 0, 0.075 / k, 0.075, 0.13);
    },
  },
};

const GUM = ['#ff5f57', '#ffd23f', '#4fb8f0', '#6fcf6a', '#ff93c0', '#b088ec', '#ff9c3f'];
let SPHERE = null;
export const VENDS = {
  gumballs: {
    colors: GUM, back: '#f2a7c4', geo: () => (SPHERE ||= new THREE.SphereGeometry(1, 18, 13)), pop: (a) => a._blip(260 + rnd(performance.now()) * 420, 0.07, 'sine', 0.16, 0.7),
    /** the machine: its middle at 0, its button where he stands */
    build(me, g, G, x) {
      const red = M('#e2503f'), dk = M('#b93a30'), steel = M('#cdd6de'), gold = M('#ffc22e'), cream = M('#fff3da'); const foot = cyl(g, 1.45, 1.75, 0.4, 0, G + 0.2, 0, dk, 36); void foot; cyl(g, 1.05, 1.4, 1.75, 0, G + 1.25, 0, red, 36); cyl(g, 1.5, 1.2, 0.28, 0, G + 2.12, 0, gold, 36); const plate = block(g, 1.15, 1.1, 0.12, 0, G + 1.2, 1.2, steel); plate.rotation.x = -0.17; const dial = this.dial = group(g, 0, G + 1.4, 1.33); flat(cyl(dial, 0.33, 0.33, 0.1, 0, 0, 0, gold)); block(dial, 0.52, 0.13, 0.14, 0, 0, 0.09, red); block(g, 0.55, 0.3, 0.1, 0, G + 0.78, 1.38, dk);
      const box = me.box = group(g, 0, G + 2.25, 0), geo = this.geo(), C = 1.72, R = 1.78; me.heap = Array.from({ length: 62 }, (_, i) => { const a = i * 2.4, u = (i + 0.5) / 62, y = -1.35 + u * 2.1, r = sqrt(max(0.05, (R - 0.3) ** 2 - y * y)) * (0.92 - (i % 3) * 0.1), q = calm(put(box, new THREE.Mesh(geo, M(GUM[i % 7])), sin(a) * r, C + y, abs(cos(a)) * r * 0.9 - 0.1)); q.scale.setScalar(0.27); q.userData.y = q.position.y; return q; }); calm(ball(box, 1.3, 0, C - 0.3, -0.25, M('#f7b4cf'))).scale.y = 0.85;
      const glass = calm(put(box, new THREE.Mesh(new THREE.SphereGeometry(R, 36, 24), new THREE.MeshBasicMaterial({ color: '#e4f7ff', transparent: true, opacity: 0.2, depthWrite: false })), 0, C, 0)); void glass; const shine = calm(put(box, new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })), -0.85, C + 0.95, 1.2)); shine.scale.set(0.6, 1.3, 0.2); shine.rotation.z = -0.6;
      me.pot = group(box); const roof = me.roof = group(box, 0, 2.1, 0), lift = group(roof, 0, C + R - 2.25, 0); cyl(lift, 0.75, 1.0, 0.3, 0, 0.08, 0, red, 32); cyl(lift, 0.5, 0.72, 0.18, 0, 0.3, 0, gold, 32); ball(lift, 0.24, 0, 0.55, 0, red); const spout = rod(g, [0.9, G + 2.1], [2.5, G + 2.55], 0.34, steel, 0.1); void spout; const lip = ring(g, 0.34, 0.08, 2.5, G + 2.55, 0.1, gold); lip.rotation.y = PI / 2; me.mouth = [x + 2.85, G + 2.62]; void cream;
    },
  },
};

export const HEAVY = {
  /** its foot at 0, `h` to where the rope is tied */
  pumpkin(g, h) { const a = M('#f08a2e', 'felt'), b = M('#e2761f', 'felt'), st = M('#6a8f3c', 'felt'); for (let k = 0; k < 9; k++) { const u = k * PI * 2 / 9, o = ball(g, 0.62, cos(u) * 0.48, 0.6, sin(u) * 0.4, k % 2 ? a : b); o.scale.set(0.78, 0.98, 0.78); } ball(g, 0.6, 0, 0.6, 0, b); const s = cyl(g, 0.09, 0.17, 0.35, 0, h - 0.05, 0, st, 12); s.rotation.z = 0.12; for (const [x, r] of [[0.42, -0.5], [-0.4, 0.4]]) { const l = ball(g, 0.3, x, h - 0.12, 0.2, st); l.scale.set(1.2, 0.18, 0.8); l.rotation.z = r; } calm(ring(g, 0.2, 0.045, 0, h + 0.1, 0, M('#cda064', 'flutecoarse'))); },
};

export const DOWN = {
  /** the hive over the hole (its roof ends at `roof`), and the pot that goes down: its floor is 0 */
  honey(scene, g, x, G, roof, wide) {
    const wood = M('#b9824d', 'balsa'), dk = M('#96643a', 'balsa'), straw = ['#eab64a', '#dda238'].map((c) => M(c, 'felt')), h = group(scene, x, G - 0.05, -1.15); for (const s of [-1, 1]) { block(h, 0.28, 4.1, 0.28, s * 1.72, 2.05, 0, wood); block(h, 0.42, 0.2, 0.5, s * 1.72, 0.1, 0, dk); const b = block(h, 0.16, 1.1, 0.14, s * 1.36, 3.55, 0.02, dk); b.rotation.z = s * 0.8; } block(h, 4.3, 0.3, 0.5, 0, 4.1, 0, dk);
    for (let k = 0; k < 6; k++) { const r = [1.5, 1.52, 1.4, 1.17, 0.84, 0.42][k], o = flat(ring(h, r, 0.24, 0, 4.45 + k * 0.36, -0.1, straw[k % 2])); o.scale.y = 0.62; const f = cyl(h, r, r, 0.36, 0, 4.45 + k * 0.36, -0.1, straw[k % 2], 30); f.scale.z = 0.62; } calm(ball(h, 0.3, 0, 4.75, 0.92, M('#5b3a22'))).scale.set(1, 1.1, 0.35);
    const pot = M('#d98a3a'), rim = M('#fff1d2'), gold = new THREE.MeshLambertMaterial({ color: '#ffb928', emissive: '#ff9a10', emissiveIntensity: 0.28 }); const jar = cyl(g, wide / 2 - 0.02, wide / 2 - 0.14, 1.5, 0, 0.75, -0.95, pot, 32); jar.scale.z = 0.3; const r = flat(ring(g, wide / 2 - 0.02, 0.11, 0, 1.5, -0.95, rim)); r.scale.y = 0.3; block(g, 0.95, 0.6, 0.05, 0, 0.85, -0.66, rim); const bee = group(g, 0, 0.85, -0.6); calm(ball(bee, 0.15, 0, 0, 0, gold)).scale.set(1.4, 1, 0.4); for (const q of [-0.07, 0.07]) calm(block(bee, 0.05, 0.27, 0.13, q, 0, 0, M('#3a2a20')));
    block(g, wide - 0.05, 0.16, 1.2, 0, -0.08, 0, M('#c98a4a')); const lip = block(g, wide - 0.03, 0.2, 0.1, 0, -0.08, 0.64, gold); void lip; [[-0.75, 0.3], [-0.4, 0.5], [-0.05, 0.26], [0.3, 0.42], [0.7, 0.58]].forEach(([q, l]) => { const o = calm(put(g, new THREE.Mesh(new THREE.CapsuleGeometry(0.09, l, 5, 12), gold), q, -0.1 - l / 2, 0.66)); void o; }); for (const s of [-1, 1]) rod(g, [s * 0.8, 1.5], [0, 2.3], 0.045, M('#cda064', 'flutecoarse'), -0.62);
    const bees = Array.from({ length: 5 }, (_, k) => { const b = group(scene), Y = M('#ffcf33', 'felt'), K = M('#3a2a20', 'felt'); b.scale.setScalar(1.15); ball(b, 0.15, 0, 0, 0, Y).scale.set(1.3, 1, 1); for (const q of [-0.07, 0.06]) flat(ring(b, 0.14, 0.028, q, 0, 0, K)).rotation.set(0, PI / 2, 0); ball(b, 0.09, 0.2, 0.02, 0, K); const w = [-1, 1].map((s) => { const o = put(b, new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#bfe8ff', emissiveIntensity: 0.3, side: THREE.DoubleSide })), 0, 0.18, s * 0.06); o.scale.set(0.7, 1.2, 1); return { o, s }; }); calm(b); return { b, w, k }; });
    const wheel = group(h, 2.05, 3.55, 0.1); flat(cyl(wheel, 0.12, 0.12, 0.3, 0, 0, 0, dk)); block(wheel, 0.12, 0.7, 0.1, 0, 0.3, 0.12, M('#d6453a')); ball(wheel, 0.12, 0, 0.66, 0.2, rim);
    return { crank: wheel, step(t, still) { for (const { b, w, k } of bees) { const a = t * (0.9 + k * 0.13) + k * 1.3, r = 1.5 + k * 0.16; b.position.set(x + cos(a) * r, roof + 1.1 + sin(a * 1.7 + k) * 0.55, -0.6 + sin(a) * 0.9); b.scale.x = (sin(a) > 0 ? -1 : 1) * 1.15; if (!still) for (const { o, s } of w) o.rotation.x = s * (0.3 + abs(sin(t * 38 + k)) * 0.7); } }, hum(a) { a._blip(196, 0.35, 'sawtooth', 0.025, 1.04); } };
  },
};

export const MOUNTS = {
  ostrich: () => new Toy(2.6, 0, (me, it, head) => {
    const ink = M('#4b4152', 'felt'), wht = M('#fff8ee', 'felt'), pink = M('#f0a48c', 'felt'), org = M('#f08a4a'); it.position.x = 0.12; const body = group(it, 0, 1.62, 0), b = ball(body, 0.78, 0, 0, 0, ink); b.scale.set(1.3, 0.8, 0.85); for (let k = 0; k < 9; k++) { const o = ball(body, 0.3, -0.72 + (k % 3) * 0.42, -0.1 - Math.floor(k / 3) * 0.17, 0.42 - Math.floor(k / 3) * 0.02, k % 2 ? ink : M('#5d5166', 'felt')); o.scale.set(1.2, 0.7, 0.7); } const tail = group(body, -0.95, 0.12, 0); for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.32, o = ball(tail, 0.24, -cos(a) * 0.34, sin(a) * 0.4 + 0.12, (k % 2) * 0.14 - 0.07, wht); o.scale.set(1.35, 0.6, 0.8); o.rotation.z = -a; } me.tail = tail; const seat = group(body, -0.12, 0.6, 0); block(seat, 0.78, 0.12, 0.85, 0, 0, 0, M('#d8453a', 'felt')); block(seat, 0.12, 0.3, 0.8, -0.38, 0.12, 0, M('#d8453a', 'felt'));
    const neck = [0, 1, 2, 3, 4].map((k) => { const o = ball(it, 0.2 - k * 0.012, 0, 0, 0, k ? pink : wht); return o; }); it.add(head); ball(head, 0.27, 0, 0, 0, pink).scale.set(1.1, 0.95, 0.9); const beak = ball(head, 0.17, 0.32, -0.04, 0, org); beak.scale.set(1.5, 0.55, 0.9); const jaw = ball(head, 0.14, 0.28, -0.11, 0, M('#d9713a')); jaw.scale.set(1.4, 0.4, 0.8); for (const s of [-1, 1]) eye(head, 0.06, 0.14, s * 0.17, 0.13); for (let k = 0; k < 4; k++) { const f = ball(head, 0.05, -0.05 - k * 0.05, 0.3, 0, ink); f.scale.y = 2.6; f.rotation.z = 0.15 + k * 0.25; }
    const legs = [-1, 1].map((s) => { const hip = group(it, 0.02, 1.35, s * 0.24), kn = group(hip, 0, -0.62, 0); ball(hip, 0.2, 0, -0.1, 0, pink).scale.y = 1.4; cyl(hip, 0.08, 0.1, 0.62, 0, -0.31, 0, pink, 12); ball(kn, 0.11, 0, 0, 0, pink); cyl(kn, 0.06, 0.075, 0.66, 0, -0.33, 0, pink, 12); const f = ball(kn, 0.13, 0.12, -0.68, 0, org); f.scale.set(1.8, 0.45, 0.9); return { hip, kn, s }; }); let nod = 0;
    return (t, o, dt) => { const w = o.still ? 0 : min(1, (o.walk || 0) * 0.7), p = t * max(5, (o.walk || 0) * 4.4); nod += ((o.nod || 0) - nod) * min(1, dt * 6); for (const { hip, kn, s } of legs) { const q = p + (s > 0 ? 0 : PI); hip.rotation.z = sin(q) * 0.75 * w; kn.rotation.z = -max(0, cos(q)) * 1.25 * w; } body.position.y = 1.62 + abs(sin(p)) * 0.07 * w; const eat = max(0, nod), hx = 1.02 + eat * 0.65 + (o.still ? 0 : sin(p * 2) * 0.09 * w), hy = 3.15 - eat * 2.35 + abs(sin(p)) * 0.07 * w; head.position.set(hx, hy, 0); head.rotation.z = -eat * 0.9 + (me.talk && !o.still ? sin(t * 22) * 0.1 : 0); jaw.position.y = -0.11 - (me.talk ? abs(sin(t * 18)) * 0.08 : 0); neck.forEach((n, k) => { const u = k / 4.6, a = 1 - u; n.position.set(a * a * 0.78 + 2 * a * u * 1.35 + u * u * (hx - 0.05), a * a * 1.85 + 2 * a * u * 2.15 + u * u * (hy - 0.15), 0); }); tail.rotation.z = o.still ? 0 : sin(t * (me.talk ? 18 : 3)) * 0.14; };
  }, { hit: (a) => { a._blip(240, 0.1, 'square', 0.08, 1.8); setTimeout(() => a._blip(330, 0.18, 'square', 0.07, 0.7), 120); } }),
};

const STONE = ['#c9b08c', '#a9a9ad', '#8f8a86', '#d8c9ae', '#b98f6a', '#7f8a94', '#e0d8cb'];
const pebble = () => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.88 + 0.14 * sin(x * 3 + y * 2) + 0.06 * sin(z * 5); p.setXYZ(i, x * k, y * k * 0.8, z * k); } g.computeVertexNormals(); return g; };
const many = (o, n) => { const m = put(o, new THREE.InstancedMesh(pebble(), new THREE.MeshLambertMaterial({ color: '#ffffff' }), n)), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(STONE[(i * 5 + (i >> 2)) % 7])); m.frustumCulled = false; m.castShadow = false; m.userData.noShadow = true; return m; };
const T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), stone = (m, i, x, y, z, s, a) => { Q.setFromEuler(E.set(a, a * 1.7, a * 0.6)); m.setMatrixAt(i, T.compose(V.set(x, y, z), Q, Z.setScalar(max(s, 1e-4)))); };
export const POURED = {
  gravel: {
    slab: '#a08a6e', side: '#8a7458', bits: STONE, lumps: STONE, rattle: (a, v = 0.09) => { for (let k = 0; k < 3; k++) a._noise(0.03, v, 1700 + rnd(k + performance.now()) * 1500, 3); },
    /** the truck: a tub where the drum was, and a heap in it that goes down as it pours */
    truck(P) {
      const A = P.suit, tip = A.drum.parent, b = tip.parent; A.drum.visible = false; for (const o of b.children) if (o !== tip && Math.hypot(o.position.x - A.lid[0], o.position.y - A.lid[1]) < 0.35) o.visible = false; const g = group(b, tip.position.x - 0.02, tip.position.y, 0), Y = M('#3f86b8'), D = M('#2f6a94'), s = new THREE.Shape(); s.moveTo(-1.45, 0.72); s.lineTo(1.4, 0.72); s.lineTo(1.12, -0.72); s.lineTo(-1.0, -0.72); s.closePath(); put(g, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), Y), 0, 0, -0.95); block(g, 3.05, 0.16, 2.14, -0.02, 0.76, 0, D); for (const x of [-0.7, 0, 0.7]) block(g, 0.13, 1.35, 0.08, x, 0, 1.01, D); const heap = group(g, 0, 0.72, 0), m = many(heap, 90); for (let i = 0; i < 90; i++) { const u = rnd(i) * 2 - 1, z = rnd(i + 50) * 2 - 1; stone(m, i, u * 1.25, (1 - u * u) * (1 - z * z * 0.6) * 0.5 * (0.5 + rnd(i + 9) * 0.5), z * 0.85, 0.15 + rnd(i + 3) * 0.1, i); }
      return { step(full, spin, t, still) { heap.visible = full > 0.02; heap.scale.y = 0.25 + 0.75 * full; heap.position.y = 0.52 + 0.22 * full + (still || spin < 0.3 ? 0 : abs(sin(t * 31)) * 0.02); } };
    },
    /** the bunker: a big funnel on legs, with a heap on top. Its spout is where the silo's was */
    silo(s, put_, lamp) {
      const wood = M('#b9824d', 'timber'), dk = M('#8f5f38', 'timber'), iron = M('#5a6470'), Y = M('#ffc22e'); for (const x of [-1.5, 1.5]) for (const z of [0.3]) { block(s, 0.3, 5.0, 0.3, x, 2.5, z, iron); block(s, 0.6, 0.16, 0.6, x, 0.08, z, iron); } for (const a of [-1, 1]) block(s, 0.14, 3.4, 0.1, 0, 2.0, 0.24 + a * 0.02, iron, a * 1.05); for (let k = 0; k < 5; k++) { const w = 1.5 + k * 0.62; block(s, w, 0.5, 1.1 + k * 0.25, 0, 5.0 + k * 0.5, 0, k % 2 ? dk : wood); } block(s, 4.3, 0.18, 2.3, 0, 7.36, 0, Y); const m = many(s, 110); for (let i = 0; i < 110; i++) { const u = rnd(i) * 2 - 1, z = rnd(i + 70) * 2 - 1; stone(m, i, u * 1.9, 7.4 + (1 - u * u) * (1 - z * z * 0.5) * 1.05 * (0.55 + rnd(i + 5) * 0.45), z * 0.95, 0.17 + rnd(i + 3) * 0.14, i); } put_; lamp;
    },
    /** what lies in the hole. `at(x)` is how far his foot has pushed it down there */
    bed(g, c0, W) {
      const n = 230, m = many(g, n), S = Array.from({ length: n }, (_, i) => { const top = i < 80; return { x: c0 + 0.15 + (top ? (i % 40 + rnd(i)) / 40 : rnd(i)) * (W - 0.3), z: top ? (i < 40 ? 0.55 : -0.15) + (rnd(i + 5) - 0.5) * 0.5 : 0.8, y: top ? -1 : rnd(i + 31) * 3.75 + 0.1, s: top ? 0.15 + rnd(i + 2) * 0.07 : 0.14 + rnd(i + 2) * 0.12, h: 0, v: 0, a: i }; });
      return { kick(x) { for (const q of S) if (q.y < 0 && abs(q.x - x) < 0.7) q.v = 2.2 + rnd(q.a + x) * 2.6; }, step(dt, top, dip) { for (let i = 0; i < n; i++) { const q = S[i]; if (q.v || q.h) { q.v -= 24 * dt; q.h += q.v * dt; q.a += dt * 6; if (q.h <= 0) q.h = q.v = 0; } const on = q.y < 0; stone(m, i, q.x, on ? top - 0.07 + dip(q.x) + q.h : q.y, q.z, (on ? top > 0.05 : q.y < top - 0.08) ? q.s : 0, q.a); } m.instanceMatrix.needsUpdate = true; } };
    },
  },
};
