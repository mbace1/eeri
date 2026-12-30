// EERI: something to build (art PR #39): half a house that he nails together while the crane lets the
// pieces down, and girders on the crane's chain that tip under his boots. The data is js/raise-parts.js.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=126';
import { carpenter } from './carpenter.js?v=126';
import { buildLamp } from './light.js?v=126';
import { arrowCard } from './gizmos.js?v=126';
import { piece } from './farm-cast.js?v=126';
import { Fluff, bit } from './farm-events.js?v=126';
import { Person } from './family.js?v=126';
import { GROUND } from './parts.js?v=126';
import { PAL } from './palette.js?v=126';
import { RAISE, nails, BEAM, beamAt } from './raise-parts.js?v=126';

const { sin, cos, tan, atan, PI, max, min, abs, hypot, atan2 } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean);
const put = (g, n, w, x, y, z, px = 0.5, py = 0.5) => { const o = piece('raise', n, w, px, py); o.position.set(x, y, z); g.add(o); return o; };
const quiet = (o) => { o.userData.noShadow = true; return o; };
const block = (g, w, h, d, x, y, z, m) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; };
const rope = (g, x0, y0, x1, y1, z, m) => { const o = quiet(craftBox(0.07, hypot(x1 - x0, y1 - y0), 0.07, m)); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); o.rotation.z = -atan2(x1 - x0, y1 - y0); g.add(o); return o; };
const hemp = () => craftMat('#e6d3a8', 'felt'), LINK = 0.32 * 293 / 55;
/** the crane's chain, from its hook up out of the picture. The hook's point is at 0, 0 */
const chain = (n) => { const g = new THREE.Group(); put(g, 'hook', 0.95, 0.1, 0.1, 0.04, 0.5, 0.86); for (let k = 0; k < n; k++) quiet(put(g, 'chain', 0.32, 0, 1.45 + k * LINK * 0.96, 0, 0.5, 1)); return g; };

// ---- half a house -----------------------------------------------------------------------
const S = RAISE.w / 799 * 2048 / 1400, FOOT = GROUND - 0.35, X = (v) => (v - 8) * S - RAISE.w / 2, Y = (v) => FOOT + (708 - v) * S;      // the picture's own places, measured off it
const DROP = 15, FLAGS = ['#ef6b57', '#f6c445', '#58b7a8', '#fff3dc', '#7a9fd6'];
export class Raise {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x, t: 0, hits: 0, next: 0, home: 0, k: 0, sq: 0, sv: 0 }); const g = this.group = new THREE.Group(); g.position.x = def.x; scene.add(g);
    put(g, 'half', RAISE.w, 0, FOOT, -1.25, 0.5, 1);
    // behind the door and the window downstairs: nobody at home, and then somebody
    this.warm = new THREE.MeshBasicMaterial({ color: '#7c6a5c' }); const room = (x0, y0, x1, y1, z) => { const o = quiet(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), this.warm)); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); return o; };
    this.down = room(X(62), Y(626), X(470), Y(380), -1.9); g.add(this.down);

    // THE PIECES. Each hangs on the crane until it is asked for.
    this.parts = [this.wall(room), this.roof(), this.chimney()].map(([o, ropes, top, puffs]) => {
      const rig = new THREE.Group(), m = hemp(); for (const [rx, ry] of ropes) rope(rig, rx, ry, clamp(rx, -0.75, 0.75) + ropes.mid, top + 0.1, -1, m);
      put(rig, 'spread', 1.9, ropes.mid, top, -0.95, 0.5, 1); const c = chain(14); c.position.set(ropes.mid, top + 0.72, -0.9); rig.add(c); const all = new THREE.Group(); all.add(o, rig); g.add(all); all.visible = false; return { all, o, rig, puffs, state: 'wait', t: 0, up: 0 };
    });

    // THE NAILS, each in a plank of its own
    const steel = craftMat('#aeb8c4'), dark = craftMat('#7d8794'), wood = craftMat('#d9a866', 'balsa'), red = craftMat(PAL.HAZARD), white = craftMat('#fff6e2');
    this.nails = nails(0).map((x) => {
      const n = new THREE.Group(); n.position.set(x, 0, -0.32); g.add(n); block(n, 2.1, 0.3, 1.15, 0, GROUND + 0.1, 0, wood); for (const s of [-1, 1]) block(n, 0.2, 0.34, 1.19, s * 0.86, GROUND + 0.1, 0, craftMat('#b98a4e', 'balsa'));
      const p = new THREE.Group(), cyl = (r0, r1, h, y, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 26), m); o.position.y = y; p.add(o); return o; }; n.add(p);
      cyl(0.25, 0.25, 1.7, -1.1, steel); for (const y of [-0.55, -0.76, -0.97]) cyl(0.29, 0.29, 0.07, y, dark); cyl(RAISE.head, RAISE.head, 0.24, -0.12, red); cyl(RAISE.head + 0.05, RAISE.head + 0.05, 0.09, -0.27, white); cyl(RAISE.head - 0.1, RAISE.head, 0.08, 0.02, red);
      return { x: def.x + x, p, d: 0, y: this.top(0), v: 0, cool: 0 };
    });
    this.arrow = arrowCard(0.95, '#ffffff', PAL.HAZARD); this.arrow.rotation.z = PI; this.arrow.visible = false; g.add(this.arrow);

    // what there is when it is done: two strings of flags, a light, smoke, and who lives there
    this.flags = []; const tri = new THREE.Shape(); tri.moveTo(-0.24, 0); tri.lineTo(0.24, 0); tri.lineTo(0, -0.52); tri.closePath(); const geo = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false }), line = hemp(); this.string = new THREE.Group(); this.string.visible = false; g.add(this.string);
    for (const s of [0, 1]) for (let k = 0; k < 8; k++) {
      const at = (u) => [-4 + (s + u) * 3.98, Y(352) - sin(u * PI) * 0.62], u = (k + 0.5) / 8, [fx, fy] = at(u), a = at(k / 8), b = at((k + 1) / 8); rope(this.string, a[0], a[1], b[0], b[1], -0.96, line);
      const f = quiet(new THREE.Mesh(geo, craftMat(FLAGS[(k + s * 3) % 5], 'felt'))); f.position.set(fx, fy, -0.95); f.rotation.z = cos(u * PI) * -0.42; f.scale.setScalar(0.001); this.string.add(f); this.flags.push(f);
    }
    this.lamp = buildLamp(THREE, { x: -0.6, y: Y(250), r: 4.6, colour: '#ffcf6b', i: 0.34, z: -0.9 }); this.lamp.material.opacity = 0; g.add(this.lamp);
    this.folk = [['grandma', 2.55, X(170), Y(344) - 0.1, -2.05], ['grandpa', 2.6, X(382), Y(344) - 0.1, -2.05], ['farmgirl', 2.2, X(292), Y(630), -1.6]].map(([n, h, x, y, z], k) => { const p = new Person(n, h, { mug: false }); p.g.position.set(x, y - 3, z); p.g.visible = false; g.add(p.g); return { n, p, y, k, u: 0, z }; });
    const sm = craftMat('#f6f1e6', 'felt'), ball = new THREE.SphereGeometry(1, 10, 8); this.smoke = [0, 1, 2, 3].map((k) => { const o = quiet(new THREE.Mesh(ball, sm)); o.visible = false; g.add(o); return { o, k }; });
    this.dust = new Fluff(scene, bit(new THREE.CircleGeometry(0.13, 9), ['#efe0c0', '#d9c39c', '#fff6e2']), 26); this.paper = new Fluff(scene, bit(new THREE.PlaneGeometry(0.2, 0.14), FLAGS), 44);
    this.place();
  }

  /** what the tennis ball goes for (js/main.js) */
  get aim() { const q = this.mark; return q && q.d < RAISE.hits ? { x: q.x, y: this.top(q.d) - 0.1, quiet: true } : null; }
  /** how high a nail's head is, after `d` bangs */
  top(d) { return GROUND + 0.36 + (RAISE.hits - d) / RAISE.hits * (RAISE.high - 0.36); }

  // upstairs: a wall with two holes in it to look out of
  wall(room) {
    const o = new THREE.Group(), C = carpenter(), x0 = X(40), x1 = X(492), y0 = Y(352), y1 = Y(108), s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
    const wins = [[X(170), 1.9], [X(382), 1.9]], a = y0 + 1.02, b = y1 - 0.62; for (const [x, w] of wins) { const h = new THREE.Path(); h.moveTo(x - w / 2, a); h.lineTo(x - w / 2, b); h.lineTo(x + w / 2, b); h.lineTo(x + w / 2, a); h.closePath(); s.holes.push(h); }
    C.cut(s, { tex: 'ribs', c: '#8fc6de', z: -1.72, d: 0.08 }); const f = { d: 0.2, z: -1.6, c: '#fff6e2' };
    for (const [x, w] of wins) { for (const q of [-1, 1]) C.beam(x + q * w / 2, a, x + q * w / 2, b, { ...f, t: 0.2 }); C.beam(x - w / 2 - 0.16, b, x + w / 2 + 0.16, b, { ...f, t: 0.26 }); C.beam(x - w / 2 - 0.2, a, x + w / 2 + 0.2, a, { ...f, t: 0.24, d: 0.32 }); }
    C.done(o); o.add(room(x0 + 0.1, y0 + 0.1, x1 - 0.1, y1 - 0.1, -2.3)); return [o, Object.assign([[x0 + 0.5, y1], [x1 - 0.5, y1]], { mid: (x0 + x1) / 2 }), y1 + 1.7, [[x0, y0], [0, y0], [x1, y0]]];
  }
  roof() {
    const o = new THREE.Group(), C = carpenter(), a = X(24), b = X(510), y = Y(100); C.roof(a, b, y, { tex: 'farmroof', c: '#ffffff', rise: 2.9, run: 0.5, z: -0.72, rows: 1, hip: 1.2, trim: '#fff6e2', over: 0.45 }); C.piece('houseGable', 2.9, (a + b) / 2, y + 1.36, -0.55, 0, 'houses'); C.done(o);
    return [o, Object.assign([[a + 1.5, y + 2.9], [b - 1.5, y + 2.9]], { mid: (a + b) / 2 }), y + 4.3, [[a, y], [0, y], [b, y]]];
  }
  chimney() {
    const o = new THREE.Group(), C = carpenter(), x = X(400), y = Y(100) + 1.9; C.chimney(x, y, 2.1, { c: '#d9694c', w: 1.15, z: -1.05 }); C.done(o); this.pot = [x, y + 2.4]; return [o, Object.assign([[x - 0.5, y + 2.2], [x + 0.5, y + 2.2]], { mid: x }), y + 3.3, [[x, y + 0.6]]];
  }

  bang(q, w, p) {
    q.d++; q.v = -7; q.cool = 0.12; this.hits++; const last = q.d >= RAISE.hits; w.audio.thunk(); w.audio.clank(); w.audio._blip([330, 415, 523][q.d - 1], 0.22, 'triangle', 0.2, 1.01); this.dust.puff(q.x, GROUND + 0.4, last ? 12 : 6, last ? 1 : 0.6); w.shake?.(last ? 0.9 : 0.35);
    if (p) { Object.assign(p, { y: this.top(q.d), vy: last ? 8 : 9.4, vx: clamp(p.vx, -1.4, 1.4), cutJump: false, justBounced: true, grounded: false, falls: 0 }); p.kid?.actor?.flung?.(); p.nailed = last ? null : q; }
    if (last) this.next++;
  }

  update(dt, w) {
    this.dust.update(dt); this.paper.update(dt); if (abs(w.x - this.x) > 34) return; this.t += dt; const still = w.reduced, foot = w.mode === 'foot';
    // the nails: he comes down on one and it goes in. Then he is thrown straight up, and comes down on it again
    if (foot) for (const p of them(w)) {
      const was = p.nailY ?? 99; p.nailY = p.y; const n = p.nailed; if (n) { if (p.grounded || n.d >= RAISE.hits || p.cart) p.nailed = null; else { p.vx = clamp(p.vx, -1.4, 1.4); p.x += (n.x - p.x) * min(1, dt * 5); } }
      if (p.cart || p.vy > 0) continue;
      const o = !p.grounded && !p.nailed && this.nails.find((q) => q.d < RAISE.hits && abs(q.x - p.x) < 1.5 && p.y > this.top(q.d) && p.y < this.top(q.d) + 2.4); if (o) p.x += (o.x - p.x) * min(1, dt * 4);      // coming down near one is coming down on it
      for (const q of this.nails) { const y = this.top(q.d); if (q.d < RAISE.hits && q.cool <= 0 && abs(p.x - q.x) < RAISE.head + 0.24 && was >= y - 0.06 && was < y + 1.4 && p.y <= y + 0.04) { this.bang(q, w, p); break; } }
    }
    // …or the tennis ball does it
    for (const b of w.movers || []) if (!b.kid && !b.heavy && b.y !== undefined) for (const q of this.nails) if (q.d < RAISE.hits && q.cool <= 0 && abs(b.x - q.x) < 0.8 && b.y > GROUND && b.y < this.top(q.d) + 0.7) { this.bang(q, w); q.cool = 0.9; b.knock?.(); }
    const h = min(dt, 0.03); for (const q of this.nails) { q.cool -= dt; const y = this.top(q.d); q.v += ((y - q.y) * 420 - q.v * 24) * h; q.y += q.v * h; }

    // the crane: a piece for every nail that is in, one after the other
    const busy = this.parts.find((c) => c.state === 'down'), up = this.parts.findIndex((c) => c.state === 'wait'); if (!busy && up >= 0 && up < this.next) { const c = this.parts[up]; c.state = 'down'; c.t = 0; c.all.visible = true; w.audio.boom(); }
    for (const c of this.parts) {
      if (c.state === 'down') {
        c.t += dt; const u = min(1, c.t / 1.9), fall = max(0, c.t - 2.02) / 0.13; if ((c.tick = (c.tick || 0) - dt) < 0 && u < 1) { c.tick = 0.17; w.audio._noise(0.03, 0.05, 1900, 5); }
        c.y = u < 1 ? 0.4 + DROP * (1 - u) ** 2 : 0.4 * max(0, 1 - fall * fall); c.all.rotation.z = still ? 0 : sin(c.t * 3) * 0.03 * (1 - u);
        if (fall >= 1) { c.state = 'set'; c.y = 0; c.all.rotation.z = 0; this.sv = -2.4; w.audio.thunk(); w.audio.land(); w.shake?.(1.4); for (const [x, y] of c.puffs) this.dust.puff(this.x + x, y, 7, 0.8); if (this.parts.every((q) => q.state === 'set')) this.movein(w); }
      } else if (c.state === 'set' && c.up < 24) { c.up += dt * (1.5 + c.up * 2.4); if (c.up >= 24) c.rig.visible = false; }
    }
    this.sv += (-160 * this.sq - 9 * this.sv) * h; this.sq += this.sv * h;

    if (this.home) this.live(dt, w, still);
    // where to jump, for whoever is near and has not
    const n = foot && this.nails.filter((q) => q.d < RAISE.hits && abs(q.x - w.x) < 9).sort((a, b) => abs(a.x - w.x) - abs(b.x - w.x))[0]; this.mark = n; this.arrow.visible = !!n && !w.player.nailed; if (n) this.arrow.position.set(n.x - this.x, this.top(n.d) + 1.35 + (still ? 0 : sin(this.t * 3.4) * 0.16), 0.1);
    this.place();
  }

  place() {
    for (const q of this.nails) q.p.position.y = q.y; for (const c of this.parts) { c.all.position.y = c.y || 0; c.rig.position.y = c.up; c.o.scale.y = c.state === 'set' ? 1 + clamp(this.sq, -0.05, 0.05) * 0.3 : 1; }
  }

  movein(w) { this.home = 0.001; this.string.visible = true; w.audio.friend(); for (const x of [-3, 0, 3]) this.paper.puff(this.x + x, GROUND + 9, 14, 1.3); }
  live(dt, w, still) {
    this.home += dt; const T = this.home; this.k = min(1, T / 0.7); this.warm.color.set('#7c6a5c').lerp(this.lit ??= new THREE.Color('#ffd98c'), this.k); this.lamp.material.opacity = this.k * (0.3 + (still ? 0 : sin(this.t * 5) * 0.015));
    this.flags.forEach((f, k) => { const u = clamp((T - 0.3 - k * 0.055) / 0.22, 0.001, 1), on = u + sin(u * PI) * 0.35; f.scale.setScalar(on); if (u > 0.01 && !f.rung) { f.rung = true; if (k % 3 === 0) w.audio._blip(523 * 2 ** ([0, 2, 4, 7, 9, 12][k / 3 | 0] / 12), 0.09, 'triangle', 0.09, 1.01); } f.rotation.x = still ? 0 : sin(this.t * 3 + k) * 0.16; });
    for (const f of this.folk) {
      const t = T - 0.9 - f.k * 0.35, near = abs(w.x - this.x) < 7; if (t < 0) continue; if (!f.p.g.visible) { f.p.g.visible = true; w.audio._blip([392, 294, 587][f.k], 0.12, 'triangle', 0.12, 1.2); }
      f.u = min(1, t / 0.35); const hop = still || !near || f.k < 2 ? 0 : max(0, sin(this.t * 5)) * 0.35; f.p.g.position.y = f.y - 3 * (1 - f.u) ** 2 + sin(f.u * PI) * 0.12 + hop; f.p.update(dt, { hello: near && (T < 7 || sin(this.t * 0.8 + f.k) > 0), air: hop * 2, still });
    }
    for (const { o, k } of this.smoke) { const u = (this.t * 0.24 + k / 4) % 1; o.visible = !still; o.position.set(this.pot[0] + sin(this.t + k * 2) * 0.12 + u * 0.9, this.pot[1] + u * 2.2, -1.05); o.scale.setScalar(0.1 + 0.26 * sin(PI * min(1, u * 1.15)) + 0.001); }
  }

  debug() { return { type: 'Raise', x: this.x, hits: this.hits, nails: this.nails.map((q) => q.d), parts: this.parts.map((c) => c.state), home: +this.home.toFixed(2), folk: this.folk.filter((f) => f.u >= 1).length }; }
}

// ---- a girder on a chain ----------------------------------------------------------------
const RIG = 2.9, WIDE = BEAM.hw * 2 + 0.1;
export class Beam {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, y: def.y, a: 0, av: 0, dip: 0, dv: 0, t: def.x, u: 0, state: 'wait', rest: 0, lands: 0, rides: 0, had: new Map() }); const g = this.group = new THREE.Group(); scene.add(g);
    const blue = craftMat('#4d86a8', 'card'), m = craftMat('#5c6570'); put(g, 'beam', WIDE, 0, 0, -0.62, 0.5, def.ring ?? 0.226); put(g, 'face', WIDE, 0, 0.02, 0.52, 0.5, 0); block(g, WIDE - 0.04, 0.14, 1.1, 0, -0.07, -0.05, blue); block(g, WIDE - 0.1, 0.12, 1, 0, -1.2, -0.05, blue);
    for (const s of [-1, 1]) rope(g, s * (BEAM.hw - 0.23), 0.36, s * 0.82, RIG - 0.72, -0.66, m); put(g, 'spread', 1.9, 0, RIG - 0.85, -0.6, 0.5, 1);
    this.chain = chain(15); scene.add(this.chain); const me = this;
    this.deck = { vx: 0, vy: 0, get x() { return me.x; }, get y() { return me.top(me.x); }, top: (x) => me.top(x), overlaps: (px, hw) => px + hw * 0.6 > me.x - BEAM.hw && px - hw * 0.6 < me.x + BEAM.hw }; level.platforms.push(this.deck); this.place();
  }

  top(x) { return this.y + this.dip + clamp(x - this.x, -BEAM.hw, BEAM.hw) * tan(this.a); }

  update(dt, w) {
    if (abs(w.x - this.x) > 34) return; this.t += dt; const h = min(dt, 0.03), still = w.reduced, on = them(w).filter((p) => p.carrier === this.deck), D = this.def;
    for (const p of them(w)) { const now = on.includes(p); if (now && !this.had.get(p)) { this.lands++; this.dv = -1.7; this.av += clamp((this.x - p.x) * 0.5, -1, 1); w.audio.clank(); w.audio._blip(147 + D.y * 14, 0.3, 'triangle', 0.1, 0.98); } this.had.set(p, now); }
    // it hangs by its middle: whoever is out on the end of it goes down
    const want = clamp(on.reduce((s, p) => s - (p.x - this.x) * 0.066, 0), -0.17, 0.17) + (still || on.length ? 0 : sin(this.t * 1.1) * 0.014); this.av += ((want - this.a) * (still ? 40 : 52) - this.av * (still ? 13 : 5)) * h; this.a = clamp(this.a + this.av * h, -0.24, 0.24);
    this.dv += (-120 * this.dip - 9 * this.dv) * h; this.dip = clamp(this.dip + this.dv * h, -0.3, 0.2);
    // THE CRANE TAKES HIM: over the top, and down
    if (D.to) {
      const far = hypot(D.to[0] - D.x, D.to[1] - D.y), go = (s) => { this.u = clamp(this.u + s * dt * BEAM.speed / far, 0, 1); const x = this.x;[this.x, this.y] = beamAt(D, this.u); if (w.player.carrier === this.deck) w.player.x = w.level.moveX(w.player.box(), this.x - x).x; if ((this.tick = (this.tick || 0) - dt) < 0) { this.tick = 0.2; w.audio._noise(0.03, 0.04, 1700, 5); } };
      if (this.state === 'wait') { this.rest = on.length ? this.rest + dt : 0; if (this.rest > BEAM.wait) { this.state = 'go'; this.rides++; w.audio.boom(); w.audio.clank(); } }
      else if (this.state === 'go') { go(1); if (this.u >= 1) { this.state = 'there'; this.rest = 0; w.audio.thunk(); this.dv = -1.2; } }
      else if (this.state === 'there') { this.rest = on.length ? 0 : this.rest + dt; if (this.rest > 1.4) this.state = 'back'; }
      else { go(on.length ? 0 : -1.5); if (this.u <= 0) { this.state = 'wait'; this.rest = 0; } }
    }
    this.place();
  }

  place() {
    const { a } = this; this.group.position.set(this.x, this.y + this.dip, 0); this.group.rotation.z = a; const X = -(RIG - 0.1) * sin(a);
    this.chain.position.set(this.x + X, this.y + this.dip + (RIG - 0.1) * cos(a), -0.56); this.chain.rotation.z = atan(X / 25);
  }

  debug() { return { type: 'Beam', x: +this.x.toFixed(2), y: +this.y.toFixed(2), a: +this.a.toFixed(3), state: this.state, lands: this.lands, rides: this.rides }; }
}

export const RAISING = { Raise, Beam };
