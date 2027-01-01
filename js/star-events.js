// EERI: THE STAR RUN (js/star-parts.js has the places and what it is for).
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M, lit } from './domino-events.js?v=135';
import { Fluff, bit } from './farm-events.js?v=135';
import { arrowCard } from './gizmos.js?v=135';
import { starShape } from './night-kinds.js?v=135';
import { GROUND } from './parts.js?v=135';
import { MOVES, HW, PRESENT, stepAt, beatAt } from './star-parts.js?v=135';

const { sin, cos, PI, max, min, abs } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean), quiet = (o) => { o.traverse((q) => { q.castShadow = false; q.userData.noShadow = true; }); return o; };
const thick = (r, d, m, k = 0.5) => new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(r, k), { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3 }).translate(0, 0, -d / 2), m), flat = (o) => { o.rotation.x = PI / 2; return o; };

// what he stands on: its top at 0, `h` half as wide as it is
export const LOOKS = {
  planks(g, h, k) { const a = M(['#e8b45c', '#dfa24c'][k % 2], 'balsa'), red = M('#e2503f'); for (let i = 0; i < 3; i++) block(g, h * 2, 0.18, 0.4, 0, -0.09, -0.46 + i * 0.44, a); for (const s of [-1, 1]) { block(g, 0.24, 0.16, 1.3, s * (h - 0.32), -0.25, 0, red); for (const z of [-0.46, 0.42]) quiet(cyl(g, 0.06, 0.06, 0.03, s * (h - 0.32), 0.01, z, M('#7b8590'), 12)); } },
  rings(g, h, k) { const c = M(['#f0604f', '#38a6c9', '#f6b52e'][k % 3], 'felt'), w = M('#fff8ea', 'felt'); for (let i = 0; i < 8; i++) { const o = put(g, new THREE.Mesh(new THREE.TorusGeometry(h - 0.3, 0.3, 12, 8, PI / 4), i % 2 ? w : c), 0, -0.3, 0); o.rotation.set(PI / 2, 0, i * PI / 4); } cyl(g, h - 0.42, h - 0.42, 0.08, 0, -0.14, 0, M('#bfe9f2'), 28); },
  pies(g, h, k) { const crust = M('#d99a4e', 'felt'), top = M('#f0c07a', 'felt'), jam = M(['#c33b4a', '#7a4fa0', '#e88a2c'][k % 3], 'felt'); cyl(g, h, h - 0.28, 0.4, 0, -0.26, 0, M('#aab6c0'), 32); cyl(g, h - 0.08, h - 0.08, 0.12, 0, -0.08, 0, jam, 32); for (const q of [-0.5, 0, 0.5]) { block(g, 0.17, 0.07, 2 * Math.sqrt(max(0.1, (h - 0.1) ** 2 - q * q)), q, -0.02, 0, top); block(g, 2 * Math.sqrt(max(0.1, (h - 0.1) ** 2 - q * q)), 0.07, 0.17, 0, -0.03, q, top); } for (let i = 0; i < 14; i++) ball(g, 0.15, cos(i * PI / 7) * (h - 0.05), -0.1, sin(i * PI / 7) * (h - 0.05), crust); },
  leaves(g, h, k) { const c = ['#5fae45', '#e08a2e', '#d8b02e'][k % 3], m = M(c, 'felt'), dk = M('#3f7a35', 'felt'), s = new THREE.Shape(); s.moveTo(-h - 0.1, 0); s.bezierCurveTo(-h * 0.5, 0.95, h * 0.5, 0.95, h + 0.15, 0); s.bezierCurveTo(h * 0.5, -0.95, -h * 0.5, -0.95, -h - 0.1, 0); const o = put(g, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 2 }), m), 0, -0.05, 0); flat(o); block(g, h * 2 + 0.7, 0.07, 0.09, -0.2, -0.01, 0, dk); for (const x of [-0.5, 0, 0.5]) for (const q of [-1, 1]) { const v = block(g, 0.06, 0.05, 0.6, x + 0.16, -0.01, q * 0.3, dk); v.rotation.y = q * 0.65; } },
  clouds(g, h) { const c = new THREE.MeshLambertMaterial({ color: '#eef2ff', emissive: '#8fa4e8', emissiveIntensity: 0.4 }); for (const [x, r] of [[-0.62, 0.36], [0, 0.44], [0.62, 0.38], [-0.3, 0.38], [0.34, 0.4]]) { const o = ball(g, r, x * h, -0.24, 0.1, c); o.scale.set(1.1, 0.55, 1.35); } const s = quiet(put(g, thick(0.17, 0.05, lit('#ffd23f', 0.7)), 0, -0.24, 0.72)); void s; },
  tyres(g, h, k) { const b = M('#3d4148', 'felt'); flat(ring(g, h - 0.28, 0.28, 0, -0.28, 0, b)); cyl(g, h - 0.36, h - 0.36, 0.1, 0, -0.1, 0, M(['#ffc22e', '#ef6b3c', '#4f9fd0'][k % 3]), 28); for (let i = 0; i < 18; i++) { const o = block(g, 0.1, 0.34, 0.09, cos(i * PI / 9) * (h - 0.01), -0.28, sin(i * PI / 9) * (h - 0.01), M('#2c3036')); o.rotation.y = -i * PI / 9; } },
};
// what a landing on it sounds like, and up the scale they go
const VOICE = { planks: ['triangle', 0.14], rings: ['sine', 0.2], pies: ['triangle', 0.22], leaves: ['sine', 0.12], clouds: ['sine', 0.45], tyres: ['square', 0.08] }, UP = [0, 2, 4, 7, 9, 12];

// THE PAPER DOOR to the hidden room (js/secret-parts.js), up on the last step, once the world's three stars are his
class Door {
  constructor(scene, x, y, gold) {
    this.x = x; this.y = y; this.u = 0; this.open = 0; const g = this.o = group(scene, x, y, -0.55); g.visible = false; const wood = M('#8a5a3a', 'balsa');
    block(g, 1.3, 2.2, 0.06, 0, 1.12, -0.08, lit('#fff0a8', 1)); for (const s of [-1, 1]) block(g, 0.18, 2.42, 0.3, s * 0.72, 1.2, 0, wood); block(g, 1.62, 0.2, 0.3, 0, 2.36, 0, wood); put(g, thick(0.36, 0.12, gold), 0, 2.72, 0.05);
    const leaf = this.leaf = group(g, -0.62, 0, 0.1); block(leaf, 1.24, 2.2, 0.08, 0.62, 1.12, 0, M('#3f7fc4')); put(leaf, thick(0.3, 0.05, gold), 0.62, 1.5, 0.07); ball(leaf, 0.08, 1.08, 1.02, 0.1, gold);
  }
  update(dt, there, w, at) { this.u = clamp(this.u + (there ? 1 : -1) * dt * 3.5, 0, 1); const s = this.u + sin(this.u * PI) * 0.2; this.o.visible = this.u > 0.01; this.o.scale.set(s, s, s); this.o.position.y = this.y = at; const near = there && this.u >= 1; const was = this.open; this.open = clamp(this.open + (near ? 1 : -1) * dt * 1.6, 0, 1); if (!was && this.open) w.audio.found(2); this.leaf.rotation.y = -1.9 * this.open * (2 - this.open); if (this.open > 0.9 && !this.gone) for (const p of them(w)) if (abs(p.x - this.x) < 0.5 && abs(p.y - at) < 0.7) { this.gone = true; w.audio.mount(); return true; } return false; }
}

// where a step was and will be again: a pale ring, and it fills up until the step is back
const D0 = (def, scene, x, y, hw, night) => {
  if (def.move !== 'beat') return null; const g = group(scene, x, y - 0.2, -0.05), m = new THREE.MeshBasicMaterial({ color: night ? '#aeb8ff' : '#ffffff', transparent: true, opacity: 0.75, depthWrite: false }), pale = m.clone(); pale.opacity = 0.4;
  g.rotation.x = 0.35; flat(put(g, new THREE.Mesh(new THREE.TorusGeometry(hw - 0.1, 0.05, 8, 40), m), 0, 0, 0)); g.userData.fill = flat(put(g, new THREE.Mesh(new THREE.CircleGeometry(hw - 0.16, 36), pale), 0, 0, 0)); pale.side = THREE.DoubleSide; g.visible = false; return quiet(g);
};

export class Starrun {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, t: 0, left: 0, state: 'wait', cap: 0, cv: 0, got: 0, tries: 0, best: 0, fresh: null, had: new Map() }); const night = level.world === 'nightshift';
    const gold = night ? lit('#ffc935', 0.5) : M('#ffc22e'), g = this.group = group(scene, def.x, GROUND, -0.35); g.name = 'starrun'; cyl(g, 1.0, 1.12, 0.22, 0, 0.11, 0, M('#fff3da'), 32); const c = this.top = group(g, 0, 0.42, 0); cyl(c, 0.8, 0.8, 0.42, 0, -0.05, 0, M('#3f7fc4'), 32); const s = put(c, thick(0.56, 0.06, gold), 0, 0.2, 0.04); flat(s); s.rotation.z = PI;
    const post = this.sign = group(g, 0, 0, -0.75); block(post, 0.1, 1.5, 0.1, 0, 0.75, 0, M('#b9824d', 'balsa')); this.badge = put(post, thick(0.46, 0.1, gold), 0, 1.75, 0);
    this.arrow = arrowCard(0.8, '#ffb01f', '#7a4a0c'); this.arrow.rotation.z = PI; scene.add(this.arrow); const hw = HW[def.look];
    this.list = def.steps.map(([x, y], k) => {
      const o = group(scene, x, y, -0.05); LOOKS[def.look](o, hw, k); const string = quiet(block(o, 0.03, 13, 0.03, 0, 6.4, -0.6, M(night ? '#7c86b8' : '#fff8ea'))); o.visible = false;
      const q = { k, o, string, x, y, vx: 0, vy: 0, u: 0, here: false, dip: 0, dv: 0, hold: 0, gone: 0, fall: 0, had: [], ghost: D0(def, scene, x, y, hw, night), top() { return this.y; }, overlaps(px, phw) { return this.here && abs(px - this.x) < hw + phw * 0.6; } }; level.platforms.push(q); return q;
    });
    this.star = group(scene, def.star[0], def.star[1], 0); this.pale = new THREE.MeshLambertMaterial({ color: '#dfe6ee', transparent: true, opacity: 0.55 }); this.gold = lit('#ffcf3a', 0.55); this.body = put(this.star, thick(0.62, 0.16, this.gold), 0, 0, 0); this.star.visible = false;
    const out = def.steps.at(-1)[0] > def.steps.at(-2)[0] ? 1 : -1; this.side = out * hw * 0.72; this.door = new Door(scene, def.star[0] + this.side, def.star[1] - 1.25, gold);
    this.bits = new Fluff(scene, bit(new THREE.ShapeGeometry(starShape(0.13)), ['#ffd23f', '#fff3b0', '#ff9c5a']), 44);
  }

  start(w, p) {
    this.state = 'run'; this.left = MOVES[this.def.move].time; this.t = 0; this.tries++; this.run = 0; this.cv = -6; for (const q of this.list) Object.assign(q, { hold: 0, gone: 0, fall: 0, u: 0 }); w.audio.clank(); w.audio.found(1); w.shake?.(0.25);
    if (p) { Object.assign(p, { vy: 8.5, grounded: false, justBounced: true, cutJump: false, falls: 0 }); p.kid?.actor?.flung?.(); } this.bits.puff(this.x, GROUND + 0.7, 12, 1);
  }

  update(dt, w) {
    this.bits.update(dt); if (abs(w.x - this.x) > 36 && !(w.other && abs(w.other.x - this.x) < 36)) { if (this.state !== 'wait') this.fold(w, true); return; }
    if (this.fresh === null) { this.fresh = !w.starred?.(); if (!this.fresh) this.body.material = this.pale; }
    const D = this.def, m = MOVES[D.move], foot = w.mode === 'foot', still = w.reduced, h = min(dt, 0.03), T = (this.clock = (this.clock || 0) + dt); this.t += dt;
    // the button: he comes down on it
    for (const p of them(w)) { const was = this.had.get(p) ?? p.y, H0 = GROUND + 0.62; this.had.set(p, p.y); if (this.state === 'wait' && (foot || p !== w.player) && !p.cart && p.vy <= 0 && !p.grounded | (was > p.y + 0.001) && abs(p.x - this.x) < 1.05 && was >= H0 - 0.05 && was < H0 + 1.5 && p.y <= H0 + 0.04) { this.start(w, p); break; } }
    const on = this.state !== 'wait'; if (on) {
      const was = this.left; this.left -= dt; if (this.state === 'run' && this.left < 5 && Math.ceil(was * 2) !== Math.ceil(this.left * 2)) w.audio._blip(this.left < 2 ? 880 : 660, 0.05, 'triangle', 0.09, 1);
      if (this.left <= 0) this.fold(w);
    }
    for (const q of this.list) {
      const riders = them(w).filter((p) => p.carrier === q), [x, y] = stepAt(D, q.k, still && D.move === 'spin' ? this.t * 0.8 : this.t), dx = x - q.x, base = y + q.dip;
      let show = this.state !== 'wait' && this.t > q.k * 0.12, warn = this.left < 2.5 && this.state === 'run' ? 1 : 0;
      const stay = this.state === 'won';                 // he has the star: nothing falls or goes away under him now
      if (D.move === 'beat' && show && !stay) { const [is, near, back] = beatAt(q.k, this.t); show = is || this.t < 1.2; q.near = show ? near : 0; q.back = back; const n = Math.floor(q.near * 3 + 0.999); if (n > (q.n || 0) && riders.length) w.audio._blip([523, 440, 349][n - 1], 0.09, 'sine', 0.16, 1); q.n = n; } else q.near = 0;
      if (D.move === 'drop') { if ((riders.length && !stay) || q.hold) q.hold += dt; if (q.hold > m.hold && !q.gone) { q.gone = 1e-3; w.audio._blip(300, 0.2, 'triangle', 0.1, 0.5); } if (q.gone) { q.gone += dt; if (q.gone < 0.6) q.fall += dt * 9 * q.gone * 4; else show = false; if (q.gone > m.back) Object.assign(q, { gone: 0, hold: 0, fall: 0, u: 0 }); } warn = max(warn, q.hold / m.hold * 0.8); }
      q.u = clamp(q.u + (show ? 1 : -1) * dt * 5.5, 0, 1); q.here = show && q.u > 0.35 && !(q.gone > 0.12);
      them(w).forEach((p, i) => { const now = riders.includes(p); if (now && !q.had[i]) { q.dv = -2.2; const [type, long] = VOICE[D.look]; w.audio._blip(262 * 2 ** (UP[q.k] / 12), long, type, type === 'square' ? 0.06 : 0.17, 1); this.best = max(this.best, q.k + 1); this.run = max(this.run, q.k + 1); } q.had[i] = now; });
      q.dv += (-130 * q.dip - 10 * q.dv) * h; q.dip = clamp(q.dip + q.dv * h, -0.25, 0.1);
      if (dx) for (const p of riders) p.x = w.level.moveX(p.box(), dx).x; q.x = x; q.y = base - q.fall; q.o.visible = q.u > 0.01; if (q.ghost) { q.ghost.visible = D.move === 'beat' && on && !show && this.state === 'run' && this.t > 1.2; q.ghost.userData.fill.scale.setScalar(max(0.02, q.back || 0)); }
      // it will be gone in a moment: three slow breaths, smaller each time
      const s = (q.u + sin(q.u * PI) * 0.22) * (1 - 0.2 * (q.near || 0) - (still ? 0 : 0.14 * abs(sin((q.near || 0) * PI * 3)))); q.o.scale.set(s, s, s); q.o.position.set(x + (warn > 0 && !still ? sin(T * 46 + q.k) * 0.045 * warn : 0), q.y, -0.05); q.string.visible = q.fall === 0; q.o.rotation.z = still ? 0 : sin(T * 1.3 + q.k) * 0.02;
    }
    // the door, if there is one: it goes along with the last step
    if (on || this.door.u) { const end = this.list.at(-1); this.door.x = end.x + this.side; this.door.o.position.x = this.door.x; if (this.door.update(dt, on && this.left > 0.4 && end.u > 0.9 && !end.gone && !!w.hidden?.(), w, end.y)) w.through?.(this.x - 2); }
    // the star
    const S = this.star, up = this.state === 'run'; S.visible = up; if (up) { const k = min(1, this.t * 1.6), end = this.list[this.list.length - 1]; S.scale.setScalar(k + sin(k * PI) * 0.2); S.position.set(end.x, D.star[1] + (still ? 0 : sin(T * 2.4) * 0.1), 0); S.rotation.y = still ? 0 : T * 1.8; for (const p of them(w)) if (abs(p.x - S.position.x) < 0.95 && abs(p.y + 0.8 - S.position.y) < 1.15) { this.take(w); break; } }
    this.cv += (((on ? -0.26 : 0) - this.cap) * 240 - this.cv * 15) * h; this.cap = clamp(this.cap + this.cv * h, -0.3, 0.08); this.top.position.y = 0.42 + this.cap; this.badge.rotation.y = still ? 0 : on ? T * 6 : sin(T * 1.4) * 0.5;
    const a = this.arrow; a.visible = !on && foot && abs(w.x - this.x) < 6 && w.y < GROUND + 3; a.position.set(this.x, GROUND + 2.9 + (still ? 0 : abs(sin(T * 3.4)) * 0.25), 0.3);
  }

  take(w) {
    this.got++; this.star.visible = false; this.state = 'won'; const [x, y] = [this.star.position.x, this.star.position.y]; this.bits.puff(x, y, 26, 2.2); w.paper?.(x, y + 0.5, 60, 1); w.magic.burst(x, y, 34, 1); w.audio.found(3); w.audio.friend?.(); w.gift?.(this.fresh ? PRESENT : 2); w.star?.(); this.left = w.hidden?.() ? 9 : 3.2; this.fresh = false; this.body.material = this.pale;
  }

  /** time is up: they fold away, and the button is ready for another go */
  fold(w, soft) { const won = this.state === 'won'; this.state = 'wait'; this.left = 0; this.star.visible = false; if (soft) for (const q of this.list) { q.u = 0; q.here = false; q.o.visible = false; } else { w.audio._noise(0.2, 0.08, 900, 1); if (!won) w.audio._blip(330, 0.25, 'triangle', 0.1, 0.7); } }

  debug() { return { type: 'Starrun', x: this.x, how: this.def.how, state: this.state, left: +this.left.toFixed(1), got: this.got, tries: this.tries, door: [this.door.x, this.door.y, this.door.open], best: this.best, fresh: this.fresh, here: this.list.map((q) => q.here), at: this.list.map((q) => [+q.x.toFixed(2), +q.y.toFixed(2)]), star: [this.star.position.x, this.star.position.y] }; }
}
export const STARS = { Starrun };
