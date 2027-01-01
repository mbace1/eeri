// EERI: what there is to play with on the farm, off the works sheet (art PR #39). The data is
// js/works-parts.js: hay that throws him higher every time, a tyre to swing over a hole in,
// a well with a cellar under it; and the machines that work at the sawmill.
import * as THREE from 'three';
import { HANGS, DOWN as DOWNS } from './harvest-kinds.js?v=144';
import { craftMat, craftBox } from './craft.js?v=144';
import { piece, part } from './farm-cast.js?v=144';
import { Fluff, bit } from './farm-events.js?v=144';
import { GROUND } from './parts.js?v=144';
import { SPRINGY } from './farm-kinds.js?v=144';
import { HAY, SWING, WELL } from './works-parts.js?v=144';
import { PAL } from './palette.js?v=144';

const put = (g, n, w, x, y, z, px = 0.5, py = 0.5) => { const o = piece('works2', n, w, px, py); o.position.set(x, y, z); g.add(o); return o; };
const { sin, cos, PI, max, min, abs } = Math;

// ---- hay ------------------------------------------------------------------------------
export class Hay {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.top = def.cy + HAY.top; this.run = 0; this.best = 0; this.bounced = 0; this.t = 9; this.was = 99;
    const g = this.group = new THREE.Group(); g.position.set(def.x, def.cy, -0.28); scene.add(g);
    if (def.how) { this.kind = SPRINGY[def.how](g, scene, def, HAY.top); return; }      // js/farm-kinds.js
    this.pose = { rest: put(g, 'hayRest', 3.3, 0, -0.04, 0, 0.5, 1), flat: put(g, 'hayFlat', 3.6, 0, -0.04, 0, 0.5, 1), high: put(g, 'hayHigh', 3.1, 0, -0.04, 0, 0.5, 1) };
    this.straw = new Fluff(scene, bit(new THREE.PlaneGeometry(0.34, 0.06), ['#f0c04a', '#d9982c', '#ffe08a']), 18, def.cy); this.show('rest');
  }

  show(n) { for (const k of Object.keys(this.pose)) this.pose[k].visible = k === n; }

  update(dt, w) {
    if (this.who && this.who !== w.player) this.was = w.player.y; this.who = w.player;        // the other child: where THEY were
    const p = w.player, near = w.mode === 'foot' && abs(p.x - this.x) < HAY.hw, on = near && this.def.springs && p.grounded && p.y < this.top && abs(p.x - this.x) < 0.7 || near && p.vy <= 0 && this.was >= this.top - 0.06 && p.y <= this.top + 0.04;
    if (p.grounded && (!this.by || p === this.by)) this.run = 0;
    if (on) {
      if (this.by !== p) this.run = 0; this.by = p;          // with two of them, each has their own three
      p.y = this.top; p.vy = HAY.up[min(this.run, 2)]; p.cutJump = false; p.justBounced = true; p.grounded = false; p.kid?.actor?.flung();
      this.run++; this.best = max(this.best, this.run); this.bounced++; this.t = 0; if (this.kind) this.kind.hit(min(this.run, 3), w); else this.straw.puff(this.x, this.top, 4 + min(this.run, 3) * 3, 1 + min(this.run, 3) * 0.2); w.audio.boing(); w.shake(0.2);
      if (this.run === 3) w.audio.found();
    }
    this.was = p.y; this.t += dt; if (this.kind) { this.kind.step(dt, w, near && this.t > 0.42); return; } this.straw.update(dt);
    this.show(this.t < 0.13 ? 'flat' : this.t < 0.42 ? 'high' : 'rest');
    // it breathes a little when he comes by, so that it looks like something to jump on
    const k = !w.reduced && near && this.t > 0.42 ? sin(performance.now() / 160) * 0.03 : 0; this.group.scale.set(1 - k, 1 + k, 1);
  }

  debug() { return { type: 'Hay', x: this.x, top: this.top, bounced: this.bounced, best: this.best, ...this.kind?.debug() }; }
}

// ---- the tyre -------------------------------------------------------------------------
// Two ropes side by side, so the tyre never tips: it goes out and up the way a real one does.
// The picture is a branch, two ropes and a tyre; `U` is one of its pixels
const TYRE = 3.45, U = TYRE / 496, SEAT = 794, KNOT = 430, NAIL = 177, ROPES = [107, 348];
export class Swing {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.px = def.x; this.py = GROUND - SWING.low + SWING.r; this.t = 0; this.a = -def.a; this.on = false; this.rides = 0; this.cool = 0;
    // the branch hangs from the flies, as everything up there does
    const K = HANGS[def.how], up = this.py + (K ? 0 : (SEAT - KNOT) * U), still = new THREE.Group(); still.position.set(this.px, up, 0); scene.add(still);
    if (!K) put(still, part('works2', 'tyre', 'tyreBranch', [0, 0, 496, 222]), TYRE, 0, 0, -0.42, 0.5, NAIL / 222);
    for (const x of ROPES) { const s = craftBox(0.045, 14, 0.045, craftMat(PAL.CLOUD)); s.position.set((x - 248) * U, 7.2, -0.6); s.userData.noShadow = true; still.add(s); }
    // each rope turns round its own nail: four lengths of the same twist, end to end
    this.group = new THREE.Group(); scene.add(this.group); if (K) { this.kind = K(still, this.group, SWING.r); this.ropes = this.kind.ropes; this.place(); return; }
    this.ropes = ROPES.map((x) => { const r = new THREE.Group(); r.position.set((x - 248) * U, 0, -0.5); still.add(r); for (let k = 0; k < 4; k++) put(r, part('works2', 'tyre', `tyreRope${x}`, [x - 19, 230, 38, 145]), 38 * U, 0, -k * SWING.r / 4, 0, 0.5, 0).scale.y = SWING.r / 4 / (145 * U) * 1.01; return r; });
    put(this.group, part('works2', 'tyre', 'tyreRing', [0, 408, 496, 490]), TYRE, 0, 0, -0.46, 0.5, (SEAT - 408) / 490);
    this.place();
  }

  place() { this.x = this.px + sin(this.a) * SWING.r; this.y = this.py - cos(this.a) * SWING.r; this.group.position.set(this.x, this.y, 0); for (const r of this.ropes) r.rotation.z = this.a; }

  // he is in it (js/kid.js hands it the whole step). A jump lets him out anywhere; on the far side it
  // is enough that he is still going that way
  drive(p, dt, input) {
    if (!this.on) { p.cart = null; return false; }
    this.rt += dt; const off = input.take('jump') || input.take('up'), dir = Math.sign(input.axis()), there = dir && dir * this.a > this.def.a * 0.97 && this.rt > 0.3;
    const k = p.kid, e = max(0, 1 - this.rt / 0.18) ** 2, vx = (this.x - (this.lx ?? this.x)) / max(dt, 1e-3); this.lx = this.x;
    Object.assign(p, { justLanded: false, x: this.x, y: this.y, vx, vy: 0, grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    if ((off && this.rt > 0.15) || there) {
      this.on = false; this.cool = 0.9; const way = dir || (abs(this.a) > this.def.a * 0.6 ? Math.sign(this.a) : Math.sign(vx) || 1); Object.assign(p, { cart: null, vx: way * 5, vy: off ? 11 : 6.5, cutJump: false }); k.group.rotation.z = 0; if (off) p.justJumped = true; else k.actor?.bounced?.();
      return true;
    }
    k.setFace(dir || 1);    // the camera looks where he faces: it must not follow the swing
     Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx, vy: 0, ax: 0, lever: 0, drive: 0.5, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null });
    k.pose('ride', p.t); this.e = e; this.seat(p); k.group.visible = true; k.group.scale.setScalar(p.size || 1); k.shadow.visible = false;
    return true;
  }

  /** where he sits, this frame: the tyre has moved since he did */
  seat(p) { const g = p.kid.group, e = this.e || 0; p.x = this.x; p.y = this.y; g.position.set(this.x + this.from[0] * e, this.y + this.from[1] * e, 0.02); g.rotation.z = this.a * 0.35 * (1 - e); }

  update(dt, w) {
    const p = w.player; this.t += dt; this.cool -= dt;
    // out and back, and a rest at either end
    this.a = -this.def.a * sin(PI / 2 * max(-1, min(1, 1.35 * cos(this.t * PI * 2 / SWING.turn)))); this.place(); this.kind?.step(this.t, this.on, w.reduced);
    if (this.on) { if (p.cart !== this) this.on = false; else if (this.rt > 0) this.seat(p); return; }
    if (w.mode === 'foot' && this.cool <= 0 && !p.cart && !p.climbing && !p.grounded && abs(p.x - this.x) < 0.9 && p.y > this.y - 0.7 && p.y < this.y + 1.4) {
      this.on = true; this.rides++; this.rt = 0; this.lx = this.x; this.from = [p.x - this.x, p.y - this.y]; p.cart = this; if (this.kind) this.kind.got(w.audio); else w.audio.clank(); w.audio.found(1);
    }
  }

  debug() { return { type: 'Swing', x: +this.x.toFixed(2), y: +this.y.toFixed(2), on: this.on, rides: this.rides }; }
}

// ---- the well -------------------------------------------------------------------------
const DOWN = 1, FAST = 2.4;
export class Well {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.y = GROUND; this.vy = 0; this.hw = WELL.wide / 2 - 0.02; this.scoops = true; this.go = 0; this.still = 0; this.ready = true; this.trips = 0;
    const K = DOWNS[def.how]; if (!K) { const house = put(scene, 'wellHouse', 3.9, this.x, GROUND - 0.06, -1.15, 0.5, 1); house.renderOrder = -1; }
    this.roof = GROUND + 4; if (!K) this.crank = put(scene, 'crank', 1.15, this.x + 1.62, GROUND + 3.57, -1.05, 0.08, 0.2);
    this.rope = craftBox(0.11, 1, 0.08, craftMat('#cda064', 'flutecoarse')); scene.add(this.rope);
    const g = this.group = new THREE.Group(); scene.add(g); if (K) { this.kind = K(scene, g, this.x, GROUND, this.roof, WELL.wide); this.crank = this.kind.crank; this.place(); level.platforms.push(this); return; } put(g, 'bucket', 1.98, 0, -0.1, -0.5, 0.5, 0.97);
    const M = (c) => craftMat(c, 'balsa'), floor = craftBox(1.94, 0.16, 1.2, M('#c98a4a')); floor.position.y = -0.08; g.add(floor); const lip = craftBox(1.96, 0.24, 0.1, M('#d6453a')); lip.position.set(0, -0.09, 0.64); g.add(lip);
    this.place(); level.platforms.push(this);
  }

  place() { this.group.position.set(this.x, this.y, 0); const a = this.y + 2.3, len = this.roof - a; this.rope.visible = len > 0.05; this.rope.scale.y = max(0.05, len); this.rope.position.set(this.x, a + len / 2, -0.55); this.crank.rotation.z = -this.y * 2.2; }
  top() { return this.y; }
  overlaps(x, hw) { return abs(x - this.x) < this.hw + hw * 0.3; }

  update(dt, w) {
    this.kind?.step(this.tt = (this.tt || 0) + dt, w.reduced); const p = w.player, y = this.y, on = p.carrier === this, low = this.y < GROUND - 0.5;
    if (!on) this.ready = true;                                       // he has been off it: it may take him again
    this.still = on && abs(p.vx) < 0.8 ? this.still + dt : 0;
    if (!this.go && this.ready && this.still > 0.55) { this.go = low ? 1 : -1; this.ready = false; this.trips++; w.audio.clank(); }
    // nobody down there: it goes back up by itself, and never on to his head
    else if (!this.go && low && !on && p.y >= GROUND - 0.05 && !(w.other?.y < GROUND - 0.05) && (this.idle = (this.idle || 0) + dt) > 1.2) { this.go = 1; }
    if (on || p.y < GROUND - 0.05) this.idle = 0;
    if (this.go) {
      this.y += this.go * FAST * dt; if ((this.tick = (this.tick || 0) + dt) > 0.4) { this.tick = 0; if (this.kind) this.kind.hum(w.audio); else w.audio.squeak(); }
      if (this.go < 0 ? this.y <= DOWN : this.y >= GROUND) { this.y = this.go < 0 ? DOWN : GROUND; this.go = 0; w.audio.land(); if (on) w.shake(0.15); }
    }
    this.vy = dt > 0 ? (this.y - y) / dt : 0; this.place();
    // on its way it has him well inside: a foot over the edge would be left behind, or go through the roof of the cellar
    if (on) { if (this.go) { const k = WELL.wide / 2 - p.hw - 0.02; p.x = max(this.x - k, min(this.x + k, p.x)); p.kid.group.position.x = p.x; } p.y = this.y; p.kid.group.position.y = p.y; }
  }

  debug() { return { type: 'Well', x: this.x, y: +this.y.toFixed(2), go: this.go, trips: this.trips }; }
}

// ---- the sawmill at work ----------------------------------------------------------------
const WOOD = ['#e9c58f', '#cf9a5c', '#f3dcb1'], BENCH = 1.1;
const step = (a, b, u) => { const k = max(0, min(1, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
const BUILD = {
  // a log comes down on the cart, goes in at the saw, and is two halves when it comes out. The boards pile up
  sawbench(g, o) {
    put(g, 'sawBench', 5.4, 0, 0, 0, 0.5, 1); o.blade = put(g, 'sawBlade', 1.16, 1.22, BENCH + 0.44, 0.1); put(g, 'sawHood', 1.44, 1.22, BENCH - 0.02, 0.16, 0.5, 1);
    o.cart = put(g, 'sawCart', 1.85, 0, BENCH, 0.04, 0.55, 1); o.log = put(g, 'sawLog', 1.45, 0, 0, 0.05); o.a = put(g, 'sawHalfA', 1.45, 0, 0, 0.06); o.b = put(g, 'sawHalfB', 1.45, 0, 0, 0.07);
    put(g, 'sawDust', 1.5, 1.5, -0.02, 0.2, 0.5, 1); o.heap = [0, 1, 2, 3].map((k) => put(g, part('works2', 'bandPlanks', `plank${k}`, [0, [92, 61, 30, 0][k], 216, [33, 31, 31, 30][k]]), 1.6, 3.75, 0.02 + k * 0.22, 0.02, 0.5, 1));
    o.n = 4; o.fluff = new Fluff(g, bit(new THREE.PlaneGeometry(0.12, 0.07), WOOD), 14, 0);
    return (dt, t, w, near) => {
      if (dt && !o.began) { o.began = true; o.n = 1; }
      const T = 5.2, u = (t / T) % 1, X = -1.6, S = 1.22; o.blade.rotation.z -= dt * 9; o.fluff.update(dt);
      const go = step(0.2, 0.55, u), home = step(0.62, 0.98, u), x = X + (S - X) * go; o.cart.position.x = X + (S - X) * (go - home);
      const fall = u < 0.15 ? (1 - (u / 0.15) ** 2) * 10 : u < 0.2 ? sin((u - 0.15) / 0.05 * PI) * 0.12 : 0, whole = u < 0.55, out = step(0.55, 0.8, u), drop = step(0.8, 0.88, u);
      o.log.visible = whole; o.log.position.set(x, BENCH + 0.54 + fall, 0.05); o.a.visible = o.b.visible = !whole && u < 0.88;
      for (const [q, k] of [[o.b, 0], [o.a, 1]]) q.position.set(S + out * 1.5 + drop * 1.03, BENCH + 0.42 + k * 0.33 + out * k * 0.08 - drop * (BENCH - 0.3), 0.06 + k * 0.01);
      if (u >= 0.88 && this_(o, 'laid', t, T)) { o.n = min(4, o.n + 1); if (near) w.audio.thunk?.(); }
      // four of them, and somebody up there pulls them away on a string
      const off = o.n === 4 && dt ? max(0, min(1, (u - 0.25) / 0.25)) * (u < 0.88 ? 1 : 0) : 0; if (off === 1) o.n = 0;
      o.heap.forEach((q, k) => { q.visible = k < o.n; q.position.y = 0.02 + k * 0.22 + off * off * 11; });
      if (u > 0.42 && u < 0.7 && (o.spit = (o.spit || 0) - dt) < 0) { o.spit = 0.09; o.fluff.puff(1.5, BENCH + 0.3, 1, 0.45); }
      if (u > 0.42 && this_(o, 'cut', t, T) && near) w.audio._noise?.(0.5, 0.03, 1500, 1.5);
    };
  },
  bandsaw(g, o) {
    put(g, 'shed', 5.6, 0, 0, -0.1, 0.5, 1); put(g, 'bandFrame', 1.52, -0.75, 0.2, 0, 0.5, 1); o.w = [put(g, 'bandWheel', 0.94, -0.7, 2.4, 0.03), put(g, 'bandWheel', 0.94, -0.7, 0.85, 0.03)];
    put(g, part('works2', 'bandTable', 'rollers', [0, 0, 216, 46]), 1.5, -0.4, 1.45, 0.05); o.plank = put(g, 'plank3', 1.5, 0, 1.72, 0.04); put(g, 'bandPlanks', 1.66, 1.1, 0.2, 0.04, 0.5, 1); put(g, 'bandDust', 1.1, -0.2, 0.12, 0.06, 0.5, 1).scale.y = 0.6;
    o.smoke = [0, 1, 2].map(() => put(g, 'bandDust', 0.8, 0, 0, -0.12));
    return (dt, t) => {
      for (const q of o.w) q.rotation.z -= dt * 5; const u = (t / 3.4) % 1; o.plank.position.set(-1.6 + u * 2.4, 1.72 + sin(t * 40) * 0.008, 0.04); o.plank.scale.setScalar(max(0.01, min(1, u * 8, (1 - u) * 8)));
      o.smoke.forEach((q, k) => { const s = (t / 4 + k / 3) % 1; q.position.set(1.95 + sin(s * 5 + k) * 0.25 + s * 0.5, 4.75 + s * 2.2, -0.12); q.scale.setScalar(max(0.01, (0.35 + s) * min(1, (1 - s) * 3))); });
    };
  },
  // it looks at him, it eats a log, and its chips fly over and come down on the lid (js/world2-events.js Spout)
  shredder(g, o) {
    o.body = new THREE.Group(); g.add(o.body); const b = o.body; put(b, 'shredHopper', 1.95, -1.6, 2.35, -0.04); put(b, 'shredChute', 1.5, 2.2, 2.75, -0.04); o.spin = put(b, 'shredWheel', 1.95, 0.24, 2.13, -0.02); put(b, 'shredBody', 3.3, 0.24, 2.13, 0, 0.585, 0.49);
    o.tyres = [-0.9, 1].map((x) => put(g, 'shredTyre', 1.08, x, 0.53, 0.04)); o.log = put(g, 'sawLog', 1.2, 0, 0, -0.06); put(g, 'shredChips', 1.9, 5, -0.03, -0.1, 0.5, 1); put(g, 'sawLog', 1.5, -3, 0.24, 0.02);
    const make = bit(new THREE.PlaneGeometry(0.24, 0.14), WOOD); o.chips = Array.from({ length: 16 }, (_, k) => { const m = make(); g.add(m); return { m, k: k / 16, r: (k * 7 % 5) / 5 }; });
    return (dt, t) => {
      o.spin.rotation.z -= dt * 4; const u = (t / 3) % 1, eat = u > 0.3 && u < 0.62 ? 1 : 0; b.position.y = abs(sin(t * 13)) * (0.02 + eat * 0.05); b.rotation.z = sin(t * 26) * 0.006 * (1 + eat * 2);
      const f = min(1, u / 0.4); o.log.visible = u < 0.43; o.log.position.set(-1.65, 13 - f * f * 10.6, -0.06); o.log.rotation.z = 0.35 + f * 0.9;
      for (const c of o.chips) { const s = (t * 0.9 + c.k) % 1; c.m.position.set(2.9 + s * 2.3 + (c.r - 0.5) * s, 3.25 + (c.r - 0.3) * 0.3 + s * 1.7 - s * s * 4.7, 0.02 + c.r * 0.1); c.m.rotation.z = s * 9 + c.k * 20; c.m.visible = s < 0.97; }
    };
  },
};
/** true once each time round, when the time comes */
function this_(o, k, t, T) { const n = Math.floor(t / T); if (o[k] === n) return false; o[k] = n; return true; }

export class Works {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.t = { sawbench: 1.04, bandsaw: 1.7, shredder: 1.2 }[def.what]; this.run = 0; this.o = {};
    const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND - 0.05, -1.5); scene.add(g); g.name = 'works'; this.tick = BUILD[def.what](g, this.o); this.tick(0, this.t, { audio: {} }, false);
  }

  update(dt, w) {
    const d = abs(w.player.x - this.x); this.run += ((d < 26 ? 1 : 0) - this.run) * min(1, dt * 1.6);
    if (w.reduced || this.run < 0.02) return; dt = min(dt, 0.05) * this.run; this.t += dt; this.tick(dt, this.t, w, d < 6);
  }

  debug() { return { type: 'Works', what: this.def.what, x: this.x, t: +this.t.toFixed(2), run: +this.run.toFixed(2), n: this.o.n, whole: this.o.log?.visible }; }
}

// ---- a board on a stick, a crate ----------------------------------------------------------
export class Prop {
  constructor(scene, level, def) { this.x = def.x; this.a = 0; this.v = 0; this.o = piece('works2', def.name, 0, 0.5, 1, def.tall); this.o.position.set(def.x, GROUND - 0.05, -0.95); scene.add(this.o); }

  update(dt, w) {
    const p = w.player; if (abs(p.x - this.x) < 0.7 && abs(p.vx) > 1.5 && p.y < GROUND + 1.6 && !w.reduced) this.v += (Math.sign(p.vx) * -1.4 - this.v) * min(1, dt * 12);
    if (!this.v && !this.a) return; this.v += (-90 * this.a - 5 * this.v) * min(dt, 0.03); this.a += this.v * min(dt, 0.03); if (abs(this.a) + abs(this.v) < 0.002) this.a = this.v = 0; this.o.rotation.z = this.a;
  }

  debug() { return { type: 'Prop', x: this.x, a: this.a }; }
}

export const PLAYTHINGS = { Hay, Swing, Well, Works, Prop };
