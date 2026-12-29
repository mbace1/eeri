// EERI: THE BALE LOADER, blue, with a claw on a long arm. The verb is to STACK.
//
// Drive up to a bale, press, and it has it. Drive to the wall, press, and it puts it where
// the picture of it already hangs. Two presses a bale, three bales, and there are steps.
// Nothing can be put in the wrong place, and nothing can be dropped on anybody.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=118';
import { arrowCard } from './gizmos.js?v=118';
import { piece } from './farm-cast.js?v=118';
import { Truck } from './picker.js?v=118';
import { Fluff, bit } from './farm-events.js?v=118';
import { STACK } from './yard-parts.js?v=118';
import { GROUND } from './parts.js?v=118';

const REACH = 3.1, R = 1, HANG = 1.42;                    // where the claw hangs, how big a bale is, how far under the claw its middle is
const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export class Baler extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 2.0; this.h = 3.5; this.press = false; this.near = null; this.shut = 0; this.grip = 0; this.stop = Infinity;
    this.claw = { x: REACH, y: 3.1 }; this.to = null; this.shadow.scale.set(2.5, 1, 0.8);
  }
  doze() {}
  /** the wrist, in the world */
  wrist() { return { x: this.x + this.claw.x, y: this.y + this.claw.y }; }
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls; const A = this.suit, c = this.claw;
    if (this.x > this.stop) { this.x = this.stop; this.vx = Math.min(0, this.vx); }
    this.roll(dt, controls && !this.busy ? controls.drive : 0); if (this.x > this.stop) { this.x = this.stop; this.vx = 0; }
    this.animate(dt, this.vx, Infinity, 2.2);
    for (const w of this.n.wheels.children) w.rotation.z -= this.vx * dt / w.userData.r;
    // the claw goes where the job wants it, and hangs over the bonnet when there is none
    const nap = !this.manned && !this.to && this.grip < 0.5, tx = this.to ? this.to.x - this.x : nap ? REACH - 0.5 : REACH, ty = this.to ? this.to.y - this.y : (nap ? 2.2 : this.grip > 0.5 ? 4.75 : 3.3) + Math.sin(this.t * 2.2) * 0.05, k = Math.min(1, dt * (this.to ? 9 : 5));
    c.x += (tx - c.x) * k; c.y += (ty - c.y) * k;
    this.shut += (this.grip - this.shut) * Math.min(1, dt * 14);
    const [px, py] = A.pivot, dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    A.arm.rotation.z = a; A.inner.position.x = Math.max(0, d - A.long); A.wrist.position.x = d; A.wrist.rotation.z = -a - this.vx * 0.05 + (this.grip ? 0 : Math.sin(this.t * 3) * 0.04);
    A.jaws.forEach((j, q) => { j.rotation.z = (q ? -1 : 1) * (0.42 - this.shut * 0.36); });
  }
}

/** a round bale on its side: two spirals of straw, a felt roll between them, and string */
function roll(scene) {
  const g = new THREE.Group(), side = craftMat('#dba63a', 'felt'), c = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.3, 36, 1, true), side); c.rotation.x = Math.PI / 2; c.castShadow = c.receiveShadow = true; g.add(c);
  for (const z of [0.66, -0.66]) { const o = piece('farm_kit', 'bale', R * 2.1); o.position.z = z; g.add(o); }
  for (const z of [-0.3, 0.3]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R + 0.01, 0.032, 6, 36), craftMat('#3f7fd0', 'balsa')); t.position.z = z; g.add(t); }
  scene.add(g); return g;
}

export class Stack {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.done = 0; this.held = null; this.job = null; this.t = 0; this.stack = true;
    const G = GROUND, c0 = def.c0, w0 = c0 + STACK.wide;
    this.list = def.xs.map((x, k) => ({ g: roll(scene), x, y: G + R, z: -0.95, state: 'on', a: k * 1.9, s: 0, v: 0 }));
    this.slots = [[c0 + 3, G + 1, c0 + 2, G], [c0 + 3, G + 3, c0 + 2, G + 2], [c0 + 1, G + 1, c0, G]].map(([x, y, c, cy]) => ({ x, y, c, cy }));
    // where the next one goes: a ring of dashes, and an arrow over it
    const gh = this.ghost = new THREE.Group(); scene.add(gh); gh.visible = false; const m = new THREE.MeshBasicMaterial({ color: '#fff6da', transparent: true, opacity: 0.95 });
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, o = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 4, 10), m); o.position.set(Math.cos(a) * 0.93, Math.sin(a) * 0.93, 0.5); o.rotation.z = a; gh.add(o); }
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ color: '#f6c94f', transparent: true, opacity: 0.35, depthWrite: false })); back.position.z = 0.45; gh.add(back);
    const ar = this.arrow = arrowCard(0.9, '#ffffff', '#3f7fd0'); ar.rotation.z = Math.PI; gh.add(ar);
    // the wall: stone, laid by hand, with a board along the top of it
    const g = new THREE.Group(); scene.add(g); const tone = ['#b9b2a6', '#a49c90', '#c9c2b4', '#958d82', '#b0a48f'].map((c) => craftMat(c, 'card'));
    for (let r = 0; r < STACK.high * 2; r++) for (let x = w0 - (r % 2) * 0.35, k = 0; x < w0 + 5 - 0.05; k++) {
      const w = 0.8 + ((k * 5 + r * 3) % 4) * 0.17, a = Math.max(w0, x), b = Math.min(w0 + 5, x + w); x += w; if (b - a < 0.18) continue;
      const o = craftBox(b - a - 0.05, 0.45, 0.18, tone[(k * 3 + r * 2) % 5]); o.position.set((a + b) / 2, G + r * 0.5 + 0.25, 0.84 + ((k + r) % 3) * 0.02); o.castShadow = o.receiveShadow = true; g.add(o);
    }
    this.straw = new Fluff(scene, bit(new THREE.PlaneGeometry(0.34, 0.06), ['#f1c75c', '#dba63a', '#c98f33']), 40);
  }
  get cleared() { return this.done === 3; }
  /** where the cue goes: over the next bale, or over the place for this one */
  get at() { const s = this.slots[this.done]; if (this.held) return { x: s.x, y: s.y + 2 }; const b = (this.job?.grab && this.job.b) || this.reach || this.next(); return b && { x: b.x, y: GROUND + 2.6 }; }
  next(x = -1e9) { return this.list.filter((b) => b.state === 'on').sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; }

  update(dt, w) {
    this.t += dt; this.straw.update(dt); const exc = w.exc?.kind === 'baler' ? w.exc : null;
    if (exc) {
      exc.stop = this.def.c0 - exc.hw - 0.1; const on = w.riding, hand = exc.x + REACH; exc.near = null; this.reach = null;
      if (this.job) this.work(dt, w, exc);
      else if (on && !this.cleared) {
        if (!this.held) { const b = this.next(hand); if (b && Math.abs(b.x - hand) < 1.7) { exc.near = 'sling'; this.reach = b; if (exc.press) this.job = { b, t: 0, grab: true }; } }
        else if (exc.x > exc.stop - 2.2) { exc.near = 'seat'; if (exc.press) this.job = { b: this.held, t: 0, s: this.slots[this.done], from: exc.wrist() }; }
      }
      exc.busy = !!this.job;
      if (this.held) { const p = exc.wrist(), b = this.held, d = dt * 12; b.x = p.x; b.y = p.y - HANG; b.z += (0.1 - b.z) * Math.min(1, d); b.a = -exc.vx * 0.06; }
    }
    const s = this.slots[this.done], gh = this.ghost; gh.visible = !!this.held && !!s;
    if (gh.visible) { gh.position.set(s.x, s.y, 0); gh.scale.setScalar(w.reduced ? 1 : 1 + Math.sin(this.t * 5) * 0.05); this.arrow.position.set(0, 1.75 + (w.reduced ? 0 : Math.abs(Math.sin(this.t * 3.6)) * 0.25), 0.6); }
    for (const b of this.list) {
      b.v += (-b.s * 240 - b.v * 13) * Math.min(dt, 0.03); b.s += b.v * Math.min(dt, 0.03); const k = w.reduced ? 0 : Math.max(-0.2, Math.min(0.2, b.s));
      b.g.position.set(b.x, b.y - (b.state === 'down' ? k * R : 0), b.z); b.g.rotation.z = b.a; b.g.scale.set(1 + k * 0.6, 1 - k, 1);
      // he runs past, and it gives a little
      if (b.state === 'on' && w.mode === 'foot' && Math.abs(w.x - b.x) < 1 && Math.abs(w.vx) > 3 && !(b.hush > 0)) { b.hush = 0.8; b.v += 2.2; this.straw.puff(b.x, GROUND + 1.2, 4, 0.6); } b.hush = (b.hush || 0) - dt;
    }
  }

  work(dt, w, exc) {
    const j = this.job, b = j.b, G = GROUND; j.t += dt;
    if (j.grab) {                                       // down, shut, and up it comes
      exc.to = { x: b.x, y: b.y + HANG + (j.t < 0.34 ? (1 - ease(j.t / 0.34)) * 0.9 : 0) }; exc.grip = j.t > 0.4 ? 1 : 0;
      if (j.t > 0.4 && !j.hit) { j.hit = true; b.v += 3; w.audio.clank(); this.straw.puff(b.x, G + 1.8, 12, 1); }
      if (j.t > 0.6) { this.held = b; b.state = 'held'; this.job = null; exc.to = null; w.audio._blip(180, 0.22, 'triangle', 0.12, 1.9); }
      return;
    }
    const s = j.s, k = ease(j.t / 0.55), top = s.y + HANG;     // over, down, and let go
    exc.to = { x: j.from.x + (s.x - j.from.x) * k, y: Math.max(top + 0.02, j.from.y + (top + 0.9 - j.from.y) * k) - ease((j.t - 0.5) / 0.22) * 0.9 }; exc.to.y = Math.max(top, exc.to.y);
    if (j.t > 0.82 && !j.down) {
      j.down = true; this.held = null; exc.grip = 0; Object.assign(b, { state: 'down', x: s.x, y: s.y, z: 0 }); b.v += 4.5; this.done++;
      this.level.fillRow(s.c, s.c + 1, s.cy, 'G'); this.level.fillRow(s.c, s.c + 1, s.cy + 1, 'G');
      w.audio.thunk(); w.shake(0.8); w.magic.nudge(s.x, 7, 1); this.straw.puff(s.x, s.y - 0.7, 18, 1.4);
      if (this.cleared) { w.audio.friend(); w.paper(this.def.c0 + 3, G + 5, 60, 1.1); }
    }
    if (j.t > 1.05) { this.job = null; exc.to = null; }
  }
  debug() { return { type: 'Stack', done: this.done, held: !!this.held, busy: !!this.job, next: this.at, stop: this.def.c0 - 2.1 }; }
}
export const BALES = { Stack };
