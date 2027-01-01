// EERI: what lives on the farm (World 5). The data is js/farm-parts.js.
import { Roof, Wish } from './homes.js?v=140';
import * as THREE from 'three';
import { ROUND } from './harvest-kinds.js?v=140';
import { mix, PAL } from './palette.js?v=140';
import { craftMat, craftBox } from './craft.js?v=140';
import { Puppet, piece, pieceGeo } from './farm-cast.js?v=140';
import { GROUND } from './parts.js?v=140';
import { FLOCK, BACKS } from './farm-kinds.js?v=140';

const M = (c, k = 'felt') => craftMat(c, k), rnd = (a, b) => a + Math.random() * (b - a);
const box = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };

/** Bits of wool, feather or straw that go up and float down. */
export class Fluff {
  constructor(scene, make, n, floor = GROUND) { this.floor = floor; this.list = Array.from({ length: n }, () => { const m = make(); m.visible = false; scene.add(m); return { m, t: 9 }; }); this.k = 0; }
  puff(x, y, n, k = 1) { for (; n > 0; n--) { const f = this.list[this.k++ % this.list.length]; f.t = 0; f.vx = rnd(-3, 3) * k; f.vy = rnd(2, 6) * k; f.s = rnd(-7, 7); f.m.position.set(x + rnd(-0.4, 0.4), y, rnd(0.2, 0.9)); f.m.visible = true; } }
  update(dt) {
    for (const f of this.list) {
      if (f.t > 1.6) continue; f.t += dt; f.vy = Math.max(-1.3, f.vy - 11 * dt); f.vx *= Math.exp(-dt * 1.6);
      f.m.position.x += (f.vx + Math.sin(f.t * 7 + f.s) * 0.6) * dt; f.m.position.y += f.vy * dt; f.m.rotation.z += f.s * dt; f.m.scale.setScalar(Math.max(0.01, 1 - f.t / 1.6)); f.m.visible = f.t < 1.55 && f.m.position.y > this.floor - 0.1;
    }
  }
}
export const bit = (geo, colours) => { let k = 0; const ms = colours.map((c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); return () => new THREE.Mesh(geo, ms[k++ % ms.length]); };

// ---- a sheep to bounce on ------------------------------------------------------------
const UP = 17.5;               // as a tarp (js/kid.js)
export class Sheep {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.dir = 1; this.wait = 1; this.bounced = 0; this.was = 99;
    const K = this.kind = def.how ? BACKS[def.how](scene) : null;      // js/farm-kinds.js
    this.p = K ? K.p : new Puppet('sheep'); this.p.g.position.set(this.x, GROUND, -0.3); scene.add(this.p.g); this.top = GROUND + (K?.top ?? 1.72); K?.set?.(this.x);
    this.wool = new Fluff(scene, () => piece('farm_cast', 'wool', 0.3), 14);
  }
  update(dt, w) {
    if (this.who && this.who !== w.player) this.was = w.player.y; this.who = w.player;        // the other child: where THEY were
    const p = w.player, near = w.mode === 'foot' && Math.abs(p.x - this.x) < 1.25, on = near && p.vy <= 0 && this.was >= this.top - 0.06 && p.y <= this.top + 0.04;
    if (on) {
      p.y = this.top; p.vy = UP; p.cutJump = false; p.justBounced = true; p.grounded = false; p.kid?.actor?.flung();
      this.p.squash(9); this.p.talk = 1; this.bounced++; this.wait = 1.4; w.audio.boing(); w.shake(0.25); if (this.kind) this.kind.hit(w, this.x); else { this.wool.puff(this.x, this.top, 5); w.audio.baa(); }
    }
    this.was = p.y; this.wool.update(dt);
    // up and down its bit of grass, with a rest at each end, and it stands still for whoever is about to land on it
    let walk = 0; const over = near && p.y > GROUND + 0.4;
    if ((this.wait -= dt) <= 0 && !over && !w.reduced && !this.kind?.asleep) {
      walk = 1.1; this.x += this.dir * walk * dt;
      if (this.x > this.def.c1 || this.x < this.def.c0) { this.x = Math.max(this.def.c0, Math.min(this.def.c1, this.x)); this.dir *= -1; this.wait = rnd(1.4, 3); }
    }
    this.p.g.position.x = this.x; this.p.g.scale.x += (this.dir - this.p.g.scale.x) * Math.min(1, dt * 10);
    this.p.update(dt, { walk, nod: this.kind?.asleep ? 0.12 : this.wait > 0.6 && !over ? 0.42 : 0, still: w.reduced, asleep: this.kind?.asleep });
    this.kind?.step(dt, w);
  }
  debug() { return { type: 'Sheep', x: this.x, top: this.top, bounced: this.bounced, ...this.kind?.debug() }; }
}

// ---- hens ----------------------------------------------------------------------------
export class Hens {
  constructor(scene, level, def) {
    this.level = level; this.eggs = 0; if (def.how) { this.kind = FLOCK[def.how](scene, level, def); return; }      // js/farm-kinds.js
    this.list = def.xs.map((x, k) => { const p = new Puppet('hen', 0.92 + (k % 3) * 0.08); p.g.position.set(x, GROUND, k % 2 ? 0.55 : -0.45); scene.add(p.g); return { p, x, home: x, y: 0, vy: 0, vx: 0, dir: k % 2 ? -1 : 1, t: 0, calm: 0, peck: Math.random() * 5 }; });
    this.fluff = new Fluff(scene, bit(new THREE.CircleGeometry(0.12, 6).scale(1, 0.45, 1), ['#e8812c', '#b5532e', '#f2a83c']), 18);
    this.egg = piece('farm_cast', 'egg', 0.34); this.egg.visible = false; scene.add(this.egg); this.et = 9;
  }
  update(dt, w) {
    if (this.kind) { this.kind.update(dt, w); return; }
    const ride = w.mode === 'riding' && w.exc, X = ride ? w.exc.x : w.x;
    for (const h of this.list) {
      h.calm -= dt; h.peck += dt;
      if (Math.abs(h.x - X) < (ride ? 5.5 : 2.1) && (ride || w.y < GROUND + 2.6) && h.calm < 0 && h.y === 0) {
        // off she goes, away from him, and as far as there is grass
        const s = h.x >= X ? 1 : -1; h.vx = s * rnd(6.5, 8); h.vy = rnd(5.5, 7); h.dir = s; h.calm = 0.75; h.p.talk = 0.9; h.t = 0.9;
        w.audio.cluck(); this.fluff.puff(h.x, GROUND + 0.7, 5, 0.8);
        if (this.et > 4) { this.et = 0; this.eggs++; this.egg.position.set(h.x, GROUND + 0.3, 0.3); this.egg.vx = -s * 1.6; this.egg.visible = true; }
      }
      const run = h.t > 0; h.t -= dt; if (!run) h.vx *= Math.exp(-dt * 7);
      const nx = h.x + h.vx * dt; if (this.level.solidCell(Math.floor(nx), GROUND - 1) && !this.level.solidCell(Math.floor(nx), GROUND) && Math.abs(nx - h.home) < 11) h.x = nx; else { h.vx *= -0.4; h.dir *= -1; }
      h.vy -= 22 * dt; h.y = Math.max(0, h.y + h.vy * dt); if (h.y === 0) h.vy = run ? rnd(2.5, 4.5) : 0;
      h.p.g.position.x = h.x; h.p.g.position.y = GROUND + h.y; h.p.g.scale.x = h.dir;
      h.p.update(dt, { walk: Math.abs(h.vx) > 0.5 ? 3.4 : 0, nod: !run && !w.reduced && h.peck % 4 > 2.9 ? 0.75 + Math.sin(h.peck * 22) * 0.4 : 0, still: w.reduced });
    }
    this.fluff.update(dt); this.et += dt;
    if (this.et < 3) { const e = this.egg; e.vx *= Math.exp(-dt * 1.2); e.position.x += e.vx * dt; e.rotation.z -= e.vx * dt * 5; e.position.y = GROUND + 0.2 + Math.abs(Math.sin(this.et * 9)) * 0.35 * Math.exp(-this.et * 3); e.scale.setScalar(this.et > 2.6 ? (3 - this.et) / 0.4 : 1); } else this.egg.visible = false;
  }
  debug() { if (this.kind) return { type: 'Hens', at: this.kind.at(), ...this.kind.debug() }; return { type: 'Hens', at: this.list.map((h) => h.x), eggs: this.eggs }; }
}

// ---- three lost piglets, and where they live ---------------------------------------------
export class Piglets {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.home = 0; this.path = []; const g = new THREE.Group(); scene.add(g);
    this.list = this.cast(def, scene); this.house(g, def.sty); g.traverse((o) => { if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true; });
    for (const q of this.list) q.wish = new Wish(scene, this.place); this.roof = new Roof(scene, def.sty, this.peak);
  }
  get place() { return 'pig'; }
  get peak() { return GROUND + 4.6; }
  // (js/yard-events.js has a herd of its own, and a barn)
  get gap() { return 1.25; }
  get step() { return 9; }
  get reach() { return 3.4; }
  voice(w, q, k) { w.audio.oink(k); }
  cast(def, scene) { return def.xs.map((x) => { const p = new Puppet('pig'); p.g.position.set(x, GROUND, 0.42); scene.add(p.g); return { p, x, y: GROUND, state: 'lost', dir: -1, t: 0 }; }); }
  // the sty: a little tin roof on posts, a trough, and a pig over the door
  house(g, X) {
    const wood = M('#fff3d6', 'timber'), red = M('#d9503f', 'ribs'), tin = M('#9fb2c4', 'ribs'), dark = M('#a83a30', 'ribs');
    box(g, 5.6, 2.3, 0.12, red, X, GROUND + 1.15, -1.5); box(g, 1.7, 1.75, 0.06, M('#5a2f28', 'card'), X, GROUND + 0.88, -1.42);
    for (const q of [-2.8, -0.95, 0.95, 2.8]) box(g, 0.26, 2.5, 0.26, wood, X + q, GROUND + 1.25, -1.34);
    box(g, 6.1, 0.24, 0.3, wood, X, GROUND + 2.42, -1.3); const roof = box(g, 6.7, 1.5, 0.12, tin, X, GROUND + 3, -1.05); roof.rotation.x = -0.95; box(g, 6.7, 0.14, 0.2, M('#7d8fa3', 'ribs'), X, GROUND + 2.6, -0.43);
    for (const q of [-1.9, 1.9]) { box(g, 1.5, 0.18, 0.2, wood, X + q, GROUND + 0.55, -1.3); box(g, 1.5, 0.18, 0.2, wood, X + q, GROUND + 1.15, -1.3); }
    box(g, 1.6, 0.42, 0.5, dark, X + 2.05, GROUND + 0.21, -0.75); box(g, 1.4, 0.16, 0.36, M('#e9c06a'), X + 2.05, GROUND + 0.42, -0.72);
    const face = piece('farm_cast', 'pigHead', 1.05); face.position.set(X, GROUND + 2.36, -0.3); g.add(face); this.sign = face;
  }
  update(dt, w) {
    const X = w.mode === 'riding' && w.exc ? w.exc.x : w.x, Y = w.mode === 'riding' && w.exc ? w.exc.y : w.y, P = this.path, last = P[P.length - 1];
    if (!last || Math.hypot(X - last.x, Y - last.y) > 6) { P.length = 0; P.push({ x: X, y: Y }); } else if (Math.hypot(X - last.x, Y - last.y) > 0.12) { P.push({ x: X, y: Y }); if (P.length > 110) P.shift(); }
    let n = 0;
    for (const q of this.list) {
      let walk = 0, ox = q.x; q.t += dt;
      if (q.state === 'lost') {
        q.dir = X > q.x ? 1 : -1; q.y = GROUND + (w.reduced ? 0 : Math.max(0, Math.sin(q.t * 7)) * (Math.abs(X - q.x) < 6 ? 0.28 : 0));
        if (Math.abs(X - q.x) < 1.5 && Math.abs(Y - GROUND) < 2.6) { q.state = 'with'; q.p.talk = 1; q.p.squash(4); this.voice(w, q); w.paper(q.x, GROUND + 1.2, 16, 0.5); }
      } else if (q.state === 'with') {
        const k = P[Math.max(0, P.length - 1 - this.step * ++n)], s = Math.min(1, dt * 9); q.x += (k.x - q.x) * s; q.y += (Math.max(k.y, 1) - q.y) * s;
        if (Math.abs(q.x - this.def.sty) < this.reach) { q.state = 'in'; q.t = 0; q.slot = this.list.filter((o) => o.slot !== undefined).length; }
      } else if (q.state === 'in') {
        const goal = this.def.sty + (q.slot - 1) * this.gap - 0.4, d = goal - q.x; q.x += Math.sign(d) * Math.min(Math.abs(d), 6 * dt); q.y += (GROUND - q.y) * Math.min(1, dt * 12); q.p.g.position.z += (-0.35 - q.p.g.position.z) * Math.min(1, dt * 5);
        if (Math.abs(d) < 0.05) { q.state = 'home'; q.dir = 1; this.home++; q.p.talk = 1.2; q.p.squash(5); this.voice(w, q, this.home); if (this.home === this.list.length) this.party(w); }
      } else if (!w.reduced && Math.sin(q.t * 1.3 + q.slot * 2) > 0.86) { q.y = GROUND + Math.abs(Math.sin(q.t * 9)) * 0.3; if (Math.random() < dt) q.p.talk = 0.6; } else q.y = GROUND;
      const v = (q.x - ox) / Math.max(dt, 1e-3); if (Math.abs(v) > 0.4) { walk = Math.min(4, Math.abs(v)); q.dir = Math.sign(v); }
      q.p.g.position.x = q.x; q.p.g.position.y = q.y; q.p.g.scale.x = q.dir; q.p.update(dt, { walk, still: w.reduced });
      q.wish.update(dt, q.x, q.y + (this.tall?.[q.kind] ?? 1.35), q.state === 'with' || (q.state === 'lost' && Math.abs(X - q.x) < 9 && Math.abs(X - q.x) > 2), w.reduced);
    }
    this.roof.update(dt, X, this.list.some((q) => q.state === 'with'), w.reduced);
    if (this.pt > 0) { this.pt -= dt; this.sign.rotation.z = w.reduced ? 0 : Math.sin(this.pt * 14) * 0.2 * Math.min(1, this.pt); }
  }
  party(w) { this.pt = 3; w.audio.friend(); for (const q of [-2, 0, 2]) w.paper(this.def.sty + q, GROUND + 3.4, 50, 1.1); for (const q of this.list) q.p.talk = 2; w.shake(0.4); }
  debug() { return { type: 'Piglets', home: this.home, xs: this.list.map((q) => +q.x.toFixed(1)), states: this.list.map((q) => q.state) }; }
}

// ---- two bales and a hole ----------------------------------------------------------------
const R = 1.7;
export class Bales {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.done = 0; this.pushed = false; const side = M('#dba63a'), g = new THREE.Group(); scene.add(g);
    this.list = [def.x1, def.x2].map((x, k) => {
      const b = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.7, 40, 1, true), side); c.rotation.x = Math.PI / 2; if (def.how) ROUND[def.how](b, R, k); else { b.add(c);
      for (const z of [0.86, -0.86]) b.add(Object.assign(piece('farm_kit', 'bale', R * 2.08), { }).translateZ(z));
      for (const z of [-0.35, 0.35]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.01, 0.035, 6, 40), M('#c94f3d', 'balsa')); t.position.z = z; b.add(t); } }
      const hold = new THREE.Group(); hold.position.set(x, GROUND + R, -0.1); hold.add(b); scene.add(hold); c.castShadow = true;
      return { b, g: hold, x, y: GROUND + R, v: 0, vy: 0, slot: k ? def.c1 + 1 - 1.75 : def.c0 + 1.75, state: 'on' };
    });
    // a bed of loose straw for them to land on, and the straw that ends up on top
    const bed = (y, h) => { const m = new THREE.Group(); for (let c = def.c0; c <= def.c1; c++) box(m, 1.06, h + (c % 3) * 0.1, 1.5, M(c % 2 ? '#c98f33' : '#dba63a'), c + 0.5, y, 0, ((c * 7) % 3 - 1) * 0.03); g.add(m); return m; };
    bed(0.28, 0.6); this.lid = bed(GROUND - 0.16, 0.3); this.lid.visible = false;
    this.straw = new Fluff(scene, bit(new THREE.PlaneGeometry(0.34, 0.06), ['#f1c75c', '#dba63a', '#c98f33']), 40);
  }
  update(dt, w) {
    const p = w.player, [a, b] = this.list; this.straw.update(dt);
    // he leans on it, and it goes. It is twice as tall as he is: nobody walks through it
    if (a.state === 'on' && w.mode === 'foot' && p.x > a.x - R - 0.35 && p.x < a.x + 0.4) {
      if (!this.pushed && p.vx > 0.4) { this.pushed = true; a.v = 2.4; w.audio._noise?.(0.4, 0.16, 500, 0.7); this.straw.puff(a.x - R, GROUND + 0.6, 8); }
      p.x = a.x - R - 0.35;
    }
    for (const q of this.list) {
      if (q.state === 'on' && q.v > 0) {
        q.v = Math.min(5.4, q.v + 3 * dt); q.x += q.v * dt; q.b.rotation.z -= q.v * dt / R; if (Math.random() < dt * 9) this.straw.puff(q.x - 0.6, GROUND + 0.1, 1, 0.5);
        if (q === a && b.state === 'on' && a.x > b.x - R * 2) { b.v = a.v * 1.15; a.v *= 0.45; a.x = b.x - R * 2; w.audio.thunk(); w.shake(0.4); this.straw.puff(a.x + R, GROUND + R, 12); }
        if (q.x > this.def.c0 - 0.1) { q.state = 'in'; q.vy = 1.5; }
      } else if (q.state === 'in') {
        q.vy -= 26 * dt; q.y += q.vy * dt; q.x += (q.slot - q.x) * Math.min(1, dt * 7); q.b.rotation.z -= dt * 2.4;
        if (q.y <= GROUND - R) {
          q.y = GROUND - R; q.state = 'down'; q.sq = 1; this.done++; w.audio.thunk(); w.shake(1); w.magic.nudge(q.x, 7, 1); this.straw.puff(q.x, GROUND, 18, 1.5);
          const m = (this.def.c0 + this.def.c1) / 2; this.level.fillRow(q === a ? this.def.c0 : m + 1, q === a ? m : this.def.c1, GROUND - 1, 'G');
          if (this.done === 2) { this.lid.visible = true; w.audio.friend(); w.paper(m, GROUND + 1, 50, 1); }
        }
      } else if (q.sq > 0) { q.sq = Math.max(0, q.sq - dt * 1.6); const s = w.reduced ? 0 : Math.sin(q.sq * 14) * q.sq * 0.12; q.g.scale.set(1 + s, 1 - s, 1); }
      q.g.position.x = q.x; q.g.position.y = q.y;
    }
  }
  debug() { return { type: 'Bales', x: this.list.map((q) => q.x), done: this.done }; }
}

export const FARM = { Sheep, Hens, Piglets, Bales };
void mix; void pieceGeo;
