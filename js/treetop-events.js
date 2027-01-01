// EERI: a village up in the trees, off the treetop sheet (art PR #39): a mushroom tree to bounce up, a
// bucket on a rope, a treehouse, a rope bridge, a lookout, and a maple seed to come down on.
// The data is js/treetop-parts.js.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=140';
import { buildLamp } from './light.js?v=140';
import { piece } from './farm-cast.js?v=140';
import { Fluff, bit } from './farm-events.js?v=140';
import { GROUND } from './parts.js?v=140';
import { PAL } from './palette.js?v=140';
import { SHROOM, shrooms, PAIL, HOUSE, houseDeck, TOWER, towerDeck, SEED, seedLeaves, sag } from './treetop-parts.js?v=140';

const { sin, cos, PI, max, min, abs, floor, random } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean), soft = (u) => u * u * (3 - 2 * u);
const put = (g, sheet, n, w, x, y, z, px = 0.5, py = 0.5, h = 0) => { const o = piece(sheet, n, w, px, py, h); o.position.set(x, y, z); g.add(o); return o; };
const quiet = (o) => { o.userData.noShadow = true; return o; };
const block = (g, w, h, d, x, y, z, m) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; };
/** a floor to stand on, [from, to, how high] */
const deck = ([a, b, y]) => ({ vx: 0, vy: 0, x: (a + b) / 2, y, top: () => y, overlaps: (px, hw) => px + hw > a && px - hw < b });
const wood = () => craftMat('#c99b62', 'balsa'), bark = () => craftMat('#8a5f3c', 'balsa'), hemp = () => craftMat('#e6d3a8', 'felt');
const LEAF = ['#e8842f', '#f0b429', '#d9573c', '#8cbf4a'];
/** a felt leaf with a point at each end */
const leafGeo = (() => { let g; return () => (g ??= (() => { const s = new THREE.Shape(); s.moveTo(0, -0.3); s.bezierCurveTo(0.3, -0.24, 0.34, 0.08, 0, 0.4); s.bezierCurveTo(-0.34, 0.08, -0.3, -0.24, 0, -0.3); return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }); })()); })();
const leaf = (k) => { const o = new THREE.Group(), m = quiet(new THREE.Mesh(leafGeo(), craftMat(LEAF[k % 4], 'felt'))), rib = quiet(craftBox(0.025, 0.5, 0.05, craftMat('#fff0c8'))); rib.position.set(0, 0, 0.02); o.add(m, rib); return o; };

// ---- the mushroom tree ------------------------------------------------------------------
export class Mushrooms {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.bounced = 0; this.best = 0; this.was = new Map(); const g = this.group = new THREE.Group(), n = def.n, end = GROUND + SHROOM.first + (n - 1) * SHROOM.step; g.position.set(def.x, 0, 0); scene.add(g);
    // a trunk of the forest's own, and an oak's crown over it, behind him
    const tall = end + 1.6 - GROUND, w = 1.7, one = w * 582 / 169; for (let y = 0, k = 0; y < tall; y += one, k++) { const o = put(g, 'trees', 'wood', w, 0, GROUND - 0.1 + y + one / 2, -0.75); if (k % 2) o.scale.y = -1; }
    this.crown = put(g, 'trees', 'oakTop', 8, 0, end + 0.7, -0.85, 0.5, 0.98); put(g, 'trees', 'bush1', 1.35, 1.2, GROUND - 0.05, -0.55, 0.5, 1);
    this.list = shrooms(def.x, n).map(([x, y], k) => { const o = new THREE.Group(), s = k % 2 ? 1 : -1; o.position.set(s * 0.5, y, -0.12); const p = put(o, 'treetop', 'shelf', 2.75, 0, 0, 0, 0, 0.27); p.scale.x = s; g.add(o); return { x, y, o, s, dip: 0, v: 0 }; });
    this.puff = new Fluff(scene, bit(new THREE.CircleGeometry(0.1, 8), ['#fff3dc', '#ffd9b0', '#ff9a5a']), 20);
  }

  update(dt, w) {
    this.puff.update(dt); if (abs(w.x - this.x) > 30) return; const h = min(dt, 0.03);
    if (w.mode === 'foot') for (const p of them(w)) {
      const was = this.was.get(p) ?? 99; this.was.set(p, p.y); if (p.grounded) p.shrooms = 0;
      for (const q of this.list) if (!p.cart && p.vy <= 0 && abs(p.x - q.x) < SHROOM.hw + 0.2 && was >= q.y - 0.06 && was < q.y + 1.2 && p.y <= q.y + 0.04) {
        Object.assign(p, { y: q.y, vy: SHROOM.up, cutJump: false, justBounced: true, grounded: false }); p.kid?.actor?.flung(); this.was.set(p, q.y); q.v = -5; this.bounced++; p.shrooms = (p.shrooms || 0) + 1; this.best = max(this.best, this.list.indexOf(q) + 1);
        this.puff.puff(q.x, q.y, 7, 0.7); w.audio.boing(); w.audio._blip(392 * 2 ** ([0, 4, 7, 12][min(3, this.list.indexOf(q))] / 12), 0.28, 'triangle', 0.13, 1.01); break;
      }
    }
    for (const q of this.list) { q.v += (-190 * q.dip - 9 * q.v) * h; q.dip = clamp(q.dip + q.v * h, -0.35, 0.3); q.o.rotation.z = q.s * q.dip * 0.75; q.o.scale.y = 1 + q.dip * 0.5; }
  }

  debug() { return { type: 'Mushrooms', x: this.x, bounced: this.bounced, best: this.best }; }
}

// ---- the bucket on a rope ---------------------------------------------------------------
export class Pail {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x, y: GROUND, v: 0, state: 'wait', t: 0, rides: 0, pulls: 0, cool: 0, sway: 0, sv: 0, cue: 'heave', from: [0, 0], turned: 0 }); const g = this.group = new THREE.Group(); g.position.set(def.x, 0, 0); scene.add(g);
    // the wheel hangs from the sky, as everything does here, and the rope goes over it
    this.top = def.top + 4.1; const up = quiet(craftBox(0.06, 12, 0.06, hemp())); up.position.set(0, this.top + 7.6, -0.5); g.add(up); this.wheel = put(g, 'treetop', 'wheel', 1.1, 0, this.top + 0.8, -0.42, 0.5, 0.35);
    this.rope = quiet(craftBox(0.13, 1, 0.13, hemp())); g.add(this.rope); this.end = quiet(craftBox(0.1, 1, 0.1, hemp())); g.add(this.end); this.weight = put(g, 'treetop', 'wheel', 0.01, 0, 0, 0); this.weight.visible = false;
    this.sack = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), craftMat('#c9a26a', 'felt'))); this.sack.scale.set(0.9, 1.1, 0.8); g.add(this.sack); const tie = quiet(craftBox(0.34, 0.12, 0.34, craftMat('#a8443a', 'felt'))); tie.position.y = 0.5; this.sack.add(tie);
    const b = this.bucket = new THREE.Group(); g.add(b); const back = quiet(craftBox(1.7, 0.95, 0.08, craftMat('#4a7774', 'balsa'))); back.position.set(0, 0.68, -0.42); b.add(back); put(b, 'treetop', 'bucket', 2.3, 0, -0.08, 0.5, 0.5, 1); this.place(0);
  }

  place(dt, still) {
    const lift = this.y - GROUND, H = 2.3 * 389 / 288, eye = this.y + H - 0.25; this.bucket.position.set(0, this.y, 0); this.bucket.rotation.z = this.sway;
    this.rope.position.set(0, (eye + this.top) / 2, -0.3); this.rope.scale.y = max(0.05, this.top - eye);
    // the sack goes down as the bucket goes up
    const s = this.top - 0.9 - lift * 0.86, X = -1.35; this.sack.position.set(X, s, -0.95); this.end.position.set(X, (s + 0.5 + this.top + 0.35) / 2, -0.95); this.end.scale.y = max(0.05, this.top + 0.35 - s - 0.5); this.wheel.children.forEach((o) => { o.rotation.z = 0; }); this.wheel.rotation.z = still ? 0 : sin(this.t * 0.9) * 0.02;
  }

  drive(p, dt, input) {
    if (this.state !== 'ride') { p.cart = null; return false; }
    const k = p.kid; this.rt += dt; if (input.take('jump') || input.take('up')) { this.v = min(PAIL.pull, this.v + 3.2); this.pulls++; this.heaved = this.lit = true; this.sv += (this.pulls % 2 ? 1 : -1) * 0.9; }
    this.v += (PAIL.slow - this.v) * min(1, dt * 1.5); const end = this.def.top - PAIL.floor + 0.35; this.y = min(end, this.y + this.v * dt * soft(min(1, this.rt / 0.5)));
    Object.assign(p, { justLanded: false, x: this.x, y: this.y + PAIL.floor, vx: 0, vy: 0, grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    if (this.y >= end - 0.01) { this.state = 'done'; this.cool = 1.6; Object.assign(p, { cart: null, vx: 5, vy: 7.5, cutJump: false }); k.group.rotation.z = 0; k.actor?.bounced?.(); this.tipped = true; return true; }
    k.setFace(1); Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx: 0, vy: 0, ax: 0, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null }); k.pose(this.pose, p.t);
    const e = max(0, 1 - this.rt / 0.25) ** 2; k.group.position.set(this.x + this.from[0] * e, p.y + this.from[1] * e, 0.02); k.group.rotation.z = this.sway; k.group.visible = true; k.group.scale.setScalar(p.size || 1); k.shadow.visible = false; return true;
  }

  get pose() { return this.v > 2.2 ? 'hang' : 'idle'; }

  update(dt, w) {
    this.t += dt; dt = min(dt, 0.05); this.cool -= dt; const p = w.player, h = min(dt, 0.03);
    if (this.state === 'wait') {
      if (w.mode === 'foot' && this.cool <= 0 && !p.cart && !p.climbing && p.mercyT <= 0 && abs(p.x - this.x) < 0.55 && p.y < GROUND + 1.8) { Object.assign(this, { state: 'ride', rt: 0, v: 0, lit: false, from: [p.x - this.x, p.y - this.y - PAIL.floor] }); this.rides++; p.cart = this; w.audio.thunk(); w.audio.found(1); }
    } else if (this.state === 'ride') {
      if (p.cart !== this) { this.state = 'done'; this.cool = 0.6; }
      const c = floor(this.y * 1.6); if (c !== this.turned) { this.turned = c; w.audio.squeak(); } if (this.heaved) { this.heaved = false; w.audio.chuff(); }
    } else if (this.cool <= 0) { this.v = max(-4.4, this.v - dt * 6); this.y += this.v * dt; if (this.y <= GROUND) { this.y = GROUND; this.v = 0; this.state = 'wait'; w.audio.thunk(); w.magic.burst(this.x, GROUND + 0.2, 6, 0.4); } } else this.v = 0;
    if (this.tipped) { this.tipped = false; this.sv += 2.6; w.audio.boing(); }
    this.sv += (-22 * this.sway - 2.2 * this.sv) * h; this.sway = w.reduced ? 0 : clamp(this.sway + this.sv * h, -0.4, 0.4); this.place(dt, w.reduced);
  }

  debug() { return { type: 'Pail', y: +this.y.toFixed(2), state: this.state, rides: this.rides, pulls: this.pulls }; }
}

// ---- the treehouse ----------------------------------------------------------------------
export class Treehouse {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x + HOUSE.w / 2, t: 0, home: 0, k: 0 }); const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND - 0.1, 0); scene.add(g); put(g, 'treetop', 'house', 0, 0, 0, -0.95, 0, 1, HOUSE.h);
    const [a, b, y] = this.at = houseDeck(def.x); level.platforms.push(deck(this.at)); planks(g, a - def.x, b - def.x, y - GROUND + 0.1);
    steps(g, Math.round(def.x + HOUSE.rungs) + 0.5 - def.x, 0.2, y - GROUND + 0.1, 0.88, [1038, 960, 880, 802, 724, 643].map((v) => (1075 - v) / 1060 * HOUSE.h));
    const at = (x, y) => [x / 924 * HOUSE.w, (1265 - y) / 1265 * HOUSE.h], [wx, wy] = at(575, 475); this.window = buildLamp(THREE, { x: wx, y: wy, r: 3, colour: '#ffcf6b', i: 0.28, z: -0.85 }); g.add(this.window); this.pot = at(605, 218);
    const m = craftMat('#f6f1e6', 'felt'), s = new THREE.SphereGeometry(1, 10, 8); this.smoke = [0, 1, 2, 3].map((k) => { const o = quiet(new THREE.Mesh(s, m)); g.add(o); return { o, k }; });
  }

  update(dt, w) {
    if (abs(w.x - this.x) > 34) return; this.t += dt; const [a, b, y] = this.at, here = them(w).some((p) => p.x > a && p.x < b && abs(p.y - y) < 0.1), still = w.reduced;
    if (here && !this.was) { this.home++; w.audio.clank(); if (this.home === 1) w.audio.found(2); } this.was = here; this.k += ((here ? 1 : 0) - this.k) * min(1, dt * 3);
    this.window.material.opacity = 0.2 + this.k * 0.28 + (still ? 0 : sin(this.t * 7) * 0.02 + sin(this.t * 3.1) * 0.02);
    for (const { o, k } of this.smoke) { const u = (this.t * 0.22 + k / 4) % 1; o.visible = !still; o.position.set(this.pot[0] + sin(this.t + k * 2) * 0.12 + u * 0.9, this.pot[1] + u * 2.1, -0.9); o.scale.setScalar(0.08 + 0.2 * sin(PI * min(1, u * 1.15)) + 0.001); }
  }

  debug() { return { type: 'Treehouse', x: this.x, home: this.home }; }
}
/** the yellow ladder every level has, over the one in the picture: rung on rung */
function steps(g, x, y0, y1, wide, rungs) {
  const m = craftMat(PAL.MACHINE, 'balsa'), r = craftMat('#fff0c0', 'balsa');
  for (const s of [-1, 1]) block(g, 0.17, y1 - y0, 0.14, x + s * wide / 2, (y0 + y1) / 2, -0.78, m); for (const y of rungs) block(g, wide + 0.34, 0.2, 0.12, x, y, -0.7, r);
}
/** the edge of a deck, in wood, so that he has something under his boots */
function planks(g, a, b, y) { const m = wood(), n = Math.round((b - a) / 0.62), w = (b - a) / n; for (let k = 0; k < n; k++) block(g, w - 0.03, 0.13, 1.25, a + (k + 0.5) * w, y - 0.065, -0.1, m); block(g, b - a + 0.1, 0.22, 0.12, (a + b) / 2, y - 0.16, 0.56, bark()); }

// ---- the rope bridge --------------------------------------------------------------------
export class RopeBridge {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: (def.x0 + def.x1) / 2, t: 0, steps: 0, sit: new Map(), ripple: 0 }); const g = this.group = new THREE.Group(); scene.add(g), this.load = [];
    const me = this; level.platforms.push({ vx: 0, vy: 0, x: this.x, get y() { return me.top(me.x); }, top: (x) => me.top(x), overlaps: (px, hw) => px > def.x0 - 0.2 && px < def.x1 + 0.2 });
    const n = this.n = Math.round((def.x1 - def.x0) / 0.52), m = [wood(), craftMat('#b98a55', 'balsa')], r = hemp(); this.step = (def.x1 - def.x0) / n;
    this.boards = Array.from({ length: n }, (_, k) => { const o = craftBox(this.step - 0.07, 0.11, 1.2, m[k % 2]); g.add(o); return o; });
    // a rope either side under the boards, one to hold on to, and a string every other board
    this.ropes = [[-0.55, 0, 0.09], [0.5, 0, 0.09], [-0.55, 1.05, 0.08]].map(([z, up, t]) => ({ z, up, list: Array.from({ length: n }, () => { const o = quiet(craftBox(1, t, t, r)); g.add(o); return o; }) }));
    this.strings = Array.from({ length: floor(n / 2) + 1 }, () => { const o = quiet(craftBox(0.045, 1.05, 0.045, r)); g.add(o); return o; });
    // little flags along the rope he holds on to
    const tri = new THREE.Shape([[-0.16, 0], [0.16, 0], [0, -0.34]].map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ShapeGeometry(tri); this.flags = Array.from({ length: n - 1 }, (_, k) => { const o = quiet(new THREE.Mesh(geo, craftMat(['#f6c445', '#4fb0c6', '#e8703a'][k % 3], 'felt'))); g.add(o); return o; }); this.place();
  }

  /** how high it is at x: where it hangs, and lower under whoever is on it */
  top(x) {
    const d = this.def; let y = sag(d, x); for (const q of this.load) { const w = x < q.x ? (x - d.x0) / max(0.4, q.x - d.x0) : (d.x1 - x) / max(0.4, d.x1 - q.x); y -= q.k * 0.34 * clamp(w, 0, 1); }
    const u = clamp((x - d.x0) / (d.x1 - d.x0), 0, 1); return y + sin(u * PI * 3 + this.t * 5) * sin(u * PI) * this.ripple * 0.12;
  }

  place() {
    const d = this.def, s = this.step; for (let k = 0; k < this.n; k++) {
      const x = d.x0 + (k + 0.5) * s, a = this.top(x - s / 2), b = this.top(x + s / 2), y = (a + b) / 2, r = Math.atan2(b - a, s), l = Math.hypot(b - a, s); this.boards[k].position.set(x, y - 0.055, 0); this.boards[k].rotation.z = r;
      for (const q of this.ropes) { const o = q.list[k]; o.position.set(x, y + q.up - (q.up ? 0 : 0.12), q.z); o.rotation.z = r; o.scale.x = l + 0.02; } if (this.flags[k]) { this.flags[k].position.set(x + s / 2, b + 1.03, -0.5); this.flags[k].rotation.z = r + sin(this.t * 2.4 + k) * 0.08; }
    }
    this.strings.forEach((o, k) => { const x = min(d.x1, d.x0 + k * 2 * s); o.position.set(x, this.top(x) + 0.5, -0.55); });
  }

  update(dt, w) {
    if (abs(w.x - this.x) > 30) return; this.t += dt; const d = this.def, on = them(w).filter((p) => w.mode === 'foot' && p.grounded && p.x > d.x0 && p.x < d.x1 && abs(p.y - this.top(p.x)) < 0.35);
    for (const p of on) if (!this.sit.has(p)) { const q = { x: p.x, k: 0, last: p.x }; this.sit.set(p, q); this.load.push(q); if (p.vy < -4 || p.justLanded) this.ripple = 1; w.audio.squeak(); }
    for (const [p, q] of this.sit) { const here = on.includes(p); if (here) q.x = p.x; q.k += ((here ? 1 : 0) - q.k) * min(1, dt * 7); if (here && abs(q.x - q.last) > 0.55) { q.last = q.x; this.steps++; w.audio._noise(0.03, 0.05, 900 + random() * 500, 3); } if (!here && q.k < 0.02) { this.sit.delete(p); this.load.splice(this.load.indexOf(q), 1); } }
    this.ripple = w.reduced ? 0 : this.ripple * (1 - min(1, dt * 1.4)); this.place();
  }

  debug() { return { type: 'RopeBridge', steps: this.steps, low: +this.top(this.x).toFixed(2), on: this.load.length }; }
}

// ---- the lookout, and its birds ---------------------------------------------------------
export class Lookout {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x + TOWER.w / 2, t: 0, seen: 0, out: 0 }); const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND - 0.08, 0); scene.add(g); put(g, 'treetop', 'tower', 0, 0, 0, -0.95, 0, 1, TOWER.h);
    const [a, b, y] = this.at = towerDeck(def.x); level.platforms.push(deck(this.at)); planks(g, a - def.x, b - def.x, y - GROUND + 0.08);
    steps(g, Math.round(def.x + TOWER.rungs) + 0.5 - def.x, 0.1, y - GROUND + 0.1, 0.96, [1028, 950, 872, 797, 724, 648, 569, 497].map((v) => (1077 - v) / 1060 * TOWER.h));
    // the birds: a felt drop, two wings and a beak each
    const body = new THREE.SphereGeometry(0.21, 14, 10), wing = leafGeo(), beak = new THREE.ConeGeometry(0.06, 0.16, 8); this.birds = [[0.7, 8.95], [1.75, 9.6], [2.7, 10.35], [4.35, 10.4], [5.35, 9.65], [6.4, 8.95]].map(([x, y], k) => {
      const o = new THREE.Group(), c = ['#4fb0c6', '#e8703a', '#f6c445'][k % 3], m = craftMat(c, 'felt'), q = quiet(new THREE.Mesh(body, m)), v = quiet(new THREE.Mesh(body, craftMat('#fff3dc', 'felt'))), n = quiet(new THREE.Mesh(beak, craftMat('#e59a2a')));
      q.scale.set(1.25, 1, 0.9); v.scale.set(0.8, 0.7, 0.7); v.position.set(0.05, -0.05, 0.07); n.position.set(0.3, 0.03, 0); n.rotation.z = -PI / 2; const eye = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), craftMat('#2a2018'))); eye.position.set(0.14, 0.07, 0.17); o.add(q, v, n, eye);
      const L = [-1, 1].map((s) => { const h = new THREE.Group(), f = quiet(new THREE.Mesh(wing, craftMat(k % 3 === 2 ? '#e0a52a' : k % 3 ? '#c9532a' : '#3a8fa8', 'felt'))); f.scale.set(1, 1.15, 1); f.position.y = 0.3; h.position.set(-0.05, 0.05, s * 0.12); h.add(f); o.add(h); return h; });
      o.position.set(x, y, -0.7); g.add(o); return { o, L, x, y, k, u: 0, face: x < TOWER.w / 2 ? 1 : -1 };
    });
  }

  update(dt, w) {
    if (abs(w.x - this.x) > 36) return; this.t += dt; const [a, b, y] = this.at, still = w.reduced, here = them(w).some((p) => p.x > a - 0.4 && p.x < b + 0.4 && abs(p.y - y) < 0.3);
    if (here && !this.was) { if (!this.seen++) w.audio.found(3); w.audio._noise(0.35, 0.12, 1700, 1.2); this.out = 7; [0, 1, 2, 3].forEach((k) => setTimeout(() => w.audio._blip(1500 + k * 240, 0.09, 'sine', 0.06, 1.35), k * 110)); } this.was = here; if (!here) this.out -= dt;
    for (const q of this.birds) {
      q.u = clamp(q.u + (this.out > 0 ? dt * 0.42 : -dt * 0.42), 0, 1); const u = soft(clamp(q.u * 1.35 - q.k * 0.05, 0, 1)), T = this.t * 1.1 + q.k * 1.05, fly = u > 0.01;
      // up off the roof, and round and round over it
      const cx = TOWER.w / 2 + cos(T) * (4.6 + q.k * 0.3), cy = 12.4 + sin(T * 2 + q.k) * 0.5 + q.k * 0.12; q.o.position.set(q.x + (cx - q.x) * u, q.y + (cy - q.y) * u + (fly || still ? 0 : abs(sin(this.t * 2.3 + q.k * 1.7)) ** 12 * 0.12), -0.7 + sin(T) * 1.1 * u);
      const dir = fly ? (this.out > 0 || u > 0.5 ? (sin(T) > 0 ? -1 : 1) : q.x > cx ? 1 : -1) : q.face; q.o.scale.x = dir; const f = fly ? sin(this.t * 17 + q.k) * 0.9 : -1.9; q.L.forEach((h, s) => { h.rotation.x = (s ? 1 : -1) * (0.5 + f * (fly ? 0.7 : 1)); h.rotation.z = 0.5; });
    }
  }

  debug() { return { type: 'Lookout', x: this.x, seen: this.seen, out: +this.out.toFixed(1) }; }
}

// ---- the maple seed ---------------------------------------------------------------------
const samara = () => {
  const g = new THREE.Group(), pod = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), craftMat('#b5703a', 'felt'))); pod.scale.set(1.5, 0.85, 0.85); g.add(pod); const stem = quiet(craftBox(0.07, 0.62, 0.07, craftMat('#8a5f3c', 'balsa'))); stem.position.y = -0.36; g.add(stem);
  const s = new THREE.Shape(); s.moveTo(0.15, -0.12); s.bezierCurveTo(0.8, -0.34, 1.7, -0.3, 1.98, 0.12); s.bezierCurveTo(1.95, 0.46, 1.1, 0.42, 0.15, 0.16); const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), m = craftMat('#e8a545', 'felt'), v = craftMat('#fff0c8');
  for (const k of [0, 1]) { const h = new THREE.Group(), f = quiet(new THREE.Mesh(geo, m)); h.add(f); for (const [a, l] of [[0.05, 1.5], [0.16, 1.2], [-0.05, 1.25]]) { const r = quiet(craftBox(l, 0.03, 0.09, v)); r.position.set(0.3 + l / 2, a * (0.4 + l / 2), 0.025); r.rotation.z = a * 0.7; h.add(r); } h.rotation.set(0, k * PI, 0.32); g.add(h); }
  return g;
};
export class Seed {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, scene, x: def.x, y: def.y, vx: 0, vy: 0, t: 0, state: 'wait', rides: 0, spin: 0, turn: 0.6, cool: 0, cue: 'flutter', notes: 0, tail: [], trees: [], path: [], down: 1, pose: 'hang' });
    const g = this.group = new THREE.Group(); scene.add(g); this.body = samara(); g.add(this.body); this.string = quiet(craftBox(0.03, 12, 0.03, hemp())); this.string.position.y = 6.2; g.add(this.string);
    this.leaves = seedLeaves(def).map(([x, y], k) => { const o = leaf(k); o.position.set(x, y, 0.1); scene.add(o); return { o, x, y, k, on: false, seed: k * 1.9, size: 1 }; }); this.puff = new Fluff(scene, bit(new THREE.CircleGeometry(0.11, 6).scale(1, 0.6, 1), LEAF), 18); this.place(0);
  }

  drive(p, dt, input) {
    if (this.state !== 'ride') { p.cart = null; return false; }
    const d = this.def, k = p.kid, left = d.x1 - this.x; this.rt += dt; this.gap -= dt; if ((input.take('jump') || input.take('up')) && this.gap <= 0) { this.gap = 0.5; this.vy = left < 3.5 ? max(this.vy, -0.5) : this.y < d.y + 1.4 ? SEED.puff : 0.6; this.puffed = this.lit = true; this.turn = 24; }
    const dir = Math.sign(input.axis()); this.vx += ((left < 3 ? max(0.2, left * 0.8) : SEED.speed + dir * (dir < 0 ? 1.9 : 1.7)) - this.vx) * min(1, dt * 2.4); this.vy += (-SEED.fall - this.vy) * min(1, dt * 1.9); this.x = min(d.x1, this.x + this.vx * dt); this.y += this.vy * dt;
    const g = this.level.groundTop(this.x, this.y + 0.6), end = this.rt > 0.6 && this.y <= g; if (end) this.y = g;
    Object.assign(p, { justLanded: false, x: this.x, y: this.y, vx: this.vx, vy: 0, grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    if (end) { this.state = 'done'; this.cool = 2.4; this.landed = true; Object.assign(p, { cart: null, vx: 4, vy: 6, cutJump: false }); k.group.rotation.z = 0; k.actor?.bounced?.(); return true; }
    k.setFace(dir < 0 ? -1 : 1); Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx: this.vx, vy: 0, ax: 1, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null }); k.pose('hang', p.t);
    const e = max(0, 1 - this.rt / 0.25) ** 2; k.group.position.set(this.x + this.from[0] * e, this.y + this.from[1] * e, 0.02); k.group.rotation.z = this.lean; k.group.visible = true; k.group.scale.setScalar(p.size || 1); k.shadow.position.set(p.x, g + 0.02, 0); k.shadow.visible = g > 0; k.shadow.scale.setScalar(0.6); k.shadow.material.opacity = 0.16; return true;
  }

  get lean() { return clamp(-this.vx * 0.045, -0.24, 0.24); }

  place(dt, still) {
    this.spin += this.turn * dt; const wait = this.state === 'wait', drop = wait ? (1 - soft(this.down)) * 9 : 0; this.group.position.set(this.x, this.y + SEED.hang + 0.45 + drop + (wait && !still ? sin(this.t * 1.5) * 0.06 : 0), 0.05); this.body.rotation.y = still && wait ? 0.3 : this.spin; this.group.rotation.z = this.state === 'ride' ? this.lean : 0; this.string.visible = wait;
  }

  update(dt, w) {
    this.puff.update(dt); if (abs(w.x - this.x) > 40) return; this.t += dt; dt = min(dt, 0.05); this.cool -= dt; const p = w.player, d = this.def, still = w.reduced;
    if (this.state === 'wait') {
      this.down = min(1, this.down + dt * 1.2); this.turn += (0.7 - this.turn) * min(1, dt * 2);
      if (this.down > 0.8 && w.mode === 'foot' && this.cool <= 0 && !p.cart && !p.climbing && p.mercyT <= 0 && abs(p.x - this.x) < 0.7 && p.y > this.y - 1 && p.y < this.y + 2.4) { Object.assign(this, { state: 'ride', rt: 0, gap: 0.2, vx: 1.5, vy: 1.6, lit: false, from: [p.x - this.x, p.y - this.y] }); this.rides++; p.cart = this; w.audio.found(1); this.path.length = 0; }
    } else if (this.state === 'ride') {
      if (p.cart !== this) { this.state = 'done'; this.cool = 0.6; } this.turn += (9.5 - this.turn) * min(1, dt * 2.2); if (this.puffed) { this.puffed = false; w.audio._noise(0.22, 0.12, 700, 1.1); w.audio._blip(420, 0.2, 'sine', 0.08, 1.8); this.puff.puff(this.x, this.y + 2.2, 3, 0.6); }
      const c = floor(this.spin / PI); if (c !== this.beat) { this.beat = c; w.audio._noise(0.05, 0.035, 480, 1.4); }
      for (const q of this.leaves) if (!q.on && abs(q.x - this.x) < 0.95 && q.y > this.y - 0.5 && q.y < this.y + 2.9) { q.on = true; this.tail.push(q); w.audio._blip(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][min(8, this.notes++)] / 12), 0.22, 'triangle', 0.14, 1.01); w.magic.burst(q.x, q.y, 7, 0.5); if (this.tail.length === this.leaves.length) w.audio.friend(); }
      this.path.unshift([this.x, this.y + 1.2]); if (this.path.length > 160) this.path.pop();
    } else {
      if (this.landed) { this.landed = false; this.grow(w); } this.turn *= 1 - min(1, dt * 1.6); this.group.scale.setScalar(max(0.001, min(1, (this.cool - 0.2) / 0.6)));
      if (this.cool <= 0) { Object.assign(this, { state: 'wait', x: d.x, y: d.y, down: 0, vx: 0, vy: 0 }); this.group.scale.setScalar(1); for (const q of this.leaves) if (q.free) { q.free = q.on = false; q.size = 0; q.o.visible = true; } }
    }
    this.place(dt, still);
    // the leaves: they hang about, or they come along behind
    for (const q of this.leaves) { if (q.free) continue; if (q.on) { const n = this.tail.indexOf(q) + 1, at = this.path[min(this.path.length - 1, n * 7)] || [this.x, this.y + 1.2], T = this.t * 6 + n; q.o.position.x += (at[0] - 1.1 + cos(T) * 0.22 - q.o.position.x) * min(1, dt * 12); q.o.position.y += (at[1] + sin(T) * 0.22 - q.o.position.y) * min(1, dt * 12); q.o.rotation.z += dt * 5; } else { q.size = min(1, q.size + dt * 2); q.o.scale.setScalar(q.size * 1.6 + 0.001); q.o.position.set(q.x + (still ? 0 : sin(this.t * 1.2 + q.seed) * 0.12), q.y + (still ? 0 : sin(this.t * 1.7 + q.seed) * 0.1), 0.1); q.o.rotation.z = 0.5 + (still ? 0 : sin(this.t * 1.2 + q.seed) * 0.4); } }
    for (const q of this.trees) { q.t = min(1, q.t + dt * 1.1); const u = q.t, b = still ? 1 : 1 + sin(u * PI * 3) * (1 - u) * 0.35; q.o.scale.set(max(0.001, soft(u) * (2 - b)), max(0.001, soft(u) * b), 1); }
  }

  /** where he came down: a little tree, with every leaf he brought on it */
  grow(w) {
    const n = this.tail.length, o = new THREE.Group(), y = this.y; o.position.set(this.x - 0.9, y, -0.5); this.scene.add(o); block(o, 0.12, 1.05, 0.12, 0, 0.5, 0, bark()); for (const s of [-1, 1]) { const b = block(o, 0.07, 0.5, 0.07, s * 0.16, 0.86, 0, bark()); b.rotation.z = -s * 0.7; }
    for (let k = 0; k < 4 + n; k++) { const l = leaf(k < 4 ? 3 : k), a = PI * (0.02 + 0.96 * k / max(1, 3 + n)); l.position.set(cos(a) * (0.5 + (k % 2) * 0.16), 1.15 + sin(a) * (0.42 + (k % 2) * 0.2), 0.05 + (k % 3) * 0.03); l.rotation.z = a - PI / 2; l.scale.setScalar(1.05); o.add(l); }
    this.trees.push({ o, t: 0, n }); if (this.trees.length > 3) this.scene.remove(this.trees.shift().o); for (const q of this.tail) { q.free = true; q.o.visible = false; } this.puff.puff(this.x, y + 0.8, 6 + n, 1); this.tail = []; this.notes = 0; w.audio.found(2); w.magic.burst(this.x - 0.9, y + 0.8, 12 + n * 3, 0.8);
  }

  debug() { return { type: 'Seed', x: +this.x.toFixed(2), y: +this.y.toFixed(2), state: this.state, rides: this.rides, tail: this.tail.length, trees: this.trees.map((q) => q.n) }; }
}

// ---- the hut ----------------------------------------------------------------------------
export class Hut {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, t: 0, up: 0, v: 0, hid: 0, hops: 0, air: false }); const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND - 0.08, -1.05); scene.add(g); const H = 5.2; put(g, 'treetop', 'hut', 0, 0, 0, 0, 0.5, 1, H);
    this.lamp = buildLamp(THREE, { x: (489 - 462) / 808 * H, y: (808 - 268) / 808 * H, r: 2.6, colour: '#ffcf6b', i: 0.3, z: 0.08 }); g.add(this.lamp); this.owl = put(g, 'residents', 'owl', 0, 0.2, H - 1.9, -0.25, 0.5, 1, 1.9); this.base = H - 1.9;
  }

  update(dt, w) {
    if (abs(w.x - this.x) > 26) return; this.t += dt; const h = min(dt, 0.03), near = them(w).some((p) => abs(p.x - this.x) < 5), still = w.reduced, p = w.player, hop = abs(p.x - this.x) < 3.4 && !p.grounded && !p.cart && !this.air; this.air = !p.grounded; this.lamp.material.opacity = 0.22 + (near ? 0.14 : 0) + (still ? 0 : sin(this.t * 6) * 0.02);
    if (hop && w.mode === 'foot') { this.hid = 1.7; this.hops++; w.audio.folk('owl'); } this.hid -= dt; const want = this.hid > 0 ? 1.45 : 0; this.v += ((want - this.up) * 90 - this.v * 9) * h; this.up += this.v * h; this.owl.visible = this.up > 0.03; this.owl.position.y = this.base + this.up; this.owl.rotation.z = still ? 0 : sin(this.t * 3) * 0.05;
  }

  debug() { return { type: 'Hut', x: this.x, hops: this.hops, up: +this.up.toFixed(2) }; }
}
export const TREETOP = { Mushrooms, Pail, Treehouse, RopeBridge, Lookout, Seed, Hut };
