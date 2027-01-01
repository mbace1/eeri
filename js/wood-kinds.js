// EERI: THE FOREST, ANOTHER KIND EVERY TIME. The first of each he meets is as it was. After that somebody else
// does it, and he does the same with it:
//   TOYS   frog, caterpillar, mole   the bear, the moose and the badger: they answer to what a Puppet answers to
//   TALL   tulip, toadstool, mallet  what stands there and comes down
//   HEADS  blossom                   what he goes through up in the air, and who lives there
//   BOATS  acorn                     the log ride: an acorn's cup, down a gutter of leaves
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M } from './domino-events.js?v=135';

const { sin, cos, PI, max, min, abs } = Math, still = (o) => { o.traverse((q) => { q.userData.noShadow = true; q.castShadow = false; }); return o; };
export const eye = (g, x, y, z, r) => { const e = group(g, x, y, z); still(ball(e, r, 0, 0, 0, M('#fffaf0'))).scale.z = 0.45; e.dot = still(ball(e, r * 0.56, r * 0.2, 0, r * 0.32, M('#2a2630'))); e.dot.scale.z = 0.4; return e; };

/** a toy that can be told what a Puppet can (js/farm-cast.js): it squashes, it talks, it nods */
export class Toy {
  constructor(W, y0, build, voice) {
    this.W = W; this.y0 = y0; this.g = new THREE.Group(); this.it = group(this.g, 0, y0, 0); this.head = group(this.it); this.tail = new THREE.Group(); this.legs = []; this.s = 1; this.v = 0; this.talk = 0; this.t = 1; this.voice = voice; this.pose = build(this, this.it, this.head);
  }
  squash(k) { this.v -= k; }
  update(dt, o = {}) {
    const h = min(dt, 0.03); this.t += dt; this.talk = max(0, this.talk - dt); this.v += ((1 - this.s) * 260 - this.v * 13) * h; this.s = max(0.5, min(1.4, this.s + this.v * h));
    const k = o.still ? 1 : this.s; this.it.scale.set(1 + (1 - k) * 0.55, k, 1); this.it.position.y = this.y0 * k; this.pose(this.t, o, dt);
  }
}

export const TOYS = {
  // asleep, and its back is as good as a drum
  frog: () => new Toy(2.6, 1.0, (me, it) => {
    const G = M('#6fbf4b', 'felt'), dk = M('#4f9a37', 'felt'), pale = M('#e8efa8', 'felt'), b = ball(it, 1.15, 0, -0.18, 0, G); b.scale.set(1.25, 0.72, 0.85); ball(it, 0.95, 0.12, -0.42, 0.2, pale).scale.set(1.15, 0.6, 0.85); for (const [x, y] of [[-0.7, 0.42], [-0.2, 0.58], [0.25, 0.5], [-0.95, 0.12]]) still(ball(it, 0.16, x, y, 0.42 - abs(x) * 0.12, dk)).scale.z = 0.5;
    for (const s of [-1, 1]) { const L = ball(it, 0.55, s * 1.12, -0.5, 0.42, dk); L.scale.set(0.9, 0.72, 0.7); const f = ball(it, 0.3, s * 1.35, -0.9, 0.62, dk); f.scale.set(1.6, 0.32, 0.9); }
    const eyes = [-1, 1].map((s) => { const q = group(it, s * 0.48 + 0.1, 0.62, 0.42); ball(q, 0.32, 0, 0, 0, G); const e = eye(q, 0, 0.03, 0.24, 0.21), lid = ball(q, 0.335, 0, 0.02, 0.03, dk); return { e, lid }; }), smile = still(put(it, new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 26, PI * 0.8), dk), 0.1, 0.22, 0.93)); smile.rotation.z = PI * 1.1; const throat = ball(it, 0.42, 0.12, -0.35, 0.82, M('#f7f3c0', 'felt'));
    return (t, o) => { const up = !o.asleep, q = o.still ? 0 : sin(t * 2); eyes.forEach(({ e, lid }) => { e.visible = up; lid.visible = !up; }); throat.scale.setScalar(me.talk ? 1.35 + 0.15 * sin(t * 20) : 0.8 + (up ? 0 : 0.25 + q * 0.25)); };
  }, { hit: (a) => { a._blip(170, 0.12, 'square', 0.1, 1.5); setTimeout(() => a._blip(140, 0.2, 'square', 0.1, 1.6), 110); }, nap: (a) => a._blip(92, 0.24, 'square', 0.035, 1.25) }),

  // seven balls of felt, and he sits on the third
  caterpillar: () => new Toy(2.6, 0, (me, it, head) => {
    it.position.x = 0.32;
    const A = M('#8ccf4d', 'felt'), B = M('#ffd23f', 'felt'), dk = M('#4c8f33', 'felt'), red = M('#e8542e'), segs = Array.from({ length: 6 }, (_, k) => { const g = group(it, 0.62 - k * 0.56, 0.72, 0), r = 0.5 - abs(k - 2) * 0.025; ball(g, r, 0, 0, 0, k % 2 ? B : A).scale.z = 0.95; for (const s of [-1, 1]) { const f = ball(g, 0.16, 0.02, -r - 0.05, s * 0.28, red); f.scale.set(1.2, 0.8, 1); } still(ball(g, 0.12, 0, 0.12, r * 0.88, k % 2 ? A : B)).scale.z = 0.4; return g; });
    const seat = group(segs[2], 0, 0.48, 0); block(seat, 0.62, 0.12, 0.72, 0, 0.02, 0, M('#3f86d0', 'felt')); block(seat, 0.12, 0.34, 0.72, -0.32, 0.16, 0, M('#3f86d0', 'felt')); head.position.set(1.22, 1.05, 0); ball(head, 0.6, 0, 0, 0, A); const eyes = [-1, 1].map((s) => eye(head, 0.16 + s * 0.2, 0.14, 0.5, 0.15)), nose = ball(head, 0.1, 0.42, -0.02, 0.45, red); void eyes; void nose; for (const s of [-1, 1]) still(ball(head, 0.09, 0.16 + s * 0.36, -0.14, 0.48, M('#ff9fb0', 'felt'))).scale.z = 0.4;
    const feel = [-1, 1].map((s) => { const q = group(head, s * 0.2, 0.5, 0); const r = cyl(q, 0.035, 0.035, 0.5, 0, 0.22, 0, dk); void r; ball(q, 0.1, 0, 0.5, 0, red); q.rotation.z = -s * 0.3; return q; });
    return (t, o) => { const w = o.still ? 0 : min(1, (o.walk || 0) * 0.5), p = t * max(5, (o.walk || 0) * 4.2); segs.forEach((g, k) => { const up = max(0, sin(p + k * 1.15)); g.position.y = 0.72 + (k === 2 ? up * 0.06 : up * 0.26) * w; g.rotation.z = cos(p + k * 1.15) * 0.16 * w; }); const nod = o.nod || 0; head.rotation.z = -nod * 0.6 + (me.talk && !o.still ? sin(t * 22) * 0.06 : 0); head.position.y = 1.05 - max(0, nod) * 0.35 + max(0, sin(p - 1.15)) * 0.14 * w; feel.forEach((q, k) => { q.rotation.z = (k ? -0.3 : 0.3) + (o.still ? 0 : sin(t * 4 + k) * 0.12); }); };
  }, { hit: (a) => { a._blip(330, 0.12, 'triangle', 0.13, 1.4); setTimeout(() => a._blip(494, 0.16, 'triangle', 0.12, 1.2), 110); } }),

  // it is under its hill, and comes up to see who it is
  mole: () => new Toy(1, 0, (me, it, head) => {
    const fur = M('#5b4a5e', 'felt'), pink = M('#ff9fa8', 'felt'), Y = M('#ffc22e'), B = group(it); const b = ball(B, 0.62, 0, 0.55, 0, fur); b.scale.set(0.95, 1.15, 0.85); B.add(head); head.position.set(0, 0.98, 0.12); ball(head, 0.46, 0, 0, 0, fur); ball(head, 0.24, 0.12, -0.08, 0.38, M('#d9c6b0', 'felt')); ball(head, 0.12, 0.16, 0.0, 0.62, pink); for (const s of [-1, 1]) { still(ball(head, 0.05, 0.08 + s * 0.19, 0.12, 0.42, M('#1d1a20'))); const h = group(B, s * 0.6, 0.62, 0.3); ball(h, 0.23, 0, 0, 0, pink).scale.set(1, 0.8, 0.5); for (let k = -1; k < 2; k++) ball(h, 0.07, s * 0.06 + k * 0.12, 0.2, 0.03, pink); }
    const hat = group(head, 0, 0.24, 0), dome = put(hat, new THREE.Mesh(new THREE.SphereGeometry(0.47, 26, 12, 0, PI * 2, 0, PI / 2), Y)); dome.scale.y = 0.85; cyl(hat, 0.56, 0.56, 0.05, 0, 0.0, 0.05, Y); const lamp = cyl(hat, 0.13, 0.13, 0.12, 0.05, 0.2, 0.44, M('#fff6cf')); lamp.rotation.x = PI / 2; let up = 0;
    return (t, o, dt) => { const want = (o.nod || 0) > 0.25 ? 0 : 1; up = o.still ? want : up + (want - up) * min(1, dt * 11); B.position.y = -1.75 + up * 1.75; B.visible = up > 0.04; head.rotation.z = o.still ? 0 : sin(t * 2.4) * 0.1 + (me.talk ? sin(t * 22) * 0.08 : 0); };
  }, { hit: (a) => { a._blip(520, 0.08, 'square', 0.07, 1.4); setTimeout(() => a._blip(700, 0.1, 'square', 0.07, 1.2), 100); } }),
};
/** the mole's own hill, with a hole in the top of it, in front of where it comes up */
export const molehill = (scene, x, y) => { const g = group(scene, x, y, 0), e = ['#7a4b2c', '#94603a', '#6a4026'].map((c) => M(c, 'felt')); for (let k = 0; k < 9; k++) { const u = (k / 8 - 0.5) * 2, o = ball(g, 0.42 - abs(u) * 0.12, u * 1.15, 0.12 + (1 - abs(u)) * 0.12, 0.02 + (k % 2) * 0.12, e[k % 3]); o.scale.y = 0.85; } for (let k = 0; k < 5; k++) ball(g, 0.36, (k - 2) * 0.42, 0.16, -0.82, e[k % 3]); return g; };

// ---- what stands, and comes down: its foot at 0, `h` high, `userData.top` its head -------------------
const stem = (g, r, h, m, bend = 0.12) => { const c = new THREE.CatmullRomCurve3([[0, 0], [bend, h * 0.35], [-bend, h * 0.7], [0, h]].map(([x, y]) => new THREE.Vector3(x, y, 0))); return put(g, new THREE.Mesh(new THREE.TubeGeometry(c, 20, r, 12), m)); };
export const TALL = {
  tulip(h, k = 0) {
    const g = new THREE.Group(), green = M('#5fae3f', 'felt'), dk = M('#4a9132', 'felt'), c = ['#ff6f91', '#ffc93c', '#b07be0', '#ff8a4a'][k % 4]; stem(g, 0.17, h, green); for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(s * 0.9, 0.7, s * 1.1, 1.7, s * 0.75, 2.7); sh.bezierCurveTo(s * 0.35, 1.9, s * 0.1, 1.1, 0, 0); put(g, new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), s < 0 ? green : dk), 0, 0.1, s * 0.12); }
    const top = g.userData.top = group(g, 0, h, 0), petal = new THREE.SphereGeometry(0.62, 20, 16), m = M(c, 'felt'), pale = M('#fff1d2', 'felt'); for (let q = 0; q < 6; q++) { const a = q * PI / 3 + 0.3, o = put(top, new THREE.Mesh(petal, q % 2 ? m : M(c, 'balsa')), cos(a) * 0.36, 0.62, sin(a) * 0.36); o.scale.set(0.72, 1.35, 0.72); o.rotation.set(sin(a) * 0.2, 0, -cos(a) * 0.2); } ball(top, 0.4, 0, 0.95, 0, pale); ball(top, 0.28, 0, 0.02, 0, green); return g;
  },
  toadstool(h, k = 0) {
    const g = new THREE.Group(), pale = M('#fff3dc', 'felt'), gill = M('#f0d9b4', 'felt'), c = M(['#e8432f', '#f08a2e', '#b45fc0'][k % 3], 'felt'), dot = M('#fffaf0', 'felt'); cyl(g, 0.24, 0.36, h, 0, h / 2, 0, pale); ball(g, 0.42, 0, 0.18, 0, pale).scale.y = 0.6; const f = put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.52, 0.2, 22, 1, true), new THREE.MeshLambertMaterial({ color: '#f0d9b4', side: THREE.DoubleSide })), 0, h * 0.72, 0); void f;
    const top = g.userData.top = group(g, 0, h - 0.1, 0), cap = put(top, new THREE.Mesh(new THREE.SphereGeometry(1.15, 30, 14, 0, PI * 2, 0, PI * 0.52), c)); cap.scale.y = 0.85; cyl(top, 1.1, 0.5, 0.18, 0, -0.08, 0, gill, 28); for (const [x, y, r] of [[-0.55, 0.52, 0.2], [0.1, 0.72, 0.24], [0.68, 0.4, 0.18], [-0.12, 0.25, 0.15], [0.4, 0.14, 0.13], [-0.85, 0.14, 0.13]]) still(ball(top, r, x, y, max(0.1, Math.sqrt(max(0, 1.32 - x * x - (y / 0.85) ** 2)) - 0.05), dot)).scale.z = 0.35; return g;
  },
  // a mallet the size of a tree, on its handle
  mallet(h) {
    const g = new THREE.Group(), wood = M('#e0ae6c', 'balsa'), dk = M('#b9803f', 'balsa'), red = M('#e2503f'), pale = M('#fff1d2'); cyl(g, 0.2, 0.24, h, 0, h / 2, 0, wood); for (let k = 0; k < 4; k++) cyl(g, 0.255, 0.265, 0.22, 0, 0.55 + k * 0.42, 0, k % 2 ? pale : red); ball(g, 0.3, 0, 0.1, 0, dk);
    const top = g.userData.top = group(g, 0, h + 0.2, 0), q = cyl(top, 0.78, 0.78, 1.7, 0, 0, 0, red, 32); q.rotation.z = PI / 2; for (const s of [-1, 1]) { const a = cyl(top, 0.86, 0.86, 0.24, s * 0.86, 0, 0, pale, 32); a.rotation.z = PI / 2; const b = cyl(top, 0.6, 0.6, 0.12, s * 1.0, 0, 0, M('#ffc22e'), 28); b.rotation.z = PI / 2; } const star = still(cyl(top, 0.34, 0.34, 0.05, 0, 0, 0.78, pale)); star.rotation.x = PI / 2; const st2 = still(cyl(top, 0.2, 0.2, 0.05, 0, 0, 0.81, M('#3f86d0'))); st2.rotation.x = PI / 2; return g;
  },
};

export const HEADS = {
  // pink, and it is butterflies that have had enough of this
  blossom: {
    leaves(g, r) { const list = [], pink = ['#ffb3cc', '#ff94b8', '#ffd0df'].map((c) => M(c, 'felt')); const at = [[-0.62, -0.2, 0.52, -0.5], [0.64, -0.18, 0.52, -0.46], [0, 0.28, 0.62, -0.3], [-0.3, -0.42, 0.42, -0.1], [0.32, -0.4, 0.42, -0.08], [0, -0.05, 0.6, 0]]; at.forEach(([x, y, q, z], k) => { const one = group(g, x * r, y * r, z); ball(one, q * r, 0, 0, 0, pink[k % 3]).scale.z = 0.45; for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, d = q * r * 0.75 * Math.sqrt((i + 0.5) / 7), f = group(one, cos(a) * d, sin(a) * d, q * r * 0.45 * Math.sqrt(max(0, 1 - (d / (q * r)) ** 2)) + 0.02); for (let p = 0; p < 5; p++) still(ball(f, 0.1, cos(p * PI * 0.4) * 0.11, sin(p * PI * 0.4) * 0.11, 0, M('#fff6fa', 'felt'))).scale.z = 0.35; still(ball(f, 0.07, 0, 0, 0.03, M('#ffd23f'))); } list.push({ one, x: x * r, y: y * r, k: 1 + z }); }); return list; },
    flock(b) { const cols = ['#ffd23f', '#4aa7e0', '#ff7a3d', '#b07be0', '#ffffff']; return cols.map((c, k) => { const g = group(b, (k % 3) * 0.45 - 0.45, (k * 0.37 % 1) - 0.3, (k % 2) * 0.3); g.scale.setScalar(0.9); ball(g, 0.05, 0, 0, 0, M('#3a3340')).scale.set(1, 3.2, 1); const w = [-1, 1].map((s) => { const q = group(g); for (const [y, r] of [[0.1, 0.19], [-0.1, 0.13]]) { const o = still(put(q, new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25, side: THREE.DoubleSide })), s * r * 0.95, y, 0)); void o; } return { q, s }; }); return { g, w, k }; }); },
  },
};

export const BOATS = {
  acorn: {
    top: '#f0a030', foam: ['#d9542b', '#ffc93c', '#8a5a2a'], wing: ['#ffd76a', '#f0862c', '#d9542b'], plank: ['#8fb35a', '#7aa04a'], beam: '#9a6a3e', rail: '#5f8a3a',
    car(me, body) {
      const nut = M('#a86a34', 'felt'), dk = M('#7d4a22', 'felt'), pale = M('#f3d6a0', 'balsa'), green = M('#6fb84a', 'felt'), half = (r, m, side) => { const o = put(body, new THREE.Mesh(new THREE.SphereGeometry(r, 32, 14, 0, PI * 2, PI / 2, PI / 2), new THREE.MeshLambertMaterial({ color: m, side })), 0, 0.86, 0); o.scale.set(1.35, 0.86, 0.78); return o; }; half(0.95, '#a86a34', THREE.DoubleSide); const inn = half(0.86, '#f3d6a0', THREE.BackSide); void inn; void pale;
      for (let j = 0; j < 4; j++) { const a = 0.12 + j * 0.3, n = 15 - j * 3; for (let k = 0; k < n; k++) { const u = k / n * PI * 2 + j * 0.2, o = ball(body, 0.17, cos(u) * cos(a) * 1.28, 0.86 - sin(a) * 0.82, sin(u) * cos(a) * 0.74, (k + j) % 2 ? nut : dk); o.scale.set(0.95, 0.7, 0.6); } } const rim = ring(body, 0.95, 0.09, 0, 0.88, 0, dk); rim.rotation.x = PI / 2; rim.scale.set(1.35, 0.78, 1); const st = cyl(body, 0.09, 0.13, 0.5, -1.42, 0.98, 0, dk); st.rotation.z = 0.9; const twig = cyl(body, 0.035, 0.035, 1.2, -1.0, 1.4, -0.3, dk); void twig; me.flag = group(body, -1.0, 2.0, -0.3); const s = new THREE.Shape(); s.moveTo(0, 0); for (const [x, y] of [[-0.18, 0.2], [-0.36, 0.14], [-0.5, 0.26], [-0.68, 0.14], [-0.9, 0.02], [-0.68, -0.12], [-0.5, -0.24], [-0.36, -0.13], [-0.18, -0.2]]) s.lineTo(x, y); s.closePath(); put(me.flag, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), green));
    },
  },
};
