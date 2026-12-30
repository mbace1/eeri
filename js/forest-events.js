// EERI: who lives in the forest, and what they do. The data is js/forest-parts.js,
// the puppets are js/farm-cast.js, cut from the approved sheets.
import * as THREE from 'three';
import { Cart } from './cart-events.js?v=132';
import { Puppet, piece } from './farm-cast.js?v=132';
import { Fluff, bit } from './farm-events.js?v=132';
import { GROUND } from './parts.js?v=132';
import { TOYS, molehill } from './wood-kinds.js?v=132';

const rnd = (a, b) => a + Math.random() * (b - a), near = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
const leaves = (scene, n = 16) => new Fluff(scene, bit(new THREE.CircleGeometry(0.13, 6).scale(1, 0.5, 1), ['#5fae3f', '#8cc152', '#d98a2e']), n);
/** a bush, its foot on the ground at (x, y) */
const bush = (scene, x, y, w, z, k = 1) => { const b = piece('trees', `bush${k}`, w, 0.5, 0.97); b.position.set(x, y, z); b.traverse((o) => { if (o.isMesh) o.castShadow = false; }); scene.add(b); return b; };

// ---- the moose: the forest's own way over the hills -----------------------------------
export class Moose extends Cart {
  get seatY() { return this.def.how ? 1.02 : 1.8; }
  car(level, g) {
    this.p = this.def.how ? TOYS[this.def.how]() : new Puppet('moose'); this.p.g.position.z = 0.34; g.add(this.p.g);
    this.flag = new THREE.Group(); this.nod = 0;
  }
  // it stops by itself: there are blueberries
  stop(scene) {
    const y = GROUND - 0.05, g = this.tyres = new THREE.Group(); g.position.set(this.def.end + 2.5, y, 0); scene.add(g);
    for (const [x, w, z, k] of [[0.5, 1.9, -0.5, 0], [-0.1, 1.5, 0.55, 1]]) bush(g, x, 0, w, z, k);
    const blue = new THREE.MeshLambertMaterial({ color: '#3f5fc8' }), geo = new THREE.SphereGeometry(0.1, 10, 8);
    for (let k = 0; k < 15; k++) { const o = new THREE.Mesh(geo, blue); o.position.set(-0.7 + (k * 0.37) % 1.3, 0.3 + (k * 0.29) % 0.75, 0.62 + (k % 3) * 0.04); g.add(o); }
    this.puff = leaves(scene);
  }
  roll(w) { w.audio._noise(0.07, 0.09, 170, 1.5); if (!w.reduced) this.sv += 1.5; this.puff.puff(this.x - 0.9, this.y + 0.1, 1, 0.5); }
  greet(w) { if (this.p.voice) this.p.voice.hit(w.audio); else w.audio.moose(); this.p.talk = 0.9; this.p.squash(5); }
  out(p) { super.out(p); this.p.talk = 0.8; }
  update(dt, w) {
    const far = this.state !== 'ride' && Math.abs(w.player.x - this.x) > 40, was = this.air; super.update(dt, w); this.puff.update(dt); if (far) return;
    const d = w.player.x - this.x, eats = this.state === 'done', looks = this.state === 'wait' && Math.abs(d) < 7;
    this.nod = near(this.nod, eats ? 0.62 + (w.reduced ? 0 : Math.sin(this.t * 6) * 0.07) : looks ? -0.12 : this.state === 'ride' ? this.tilt * -0.4 : 0.2, dt * 2.4);
    if (was && !this.air) this.p.squash(4);
    this.p.update(dt, { walk: this.state === 'ride' ? 0.9 + this.v * 0.17 : 0, nod: this.nod, still: w.reduced });
    if (this.air > 0.08) this.p.legs.forEach((l, k) => { l.rotation.z = (k % 2 ? 1 : -1) * 0.75; });         // stretched right out
  }
  debug() { return { ...super.debug(), type: 'Moose' }; }
}

// ---- the bear: asleep on its tummy, and very soft --------------------------------------
const UP = 17.5;                                                                              // as a tarp (js/kid.js)
export class Bear {
  constructor(scene, level, def) {
    this.x = def.x; this.t = 0; this.bounced = 0; this.was = 99; this.awake = 0; this.zz = 0;
    this.p = def.how ? TOYS[def.how]() : new Puppet('bear'); this.p.g.position.set(def.x, GROUND - 0.06, -0.3); scene.add(this.p.g); this.top = GROUND + 1.62;
    if (!def.how) { this.p.head.position.y -= 0.36; this.p.head.position.x += 0.1; } this.puff = leaves(scene, 20);
  }
  update(dt, w) {
    this.puff.update(dt); if (Math.abs(w.x - this.x) > 30) return; this.t += dt;
    const p = w.player, over = w.mode === 'foot' && Math.abs(p.x - this.x) < 1.45;
    if (this.who && this.who !== p) this.was = p.y; this.who = p;        // the other child: where THEY were
    if (over && p.vy <= 0 && this.was >= this.top - 0.06 && p.y <= this.top + 0.04) {
      p.y = this.top; p.vy = UP; p.cutJump = false; p.justBounced = true; p.grounded = false; p.kid?.actor?.flung();
      this.p.squash(9); this.p.talk = 0.8; this.awake = 2.6; this.bounced++; this.puff.puff(this.x, this.top, 8); w.audio.boing(); if (this.p.voice) this.p.voice.hit(w.audio); else w.audio.growl(); w.shake(0.3);
    }
    this.was = p.y; this.awake -= dt;
    const up = this.awake > 0, T = this.t, still = w.reduced, q = this.p; if (!up && !still && Math.floor(T / 3.1) !== this.zz) { this.zz = Math.floor(T / 3.1); if (Math.abs(w.x - this.x) < 9) { if (this.p.voice) this.p.voice.nap(w.audio); else w.audio.snore(); } }
    q.update(dt, { nod: up ? -0.12 : 0.2, still, asleep: !up });
    // lying down: legs out in front and behind, and the whole of it goes up and down
    q.legs.forEach((l, k) => { l.rotation.z = (k % 2 ? 1 : -1) * (1.38 - (k > 1 ? 0.08 : 0)); });
    const b = still || up ? 0 : Math.sin(T * 2) * 0.035; q.it.scale.x *= 1 - b * 0.4; q.it.scale.y *= 1 + b; q.it.position.y = 0.385 * q.W * q.it.scale.y;
  }
  debug() { return { type: 'Bear', x: this.x, top: this.top, bounced: this.bounced }; }
}

// ---- things that go along the ground by themselves -------------------------------------
class Runner {
  constructor(scene, level, kind, x, z, size = 1) { this.level = level; this.p = kind.g ? kind : new Puppet(kind, size); this.x = x; this.h = 0; this.vh = 0; this.dir = 1; this.turn = 1; this.p.g.position.z = z; scene.add(this.p.g); }
  floor(x = this.x) { return Math.max(GROUND, this.level.groundTop(x, 40)); }
  hop(v) { if (this.h <= 0) { this.vh = v; this.p.squash(-2.5); } }
  place(dt, opts, spin = 0) {
    this.vh -= 24 * dt; const down = this.h > 0; this.h = Math.max(0, this.h + this.vh * dt); if (!this.h) { this.vh = 0; if (down) this.p.squash(2.5); }
    this.turn += (this.dir - this.turn) * Math.min(1, dt * 12); const g = this.p.g;
    g.position.x = this.x; g.position.y = this.floor() + this.h; g.scale.x = Math.abs(this.turn) < 0.15 ? 0.15 : this.turn; g.rotation.z = spin;
    this.p.update(dt, opts);
  }
}

export class Hare extends Runner {
  constructor(scene, level, def) { super(scene, level, 'hare', def.x, 0.62); this.def = def; this.t = 0; this.state = 'sit'; this.dir = -1; this.v = 0; this.puff = leaves(scene, 12); this.spin = 0; }
  update(dt, w) {
    this.puff.update(dt); if (Math.abs(w.x - this.x) > 30) return; this.t += dt; const d = this.x - w.x, still = w.reduced; let walk = 0;
    if (this.state === 'sit') {
      this.dir = d > 0 ? -1 : 1; if (d > 5 && d < 11 && !still && this.t % 1.2 < dt) { this.hop(3.2); w.audio.yip(1); }           // come on, then
      if (d < 4.2 && d > -6 && this.x < this.def.end) { this.state = 'run'; this.dir = 1; this.p.talk = 0.6; w.audio.yip(2); }
    } else if (this.state === 'run') {
      this.v = near(this.v, d < 6.5 ? 9.6 : 6.8, 30 * dt); this.x += this.v * dt; walk = 3; if (this.h <= 0) { this.hop(still ? 2 : 4.6); this.puff.puff(this.x - 0.4, this.floor() + 0.1, 1, 0.5); }
      if (this.x >= this.def.end) { this.x = this.def.end; this.state = 'there'; this.dir = -1; this.v = 0; } else if (d > 8.5) { this.state = 'sit'; this.v = 0; this.t = 0.6; }
    } else if (this.state === 'there') {
      if (!still && this.t % 0.9 < dt) this.hop(3.4);
      if (Math.abs(d) < 2.2) { this.state = 'home'; this.won = 1; this.spin = still ? 0 : 1; this.hop(8); this.p.talk = 2; w.audio.friend(); w.paper(this.x, this.floor() + 1.5, 34, 0.9); }
    } else this.dir = d > 0 ? -1 : 1;
    this.spin = Math.max(0, this.spin - dt * 1.7); this.place(dt, { walk, still }, this.spin * Math.PI * 2 * -this.dir);
    if (this.h > 0.05) { const a = Math.max(-1, Math.min(1, this.vh / 5)); this.p.legs.forEach((l, k) => { l.rotation.z = (k % 2 ? 1 : -1) * (0.5 + a * 0.25); }); }
  }
  debug() { return { type: 'Hare', x: this.x, state: this.state }; }
}

export class Fox extends Runner {
  constructor(scene, level, def) {
    super(scene, level, 'fox', def.xs[0], -0.72); this.def = def; this.at = 0; this.t = 0; this.state = 'hid'; this.v = 0; this.down = 1; this.puff = leaves(scene, 20);
    this.bushes = def.xs.map((x, k) => ({ o: bush(scene, x, this.floor(x) - 0.06, 2.1, -0.5, k % 2), a: 0, v: 0 }));
  }
  update(dt, w) {
    this.puff.update(dt); if (Math.abs(w.x - this.x) > 34) return; this.t += dt; const d = Math.abs(w.x - this.x), still = w.reduced, xs = this.def.xs; let walk = 0;
    for (const b of this.bushes) { b.v += (-90 * b.a - 7 * b.v) * dt; b.a += b.v * dt; b.o.rotation.z = still ? 0 : b.a; }
    if (this.state === 'hid') {
      if (!still && d < 12 && this.t % 1.6 < dt) this.bushes[this.at].v += 1.1;                                      // it cannot keep still
      if (d < 1.7 && Math.abs(w.y - this.floor()) < 3) {
        this.bushes[this.at].v += 4; this.puff.puff(this.x, this.floor() + 1, 9); this.p.talk = 1; this.hop(7); w.audio.yip(this.at); this.at++; this.state = this.at < xs.length ? 'out' : 'found';
        if (this.state === 'found') { this.p.talk = 2.4; w.audio.friend(); w.paper(this.x, this.floor() + 1.6, 40, 1); this.dir = 1; }
      }
    } else if (this.state === 'out') {
      this.down = near(this.down, 0, dt * 5); this.dir = 1; this.v = near(this.v, 11, 26 * dt); walk = 3.4; this.x = Math.min(xs[this.at], this.x + this.v * dt); if (this.h <= 0) this.hop(2.6);
      if (this.x >= xs[this.at]) { this.v = 0; this.state = 'hid'; this.t = 0.8; this.bushes[this.at].v += 3; this.puff.puff(this.x, this.floor() + 0.8, 6); }
    } else { this.dir = w.x > this.x ? 1 : -1; this.down = near(this.down, 0, dt * 5); if (!still && d < 5 && this.t % 1.1 < dt) this.hop(4.4); }
    if (this.state === 'hid') { this.down = near(this.down, 1, dt * 6); this.dir = 1; }
    this.p.g.position.z = -0.72 + (this.state === 'found' ? 0.42 : 0) * (1 - this.down);
    this.place(dt, { walk, nod: 0.5 * this.down, still }); this.p.g.position.y -= 0.42 * this.down;                 // crouching: only the tail shows
    if (this.down > 0.5 && !still) this.p.tail.rotation.z = Math.sin(this.t * 5) * 0.3;
  }
  debug() { return { type: 'Fox', x: this.x, at: this.at, state: this.state }; }
}

export class Squirrel extends Runner {
  constructor(scene, level, def) {
    super(scene, level, 'squirrel', def.x, -0.35, 1.25); this.def = def; this.t = 0; this.state = 'sit'; this.dir = -1; this.thrown = 0;
    this.cones = Array.from({ length: 7 }, (_, k) => { const m = piece('forest_cast', 'squirrelGift', 0.42 + (k % 3) * 0.06); m.visible = false; scene.add(m); return { m, t: 9 }; });
    this.hold = piece('forest_cast', 'squirrelGift', 0.4); this.hold.position.set(0.44, 0.12, 0.2); this.p.it.add(this.hold);
  }
  floor() { return this.def.y; }
  update(dt, w) {
    for (const c of this.cones) {
      if (c.t > 2.4) continue; c.t += dt; c.vy -= 22 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vx * dt * 2.4; const f = Math.max(GROUND, this.level.groundTop(c.x, c.y + 0.3)) + 0.18;
      if (c.y < f && c.vy < 0) { c.y = f; if (c.vy < -3) w.audio._blip(300 + Math.random() * 120, 0.04, 'triangle', 0.05, 0.7); c.vy *= -0.42; c.vx *= 0.7; }
      c.m.position.set(c.x, c.y, 0.5); c.m.rotation.z = -c.r; c.m.scale.setScalar(Math.max(0.01, Math.min(1, (2.4 - c.t) * 4))); c.m.visible = c.t < 2.4;
    }
    if (Math.abs(w.x - this.x) > 30) return; this.t += dt; const d = Math.hypot(w.x - this.x, w.y - this.def.y), still = w.reduced; let walk = 0;
    if (this.state === 'sit') { this.dir = w.x > this.x ? 1 : -1; if (d < 3.4) { this.state = 'throw'; this.t = 0; this.n = 0; this.p.talk = 1.2; this.hold.visible = false; w.audio.yip(4); this.hop(4); } }
    else if (this.state === 'throw') {
      if (this.n < 7 && this.t > this.n * 0.09) { const c = this.cones[this.n++]; Object.assign(c, { t: 0, x: this.x, y: this.def.y + 1.1, vx: rnd(-3.6, 3.6), vy: rnd(7, 10.5), r: rnd(0, 6) }); this.thrown++; }
      if (this.t > 1) { this.state = 'go'; this.dir = this.def.to > this.x ? 1 : -1; }
    } else if (this.state === 'go') { walk = 4; this.x = near(this.x, this.def.to, 6.5 * dt); if (this.h <= 0) this.hop(2.4); if (this.x === this.def.to) this.state = 'there'; }
    else { this.dir = w.x > this.x ? 1 : -1; if (!still && d < 6 && this.t % 1.3 < dt) this.hop(3); }
    this.place(dt, { walk, still });
  }
  debug() { return { type: 'Squirrel', x: this.x, state: this.state, thrown: this.thrown }; }
}

export class Badger extends Runner {
  constructor(scene, level, def) {
    super(scene, level, def.how ? TOYS[def.how]() : 'badger', def.x, -0.42); this.t = 0; this.met = 0; this.up = 0; this.dir = -1;
    if (def.how) this.heap = molehill(scene, def.x, GROUND); else { this.heap = piece('forest_cast', 'badgerGift', 1.5, 0.5, 0.95); this.heap.position.set(def.x + 1.35, GROUND, -0.25); scene.add(this.heap); }
    this.soil = new Fluff(scene, bit(new THREE.CircleGeometry(0.11, 5), ['#7a4b2c', '#94603a', '#5d3821']), 24);
  }
  update(dt, w) {
    this.soil.update(dt); if (Math.abs(w.x - this.x) > 30) return; this.t += dt; const d = Math.abs(w.x - this.x), still = w.reduced, digs = d > 3 || w.y > GROUND + 4;
    this.up = near(this.up, digs ? 0 : 1, dt * 4);
    if (digs && !still && this.t % 0.34 < dt && d < 14) this.soil.puff(this.x + (this.heap.isGroup && this.p.voice ? 0 : 0.95), GROUND + 0.3, 2, 0.8);
    if (!digs && !this.hi) { this.hi = true; this.met++; this.p.talk = 1.1; if (this.p.voice) this.p.voice.hit(w.audio); else { this.hop(5); w.audio.growl(); } w.audio.found(1); this.soil.puff(this.x + 0.6, GROUND + 0.6, 10); } else if (d > 8) this.hi = false;
    this.dir = digs ? 1 : w.x > this.x ? 1 : -1;
    this.place(dt, { walk: 0, nod: digs ? 0.55 : -0.05, still }, digs && !still && !this.p.voice ? -0.2 + Math.sin(this.t * 18) * 0.02 : 0);
    if (digs && !still && !this.p.voice) { const a = Math.sin(this.t * 18); this.p.legs[1].rotation.z = 0.5 + a * 0.5; this.p.legs[3].rotation.z = 0.5 - a * 0.5; }
  }
  debug() { return { type: 'Badger', x: this.x, met: this.met }; }
}
export const WOODS = { Moose, Bear, Hare, Fox, Squirrel, Badger };
