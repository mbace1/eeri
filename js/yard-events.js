// EERI: who lives in the farm's third level (data: js/yard-parts.js). A horse to ride, a dog
// that fetches the ball, a rooster, and a cow, a goat and a duck who want a barn.
import { Home, Wish } from './homes.js?v=141';
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=141';
import { Puppet, piece } from './farm-cast.js?v=141';
import { Piglets, Fluff, bit } from './farm-events.js?v=141';
import { buildLamp } from './light.js?v=141';
import { Moose } from './forest-events.js?v=141';
import { GROUND } from './parts.js?v=141';
import { MOUNTS } from './harvest-kinds.js?v=141';
import { PALS } from './farm-kinds.js?v=141';

const M = (c, k = 'timber') => craftMat(c, k);
const box = (g, w, h, d, m, x, y, z = 0, r = 0) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); o.rotation.z = r; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const at = (g, n, w, x, y, z) => { const o = piece('farm_cast2', n, w, 0.5, 0.5); o.position.set(x, y, z); g.add(o); return o; };

// ---- the horse ---------------------------------------------------------------------------
export class Horse extends Moose {
  get seatY() { return this.def.how ? 2.2 : 1.98; }
  car(level, g) {
    this.p = this.def.how ? MOUNTS[this.def.how]() : new Puppet('horse'); this.p.g.position.z = 0.3; g.add(this.p.g); this.flag = new THREE.Group(); this.nod = 0;
  }
  stop(scene) {
    super.stop(scene); const g = this.tyres, x = 0.4; for (const o of [...g.children]) g.remove(o);
    // its own trough, and hay in it, and what it jumps on the way there
    for (const q of [-0.8, 0.8]) box(g, 0.14, 0.9, 0.5, M('#a86d3a'), x + q, 0.45, -0.75); box(g, 1.9, 0.5, 0.6, M('#c98a4a'), x, 0.72, -0.75); box(g, 2.0, 0.12, 0.7, M('#fff3d6'), x, 1.0, -0.75);
    for (let k = 0; k < 14; k++) box(g, 0.5, 0.07, 0.1, M(k % 2 ? '#f1c75c' : '#dba63a', 'felt'), x - 0.7 + (k * 0.37) % 1.4, 1.06 + (k % 3) * 0.06, -0.55 + (k % 4) * -0.1, (k * 1.7) % 1.4 - 0.7);
    this.bars = (this.def.fences || []).map((fx) => {
      const f = new THREE.Group(); f.position.set(fx, this.ground(fx), 0); scene.add(f);
      for (const z of [-0.8, 0.85]) { box(f, 0.24, 1.3, 0.24, M('#fff3d6'), 0, 0.65, z); box(f, 0.34, 0.12, 0.34, M('#d9503f'), 0, 1.34, z); }
      const bar = new THREE.Group(); f.add(bar); for (let k = 0; k < 5; k++) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.33, 14), M(k % 2 ? '#fff3d6' : '#d9503f')); o.rotation.x = Math.PI / 2; o.position.set(0, 0.86, -0.66 + k * 0.33); o.castShadow = true; bar.add(o); }
      return { x: fx, bar, t: 9 };
    });
  }
  greet(w) { if (this.p.voice) this.p.voice.hit(w.audio); else w.audio.neigh(); this.p.talk = 0.9; this.p.squash(5); }
  drive(p, dt, input) {
    // it takes a fence by itself, a stride before; a press only takes it higher
    if (this.state === 'ride' && !this.air) for (const b of this.bars) if (b.x - this.x > 0.4 && b.x - this.x < 0.4 + this.v * 0.17) { this.buf = 0.1; this.v = Math.max(this.v, 7.8); b.t = 0; }
    return super.drive(p, dt, input);
  }
  update(dt, w) {
    super.update(dt, w);
    for (const b of this.bars) { const on = w.mode === 'foot' && !w.player.cart && Math.abs(w.x - b.x) < 0.5 && w.y < GROUND + 1.6 && Math.abs(w.vx) > 1; if (on && b.t > 0.8) b.t = 0; b.t += dt; b.bar.rotation.x = w.reduced || b.t > 0.8 ? 0 : Math.sin(b.t * 24) * 0.12 * (1 - b.t / 0.8); }
  }
  debug() { return { ...super.debug(), type: 'Horse' }; }
}

// ---- the dog -----------------------------------------------------------------------------
export class Dog {
  constructor(scene, level, def) {
    this.level = level; const K = this.kind = def.how ? PALS[def.how]() : null; this.p = K ? K.p : new Puppet('dog'); scene.add(this.p.g);      // js/farm-kinds.js
    Object.assign(this, { x: def.x, y: GROUND, vx: 0, vy: 0, dir: -1, met: false, quiet: 0, got: 0, lives: def.home, in: 0 });
    if (def.home) { const who = { goat: 'goat', board: 'hen' }[def.how] || 'dog'; this.house = new Home(scene, def.home, who); this.wish = new Wish(scene, who); }
    this.dust = new Fluff(scene, bit(new THREE.CircleGeometry(0.1, 8), ['#e8d9b8', '#d9c69a']), 14);
  }
  floor(x) { const y = this.level.groundTop(x, Math.max(this.y, GROUND) + 1.2); return y; }
  update(dt, w) {
    const p = w.player, ride = w.mode !== 'foot' && w.exc, X = ride ? w.exc.x : w.x, Y = ride ? w.exc.y : w.y, ball = w.toy, chase = this.met && ball.flying && !ball.at && Math.abs(ball.x - this.x) < 16; this.quiet -= dt; this.busy = (this.busy || 0) - dt; this.dust.update(dt);
    if (!this.met) { this.dir = X > this.x ? 1 : -1; if (Math.abs(X - this.x) < 2.2) { this.met = true; this.bark(w); this.vy = 7; } else if (Math.abs(X - this.x) < 7 && this.quiet < 0) { this.quiet = 2.4; this.bark(w); } }
    // the ball first; then him; and when it is hopelessly behind it takes the short way
    const H = this.lives, back = H && this.met && !chase && (X > H - 5 || this.in);      // its own house: that is as far as it goes
    const by = back ? H - 1.9 : X - Math.sign(X - this.x || 1) * (p.cart ? 3 : ride ? 3.4 : 1.7), goal = chase ? ball.x : back ? by : this.floorNear(by) < GROUND - 1 ? X : by, d = goal - this.x, top = chase ? 15 : Math.min(13.5, 2 + Math.abs(d) * 3.2);
    const want = this.met && Math.abs(d) > (chase ? 0.15 : 0.5) ? Math.sign(d) * top : 0; this.vx += (want - this.vx) * Math.min(1, dt * 9);
    if (back && !this.in && Math.abs(this.x - by) < 0.6) { this.in = 1; this.dir = 1; this.p.talk = 1.6; this.p.squash(6); this.bark(w); w.audio.friend(); this.house.cheer(); w.paper(H, GROUND + 2.6, 50, 1); w.gift?.(10); }
    if (back && !this.in) { this.slow = (this.slow || 0) + dt; if (this.slow > 3.2) { this.slow = 0; this.x = by; this.y = GROUND + 1.6; this.vx = this.vy = 0; } } else this.slow = 0;      // there was a hole in the way: round it, and home
    if (this.met && !back && (Math.abs(X - this.x) > 15 || (Math.abs(Y - this.y) > 6 && this.y <= GROUND && !chase))) { this.lost = (this.lost || 0) + dt; if (this.lost > 1.1 && p.grounded !== false) { this.lost = 0; this.x = X - (p.face || 1) * 11; this.y = Math.max(GROUND, this.floorNear(this.x)) + 0.2; this.vy = 0; } } else this.lost = 0;
    const nx = this.x + this.vx * dt, ahead = this.level.solidCell(Math.floor(nx + Math.sign(this.vx) * 0.5), Math.floor(this.y + 0.4)), floor = this.floor(this.x), land = this.y <= floor + 0.03;
    if (ahead && land && this.vx) this.vy = 12.5;                                              // whatever he can climb, it can jump
    if (!ahead) this.x = nx;
    if (land && this.level.groundTop(this.x + Math.sign(this.vx) * 0.8, this.y + 0.5) < GROUND - 1 && Math.abs(this.vx) > 2) this.vy = 9.5;
    if (chase && land && ball.y - this.y > 0.9 && Math.abs(ball.x - this.x) < 2.2) this.vy = 9.5;
    this.vy -= 30 * dt; this.y += this.vy * dt; if (this.y <= this.floor(this.x) && this.vy <= 0) { const f = this.floor(this.x); if (this.vy < -7) { this.p.squash(3); this.dust.puff(this.x, f + 0.1, 3, 0.5); } this.y = f; this.vy = 0; } if (this.y < 0.9) { this.x = X - (p.face || 1) * 2; if (this.floorNear(this.x) < GROUND - 1) this.x = X; this.y = Math.max(GROUND, this.floorNear(this.x)) + 1; this.vy = 0; }      // down a hole: it is back at his heels
    if (chase && Math.hypot(ball.x - this.x, ball.y - this.y - 0.4) < 0.95 && !(this.busy > 0)) { this.got++; if (this.kind?.has) { this.busy = 0.35; this.kind.has(ball, this, w); } else ball.t = 9; this.bark(w); this.p.squash(5); w.paper(this.x, this.y + 1, 14, 0.5); }
    if (Math.abs(this.vx) > 0.6) this.dir = Math.sign(this.vx); else if (this.met) this.dir = X > this.x ? 1 : -1;
    if (H) { const going = this.met && !this.in; this.house.update(dt, X, going, w.reduced); this.wish.update(dt, this.x, this.y + 1.5 * (this.kind ? 1.15 : 1), going, w.reduced); if (this.in && !w.reduced && Math.abs(X - H) < 12 && land && Math.sin(this.p.t * 1.7) > 0.985) { this.vy = 6; this.p.talk = 0.5; } }
    const g = this.p.g; g.position.set(this.x, this.y, 0.46); g.scale.x = this.dir; g.rotation.z = this.y > floor + 0.2 ? Math.max(-0.4, Math.min(0.4, this.vy * 0.03)) * this.dir : 0;
    this.air = this.y > floor + 0.2; this.kind?.step?.(this, dt, w); if (this.kind?.glide && this.air && this.turn < 6.3) g.rotation.z += this.dir * -this.turn;
    this.p.update(dt, { walk: this.kind?.glide ? 0 : Math.min(3.2, Math.abs(this.vx) * 0.36), nod: this.met || Math.abs(X - this.x) < 7 ? -0.12 : 0.1, still: w.reduced });
    if (this.met && !w.reduced) this.p.tail.rotation.z = Math.sin(this.p.t * 17) * (this.kind?.wag ?? 0.42);
  }
  floorNear(x) { return this.level.groundTop(x, 40); }
  bark(w) { if (this.kind) this.kind.voice(w); else w.audio.bark(); this.p.talk = 0.5; }
  debug() { return { type: 'Dog', x: this.x, y: this.y, met: this.met, got: this.got, home: this.lives, in: !!this.in }; }
}

// ---- the rooster -------------------------------------------------------------------------
export class Rooster {
  constructor(scene, level, def) {
    this.def = def; this.quiet = 0; this.p = new Puppet('rooster'); this.p.g.position.set(def.x, def.y, -0.55); this.p.g.scale.x = -1; scene.add(this.p.g);
    if (def.y > GROUND) { const g = new THREE.Group(); scene.add(g); box(g, 0.3, def.y - GROUND, 0.3, M('#fff3d6'), def.x, GROUND + (def.y - GROUND) / 2, -0.6); box(g, 0.9, 0.14, 0.5, M('#d9503f'), def.x, def.y - 0.05, -0.6); }
  }
  update(dt, w) {
    this.quiet -= dt; const d = Math.abs(w.x - this.def.x); if (d > 30) return;
    if (d < 6 && this.quiet < 0) { this.quiet = 7; this.p.talk = 1.2; this.p.squash(6); w.audio.crow(); }
    this.p.update(dt, { nod: this.p.talk > 0 ? -0.5 : 0, still: w.reduced });
  }
  debug() { return { type: 'Rooster', x: this.def.x }; }
}

// ---- the herd, and the barn they have been waiting for --------------------------------------
const VOICE = { cow: 'moo', goat: 'bleat', duck: 'quack', pig: 'oink' }, SIZE = { cow: 1, goat: 1, duck: 1 };
export class Herd extends Piglets {
  get place() { return 'barn'; }
  get peak() { return GROUND + 12.2; }
  get tall() { return { cow: 2.5, goat: 1.7, duck: 1.4 }; }
  get gap() { return 2.15; }
  get step() { return 15; }
  get reach() { return 5; }
  cast(def, scene) { return def.who.map(([kind, x]) => { const p = new Puppet(kind, SIZE[kind]); p.g.position.set(x, GROUND, 0.42); scene.add(p.g); return { p, kind, x, y: GROUND, state: 'lost', dir: -1, t: 0 }; }); }
  voice(w, q) { w.audio[VOICE[q.kind]](); }
  house(g, X) {
    const G = GROUND, cream = M('#fff3d6'), W = 10.8, T = 5.2, D = 5.6, zb = -1.75; this.open = 0;
    const wall = (w, h, x, y, z = -1.35) => box(g, w, h, 0.16, M('#d8412f', 'ribs'), x, y, z);
    wall((W - D) / 2, T, X - (W + D) / 4, G + T / 2); wall((W - D) / 2, T, X + (W + D) / 4, G + T / 2); wall(D, T - 3.5, X, G + 3.5 + (T - 3.5) / 2);
    // inside: warm, and ready for them
    box(g, D + 0.4, 3.7, 0.08, M('#8a5a34', 'card'), X, G + 1.85, zb); g.add(buildLamp(THREE, { x: X, y: G + 2.2, r: 3.4, colour: '#ffd98a', i: 0.5, z: zb + 0.08 }));
    for (const [x, r] of [[-1.9, 0.62], [-0.8, 0.5], [2.0, 0.7]]) { const o = piece('farm_kit', 'bale', r * 2); o.position.set(X + x, G + r, zb + 0.14); g.add(o); }
    // the front of it, off the art: posts, a lintel, two leaves on hinges, windows, the hay door, a cock on the roof
    for (const q of [-1, 1]) { at(g, 'post', 0.92, X + q * (W / 2 - 0.3), G + 2.62, -1.2).scale.set(1, 1.62, 1); }
    at(g, 'lintel', D + 0.9, X, G + 3.72, -1.14); at(g, 'frill', W + 0.5, X, G + T + 0.02, -1.0).scale.y = 0.55;
    this.leaves = [-1, 1].map((q) => { const h = new THREE.Group(); h.position.set(X + q * D / 2, G, -1.16); g.add(h); const o = piece('farm_cast2', 'leaf', 0, 0, 1, 3.32); const w = D / 2 / (3.32 * 123 / 189); o.scale.x = w; const back = o.clone(); back.scale.z = -1; back.position.z = -0.12; h.add(o, back); h.scale.x = -q; return h; });
    at(g, 'gableB', W + 1.7, X, G + T + 2.42, -1.05); at(g, 'nest', 1.0, X - 2.9, G + T + 1.02, -0.98);
    this.vane = new THREE.Group(); this.vane.position.set(X, G + T + 5.25, -1.1); g.add(this.vane); at(this.vane, 'vane', 1.7, 0, 0.7, 0); this.sign = this.vane;
  }
  update(dt, w) {
    super.update(dt, w); const close = this.home < this.list.length && this.list.some((q) => q.state === 'with' || q.state === 'in' || q.state === 'home') && Math.abs(w.x - this.def.sty) < 13 || this.home > 0 || Math.abs(w.x - this.def.sty) < 5, was = this.open;
    this.open += ((close ? 1 : 0) - this.open) * Math.min(1, dt * 3.4); if (was < 0.1 && this.open >= 0.1) w.audio._blip(120, 0.4, 'sawtooth', 0.04, 1.6);
    this.leaves.forEach((h, k) => { h.rotation.y = (k ? 1 : -1) * this.open * 2.98; }); this.vane.rotation.y = w.reduced ? 0 : Math.sin(performance.now() / 1700) * 0.5 + (this.pt > 0 ? this.pt * 5 : 0);
  }
  debug() { return { type: 'Herd', home: this.home, states: this.list.map((q) => q.state) }; }
}
/** the house is the dog's own business (js/homes.js); this is only the place it stands on */
export class Kennel { constructor(scene, level, def) { this.def = def; } update() {} debug() { return { type: 'Kennel', x: this.def.x }; } }
export const YARD = { Horse, Dog, Rooster, Herd, Kennel };
