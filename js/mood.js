// EERI: WHAT A MACHINE IS LIKE. Until now one either worked or stood there; the only
// thing it ever said was Zzz. None of this changes what a machine DOES or how it drives:
// it is all in how the whole body carries itself, on top of what it was doing already.
//
//   · before it goes it sinks back on its heels, and when it stops it dips its nose
//   · it wakes with a stretch and a shiver, like anybody
//   · walk up and it leans over to look at you; jump and it follows you up
//   · hit it with the ball and it jumps out of its skin
//   · the job is done and it is as pleased as you are
//   · climb down and it looks after you, and sinks a little
//   · left standing about, it finds something to do
//
// Every one of them has its own weight: a loader bounces, a tower crane hardly stirs.
import * as THREE from 'three';

const { sin, cos, abs, min, max, sign, PI, exp } = Math;
// how much of all that, and how fast. `arm`: it has one that may wave about
const LIKE = {
  excavator: [1, 1, 1], flattener: [0.75, 0.8, 0], crane: [0.7, 0.8, 0.5], pump: [1, 1.15, 0.7], loader: [1.25, 1.2, 1.2], skidder: [1, 0.95, 0.8],
  cherrypicker: [0.8, 1, 0], washer: [0.9, 1.1, 0], floodlight: [0.7, 1.1, 0], mixer: [0.8, 0.85, 0], combine: [0.7, 0.8, 0], baler: [0.9, 1.05, 0], cranetruck: [0.6, 0.8, 0], towercrane: [0.09, 0.7, 0],
};
const hill = (k) => (k <= 0 || k >= 1 ? 0 : sin(k * PI));
// a gesture is [how long, k 0…1 → nose up, off the ground, how tall, the arm]
export const GESTURE = {
  wake: [1.15, (k) => [hill(k * 1.4 - 0.3) * 0.07 + sin(k * 90) * 0.012 * hill(k * 2 - 0.7), k > 0.72 ? hill((k - 0.72) / 0.28) * 0.24 : 0, k < 0.3 ? -0.13 * hill(k / 0.3) : 0.13 * hill((k - 0.3) / 0.5), hill(k * 1.3 - 0.2) * 0.55]],
  hello: [0.85, (k) => [sin(k * PI * 4) * 0.055 * (1 - k * 0.5), 0, 0.03 * abs(sin(k * PI * 2)), sin(k * PI * 4) * 0.2]],
  fright: [0.75, (k) => [sin(k * 26) * 0.07 * (1 - k), k < 0.45 ? hill(k / 0.45) * 0.55 : hill((k - 0.45) / 0.25) * 0.12, k < 0.45 ? 0.1 * hill(k / 0.45) : -0.12 * hill((k - 0.45) / 0.55), hill(k) * 0.5]],
  joy: [1.7, (k) => { const h = k * 3 % 1, w = k >= 1 ? 0 : 1; return [w * sin(k * PI * 3) * 0.075, w * hill(h * 1.25) * 0.42, w * (h < 0.8 ? 0.06 : -0.12) * hill(h < 0.8 ? h / 0.8 : (h - 0.8) / 0.2), abs(sin(k * PI * 3)) * 0.5]; }],
  sag: [1.3, (k) => [0, 0, 0.05 * hill(k * 3) - 0.07 * hill(k * 1.3 - 0.3), -hill(k) * 0.12]],
  cough: [0.5, (k) => [sin(k * 40) * 0.03 * (1 - k), hill(k * 2) * 0.05, 0.03 * sin(k * 30) * (1 - k), 0]],
  look: [1.8, (k) => [hill(k) * 0.05, 0, 0.04 * hill(k), hill(k) * 0.3 + sin(k * 14) * 0.03 * hill(k)]],
  bump: [0.45, (k) => [-hill(k) * 0.06 + sin(k * 30) * 0.02 * (1 - k), 0, -0.05 * hill(k), 0]],
};

export class Mood {
  constructor(machine, still = false) {
    const m = this.m = machine; this.still = still; [this.k, this.pace, this.arm] = LIKE[m.kind] || [0.8, 1, 0];
    this.t = 0; this.name = null; this.at = 0; this.p = this.pv = this.v0 = 0; this.lean = 0; this.idle = 4; this.away = true; this.sound = null; this.job = null;
    // everything it is made of goes one step down, so nothing here ever gets in the way of how it drives
    const b = this.body = new THREE.Group(); b.name = 'mood'; for (const c of [...m.group.children]) b.add(c); m.group.add(b); this.was = { asleep: m.asleep, riding: false, job: null, blocked: 0, swing: 'rest' };
  }

  /** start one. The loud ones may cut off a quiet one, never the other way round */
  show(name, over = false) {
    if (this.still || (this.name && !over)) return false;
    this.name = name; this.at = 0; this.idle = 5 + (this.t * 7 % 4); this.sound?.(name); return true;
  }

  // who = whoever is nearest, riding = somebody in the cab, job = there is still work for it here
  update(dt, who, riding, job) {
    const m = this.m, w = this.was; if (this.still || !dt) return;
    this.t += dt; const dx = who.x - m.x, d = abs(dx), quiet = m.asleep, own = m.tamed && !riding && !m.coming, held = m.busy || m.grip || m.held || m.carrying || m.digging;
    if (w.asleep && !quiet) this.show('wake', true);
    if (w.job && !job && !quiet) this.show('joy', true);
    if (w.riding && !riding && this.name !== 'joy') this.show('sag', true);
    if (m.blocked && !w.blocked && riding && abs(this.v0) > 1) this.show('bump');
    if (own && d < 5 && this.away) { this.away = false; if (!w.riding) this.show('hello'); } else if (d > 13) this.away = true;
    if (riding) this.away = false;
    if (own && !this.name && d < 12 && (this.idle -= dt) < 0) this.show(sin(this.t * 13) > 0 ? 'look' : 'cough');
    Object.assign(w, { asleep: quiet, riding, job: !!job, blocked: m.blocked || 0 });

    // weight: it is dragged off its heels and stopped by its nose
    const a = max(-14, min(14, (m.vx - this.v0) / dt)) * m.face; this.v0 = m.vx;
    let want = a * 0.0075; if (m.bit) { this.pv -= 0.55; m.squashV -= 0.35; }
    if (m.swing === 'wind') want += 0.06; else if (m.swing === 'strike') want -= 0.07;
    // …and it leans over to see him
    const near = own && d < 6.5 && !held ? 1 - max(0, d - 3) / 3.5 : 0, side = sign(dx) * m.face; this.lean += (near - this.lean) * min(1, dt * 3);
    want -= this.lean * side * 0.035; const up = this.lean * max(0, min(1, (who.y - m.y) / 3));
    this.pv += ((want - this.p) * 90 - this.pv * 10) * dt; this.p += this.pv * dt;

    let q = [0, 0, 0, 0];
    if (this.name) { const [long, f] = GESTURE[this.name], k = (this.at += dt * this.pace / long); if (k >= 1) this.name = null; else q = f(k); }
    const K = this.k * (held && !m.digging ? 0.35 : 1), b = this.body, tilt = max(-0.13, min(0.13, this.p + q[0])) * K;
    const rolls = min(1, abs(m.vx) / 2) * abs(sin(m.x * 2.3)) * 0.022 * K;
    b.rotation.z = tilt; b.position.y = abs(sin(tilt)) * m.hw * 0.85 + q[1] * max(K, 0.2) + rolls;      // it rocks on its own wheels, never into the ground
    const s = 1 + max(-0.14, min(0.14, (q[2] + up * 0.05) * min(1, K + 0.05))); b.scale.set(1 - (s - 1) * 0.5, s, 1);
    m.nod = this.arm && (m.tamed || quiet) && !m.digging ? (q[3] + up * 0.35 + this.lean * 0.05) * this.arm * 0.6 : 0;
    m.shadow.material.opacity = 0.26 * (1 - min(0.5, q[1]));
  }
}
