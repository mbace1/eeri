// EERI: WHAT THEY WEAR. Two flat pieces of card, one each side, on straps over the shoulders, the way
// a child makes a car out of a box: his own legs do the running. The head nods, the tail wags, the
// wheels go round, and the whole thing swings a little behind what he does.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=110';
import { piece, joints, rectOf } from './farm-cast.js?v=110';
import { BUMPS } from './costume-parts.js?v=110';

const { sin, cos, PI, max, min, abs } = Math, clamp = (v, a, b) => max(a, min(b, v)), RAD = PI / 180;
const WIDE = 1.54, TALL = 1.02, SIDE = 0.38, LOW = 0.22;        // tiles: as long, as tall, half as deep, how far off the ground

// a vehicle: its wheels as [piece, how wide, where], in shares of its own length from the middle of it
const THINGS = {
  engine: { wheels: [-0.33, -0.1, 0.13, 0.36].map((x) => ['engineBig', 0.168, x, -0.225]), rod: ['engineRod', 0.5, -0.1, -0.225, 0.035] },
  tank: { wheels: [-0.27, 0.27].map((x) => ['tankWheel', 0.2, x, -0.28]) }, coach: { wheels: [-0.27, 0.27].map((x) => ['tankWheel', 0.2, x, -0.24]) },
  mower: { wheels: [-0.24, 0.2].map((x) => ['mowerWheel', 0.42, x, -0.3]), eyes: ['mowerEyes', 0.38, 0.24, 0.05] },
  digger: {}, tractor: {}, boat: { rocks: true }, barn: {}, chest: {},
};

/** every piece of it, back to front: the picture, how wide, the pin on it, where that goes, and what it does */
export function layout(name) {
  const T = THINGS[name];
  if (T) return [{ n: name, w: 1, px: 0.5, py: 0.5, x: 0, y: 0 }, ...(T.wheels || []).map(([n, w, x, y]) => ({ n, w, px: 0.5, py: 0.5, x, y, as: 'wheel' })),
    ...(T.rod ? [{ n: T.rod[0], w: T.rod[1], px: 0.5, py: 0.5, x: T.rod[2], y: T.rod[3], as: 'rod', r: T.rod[4] }] : []), ...(T.eyes ? [{ n: T.eyes[0], w: T.eyes[1], px: 0.5, py: 0.5, x: T.eyes[2], y: T.eyes[3], as: 'eyes' }] : [])];
  const K = joints(name), of = (p, [w, px, py, x, y], as) => ({ n: name + p, w, px, py, x, y, as });
  return [of('Tail', K.tail.slice(1), 'tail'), { n: `${name}Body`, w: 1, px: 0.5, py: 0.5, x: 0, y: 0 }, ...(K.extra ? [of('Gift', K.extra)] : []), of('Head', K.head.slice(1), 'head')];
}
const tall = (q) => { const [, , w, h] = rectOf('costumes', q.n); return q.w * h / w; };
/** …and how big to make it so that they are all of a size: [scale, the middle of it, its foot, its top], in the same shares */
export function fit(list) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const q of list) { const h = tall(q); x0 = min(x0, q.x - q.w * q.px); x1 = max(x1, q.x + q.w * (1 - q.px)); y1 = max(y1, q.y + h * q.py); y0 = min(y0, q.y - h * (1 - q.py)); }
  return { k: min(WIDE / (x1 - x0), TALL / (y1 - y0)), mid: (x0 + x1) / 2, y0, y1, x0, x1 };
}

/** its picture, `s` pixels square: for the menu (js/menu.js) */
export function picture(ctx, img, name, s) {
  const L = layout(name), f = fit(L), k = min(s * 0.9 / (f.x1 - f.x0), s * 0.9 / (f.y1 - f.y0)), cx = s / 2 - f.mid * k, cy = s / 2 + (f.y0 + f.y1) / 2 * k;
  for (const q of L) { const [x, y, w, h] = rectOf('costumes', q.n), W = q.w * k, H = tall(q) * k; ctx.drawImage(img, x, y, w, h, cx + q.x * k - W * q.px, cy - q.y * k - H * q.py, W, H); }
}

const TAPE = [[-0.2, 0.1, 0.5], [0.16, -0.06, -0.6]];
function build(name) {
  const L = layout(name), f = fit(L), k = f.k, g = new THREE.Group(), parts = [], card = craftMat('#c9995c', 'balsa'), strap = craftMat('#ef6b57', 'felt'), tape = craftMat('#fff6e2'), sides = [], tapes = [];
  const y0 = -f.y0 * k + LOW;                                                       // the middle of the picture, over the ground
  for (const s of [-1, 1]) {
    // the picture looks along +x and faces +z; he looks along +z. So a quarter turn, and the far one inside out
    const side = new THREE.Group(), flat = new THREE.Group(); side.add(flat); flat.rotation.y = -PI / 2; flat.scale.z = -s; side.position.x = s * SIDE; g.add(side); sides.push(side);
    L.forEach((q, i) => {
      const pin = new THREE.Group(), o = piece('costumes', q.n, q.w * k, q.px, q.py); o.children[0].position.set(0.008, -0.012, -0.022); pin.add(o); pin.position.set((q.x - f.mid) * k, q.y * k + y0, i * 0.022); flat.add(pin);
      if (q.as || q.n.endsWith('Gift')) parts.push({ pin, side: s, one: !THINGS[name] || q.as === 'eyes', as: q.as, r: (q.r || 0) * k, x: pin.position.x, y: pin.position.y, w: q.w * k, k: i });
    });
    const b = craftBox(0.028, 0.44, 0.085, strap); b.position.set(-s * 0.075, 0.76, 0.01); b.rotation.z = s * 0.34; side.add(b);        // …over his shoulder
    TAPE.forEach(([x, y, r], i) => { const t = new THREE.Group(); for (const a of [0.6, -0.6]) { const o = craftBox(0.3, 0.09, 0.012, tape); o.rotation.z = a + r; t.add(o); } t.position.set(x, y + y0, 0.09); t.visible = false; flat.add(t); tapes.push({ t, i }); });
  }
  // the ends of the box, for when he turns round
  for (const s of [-1, 1]) { const o = craftBox(SIDE * 2 - 0.04, 0.24, 0.04, card); o.position.set(0, min(y0, 0.62), s * 0.2); o.userData.noShadow = true; g.add(o); }
  g.traverse((o) => { if (o.isMesh) o.userData.noShadow = true; });
  return { g, parts, sides, tapes, rocks: THINGS[name]?.rocks };
}

export class Wear {
  /** `kid`: js/kid.js. Everything here is in his own space: his boots at 0, forward +z */
  constructor(kid) { Object.assign(this, { kid, name: null, now: null, made: {}, left: 0, s: 1, v: 0, tip: 0, tv: 0, roll: 0, dy: 0, dv: 0, gone: 0, t: 0, was: null }); this.rig = new THREE.Group(); kid.group.add(this.rig); }

  /** put it on, or take it off with null */
  put(name, pop = true) {
    if (this.now) this.now.g.visible = false; this.name = name; this.now = name ? (this.made[name] ??= build(name)) : null; this.left = name ? BUMPS : 0; this.gone = 0; if (!this.now) return;
    if (!this.now.g.parent) this.rig.add(this.now.g); this.now.g.visible = true; this.fix(); if (pop) { this.s = 0.05; this.v = 0; } else this.s = 1;
  }
  fix() { this.now.sides.forEach((o, i) => { o.position.set((i ? 1 : -1) * SIDE, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); }); this.now.tapes.forEach((q) => { q.t.visible = q.i < BUMPS - this.left; }); }
  /** the next flag puts it right again */
  mend() { if (this.now && this.left < BUMPS) { const was = this.left; this.left = BUMPS; this.gone = 0; this.fix(); if (!was) this.s = 0.05; } }
  /** something ran into him: does the box take it? */
  bump(from) {
    if (!this.now || this.left < 1 || !this.rig.visible) return false;
    this.left--; this.v = -7; this.tv += 9 * (from ?? 1); this.fix(); if (!this.left) this.gone = 1e-3; return true;
  }

  update(state, at = {}) {
    const a = this.kid.actor, C = this.now; if (!C || !a) return;
    const dt = clamp(a.now - this.t, 0, 0.05); this.t = a.now; const still = a.still, W = a.wearAt;
    const on = state !== 'ride' && state !== 'mount' && state !== 'dismount' && !(this.gone >= 1) && !!W; this.rig.visible = on; if (!on || !dt) return;
    // it follows his hips, a little late
    const vx = (at.vx ?? 0) * (at.face ?? 1), vy = at.vy ?? 0;
    for (let h = dt; h > 1e-5; h -= 1 / 120) { const q = min(h, 1 / 120); this.v += ((1 - this.s) * 420 - this.v * 17) * q; this.s = clamp(this.s + this.v * q, 0.05, 1.3); this.tv += (-this.tip * 190 - this.tv * 11 - (vx - (this.vx ?? vx)) * 26 * (still ? 0 : 1)) * q; this.tip = clamp(this.tip + this.tv * q, -16, 16); this.dv += ((clamp(-vy * 0.009, -0.09, 0.05) - this.dy) * 300 - this.dv * 15) * q; this.dy += this.dv * q; }
    this.vx = (this.vx ?? vx) + (vx - (this.vx ?? vx)) * min(1, dt * 9);
    const r = this.rig, back = at.blocked && state !== 'climb' ? -0.15 : 0; this.back = (this.back || 0) + (back - (this.back || 0)) * min(1, dt * 10);
    r.quaternion.setFromEuler(E.set((W.tip + this.tip) * RAD, (W.yaw + (state === 'climb' ? 0 : near0(this.kid.group.rotation.y))) * RAD, W.roll * RAD, 'YZX')); r.scale.set(this.s, this.s, this.s);
    // turned about his hips, so a somersault takes it along
    V.set(0, -W.hip * this.s, 0).applyQuaternion(r.quaternion); r.position.set(V.x, W.y + V.y + (still ? 0 : this.dy), W.z + V.z + this.back);
    const go = still ? 0 : vx; this.way = (this.way || 0) + go * dt;
    const near = this.kid.group.rotation.y > 0 ? -1 : 1;                              // one head, on the side we see
    for (const p of C.parts) {
      const T = a.now; if (p.one) p.pin.visible = p.side === near;
      if (p.as === 'wheel') p.pin.rotation.z = -this.way / max(0.1, p.w / 2);
      else if (p.as === 'rod') { const z = this.way / 0.11; p.pin.position.set(p.x + cos(-z) * p.r, p.y + sin(-z) * p.r, p.pin.position.z); }
      else if (p.as === 'head') p.pin.rotation.z = still ? 0 : sin(T * 2.1) * 0.05 + clamp(vy * 0.022, -0.22, 0.26) + sin(this.way * 5) * 0.05 * min(1, abs(vx) / 3);
      else if (p.as === 'tail') p.pin.rotation.z = still ? 0 : sin(T * (abs(vx) > 1 ? 13 : 4)) * 0.2;
      else if (p.as === 'eyes') p.pin.scale.y = !still && (T * 0.31) % 1 > 0.965 ? 0.12 : 1;
    }
    if (C.rocks && !still) r.rotateX(sin(a.now * 2.4) * 0.05);
    // the third bump: the two halves go their own ways
    if (this.gone > 0) { this.gone += dt / 0.8; const u = min(1, this.gone); C.sides.forEach((o, i) => { const s = i ? 1 : -1; o.position.set(s * (SIDE + u * 0.5), 1.5 * u - 3.4 * u * u + u * 0.6, -u * 1.2 * (i ? 1 : 0.6)); o.rotation.set(-u * 3 * (i ? 1 : -1), 0, s * u * 1.4); o.scale.setScalar(max(0.001, 1 - u * u)); }); if (this.gone >= 1) r.visible = false; }
  }
  /** what his arms are doing: holding on to the sides of it */
  get holds() { return !!this.now && this.rig.visible && !this.gone; }
  debug() { return { name: this.name, left: this.left, on: !!this.now && this.rig.visible, gone: +this.gone.toFixed(2) }; }
}
/** he stands a little turned to us; the pictures stand almost flat to us */
const near0 = (turn) => (turn > 0 ? 1 : -1) * 9;
const E = new THREE.Euler(), V = new THREE.Vector3();
