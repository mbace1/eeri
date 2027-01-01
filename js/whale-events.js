// EERI: the whale, cut out of felt. The data is js/whale-parts.js; the lake is the harbour's.
import * as THREE from 'three';
import { craftMat } from './craft.js?v=142';
import { arrowCard } from './gizmos.js?v=142';
import { Drops, Raft, cut, FOAM, BLUE } from './world2-events.js?v=142';
import { lake } from './harbour-events.js?v=142';
import { GROUND } from './parts.js?v=142';
import { WHALE } from './whale-parts.js?v=142';
import { SEA } from './bath-kinds.js?v=142';

const { sin, max, min, abs, random, sign } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + random() * (b - a);
const them = (w) => [w.player, w.other].filter(Boolean), W = WHALE.water, HIGH = 5.4;
const line = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? s.lineTo(...p) : p.length === 4 ? s.quadraticCurveTo(...p) : s.bezierCurveTo(...p); s.closePath(); return s; };
const slab = (shape, d, m, z) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 20 }), m); o.position.z = z; o.castShadow = o.receiveShadow = true; return o; };
const flat = (shape, c, z, seg = 20) => { const o = new THREE.Mesh(new THREE.ShapeGeometry(shape, seg), craftMat(c, 'felt')); o.position.z = z; o.userData.noShadow = true; return o; };
const disc = (x, y, r, c, z) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 24), craftMat(c, 'felt')); o.position.set(x, y, z); o.userData.noShadow = true; return o; };

// ---- her: drawn looking to the right, with the middle of her back at (0, 0)
class Her extends Raft {
  dress(g) {
    this.hw = WHALE.half; const b = this.body = new THREE.Group(); g.add(b); this.side = 1; this.squash = 0; this.blink = 2;
    const blue = craftMat('#f0897c', 'felt'), dark = craftMat('#d9675f', 'felt');
    b.add(slab(line([[-3.4, -0.75], [-3, -0.05, -2.3, -0.02], [2.3, -0.02], [2.7, 0.4, 3.4, 0.34], [4.6, 0.15, 4.5, -1.15], [4.3, -2.2, 2.2, -2.25], [-1.6, -2.2], [-3.2, -2, -3.4, -0.75]]), 1.06, blue, -0.53));
    // the light part under her chin, pleated
    const chin = line([[4.52, -0.95], [4.3, -2.12, 2.2, -2.16], [-1.2, -2.1], [1.6, -1.7, 2.5, -1.02], [3.6, -0.66, 4.52, -0.95]]); b.add(flat(chin, '#fff3df', 0.615));
    for (const [x, y] of [[1.7, -1.62], [2.5, -1.42], [3.3, -1.3]]) { const s = flat(line([[x - 0.5, y - 0.28], [x + 0.2, y - 0.08, x + 0.9, y - 0.14], [x + 0.2, y - 0.16, x - 0.5, y - 0.28]]), '#efd2b4', 0.625); b.add(s); }
    // stitches along her side, two freckles, a cheek
    for (let k = 0; k < 9; k++) { const s = disc(0, 0, 0.5, '#fbb9a8', 0.615); s.scale.set(0.24, 0.05, 1); s.position.set(-2.5 + k * 0.52, -0.3, 0.615); b.add(s); }
    b.add(disc(3.02, -0.62, 0.23, '#ffd0a8', 0.62)); for (const [x, y, r] of [[-1.9, -0.7, 0.13], [-1.45, -0.95, 0.09], [-0.9, -0.66, 0.1]]) b.add(disc(x, y, r, '#fbb9a8', 0.615));
    // the eye, and the smile
    const eye = this.eye = new THREE.Group(); eye.position.set(3.36, -0.24, 0.62); b.add(eye); eye.add(disc(0, 0, 0.25, '#fffaf0', 0), disc(0.05, -0.01, 0.15, '#2a2630', 0.008), disc(0.1, 0.06, 0.05, '#fffaf0', 0.016));
    const grin = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 24, 1.25), craftMat('#8f3340', 'felt')); grin.position.set(3.95, -0.22, 0.63); grin.rotation.z = -2.35; grin.userData.noShadow = true; b.add(grin);
    // the hole she blows through, a fin, and the tail
    const hole = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 24), dark); hole.rotation.x = Math.PI / 2; hole.scale.set(1, 1.1, 0.6); hole.position.y = 0.02; b.add(hole);
    const fin = this.fin = new THREE.Group(); fin.position.set(1.1, -0.95, 0.68); fin.add(slab(line([[-0.35, 0.05], [0, 0.25, 0.35, 0], [0.1, -0.9, -0.95, -1.05], [-0.75, -0.4, -0.35, 0.05]]), 0.1, dark, 0)); b.add(fin);
    const tail = this.tail = new THREE.Group(); tail.position.set(-3.1, -0.7, -0.82);      // …behind whoever stands on the bank
    tail.add(slab(line([[0.5, 0.42], [-0.3, 0.6, -0.72, 1.35], [-0.35, 1.5, -0.3, 1.5], [-0.75, 0.9, -1.05, 0.55], [-0.7, -0.6, 0.5, -0.75]]), 0.5, blue, -0.25));
    const fluke = slab(line([[-0.6, 1.2], [-0.25, 2.2, 0.62, 2.35], [0.55, 1.6, -0.1, 1.25], [-0.5, 1, -0.95, 1.18], [-1.7, 1.25, -1.95, 2.0], [-1, 2.15, -0.6, 1.2]]), 0.3, dark, -0.15); tail.add(fluke); b.add(tail);
  }
  place(dt) {
    this.t += dt; this.group.position.set(this.x, this.y, 0); if (!this.body) return;
    const s = this.squash += (0 - this.squash) * min(1, dt * 9); this.body.scale.set(this.side * (1 + s * 0.05), 1 - s * 0.16, 1); this.body.position.x = this.slip || 0;
  }
}

// …or it is somebody else (js/bath-kinds.js)
const KIN = Object.fromEntries(Object.entries(SEA).map(([k, build]) => [k, class extends Her {
  dress(g) { this.hw = WHALE.half; this.body = new THREE.Group(); g.add(this.body); this.side = 1; this.squash = 0; this.blink = 2; this.vx = 0; build(this.body, this); }
  place(dt) { super.place(dt); this.tick?.(dt); }
}]));

export class Whale {
  constructor(scene, level, def) {
    const { c0, c1 } = def, x0 = c0, x1 = c1 + 1; Object.assign(this, { def, level, scene, t: 0, dir: 1, turn: 0, on: new Map(), rides: 0, blows: 0, tell: 0, jet: 9, splash: 0, far: 0 });
    this.a = x0 + WHALE.half + 0.06; this.b = x1 - WHALE.half - 0.06; const her = this.raft = new (KIN[def.how] || Her)(scene, this.a, GROUND); level.platforms.push(her);
    [this.water, this.sheets] = lake(scene, x0, x1); this.drops = new Drops(scene, W - 0.1, 48);
    // what she blows: the same card water as the pipes', and it opens at the top
    const c = this.col = new THREE.Group(); c.visible = false; scene.add(c);
    const card = (h) => { const s = new THREE.Shape(), n = 7; s.moveTo(-h * 0.7, 0); for (let q = 0; q < n; q++) s.quadraticCurveTo(-h - 0.16 * (q % 2 ? 1 : -1), (q + 0.5) * HIGH / n, -h, (q + 1) * HIGH / n); s.lineTo(h, HIGH); for (let q = n - 1; q >= 0; q--) s.quadraticCurveTo(h - 0.16 * (q % 2 ? 1 : -1), (q + 0.5) * HIGH / n, q ? h : h * 0.7, q * HIGH / n); s.closePath(); return s; };
    cut(c, card(0.62), FOAM, -0.12); cut(c, card(0.46), BLUE[0], -0.06); cut(c, card(0.2), BLUE[1], 0);
    const top = this.crown = new THREE.Group(); top.visible = false; scene.add(top);
    for (const s of [-1, 1]) for (const [k, col] of [[1.1, FOAM], [0.8, BLUE[0]]]) { const a = new THREE.Shape(); a.moveTo(0, -0.5); a.quadraticCurveTo(s * 0.5 * k, 0.55 * k, s * 1.05 * k, 0.2); a.quadraticCurveTo(s * 1.5 * k, -0.1, s * 1.3 * k, -0.75 * k); a.quadraticCurveTo(s * 0.95 * k, -0.1, s * 0.5, -0.6); a.closePath(); cut(top, a, col, k > 1 ? 0.04 : 0.1); }
    this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); this.arrow.rotation.z = Math.PI; scene.add(this.arrow);
  }

  blow(w) {
    const r = this.raft; this.jet = 0; this.blows++; r.squash = -0.8; w.audio.splash?.(1); w.audio._noise(0.5, 0.2, 900, 0.7); w.audio._blip(150, 0.5, 'triangle', 0.16, 2.2); w.shake?.(0.3);
    this.drops.throw(r.x, GROUND + 0.3, w.reduced ? 5 : 16, 0, 11);
    for (const k of w.mode === 'foot' ? them(w) : [w.other].filter(Boolean)) if (k.carrier === r || (this.on.get(k) && k.y < GROUND + 0.6)) { Object.assign(k, { vy: WHALE.up, grounded: false, carrier: null, cutJump: false, justBounced: true, falls: 0, blown: true }); k.mud = 0; }
  }

  update(dt, w) {
    const d = this.def, p = w.player, r = this.raft, foot = w.mode === 'foot', still = w.reduced, ps = foot ? them(w) : [w.other].filter(Boolean), over = (k) => k.x > d.c0 - 0.1 && k.x < d.c1 + 1.1; this.t += dt; this.drops.update(dt);
    // whoever comes down on her from the air
    for (const k of ps) {
      const now = k.carrier === r, was = this.on.get(k); if (!was && now) { if (k.blown) k.blown = false; else if (k.aloft && !this.tell && this.jet > 0.8) { this.tell = WHALE.tell; r.squash = 1; } }
      if (!over(k)) k.blown = false; k.aloft = !k.grounded; this.on.set(k, now);
    }
    if (this.tell > 0 && (this.tell -= dt) <= 0) { this.tell = 0; this.blow(w); }
    // where she goes, as the harbour's boat does: under whoever is in the water, the way he faces, or back to fetch him
    const wading = (k) => over(k) && k.carrier !== r && !k.cart && k.y < W + 0.1, on = foot && p.carrier === r, sunk = foot && wading(p), aboard = foot && (on || (!!this.was && over(p) && !sunk)), swimmer = ps.find(wading);
    this.turn = aboard && p.kid.face !== this.dir ? this.turn + dt : 0; if (this.turn > 0.18 || (aboard && !this.was)) { this.dir = p.kid.face; this.turn = 0; }
    const o = w.other, left = aboard && o && !this.on.get(o) && !over(o) && abs(o.x - r.x) < 9 && (this.late = (this.late || 0) + dt) < 6; if (!aboard || (o && this.on.get(o))) this.late = 0;
    const shore = this.dir < 0 ? this.a : this.b, to = swimmer ? swimmer.x : left ? r.x : aboard ? shore : over(p) ? p.x : p.x < d.c0 ? this.a : this.b, top = swimmer ? 9 : aboard ? WHALE.speed : 5;
    const want = clamp((clamp(to, this.a, this.b) - r.x) * 3, -top, top); r.vx += (want - r.vx) * min(1, dt * 3.2); const wasX = r.x; r.x = clamp(r.x + r.vx * dt, this.a, this.b);
    const home = (abs(r.x - this.a) < 0.3 || abs(r.x - this.b) < 0.3) && abs(r.vx) < 0.6; r.y = GROUND + (home || still ? 0 : sin(this.t * 2.4) * 0.05); r.group.rotation.z = still || home ? 0 : sin(this.t * 1.7) * 0.012;
    if (foot) { if (aboard && !this.was) { this.rides++; if (d.how) { w.audio._blip(988, 0.9, 'sine', 0.14, 0.99); w.audio._blip(988, 0.9, 'sine', 0.06, 1.01); } else w.audio._blip(196, 0.7, 'triangle', 0.13, 1.35); } r.carry(r.x - wasX, w, aboard && !home); }
    this.with = !!o && (this.on.get(o) || (!!this.with && over(o) && !wading(o))); if (this.with) r.carry(r.x - wasX, w, !home, o);
    // she looks where she swims, tail and all
    const way = abs(r.vx) > 0.6 ? sign(r.vx) : aboard ? this.dir : r.side > 0 ? 1 : -1, sd = still ? way : clamp(r.side + way * dt * 5, -1, 1); r.side = abs(sd) < 0.12 ? way * 0.12 : sd;
    // …and her nose stays in the water
    r.slip = r.side > 0 ? min(0, d.c1 + 0.95 - (r.x + 4.55 * r.side)) : max(0, d.c0 + 0.05 - (r.x + 4.55 * r.side));
    r.place(dt); this.was = aboard; const speed = min(1, abs(r.vx) / WHALE.speed);
    r.tail.rotation.z = still ? 0 : sin(this.t * (2 + speed * 4)) * (0.07 + speed * 0.12); r.fin.rotation.z = still ? 0 : sin(this.t * (1.6 + speed * 4)) * (0.12 + speed * 0.3);
    r.blink -= dt; if (r.blink < 0) r.blink = rnd(2, 4.5); r.eye.scale.y = this.tell || this.jet < 0.5 ? 0.35 : r.blink < 0.12 ? 0.1 : 1;
    if (!still && abs(r.vx) > 1 && (this.splash -= dt) < 0) { this.splash = 0.12; this.drops.throw(r.x + sign(r.vx) * 3.9, W, 2, -r.vx * 0.3, 3); }
    // the water she blows: up at once, a moment there, and down
    this.jet += dt; const j = this.jet, k = j < 0.12 ? j / 0.12 : j < 0.6 ? 1 : max(0, 1 - (j - 0.6) / 0.3), show = k > 0.01; this.col.visible = this.crown.visible = show;
    if (show) { this.col.position.set(r.x, r.y, 0); this.col.scale.set(0.75 + k * 0.25 + (still ? 0 : sin(j * 40) * 0.05), k, 1); this.crown.position.set(r.x, r.y + HIGH * k, 0); this.crown.scale.setScalar(0.4 + 0.6 * k); }
    const a = this.arrow; a.visible = !this.blows && !aboard && abs(p.x - r.x) < 13; a.position.set(r.x, r.y + 1.5 + (still ? 0 : abs(sin(this.t * 3.4)) * 0.3), 0.6);
    // water lifts, and high enough to be put on her back
    for (const q of ps) if (wading(q)) { q.vx = clamp(q.vx, -3.2, 3.2); if (q.y < W - 0.3) { q.cutJump = false; q.vy = min(9.6, q.vy + 95 * dt); q.falls = 0; q.blown = true; if (!q.dipped) { q.dipped = true; w.audio.splat(); this.drops.throw(q.x, W, 14, 0, 8); if (q.mud) q.mud = 0; } } } else q.dipped = false;
    if (!still) this.sheets.forEach((m, q) => { m.position.x = sin(this.t * 1.2 + (q >> 1) * 2.1) * 0.07; });
  }

  get hush() { return !!this.was; }
  debug() { const r = this.raft; return { type: 'Whale', x: +r.x.toFixed(2), a: +this.a.toFixed(2), b: +this.b.toFixed(2), side: +r.side.toFixed(2), blows: this.blows, rides: this.rides, aboard: !!this.was }; }
}
export const WHALES = { Whale };
