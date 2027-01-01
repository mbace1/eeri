// EERI: a night out, off the night sheet (art PR #39): lanterns that sing, a clock that lifts him, a moon
// to ride and a kiosk with buns. The data is js/night-parts.js.
import * as THREE from 'three';
import { craftMat, craftBox, cutMat } from './craft.js?v=135';
import { buildLamp } from './light.js?v=135';
import { piece } from './farm-cast.js?v=135';
import { GROUND } from './parts.js?v=135';
import { STALLS, TOWERS, FLIERS } from './late-kinds.js?v=135';
import { HUNG } from './night-kinds.js?v=135';
import { LANTERN, CLOCK, MOON, moonPath, moonStars } from './night-parts.js?v=135';

const { sin, cos, PI, max, min, abs, random } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean);
const put = (g, n, w, x, y, z, px = 0.5, py = 0.5, h = 0) => { const o = piece('nightout', n, w, px, py, h); o.position.set(x, y, z); g.add(o); return o; };
const quiet = (o) => { o.userData.noShadow = true; return o; };
/** a thing to stand on */
const deck = (x, y, hw) => ({ x, y, hw, vx: 0, vy: 0, top() { return this.y; }, overlaps(px, phw) { return abs(px - this.x) < this.hw + phw; } });
/** the oldest tune about a star there is, note by note */
const TUNE = [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0], sing = (a, k) => { const f = 392 * 2 ** (TUNE[k % 14] / 12); a._blip(f, k % 7 === 6 ? 0.9 : 0.5, 'triangle', 0.2, 0.995); a._blip(f * 2, 0.3, 'sine', 0.05, 0.99); };
const note = (a, { sing: s, root, bell }, k) => { const f = root * 2 ** (s[k % s.length] / 12); if (bell) { a._blip(f, 1.5, 'sine', 0.24, 0.998); a._blip(f * 2.76, 0.7, 'sine', 0.08, 0.998); a._blip(f * 5.4, 0.18, 'triangle', 0.05, 1); } else { a._blip(f, 0.45, 'triangle', 0.2, 0.995); a._blip(f * 3, 0.12, 'sine', 0.06, 1); } };
const halo = (g, x, y, r, colour, i, z) => { const o = buildLamp(THREE, { x, y, r, colour, i, z }); o.visible = false; g.add(o); return o; };

// ---- the lanterns -----------------------------------------------------------------------
const PAPER = ['#f0705a', '#f6c445', '#58b7a8', '#f29bb0', '#7fa6e0'];
const folds = () => { const p = [], n = 14; for (let k = 0; k <= n; k++) { const u = k / n, y = u * 1.12, r = (0.34 + 0.42 * sin(PI * u) ** 0.7) * (k % 2 ? 1 : 0.88); p.push(new THREE.Vector2(r, y - 1.28)); } return new THREE.LatheGeometry(p, 22); };
export class Lanterns {
  constructor(scene, level, def) {
    this.def = def; this.n = def.from; this.lit = 0; this.t = 0; const geo = folds(), wood = craftMat('#e2c08a', 'balsa'), cord = craftMat('#efe0c0'), lid = new THREE.CylinderGeometry(LANTERN.hw - 0.06, LANTERN.hw - 0.02, 0.15, 24), foot = new THREE.CylinderGeometry(0.32, 0.26, 0.12, 18), knob = new THREE.SphereGeometry(0.09, 10, 8);
    this.list = def.list.map(([x, cy], k) => {
      const d = deck(x, cy, LANTERN.hw); level.platforms.push(d); const g = new THREE.Group(); scene.add(g); const string = () => { const up = quiet(craftBox(0.03, 13, 0.03, craftMat('#7c86b8'))); up.position.set(0, 6.4, -0.62); g.add(up); };
      if (def.how) { string(); return { d, g, cy, kind: HUNG[def.how](g, k), on: false, k: 0, off: 0, v: 0, tip: 0, tv: 0, seed: k * 1.7, had: [] }; }      // js/night-kinds.js
      const c = PAPER[k % 5], full = new THREE.Color(c), dull = new THREE.Color(c).lerp(new THREE.Color('#2c3160'), 0.5), paper = new THREE.MeshLambertMaterial({ color: dull, emissive: c, emissiveIntensity: 0.04 });
      const body = new THREE.Mesh(geo, paper), top = new THREE.Mesh(lid, wood), end = new THREE.Mesh(foot, wood), bob = new THREE.Mesh(knob, craftMat(c, 'felt')); top.position.y = -0.075; end.position.y = -1.32; bob.position.y = -1.62; g.add(body, top, end, bob);
      const s = quiet(craftBox(0.04, 0.24, 0.04, cord)); s.position.y = -1.48; g.add(s); string();
      return { d, g, paper, full, dull, cy, glow: halo(g, 0, -0.7, 4.2, c, 0.3, -0.7), on: false, k: 0, off: 0, v: 0, tip: 0, tv: 0, seed: k * 1.7, had: [] };
    });
  }

  update(dt, w) {
    this.t += dt; const h = min(dt, 0.03);
    for (const q of this.list) {
      them(w).forEach((p, i) => {
        const on = p.carrier === q.d; if (on && !q.had[i]) {
          q.v = -2.6; if (!w.reduced) q.tv += (p.x - q.d.x) * -1.6 - p.vx * 0.12; if (q.kind) { q.kind.land(w.audio, Math.sign(p.vx) || 1); note(w.audio, q.kind, this.n++); } else sing(w.audio, this.n++); w.magic.burst(q.d.x, q.cy - 0.6, q.on ? 5 : 12, 0.5);
          if (!q.on) { q.on = true; if (q.glow) q.glow.visible = true; if (++this.lit === this.list.length) { w.audio.found(3); w.paper?.(q.d.x, q.cy + 1, 70, 1); } }
        } q.had[i] = on;
      });
      q.v += (-120 * q.off - 9 * q.v) * h; q.off = clamp(q.off + q.v * h, -0.3, 0.12); q.d.y = q.cy + q.off; q.tv += (-40 * q.tip - 3 * q.tv) * h; q.tip += q.tv * h;
      q.k += ((q.on ? 1 : 0) - q.k) * min(1, dt * 5); if (q.kind) q.kind.step(q, h, w, this.t); else { q.paper.color.lerpColors(q.dull, q.full, q.k); q.paper.emissiveIntensity = 0.04 + q.k * (0.52 + (w.reduced ? 0 : sin(this.t * 3 + q.seed) * 0.06)); q.glow.material.opacity = q.k * 0.3; }
      q.g.position.set(q.d.x, q.d.y, 0); q.g.rotation.z = q.tip * 0.16 + (w.reduced ? 0 : sin(this.t * 0.9 + q.seed) * 0.015);
    }
  }

  debug() { return { type: 'Lanterns', lit: this.lit, of: this.list.length, sung: this.n }; }
}

// ---- the clock --------------------------------------------------------------------------
const S = 2 / 167.5, TIP = ['#ef6b57', '#f6c445', '#58b7a8'];              // the picture's own size: its face is two tiles from the middle to the rim
export class Clock {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x, t: 0, k: 0, u: 0, rings: 0, swing: 0, sv: 0, near: false, cool: 0 }); const C = CLOCK, g = this.group = new THREE.Group(); g.position.set(def.x, 0, 0); scene.add(g);
    const K = this.kind = TOWERS[def.how]?.(this, g, C); if (K) { this.hands = TIP.map((c, k) => { const d = deck(def.x, C.at, C.hw), b = new THREE.Group(); level.platforms.push(d); K.seat(b, k); scene.add(b); return { d, hand: K.hand(k), b, a0: k * 4 + 2, had: [] }; }); this.place(0); return; }
    const under = C.at + 205 * S - 423 * S, over = C.at + 205 * S;
    put(g, 'foot', 380 * S, 0, under + 0.02, -1.28, 0.5, 0); put(g, 'belfry', 375 * S, 0, over - 0.04, -1.3, 0.5, 1); put(g, 'face', 377 * S, 0, over, -1.24, 0.5, 0); put(g, 'roof', 408 * S * 1.04, 0, over + 289 * S - 0.34, -1.18, 0.5, 1);
    this.bell = put(g, 'bell', 131 * S * 1.12, 0, over + (289 - 38) * S, -1.1, 0.5, 0.04); this.bellY = over + 1.6;
    this.glow = buildLamp(THREE, { x: 0, y: C.at, r: 7.5, colour: '#ffe2ae', i: 0.42, z: -1.2 }); g.add(this.glow);
    // the hours: brass pins, and the bell lights them
    const pin = new THREE.SphereGeometry(0.13, 12, 9); this.hours = Array.from({ length: 12 }, (_, k) => { const a = k * PI / 6, m = new THREE.MeshLambertMaterial({ color: '#c9973f', emissive: '#ffcf5a', emissiveIntensity: 0.05 }), o = quiet(new THREE.Mesh(pin, m)); o.position.set(sin(a) * 1.5, C.at + cos(a) * 1.5, -1.16); g.add(o); return { m, k: 0, on: 0 }; });
    // three hands, a balcony on each
    const shape = new THREE.Shape([[-0.13, -0.4], [0.13, -0.4], [0.1, 1.9], [0.2, 1.95], [0, C.r + 0.08], [-0.2, 1.95], [-0.1, 1.9]].map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false });
    this.hands = TIP.map((c, k) => {
      const d = deck(def.x, C.at, C.hw); level.platforms.push(d); const hand = quiet(new THREE.Mesh(geo, craftMat(c, 'felt'))); hand.position.set(0, C.at, -0.98 + k * 0.08); g.add(hand);
      const b = new THREE.Group(), wood = craftMat('#ecd3a0', 'balsa'), col = craftMat(c, 'card'), floor = craftBox(C.hw * 2, 0.14, 1.2, wood); floor.position.y = -0.07; b.add(floor); const lip = craftBox(C.hw * 2 + 0.06, 0.24, 0.08, col); lip.position.set(0, -0.12, 0.62); b.add(lip);
      for (const s of [-1, 1]) { const post = quiet(craftBox(0.09, 0.8, 0.09, col)); post.position.set(s * (C.hw - 0.06), 0.4, -0.52); b.add(post); } const rail = quiet(craftBox(C.hw * 2 + 0.05, 0.1, 0.1, col)); rail.position.set(0, 0.82, -0.52); b.add(rail); scene.add(b);
      return { d, hand, b, a0: k * 4 + 2, had: [] };
    });
    const hub = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshLambertMaterial({ color: '#d2a24a', emissive: '#7a5518', emissiveIntensity: 0.4 }))); hub.scale.z = 0.6; hub.position.set(0, C.at, -0.7); g.add(hub); this.place(0);
  }

  place() { const u = this.u, e = u * u * (3 - 2 * u); for (const q of this.hands) { const a = (q.a0 + this.k + e) * PI / 6; q.at = (q.a0 + this.k) % 12; q.d.x = this.x + sin(a) * CLOCK.r; q.d.y = CLOCK.at + cos(a) * CLOCK.r; q.hand.rotation.z = -a; q.b.position.set(q.d.x, q.d.y, 0); } }

  ring(w) { if (this.cool > 0) return; this.cool = 1.6; this.rings++; this.sv = 5; if (this.kind) this.kind.ring(w.audio); else w.audio.gong(); this.hours.forEach((h, k) => { h.on = 0.12 + k * 0.09; }); w.magic.burst(this.x, this.bellY, 22, 0.9); w.shake?.(0.15); }

  update(dt, w) {
    const p = w.player, C = CLOCK; this.t += dt; this.cool -= dt; const near = abs(p.x - this.x) < 12, was = this.u;
    if ((this.wait = (this.wait ?? C.rest) - dt) <= 0) { this.u = min(1, this.u + dt / C.step); if (!was && near && this.kind) this.kind.tick(w.audio, this.k); else if (!was && near) { w.audio._noise(0.03, 0.09, this.k % 2 ? 1500 : 2100, 5); w.audio._blip(this.k % 2 ? 640 : 820, 0.04, 'square', 0.035, 0.9); } if (this.u >= 1) { this.k++; this.u = 0; this.wait = C.rest; } }
    // the balcony takes him with it (js/main.js does the same for the other child)
    const on = this.hands.find((q) => p.carrier === q.d), x0 = on?.d.x; this.place(); if (on && on.d.x !== x0) p.x = this.level.moveX(p.box(), on.d.x - x0).x;
    for (const q of this.hands) them(w).forEach((o, i) => { const on = o.carrier === q.d; if (on && q.at === 0 && !this.u) { if (q.rang !== this.k) { q.rang = this.k; this.ring(w); } } if (on && !q.had[i]) w.audio.clank(); q.had[i] = on; });
    for (const o of them(w)) if (o.vy > 1 && abs(o.x - this.x) < 0.95 && o.y > this.bellY - 1.9 && o.y < this.bellY + 1) this.ring(w);     // …or he jumps up into it
    const h = min(dt, 0.03); this.sv += (-30 * this.swing - 1.1 * this.sv) * h; this.swing += this.sv * h; this.bell.rotation.z = w.reduced ? 0 : this.swing * 0.42;
    for (const q of this.hours) { if (q.on > 0 && (q.on -= dt) <= 0) { q.k = 1; w.audio._blip(1046, 0.05, 'sine', 0.03); } if (q.k) { q.k = max(0.35, q.k - dt * 0.5); q.m.emissiveIntensity = 0.05 + q.k * 1.1; } }
    this.glow.material.opacity = 0.42 + max(0, abs(this.sv) * 0.03);
  }

  debug() { return { type: 'Clock', k: this.k, rings: this.rings, at: this.hands.map((q) => q.at), x: this.x }; }
}

// ---- the moon ---------------------------------------------------------------------------
export class Moon {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x0, off: 0, hv: 0, vx: 0, t: 0, state: 'wait', rides: 0, lit: false, cue: 'stars', cool: 0, lean: 0, sq: 0, notes: 0 }); this.y = GROUND + moonPath(def.x0, def.x1, def.x0);
    const g = this.group = new THREE.Group(); scene.add(g); const cord = craftMat('#efe0c0'), K = this.look = FLIERS[def.how], dim = craftMat('#7c86b8'); if (K) this.kind = K.build(this, g); else { this.body = put(g, 'moon', 3.5, 0, 0, -0.42, 0.72, 0.845); this.body.rotation.z = 0.2;
    const s = quiet(craftBox(0.05, 15, 0.05, cord)); s.position.set(-1.42, 11.1, -0.5); g.add(s); this.glow = buildLamp(THREE, { x: -0.9, y: 1.6, r: 7, colour: '#ffe9a8', i: 0.2, z: -0.7 }); g.add(this.glow); }
    // a star nobody has touched is felt in the dark; one he has is lit
    const asleep = K ? K.asleep() : cutMat('nightout', { color: '#8c92bd' }); this.awake = K ? K.awake() : cutMat('nightout', { emissive: '#ffffff', emissiveIntensity: 0.75 });
    this.stars = moonStars(def.x0, def.x1).map(([x, y], k) => {
      const o = K ? new THREE.Group() : put(scene, 'star', 1.15, x, y, -0.3, 0.5, 0.56), wool = K?.star(o, asleep); if (K) { o.position.set(x, y, -0.3); scene.add(o); } const line = quiet(craftBox(0.024, 12, 0.024, dim)); line.position.set(0, 6.6, -0.06); o.add(line); const face = wool || o.children[1]; face.material = asleep;
      return { o, x, y, face, glow: halo(o, 0, 0, 2.8, '#ffc94a', 0.3, 0.08), on: false, k: 0, spin: 0, seed: k * 2.3 };
    });
  }

  // while he is in it js/kid.js hands it the whole step
  drive(p, dt, input) {
    if (this.state !== 'ride') { p.cart = null; return false; }
    const d = this.def, k = p.kid; this.rt += dt; if ((input.take('jump') || input.take('up')) && this.off < 0.5) { this.hv = MOON.hop; this.hopped = this.lit = true; }
    const dir = Math.sign(input.axis()), want = this.x > d.x1 - 4 ? 2.6 : MOON.speed * (dir < 0 ? 0.45 : dir > 0 ? 1.25 : 1); this.vx += (want - this.vx) * min(1, dt * 1.8); this.x = min(d.x1, this.x + this.vx * dt);
    this.hv -= MOON.fall * dt; this.off += this.hv * dt; if (this.off < 0) { if (this.hv < -3) this.sq = 1; this.off = 0; this.hv = 0; } this.y = this.path();
    Object.assign(p, { justLanded: false, x: this.x, y: this.y, vx: this.vx, vy: 0, grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    if (this.x >= d.x1 - 0.02) { this.state = 'done'; this.cool = 1.6; Object.assign(p, { cart: null, vx: 5, vy: 8.5, cutJump: false }); k.group.rotation.z = 0; k.actor?.bounced?.(); return true; }
    k.setFace(1); Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx: this.vx, vy: 0, ax: 0, lever: 0, drive: 0.4, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null }); k.pose('ride', p.t);
    const e = max(0, 1 - this.rt / 0.25) ** 2; k.group.position.set(this.x + this.from[0] * e, this.y + this.from[1] * e, 0.02); k.group.rotation.z = this.lean * 0.6; k.group.visible = true; k.group.scale.setScalar(p.size || 1); k.shadow.visible = false; return true;
  }

  path() { return this.level.groundTop(this.x, GROUND + 1) + moonPath(this.def.x0, this.def.x1, this.x) + this.off; }

  update(dt, w) {
    this.t += dt; dt = min(dt, 0.05); this.cool -= dt; const p = w.player, d = this.def, still = w.reduced;
    if (this.state === 'wait') {
      if (w.mode === 'foot' && this.cool <= 0 && !p.cart && !p.climbing && p.mercyT <= 0 && abs(p.x - this.x) < 0.8 && p.y > this.y - 1.4 && p.y < this.y + 1.6) { Object.assign(this, { state: 'ride', rt: 0, vx: 0, hv: 0, off: 0, lit: false, from: [p.x - this.x, p.y - this.y] }); this.rides++; p.cart = this; w.audio.found(1); w.magic.burst(this.x, this.y + 1, 18, 0.7); }
    } else if (this.state === 'ride') {
      if (p.cart !== this) { this.state = 'done'; this.cool = 0.6; } if (this.hopped) { this.hopped = false; w.audio.boing(); }
      for (const q of this.stars) if (!q.on && abs(q.x - this.x) < 0.85 && abs(q.y - this.y - 0.9) < 1.15) { q.on = true; q.k = 1; q.spin = 1; q.glow.visible = true; q.face.material = this.awake; (this.look?.sing || sing)(w.audio, this.notes++); w.magic.burst(q.x, q.y, 14, 0.7); if (this.notes === this.stars.length) { w.audio.friend(); w.paper?.(q.x, q.y, 90, 1.1); } }
    } else if (this.cool <= 0) {     // …and back where it came from, over their heads
      this.back = min(1, (this.back || 0) + dt * 0.7); this.vx = -min(11, (this.x - d.x0) * 1.6 + 0.3) * this.back; this.x = max(d.x0, this.x + this.vx * dt); this.off = max(0, this.off - dt * 3); this.y = this.path(); if (this.x < d.x0 + 0.02) { this.x = d.x0; this.state = 'wait'; this.back = 0; this.vx = 0; }
    } else this.vx *= 1 - min(1, dt * 3);
    this.sq *= 1 - min(1, dt * 7); this.lean += ((still ? 0 : sin(this.t * 1.1) * 0.05 - this.vx * 0.014 + clamp(this.hv, -5, 5) * 0.012) - this.lean) * min(1, dt * 4);
    this.group.position.set(this.x, this.y + (this.state === 'wait' && !still ? sin(this.t * 1.4) * 0.05 : 0), 0); this.group.rotation.z = this.lean; this.body.scale.set(1 + this.sq * 0.05, 1 - this.sq * 0.07, 1); this.glow.material.opacity = 0.2 + (still ? 0 : sin(this.t * 1.3) * 0.03);
    this.kind?.step(this.t, this.state === 'ride', still);
    for (const q of this.stars) { if (q.on) { q.k = max(0.55, q.k - dt * 0.5); q.spin = max(0, q.spin - dt * 1.4); q.glow.material.opacity = q.k * 0.34; } const b = q.spin * q.spin; q.o.scale.setScalar(1 + b * 0.45); q.o.rotation.z = still ? 0 : sin(this.t * 0.8 + q.seed) * 0.05 + b * sin(this.t * 14) * 0.3; }
  }

  debug() { return { type: 'Moon', x: +this.x.toFixed(2), y: +this.y.toFixed(2), state: this.state, rides: this.rides, stars: this.notes }; }
}

// ---- the kiosk --------------------------------------------------------------------------
const TALL = 5.3, K = TALL / 736, BULBS = [[148, 82], [215, 95], [283, 104], [353, 104], [423, 95], [489, 82]];
export class Kiosk {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, t: 0, open: 0, eaten: 0, gap: 0, air: true, crumbs: 0 }); const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND - 0.08, -1.05); scene.add(g); const Y = STALLS[def.how]; if (Y) { this.kind = Y(this, g); this.inside.visible = false; this.bun = this.kind.bun; this.bun.visible = false; scene.add(this.bun); return; } put(g, 'kiosk', 0, 0, 0, 0, 0.5, 1, TALL);
    const at = ([x, y]) => [(x - 315) * K, (736 - y) * K]; this.bulbs = BULBS.map((q, k) => { const [x, y] = at(q), o = halo(g, x, y, 0.9, '#ffd884', 0.3, 0.12); return { o, k }; }); const [wx, wy] = at([312, 440]); this.inside = halo(g, wx, wy, 5.5, '#ffb45b', 0.2, -0.05);
    const puff = new THREE.SphereGeometry(1, 10, 8), m = craftMat('#f6f1e6', 'felt'); this.spout = at([283, 418]); this.steam = [0, 1, 2].map((k) => { const o = quiet(new THREE.Mesh(puff, m)); g.add(o); return { o, k }; });
    const bun = this.bun = new THREE.Group(), top = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 10, 0, PI * 2, 0, PI / 2), craftMat('#c8742f', 'felt'))), low = quiet(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.2, 0.13, 16), craftMat('#f3dfb6', 'felt'))); low.position.y = -0.06; bun.add(top, low); for (let k = 0; k < 6; k++) { const s = quiet(craftBox(0.045, 0.03, 0.045, craftMat('#fff8ea'))); s.position.set(cos(k * 1.05) * 0.13, 0.2, sin(k * 1.05) * 0.13); bun.add(s); } bun.visible = false; scene.add(bun); this.tray = at([415, 470]);
  }

  update(dt, w) {
    this.t += dt; const p = w.player, here = abs(p.x - this.x) < 2.4 && p.y < GROUND + 3 && w.mode === 'foot', still = w.reduced; this.open = clamp(this.open + (abs(p.x - this.x) < 7 ? dt * 1.6 : 0), 0, 1.4); this.gap -= dt;
    this.bulbs.forEach(({ o, k }) => { const on = this.open > 0.2 + k * 0.16; if (on && !o.visible) w.audio.bolt(k); o.visible = on; o.material.opacity = 0.3 + (still ? 0 : sin(this.t * 5 + k * 1.3) * 0.07); }); this.inside.visible = this.open > 0; this.inside.material.opacity = min(1, this.open) * 0.2;
    this.steam.forEach(({ o, k }) => { const u = (this.t * 0.45 + k / 3) % 1; o.visible = this.open > 0.5 && !still; o.position.set(this.spout[0] + sin(this.t * 2 + k * 2) * 0.06 + u * 0.12, this.spout[1] + u * 1.0, 0.2); o.scale.setScalar(0.03 + 0.1 * sin(PI * u)); });
    // a bun when he comes, and one more for every hop
    const hop = !p.grounded && !this.air; this.air = !p.grounded; if (here && !this.fly && this.gap <= 0 && (!this.eaten || hop)) { this.fly = { t: 0, from: [this.x + this.tray[0], GROUND + this.tray[1]] }; this.bun.visible = true; this.kind?.next(this.eaten); w.audio.jump(); }
    if (this.fly) { const f = this.fly; f.t = min(1, f.t + dt / 0.62); const u = f.t, tx = p.x, ty = p.y + 1; this.bun.position.set(f.from[0] + (tx - f.from[0]) * u, f.from[1] + (ty - f.from[1]) * u + 1.7 * 4 * u * (1 - u) * 0.6, -0.9 + u * 1.2); this.bun.rotation.z = still ? 0 : u * PI * 2; if (u >= 1) { this.fly = null; this.bun.visible = false; this.eaten++; this.gap = 0.35; for (const k of [0, 1, 2]) setTimeout(() => w.audio._noise(0.06, 0.16, 900 - k * 160, 2), k * 110); w.magic.burst(tx, ty, 10, 0.4); } }
  }

  debug() { return { type: 'Kiosk', eaten: this.eaten, open: +this.open.toFixed(2) }; }
}
export const NIGHTOUT = { Lanterns, Clock, Moon, Kiosk };
