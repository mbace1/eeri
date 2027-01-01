// EERI: the popcorn machine (js/popcorn-parts.js has the places and what it is for).
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=144';
import { arrowCard } from './gizmos.js?v=144';
import { GROUND } from './parts.js?v=144';
import { VENDS } from './harvest-kinds.js?v=144';
import { CORN } from './popcorn-parts.js?v=144';

const { sin, cos, PI, max, min, abs, random, floor } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + random() * (b - a), G = GROUND, Z = -1.75;
const them = (w) => [w.player, w.other].filter(Boolean), quiet = (o) => { o.userData.noShadow = true; return o; };
const COLORS = ['#fff6dc', '#ffefc2', '#fffaf0', '#ffe39a', '#fff6dc', '#f6c86a'];

let GEO = null;
function kernel() {                                          // one popped corn: a lump with six lumps on it
  if (GEO) return GEO; const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3();
  const lobes = [[1, 0.2, 0.1], [-0.8, 0.5, 0.3], [0.1, 1, 0.2], [0.2, -0.9, 0.4], [-0.2, 0.1, 1], [0.1, -0.2, -1]].map((q) => new THREE.Vector3(...q).normalize());
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const r = 0.62 + 0.42 * max(...lobes.map((l) => max(0, v.dot(l)) ** 3)); p.setXYZ(i, v.x * r, v.y * r, v.z * r); }
  g.computeVertexNormals(); return (GEO = g);
}

export class Popcorn {
  constructor(scene, level, def) {
    const { x, c0, c1 } = def; Object.assign(this, { def, x, t: 0, jumps: 0, k: 0, y: CORN.bed, v: 0, by: 0, shake: 0, idle: 0, full: false, thrown: 0, vy: 0, pop: 0 });
    this.x0 = c0; this.x1 = c1 + 1; this.mid = (this.x0 + this.x1) / 2; this.hw = (this.x1 - this.x0) / 2; level.platforms.push(this);
    const g = this.group = new THREE.Group(); g.position.set(x + 0.1, 0, Z); scene.add(g);
    const red = craftMat('#e2503f'), cream = craftMat('#fff3da'), gold = craftMat('#f6c445'), steel = craftMat('#9aa6b2'), wood = craftMat('#c98a4b', 'balsa');
    const block = (o, w, h, d, px, py, pz, m) => { const q = craftBox(w, h, d, m); q.position.set(px, py, pz); q.castShadow = q.receiveShadow = true; o.add(q); return q; };
    const cyl = (o, r0, r1, h, px, py, pz, m, seg = 28) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); q.position.set(px, py, pz); q.castShadow = true; o.add(q); return q; };
    const K = this.kind = VENDS[def.how], seed = K ? () => K.geo() : kernel, hues = K ? K.colors : COLORS; if (K) K.build(this, g, G, x); else {
    // the cart: stripes, two wheels, a glass box, a roof with a bobble
    for (let i = 0; i < 6; i++) block(g, 0.6, 1.5, 1.5, -1.5 + i * 0.6, G + 1.35, 0, i % 2 ? cream : red);
    block(g, 3.8, 0.18, 1.7, 0, G + 2.16, 0, gold); block(g, 3.8, 0.18, 1.7, 0, G + 0.56, 0, gold);
    for (const s of [-1, 1]) { const o = new THREE.Group(); o.position.set(s * 1.15, G + 0.52, 0.86); const a = cyl(o, 0.52, 0.52, 0.16, 0, 0, 0, wood), b = cyl(o, 0.36, 0.36, 0.18, 0, 0, 0.01, cream), c = cyl(o, 0.12, 0.12, 0.24, 0, 0, 0.02, gold); for (const q of [a, b, c]) q.rotation.x = PI / 2; for (let i = 0; i < 3; i++) block(o, 0.09, 0.8, 0.06, 0, 0, 0.1, wood).rotation.z = i * PI / 3; g.add(o); }
    const box = this.box = new THREE.Group(); box.position.y = G + 2.25; g.add(box);
    for (const s of [-1, 1]) for (const z of [-0.65, 0.65]) block(box, 0.16, 2.1, 0.16, s * 1.65, 1.05, z, gold);
    const glass = quiet(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.05), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.2, depthWrite: false }))); glass.position.set(0, 1.05, 0.68); box.add(glass);
    quiet(block(box, 3.2, 2.05, 0.08, 0, 1.05, -0.66, craftMat('#ffd98a')));
    this.heap = Array.from({ length: 34 }, (_, i) => { const u = (i % 12) / 11 * 2 - 1, r = floor(i / 12), q = quiet(new THREE.Mesh(kernel(), craftMat(COLORS[i % COLORS.length]))); q.position.set(u * (1.4 - r * 0.28), 0.16 + r * 0.24 + (1 - u * u) * 0.24, 0.42 - r * 0.16 + rnd(-0.06, 0.06)); q.rotation.set(rnd(0, 6), rnd(0, 6), 0); q.scale.setScalar(rnd(0.19, 0.25)); q.userData.y = q.position.y; box.add(q); return q; });
    const pot = this.pot = new THREE.Group(); pot.position.set(-0.35, 1.62, 0); box.add(pot); cyl(pot, 0.62, 0.46, 0.5, 0, 0, 0, steel); cyl(pot, 0.66, 0.66, 0.08, 0, 0.27, 0, gold); block(pot, 0.08, 0.5, 0.08, 0, 0.5, 0, steel);
    const roof = this.roof = new THREE.Group(); roof.position.y = 2.1; box.add(roof);
    for (let i = 0; i < 6; i++) { const s = new THREE.Shape(), a = -1.98 + i * 0.66, b = a + 0.66; s.moveTo(a, 0.1); s.absarc((a + b) / 2, 0.1, 0.33, PI, 2 * PI, false); s.lineTo(b * 0.42, 1.05); s.lineTo(a * 0.42, 1.05); s.closePath(); const q = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false, curveSegments: 10 }), i % 2 ? cream : red); q.position.z = -0.8; q.castShadow = true; roof.add(q); }
    cyl(roof, 0.95, 0.95, 0.14, 0, 1.1, 0, gold).scale.z = 0.8; const bob = new THREE.Mesh(kernel(), craftMat('#fff6dc')); bob.scale.setScalar(0.62); bob.position.y = 1.62; bob.castShadow = true; roof.add(bob);
    const spout = block(box, 1.5, 0.34, 0.8, 2.1, 0.62, 0.1, gold); spout.rotation.z = -0.32; this.mouth = [x + 2.85, G + 2.62]; }
    // the button on the path
    const b = this.button = new THREE.Group(); b.position.set(x, G, -0.7); scene.add(b); cyl(b, 0.98, 1.08, 0.24, 0, 0.12, 0, cream, 32); this.cap = cyl(b, 0.78, 0.78, 0.5, 0, 0.42, 0, red, 32);
    this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); this.arrow.rotation.z = PI; scene.add(this.arrow);
    // the popcorn itself: what lies at the front and on top of the heap, a card behind it, and what is in the air
    const many = (n, cast) => { const m = new THREE.InstancedMesh(seed(), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#6b5a3a', emissiveIntensity: 0.35 }), n), c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(hues[(i * 5 + (i >> 2)) % hues.length])); m.castShadow = cast; m.frustumCulled = false; scene.add(m); return m; };
    const W = this.x1 - this.x0, cols = floor(W / 0.44), rows = 7; this.bits = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) this.bits.push({ x: this.x0 + (c + 0.5) * W / cols + rnd(-0.07, 0.07), y: CORN.bed + 0.16 + r * 0.42 + rnd(-0.06, 0.06), z: 0.72 + rnd(-0.08, 0.08), s: rnd(0.27, 0.35), a: rnd(0, 6), g: 0 });
    this.skin = []; for (const z of [0.5, 0, -0.5, -1.0]) for (let c = 0; c < cols; c++) this.skin.push({ x: this.x0 + (c + 0.5 + (z ? 0.25 : -0.2)) * W / (cols + 0.5), z: z + rnd(-0.1, 0.1), s: rnd(0.28, 0.38), a: rnd(0, 6), h: rnd(-0.12, 0.02), d: 0, v: 0 });
    this.front = many(this.bits.length, false); this.top_ = many(this.skin.length, false); this.air = many(60, true);
    this.fly = Array.from({ length: 60 }, () => ({ t: 9, life: 1, x: 0, y: -9, z: 0, vx: 0, vy: 0, a: 0, s: 0.3 })); this.n = 0;
    this.back = quiet(craftBox(W, 1, 1.6, craftMat(K ? K.back : '#f3d58e'))); this.back.position.set(this.mid, 0, -0.35); scene.add(this.back); this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.lay(true); this.wing(0);
  }

  top() { return this.y; }
  overlaps(x, hw) { return this.k > 0.02 && abs(x - this.mid) < this.hw + hw; }
  /** what the tennis ball goes for */
  get aim() { return this.jumps < CORN.jumps ? { x: this.x, y: G + 0.8, quiet: true } : null; }

  put(m, i, x, y, z, s, a) { this.Q.setFromEuler(this.E.set(a, a * 1.7, a * 0.6)); m.setMatrixAt(i, this.M.compose(new THREE.Vector3(x, y, z), this.Q, new THREE.Vector3(s, s, s))); }
  lay(all) {
    let moved = all; this.bits.forEach((b, i) => { const to = this.k > 0.01 && b.y < this.y - 0.12 ? 1 : 0; if (to === b.g && !all) return; b.g = to > b.g ? min(1, b.g + 0.12) : to; this.put(this.front, i, b.x, b.y, b.z, b.s * max(0.001, b.g), b.a); moved = true; }); if (moved) this.front.instanceMatrix.needsUpdate = true;
    const on = this.k > 0.01; this.top_.visible = this.back.visible = on; if (on) { const h = max(0.05, this.y - 0.3 - CORN.bed); this.back.scale.y = h; this.back.position.y = CORN.bed + h / 2; }
    this.skin.forEach((b, i) => this.put(this.top_, i, b.x, this.y - 0.14 + b.h + b.d, b.z, b.s, b.a + b.d * 2)); this.top_.instanceMatrix.needsUpdate = true;
  }
  wing(dt) {
    this.fly.forEach((f, i) => { f.t += dt; if (f.t < f.life) { f.vy -= 22 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += dt * 7; } this.put(this.air, i, f.x, f.y, f.z, f.t < f.life ? f.s * min(1, (f.life - f.t) * 6) : 0.0001, f.a); }); this.air.instanceMatrix.needsUpdate = true;
  }
  shoot(x, y, vx, vy, life, z = 0) { Object.assign(this.fly[this.n++ % this.fly.length], { t: 0, life, x, y, z, vx, vy, a: rnd(0, 6), s: rnd(0.24, 0.36) }); }

  press(w, p) {
    this.by = 0; this.v = -7; this.shake = 1; if (p && this.jumps < CORN.jumps) { p.vy = 10; p.grounded = false; p.cutJump = false; p.justBounced = true; p.falls = 0; p.kid?.actor?.flung?.(); }
    if (this.jumps >= CORN.jumps) { w.audio.boing(); if (!w.reduced) for (let i = 0; i < 5; i++) this.shoot(this.x + rnd(-1, 1), G + 5.4, rnd(-3, 3), rnd(5, 9), 1.1, Z); return; }
    this.jumps++; this.pop = 0.95; w.audio.clank();
  }

  update(dt, w) {
    this.wing(dt); if (w.x < this.x - 40 || w.x > this.x1 + 40) return; this.t += dt; const h = min(dt, 0.03), still = w.reduced, foot = w.mode === 'foot', H0 = G + 0.68;
    if (foot) for (const p of them(w)) {
      const was = p.cornY ?? 99; p.cornY = p.y; if (p.cart || p.vy > 0) continue;
      if (this.jumps < CORN.jumps && !p.grounded && abs(p.x - this.x) < 1.6 && p.y > H0 && p.y < H0 + 2.8) { p.x += (this.x - p.x) * min(1, dt * 7); p.vx *= Math.exp(-dt * 5); }
      if (abs(p.x - this.x) < 0.98 && was >= H0 - 0.05 && was < H0 + 1.4 && p.y <= H0 + 0.04 && was > p.y + 0.001) { p.y = H0; this.press(w, p); }
    }
    this.cool = (this.cool || 0) - dt; for (const b of w.movers || []) if (!b.kid && !b.heavy && b.y !== undefined && this.cool < 0 && this.jumps < CORN.jumps && abs(b.x - this.x) < 0.9 && b.y > G && b.y < H0 + 0.7) { this.press(w); this.cool = 0.9; b.knock?.(); break; }
    // somebody is down there already: it goes on by itself
    const inside = (p) => p.x > this.x0 - 0.3 && p.x < this.x1 + 0.3 && p.y < G - 0.35, low = them(w).some(inside); this.idle = low && this.k >= this.jumps / CORN.jumps - 0.02 && this.jumps < CORN.jumps ? this.idle + dt : 0; if (this.idle > 0.55) { this.idle = 0; this.press(w); }
    // popping: out of the machine, over, and in
    if (this.pop > 0) {
      this.pop -= dt; this.shake = max(this.shake, 0.8);
      if ((this.beat = (this.beat || 0) - dt) < 0) { this.beat = still ? 0.12 : 0.045; const [mx, my] = this.mouth, to = rnd(this.x0 + 1, this.x1 - 1), T = rnd(0.7, 1), y1 = this.y; this.shoot(mx, my, (to - mx) / T, (y1 - my + 11 * T * T) / T, T, rnd(-0.6, 0.5)); if (!still) this.shoot(this.x + rnd(-1.3, 1.3), G + 3, rnd(-1.5, 1.5), rnd(3, 6), 0.4, Z); if (this.kind) this.kind.pop(w.audio); else w.audio._blip(rnd(420, 980), 0.05, 'triangle', 0.13, 1.7); }
    }
    const to = this.jumps / CORN.jumps; if (this.pop < 0.45 && this.k < to) { this.k = min(to, this.k + dt * 0.55); if (this.k >= 1 && !this.full) { this.full = true; w.audio.found(); w.gift?.(5); if (!still) for (let i = 0; i < 26; i++) this.shoot(rnd(this.x0 + 0.5, this.x1 - 0.5), G, rnd(-2, 2), rnd(6, 13), 1.3, rnd(-0.6, 0.6)); } }
    this.y = CORN.bed + (G - CORN.bed) * this.k; let stir = this.k !== this.was || this.bits.some((b) => b.g > 0 && b.g < 1); this.was = this.k;
    // …and whoever is in there comes up on top of it
    if (this.k > 0.02) for (const p of them(w)) if (p.x > this.x0 && p.x < this.x1 && p.y < this.y && p.y < G - 0.01 && !p.cart) Object.assign(p, { y: this.y + 0.01, vy: max(p.vy, 0), grounded: true, carrier: p.vy > 0 ? p.carrier : this, falls: 0 });
    // it throws whoever jumps on it, and it gives a little under everybody
    if (foot) for (const p of them(w)) {
      const on = p.carrier === this; if (!on) { p.cornAir = !p.grounded; p.cornT = 0; if (p.grounded) p.cornN = 0; continue; }
      if (inside(p) || !this.full) { p.falls = 0; p.cornAir = false; stir = true; }
      else if (p.cornAir) { const n = p.cornN || 0; p.cornAir = false; this.thrown++; for (const b of this.skin) if (abs(b.x - p.x) < 1.8) b.v -= 5 * (1 - abs(b.x - p.x) / 1.8); if (n < CORN.up.length) { p.cornN = n + 1; Object.assign(p, { vy: CORN.up[n], grounded: false, carrier: null, cutJump: false, justBounced: true, falls: 0 }); p.kid?.actor?.flung?.(); w.audio.boing(); w.audio._noise(0.12, 0.08, 1800, 1); if (!still) for (let i = 0; i < 9 - n * 4; i++) this.shoot(p.x + rnd(-0.6, 0.6), G + 0.1, rnd(-3.5, 3.5), rnd(4, 9), 0.9, rnd(-0.5, 0.7)); } }
      else if ((p.cornT = (p.cornT || 0) + dt) > 0.1) p.cornN = 0;
      if (abs(p.vx) > 1 && !still) { for (const b of this.skin) if (abs(b.x - p.x) < 0.7) b.v += rnd(-1.4, 0.4); if ((this.step = (this.step || 0) - dt) < 0) { this.step = 0.17; this.shoot(p.x, G + 0.05, -p.vx * 0.2 + rnd(-1, 1), rnd(2, 4), 0.5, 0.5); w.audio._noise(0.04, 0.05, 2600, 2); } }
    }
    for (const b of this.skin) { if (abs(b.d) + abs(b.v) < 0.002) continue; stir = true; b.v += (-b.d * 190 - b.v * 11) * h; b.d = clamp(b.d + b.v * h, -0.35, 0.3); }
    if (stir) this.lay(false);
    // the machine shakes while it works, and breathes when somebody is near
    this.shake *= Math.exp(-dt * 2.2); const s = still ? 0 : this.shake, T = this.t; this.box.rotation.z = sin(T * 37) * 0.022 * s; this.box.position.y = G + 2.25 + abs(sin(T * 29)) * 0.07 * s; this.roof.position.y = 2.1 + abs(sin(T * 23)) * 0.2 * s; if (s > 0.05 || this.hot) this.heap.forEach((q, i) => { q.position.y = q.userData.y + abs(sin(T * (13 + i % 5) + i)) * 0.5 * s; }); this.hot = s > 0.05; this.pot.rotation.z = sin(T * 21) * 0.3 * s + (still ? 0 : sin(T * 1.8) * 0.04);
    if (this.kind) this.kind.dial.rotation.z = T * 5 * (s > 0.05 ? 1 : 0); this.v += (-this.by * 260 - this.v * 15) * h; this.by = clamp(this.by + this.v * h, -0.3, 0.08); this.cap.position.y = 0.42 + this.by;
    const a = this.arrow; a.visible = foot && this.jumps < CORN.jumps && abs(w.x - this.x) < 12; a.position.set(this.x, G + 2.4 + (still ? 0 : abs(sin(T * 3.4)) * 0.3), 0.4); void cos;
  }

  debug() { return { type: 'Popcorn', jumps: this.jumps, y: +this.y.toFixed(2), full: this.full, thrown: this.thrown, k: +this.k.toFixed(2) }; }
}
export const POPS = { Popcorn };
