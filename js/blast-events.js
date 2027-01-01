// EERI: the old block comes down. The data is js/blast-parts.js. All of it falls behind him, and none of it hurts.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=142';
import { arrowCard } from './gizmos.js?v=142';
import { GROUND } from './parts.js?v=142';
import { RAZE } from './blast-kinds.js?v=142';
import { BLAST, rubble } from './blast-parts.js?v=142';

const { sin, cos, PI, max, min, abs, random } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + random() * (b - a), G = GROUND, soft = (u) => u * u * (3 - 2 * u);
const them = (w) => [w.player, w.other].filter(Boolean), quiet = (o) => { o.userData.noShadow = true; return o; };
const WALL = ['#e9a77c', '#f0c98d', '#9fc3c9', '#f0c98d', '#e9a77c'], BITS = ['#e9a77c', '#f0c98d', '#9fc3c9', '#fff3da', '#c98a4b'], Z0 = -2.3, Z1 = -1.3;

export class Blast {
  constructor(scene, level, def) {
    const { x, x0 } = def, B = BLAST, K = this.kind = def.how ? RAZE[def.how]() : null; Object.assign(this, { def, x, t: 0, jumps: 0, by: 0, v: 0, state: 'up', ct: 0, cool: 0, shook: 0 });
    const box = (o, w, h, d, px, py, pz, m, r = 0) => { const q = craftBox(w, h, d, m); q.position.set(px, py, pz); q.rotation.z = r; q.castShadow = q.receiveShadow = true; o.add(q); return q; };
    const cream = craftMat('#fff3da'), red = craftMat('#e2503f'), ink = craftMat('#4a4f66'), wood = craftMat('#c98a4b', 'balsa'), glass = craftMat('#5f7f99'), lit = craftMat('#ffd98a'), kraft = craftMat('#c9a26a'), edge = craftMat('#d9d2c4');
    // the block: five floors, each a box of its own, and a roof with a tank and a dish on it
    this.floors = rubble(x0).map(([a, b, top], k) => {
      const g = new THREE.Group(), W = B.wide, h = B.tall, m = craftMat(WALL[k]); scene.add(g); let caps; if (K) caps = K.floor(g, k, h); else {
      box(g, W, h - 0.2, 2, 0, (h - 0.2) / 2, 0, m); quiet(box(g, W + 0.4, 0.2, 2.3, 0, h - 0.1, 0, edge));
      for (let q = 0; q < 4; q++) {
        const px = -3.05 + q * 2.03, n = (q * 5 + k * 3) % 7; if (k === 0 && q === 1) { quiet(box(g, 1.15, 1.6, 0.1, px, 0.8, 1.02, ink)); quiet(box(g, 1.3, 0.16, 0.5, px, 1.68, 1.1, red)); quiet(box(g, 1.5, 0.16, 0.08, px, 0.85, 1.1, wood, 0.6)); quiet(box(g, 1.5, 0.16, 0.08, px, 0.85, 1.12, wood, -0.6)); continue; }
        quiet(box(g, 1.3, 1.24, 0.08, px, 1.08, 1.01, cream)); quiet(box(g, 1.08, 1.02, 0.1, px, 1.08, 1.03, n === 2 ? lit : glass));
        if (n < 2) { quiet(box(g, 1.6, 0.2, 0.06, px, 1.2, 1.1, wood, 0.35)); quiet(box(g, 1.6, 0.2, 0.06, px, 0.95, 1.12, wood, -0.28)); } else { quiet(box(g, 0.08, 1.02, 0.06, px, 1.08, 1.09, cream)); quiet(box(g, 1.08, 0.08, 0.06, px, 1.08, 1.09, cream)); if (n === 4) quiet(box(g, 0.5, 0.95, 0.05, px - 0.26, 1.1, 1.08, red)); }
      }
      caps = [-3.95, 3.95].map((px) => { const o = new THREE.Group(); o.position.set(px, 1.0, 1.1); for (let q = 0; q < 3; q++) { const s = quiet(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 12), red)); s.position.x = (q - 1) * 0.19; o.add(s); } quiet(box(o, 0.64, 0.14, 0.24, 0, 0, 0, ink)); g.add(o); return o; }); }
      if (k === B.floors - 1) { this.hat = new THREE.Group(); this.hat.position.y = h; g.add(this.hat); }
      if (k === B.floors - 1 && K) K.hat(this.hat); else if (k === B.floors - 1) { const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.1, 24), kraft); tank.position.set(-2.2, 1.05, 0); tank.castShadow = true; const lid = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.5, 24), red); lid.position.set(-2.2, 1.85, 0); this.hat.add(tank, lid); for (const s of [-1, 1]) box(this.hat, 0.1, 0.55, 0.1, -2.2 + s * 0.5, 0.27, 0.3, wood); const dish = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 10, 0, PI * 2, 0, 1), cream); dish.material.side = THREE.DoubleSide; dish.position.set(1.8, 0.75, 0.2); dish.rotation.set(-2.2, 0, 0.5); this.hat.add(dish); box(this.hat, 0.1, 0.7, 0.1, 1.8, 0.3, 0, ink); box(this.hat, 0.07, 1.7, 0.07, 3.2, 0.85, 0, ink); for (const y of [0.9, 1.2, 1.5]) box(this.hat, 0.7, 0.05, 0.05, 3.2, y, 0, ink); }
      const home = { x: x0 + W / 2, y: G + k * h }, rest = { x: (a + b) / 2, y: top - B.step }, d = { vx: 0, vy: 0, on: false, a, b, y: top, top() { return this.y; }, overlaps(px, hw) { return this.on && px + hw > this.a && px - hw < this.b; } }; level.platforms.push(d);
      return { g, k, d, home, rest, caps, y: home.y, vy: 0, down: false, sq: 0, tilt: (k % 2 ? 1 : -1) * 0.012 };
    });
    // the plunger: a box with three lamps, a handle, and a wire that goes to the block
    const p = this.box = new THREE.Group(); p.position.set(x, G, K ? -1.3 : -0.45); scene.add(p); const made = K?.box(p, B.cap);
    if (made) { this.lamps = made.lamps; this.rod = made.rod; } else {
    box(p, 1.7, 0.72, 1.1, 0, 0.36, 0, craftMat('#f6c445')); quiet(box(p, 1.8, 0.12, 1.2, 0, 0.06, 0, ink));
    this.lamps = [-0.5, 0, 0.5].map((q) => { const m = new THREE.MeshLambertMaterial({ color: '#8c8478', emissive: '#ff5a2e', emissiveIntensity: 0 }), o = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), m)); o.position.set(q, 0.4, 0.58); p.add(o); return m; });
    this.rod = new THREE.Group(); p.add(this.rod); box(this.rod, 0.16, 0.6, 0.16, 0, 0.82, 0, ink); box(this.rod, 1.75, 0.22, 0.6, 0, B.cap - 0.11, 0, red);
    }
    const c = [], X = x0 + 0.4 - x; for (let k = 0; k <= 16; k++) { const u = k / 16; c.push(new THREE.Vector3(0.8 + (X - 0.8) * u, 0.07 + sin(u * PI) * 0.03, -0.2 + sin(u * PI * 3) * 0.24 - u * 0.75)); } quiet(p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 40, made?.hose?.[1] ?? 0.045, made?.hose ? 12 : 6), made?.hose ? craftMat(made.hose[0]) : ink)));
    this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); this.arrow.rotation.z = PI; scene.add(this.arrow);
    // what flies, and the dust: round cards that swell and go
    const many = (geo, n, cols, o = 1) => { const m = quiet(new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#4a3f33', emissiveIntensity: 0.3, transparent: o < 1, opacity: o, side: THREE.DoubleSide }), n)), q = new THREE.Color(); for (let k = 0; k < n; k++) m.setColorAt(k, q.set(cols[k % cols.length])); m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
    this.bitM = many(new THREE.BoxGeometry(0.42, 0.28, 0.05), 70, K?.bits || BITS); this.dustM = many(new THREE.CircleGeometry(1, 22), 34, K?.dust || ['#fff3da', '#efdcb8', '#e6cfa6'], 0.88); this.bits = Array.from({ length: 70 }, () => ({ t: 99, life: 1 })); this.dust = Array.from({ length: 34 }, () => ({ t: 99, life: 1 })); this.n = this.m = 0; this.o = new THREE.Object3D(); this.set();
  }

  set() { for (const f of this.floors) { const u = f.sq, e = soft(u), s = f.g; s.position.set(f.home.x + (f.rest.x - f.home.x) * e, f.y, Z0 + (Z1 - Z0) * e + (f.k % 2) * 0.06); s.scale.set(1 + (BLAST.slab / ((this.kind ? this.kind.wide(f.k) : BLAST.wide) + 0.4) - 1) * e, 1 + (BLAST.step / BLAST.tall - 1) * e, 1); s.rotation.z = f.tilt * e + (f.wob || 0); this.kind?.pose(f, e, this); } if (this.hat) this.hat.scale.y = max(0.02, 1 - this.floors.at(-1).sq * 0.98); }
  bit(x, y, vx, vy) { Object.assign(this.bits[this.n++ % 70], { t: 0, life: rnd(1.1, 1.9), x, y, z: rnd(-1.2, 0.7), vx, vy, a: rnd(0, 6), w: rnd(-9, 9) }); }
  puff(x, y, r, vx = 0) { Object.assign(this.dust[this.m++ % 34], { t: 0, life: rnd(1.1, 1.8), x, y, z: rnd(-1.1, -0.5) + (this.m % 5) * 0.02, r, vx, vy: rnd(0.3, 1.2) }); }

  press(w, p) {
    this.by = 0; this.v = -5; if (p) { Object.assign(p, { vy: 9, vx: 0, grounded: false, cutJump: false, justBounced: true, falls: 0 }); p.kid?.actor?.flung?.(); }
    this.jumps++; w.audio.clank(); w.audio._blip(262 * 2 ** ([0, 4, 7][this.jumps - 1] / 12), 0.3, 'triangle', 0.16); this.shook = 0.5; if (this.jumps >= BLAST.jumps) { this.state = 'count'; this.ct = 0; this.said = 0; }
  }

  update(dt, w) {
    if (w.x < this.x - 45 || w.x > this.def.x0 + 55) return; this.t += dt; const h = min(dt, 0.03), still = w.reduced, foot = w.mode === 'foot', H0 = G + BLAST.cap, F = this.floors;
    if (foot) for (const p of them(w)) {
      const was = p.blastY ?? 99; p.blastY = p.y; if (p.cart || p.vy > 0) continue;
      if (this.state === 'up' && !p.grounded && abs(p.x - this.x) < 1.5 && p.y > H0 && p.y < H0 + 2.8) { p.x += (this.x - p.x) * min(1, dt * 7); p.vx *= Math.exp(-dt * 5); }
      if (this.state === 'up' && abs(p.x - this.x) < 1 && was >= H0 - 0.05 && was < H0 + 1.4 && p.y <= H0 + 0.04 && was > p.y + 0.001) { p.y = H0; this.press(w, p); }
    }
    this.v += (-this.by * 240 - this.v * 14) * h; this.by = clamp(this.by + this.v * h, -0.32, 0.08); this.rod.position.y = this.by - (this.state === 'up' ? 0 : 0.18);
    this.lamps.forEach((m, k) => { const on = this.state === 'up' ? k < this.jumps : this.state === 'count' ? k < 3 - this.said : false; m.emissiveIntensity += ((on ? 1.1 : 0) - m.emissiveIntensity) * min(1, dt * 12); });
    this.shook *= Math.exp(-dt * 3); this.kind?.idle(this, dt, this.state === 'up' && !still, w);
    if (this.state === 'count') {                                                          // three, two, one
      this.ct += dt; if (this.said < 3 && this.ct > 0.45 + this.said * 0.55) { this.said++; w.audio.beep(); this.shook = 0.35; } if (this.ct > 2.15) { this.state = 'pop'; this.ct = 0; this.k = 0; }
    } else if (this.state === 'pop') {                                                     // a puff on every floor, from the bottom up
      this.ct += dt; while (this.k < F.length && this.ct > this.k * 0.16) { const f = F[this.k++]; for (const c of f.caps) c.visible = false; this.kind?.pop(this, f, w); if (!this.kind?.soft) for (const s of [-1, 1]) { this.puff(f.home.x + s * 4, f.y + 1, 0.9, s * 1.5); for (let q = 0; q < (still ? 1 : 3); q++) this.bit(f.home.x + s * 4.1, f.y + 1, s * rnd(1, 4), rnd(2, 6)); } if (!this.kind?.soft) { w.audio._noise(0.12, 0.2, 500 + this.k * 90, 1.2); w.shake(0.35); } this.shook = 1; }
      if (this.ct > 1.05) { this.state = 'fall'; this.ct = 0; if (!this.kind?.soft) { w.audio.boom(); w.audio._noise(1.6, 0.22, 180, 0.7); } }
    } else if (this.state === 'fall') {
      this.ct += dt; let all = true;
      for (const f of F) {
        const go = this.ct - f.k * (this.kind?.gap ?? 0.13); if (go < 0) { all = false; continue; }
        if (!f.down) { f.vy -= (this.kind?.grav ?? 24) * h; f.y += f.vy * h; const to = f.rest.y; if (f.y <= to) { f.y = to; f.down = true; f.vy = 0; if (this.kind) this.kind.land(f, w); if (!this.kind?.soft) { w.audio.thunk(); w.shake(0.7); } for (let q = 0; q < (still ? 2 : 5); q++) { const s = q % 2 ? 1 : -1; this.puff(f.rest.x + s * rnd(1.5, 4), to + rnd(0, 0.5), rnd(1, 1.7), s * rnd(1, 3)); } if (!still && !this.kind?.soft) for (let q = 0; q < 8; q++) this.bit(f.rest.x + rnd(-3, 3), to + 1, rnd(-4, 4), rnd(4, 11)); } }
        if (f.down) f.sq = min(1, f.sq + dt * (this.kind?.squash ?? 4.5)); else f.sq = max(f.sq, min(0.35, go * 0.6)); if (f.sq < 1) all = false;
      }
      if (all) { this.state = 'down'; for (const f of F) f.d.on = true; w.audio.found(3); w.gift?.(5); w.paper?.(this.def.x0 + 5, G + 5, 60, 1.2); }
    } else if (this.state === 'down') for (const f of F) { const on = them(w).some((p) => p.carrier === f.d); f.dip = (f.dip || 0) + ((on ? -0.05 : 0) - (f.dip || 0)) * min(1, dt * 12); f.d.y = f.rest.y + BLAST.step + f.dip; f.y = f.rest.y + f.dip; }
    const s = still ? 0 : this.shook; if (this.state !== 'down' || this.last !== 'down' || this.kind) { for (const f of F) f.wob = f.down ? 0 : sin(this.t * 34 + f.k) * 0.006 * s; } this.last = this.state; this.set();
    // the bits, and the dust
    let any = 0; const o = this.o; this.bits.forEach((b, k) => { b.t += dt; if (b.t < b.life) { any = 1; b.vy -= 20 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; if (b.y < G + 0.05) { b.y = G + 0.05; b.vy = abs(b.vy) * 0.35; b.vx *= 0.6; b.w *= 0.5; } o.position.set(b.x, b.y, b.z); o.rotation.set(b.a, b.a * 0.7, b.a * 0.4); o.scale.setScalar(min(1, (b.life - b.t) * 4)); } else o.scale.setScalar(0); o.updateMatrix(); this.bitM.setMatrixAt(k, o.matrix); }); this.bitM.visible = !!any; this.bitM.instanceMatrix.needsUpdate = true;
    any = 0; o.rotation.set(0, 0, 0); this.dust.forEach((b, k) => { b.t += dt; const u = b.t / b.life; if (u < 1) { any = 1; b.x += b.vx * dt * (1 - u); b.y += b.vy * dt; o.position.set(b.x, b.y, b.z); o.scale.setScalar(b.r * (0.4 + 0.6 * min(1, u * 5)) * (u > 0.45 ? 1 - (u - 0.45) / 0.55 : 1)); } else o.scale.setScalar(0); o.updateMatrix(); this.dustM.setMatrixAt(k, o.matrix); }); this.dustM.visible = !!any; this.dustM.instanceMatrix.needsUpdate = true;
    const a = this.arrow; a.visible = foot && this.state === 'up' && abs(w.x - this.x) < 12; a.position.set(this.x, H0 + 1.5 + (still ? 0 : abs(sin(this.t * 3.4)) * 0.3), 0.4); void cos;
  }

  get aim() { return this.state === 'up' ? { x: this.x, y: G + 1, quiet: true } : null; }
  debug() { return { type: 'Blast', jumps: this.jumps, state: this.state, tops: this.floors.map((f) => +f.g.position.y.toFixed(2)) }; }
}
export const BLASTS = { Blast };
