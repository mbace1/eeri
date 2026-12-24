// LIMBS — where his arms and legs go when a clip cannot know.
//
// Playtest: "jumping animation the boy is smaller than running. Climbing
// animations don't work well." Both were the clips. The library's jump is 3.7
// seconds long and spends the first one bending down, so a 0.84 s jump showed
// a boy crouching in the air. Its climb moves his hands about a hand's width,
// in time with a clock, beside a ladder with rungs in it.
//
// Neither is fixable by choosing a better clip, because the two things that
// matter are the GAME's: how fast he is rising, and where the rungs are. So
// here his limbs are placed from those numbers and nothing else. Hands and
// feet hold a rung until it is time to let go of it, and stop when he stops.
//
// It lies on top of the mixer and blends in and out, so the ground clips are
// exactly what they were.
import * as THREE from 'three';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const a = V(), b = V(), c = V(), d = V(), e = V(), q = Q(), pq = Q(), wq = Q();
const nrm = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

// Directions in HIS space: +z is the way he faces, +y up, and x > 0 is toward
// whoever is watching. Named by NEAR and FAR and not left and right, so the arm
// that goes up is always the one behind his face, whichever way he jumps.
// [upper arm near, forearm near, upper arm far, forearm far, thigh near, shin near, thigh far, shin far]
const RISE = [nrm(.3, -.5, -.85), nrm(.15, -.1, -1), nrm(-.35, .8, .65), nrm(-.1, 1, .3),
  nrm(.12, -.12, 1), nrm(0, -1, -.35), nrm(-.06, -.8, -.6), nrm(0, -.65, -.8)];
const APEX = [nrm(.55, .1, -.85), nrm(.3, .45, -.85), nrm(-.45, .4, .85), nrm(-.2, .7, .7),
  nrm(.14, -.35, .95), nrm(0, -.95, -.5), nrm(-.1, -.8, .3), nrm(0, -.6, -.85)];
const FALL = [nrm(.5, .55, -.75), nrm(.25, .9, -.4), nrm(-.5, .75, .55), nrm(-.2, .95, .25),
  nrm(.1, -.8, .65), nrm(0, -1, .1), nrm(-.1, -1, -.1), nrm(0, -1, -.3)];
const NEAR_R = ['RightArm', 'RightForeArm', 'LeftArm', 'LeftForeArm', 'RightUpLeg', 'RightLeg', 'LeftUpLeg', 'LeftLeg'];
const NEAR_L = NEAR_R.map((n) => (/^Left/.test(n) ? n.replace('Left', 'Right') : n.replace('Right', 'Left')));
const TIP = { LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', RightArm: 'RightForeArm', RightForeArm: 'RightHand',
  LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', LeftFoot: 'LeftToeBase', RightFoot: 'RightToeBase' };

// the rungs level.js draws: two to a tile, at .2 and .7
export const RUNG = { step: 0.5, at: 0.2, z: 0.45, half: 0.3 };
const HOLD = 0.65;                      // how much of a reach is spent holding on
const smooth = (k) => k * k * (3 - 2 * k);

/** Height above his feet of a hand or foot that holds rungs, `top` at its highest. */
export function grip(y, off, top, lag = 0) {
  const u = y + off - lag, n = Math.floor(u), f = u - n;
  const go = f > HOLD ? smooth((f - HOLD) / (1 - HOLD)) : 0;
  return { rel: n + go - off + top - y, lift: go * (1 - go) * 4 };
}

export class Limbs {
  constructor(root) {
    this.root = root; this.b = {};
    root.traverse((o) => { if (o.isBone) this.b[o.name] = o; });
    this.list = Object.values(this.b);
    this.ok = [...NEAR_R, 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'Hips'].every((n) => this.b[n]);
    const take = () => this.list.map((o) => ({ q: o.quaternion.clone(), p: o.position.clone() }));
    this.mix = take(); this.out = take(); this.rest = null;
    this.w = 0; this.mode = null; this.since = 0; this.tuck = 0;
  }

  /** The standing pose the limbs start from; asked for once, off the idle clip. */
  learn() { this.rest = this.list.map((o) => ({ q: o.quaternion.clone(), p: o.position.clone() })); }

  /** Before the mixer: give it back what it last wrote (it skips what did not change). */
  before() { if (this.w > 0) this.list.forEach((o, i) => { o.quaternion.copy(this.mix[i].q); o.position.copy(this.mix[i].p); }); }

  /** After it. mode: 'air' | 'climb' | null. at: { vy, y, z } */
  after(mode, at, dt) {
    if (!this.ok || !this.rest) return;
    this.since = mode && mode === this.mode ? this.since + dt : 0; this.mode = mode;
    const was = this.w;
    this.w = Math.min(1, Math.max(0, this.w + (mode ? 14 : -9) * dt));
    if (!this.w) return;
    this.list.forEach((o, i) => { this.mix[i].q.copy(o.quaternion); this.mix[i].p.copy(o.position); });
    if (mode) {
      this.list.forEach((o, i) => { o.quaternion.copy(this.rest[i].q); o.position.copy(this.rest[i].p); });
      this.root.updateWorldMatrix(true, true);
      this.yaw = this.root.getWorldQuaternion(this.yaw || Q());
      if (mode === 'climb') this.climb(at); else this.air(at, dt);
      // smoothed from one pose INTO the next and not after: a smoothed climb
      // drags his hands a tenth of a tile behind the rung he is holding
      const k = !was || this.since > 0.2 ? 1 : 1 - Math.exp(-(30 + this.since * 300) * dt);
      this.list.forEach((o, i) => { this.out[i].q.slerp(o.quaternion, k); this.out[i].p.lerp(o.position, k); });
    }
    const w = smooth(this.w);
    this.list.forEach((o, i) => {
      o.quaternion.copy(this.mix[i].q).slerp(this.out[i].q, w);
      o.position.copy(this.mix[i].p).lerp(this.out[i].p, w);
    });
  }

  pos(n, v) { return v.setFromMatrixPosition(this.b[n].matrixWorld); }
  turn(bone, quat) {                    // a world rotation on top of where it is
    bone.getWorldQuaternion(wq).premultiply(quat);
    bone.parent.getWorldQuaternion(pq).invert();
    bone.quaternion.copy(pq.multiply(wq)); bone.updateWorldMatrix(false, true);
  }
  /** Point a bone at its next joint along `dir` (world). By way of straight ahead
   *  when it has to go up, so a shoulder never turns itself inside out. */
  aim(n, dir) {
    const from = () => this.pos(TIP[n], a).sub(this.pos(n, b)).normalize();
    if (/Arm/.test(n) && dir.y > 0.2 && from().y < 0) {
      this.turn(this.b[n], q.setFromUnitVectors(a, c.set(0, 0, 1).applyQuaternion(this.yaw)));
    }
    this.turn(this.b[n], q.setFromUnitVectors(from(), dir));
  }
  bend(n, angle) { this.b[n] && this.turn(this.b[n], q.setFromAxisAngle(c.set(1, 0, 0).applyQuaternion(this.yaw), angle)); }

  air({ vy = 0, face = 1 }, dt) {
    // rising, hanging, coming down: one number, and it is his own
    const want = Math.max(-1, Math.min(1, vy / 6.5));
    this.tuck += (want - this.tuck) * Math.min(1, 18 * dt);
    const t = this.tuck, to = t > 0 ? RISE : FALL, k = Math.abs(t);
    this.bend('Spine02', 0.04 + t * 0.12); this.bend('Head', -0.1 - t * 0.08);
    (face > 0 ? NEAR_R : NEAR_L).forEach((n, i) => {
      d.copy(APEX[i]).lerp(to[i], k).normalize();
      if (face > 0) d.x = -d.x;            // his right is at x < 0
      this.aim(n, d.applyQuaternion(this.yaw));
    });
    for (const s of ['Left', 'Right']) this.aim(`${s}Foot`, d.set(0, -0.35 - Math.max(0, t) * 0.5, 1).normalize().applyQuaternion(this.yaw));
  }

  climb({ x = 0, y = 0, z = 0.8 }) {
    this.bend('Spine02', 0.06); this.bend('Head', -0.16);
    const reach = (up, lo, end, tx, rel, tz, pole) => {
      const S = this.pos(up, V()), A = this.pos(lo, a).distanceTo(S), B = this.pos(end, b).distanceTo(this.pos(lo, a));
      const D = d.set(x + tx, y + rel, tz).sub(S), len = Math.min(D.length(), (A + B) * 0.995);
      D.normalize();
      const side = e.copy(pole).applyQuaternion(this.yaw); side.addScaledVector(D, -side.dot(D)).normalize();
      const cos = Math.max(-1, Math.min(1, (A * A + len * len - B * B) / (2 * A * len)));
      const T = S.clone().addScaledVector(D, len), U = D.clone().multiplyScalar(cos).addScaledVector(side, Math.sqrt(1 - cos * cos));
      this.aim(up, U); this.aim(lo, T.sub(this.pos(lo, V())).normalize());
    };
    // his left is the screen's left when his back is to us
    for (const [s, off, sx] of [['Left', 0, -1], ['Right', 0.5, 1]]) {
      const h = grip(y, off, 1 + RUNG.at), f = grip(y, 0.5 - off, 0.5 + RUNG.at, 0.2);
      reach(`${s}Arm`, `${s}ForeArm`, `${s}Hand`, sx * 0.24, h.rel, RUNG.z + 0.06 + h.lift * 0.14, c.set(-sx, -1, -0.2).clone());
      reach(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, sx * 0.15, Math.max(0, f.rel) + 0.1, RUNG.z + 0.2 + f.lift * 0.1, c.set(-sx * 0.9, 0.2, 1).clone());
      this.aim(`${s}Foot`, d.set(0, -0.1, 1).normalize().applyQuaternion(this.yaw));
    }
  }
}
