// EERI: the village fair, off the fair sheet (art PR #39). The data is js/fair-parts.js: a seesaw that
// throws him up on the hayloft, and a balloon that carries him home over the hills. And the hay
// lift, which is js/hoist.js in the farm's own clothes.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=140';
import { piece } from './farm-cast.js?v=140';
import { Catapult } from './world3-events.js?v=140';
import { GROUND } from './parts.js?v=140';
import { HEAVY } from './harvest-kinds.js?v=140';
import { BALLOON } from './fair-parts.js?v=140';
import { PAL, mix } from './palette.js?v=140';

const { sin, cos, PI, max, min, abs, hypot, atan2 } = Math, clamp = (v, a, b) => max(a, min(b, v));
const put = (g, n, w, x, y, z, px = 0.5, py = 0.5, h = 0) => { const o = piece('fair', n, w, px, py, h); o.position.set(x, y, z); g.add(o); return o; };
/** a length of rope from a to b, both of them where it is tied */
const tie = (g, [ax, ay], [bx, by], z) => { const l = hypot(bx - ax, by - ay), o = put(g, 'cord', l, (ax + bx) / 2, (ay + by) / 2, z, 0.5, 0.5, 0.11); o.rotation.z = atan2(by - ay, bx - ax); return o; };

// ---- the seesaw -----------------------------------------------------------------------
const LONG = 6, HIGH = 9.1, LAND = 1.33;                 // how high the sacks hang, and where the board stops them
export class Seesaw extends Catapult {
  build(scene) {
    const d = this.def, mid = d.x + LONG / 2, b = this.board = new THREE.Group(); b.position.set(mid, 4.62, -0.1); scene.add(b);
    const deck = craftBox(LONG, 0.1, 1.2, craftMat(mix(PAL.EARTH[3], PAL.CLOUD, 0.45), 'balsa')); deck.position.y = 0.05; b.add(deck);
    put(b, 'plank', LONG + 0.06, 0, 0.12, 0.64, 0.5, 0); put(scene, 'barrel', 1.35, mid, 4.64, 0.5);
    // the sacks, their wheel, and the beam it is nailed to, which hangs from the flies as everything up there does
    const sx = this.sx = d.x + LONG - 0.95, top = this.beamY = HIGH + 3.6;
    put(scene, 'beam', 2.7, sx + 0.55, top + 0.1, -0.5); for (const k of [-1, 1]) { const s = craftBox(0.045, 14, 0.045, craftMat(PAL.CLOUD)); s.position.set(sx + 0.55 + k * 1.08, top + 7.2, -0.56); s.userData.noShadow = true; scene.add(s); }
    this.wheel = put(scene, 'pulley', 1.24, sx + 0.6, top - 0.3, -0.4);
    this.sacks = new THREE.Group(); this.sacks.position.set(sx, HIGH, -0.1); scene.add(this.sacks); if (d.how) HEAVY[d.how](this.sacks, LAND); else put(this.sacks, 'sacks', 2.1, 0, 0, 0, 0.5, 1);
    this.rope = put(scene, 'rope', 0.13, sx, top - 0.3, -0.36, 0.5, 0, 1); this.end = put(scene, 'rope', 0.13, sx + 1.2, top - 0.3, -0.42, 0.5, 0, 1);
    this.pose(0);
  }

  // `a` is how far over the tree in the wood would be: here it is how far down the sacks are
  pose() {
    const full = PI / 2 - 0.12, a = clamp(this.a, 0, full), k = a < 0.72 ? a * 0.13 : 0.094 + (a - 0.72) / (full - 0.72) * 0.906, y = HIGH - (HIGH - GROUND - 0.36) * k;
    this.sacks.position.y = y; this.sacks.rotation.z = this.state === 'hang' ? sin(this.t * 7) * 0.05 : this.state === 'back' ? sin(this.t * 9) * 0.04 : 0;
    const t = this.beamY - 0.3, l = max(0.2, t - y - LAND); this.rope.scale.y = l; this.end.scale.y = max(0.3, 5.6 - l); this.wheel.rotation.z = -l / 0.62;
  }

  debug() { return { is: 'seesaw', x: this.def.x, state: this.state, shots: this.shots }; }
}

// ---- the balloon ----------------------------------------------------------------------
const RIM = 1.12, SKIRT = 3.0, WIDE = 4.7;
export class Balloon {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x0, y: level.groundTop(def.x0, GROUND + 1), vx: 0, vy: 0, t: 0, state: 'wait', rides: 0, fire: 0, burst: 0, glow: 0, hiss: 0, cool: 0, cue: 'float' });
    const g = this.group = new THREE.Group(); g.name = 'balloon'; scene.add(g);
    for (const s of [-1, 1]) { tie(g, [s * 0.95, RIM], [s * 0.62, SKIRT + 0.15], -0.35); tie(g, [s * 1.16, RIM - 0.06], [s * 0.8, SKIRT + 0.15], 0.5); }
    this.top = put(g, 'envelope', WIDE, 0, SKIRT, 0.1, 0.5, 1); this.flame = put(g, 'flame', 0.62, 0, SKIRT - 0.95, 0.06, 0.5, 1);
    const burner = craftBox(0.5, 0.14, 0.3, craftMat(PAL.STEEL[1])); burner.position.set(0, SKIRT - 1, 0.04); g.add(burner);
    const back = craftBox(2.34, 0.9, 0.06, craftMat(PAL.EARTH[1], 'card')); back.position.set(0, 0.55, -0.42); g.add(back);
    put(g, 'wicker', 2.56, 0, -0.02, 0.46, 0.5, 1); this.bags = [-1, 1].map((s) => put(g, 'bag', 0.46, s * 1.12, RIM - 0.2, 0.52, 0.5, 0.06));
    this.place(0);
  }

  // while he is in it js/kid.js hands it the whole step. Either of them can work the flame: a held
  // jump, or (Ade beside him) one press at a time
  drive(p, dt, input) {
    if (this.state !== 'ride') { p.cart = null; return false; }
    const d = this.def, B = BALLOON, left = d.x1 - this.x; this.rt += dt;
    if (input.take('jump') || input.take('up')) { this.burst = 0.45; this.lit = true; } this.burst -= dt;
    const up = input.down?.jump || input.down?.up || this.burst > 0, g = this.level.groundTop(this.x, this.y + 0.6), low = this.rt < 1.1 || left < 5 ? 0 : B.clear;
    this.fire = up || this.rt < 1.1 ? 1 : 0;
    // off by itself, and down by itself: only the middle of it is his
    let want = this.rt < 1.1 ? 2.8 : up ? B.up : input.down?.down ? -B.down * 2 : -B.down;
    if (left < 5) { want = clamp((g - this.y) * 1.6, -5, 1); this.fire = 0; }
    this.vy += (want - this.vy) * min(1, dt * 3.2); this.vx += ((left < 5 ? max(1.6, left * 0.8) : B.speed) - this.vx) * min(1, dt * 1.6);
    this.x = min(d.x1, this.x + this.vx * dt); this.y += this.vy * dt;
    if (this.y < g + low) { this.y += (g + low - this.y) * min(1, dt * 9); this.vy = max(this.vy, 0); } if (this.y < g) this.y = g; if (this.y > B.top) { this.y = B.top; this.vy = min(0, this.vy); }
    Object.assign(p, { justLanded: false, x: this.x, y: this.y + B.floor, vx: this.vx, vy: 0, grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    const k = p.kid;
    if (this.x >= d.x1 - 0.02 && this.y < g + 0.3) {
      this.state = 'done'; this.cool = 1.4; Object.assign(p, { cart: null, vx: 5, vy: 9, cutJump: false }); k.group.rotation.z = 0; k.actor?.bounced?.(); return true;
    }
    k.setFace(1); Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx: 0, vy: 0, ax: 0, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null });
    k.pose(this.pose, p.t); const e = max(0, 1 - this.rt / 0.25) ** 2;
    k.group.position.set(this.x + this.from[0] * e, p.y + this.from[1] * e, 0.02); k.group.rotation.z = this.lean; k.group.visible = true; k.group.scale.setScalar(p.size || 1); k.shadow.visible = false;
    return true;
  }

  /** one hand on the flame, or a look over the side */
  get pose() { return this.fire ? 'hang' : 'idle'; }
  get lean() { return this.group.rotation.z; }

  place(dt) {
    const s = this.still ? 0 : 1, g = this.group; this.glow += (this.fire - this.glow) * min(1, dt * 12);
    g.position.set(this.x, this.y + (this.state === 'wait' ? 0 : sin(this.t * 1.9) * 0.05 * s), 0); g.rotation.z = (sin(this.t * 1.3) * 0.02 * (this.state === 'wait' ? 0.5 : 1) - this.vx * 0.008) * s;
    this.top.scale.set(1 + this.glow * 0.025 + sin(this.t * 1.7) * 0.006 * s, 1 + this.glow * 0.035, 1);
    this.flame.visible = this.glow > 0.05; this.flame.scale.set(0.8 + this.glow * 0.25, this.glow * (0.95 + sin(this.t * 31) * 0.16 * s), 1);
    this.bags.forEach((b, i) => { b.rotation.z = (sin(this.t * 2.2 + i * 1.8) * 0.09 - this.vx * 0.03) * s; });
  }

  update(dt, w) {
    this.t += dt; dt = min(dt, 0.05); this.still = w.reduced; this.cool -= dt; const p = w.player, d = this.def, g = this.level.groundTop(d.x0, GROUND + 1);
    if (this.state === 'wait') {
      this.fire = !w.reduced && abs(p.x - this.x) < 9 && sin(this.t * 1.1) > 0.86 ? 0.55 : 0;        // it coughs a little when he comes, so that he looks up
      if (w.mode === 'foot' && this.cool <= 0 && !p.cart && !p.climbing && p.mercyT <= 0 && abs(p.x - this.x) < 0.7 && p.y > this.y - 0.4 && p.y < this.y + 1.3) {
        Object.assign(this, { state: 'ride', rt: 0, vx: 0, vy: 0, lit: false, burst: 0, from: [p.x - this.x, p.y - this.y - BALLOON.floor] }); this.rides++; p.cart = this; w.audio.found(1); w.audio.toot(); w.magic.burst(this.x, this.y + 1.4, 18, 0.7);
      }
    } else if (this.state === 'ride') {
      if (p.cart !== this) { this.state = 'done'; this.cool = 0.6; this.fire = 0; }
      this.hiss -= dt; if (this.fire && this.hiss < 0) { this.hiss = 0.16; w.audio._noise(0.24, 0.05, 620 + (w.reduced ? 0 : sin(this.t * 9) * 90), 0.8); }
    } else if (this.cool <= 0) {
      // up, and back over his head to where it stood, for whoever wants another go
      const far = this.x - d.x0, home = far < 0.05, to = home ? g : BALLOON.top + 1.5; this.fire = !home && this.y < to - 0.4 ? 1 : 0;
      this.vx = home ? 0 : -min(9, far * 1.5 + 0.4) * clamp((this.y - g - 1) / 4, 0, 1); this.x = max(d.x0, this.x + this.vx * dt); this.y += clamp((to - this.y) * 1.4, -5, 5) * dt;
      if (home && this.y < g + 0.06) { this.y = g; this.state = 'wait'; }
    } else { this.vx = 0; this.fire = 0; }
    this.place(dt);
  }

  debug() { return { type: 'Balloon', x: +this.x.toFixed(2), y: +this.y.toFixed(2), state: this.state, rides: this.rides }; }
}

// ---- the hay lift ---------------------------------------------------------------------
/** What js/hoist.js looks like on a farm: `w` cells wide, its beam `top` up. The rest of it, how it goes, is the lift's own. */
export function hayLift(h, w, top) {
  const s = h.shaft, wood = craftMat(mix(PAL.EARTH[3], PAL.CLOUD, 0.45), 'balsa'), red = craftMat('#c8322c', 'card'), px = w / 2 + 0.42;
  for (const k of [-1, 1]) { for (let y = 0; y < top; y += 1.5) { const l = min(1.5, top - y), b = craftBox(0.24, l - 0.02, 0.24, (y / 1.5) % 2 ? wood : red); b.position.set(k * px, y + l / 2, -0.95); s.add(b); } }
  put(s, 'beam', w + 1.7, 0, top, -0.8); h.wheel = new THREE.Group(); h.wheel.position.set(0, top - 0.42, -0.4); s.add(h.wheel); put(h.wheel, 'pulley', 1.15, 0, 0, 0);
  const deck = craftBox(w, 0.12, 1.3, wood); deck.position.set(0, -0.06, 0); h.group.add(deck); put(h.group, 'deck', w + 0.24, 0, 0.12, 0.68, 0.5, 0);
  const rope = (g, z) => { const o = put(g, 'rope', 0.13, 0, 0, z, 0.5, 0.5, 1); return o; };
  for (const k of [-1, 1]) { const l = hypot(w / 2 - 0.1, 2.1), o = put(h.group, 'cord', l, k * (w / 4 + 0.02), 1.06, -0.5, 0.5, 0.5, 0.11); o.rotation.z = atan2(2.1, -k * (w / 2 - 0.1)); }
  h.cable = rope(h.group, 0); h.rope = rope(s, 0); h.stone = new THREE.Group(); s.add(h.stone); put(h.stone, 'sack', 0.72, 0, 0.36, 0.02, 0.5, 0);
}
export const FAIR = { Seesaw, Balloon };
