// EERI: the harbour, off the water sheet (art PR #39). The data is js/harbour-parts.js.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=126';
import { piece, pieceRect } from './farm-cast.js?v=126';
import { Drops, Raft, wet, cut, sheet, FOAM, BLUE } from './world2-events.js?v=126';
import { GROUND } from './parts.js?v=126';
import { BOAT } from './harbour-parts.js?v=126';

const { sin, cos, PI, max, min, abs, random } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + random() * (b - a);
const put = (g, n, w, x, y, z, px = 0.5, py = 0.5, h = 0, from = 'harbour') => { const o = piece(from, n, w, px, py, h); o.position.set(x, y, z); g.add(o); return o; };
const them = (w) => [w.player, w.other].filter(Boolean), W = BOAT.water;

// ---- the boat: a raft with a hull in front of whoever is aboard, and a funnel behind --------
class Boat extends Raft {
  dress(g) {
    this.hw = BOAT.half; const w = BOAT.half * 2 + 0.24;
    this.hull = put(g, 'hull', w, 0, 0.03, 0.57, 0.5, 0); put(g, 'hull', w, 0, 0.03, -0.56, 0.5, 0);
    const deck = craftBox(w - 0.35, 0.15, 1.1, craftMat('#e9d3a6', 'balsa')); deck.position.set(0, -0.08, 0); g.add(deck);
    this.funnel = put(g, 'funnel', 1.3, w * (245 / 930 - 0.5), -0.05, -0.42, 0.5, 1); this.squash = 0;
    // felt smoke, for the horn
    const geo = new THREE.SphereGeometry(1, 12, 9), m = craftMat('#f6f1e6', 'felt'); this.smoke = Array.from({ length: 9 }, () => { const o = new THREE.Mesh(geo, m); o.visible = false; o.userData.noShadow = true; return { o, t: 9 }; }); this.puffs = 0;
  }
  place(dt) {
    this.t += dt; this.group.position.set(this.x, this.y, 0); this.squash += (0 - this.squash) * min(1, dt * 7); this.funnel.scale.set(1 + this.squash * 0.35, 1 - this.squash * 0.4, 1);
    for (const p of this.smoke) { if (p.t > 1.3) { p.o.visible = false; continue; } p.t += dt; p.o.position.x += p.vx * dt; p.o.position.y += p.vy * dt; p.vy *= 1 - dt * 1.4; p.o.scale.setScalar(p.r * min(1, p.t * 5) * (p.t > 1 ? max(0.01, (1.3 - p.t) / 0.3) : 1)); }
  }
  puff(scene, n) { for (; n > 0; n--) { const p = this.smoke[this.puffs++ % this.smoke.length]; if (!p.o.parent) scene.add(p.o); Object.assign(p, { t: 0, vx: rnd(-0.9, 0.1), vy: rnd(1.6, 3), r: rnd(0.16, 0.34) }); p.o.position.set(this.x + this.funnel.position.x + rnd(-0.12, 0.12), this.y + 1.25, -0.42 + rnd(-0.1, 0.1)); p.o.visible = true; } }
}

// ---- a strip of felt water that runs down for ever: the same picture twice, one over the other
class Strip {
  constructor(g, x, y, z, w, h, u0, u1) {
    const R = pieceRect('harbour', 'fall'); Object.assign(this, { w, h, share: min(1, h / (w * (R.h / (R.w * (u1 - u0))))), R, u0: R.u + R.du * u0, u1: R.u + R.du * u1 });
    const geo = this.geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(16), 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Array.from({ length: 8 }, () => [0, 0, 1]).flat()), 3)); geo.setIndex([0, 2, 1, 1, 2, 3, 4, 6, 5, 5, 6, 7]);
    const m = this.m = new THREE.Mesh(geo, piece('harbour', 'fall', 1).children[1].material); m.frustumCulled = false; m.userData.noShadow = true; m.position.set(x, y, z); g.add(m); this.run(0);
  }
  /** `o`: how much of the picture has gone by, 0 to 1 */
  run(o) {
    const { R, share, w, h } = this, P = this.geo.attributes.position, U = this.geo.attributes.uv, first = min(share, o), V = (k) => R.v - R.dv * k;      // what is left of the last one, on top of the next
    const quad = (i, top, foot, a, b) => { [[0, top, a], [1, top, a], [0, foot, b], [1, foot, b]].forEach(([s, y, v], k) => { P.setXYZ(i + k, s * w, -y * h / share, 0); U.setXY(i + k, s ? this.u1 : this.u0, V(v)); }); };
    quad(0, 0, first, 1 - o, 1 - o + first); quad(4, first, share, 0, share - first); P.needsUpdate = U.needsUpdate = true;
  }
}

// ---- a lake to go over: card before and behind, and a bowl of it cut into the ground
export function lake(scene, x0, x1) {
    const g = new THREE.Group(); scene.add(g);
    const sheets = [['#8fd3ea', -0.825, 1.18, 1.5], [BLUE[0], -0.8, 0.98, 1.3], [FOAM, -0.77, 0.62, 1.1], [BLUE[1], -0.74, 0.5, 1.1], [FOAM, 0.64, 0.1, 0.84], [BLUE[0], 0.7, 0, 0.84], [FOAM, 0.76, -0.4, 1], [BLUE[1], 0.8, -0.5, 1]]
      .map(([c, z, dy, step]) => { const m = cut(g, sheet(x0, x1, 0.04 - W - dy, step, 0.13, () => 0), c, z); m.position.y = W + dy; return m; });
    const bowl = (inn, y, deep, c, z, seed) => { const s = new THREE.Shape(), a = x0 - 0.2 + inn, b = x1 + 0.2 - inn, N = Math.round((b - a) / 1.15), n = 60; s.moveTo(a, y); for (let k = 1; k <= n; k++) { const u = k / n; s.lineTo(a + (b - a) * u, y - deep * (sin(PI * u) ** 0.28) * (1 + 0.05 * sin(u * 23 + seed))); } for (let k = N; k > 0; k--) s.quadraticCurveTo(a + (b - a) * (k - 0.5) / N, y + 0.26, a + (b - a) * (k - 1) / N, y); const m = cut(g, s, c, z); m.userData.noShadow = true; return m; };
    bowl(0, W - 0.78, 2.35, FOAM, 1.09, 0); bowl(0.12, W - 0.84, 2.2, BLUE[1], 1.11, 0.4); bowl(0.9, W - 1.4, 1.35, BLUE[2], 1.13, 1.7);
    return [g, sheets];
}

export class Harbour {
  constructor(scene, level, def) {
    const { c0, c1 } = def, x0 = c0, x1 = c1 + 1; Object.assign(this, { def, level, scene, t: 0, dir: 1, turn: 0, rides: 0, toots: 0, on: new Map(), go: 0, open: 0, wait: 0, part: 0, roll: 0, leaps: 0, soaked: 0, splash: 0, cool: 0 });
    this.a = x0 + BOAT.half + 0.06; this.b = x1 - BOAT.half - 0.06; this.shut = def.lock - BOAT.lock;
    const boat = this.raft = new Boat(scene, this.a, GROUND); level.platforms.push(boat);
    // the water: card in front of the hull, card behind it all the way to the far bank, and in front
    // of everything a deep bowl of it, cut into the ground as the ponds and the mud are
    [this.water, this.sheets] = lake(scene, x0, x1);
    this.drops = new Drops(scene, W - 0.1, 40);
    // the lock: posts before and behind the boat, the gate between, and who sits on its wheel
    const L = this.lock = new THREE.Group(), s = BOAT.lock / 929; L.position.set(def.lock, W - 0.6, 0); scene.add(L); const y = (q) => (1373 - q) * s;
    put(L, 'lock', BOAT.lock, 0, 0, -1.02, 0.5, 1); this.gate = put(L, 'gate', 589 * s, 0, y(1346), 0.9, 0.5, 1); put(L, 'lock', BOAT.lock, 0, 0, 1, 0.5, 1);
    const wheel = this.wheel = new THREE.Group(); wheel.position.set(0, y(170), 1.07); L.add(wheel); put(wheel, 'turn', 2.7, 0, 0.35, 0); this.keeper = put(wheel, 'octopus', 1.9, 0, 0.42, 0.07);
    // the waterfall: a lip of pipe on two ropes, water behind, and two curtains of it in front
    const F = this.falls = new THREE.Group(), top = 10.4, wide = 4.7, high = top - W + 0.25; F.position.set(def.fall, 0, 0); scene.add(F);
    const rope = craftMat('#cdb489', 'balsa'); for (const q of [-2.3, 2.3]) { const r = craftBox(0.07, 9, 0.07, rope); r.position.set(q, top + 5.1, 0.9); F.add(r); }
    this.back = new Strip(F, -wide / 2, top, -1.08, wide, high, 0, 1); this.half = [new Strip(F, -wide / 2, top, 1, wide / 2, high, 0, 0.5), new Strip(F, 0, top, 1, wide / 2, high, 0.5, 1)]; this.wide = wide;
    put(F, 'lip', 5.5, 0, top + 0.42, 1.06, 0.5, 0); put(F, 'lip', 5.5, 0, top + 0.42, -1.02, 0.5, 0); this.foam = [put(F, 'foam', 5.4, 0, W - 0.32, 1.09, 0.5, 1, 0, 'bath'), put(F, 'foam', 5.2, 0, W + 0.05, -0.98, 0.5, 1, 0, 'bath')];
    // who lives here. They look to the left in the pictures, so they are turned round to swim along
    this.fish = [['gold', 1.15, 0.2], ['stripy', 1.25, 0.36], ['puffer', 1.1, 0.62], ['gold', 1, 0.78], ['stripy', 1.05, 0.92]].map(([n, w, u], k) => { const f = put(scene, n, w, x0 + 2 + u * (x1 - x0 - 4), W - 1.4, -0.7 + 0.02 * k); f.visible = false; return { f, x: x0 + 2 + u * (x1 - x0 - 4), t: 9, rest: 1 + k * 0.5, high: 2.3 + (k % 3) * 0.35, dir: 1, wet: true }; });
    // …and three that stay down, in the deep part of the bowl
    this.deep = [['stripy', 0.95, 0.3, 1], ['puffer', 0.8, 0.62, -1], ['gold', 0.75, 0.82, 1]].map(([n, w, u, dir], k) => { const f = put(scene, n, w, 0, 0, 1.16); f.children.forEach((c) => { c.userData.noShadow = true; }); return { f, u, dir, k }; });
    this.turtle = put(scene, 'turtle', 1.5, this.a - 1, W - 0.1, 0.9); this.turtle.scale.x = -1; this.tx = this.a + 4;
    this.floats = [['lily', 1, 0.14], ['duck', 0.95, 0.31], ['ring', 0.95, 0.52], ['barrel', 1.15, 0.7], ['lily', 0.85, 0.88]].map(([n, w, u], k) => { const x = x0 + u * (x1 - x0); return { m: put(scene, n, w, x, W, 0.93, 0.5, n === 'duck' ? 0.92 : 0.66), home: x, x, v: 0, tip: 0, k }; });
  }

  toot(w) {
    if (this.cool > 0) return; this.cool = 0.35; this.toots++; this.raft.squash = 1; this.raft.puff(this.scene, w.reduced ? 2 : 4);
    for (const [f, k] of [[175, 1], [220, 0.8], [262, 0.5]]) w.audio._blip(f, 0.55, 'triangle', 0.17 * k, 0.985);
    if (!w.reduced) this.fish.forEach((q) => { if (abs(q.x - this.raft.x) < 9) q.rest = min(q.rest, rnd(0.05, 0.4)); });
    if (this.atLock) this.undo(w);
  }
  undo(w) { if (this.go) return; this.go = 1; w.audio.clank(); w.audio.found(1); }
  get atLock() { return !this.go && this.raft.x > this.shut - 0.35; }

  update(dt, w) {
    const d = this.def, p = w.player, r = this.raft, foot = w.mode === 'foot', still = w.reduced, ps = foot ? them(w) : [w.other].filter(Boolean), over = (k) => k.x > d.c0 - 0.1 && k.x < d.c1 + 1.1; this.t += dt; this.cool -= dt; this.drops.update(dt);
    // the horn: whoever was on the deck and has just left it upwards
    for (const k of ps) { if (this.on.get(k) && !k.grounded && k.vy > 3) this.toot(w); this.on.set(k, k.carrier === r); }
    // where it goes (as the raft does, js/world2-events.js): under whoever is in the water, the way he faces, or back to fetch him
    const wading = (k) => over(k) && k.carrier !== r && !k.cart && k.y < W + 0.1, on = foot && p.carrier === r, sunk = foot && wading(p), aboard = foot && (on || (!!this.was && over(p) && !sunk)), swimmer = ps.find(wading);
    this.turn = aboard && p.kid.face !== this.dir ? this.turn + dt : 0; if (this.turn > 0.18 || (aboard && !this.was)) { this.dir = p.kid.face; this.turn = 0; }
    // …and it does not leave one of two behind on the quay
    const o = w.other, left = aboard && o && !this.on.get(o) && !over(o) && abs(o.x - r.x) < 9 && (this.late = (this.late || 0) + dt) < 6; if (!aboard || (o && this.on.get(o))) this.late = 0;
    const end = this.go ? this.b : this.shut, shore = this.dir < 0 ? this.a : end, to = swimmer ? swimmer.x : left ? r.x : aboard ? shore : over(p) ? p.x : p.x < d.c0 ? this.a : this.b, top = swimmer ? 9 : aboard ? BOAT.speed : 5;
    const want = clamp((clamp(to, this.a, end) - r.x) * 3, -top, top); r.vx += (want - r.vx) * min(1, dt * 3.2); const wasX = r.x; r.x = clamp(r.x + r.vx * dt, this.a, end);
    const home = (abs(r.x - this.a) < 0.3 || abs(r.x - this.b) < 0.3) && abs(r.vx) < 0.6; r.y = GROUND + (home || still ? 0 : sin(this.t * 2.6) * 0.045); r.group.rotation.z = still || home ? 0 : sin(this.t * 1.9) * 0.014 + clamp(want - r.vx, -3, 3) * 0.006;
    if (foot) { if (aboard && !this.was) this.rides++; r.carry(r.x - wasX, w, aboard && !home); }
    // …and whoever is with him, in the middle of a hop too: it does not sail out from under them
    this.with = !!o && (this.on.get(o) || (!!this.with && over(o) && !wading(o))); if (this.with) r.carry(r.x - wasX, w, !home, o);
    r.place(dt); this.was = aboard;
    if (!still && abs(r.vx) > 1 && (this.splash -= dt) < 0) { this.splash = 0.12; this.drops.throw(r.x + Math.sign(r.vx) * (r.hw - 0.3), W, 2, -r.vx * 0.3, 3); }
    // water lifts, and high enough to be put on the deck
    for (const k of ps) if (wading(k)) { k.vx = clamp(k.vx, -3.2, 3.2); if (k.y < W - 0.3) { k.cutJump = false; k.vy = min(9.6, k.vy + 95 * dt); k.falls = 0; if (!k.dipped) { k.dipped = true; w.audio.splat(); this.drops.throw(k.x, W, 14, 0, 8); if (k.mud) k.mud = 0; } } } else k.dipped = false;

    // ---- the lock
    this.wait = this.atLock && aboard ? this.wait + dt : 0; if (this.wait > BOAT.wait || (swimmer && swimmer.x > this.shut + r.hw + 0.4)) this.undo(w);     // …nor does he let anybody wait in the water on the far side
    this.tells = this.wait > 0.5 ? { cue: 'toot', x: p.x, y: p.y + 2.1 } : null;
    if (this.go && this.open < 1) { const was = this.open; this.open = min(1, this.open + dt / 1.7); if (Math.floor(was * 7) !== Math.floor(this.open * 7)) { w.audio._noise(0.05, 0.12, 1700, 4); w.audio._blip(240 + this.open * 200, 0.05, 'square', 0.05); } if (this.open === 1) { w.audio.friend(); w.magic.burst(d.lock, W + 4, 20, 1); } }
    const q = this.open * this.open * (3 - 2 * this.open); this.gate.position.y = (1373 - 1346) * BOAT.lock / 929 + q * 4.35 - (this.atLock && !still && this.wait > 0.5 ? abs(sin(this.t * 9)) * 0.05 : 0);
    this.wheel.rotation.z = -q * PI * 4 + (this.go && this.open < 1 ? 0 : (still ? 0 : sin(this.t * 1.7) * 0.05)); const hop = this.open === 1 && !still && abs(r.x - d.lock) < 9 ? abs(sin(this.t * 6)) * 0.1 : 0; this.keeper.position.y = 0.42 + hop; this.keeper.scale.set(1 + hop * 0.5, 1 - hop * 0.5, 1);

    // ---- the waterfall: it opens for the boat, wide enough for all of it, and shuts behind it
    const under = clamp((BOAT.half + this.wide / 2 + 0.9 - abs(r.x - d.fall)) / 1.6, 0, 1) * (aboard ? 1 : 0); this.part += (under - this.part) * min(1, dt * 5); if (!still) this.roll = (this.roll + dt * 0.55) % 1;
    this.back.run(this.roll); this.half.forEach((s, k) => { s.run((this.roll + 0.13 + k * 0.2) % 1); const f = 1 - this.part * 0.78; s.m.scale.x = f; s.m.position.x = k ? this.wide / 2 * (1 - f) : -this.wide / 2; if (k) s.m.position.x = this.wide / 2 - this.wide / 2 * f; });
    this.foam.forEach((f, k) => f.scale.set(1 + sin(this.t * 3 + k) * 0.02 * !still, 1 + sin(this.t * 6 + k * 2) * 0.09 * !still, 1));
    const near = abs(p.x - d.fall) < 13; if (near && !still && (this.fallT = (this.fallT || 0) - dt) < 0) { this.fallT = 0.07; this.drops.throw(d.fall + rnd(-2.2, 2.2), W + 0.1, 1, 0, 3.4); }
    if (near && (this.hiss = (this.hiss || 0) - dt) < 0) { this.hiss = 0.34; w.audio._noise(0.5, 0.05 * (1 - abs(p.x - d.fall) / 14), 700, 0.5); }
    for (const k of ps) { const inn = abs(k.x - d.fall) < 1.2 && k.y > GROUND - 0.5; if (inn && !k.rained) { k.rained = true; this.soaked++; k.mud = 0; w.audio.splat(); w.magic.burst(k.x, k.y + 1.2, 14, 0.7); if (!still) this.drops.throw(k.x, k.y + 1.6, 10, 0, 5); } else if (!inn) k.rained = false; }

    // ---- who lives here
    for (const f of this.fish) {
      if (f.t < 1.15) { f.t += dt; const u = f.t / 1.15; f.f.position.set(f.x + f.dir * (u - 0.5) * 3.4, W - 0.9 + f.high * 1.35 * 4 * u * (1 - u), f.f.position.z); f.f.rotation.z = f.dir * (0.95 - 1.9 * u) * 0.9; f.f.scale.x = -f.dir; const wet = f.f.position.y < W + 0.2; if (wet !== f.wet) { f.wet = wet; this.drops.throw(f.f.position.x, W, 5, 0, 4.5); if (abs(f.x - p.x) < 9) w.audio._noise(0.08, 0.07, 900, 2); } if (f.t >= 1.15) { f.f.visible = false; f.rest = rnd(1.4, 3.2); f.wet = true; } }
      else if (!still && abs(f.x - r.x) < 6.5 && (this.was || abs(p.x - f.x) < 9) && (f.rest -= dt) < 0) { f.t = 0; f.dir = r.vx < -0.5 ? -1 : 1; f.f.visible = true; this.leaps++; }
    }
    const span = d.c1 - d.c0 - 5; for (const f of this.deep) { const x = d.c0 + 3 + span * f.u; f.f.position.set(x, W - 1.75 - f.k * 0.12 + sin(this.t * 1.3 + f.k * 2) * 0.12 * !still, 1.16); f.f.scale.x = -f.dir; f.f.rotation.z = sin(this.t * 2 + f.k) * 0.08 * !still; if (!still) { f.u += f.dir * dt * 0.8 / span; if (f.u > 0.97) f.dir = -1; else if (f.u < 0.03) f.dir = 1; } }
    const lead = clamp(r.x + (this.was ? (r.vx < -0.5 ? -4.3 : 4.3) : 4.3), d.c0 + 1.2, d.c1 - 0.2), tv = clamp((lead - this.tx) * 1.6, -4.4, 4.4); this.tx += tv * dt; if (abs(tv) > 0.4) this.turtle.scale.x = tv > 0 ? -1 : 1; this.turtle.position.set(this.tx, W - 0.02 + sin(this.t * 2.2) * 0.06 * !still, 0.9); this.turtle.rotation.z = sin(this.t * 5) * 0.05 * !still;
    for (const f of this.floats) { const gap = f.x - r.x, near2 = abs(gap) < r.hw + 0.5 && abs(r.vx) > 0.5; if (near2 && abs(f.v) < 1) { f.v = Math.sign(r.vx) * 0.9; f.tip = 1; } f.v += ((f.home - f.x) * 1.2 - f.v * 1.1) * dt; f.x += f.v * dt; f.tip *= 1 - dt * 0.8; f.m.position.set(f.x, W + 0.02 + (sin(this.t * 2 + f.k * 1.9) * 0.05 + sin(this.t * 7) * 0.09 * f.tip) * !still, 0.93); f.m.rotation.z = (sin(this.t * 1.5 + f.k) * 0.06 + sin(this.t * 6 + f.k) * 0.2 * f.tip) * !still; }
    if (!still) this.sheets.forEach((m, k) => { m.position.x = sin(this.t * 1.2 + (k >> 1) * 2.1) * 0.07; });
  }

  get hush() { return !!this.was && !this.tells; }
  debug() { return { type: 'Harbour', boat: +this.raft.x.toFixed(2), shut: +this.shut.toFixed(2), end: +this.b.toFixed(2), open: +this.open.toFixed(2), toots: this.toots, rides: this.rides, part: +this.part.toFixed(2), leaps: this.leaps, soaked: this.soaked, aboard: !!this.was, say: !!this.tells }; }
}
export const HARBOUR = { Harbour };
