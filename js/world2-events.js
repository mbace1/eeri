// EERI: World 2, the water that arrives. See js/events.js for the manner.
//
//   Fill   a dry trench with a raft asleep on its floor. He drops in, the pipe
//          in the wall bursts, and the water carries the raft and him out.
//   Spout  a lid on a pipe that will not hold. Tread on it and up it goes.
//   Wave   the big pipe goes behind him, and the sea comes along the floor
//          with a raft on it. Everything in the way comes too.
//
// Nothing here hurts, and nothing here has a bottom he can stay at: water lifts.
import * as THREE from 'three';
import { PAL } from './palette.js?v=141';
import { craftMat, craftBox } from './craft.js?v=141';
import { RIDES } from './bath-kinds.js?v=141';

const M = (c, k = 'balsa') => craftMat(c, k);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const rnd = (a, b) => a + Math.random() * (b - a);
const near = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

// the same blue card as the pump's trench (Flood, js/pieces.js): blue is deep
export const FOAM = '#d8f4fa', BLUE = ['#45b4dc', '#2f8fc4', '#2272a8'];
export const wet = (c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.22, side: THREE.DoubleSide });
// …and the same thing made of wood chips, out of the sawmill's chipper
const WOOD = ['#ffe9bd', '#f2b96a', '#d98a4a'];
export const cut = (g, shape, c, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 6), wet(c)); m.position.z = z; g.add(m); return m; };
// a sheet of card, waves cut along the top, `top(k)` high from left (0) to right (1)
export const sheet = (x0, x1, foot, step, high, top) => {
  const s = new THREE.Shape(), n = Math.max(1, Math.round((x1 - x0) / step)), k = (x1 - x0) / n;
  s.moveTo(x0, foot); s.lineTo(x0, top(0));
  for (let q = 0; q < n; q++) s.quadraticCurveTo(x0 + (q + 0.5) * k, top((q + 0.5) / n) + high * 2, x0 + (q + 1) * k, top((q + 1) / n));
  s.lineTo(x1, foot); s.closePath();
  return s;
};

const rush = (w, k = 1) => w.audio._noise(0.5, 0.13 * k, 620, 0.5);

// ---- drops: round bits of card, thrown up and gone ----------------------------
export class Drops {
  constructor(scene, floor, n, wood = false) {
    this.floor = floor;
    const geo = wood ? new THREE.PlaneGeometry(0.3, 0.17) : new THREE.CircleGeometry(0.13, 10), mats = (wood ? WOOD : [FOAM, BLUE[0], BLUE[1]]).map(wet);
    this.list = Array.from({ length: n }, (_, k) => { const m = new THREE.Mesh(geo, mats[k % 3]); m.visible = false; scene.add(m); return { m, vx: 0, vy: 0, t: 9 }; });
    this.k = 0;
  }

  throw(x, y, n, vx, vy) {
    for (; n > 0; n--) {
      const d = this.list[this.k++ % this.list.length];
      d.t = 0; d.vx = vx + rnd(-2.4, 2.4); d.vy = vy * rnd(0.5, 1.1);
      d.m.position.set(x + rnd(-0.4, 0.4), y, rnd(0.85, 1.1)); d.m.scale.setScalar(rnd(0.6, 1.7)); d.m.visible = true;
    }
  }

  update(dt) {
    for (const d of this.list) {
      if (d.t > 1) continue;
      d.t += dt; d.vy -= 20 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.visible = d.t < 0.8 && (d.vy > 0 || d.m.position.y > this.floor);
    }
  }
}

// ---- the raft -------------------------------------------------------------------
// Boards on two orange barrels. A floor that moves (the hoist's contract), which
// takes him along with it, and which he cannot run off the end of on the way.
const HW = 2, RUN_IN = 0.28;
export class Raft {
  constructor(scene, x, y) {
    this.x = x; this.y = y; this.hw = HW; this.vx = 0; this.t = 0;
    const g = this.group = new THREE.Group(); this.dress(g); this.place(0); scene.add(g);
  }

  dress(g) {
    const wood = [PAL.EARTH[3], PAL.EARTH[2]].map((c) => M(c)), barrel = M(PAL.MACHINE), band = M(PAL.HAZARD);
    for (let k = 0; k < 5; k++) add(g, 0.76, 0.18, 1.5, wood[k % 2], (k - 2) * 0.8, -0.09, 0, (k % 2 ? 1 : -1) * 0.012);
    for (const bx of [-1.35, 1.35]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 1.4, 16), barrel); c.rotation.x = Math.PI / 2; c.position.set(bx, -0.4, 0); g.add(c);
      const e = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1.44, 16), band); e.rotation.x = Math.PI / 2; e.position.copy(c.position); g.add(e);
    }
    add(g, 0.08, 1.25, 0.08, wood[1], -1.8, 0.6, -0.6);
    this.flag = add(g, 0.62, 0.4, 0.05, band, -1.46, 1.02, -0.6);
  }

  top() { return this.y; }
  overlaps(x, hw) { return Math.abs(x - this.x) < this.hw + hw; }

  place(dt) {
    this.t += dt;
    this.group.position.set(this.x, this.y, this.group.position.z);
    this.flag.rotation.y = Math.sin(this.t * 7) * 0.35;
  }

  // after the player's own step: he goes where it goes
  carry(dx, w, held, p = w.player) {
    const on = p.carrier === this;
    if (on || held) p.x = w.level.moveX(p.box(), dx).x;
    if (held) {
      const a = this.x - this.hw + RUN_IN, b = this.x + this.hw - RUN_IN;
      if (p.x > b) { p.x = b; if (p.vx > 0) p.vx = -0.2; } else if (p.x < a) { p.x = a; if (p.vx < 0) p.vx = 0.2; }
    }
    if (on) p.y = this.y;
    if (on || held) { p.kid.group.position.x = p.x; p.kid.group.position.y = p.y; }
    return on;
  }
}

// a fat pipe end, and the red plate that is not going to hold
const mouth = (scene, x, y, z, r, face) => {
  const g = new THREE.Group(), steel = M(PAL.STEEL[2]), dk = M(PAL.STEEL[0]);
  const ring = (rr, d, m, at) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, d, 24), m); c.rotation.z = Math.PI / 2; c.position.x = at; g.add(c); return c; };
  ring(r, 0.9, steel, -0.45); ring(r + 0.14, 0.22, dk, -0.05); ring(r * 0.78, 0.04, M(PAL.INK), 0.07);
  const plate = new THREE.Group(); plate.position.x = 0.16;
  const p = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.12, 24), M(PAL.HAZARD)); p.rotation.z = Math.PI / 2; plate.add(p);
  add(plate, 0.1, r * 1.5, 0.16, M(PAL.CLOUD), 0.08, 0); g.add(plate);
  g.position.set(x, y, z); g.rotation.y = face; scene.add(g);
  return { g, plate, v: null };
};
const blow = (m, dt, floor) => {                // the plate goes, and does not come back
  if (!m.v) m.v = { x: 9, y: 6 };
  m.v.y -= 22 * dt; m.plate.position.x += m.v.x * dt; m.plate.position.y += m.v.y * dt; m.plate.rotation.z -= 11 * dt;
  m.plate.visible = m.g.position.y + m.plate.position.y > floor;
};

// ---- the trench that fills ----------------------------------------------------------
const FULL = 3.86, BED = 1;
export class Fill {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.on = false; this.t = 0; this.s = 0.7; this.rides = 0; this.noise = 0; this.dir = 1; this.turn = 0;
    this.a = def.c0 + HW + 0.05; this.b = def.c1 + 1 - HW - 0.05;
    this.raft = new Raft(scene, this.a, BED + 0.67); level.platforms.push(this.raft);
    this.pipe = mouth(scene, def.c0 + 0.7, 2.75, -0.5, 0.5, 0);
    const g = this.water = new THREE.Group(), x0 = def.c0, x1 = def.c1 + 1; g.visible = false; scene.add(g);
    this.sheets = [[FOAM, 0.62, 0.12, 0.84], [BLUE[0], 0.7, 0, 0.84], [FOAM, 0.78, -0.55, 1], [BLUE[1], 0.82, -0.64, 1], [BLUE[2], 0.86, -1.35, 1.25]]
      .map(([c, z, dy, step]) => { const m = cut(g, sheet(x0, x1, -3, step, 0.13, () => 0), c, z); m.position.y = dy; m.userData.dy = dy; return m; });
    // one clip for all of it: card below the bed is behind the bed's own face
    this.fall = add(scene, 0.55, 1, 0.5, wet(FOAM), def.c0 + 1.1, 2, -0.2); this.fall.visible = false;
    this.drops = new Drops(scene, BED, 26);
  }

  update(dt, w) {
    const d = this.def, p = w.player, r = this.raft, foot = w.mode === 'foot', inside = foot && p.x > d.c0 - 0.1 && p.x < d.c1 + 1.1;
    this.drops.update(dt);
    if (!this.on) {
      const low = (k) => !!k && foot && k.x > d.c0 - 0.1 && k.x < d.c1 + 1.1 && k.y <= 2.4;      // either of them, at the bottom
      if (!low(p) && !low(w.other)) { r.place(dt); return; }
      this.on = true; w.audio.warn(); w.scare();
    }
    this.t += dt; this.drops.floor = this.s;
    if (this.t < 0.3) { this.pipe.g.rotation.z = Math.sin(this.t * 80) * 0.05; r.place(dt); return; }
    if (!this.water.visible) { this.water.visible = this.fall.visible = true; w.audio.splat(); w.audio.clank(); w.shake(1); if (!w.reduced) this.drops.throw(d.c0 + 1.2, 2.8, 14, 5, 5); }
    blow(this.pipe, dt, this.s);
    this.s = near(this.s, FULL, dt * 1.75);
    const rising = this.s < FULL;
    if (rising && (this.noise -= dt) < 0) { this.noise = 0.3; rush(w); if (!w.reduced) this.drops.throw(d.c0 + 1.3, this.s + 0.1, 3, 2, 4); }
    const h = Math.max(0.1, 2.75 - this.s); this.fall.scale.y = h + 0.2; this.fall.position.y = this.s + h / 2; this.fall.visible = rising && this.s < 2.7;
    this.water.position.y = this.s;
    for (const m of this.sheets) {
      // never below the bed: the card is squeezed, not sunk
      const room = Math.max(0.02, this.s + m.userData.dy - BED); m.scale.y = Math.min(1, room / 3); m.position.x = w.reduced ? 0 : Math.sin(this.t * 1.4 + m.userData.dy * 5) * 0.08;
    }
    // where the raft wants to be: under him, or taking him the way he faces, or waiting on his side
    // (a hop on the way does not count as getting off)
    const on = p.carrier === r, sunk = inside && !on && p.y < this.s + 0.1, aboard = on || (!!this.was && inside && !sunk);
    // whoever is in the water is who it goes to, and there may be two of them (js/mate.js)
    const q = w.other, wading = (k) => !!k && foot && k.x > d.c0 - 0.1 && k.x < d.c1 + 1.1 && k.carrier !== r && k.y < this.s + 0.1, wet = wading(p) ? p : wading(q) ? q : null;
    // a look back is not a change of mind: it turns round once he has meant it a while
    this.turn = aboard && !rising && p.kid.face !== this.dir ? this.turn + dt : 0;
    if (this.turn > 0.18 || (aboard && !this.was && !rising)) { this.dir = p.kid.face; this.turn = 0; }
    if (!this.was && rising) this.dir = 1;
    const shore = this.dir < 0 ? this.a : this.b, to = wet ? wet.x : aboard ? shore : p.x < d.c0 ? this.a : this.b, top = wet ? 11 : aboard ? 4.4 : 4;
    const want = Math.max(-top, Math.min(top, (Math.max(this.a, Math.min(this.b, to)) - r.x) * 7));
    r.vx += (want - r.vx) * Math.min(1, dt * 6);
    const wasX = r.x; r.x = Math.max(this.a, Math.min(this.b, r.x + r.vx * dt));
    const home = Math.abs(r.x - shore) < 0.25 && !rising;
    r.y = Math.max(BED + 0.67, this.s + 0.14) + (home || w.reduced ? 0 : Math.sin(this.t * 4) * 0.04);
    if (foot) { if (aboard && !this.was) this.rides++; r.carry(r.x - wasX, w, aboard && !home); }
    // water lifts: he bobs up like a cork, and the raft is there when he does
    for (const k of [p, q]) if (wading(k)) {
      if (this.s > BED + 0.5) k.vx = Math.max(-3.2, Math.min(3.2, k.vx));       // wading, up to his neck
      if (k.y < this.s - 0.3) { k.vy = Math.min(6.4, k.vy + 75 * dt); if (!w.reduced && Math.random() < dt * 8) this.drops.throw(k.x, this.s, 2, 0, 4); }
    }
    r.group.rotation.z = w.reduced || home ? 0 : Math.sin(this.t * 3.1) * 0.02;
    r.place(dt); this.was = aboard;
  }

  get hush() { return this.on && this.was; }
  debug() { return { type: 'fill', on: this.on, level: +this.s.toFixed(2), raft: +this.raft.x.toFixed(1), top: +this.raft.y.toFixed(2), rides: this.rides, aboard: !!this.was }; }
}

// ---- the lid that will not hold -----------------------------------------------------
export class Spout {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.hw = 1.05; this.y = def.cy + 0.16; this.v = 0; this.state = 'rest'; this.t = 0; this.pops = 0; this.noise = 0;
    level.platforms.push(this);
    const steel = M(PAL.STEEL[1]);
    for (const s of [-1, 1]) add(scene, 0.2, 0.34, 1.5, steel, def.x + s * 1.2, def.cy + 0.1, -0.1);
    const g = this.group = new THREE.Group(), lid = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.16, 28), M(PAL.HAZARD)); lid.position.y = -0.08; lid.scale.z = 0.8; g.add(lid);
    add(g, 1.5, 0.05, 0.22, M(PAL.CLOUD), 0, 0.01, 0); add(g, 0.22, 0.05, 1.1, M(PAL.CLOUD), 0, 0.01, 0);
    g.position.set(this.x, this.y, 0);        // it lies there on his building table too, where nothing is running
    scene.add(g);
    // the water: a tall card with waves down both sides, sliding up as it goes
    const c = this.col = new THREE.Group(); c.visible = false; c.position.set(def.x, def.cy, 0); scene.add(c);
    const H = def.to - def.cy + 1, side = (half) => {
      const s = new THREE.Shape(), n = Math.round(H / 0.8); s.moveTo(-half, 0);
      for (let q = 0; q < n; q++) s.quadraticCurveTo(-half - 0.2 * (q % 2 ? 1 : -1), (q + 0.5) * H / n, -half, (q + 1) * H / n);
      s.lineTo(half, H);
      for (let q = n - 1; q >= 0; q--) s.quadraticCurveTo(half - 0.2 * (q % 2 ? 1 : -1), (q + 0.5) * H / n, half, q * H / n);
      s.closePath(); return s;
    };
    const [c0, c1, c2] = def.wood ? WOOD : [FOAM, BLUE[0], BLUE[1]];
    this.cards = [cut(c, side(0.78), c0, -0.12), cut(c, side(0.6), c1, -0.06), cut(c, side(0.3), c2, 0)]; this.H = H;
    this.crown = new THREE.Group(); scene.add(this.crown); this.crown.visible = false;
    for (const s of [-1, 1]) for (const [k, col] of [[1.25, c0], [0.95, c1]]) {
      const a = new THREE.Shape(); a.moveTo(0, -0.5); a.quadraticCurveTo(s * 0.5 * k, 0.55 * k, s * 1.05 * k, 0.2); a.quadraticCurveTo(s * 1.5 * k, -0.1, s * 1.3 * k, -0.75 * k); a.quadraticCurveTo(s * 0.95 * k, -0.1, s * 0.5, -0.6); a.closePath();
      cut(this.crown, a, col, k > 1 ? 0.5 : 0.56);
    }
    this.drops = new Drops(scene, def.cy, 22, def.wood);
  }

  top() { return this.y; }
  overlaps(x, hw) { return Math.abs(x - this.x) < this.hw + hw - 0.1; }

  update(dt, w) {
    const p = w.player, d = this.def, low = d.cy + 0.16, foot = w.mode === 'foot';
    this.t += dt; this.drops.update(dt);
    const wasY = this.y; let shake = 0;
    if (this.state === 'rest') {
      const close = foot && Math.abs(p.x - this.x) < 5 && Math.abs(p.y - d.cy) < 2.5;
      if (close && !w.reduced) { shake = 0.05; if (Math.random() < dt * 9) this.drops.throw(this.x + (Math.random() < 0.5 ? -1 : 1), d.cy + 0.1, 2, 0, 3); }
      if (close && !this.told) { this.told = true; w.audio.boom(); } else if (!close) this.told = false;
      const on = foot && p.grounded && Math.abs(p.x - this.x) < 0.8 && Math.abs(p.y - d.cy) < 0.3;
      // hopping over it is no way past: the water comes up and gets him
      const over = foot && !p.grounded && Math.abs(p.x - this.x) < 1 && p.y > low - 0.1 && p.y < d.cy + 2.9;
      if ((on || over) && this.t > 0.35) {
        this.state = 'up'; this.v = on ? 4 : 7; this.t = 0; this.pops++; this.grab = !on; if (on) { p.carrier = this; p.vy = 0; }
        w.audio.splat(); w.audio.jump(); w.shake(1); p.kid.actor?.flung?.(); if (!w.reduced) this.drops.throw(this.x, d.cy + 0.2, 16, 0, 8);
      }
    } else if (this.state === 'up') {
      this.v = Math.min(w.reduced ? 5 : 11.5, this.v + 40 * dt);
      this.y = Math.min(d.to + 0.02, this.y + this.v * dt);
      if (this.y >= d.to + 0.02) { this.state = 'hang'; this.t = 0; }
    } else if (this.state === 'hang') {
      this.y = d.to + 0.02 + (w.reduced ? 0 : Math.sin(this.t * 7) * 0.05 * Math.min(1, this.t * 3));
      if (this.t > 2.6) this.state = 'down';
    } else { this.y = Math.max(low, this.y - 2.6 * dt); if (this.y <= low) { this.state = 'rest'; this.t = 0; } }
    if (this.state !== 'rest' && (this.noise -= dt) < 0) { this.noise = 0.32; rush(w, 0.7); if (!w.reduced) this.drops.throw(this.x, this.y - 0.5, 3, 0, 3); }
    // a jump on the way up is a hop on the water, not a fall through it
    if (foot && this.state === 'up' && !this.grab && p.carrier !== this && Math.abs(p.x - this.x) < 1.4 && p.y > d.cy - 0.1 && p.y < d.to) this.grab = true;
    if (this.grab) {
      if (!foot || this.state !== 'up') this.grab = false;
      else {
        p.x += Math.max(-0.45, Math.min(0.45, p.x - this.x)) - (p.x - this.x); p.vx = 0; p.kid.group.position.x = p.x;
        if (this.y >= p.y - 0.1) { this.grab = false; p.carrier = this; w.audio.splat(); }
      }
    }
    if (foot && p.carrier === this) {
      p.y = this.y;
      // on the way up it has him: no running off a thing he has not noticed yet
      if (this.state === 'up') { p.vy = 0; const k = Math.max(-0.45, Math.min(0.45, p.x - this.x)); if (k !== p.x - this.x) { p.x = this.x + k; p.vx = 0; } }
      p.kid.group.position.x = p.x; p.kid.group.position.y = p.y;
    }
    const up = this.y - d.cy, col = this.col;
    col.visible = this.crown.visible = up > 0.3;
    this.crown.position.set(this.x, this.y - 0.15, 0); this.crown.scale.set(1, w.reduced ? 1 : 1 + Math.sin(this.t * 22) * 0.12, 1);
    col.scale.y = Math.max(0.05, up / this.H);
    this.cards.forEach((m, k) => { m.scale.x = w.reduced ? 1 : (k % 2 ? 1 : -1) * (Math.floor(this.t * 12) % 2 ? 1 : -1); });
    this.group.position.set(this.x, this.y, 0); this.group.rotation.z = shake ? Math.sin(this.t * 55) * shake : 0;
    this.vy = dt ? (this.y - wasY) / dt : 0;
  }

  debug() { return { type: 'spout', x: this.x, state: this.state, y: +this.y.toFixed(2), pops: this.pops }; }
}

// ---- the wave ---------------------------------------------------------------------------
const LONG = 15, BACK = 2.5, BEHIND = -1.5;
const TOYS = Object.fromEntries(Object.entries(RIDES).map(([k, K]) => [k, class extends Raft {
  dress(g) { K.dress(g, this); }
  place(dt) { this.t += dt; this.group.position.set(this.x, this.y, this.group.position.z); K.step(this); }
}]));      // js/bath-kinds.js
export class Wave {
  constructor(scene, level, def) {
    const K = this.kind = RIDES[def.how] || null, [SOAP, SEA] = K?.water || [FOAM, BLUE];
    this.level = level; this.def = def; this.state = 'wait'; this.t = 0; this.f = def.x0; this.v = 0; this.k = 0; this.rides = 0; this.runs = 0; this.noise = 0;
    this.big = 1; this.deck = 0.98;
    this.pipe = mouth(scene, def.x0, 5.05, -1.25, 0.85, -0.45);
    add(scene, 0.35, 1, 0.5, M(PAL.MACHINE_DK), def.x0 - 0.5, 4.4, -1.3);
    if (def.tank) this.tank(scene, def.x0 - 2.6);
    this.raft = new (TOYS[def.how] || Raft)(scene, def.x0, 4); this.raft.group.visible = false;
    const g = this.sea = new THREE.Group(); g.visible = false; scene.add(g);
    // the tail stretches back to where it came from; the crest is its own piece of card
    const tail = this.tail = new THREE.Group(); g.add(tail);
    const lie = (h, d) => (k) => h * Math.min(1, 0.25 + k * 1.1) + d;
    cut(tail, sheet(-LONG, 0, -0.04, 1, 0.12, lie(0.92, 0.1)), SOAP, 0.76); cut(tail, sheet(-LONG, 0, -0.04, 1, 0.12, lie(0.92, 0)), SEA[0], 0.8);
    cut(tail, sheet(-LONG, 0, -0.04, 1.25, 0.1, lie(0.5, 0.08)), SOAP, 0.84); cut(tail, sheet(-LONG, 0, -0.04, 1.25, 0.1, lie(0.5, 0)), SEA[1], 0.88);
    cut(tail, sheet(-LONG, 0, -0.04, 1.5, 0.08, lie(0.2, 0)), SEA[2], 0.92);
    this.crest = [[1.14, SOAP, 0.78], [1, SEA[0], 0.82], [0.66, SOAP, 0.86], [0.6, SEA[1], 0.9], [0.32, SEA[2], 0.94]].map(([k, c, z]) => {
      const s = new THREE.Shape(); s.moveTo(-1.4, -0.04); s.lineTo(-1.4, 0.92 * k); s.quadraticCurveTo(-0.5, 1.02 * k, 0.05, 1.5 * k);
      s.quadraticCurveTo(0.75, 1.95 * k, 1.15 * k, 1.3 * k); s.quadraticCurveTo(1.25 * k, 0.95 * k, 0.86 * k, 0.92 * k); s.quadraticCurveTo(0.95 * k, 1.3 * k, 0.62 * k, 1.2 * k);
      s.quadraticCurveTo(0.4 * k, 0.7 * k, 1 * k, -0.04); s.closePath(); return cut(g, s, c, z);
    });
    // what is still coming out of the pipe: a bow of card, out of the mouth and down
    this.jet = new THREE.Group(); this.jet.position.set(def.x0, 5.05, -0.95); this.jet.visible = false; scene.add(this.jet);
    for (const [k, c, z] of [[1, SOAP, 0], [0.72, SEA[0], 0.06], [0.36, SEA[1], 0.12]]) {
      const s = new THREE.Shape(), a = 0.78 * k; s.moveTo(0, a); s.quadraticCurveTo(2.2, a + 0.15, 3 + a, -1.05); s.lineTo(2.6 - a, -1.05); s.quadraticCurveTo(1.3, -a, 0, -a); s.closePath(); cut(this.jet, s, c, z);
    }
    this.drops = new Drops(scene, 4, 46); this.crowd = K ? K.crowd(g) : [];
  }

  // the tower the big one comes out of
  tank(scene, x) {
    const g = new THREE.Group(), leg = M(PAL.STEEL[0]), band = M(PAL.MACHINE);
    if (this.kind?.tower) { this.kind.tower(g); g.position.set(x, 4, -3.2); scene.add(g); this.tower = g; return; }
    for (const s of [-1.3, 1.3]) add(g, 0.26, 4.4, 0.26, leg, s, 2.2, 0, -s * 0.05);
    add(g, 3, 0.16, 0.16, leg, 0, 1.5, 0.05, 0.5); add(g, 3, 0.16, 0.16, leg, 0, 1.5, 0.08, -0.5);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 2.8, 28), M(PAL.WATER_DK, 'felt')); c.position.y = 5.7; g.add(c);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1, 28), M(PAL.HAZARD, 'card')); hat.position.y = 7.6; g.add(hat);
    for (const y of [4.6, 6.8]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(1.96, 1.96, 0.2, 28), band); r.position.y = y; g.add(r); }
    add(g, 0.7, 4.2, 0.7, M(PAL.STEEL[2]), 1.1, 2.6, 0.6);
    g.position.set(x, 4, -3.2); scene.add(g); this.tower = g;
  }

  start(w) {
    this.state = 'run'; this.t = 0; this.f = this.def.x0; this.v = 8; this.k = 0; this.runs++; this.got = false; this.sea.position.z = BEHIND;
    this.raft.x = this.def.x0; this.raft.vx = 0;
    this.raft.group.visible = this.sea.visible = true; this.raft.group.position.z = 0;
    if (!this.level.platforms.includes(this.raft)) this.level.platforms.push(this.raft);
    w.audio.warn(); w.audio.splat(); w.audio.thunk(); w.scare(); w.shake(this.def.tank ? 1.8 : 1.2); w.magic.nudge(this.def.x0, 8, 1.1);
    if (!w.reduced) this.drops.throw(this.def.x0 + 0.6, 5, 30, 6, 8);
  }

  // whatever was standing in the road is not any more
  sweep(w) {
    const me = { x: this.f, y: 4, vx: this.v, hw: 0.8, heavy: true };
    for (const r of w.site.robots) if (r.crush(this.f, 0.8)) { w.audio.splat(); this.drops.throw(this.f, 5, 8, 4, 8); }
    for (const e of w.site.events) if ((e.boxes && !e.hit) || (e.list && e.gone === false)) if (e !== this) {
      e.update(0, { ...w, movers: [me] });
      if (e.hit) for (const b of e.boxes) b.vz = Math.min(0, b.vz);            // on the road or in the pond, never out in front of the ground
    }
  }

  update(dt, w) {
    const p = w.player, d = this.def, r = this.raft, foot = w.mode === 'foot';
    this.t += dt; this.drops.update(dt);
    if (this.pipe.v) blow(this.pipe, dt, 4);
    if (this.state === 'wait') {
      const close = foot && p.x > d.x0 - 6 && p.x < d.at;
      this.pipe.g.rotation.z = close && !w.reduced ? Math.sin(this.t * 50) * 0.03 : 0;
      if (close && !w.reduced && Math.random() < dt * 10) this.drops.throw(d.x0 + 0.4, 5, 1, 3, 2);
      if (foot && p.x > d.at && p.x < d.x1 - 3 && p.y < 8) { this.start(w); blow(this.pipe, dt, 4); }
      return;
    }
    if (this.state === 'done') { if (foot && p.x < d.x0 - 1) this.state = 'wait'; return; }
    const end = d.x1, left = end - r.x;
    // the last one is the big one, and it is still growing when it gets there
    this.big = d.tank ? 1.2 + 0.4 * Math.max(0, Math.min(1, (this.f - d.at) / (end - d.at))) : 1; this.deck = 0.98 * this.big;
    if (this.state === 'run') {
      this.k = Math.min(1, this.k + dt * 2.5);
      const want = Math.max(2.6, Math.min(this.got ? (d.tank ? 6 : 6.5) : 15, left * 2.6 + 1));
      this.v += (want - this.v) * Math.min(1, dt * 5); this.f += this.v * dt;
      if ((this.noise -= dt) < 0) { this.noise = 0.28; rush(w, 1.2); if (!w.reduced) this.drops.throw(this.f + 0.6, 5.2, 4, this.v * 0.7, 5); }
      this.sweep(w);
      if (left <= 0.05) { this.state = 'out'; this.t = 0; this.got = false; w.audio.land(); if (!w.reduced) this.drops.throw(this.f, 5, 24, 5, 7); w.paper(this.f, 6, d.tank ? 120 : 50, 1.1); }
    } else {                                        // it runs out into the sand
      this.k = Math.max(0, this.k - dt * 1.5);
      if (this.k <= 0) { this.state = 'done'; this.sea.visible = false; const l = this.level.platforms; l.splice(l.indexOf(r), 1); }
    }
    const wasX = r.x; r.x = Math.min(end, Math.max(d.x0, this.f - BACK));
    r.y = 4 + (this.state === 'out' ? 0.02 : 0) + this.deck * this.k + (this.got && !w.reduced ? Math.sin(this.t * 6) * 0.05 : 0);
    if (this.state === 'run' && foot) {
      const over = r.overlaps(p.x, 0.1);
      if (over && !this.got) {
        this.got = true; this.rides++;
        if (p.y < r.y) { p.vy = 7.6 + this.deck * 1.9 + Math.max(0, 4 - p.y) * 3; p.climbing = p.cutJump = false; w.audio.jump(); p.kid.actor?.flung?.(); }
        this.kind?.honk(w); if (!w.reduced) this.drops.throw(p.x, 4.8, 12, 3, 7);
      }
      r.carry(r.x - wasX, w, this.got);
    } else if (p.carrier === r) p.y = r.y;
    // put down: the raft stays where it ran aground, out of the road
    if (this.state !== 'run') r.group.position.z += (-1.5 - r.group.position.z) * Math.min(1, dt * 2);
    r.group.rotation.z = this.got && !w.reduced ? 0.05 + Math.sin(this.t * 5) * 0.035 : 0;
    r.place(dt);
    // it comes up behind him, and round him once he has got his feet on the boards
    if (this.state !== 'run' || p.carrier === r) this.sea.position.z = near(this.sea.position.z, 0, dt * 4);
    this.sea.position.x = this.f; this.sea.position.y = 4; this.sea.scale.y = Math.max(0.01, this.k * this.big * (w.reduced ? 1 : 1 + Math.sin(this.t * 9) * 0.04));
    this.tail.scale.x = Math.max(0.02, Math.min(1, (this.f - d.x0) / LONG));
    this.crowd.forEach((q, k) => { q.visible = this.f + q.position.x > d.x0 - 0.5; q.position.y = 1 + (w.reduced ? 0 : Math.sin(this.t * 6 + k * 1.7) * 0.1); q.rotation.z = w.reduced ? 0 : Math.sin(this.t * 5 + k) * 0.14; });
    this.jet.visible = this.state === 'run' && this.f - d.x0 < LONG + 6;
    if (this.jet.visible) this.jet.scale.y = w.reduced ? 1 : 1 + Math.sin(this.t * 30) * 0.06;
  }

  get hush() { return this.state === 'run'; }
  debug() { return { type: 'wave', state: this.state, x: +this.f.toFixed(1), raft: +this.raft.x.toFixed(1), rides: this.rides, runs: this.runs, got: !!this.got }; }
}

// ---- deep water, just lying there ----------------------------------------------------------
export class Pond {
  constructor(scene, level, def) {
    this.def = def; this.t = 0; this.in = false; this.sheets = []; this.y = def.y ?? 3.62;
    for (const [c, z, at, step] of [[FOAM, 0.62, 3.62, 0.8], [BLUE[0], 0.7, 3.5, 0.8], [FOAM, 0.76, 2.95, 1], [BLUE[1], 0.8, 2.86, 1], [BLUE[2], 0.84, 1.9, 1.25]]) {
      const y = at + this.y - 3.62; if (y < 0.3) continue;
      const m = cut(scene, sheet(def.c0, def.c1 + 1, 0.02 - y, step, 0.13, () => 0), c, z); m.position.y = y; this.sheets.push(m);
    }
    this.drops = new Drops(scene, this.y - 0.2, 16);
  }

  update(dt, w) {
    this.t += dt; this.drops.update(dt);
    if (!w.reduced) this.sheets.forEach((m, k) => { m.position.x = Math.sin(this.t * 1.3 + (k >> 1) * 2.1) * 0.05; });
    const under = w.mode === 'foot' && w.x > this.def.c0 && w.x < this.def.c1 + 1 && w.y < this.y - 0.4;
    if (under && !this.in) { rush(w, 1.4); w.audio.land(); this.drops.throw(w.x, this.y, 14, 0, 8); }
    this.in = under;
  }
}

export const WORLD2 = { pond: Pond, fill: Fill, spout: Spout, wave: Wave };
