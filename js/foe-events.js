// EERI: WHAT THE CRAFT BOX GANG DO: the pile, the snapper, the cloud and whoever throws. The data is
// js/foe-parts.js and what they are made of js/foe-cast.js. The house rules hold: everything says so
// first, nobody is ever lost for good, and nothing comes after him.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=142';
import { pilePiece, snapJaw, puffCloud, Face } from './foe-cast.js?v=142';
import { FolkPuppet } from './folk-cast.js?v=142';
import { piece } from './farm-cast.js?v=142';
import { Fluff, bit } from './farm-events.js?v=142';
import { R } from './ball.js?v=142';
import { GROUND } from './parts.js?v=142';
import { PILE, SNAP, PUFF, THROW } from './foe-parts.js?v=142';

const { sin, cos, PI, max, min, abs, sign, random, hypot } = Math, clamp = (v, a, b) => max(a, min(b, v)), ease = (v, to, k) => v + (to - v) * min(1, k), rnd = (a, b) => a + random() * (b - a);
const quiet = (o) => { o.userData.noShadow = true; return o; }, HW = 0.2, TALL = 1.2;
/** whoever is on his own two feet */
const afoot = (w) => (w.mode === 'foot' ? [w.player, w.other] : [w.other]).filter((p) => p && !p.cart);
const hurt = (w, p, x) => { if (p === w.player ? w.struck(x) : p.struck(x)) { w.audio.splat(); w.shake?.(0.7); return true; } return false; };
/** the ball, while it is in the air */
const ball = (w) => (w.toy?.flying ? w.toy : null);
const nuts = (scene) => new Fluff(scene, bit(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 6).rotateX(PI / 2), ['#ffd23f', '#ffc21f', '#ffe27a']), 18);
/** a present: `n` bolts for the purse, one ping each */
const gift = (w, gold, x, y, n) => { w.gift?.(n); gold.puff(x, y, w.reduced ? 2 : n + 2, 0.9); for (let k = 0; k < n; k++) setTimeout(() => w.audio.bolt?.(k), 60 + k * 70); };

// ---- the pile ---------------------------------------------------------------------------
export class Pile {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x, y: GROUND, t: def.c0 * 0.7 % 3, way: -1, off: 0, count: 0, s: 1, v: 0 }); const g = this.group = new THREE.Group(); scene.add(g); this.was = new Map();
    this.all = Array.from({ length: def.n }, (_, k) => { const p = pilePiece(level.world, k, k === def.n - 1); g.add(p.g); return Object.assign(p, { k, on: true, y: 0, dy: 0, a: 0, home: 0 }); }); let y = 0; for (const p of this.all) { p.home = p.y = y; y += p.h; }
    this.gold = nuts(scene); this.top = y;
  }
  get up() { return this.all.filter((p) => p.on); }
  get aim() { const u = this.up; if (!u.length || this.off) return null; const p = u[u.length - 1]; return { x: this.x, y: this.y + p.y + p.h / 2, r: 8, what: 'robot', quiet: true }; }

  /** `p` leaves the pile, away from where he came from */
  hop(p, w, from, give = true) {
    p.on = false; this.count++; Object.assign(p, { fx: this.x, fy: this.y + p.y, vx: (this.x >= from ? 1 : -1) * rnd(1.6, 2.6), vy: 8.5, ft: 0, rest: null }); const left = this.up; this.v -= 6; let y = 0; for (const q of left) { q.home = y; y += q.h; } this.top = y;
    w.audio._blip([330, 440, 554, 660][min(3, this.all.length - left.length)], 0.2, 'triangle', 0.16, 1.25); if (give) gift(w, this.gold, this.x, this.y + y + 0.5, left.length ? 2 : 5); if (!left.length) { this.off = 1e-3; w.paper?.(this.x, this.y + 1.2, 26, 0.8); w.audio.friend?.(); }
  }

  update(dt, w) {
    this.gold.update(dt); this.t += dt; const { def } = this, far = abs(w.x - this.x), still = w.reduced; if (far > 34) return;
    // they were only playing: when he has gone they get back on each other's heads
    if (this.off || this.up.length < this.all.length) { if (this.off) this.off += dt; if (far > PILE.back && (this.off > 2 || far > 20)) { this.off = 0; let y = 0; for (const p of this.all) { Object.assign(p, { on: true, home: y, y, dy: 0, a: 0 }); p.g.position.z = 0; p.g.rotation.set(0, 0, 0); p.face.set(0); y += p.h; } this.top = y; } }
    const up = this.up, n = up.length;
    if (n) {
      // a shuffle: a small hop, a stop, a small hop
      const beat = (this.t * 1.5) % 1, move = beat < 0.55; if (move) this.x += this.way * PILE.walk * 1.8 * dt; if (this.x < def.c0 + 0.5) this.way = 1; if (this.x > def.c1 + 0.5) this.way = -1; const lift = move ? sin(beat / 0.55 * PI) * 0.13 : 0;
      const h = min(dt, 0.03); this.v += ((1 - this.s) * 240 - this.v * 12) * h; this.s = clamp(this.s + this.v * h, 0.7, 1.2);
      up.forEach((p, k) => { p.y = p.y > p.home ? max(p.home, p.y - (p.dy += 26 * dt) * dt) : p.home; if (p.y === p.home) { if (p.dy > 1) this.v -= 1.5; p.dy = 0; }
        const sway = still ? 0 : sin(this.t * 2.6 - k * 0.55) * (0.02 + 0.055 * k * k * 0.6 + k * 0.03); p.ox = sway; p.g.position.set(this.x + sway, this.y + (p.y + lift * (1 + k * 0.35)) * this.s, 0); p.g.rotation.z = -sway * 0.55; p.g.scale.set(1 + (1 - this.s) * 0.5, this.s, 1 + (1 - this.s) * 0.5);
        const cross = far < 6 ? 0.7 : 0.1; p.face.look((w.x - this.x) / 3, clamp((w.y + 0.8 - this.y - p.y) / 3, -1, 1)); p.face.set((this.t * 0.31 + k * 0.37) % 1 > 0.96 ? 1 : 0, cross * (k === n - 1 ? 0.5 : 1)); p.face.mood(far < 5 ? (k === n - 1 ? 'smile' : k ? 'flat' : 'cross') : 'smile'); });
      this.touch(w, up);
    }
    for (const p of this.all) if (!p.on) this.roll(p, dt, w);
    for (const p of this.all) if (p.flag) { p.flag.rotation.y = still ? 0.3 : sin(this.t * 5) * 0.5; }
  }

  touch(w, up) {
    const top = this.y + this.top, x = this.x + (up[up.length - 1].ox || 0);
    for (const p of afoot(w)) {
      const was = this.was.get(p) ?? p.y; this.was.set(p, p.y); const d = abs(p.x - x);
      if (p.vy < 0 && d < PILE.hw + 0.25 && was >= top - 0.35 && p.y <= top + 0.08) { p.y = top + 0.02; p.bounce(); this.was.set(p, p.y); w.audio.boing(); w.shake?.(0.25); this.hop(up[up.length - 1], w, p.x); return; }
      if (d < PILE.r + HW && p.y < top - 0.3 && p.y + TALL > this.y + 0.05) hurt(w, p, this.x);
    }
    const b = ball(w); if (b && abs(b.x - this.x) < 0.5 + R && b.y + R > this.y && b.y < top + 0.1) { const hit = up.reduce((a, q) => (abs(this.y + q.y + q.h / 2 - b.y - R) < abs(this.y + a.y + a.h / 2 - b.y - R) ? q : a)); this.hop(hit, w, b.x - sign(b.vx || 1)); b.knock(); w.audio.thunk?.(); return; }
    // a machine comes through: all of them at once
    if (w.movers?.some((m) => m.heavy && abs(m.x - this.x) < (m.hw || 1) + 0.5 && abs((m.y ?? this.y) - this.y) < 2)) for (const q of up) this.hop(q, w, w.x);
  }

  /** off he goes: over, a bounce, and then he sits at the back of the lane with his eyes going round */
  roll(p, dt, w) {
    p.ft += dt; if (p.rest === null) {
      p.vy -= 26 * dt; p.fx += p.vx * dt; p.fy += p.vy * dt; p.a -= p.vx * dt * 2.4; p.z = max(-1.5, (p.z || 0) - dt * 2.6); if (p.fy < this.y && p.vy < 0) { p.fy = this.y; p.vy *= -0.42; p.vx *= 0.6; if (p.vy < 1.4) { p.rest = 0; } else w.audio.thock?.(); }
      p.g.position.set(p.fx, p.fy + 0.28 - cos(p.a) * 0.28, p.z); p.g.rotation.z = p.a; p.face.set(1); return;
    }
    p.rest += dt; const a = Math.round(p.a / (PI * 2)) * PI * 2; p.a = ease(p.a, a, dt * 7); p.g.rotation.z = p.a + (w.reduced ? 0 : sin(p.rest * 9) * 0.12 * Math.exp(-p.rest * 0.8)); p.g.position.set(p.fx, this.y, p.z); p.g.scale.set(1, 1, 1);
    p.face.mood(p.rest < 2.4 ? 'oh' : 'smile'); p.face.set(p.rest > 2.4 && (p.rest * 0.4 + p.k * 0.3) % 1 > 0.93 ? 1 : 0, -0.6); if (p.rest < 2.4 && !w.reduced) p.face.look(cos(p.rest * 11), sin(p.rest * 11)); else p.face.look((w.x - p.fx) / 3, 0.2);
  }
  debug() { return { type: 'Pile', x: +this.x.toFixed(2), left: this.up.length, count: this.count, top: +(this.y + this.top).toFixed(2) }; }
}

// ---- the snapper ------------------------------------------------------------------------
export class Snapper {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, y: GROUND, st: 'nap', t: 0, T: def.x * 1.3, jaw: 0, flung: 0, bit: 0, fed: 0, s: 1, v: 0, held: 0 }); const J = this.j = snapJaw(level.world); J.g.position.set(def.x, GROUND, -0.6); scene.add(J.g); J.open(0); this.gold = nuts(scene);
    const me = this; this.deck = { vx: 0, vy: 0, x: def.x, get y() { return me.lidY; }, top: () => me.lidY, overlaps: (px, hw) => me.jaw < 0.12 && abs(px - me.x) < SNAP.hw + hw * 0.6 }; level.platforms.push(this.deck);
    const z = this.zed = new THREE.Group(); scene.add(z); this.bubble = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), craftMat('#d9f1ff', null, { transparent: true, opacity: 0.75, emissive: '#d9f1ff', emissiveIntensity: 0.4 }))); z.add(this.bubble);
  }
  get lidY() { return this.y + SNAP.high * this.s; }
  get aim() { return this.st === 'full' ? null : { x: this.x - 0.3, y: this.y + 0.8, z: -0.35, r: 8, what: 'robot', quiet: true }; }
  go(st) { this.st = st; this.t = 0; }

  update(dt, w) {
    this.gold.update(dt); const far = abs(w.x - this.x); if (far > 30) { this.go('nap'); this.jaw = 0; this.j.open(0); return; } this.t += dt; this.T += dt; const still = w.reduced, who = afoot(w), J = this.j, near = who.some((p) => abs(p.x - this.x) < SNAP.near && abs(p.y - this.y) < 4), up = who.find((p) => p.carrier === this.deck); let want = 0, shake = 0;
    // a machine rolls over it, or is parked on it: flat as a pancake, and up again behind it
    this.flat = [w.exc, ...(w.movers || []).filter((m) => m.heavy)].some((m) => m && abs(m.x - this.x) < (m.hw || 1) + 0.9 && abs((m.y ?? this.y) - this.y) < 2); if (this.flat) { if (this.st !== 'nap') this.go('nap'); this.t = 0; }
    // somebody on the lid: it thinks about it, and up he goes
    if (up && this.st !== 'full') { this.held += dt; shake = 1; if (this.held > SNAP.wait) { this.held = 0; for (const p of who) if (p.carrier === this.deck) { Object.assign(p, { vy: SNAP.up, cutJump: false, justBounced: true, grounded: false, carrier: null, falls: 0 }); p.kid?.actor?.flung(); } this.flung++; this.go('fling'); this.jaw = 0.6; w.audio.boing(); w.audio._blip(240, 0.4, 'triangle', 0.18, 2.6); w.dust?.('dust', this.x, this.y + 1, 0.5); } } else this.held = 0;
    if (this.st === 'nap') { if (near && !up && !this.flat) this.go('stir'); }
    else if (this.st === 'stir') { shake = 0.35 + this.t / SNAP.tell * 0.65; if (this.t % 0.26 < dt) w.audio._blip(150 + this.t * 60, 0.05, 'square', 0.05); if (!up && this.t > SNAP.tell) { this.go('open'); w.audio.squeak?.(1.2); } }
    else if (this.st === 'open') { want = 1; if (this.t > SNAP.open) { this.go('shut'); w.audio.thunk?.(); w.audio._noise(0.06, 0.2, 1500, 1); this.v -= 5; w.shake?.(far < 5 ? 0.2 : 0); } }
    else if (this.st === 'fling') { want = this.t < 0.35 ? 0.5 : 0; if (this.t > 1.6) this.go('nap'); }
    else if (this.st === 'shut') { if (this.t > SNAP.shut) this.go(near ? 'stir' : 'nap'); }
    else if (this.st === 'full') { want = this.t > 1.5 && this.t < 1.9 ? 0.45 : 0; if (this.t > 1.5 && !this.burp) { this.burp = true; w.audio._blip(95, 0.35, 'sawtooth', 0.12, 0.7); gift(w, this.gold, this.x - 0.7, this.y + 0.9, 5); } if (this.t > 6) { this.burp = false; this.go('nap'); } }
    this.jaw = want > this.jaw ? min(want, this.jaw + dt * 6) : max(want, this.jaw - dt * 11); J.open(this.jaw);
    // the mouth: only while it is open, and only on the side it opens to
    if ((this.st === 'open' || this.st === 'shut') && this.jaw > 0.25) for (const p of who) if (p.x > this.x - 1.15 - HW && p.x < this.x + 0.5 && p.y < this.y + 1.35 && hurt(w, p, this.x)) this.bit++;
    const b = ball(w); if (b && this.st !== 'full' && abs(b.x - this.x) < 1 + R && b.y < this.y + (this.jaw > 0.3 ? 2 : 1.1)) { b.pocket?.(); this.fed++; this.burp = false; this.go('full'); w.audio._blip(260, 0.16, 'sine', 0.2, 0.4); w.audio.chuff?.(0.6); }
    this.pose(dt, w, shake * (still ? 0.3 : 1), near);
  }

  pose(dt, w, shake, near) {
    const J = this.j, h = min(dt, 0.03), nap = this.st === 'nap', full = this.st === 'full', munch = full && this.t < 1.4, still = w.reduced; this.v += (((this.flat ? 0.3 : 1) - this.s) * 220 - this.v * 11) * h; this.s = clamp(this.s + this.v * h, this.flat || this.s < 0.72 ? 0.28 : 0.72, 1.25);
    const breath = still ? 0 : nap ? sin(this.T * 2) * 0.022 : munch ? sin(this.T * 22) * 0.05 : 0, s = this.s + breath; J.g.scale.set(1 + (1 - s) * 0.4, s, 1); J.g.rotation.z = sin(this.T * 46) * 0.022 * shake; J.g.position.x = this.x + sin(this.T * 39) * 0.03 * shake; if (this.jaw < 0.05) { const l = shake * abs(sin(this.T * 17)) * 0.05 + (munch ? abs(sin(this.T * 11)) * 0.09 : 0); if (l) J.open(l); }
    const shut = nap || (full && this.t > 0.2 && !(this.t > 1.5 && this.t < 2)); J.face.set(shut ? 1 : (this.T * 0.3) % 1 > 0.96 ? 1 : 0, this.st === 'open' || this.st === 'stir' ? 0.9 : 0.2); J.face.look((w.x - this.x) / 2.5, clamp((w.y - this.y) / 3, -1, 1)); J.tongue.rotation.z = still ? 0 : sin(this.T * 9) * 0.1 * this.jaw;
    // it is only asleep: a bubble at its nose says so
    const k = nap ? 0.55 + sin(this.T * 2) * 0.45 : 0; this.bubble.visible = k > 0.08; this.bubble.scale.setScalar(max(0.01, k)); this.zed.position.set(this.x - 0.62 - k * 0.1, this.y + 0.62 + k * 0.1, 0.05);
  }
  debug() { return { type: 'Snapper', x: this.x, st: this.st, jaw: +this.jaw.toFixed(2), flung: this.flung, bit: this.bit, fed: this.fed, top: this.lidY }; }
}

// ---- the cloud --------------------------------------------------------------------------
export class Puffer {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x, y: GROUND + def.up, st: 'look', t: 0, T: def.x, k: 0, blow: 0, pushed: 0, sat: 0, popped: 0, s: 1, v: 0, ox: 0, oy: 0, a: 0, size: 1 }); this.was = new Map(); const C = this.c = puffCloud(level.world); scene.add(C.g); this.gold = nuts(scene);
    const g = this.string = quiet(craftBox(0.045, 14, 0.045, craftMat('#f3e2b8', 'felt'))); scene.add(g);
    // the wind: curls of white paper
    const paper = craftMat(level.world === 'nightshift' ? '#c9d2ff' : '#ffffff', null, { transparent: true, opacity: 0.85, emissive: '#ffffff', emissiveIntensity: level.world === 'nightshift' ? 0.15 : 0.35, side: THREE.DoubleSide });
    const geos = [0.9, 1.4, 0.6].map((l, j) => { const c = new THREE.CatmullRomCurve3([[0, 0], [-l * 0.5, 0.07], [-l, 0], ...(j % 2 ? [[-l - 0.2, 0.12], [-l - 0.08, 0.26], [-l + 0.06, 0.16]] : [])].map(([x, y]) => new THREE.Vector3(x, y, 0))); return new THREE.TubeGeometry(c, 20, 0.035, 5); });
    this.curls = Array.from({ length: 11 }, (_, k) => { const m = quiet(new THREE.Mesh(geos[k % 3], paper)); m.visible = false; scene.add(m); return { m, u: k / 11, lane: (k * 0.37) % 1, z: (k % 3) * 0.35 - 0.2 }; });
  }
  get aim() { return this.st === 'fly' || this.st === 'gone' ? null : { x: this.x, y: this.y, z: 0.1, r: 8, what: 'robot', quiet: true }; }
  go(st) { this.st = st; this.t = 0; }
  /** how hard it blows on somebody there: 0…1 */
  wind(p) { const d = this.x - 0.6 - p.x; if (this.st !== 'blow' || d < 0 || d > PUFF.len || p.y > this.y + 0.9) return 0; return this.blow * min(1, (PUFF.len - d) / 1.6); }

  update(dt, w) {
    this.gold.update(dt); const far = abs(w.x - this.x), still = w.reduced, C = this.c; if (far > 32) { if (this.st !== 'look') { this.go('look'); this.size = 1; } for (const q of this.curls) q.m.visible = false; return; }
    this.t += dt; this.T += dt; const air = this.st !== 'fly' && this.st !== 'gone', who = afoot(w), heard = far < 11;
    if (this.st === 'look' && this.t > PUFF.look) { this.go('in'); if (heard) w.audio._noise(1, 0.05, 700, 2); }
    else if (this.st === 'in' && this.t > PUFF.tell) { this.go('blow'); if (heard) { w.audio._noise(1.4, 0.16, 520, 0.7); w.audio._noise(1.2, 0.07, 1500, 1.4); } }
    else if (this.st === 'blow' && this.t > PUFF.blow) this.go('pant');
    else if (this.st === 'pant' && this.t > PUFF.pant) this.go('look');
    this.k = ease(this.k, this.st === 'in' ? min(1, this.t / PUFF.tell * 1.1) : 0, dt * 9); this.blow = ease(this.blow, this.st === 'blow' && this.t < PUFF.blow - 0.2 ? 1 : 0, dt * 8);
    // back he goes: it is a push and not a wall, and running gets through it
    for (const p of who) { const f = this.wind(p); if (f > 0.02 && !p.climbing) { const x0 = p.x; p.x = this.level.moveX(p.box(), -PUFF.push * f * dt * (p.grounded ? 1 : 1.15)).x; this.pushed += x0 - p.x; if (random() < dt * 9 && !still) w.dust?.('dust', p.x, p.y + 0.1, 0.25); } }
    // its back is the softest bed there is
    if (air) for (const p of who) { const top = this.y + PUFF.top, was = this.was.get(p) ?? p.y; this.was.set(p, p.y); if (p.vy <= 0 && !p.grounded && abs(p.x - this.x) < PUFF.hw + 0.2 && was >= top - 0.3 && p.y <= top + 0.06) { Object.assign(p, { y: top + 0.02, vy: PUFF.up, cutJump: false, justBounced: true, falls: 0 }); p.kid?.actor?.flung(); this.was.set(p, p.y); this.v -= 9; this.sat++; w.audio.boing(); w.audio.squeak?.(0.7); w.paper?.(this.x, top, 8, 0.4); if (this.st === 'blow' || this.st === 'in') this.go('pant'); } }
    // hit, it goes off like a balloon somebody let go of
    const b = ball(w); if (air && b && hypot(b.x - this.x, b.y + R - this.y) < 1.05 + R) { b.knock(); this.popped++; this.go('fly'); w.audio._blip(520, 0.9, 'sawtooth', 0.09, 0.35); w.audio._noise(0.8, 0.14, 1900, 2); gift(w, this.gold, this.x, this.y, 5); this.vx = sign(b.vx || 1) * -3; }
    if (this.st === 'fly') { const u = this.t; this.ox += (sin(u * 9) * 9 + (this.vx || 0)) * dt; this.oy += (3.6 + cos(u * 12) * 5) * dt; this.a += dt * 14; this.size = max(0.02, 1 - u / 1.7); if (u > 1.7) this.go('gone'); }
    if (this.st === 'gone') { this.size = 0; this.ox = this.oy = this.a = 0; if (this.t > 7 && far > 4) { this.go('look'); w.audio._blip(300, 0.3, 'sine', 0.08, 1.8); } } else if (this.st !== 'fly') this.size = min(1, this.size + dt * 1.4);
    this.pose(dt, w, still);
  }

  pose(dt, w, still) {
    const C = this.c, h = min(dt, 0.03); this.v += ((1 - this.s) * 170 - this.v * 8) * h; this.s = clamp(this.s + this.v * h, 0.6, 1.3); const bob = still ? 0 : sin(this.T * 1.5) * 0.1, lean = this.k * 0.14 - this.blow * 0.12, shiver = still ? 0 : this.blow * sin(this.T * 60) * 0.015;
    C.g.visible = this.size > 0.02; C.g.position.set(this.x + this.ox + this.k * 0.18 - this.blow * 0.12, this.y + this.oy + bob + (this.s - 1) * 0.5 + shiver, -0.55); C.g.rotation.z = this.a - lean; C.g.scale.set(this.size * (1 + (1 - this.s) * 0.5), this.size * this.s, this.size); C.puff(this.k, this.blow);
    const tired = this.st === 'pant'; C.face.set(this.st === 'fly' ? 1 : tired && (this.t * 2.4) % 1 > 0.5 ? 0.45 : (this.T * 0.27) % 1 > 0.965 ? 1 : 0, this.k > 0.2 || this.blow > 0.3 ? 0.9 : tired ? -0.9 : 0.1); C.face.look(this.blow > 0.2 || this.k > 0.2 ? -1 : (w.x - this.x) / 3, -0.5);
    const f = still ? 0 : sin(this.T * (this.blow > 0.3 ? 19 : 4)); C.tails.forEach((t, i) => { t.rotation.z = -0.6 + i * 0.35 + this.blow * 0.75 + f * (0.1 + this.blow * 0.12); });
    this.string.visible = this.st !== 'fly' && this.size > 0.3; this.string.position.set(C.g.position.x + 0.1, this.y + bob + 7.6, -0.8);
    const on = this.blow > 0.08; for (const q of this.curls) { q.u += dt * (1.15 + q.lane * 0.5); if (q.u > 1) { q.u -= 1; q.lane = (q.lane + 0.61) % 1; } const u = q.u; q.m.visible = on && !(still && q.z > 0); if (!on) continue; const y0 = this.y - 0.3; q.m.position.set(this.x - 1 - u * PUFF.len * 0.95, y0 + (GROUND + 0.35 + q.lane * (this.def.up + 0.5) - y0) * min(1, u * 1.7), q.z); q.m.scale.setScalar(max(0.01, sin(u * PI) * this.blow)); q.m.rotation.z = sin(u * 9 + q.lane * 6) * 0.14; }
  }
  debug() { return { type: 'Puffer', x: this.x, st: this.st, blow: +this.blow.toFixed(2), pushed: +this.pushed.toFixed(2), sat: this.sat, popped: this.popped, top: +(this.y + PUFF.top).toFixed(2) }; }
}

// ---- whoever throws ---------------------------------------------------------------------
// who it is, what is in his hand, what it leaves behind, and what he hides behind
const lump = (c, r, geo) => () => { const o = new THREE.Group(), m = quiet(new THREE.Mesh(geo ? geo() : new THREE.IcosahedronGeometry(r, 1), craftMat(c, 'felt', { emissive: c, emissiveIntensity: 0.12 }))); o.add(m); return o; };
const egg = () => { const o = new THREE.SphereGeometry(0.25, 18, 14); o.scale(0.82, 1.1, 0.82); return o; };
const cone = () => new THREE.ConeGeometry(0.2, 0.52, 9, 1);
const GANG = {
  groundworks: { who: 'mole', make: lump('#8a5a34', 0.27), mark: '#8a5a34', cover: 'heap', lift: 0.05 }, pipeworks: { who: 'frog', make: lump('#38a7e0', 0.28, () => new THREE.SphereGeometry(0.28, 18, 14)), mark: '#59c3ee', cover: 'drum', lift: 0.62 },
  farm: { who: 'crow', make: lump('#fff6e2', 0.25, egg), mark: '#fff6e2', yolk: '#ffc02e', cover: 'bale', lift: -0.35 }, grove: { who: 'beaver', make: lump('#9a6238', 0.25, cone), mark: '#9a6238', cover: 'bush', lift: 0.1 },
  nightshift: { who: 'moth', make: lump('#f5f1e4', 0.26, () => new THREE.DodecahedronGeometry(0.27, 0)), mark: '#f5f1e4', cover: 'crate', lift: 0.1 }, yard: { who: 'paint', make: lump('#ff6fae', 0.27, () => new THREE.SphereGeometry(0.27, 16, 12)), mark: '#ff6fae', cover: 'block', lift: 0.55 },
};
const COVER = {
  heap(g) { const m = craftMat('#a8713f', 'felt'), d = craftMat('#8a5a34', 'felt'); for (const [x, y, r, sy, c] of [[-0.75, 0.05, 0.72, 0.8, d], [0.7, 0, 0.78, 0.8, d], [0, 0.1, 0.95, 0.88, m], [-1.25, -0.05, 0.42, 0.8, m], [1.3, -0.05, 0.4, 0.8, m]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 14), c); o.position.set(x, y, 0.35); o.scale.set(1, sy, 0.5); g.add(o); } },
  drum(g) { const m = craftMat('#2f8fb8', 'felt', { emissive: '#2f8fb8', emissiveIntensity: 0.08 }), r = craftMat('#ffd23f', 'felt'); for (const x of [-0.62, 0.62]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.05, 26), m); o.position.set(x, 0.52, 0.4); o.scale.z = 0.7; g.add(o); for (const y of [0.28, 0.76]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 0.09, 26), r); t.position.set(x, y, 0.4); t.scale.z = 0.7; g.add(t); } } },
  bale(g) { const o = piece('farm_cast3', 'balePair', 2.75, 0.5, 1); o.position.z = 0.74; const b = craftBox(2.45, 0.9, 0.6, craftMat('#c99a35', 'felt')); b.position.set(0, 0.46, 0.35); g.add(b, o); },
  bush(g) { for (const [x, y, r, c] of [[-0.95, 0.38, 0.6, '#4f9440'], [0.95, 0.4, 0.62, '#4f9440'], [-0.35, 0.55, 0.68, '#6bb04f'], [0.4, 0.5, 0.66, '#5fa347']]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 14), craftMat(c, 'felt')); o.position.set(x, y, 0.35); o.scale.z = 0.5; g.add(o); } const red = craftMat('#e2463b', 'felt'); for (const [x, y] of [[-0.9, 0.62], [-0.2, 0.82], [0.5, 0.7], [0.95, 0.42], [-0.5, 0.35], [0.15, 0.3]]) { const o = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), red)); o.position.set(x, y, 0.72); g.add(o); } },
  crate(g) { const m = craftMat('#c98f55', 'card', { emissive: '#c98f55', emissiveIntensity: 0.1 }), t = craftMat('#fbe7b4', 'card', { emissive: '#fbe7b4', emissiveIntensity: 0.1 }); for (const [x, w, h, r] of [[-0.62, 1.2, 0.98, 0.05], [0.62, 1.1, 1.1, -0.06]]) { const o = craftBox(w, h, 0.7, m); o.position.set(x, h / 2, 0.35); o.rotation.y = r; g.add(o); const s = quiet(craftBox(0.18, h + 0.01, 0.72, t)); o.add(s); } },
  block(g) { const m = craftMat('#cfd3d8', 'card'), r = craftMat('#ff8f2e', 'felt'); const s = new THREE.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(1.22, 0.35); s.lineTo(1.12, 1.02); s.lineTo(-1.12, 1.02); s.lineTo(-1.22, 0.35); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }), m); o.position.z = 0.05; g.add(o); for (let k = 0; k < 5; k++) { const q = quiet(craftBox(0.22, 0.4, 0.02, r)); q.position.set(-0.84 + k * 0.42, 0.66, 0.665); q.rotation.z = -0.45; g.add(q); } },
};
export class Thrower {
  constructor(scene, level, def) {
    const K = this.K = GANG[level.world] || GANG.groundworks; Object.assign(this, { def, level, x: def.x, st: 'hide', t: rnd(0, 0.6), T: 0, up: 0, hits: 0, thrown: 0, landed: 0, struck: 0, spin: 0, face: -1 }); const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND - 0.05, THROW.z); scene.add(g); COVER[K.cover](g);
    const p = this.pup = new FolkPuppet(K.who, 1.68); this.body = new THREE.Group(); this.body.position.z = -0.05; this.body.add(p.g); g.add(this.body); this.high = p.foot + p.h * 0.5;
    this.load = K.make(); this.load.scale.setScalar(1.15); scene.add(this.load); this.gold = nuts(scene);
    // where it will come down: a paper ring on the ground
    const ring = this.ring = new THREE.Group(); scene.add(ring); const red = craftMat('#ff4b3e', null, { emissive: '#ff4b3e', emissiveIntensity: 0.5, side: THREE.DoubleSide }), white = craftMat('#ffffff', null, { emissive: '#ffffff', emissiveIntensity: 0.4, side: THREE.DoubleSide }); for (const [a, b, m, y] of [[0.0, 0.86, white, 0], [0.62, 0.86, red, 0.012], [0, 0.3, red, 0.012]]) { const o = quiet(new THREE.Mesh(new THREE.RingGeometry(a, b, 40), m)); o.rotation.x = -PI / 2; o.position.y = y; ring.add(o); } ring.visible = false;
    this.arrow = quiet(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4), red)); this.arrow.rotation.x = PI; ring.add(this.arrow);
    // …and what is left of it
    const s = new THREE.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, r = 0.62 + 0.13 * sin(a * 5 + 1) + 0.08 * sin(a * 3); s[i ? 'lineTo' : 'moveTo'](cos(a) * r * 1.2, sin(a) * r); } this.splat = new THREE.Group(); const f = quiet(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false }), craftMat(K.mark, 'felt', { emissive: K.mark, emissiveIntensity: 0.12 }))); f.rotation.x = -PI / 2; this.splat.add(f); if (K.yolk) { const y = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 8), craftMat(K.yolk, 'felt', { emissive: K.yolk, emissiveIntensity: 0.2 }))); y.scale.y = 0.45; y.position.y = 0.06; this.splat.add(y); } this.splat.visible = false; scene.add(this.splat);
    this.bits = new Fluff(scene, bit(new THREE.CircleGeometry(0.1, 7), [K.mark, K.yolk || K.mark, '#ffffff']), 16);
    // the white flag
    const fl = this.flag = new THREE.Group(); const pole = craftBox(0.07, 1.25, 0.07, craftMat('#c98a4b', 'balsa')); pole.position.y = 0.6; const cloth = this.cloth = quiet(craftBox(0.72, 0.46, 0.03, craftMat('#ffffff', 'felt', { emissive: '#ffffff', emissiveIntensity: 0.25 }))); cloth.position.set(0.38, 1.02, 0); fl.add(pole, cloth); new Face(cloth, 0.62, { gap: 0.17, brow: false }).g.position.set(0, 0.02, 0.02); fl.visible = false; g.add(fl);
  }
  /** his middle, when there is enough of him to hit. The sign says THROW! till he has been hit once; the others have none, since jumping will do */
  get aim() { return this.st === 'done' || this.up < 0.6 || this.st === 'dizzy' ? null : { x: this.x, y: GROUND + 1.75, z: THROW.z, r: 9, what: 'thrower', quiet: this.hits > 0, high: 2.5 }; }
  go(st) { this.st = st; this.t = 0; }

  update(dt, w) {
    this.gold.update(dt); this.bits.update(dt); const far = abs(w.x - this.x), { def } = this, still = w.reduced; if (far > 30) { this.ring.visible = this.load.visible = false; this.air = null; if (this.st !== 'done') this.go('hide'); return; } this.t += dt; this.T += dt;
    const who = afoot(w), mark = who.filter((p) => p.x > def.c0 - 2 && p.x < def.c1 + 3 && abs(p.x - this.x) < THROW.far && p.y < GROUND + 5).sort((a, b) => abs(a.x - this.x) - abs(b.x - this.x))[0];
    if (this.st === 'hide' && this.t > THROW.hide && mark && !this.air) { this.go('peek'); w.audio.folk?.(this.K.who); }
    else if (this.st === 'peek' && this.t > THROW.peek) {
      // he picks a place, and there it stays: where the child is going, or thereabouts
      const p = mark || w.player; this.tx = clamp(p.x + clamp(p.vx, -6, 6) * 0.7, def.c0 + 0.6, def.c1 + 0.4); this.ty = this.level.groundTop(this.tx, GROUND + 1) ?? GROUND; this.face = sign(this.tx - this.x) || -1; this.go('wind'); this.rt = 0; w.audio._blip(880, 0.08, 'square', 0.05); }
    else if (this.st === 'wind' && this.t > THROW.wind) { this.go('throw'); this.thrown++; this.air = { t: 0, x: this.x, y: GROUND + 2.6 }; w.audio.toss?.(); }
    else if (this.st === 'throw' && this.t > 0.5) this.go('hide');
    else if (this.st === 'dizzy' && this.t > (this.hits >= THROW.hits ? 1.5 : 4)) { this.go(this.hits >= THROW.hits ? 'done' : 'hide'); if (this.st === 'done') w.audio.friend?.(); }
    // the ball finds him, all that way back
    const b = ball(w), a = this.aim; if (b && a && hypot(b.x - a.x, b.y + R - a.y) < 1.1 && (b.z ?? 0) < -0.7) { b.knock(); this.hits++; this.go('dizzy'); this.spin = 1; w.audio.gong?.(); w.audio.boing(); w.paper?.(a.x, a.y, 18, 0.7); gift(w, this.gold, a.x, a.y, 5); if (!this.air) this.ring.visible = false; }
    if (this.st === 'wind' || this.air) { this.rt += dt; this.ring.visible = true; const k = min(1, this.rt * 5), u = this.rt / (THROW.wind + THROW.fly); this.ring.position.set(this.tx, this.ty + 0.035, 0.12); this.ring.scale.setScalar(max(0.01, k * (1.12 - u * 0.25 + (still ? 0 : sin(this.rt * 16) * 0.05)))); this.arrow.position.y = 0.55 + (still ? 0 : abs(sin(this.rt * 7)) * 0.22); } else this.ring.visible = false;
    if (this.air) { const q = this.air; q.t += dt; const u = min(1, q.t / THROW.fly); this.load.visible = true; this.load.position.set(q.x + (this.tx - q.x) * u, q.y + (this.ty + 0.15 - q.y) * u + sin(u * PI) * 2.1, THROW.z * (1 - u) + 0.1); this.load.rotation.set(this.T * 5, 0, this.T * 7); this.load.scale.setScalar(1 + sin(u * PI) * 0.25);
      if (u >= 1) { this.air = null; this.load.visible = false; this.landed++; this.splat.visible = true; this.st_ = 0; this.splat.position.set(this.tx, this.ty + 0.01, 0.1); this.splat.rotation.y = this.thrown * 1.3; this.bits.puff(this.tx, this.ty + 0.2, still ? 4 : 10, 0.8); w.audio._noise(0.12, 0.2, 500, 1); w.audio.splat?.(); for (const p of who) if (abs(p.x - this.tx) < THROW.r + HW * 0.5 && p.y < this.ty + 0.85 && hurt(w, p, this.tx)) this.struck++; } }
    else if (this.st === 'peek' || this.st === 'wind') { const l = this.st === 'wind' ? min(1, this.t / THROW.wind) : 0; this.load.visible = this.up > 0.5; this.load.position.set(this.x - this.face * (0.75 + l * 0.2), GROUND + 1.95 + l * 0.45, THROW.z + 0.45); this.load.scale.setScalar(1); } else this.load.visible = false;
    if (this.splat.visible) { this.st_ += dt; const k = min(1, this.st_ * 9), o = clamp(2.8 - this.st_, 0, 1); this.splat.scale.set((0.6 + 0.4 * k) * max(0.01, o), 1, (0.6 + 0.4 * k) * max(0.01, o)); if (o <= 0) this.splat.visible = false; }
    this.pose(dt, w, still);
  }

  pose(dt, w, still) {
    const { pup, st } = this, out = st === 'peek' ? 0.92 : st === 'hide' ? 0 : st === 'done' ? 0.9 : 1, T = this.T; this.up = ease(this.up, out, dt * (out ? 11 : 8)); this.group.visible = true; this.spin = max(0, this.spin - dt * 0.8);
    this.body.visible = this.up > 0.04; this.body.position.y = -2.9 + this.up * (2.9 + this.K.lift) + (still ? 0 : sin(T * 3) * 0.03); const l = st === 'wind' ? min(1, this.t / THROW.wind) : 0, go = st === 'throw' ? max(0, 1 - this.t * 3) : 0;
    this.body.rotation.z = -this.face * (go * 0.5 - l * 0.32) + (st === 'dizzy' && !still ? sin(T * 13) * 0.16 : 0); pup.g.scale.set(this.face * (1 + l * 0.08) * (this.spin > 0.02 ? cos(this.spin * 14) : 1), 1 - l * 0.1 + go * 0.12, 1);
    const p = pup.p, head = pup.many.head ? 'head' : pup.many.body.length > 1 ? 'body' : null; if (head) pup.look(head, st === 'dizzy' || st === 'done' && (T * 0.4) % 1 > 0.92 ? pup.many[head].length - 1 : 0); if (p.lids) pup.show('lids', st === 'dizzy');
    for (const n of ['wing', 'hand', 'arm', 'brush']) if (p[n]) p[n].rotation.z = n === 'wing' ? sin(T * 12) * 0.4 * (still ? 0 : 1) : 0.4 + l * 1.5 - go * 1.6; for (const n of ['farwing', 'farhand']) if (p[n]) p[n].rotation.z = n === 'farwing' ? -sin(T * 12) * 0.35 * (still ? 0 : 1) : -0.5 - l * 0.4;
    this.flag.visible = st === 'done'; if (st === 'done') { this.flag.position.set(0.95, 0.95, 0.5); this.flag.rotation.z = (still ? 0.1 : sin(T * 4.4) * 0.32) - 0.1; this.cloth.rotation.y = still ? 0 : sin(T * 6) * 0.25; }
  }
  debug() { return { type: 'Thrower', x: this.x, st: this.st, up: +this.up.toFixed(2), hits: this.hits, thrown: this.thrown, landed: this.landed, struck: this.struck, at: this.tx ?? null, air: !!this.air }; }
}

export const GANGS = { Pile, Snapper, Puffer, Thrower };
