// EERI: THE TOWER CRANE, World 6's last ride. The verb is to BUILD THE HOUSE.
//
// He climbs in at the bottom and the cab goes up the mast with him in it. A press takes a
// room off the pile, a press sets it into the frame, and three rooms are a stair to the
// roof. Nothing can be put in the wrong place. When he wants out, the cab comes down first.
import * as THREE from 'three';
import { arrowCard } from './gizmos.js?v=132';
import { craftMat, craftBox } from './craft.js?v=132';
import { Truck } from './picker.js?v=132';
import { Fluff, bit } from './farm-events.js?v=132';
import { HOUSE } from './site-parts.js?v=132';
import { GROUND } from './parts.js?v=132';

const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const W = HOUSE.wide, T = HOUSE.tall, SLING = 1.02, HIGH = 0.7, NEAR = 2.6, FAR = 10.6, HOME = 6;
const LOOKS = [['#e8573f', '#fff3dc', '#2f5b78'], ['#f7c22c', '#fff3dc', '#c8402c'], ['#57a773', '#fff3dc', '#2f5b78']];

/** one room, its middle at the middle of its floor: walls, a window with a light in it, and a door or a box of flowers */
function room(k) {
  const g = new THREE.Group(), [c, cream, trim] = LOOKS[k % 3], wall = craftMat(c, 'card'), pale = craftMat(cream, 'card'), dark = craftMat(trim, 'card'), w = W - 0.08, h = T - 0.06;
  const box = (a, b, d, m, x, y, z = 0) => { const o = craftBox(a, b, d, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  box(w, h - 0.24, 1.5, wall, 0, h / 2); box(w + 0.02, 0.14, 1.6, dark, 0, 0.07); box(w + 0.02, 0.14, 1.6, pale, 0, h - 0.07);
  for (let q = 1; q < 6; q++) box(0.05, h - 0.4, 0.04, dark, -w / 2 + q * w / 6, h / 2, 0.755).material = craftMat('#' + new THREE.Color(c).multiplyScalar(0.86).getHexString(), 'card');
  const lit = new THREE.MeshBasicMaterial({ color: '#ffe9a6' });
  const window = (x) => { box(0.86, 0.86, 0.1, pale, x, 1.06, 0.78); const o = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66), lit); o.position.set(x, 1.06, 0.84); g.add(o); box(0.06, 0.68, 0.05, pale, x, 1.06, 0.85); box(0.68, 0.06, 0.05, pale, x, 1.06, 0.85); };
  window(-0.75); if (k === 0) { box(0.72, 1.24, 0.1, pale, 0.75, 0.76, 0.78); box(0.54, 1.1, 0.1, dark, 0.75, 0.7, 0.81); const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), craftMat('#ffd23c', 'balsa')); n.position.set(0.94, 0.7, 0.89); g.add(n); }
  else { window(0.75); for (const x of [-0.75, 0.75]) { box(0.8, 0.16, 0.22, dark, x, 0.52, 0.86); for (let q = 0; q < 4; q++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), craftMat(['#ff8fb0', '#ffd23c', '#ffffff', '#ff7043'][q], 'felt')); f.position.set(x - 0.28 + q * 0.19, 0.66, 0.9); g.add(f); } } }
  return g;
}

export class TowerCrane extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 1.6; this.h = 2.4; this.press = false; this.near = null; this.lifts = true; this.pace = 4.6; this.leaving = false; this.up = 0; this.reach = HOME; this.drop = HIGH; this.swing = 0; this.sv = 0; this.stop = Infinity; this.shadow.scale.set(2.2, 1, 0.9);
  }
  doze() {}
  /** down there, he can get out */
  get landed() { return this.up < 0.04; }
  get hookX() { return this.x + this.reach; }
  /** how much rope, for a room standing at `y` */
  rope(y) { return this.y + this.suit.high - (y + T + SLING); }
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls; const A = this.suit; if (!this.manned) this.leaving = false;
    const goal = this.manned && !this.leaving ? 1 : 0, v = dt / (goal ? 1.1 : 0.7); this.up += Math.max(-v, Math.min(v, goal - this.up)); A.lift.position.y = ease(this.up) * A.rise;
    if (this.x > this.stop) { this.x = this.stop; this.vx = Math.min(0, this.vx); }
    this.roll(dt, controls && !this.busy && !this.leaving ? controls.drive : 0); if (this.x > this.stop) { this.x = this.stop; this.vx = 0; }
    this.animate(dt, this.vx, Infinity, 1.6); this.group.scale.y = 1 + (this.group.scale.y - 1) * 0.12;       // fourteen high: a squash would be a jump
    for (const w of this.n.wheels.children) w.rotation.z -= this.vx * dt / w.userData.r;
    if (!this.busy) { const k = Math.min(1, dt * 3); this.reach += (HOME - this.reach) * k; this.drop += (HIGH - this.drop) * k; }
    const push = -this.vx * 0.035; this.sv += ((push - this.swing) * 16 - this.sv * 2.2) * Math.min(dt, 0.03); this.swing += this.sv * Math.min(dt, 0.03);
    A.trolley.position.x = this.reach; A.rope.scale.y = Math.max(0.05, this.drop); A.block.position.y = -this.drop; A.hook.rotation.z = this.swing * (this.busy ? 0.4 : 1);
  }
}

export class House {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.storeys = true; this.done = 0; this.held = null; this.job = null; this.t = 0; const G = GROUND, { px, c0, w0, w1 } = def, g = this.group = new THREE.Group(); g.name = 'house'; scene.add(g);
    const box = (w, h, d, m, x, y, z = 0, into = g) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; into.add(o); return o; };
    const steel = craftMat('#4f8fb8', 'card'), lit = craftMat('#7fb4d6', 'card'), deep = craftMat('#2f5f80', 'card'), gold = craftMat('#ffd23c', 'card'), cream = craftMat('#fff3dc', 'card'), rail = craftMat('#5d646b', 'balsa'), tie = craftMat('#a97845', 'balsa');
    // the rails it runs on
    for (let x = px - 11; x < c0 - 0.2; x += 0.9) box(0.3, 0.07, 1.9, tie, x, G + 0.035); for (const z of [-0.72, 0.72]) box(c0 - px + 11, 0.1, 0.12, rail, (px - 11 + c0) / 2, G + 0.1, z);
    // the frame: a post at each corner, and a floor waiting where each room goes
    for (let k = 0; k <= HOUSE.n; k++) { const x = c0 + k * W, h = Math.min(HOUSE.n, k + 0.35) * T; if (k < HOUSE.n) for (const z of [-0.86, 0.86]) box(0.16, h + (k ? 0 : 0.5), 0.14, steel, x + 0.02, G + (h + (k ? 0 : 0.5)) / 2, z); }
    for (let k = 1; k < HOUSE.n; k++) { const x = c0 + (k + 0.5) * W, y = G + k * T; box(W, 0.16, 0.12, lit, x, y - 0.08, 0.88); box(W, 0.16, 0.12, steel, x, y - 0.08, -0.88); for (let q = 0; q < k; q++) for (const s of [-1, 1]) { const o = box(Math.hypot(W, T) - 0.2, 0.09, 0.06, deep, x, G + (q + 0.5) * T, -0.88); o.rotation.z = s * Math.atan2(T, W); } }
    // the planks where the last room goes: there once the second is in, or it is a hole he cannot jump out of
    this.deck = new THREE.Group(); g.add(this.deck); this.deck.visible = false; for (let k = 0; k < 4; k++) box(W - 0.06, 0.12, 0.4, k % 2 ? tie : craftMat('#c08a54', 'balsa'), c0 + 2.5 * W, G + 2 * T - 0.06, (k - 1.5) * 0.43, this.deck);
    // the tall block: four floors of windows, and a yellow edge you can run along
    const long = w1 - w0 + 1, tones = ['#8cc4e2', '#a5d3ea', '#8cc4e2', '#a5d3ea'], glass = new THREE.MeshBasicMaterial({ color: '#fff0c0' }), dim = craftMat('#4d7f9f', 'card');
    for (let f = 0; f < HOUSE.high / 2; f++) {
      box(long, 1.94, 0.12, craftMat(tones[f], 'card'), (w0 + w1 + 1) / 2, G + f * 2 + 1, 0.8); box(long + 0.1, 0.14, 0.2, cream, (w0 + w1 + 1) / 2, G + f * 2 + 0.07, 0.84);
      for (let q = 0; q < Math.floor(long / 2); q++) { const x = w0 + 1 + q * 2 + (long % 2) / 2, y = G + f * 2 + 1.12; box(1.0, 1.0, 0.08, cream, x, y, 0.88); const o = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), (q * 7 + f * 5) % 3 ? glass : dim); o.position.set(x, y, 0.925); g.add(o); box(0.07, 0.8, 0.04, cream, x, y, 0.93); box(0.8, 0.07, 0.04, cream, x, y, 0.93); }
    }
    box(long + 0.2, 0.2, 1.8, gold, (w0 + w1 + 1) / 2, G + HOUSE.high - 0.09, 0.02);
    // the pile, a little way back: he runs past in front of it
    this.list = Array.from({ length: HOUSE.n }, (_, k) => { const o = room(k); scene.add(o); return { g: o, k, x: px, y: G + (HOUSE.n - 1 - k) * T, z: -1.95, state: 'on', s: 0, v: 0 }; });
    this.slots = this.list.map((_, k) => ({ x: c0 + (k + 0.5) * W, y: G + k * T, c: c0 + k * W, cy: G + k * T }));
    // where the next one goes
    const gh = this.ghost = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#fff6da' }); scene.add(gh); gh.visible = false;
    const dash = (x, y, r) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 4, 8), m); o.position.set(x, y, 0.95); o.rotation.z = r; gh.add(o); };
    for (let q = 0; q < 5; q++) for (const y of [0.1, T - 0.1]) dash(-W / 2 + (q + 0.5) * W / 5, y, Math.PI / 2); for (let q = 0; q < 3; q++) for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) dash(x, (q + 0.5) * T / 3, 0);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, T - 0.2), new THREE.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: 0.32, depthWrite: false })); back.position.set(0, T / 2, 0.92); gh.add(back);
    const ar = this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); ar.rotation.z = Math.PI; gh.add(ar);
    this.dust = new Fluff(scene, bit(new THREE.CircleGeometry(0.1, 8), ['#dfe4e5', '#c3cbce', '#f4efe2']), 40);
  }
  get cleared() { return this.done === HOUSE.n; }
  get next() { return this.list.find((b) => b.state === 'on'); }
  /** where the cue goes: over the pile, or over the place for this one */
  get at() { const s = this.slots[Math.min(this.done, HOUSE.n - 1)]; if (this.held) return { x: s.x, y: s.y + T + 1 }; const b = this.job?.b || this.next; return b && { x: b.x, y: b.y + T + 0.3 }; }

  update(dt, w) {
    this.t += dt; this.dust.update(dt); const exc = w.exc?.kind === 'towercrane' ? w.exc : null;
    if (exc) {
      exc.stop = this.def.c0 - exc.hw - 0.1; exc.near = null;
      if (this.job) this.work(dt, w, exc);
      else if (w.riding && !this.cleared && !exc.leaving && exc.up > 0.9) {
        if (!this.held) { const b = this.next, d = b.x - exc.x; if (d > NEAR && d < FAR) { exc.near = 'sling'; if (exc.press) this.job = { b, t: 0, grab: true, r: exc.reach, d: exc.drop }; } }
        else { const s = this.slots[this.done]; if (s.x - exc.x < FAR - 0.6) { exc.near = 'seat'; if (exc.press) this.job = { b: this.held, t: 0, s, r: exc.reach, d: exc.drop }; } }
        if (this.job) w.audio._blip(150, 0.6, 'sawtooth', 0.04, 0.8);
      }
      exc.busy = !!this.job;
      if (this.held) { const b = this.held, a = exc.suit.hook.rotation.z, l = exc.drop + SLING + T; b.x = exc.hookX + Math.sin(a) * l; b.y = exc.y + exc.suit.high - Math.cos(a) * l; b.z += (0 - b.z) * Math.min(1, dt * 5); b.g.rotation.z = a; }
      exc.suit.legs.visible = !!this.held;
    }
    const s = this.slots[this.done], gh = this.ghost; gh.visible = !!this.held && !!s && !(this.job && this.job.t > 1.2);
    if (gh.visible) { gh.position.set(s.x, s.y, 0); this.arrow.position.set(0, T + 0.9 + (w.reduced ? 0 : Math.abs(Math.sin(this.t * 3.4)) * 0.3), 1); this.arrow.visible = !this.job; }
    for (const b of this.list) { b.v += (-b.s * 240 - b.v * 13) * Math.min(dt, 0.03); b.s += b.v * Math.min(dt, 0.03); const k = w.reduced ? 0 : Math.max(-0.12, Math.min(0.12, b.s)); b.g.position.set(b.x, b.y, b.z); b.g.scale.set(1 + k * 0.5, 1 - k, 1); if (b.state !== 'held') b.g.rotation.z = 0; }
  }

  work(dt, w, exc) {
    const j = this.job, b = j.b, was = j.t; j.t += dt; const t = j.t, hit = (at) => was < at && t >= at;
    if (j.grab) {                                              // out along the arm, down, and up it comes
      const low = exc.rope(b.y); exc.reach = mix(j.r, b.x - exc.x, ease(t / 0.6)); exc.drop = t < 1.0 ? mix(j.d, low, ease((t - 0.35) / 0.5)) : mix(low, HIGH, ease((t - 1.0) / 0.65));
      if (hit(0.86)) { w.audio.clank(); b.v += 2; this.dust.puff(b.x, b.y + T, 8, 0.8); } if (hit(1.0)) { this.held = b; b.state = 'held'; w.audio._blip(180, 0.5, 'triangle', 0.1, 1.9); }
      if (t > 1.65) this.job = null; return;
    }
    const s = j.s, low = exc.rope(s.y); exc.reach = mix(j.r, s.x - exc.x, ease(t / 0.8)); exc.drop = t < 1.6 ? mix(j.d, low, ease((t - 0.7) / 0.7)) : mix(low, HIGH, ease((t - 1.65) / 0.5));
    if (hit(1.4)) {
      this.held = null; Object.assign(b, { state: 'in', x: s.x, y: s.y, z: 0 }); b.v += 3.2; this.done++;
      for (let y = 0; y < T; y++) this.level.fillRow(s.c, s.c + W - 1, s.cy + y, 'G');
      if (this.done === 2) { const q = this.slots[2]; this.level.fillRow(q.c, q.c + W - 1, q.cy - 1, 'G'); this.deck.visible = true; }
      w.audio.thunk(); w.audio.clank(); w.shake(0.9); w.magic.nudge(s.x, 7, 1); for (const x of [s.x - 1.4, s.x + 1.4]) this.dust.puff(x, s.y, 10, 1.2);
      if (this.cleared) { w.audio.friend(); w.paper(s.x, s.y + 3, 80, 1.3); }
    }
    if (t > 1.95) this.job = null;
  }
  debug() { return { type: 'House', done: this.done, held: !!this.held, busy: !!this.job, next: this.at }; }
}
export const HOUSES = { House };
