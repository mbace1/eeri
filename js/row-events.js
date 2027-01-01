// EERI: the row of things that answer him, as it looks. The data is js/row-parts.js.
// Hanging pipes on the building site, fountains at the pipe works, birds in the forest,
// jars of fireflies at night, windmills on the farm, and oil drums in the yard.
import * as THREE from 'three';
import { mix, PAL } from './palette.js?v=142';
import { craftMat, craftBox } from './craft.js?v=142';
import { ROW } from './row-parts.js?v=142';

const M = (c, k = 'felt', o) => craftMat(c, k, o), { sin, cos, abs, min, max, PI } = Math;
const RAINBOW = ['#e8483a', '#f58a2c', '#ffc92e', '#7cc04a', '#2fae8f', '#3a9be0', '#6a6fe0', '#c25fc8'];
const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const tube = (r, h, r2 = r, n = 18) => new THREE.CylinderGeometry(r, r2, h, n);
const lit = (c, e = 0.7) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });

// Each: how it is made, and how it stands when it has just been asked. `a` is a spring, 0 at
// rest and about 1 when he runs past; `on` goes up to 1 and comes down slowly.
const KINDS = {
  // THE PIPES. Copper, on a string from a little gallows, the short ones high
  groundworks: {
    voice: ['triangle', 0.9, 0.12, 1],
    make(g, k) {
      const wood = M('#c99355', 'balsa'), long = 1.5 - k * 0.12, top = 2.25, o = new THREE.Group();
      const post = craftBox(0.13, top + 0.12, 0.13, wood); post.position.set(-0.42, top / 2, -0.12); const arm = craftBox(0.95, 0.12, 0.15, wood); arm.position.set(-0.03, top, -0.1); const foot = craftBox(0.5, 0.12, 0.5, wood); foot.position.set(-0.42, 0.06, -0.12); g.add(post, arm, foot);
      o.position.set(0.16, top - 0.06, 0); g.add(o); add(o, tube(0.018, 0.34, 0.018, 6), M('#f4ead6'), 0, -0.16);
      add(o, tube(0.155, long), M(mix('#d9803f', '#f0b060', k / 8), 'card'), 0, -0.3 - long / 2); add(o, tube(0.17, 0.2), M(RAINBOW[k]), 0, -0.55); add(o, tube(0.12, 0.02), M('#5a2f1c'), 0, -0.3 - long); return { o };
    },
    pose(q, a) { q.o.rotation.z = a * 0.55; },
  },
  // THE FOUNTAINS. Low until he comes, and then up over his head
  pipeworks: {
    voice: ['sine', 0.4, 0.13, 1.5],
    make(g, k) {
      const brass = M('#e8b33c', 'card'), blue = new THREE.MeshLambertMaterial({ color: '#58c4ea', transparent: true, opacity: 0.86 }), white = M('#f2fdff');
      add(g, tube(0.3, 0.16, 0.36), M(RAINBOW[k]), 0, 0.08); add(g, tube(0.16, 0.3, 0.2), brass, 0, 0.28); add(g, tube(0.21, 0.08), brass, 0, 0.45);
      const jet = add(g, tube(0.13, 1, 0.1).translate(0, 0.5, 0), blue, 0, 0.46), cap = new THREE.Group(); g.add(cap); add(cap, new THREE.SphereGeometry(0.25, 14, 10), white).scale.y = 0.75;
      for (const s of [-1, 1]) { add(cap, new THREE.SphereGeometry(0.17, 12, 8), blue, s * 0.26, -0.1); add(cap, new THREE.SphereGeometry(0.09, 10, 8), white, s * 0.4, -0.27); } return { jet, cap };
    },
    pose(q, a, on, T, k) { const h = max(0.12, 0.62 + sin(T * 2.4 + k * 0.8) * 0.2 + a * 1.5 + on * 0.35); q.jet.scale.y = h; q.cap.position.y = 0.46 + h; q.cap.scale.setScalar(0.75 + min(0.45, abs(a) * 0.4)); },
  },
  // THE CHOIR. A felt bird on a post each, the big ones first
  grove: {
    voice: ['sine', 0.24, 0.13, 1.35],
    make(g, k) {
      const bark = M('#8a5c38', 'balsa'), up = 1 + (k % 2) * 0.28, c = RAINBOW[k], s = 1.12 - k * 0.055, o = new THREE.Group(), belly = M(mix(c, '#fff6e4', 0.62)), body = M(c), dark = M('#2b2622'), gold = M('#ffb52e');
      add(g, tube(0.1, up, 0.13, 10), bark, 0, up / 2); add(g, tube(0.24, 0.1, 0.24), M('#6a9a45'), 0, up); o.position.y = up + 0.05; o.scale.setScalar(s); g.add(o);
      add(o, new THREE.SphereGeometry(0.34, 18, 14), body, 0, 0.36).scale.set(1, 1.06, 0.8); add(o, new THREE.SphereGeometry(0.25, 16, 12), belly, 0.08, 0.28, 0.14).scale.set(0.9, 1, 0.75);
      for (const e of [-0.02, 0.2]) { add(o, new THREE.SphereGeometry(0.075, 12, 10), M('#ffffff'), e, 0.5, 0.25); add(o, new THREE.SphereGeometry(0.042, 10, 8), dark, e + 0.015, 0.5, 0.31); }
      const jaw = [1, -1].map((d) => { const b = add(o, new THREE.ConeGeometry(0.075, 0.22, 10).rotateZ(-PI / 2).translate(0.1, 0, 0), gold, 0.28, 0.41 + d * 0.012, 0.14); b.scale.y = 0.6; return { b, d }; });
      const wing = [0.24, -0.24].map((z) => { const w = add(o, new THREE.SphereGeometry(0.2, 12, 8).translate(0, -0.14, 0), M(mix(c, PAL.INK, 0.22)), -0.14, 0.5, z); w.scale.set(0.8, 1, 0.3); return w; });
      add(o, craftBox(0.3, 0.12, 0.07, body).geometry, body, -0.4, 0.3).rotation.z = -0.5; for (const x of [-0.07, 0.09]) add(o, tube(0.02, 0.12, 0.02, 6), gold, x, 0, 0.05);
      return { o, jaw, wing, up: up + 0.05 };
    },
    pose(q, a, on, T, k) { q.o.position.y = q.up + max(0, a) * 0.5; const s = sin(T * 2.2 + k) * 0.02; q.o.scale.y = q.o.scale.x * (1 + s + a * 0.12); const open = min(1, on * 1.7); for (const { b, d } of q.jaw) b.rotation.z = d * open * 0.42; q.wing.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * max(0, a) * 1.5; }); },
  },
  // THE JARS. Fireflies, asleep until he comes. They stay awake a good while
  nightshift: {
    voice: ['sine', 1.1, 0.12, 1], slow: 0.09, size: 1.45,
    make(g, k) {
      const c = ['#ffb800', '#ff8a1c', '#6fe03a', '#12d69a', '#1fb4ff', '#7a6bff', '#ff4fc0', '#ffcf2e'][k], stump = M('#5b4a78', 'balsa'), up = 0.42 + (k % 3) * 0.16;
      add(g, tube(0.3, up, 0.36, 14), stump, 0, up / 2); const o = new THREE.Group(); o.position.y = up; g.add(o);
      const glass = new THREE.MeshLambertMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.16, depthWrite: false }), glow = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0, transparent: true, opacity: 0.12, depthWrite: false });
      add(o, tube(0.25, 0.62), glow, 0, 0.36); add(o, tube(0.3, 0.74), glass, 0, 0.38); add(o, tube(0.24, 0.12), M('#e0a83c', 'card'), 0, 0.8); add(o, tube(0.31, 0.04), glass, 0, 0.02);
      const m = lit('#fff3a0', 0.25), flies = [0, 1, 2].map((i) => { const f = add(o, new THREE.SphereGeometry(0.055, 8, 6), m, 0, 0.15); f.userData.i = i; return f; }); return { o, glow, flies, m };
    },
    pose(q, a, on, T, k) { q.o.rotation.z = a * 0.16; q.glow.emissiveIntensity = on * 0.5; q.glow.opacity = 0.2 + on * 0.6; q.m.emissiveIntensity = 0.25 + on; for (const f of q.flies) { const i = f.userData.i, t = T * (1.7 + i * 0.4) + i * 2.1 + k; f.position.set(sin(t) * 0.16 * on + (i - 1) * 0.1 * (1 - on), 0.1 + on * (0.26 + sin(t * 1.3) * 0.18), 0.24 + cos(t) * 0.05); } },
  },
  // THE WINDMILLS. Paper ones, on sticks, and the faster he runs the longer they go
  farm: {
    voice: ['triangle', 0.32, 0.1, 1.3], slow: 0.3,
    make(g, k) {
      const up = 1.45 + (k % 2) * 0.35, wood = M('#fff3d6', 'balsa'), o = new THREE.Group(), s = new THREE.Shape(); add(g, tube(0.045, up, 0.055, 8), wood, 0, up / 2); o.position.set(0, up, 0.1); g.add(o);
      s.moveTo(0, 0); s.lineTo(0.5, 0.5); s.lineTo(0, 0.5); s.closePath(); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.36, 0.5); f.lineTo(0, 0.5); f.closePath();
      const one = new THREE.ShapeGeometry(s), two = new THREE.ShapeGeometry(f), m = [M(RAINBOW[k]), M(RAINBOW[(k + 3) % 8])], pale = M('#fff6e4'); m.concat(pale).forEach((q) => { q.side = THREE.DoubleSide; });
      for (let i = 0; i < 4; i++) { const b = add(o, one, m[i % 2]); b.rotation.z = i * PI / 2; const c = add(o, two, pale, 0, 0, 0.02); c.rotation.z = i * PI / 2; c.scale.setScalar(0.6); } add(o, new THREE.SphereGeometry(0.085, 12, 10), M('#ffc92e'), 0, 0, 0.05); return { o, turn: k };
    },
    pose(q, a, on, T, k, dt) { q.turn -= dt * (0.5 + on * 17); q.o.rotation.z = q.turn; q.o.scale.setScalar(1 + a * 0.12); },
  },
  // THE DRUMS. Oil drums, big to small, each with a lid that jumps
  yard: {
    voice: ['triangle', 0.5, 0.2, 0.55], low: 0.5, size: 1.12,
    make(g, k) {
      const r = 0.56 - k * 0.028, h = 1.2 - k * 0.075, c = RAINBOW[k], o = new THREE.Group(), body = M(c, 'card'), band = M(mix(c, PAL.INK, 0.3), 'card'); g.add(o); add(o, tube(r, h), body, 0, h / 2);
      for (const y of [0.05, h * 0.36, h * 0.68, h - 0.05]) add(o, tube(r + 0.035, 0.07), band, 0, y); const lid = new THREE.Group(); lid.position.y = h + 0.03; g.add(lid); add(lid, tube(r - 0.03, 0.07), M('#fff3d6')); add(lid, tube(r * 0.42, 0.03), M('#ffc92e'), 0, 0.05); return { o, lid, h };
    },
    pose(q, a) { const s = 1 - a * 0.13; q.o.scale.set(1 + a * 0.08, s, 1 + a * 0.08); q.lid.position.y = q.h * s + 0.03 + max(0, a) * 0.42; q.lid.rotation.z = a * 0.22; },
  },
};

export class Row {
  constructor(scene, level, def) {
    const kind = this.kind = KINDS[level.world] || KINDS.groundworks; this.def = def; this.x = def.x; this.t = 0; this.rung = 0; this.won = 0; this.all = new Set(); this.was = new Map(); const g = this.group = new THREE.Group(); g.name = 'row'; scene.add(g);
    this.list = def.at.map(([x, y], k) => { const o = new THREE.Group(); o.position.set(x, y - 0.06, -0.95); o.scale.setScalar(kind.size || 1.28); g.add(o); const q = kind.make(o, k); return Object.assign(q, { x, y, k, a: 0, v: 0, on: 0, rest: 0 }); });
  }

  ring(q, p, w) {
    const [type, long, loud, slide] = this.kind.voice, f = NOTES[q.k] * (this.kind.low || 1); q.v = 9 * (p.vx < 0 ? -1 : 1) * (this.kind === KINDS.groundworks ? 1 : Math.sign(p.vx) || 1); q.on = 1; q.rest = 0.35; this.rung++; w.audio._blip(f, long, type, loud, slide); if (this.kind === KINDS.groundworks) w.audio._blip(f * 2.76, long * 0.5, 'sine', loud * 0.3, 1);
    if (this.t - (this.last ?? -9) > 5) this.all.clear(); this.last = this.t; this.all.add(q.k);
    if (this.all.size === this.list.length) { this.all.clear(); this.won++; this.wave = 0; w.audio.friend(); w.magic.burst(this.x, max(...this.list.map((o) => o.y)) + 2.4, 34, 0.9); w.paper(this.x, max(...this.list.map((o) => o.y)) + 2, 24, 0.8); }
  }

  update(dt, w) {
    const X = w.riding && w.exc ? w.exc.x : w.x; if (abs(X - this.x) > 30 && !(w.other && abs(w.other.x - this.x) < 30)) return;
    this.t += dt; const still = w.reduced;
    // two of them can play it, one from each end
    for (const p of [w.player, w.other]) {
      if (!p || (p === w.player && w.riding)) continue; const was = this.was.get(p) ?? p.x; this.was.set(p, p.x); if (abs(p.x - was) > 2) continue;
      for (const q of this.list) if (q.rest <= 0 && (was - q.x) * (p.x - q.x) <= 0 && was !== p.x && p.y > q.y - 1 && p.y < q.y + ROW.high) this.ring(q, p, w);
    }
    if (this.wave != null) { const from = this.wave; this.wave += dt * 14; for (const q of this.list) if (q.k >= from && q.k < this.wave) { q.v = 8; q.on = 1; } if (this.wave > this.list.length) this.wave = null; }
    for (const q of this.list) {
      q.rest -= dt; q.on = max(0, q.on - dt * (this.kind.slow || 1.4)); for (let k = 0, h = min(dt, 0.05) / 3; k < 3; k++) { q.v += (-95 * q.a - 5.5 * q.v) * h; q.a += q.v * h; }
      this.kind.pose(q, still ? 0 : q.a, q.on, still ? 0 : this.t, q.k, still ? 0 : dt);
    }
  }
  debug() { return { type: 'Row', x: this.x, rung: this.rung, won: this.won, on: this.list.filter((q) => q.on > 0.05).length, of: this.list.length }; }
}
export const ROWS = { Row };
