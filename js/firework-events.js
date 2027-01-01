// EERI: fireworks out of cut paper. The data is js/firework-parts.js. Nothing flashes: they open, hang there
// and come down, and the light they give comes and goes slowly.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=135';
import { buildLamp } from './light.js?v=135';
import { arrowCard } from './gizmos.js?v=135';
import { GROUND } from './parts.js?v=135';
import { ROCKETS, SHAPES } from './late-kinds.js?v=135';
import { TUBE, tubes } from './firework-parts.js?v=135';

const { sin, cos, PI, max, min, abs, random } = Math, them = (w) => [w.player, w.other].filter(Boolean);
const COL = [['#ff6f5e', '#ffd84a'], ['#ffd84a', '#fff6dc'], ['#4fd0c0', '#b8fff0'], ['#ff9ac4', '#fff0f6'], ['#7fb2ff', '#ffe27a']], NOTE = [0, 4, 7, 12, 16, 19, 24];
const lit = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true });

// one paper flower: strips of card that shoot out of the middle, hang, and drop
const PETALS = 34, strip = (() => { const s = new THREE.Shape(); s.moveTo(-0.05, 0); s.quadraticCurveTo(-0.2, 0.62, 0, 1); s.quadraticCurveTo(0.2, 0.62, 0.05, 0); s.closePath(); return new THREE.ShapeGeometry(s, 5); })();
/** where strip `k` goes: a ring of long ones, a ring of short ones; or a star */
const aim = (k, star) => { const out = k < 20, a = out ? k / 20 * PI * 2 : (k - 20) / 14 * PI * 2 + 0.12, S = SHAPES[star]; if (S) { const [x, y] = S(a, out); return [x * 1.35, y * 1.35, Math.atan2(x, y), out ? 0.62 : 0.4]; } const r = star ? (out ? 0.55 + 0.45 * abs(cos(a * 2.5)) ** 1.6 : 0.4) : out ? 1 : 0.56; return [sin(a) * r, cos(a) * r, a, out ? 1 : 0.7]; };
class Flower {
  constructor(scene, [a, b], z) {
    this.m = [0, 1].map((k) => { const q = new THREE.InstancedMesh(strip, lit(k ? b : a), k ? 14 : 20); q.frustumCulled = false; q.visible = false; q.position.z = z; q.userData.noShadow = true; scene.add(q); return q; }); this.t = 9; this.o = new THREE.Object3D();
    this.glow = buildLamp(THREE, { x: 0, y: 0, r: 11, colour: a, i: 0.5, z: z - 0.2 }); this.glow.visible = false; scene.add(this.glow);
  }
  open(x, y, r, star) { this.t = 0; this.x = x; this.y = y; this.r = r; this.star = star; for (const q of [...this.m, this.glow]) { q.visible = true; q.position.x = x; q.position.y = y; } }
  update(dt, still) {
    if (this.t > 2.6) return; this.t += dt; const t = this.t, on = t <= 2.6, e = 1 - (1 - min(1, t / 0.55)) ** 3, drop = max(0, t - 0.9), fade = max(0, min(1, (2.6 - t) / 0.8)); for (const q of [...this.m, this.glow]) q.visible = on; if (!on) return;
    for (let k = 0; k < PETALS; k++) { const [x, y, a, s] = aim(k, this.star), o = this.o, w = still ? 0 : sin(t * 5 + k * 1.9) * 0.16 * min(1, drop), L = this.r * s * (0.32 + 0.1 * (k % 3)) * (0.35 + 0.65 * e) * (0.45 + 0.55 * fade); o.position.set(x * this.r * e * 0.72 + w * 0.6, y * this.r * e * 0.72 - drop * drop * 0.55, k % 2 * 0.03); o.rotation.z = -a + w; o.scale.set(this.r * 0.42 * (0.4 + 0.6 * fade), max(0.02, L), 1); o.updateMatrix(); this.m[k < 20 ? 0 : 1].setMatrixAt(k < 20 ? k : k - 20, o.matrix); }
    for (const q of this.m) { q.instanceMatrix.needsUpdate = true; q.material.opacity = fade; } this.glow.material.opacity = 0.34 * min(1, t / 0.35) * fade;
  }
}

export class Fireworks {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, t: 0, shots: 0, best: 0, finale: -1, finales: 0, was: new Map(), k: 0 }); const g = this.group = new THREE.Group(); scene.add(g); this.cy = GROUND + TUBE.h;
    const wood = craftMat('#d9a866', 'balsa'), pale = craftMat('#fff3da'), ink = craftMat('#3a3f66'), r = TUBE.hw - 0.1;
    this.list = tubes(def).map((x, k) => {
      const [a, b] = COL[k % 5], o = new THREE.Group(); o.position.set(x, GROUND, -0.35); g.add(o); if (def.how) return { x, o, ...ROCKETS[def.how].build(scene, o, k, TUBE.h, TUBE.hw - 0.06, a, b, new THREE.Mesh(strip, lit('#fff1d2'))), ft: 9, sq: 0, v: 0, on: false, k: 0 }; const box = craftBox(1.7, 0.26, 1.1, wood); box.position.y = 0.13; o.add(box);
      const tube = new THREE.Group(); o.add(tube); const cyl = (R, h, y, m) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(R, R, h, 26), m); q.position.y = y; q.castShadow = true; tube.add(q); return q; };
      const m = craftMat(a), n = 5, hh = (TUBE.h - 0.36) / n; for (let q = 0; q < n; q++) cyl(r + (q % 2) * 0.012, hh, 0.26 + (q + 0.5) * hh, q % 2 ? pale : m); cyl(r + 0.1, 0.1, TUBE.h - 0.05, ink);
      const st = new THREE.Shape(); for (let q = 0; q < 10; q++) { const R = q % 2 ? 0.17 : 0.38, u = q * PI / 5; st[q ? 'lineTo' : 'moveTo'](sin(u) * R, cos(u) * R); } st.closePath(); const s = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.05, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: '#ffd84a', emissive: '#ffb52e', emissiveIntensity: 0.25 })); s.position.set(0, 0.86, r + 0.02); tube.add(s);
      const fuse = craftBox(0.05, 0.42, 0.05, craftMat('#efe0c0')); fuse.position.set(r + 0.14, 0.34, 0.2); fuse.rotation.z = -0.8; o.add(fuse);
      // the rocket that comes out of it
      const f = new THREE.Group(); f.visible = false; scene.add(f); const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 14), craftMat(b)); c.position.y = 0.42; const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 14), m); f.add(bd, c); const tail = new THREE.Mesh(strip, lit('#ffcf5a')); tail.rotation.z = PI; tail.position.y = -0.2; tail.scale.set(1.8, 1.5, 1); f.add(tail);
      return { x, o, tube, s, f, tail, ft: 9, sq: 0, v: 0, on: false, k: 0 };
    });
    this.sky = Array.from({ length: 8 }, (_, k) => new Flower(scene, COL[k % 5], -5.6 - (k % 3) * 0.5));
    this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); this.arrow.rotation.z = PI; scene.add(this.arrow);
  }

  bang(w, x, y, r, c, star) { const f = this.sky.filter((q, k) => k % 5 === c % 5).sort((a, b) => b.t - a.t)[0]; f.open(x, y, r, star); this.bangs = (this.bangs || 0) + 1; w.audio.boom(); w.audio._noise(0.5, 0.05, 2600, 0.7); w.audio._blip(523 * 2 ** (NOTE[c % 7] / 12), 0.7, 'triangle', 0.1, 0.995); w.magic.burst(x, y, w.reduced ? 4 : 10, 1); }

  shoot(p, q, w) {
    const i = this.list.indexOf(q); Object.assign(p, { y: this.cy, vy: TUBE.up, cutJump: false, justBounced: true, grounded: false }); p.kid?.actor?.flung(); p.tube = i; this.shots++; q.v = -6; q.ft = 0; q.fx = q.x;
    if (!q.on) { q.on = true; const n = this.list.filter((o) => o.on).length; this.best = max(this.best, n); if (n === this.list.length) { this.finale = 0; this.fk = 0; this.finales++; } }
    w.audio.boing(); w.audio._noise(0.45, 0.07, 1400, 0.8); w.paper?.(q.x, this.cy, 12, 0.7); w.shake(0.25);
  }

  update(dt, w) {
    if (abs(w.x - (this.x + (this.def.n - 1) * this.def.gap / 2)) > 60) { if (this.list.some((q) => q.on) && this.finale < 0) this.list.forEach((q) => { q.on = false; }); return; }
    this.t += dt; const h = min(dt, 0.03), still = w.reduced;
    if (w.mode === 'foot') for (const p of them(w)) {
      const was = this.was.get(p) ?? 99; this.was.set(p, p.y); if (p.grounded || p.cart || p.climbing) { p.tube = null; }
      // on the way down the next tube helps a little: he has to want to get there, not to measure it
      if (p.tube != null && p.vy < 4) { const n = this.list[p.tube + (p.vx < -1 ? -1 : 1)]; if (n && abs(n.x - p.x) < 2.2 && p.y > this.cy - 0.1 && abs(p.vx) > 0.6) p.x += (n.x - p.x) * min(1, 7 * h); }
      for (const q of this.list) if (!p.cart && p.vy <= 0 && abs(p.x - q.x) < TUBE.hw + 0.2 && was >= this.cy - 0.06 && was < this.cy + 1.4 && p.y <= this.cy + 0.04) { this.shoot(p, q, w); this.was.set(p, this.cy); break; }
    }
    for (const q of this.list) {
      q.v += (-190 * q.sq - 9 * q.v) * h; q.sq = max(-0.3, min(0.25, q.sq + q.v * h)); q.tube.scale.set(1 - q.sq * 0.5, 1 + q.sq, 1 - q.sq * 0.5); q.k += ((q.on ? 1 : 0) - q.k) * min(1, 6 * h); q.s.material.emissiveIntensity = 0.25 + q.k * 0.75; q.s.rotation.z = still ? 0 : sin(this.t * 1.6 + q.x) * 0.12;
      if (q.ft < 5) { q.ft += dt; const u = q.ft / 0.62, y = this.cy + 0.4 + (1 - (1 - min(1, u)) ** 2) * 6.6; q.f.visible = u < 1; q.f.position.set(q.x + 0.9 * u, y, -0.9 - 4 * min(1, u)); q.f.rotation.z = -0.1; q.tail.scale.y = 1.3 + (still ? 0 : random() * 0.7); if (u >= 1) { q.ft = 9; { const i = this.list.indexOf(q); this.bang(w, q.x + 0.9, y, 2.9, i, ROCKETS[this.def.how]?.shape(i)); } } }
    }
    // all of them: the whole sky, one after another
    if (this.finale >= 0) {
      this.finale += dt; const at = [1.0, 1.5, 2.0, 2.5, 3.0, 3.6]; if (this.fk < at.length && this.finale > at[this.fk]) { const k = this.fk++, big = k === 5; this.bang(w, w.x + (big ? 0 : [-6, 5, -2.5, 7.5, 1.5][k]), GROUND + (big ? 8 : [7.5, 8.6, 9.4, 7, 6.8][k]), big ? 4.6 : 2.6, big ? 1 : k + 2, big); if (big) { w.audio.found(3); w.paper?.(w.x, GROUND + 8, 80, 1.2); } }
      if (this.finale > 5.5) { this.finale = -1; this.list.forEach((q) => { q.on = false; }); }
    }
    for (const f of this.sky) f.update(dt, still);
    const a = this.list[0], r = this.arrow; r.visible = !this.shots && w.mode === 'foot' && abs(w.x - a.x) < 12; r.position.set(a.x, this.cy + 1.3 + (still ? 0 : abs(sin(this.t * 3.4)) * 0.3), 0.4);
  }

  debug() { return { type: 'Fireworks', x: this.x, shots: this.shots, best: this.best, bangs: this.bangs || 0, finales: this.finales, on: this.list.map((q) => q.on) }; }
}
export const WORKS = { Fireworks };
