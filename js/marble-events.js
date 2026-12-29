// EERI: the marble run (js/marble-parts.js has the places and what it is for).
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=114';
import { arrowCard } from './gizmos.js?v=114';
import { piece } from './farm-cast.js?v=114';
import { Fluff, bit } from './farm-events.js?v=114';
import { GROUND } from './parts.js?v=114';
import { RUN } from './marble-parts.js?v=114';

const { sin, cos, PI, max, min, abs, hypot, atan2, floor } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean), ease = (u) => u * u * (3 - 2 * u);
const quiet = (o) => { o.userData.noShadow = true; return o; };
const BARS = ['#ef6b57', '#f29a3f', '#f6c445', '#7dbb62', '#4aa7c9', '#8f7cc8'], NOTE = [784, 698, 659, 587, 523, 440];
// who is in the box: [the picture, how wide, the paint of the box, its edges, the wood]
const WHO = {
  mole: ['residents', 'mole', 3.1, '#e0643f', '#f6c445', '#d9a866'], crab: ['residents', 'crab', 5.2, '#2f9aa0', '#fff6e2', '#c9a06a'], rooster: ['clockwork', 'rooster', 4.4, '#c8483c', '#fff6e2', '#d9a866'],
  owl: ['residents', 'owl', 3.2, '#4f8a52', '#f6c445', '#a9784a'], bat: ['residents', 'bat', 5.4, '#5a55a8', '#f6c445', '#8d7fa8'], paint: ['residents', 'paint', 4.2, '#f0b429', '#3f6f95', '#7f98a8'],
};
// the old tune, a line for every turn of the handle: [how many half steps from C, when]
const TUNE = [[[0, 0], [0, 0.2], [2, 0.3], [2, 0.5], [4, 0.6], [7, 0.7], [4, 0.8], [0, 0.9]], [[0, 0], [0, 0.2], [2, 0.3], [2, 0.5], [4, 0.6], [0, 0.9]], [[0, 0], [0, 0.2], [2, 0.3], [2, 0.5], [4, 0.6], [7, 0.7], [4, 0.8], [0, 0.9]]];
const LINE = 1.15, R = 0.6, Z = -1.35, G = GROUND, BOXH = 3.7, BOXW = 4.4, STEP = 0.24;
const stair = (k) => [3.3 + k * 0.98, G + 3.9 - k * 0.52], LOOP = [16.05, G + 6.1, 1.3], TOP = [2.05, G + RUN.high - 3.7], SPOON = [RUN.spoon, G + 0.95];

export class Marble {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, t: 0, state: 'top', k: 0, wound: 0, line: 9, pop: 0, up: 0, upV: 0, a: 0.2, av: 0, lid: 0, lidV: 0, shake: 0, rung: -1, turn: 0, crank: 0, hops: 0 });
    const g = this.group = new THREE.Group(); g.position.x = def.x; scene.add(g); const [sheet, name, wide, paint, edge, wood] = WHO[def.who] || WHO.mole;
    const M = (c, m) => craftMat(c, m), W = M(wood, 'balsa'), P = M(paint), E = M(edge), steel = M('#9aa6b2'), dark = M('#59636e'), red = M('#e2503f'), white = M('#fff6e2');
    const block = (o, w, h, d, x, y, z, m, r = 0) => { const q = craftBox(w, h, d, m); q.position.set(x, y, z); q.rotation.z = r; o.add(q); q.castShadow = q.receiveShadow = true; return q; };
    const stick = (o, x0, y0, x1, y1, t, d, z, m) => block(o, hypot(x1 - x0, y1 - y0) + t * 0.5, t, d, (x0 + x1) / 2, (y0 + y1) / 2, z, m, atan2(y1 - y0, x1 - x0));
    const cyl = (o, r0, r1, h, x, y, z, m, seg = 24) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); q.position.set(x, y, z); o.add(q); q.castShadow = true; return q; };

    // THE TOWER, and the shelf the marble sits on
    const [tx, ty] = TOP; for (const s of [-1, 1]) stick(g, tx + s * 0.85, G, tx + s * 0.62, ty - R - 0.1, 0.26, 0.3, Z - 0.35, W); for (const y of [0.32, 0.72]) stick(g, tx - 0.8 + y * 0.2, G + (ty - G) * (y - 0.24), tx + 0.8 - y * 0.2, G + (ty - G) * y, 0.18, 0.16, Z - 0.3, E);
    block(g, 2.1, 0.22, 1.5, tx, ty - R - 0.12, Z, P); block(g, 0.2, 1.0, 1.4, tx - 0.98, ty - 0.3, Z, P); this.gate = new THREE.Group(); this.gate.position.set(tx + 0.95, ty - R, Z); g.add(this.gate); block(this.gate, 0.16, 1.05, 1.3, 0, 0.5, 0, red);
    for (const [dx, c] of [[-0.55, 0], [0.05, 2]]) { const f = quiet(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 3), M(BARS[c]))); f.position.set(tx - 1.05, ty + 0.95 - (dx + 0.55) * 0.9, Z); f.rotation.z = PI / 2; g.add(f); }
    stick(g, tx - 0.98, ty, tx - 0.98, ty + 1.3, 0.1, 0.1, Z, dark);

    // THE STAIRS, that play
    this.bars = BARS.map((c, k) => { const [x, y] = stair(k), o = new THREE.Group(); o.position.set(x, y, Z); g.add(o); block(o, 0.9, 0.17, 1.6, 0, 0, 0, M(c)); for (const s of [-1, 1]) cyl(o, 0.07, 0.07, 0.06, 0, 0.1, s * 0.62, steel, 12); stick(g, x, G, x, y - 0.12, 0.13, 0.13, Z - 0.3, W); return { o, y, d: 0, v: 0 }; });
    { const [a, b] = [stair(0), stair(5)]; stick(g, a[0] - 0.35, a[1] - 1.35, b[0] + 0.2, b[1] - 0.95, 0.16, 0.14, Z - 0.42, E); }

    // THE SEESAW: a spoon at one end for the marble, a place to land at the other
    const L = RUN.pad - RUN.spoon, tri = new THREE.Shape(); tri.moveTo(-0.72, 0); tri.lineTo(0.72, 0); tri.lineTo(0.13, 0.86); tri.lineTo(-0.13, 0.86); tri.closePath(); const foot = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.7, bevelEnabled: false }), P); foot.position.set(RUN.pivot, G, Z - 0.35); foot.castShadow = true; g.add(foot);
    const s = this.saw = new THREE.Group(); s.position.set(RUN.pivot, G + 0.86, Z); g.add(s); block(s, L, 0.2, 0.72, 0, 0, 0, W); const c = cyl(s, 0.17, 0.17, 0.9, 0, 0, 0, steel); c.rotation.x = PI / 2;
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.78, 22, 10, 0, PI * 2, PI * 0.58, PI * 0.42), E); cup.material.side = THREE.DoubleSide; cup.position.set(-L / 2 + 0.02, 0.76, 0); s.add(cup); cup.castShadow = true;
    block(s, 1.9, 0.22, 1.9, L / 2, 0.06, 0.45, red); block(s, 1.5, 0.06, 1.5, L / 2, 0.19, 0.45, white);

    // THE HIGH ROAD, with a loop in it, and the horn
    const way = []; for (let k = 0; k <= 60; k++) { const [x, y] = this.high(k / 60); way.push(new THREE.Vector3(x, y - R - 0.05, 0)); } const [lx, ly, lr] = LOOP;
    for (const dz of [-0.36, 0.36]) for (const [from, to] of [[0, 22], [38, 60]]) { const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(way.slice(from, to + 1)), 40, 0.08, 7), dz < 0 ? steel : E); q.position.z = Z + dz; q.castShadow = true; g.add(q); }
    for (const dz of [-0.36, 0.36]) { const q = new THREE.Mesh(new THREE.TorusGeometry(lr + R + 0.05, 0.08, 8, 46), dz < 0 ? steel : red); q.position.set(lx, ly + lr, Z + dz); q.castShadow = true; g.add(q); }
    for (const [x, y] of [[13.2, 5.9], [lx, 4.95], [18.2, 4.7]]) { stick(g, x, G, x, G + y - 0.1, 0.17, 0.17, Z - 0.5, W); block(g, 0.9, 0.16, 1.0, x, G + y - 0.1, Z, P); }
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.36, 1.1, 24, 1, true), E); horn.material.side = THREE.DoubleSide; horn.position.set(19.5, G + 4.1, Z); horn.castShadow = true; g.add(horn); cyl(g, 0.36, 0.36, 2.0, 19.5, G + 2.6, Z, steel); const el = cyl(g, 0.36, 0.36, 1.0, 19.9, G + 1.6, Z, steel); el.rotation.z = PI / 2; const knee = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 12), steel); knee.position.set(19.5, G + 1.6, Z); g.add(knee);

    // THE MUSIC BOX. The front is panels, the lid is on a hinge, and somebody is folded up inside
    const b = this.box = new THREE.Group(); b.position.set(RUN.box, G, Z - 0.35); g.add(b); block(b, BOXW, BOXH, 1.9, 0, BOXH / 2, 0, P); for (const sx of [-1, 1]) block(b, 0.3, BOXH + 0.04, 2.0, sx * (BOXW / 2 - 0.12), BOXH / 2, 0, E); for (const y of [0.16, BOXH - 0.2]) block(b, BOXW + 0.06, 0.34, 2.04, 0, y, 0, E);
    const star = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = k % 2 ? 0.42 : 0.98; star[k ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } star.closePath(); this.star = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.08, bevelEnabled: false }), white); this.star.position.set(-0.2, BOXH / 2, 0.97); b.add(this.star);
    this.lidG = new THREE.Group(); this.lidG.position.set(BOXW / 2, BOXH, 0); b.add(this.lidG); block(this.lidG, BOXW + 0.2, 0.26, 2.1, -BOXW / 2, 0.14, 0, E); cyl(this.lidG, 0.2, 0.26, 0.24, -BOXW / 2, 0.36, 0, red);
    const h = this.handle = new THREE.Group(); h.position.set(BOXW / 2 - 0.95, 1.55, 1.05); b.add(h); const hub = cyl(h, 0.24, 0.24, 0.2, 0, 0, 0, steel); hub.rotation.x = PI / 2; block(h, 0.16, 0.95, 0.12, 0, 0.42, 0.08, steel); const knob = cyl(h, 0.15, 0.15, 0.44, 0, 0.86, 0.28, red); knob.rotation.x = PI / 2;
    this.friend = new THREE.Group(); b.add(this.friend); this.friend.visible = false; this.him = piece(sheet, name, wide, 0.5, 1); this.him.position.z = 0.15; this.friend.add(this.him); const ring = new THREE.TorusGeometry(0.72, 0.1, 8, 26), sm = M('#c9d2da'); this.coil = Array.from({ length: 9 }, () => { const o = new THREE.Mesh(ring, sm); o.rotation.x = PI / 2; b.add(o); o.visible = false; return o; });

    // the two buttons on the path
    this.buttons = [RUN.go, RUN.wind].map((x) => { const o = new THREE.Group(); o.position.set(x, G, -0.85); g.add(o); cyl(o, 0.98, 1.08, 0.24, 0, 0.12, 0, white, 32); const p = cyl(o, 0.78, 0.78, 0.5, 0, 0.42, 0, red, 32); return { x, p, y: 0, v: 0 }; });
    // …and a cord from the first one up to the gate
    const cord = M('#e6d3a8', 'felt'); quiet(stick(g, 0.35, G + 0.1, 1.05, G + 0.1, 0.07, 0.07, -0.7, cord)); quiet(stick(g, 1.05, G + 0.1, tx + 0.95, ty - R - 0.2, 0.07, 0.07, Z + 0.55, cord));

    // THE MARBLE: a white ball in a red jacket
    const m = this.ball = new THREE.Group(); g.add(m); const core = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), M('#fff3dc')); core.castShadow = true; m.add(core); for (const [rx, ry, col] of [[0, 0, red], [PI / 2, 0, M('#3f8fc9')], [0, PI / 2, M('#f6c445')]]) { const q = new THREE.Mesh(new THREE.TorusGeometry(R - 0.035, 0.1, 10, 40), col); q.rotation.set(rx, ry, 0); m.add(q); }
    this.arrow = arrowCard(0.95, '#ffffff', '#e2503f'); this.arrow.rotation.z = PI; g.add(this.arrow); this.paper = new Fluff(scene, bit(new THREE.PlaneGeometry(0.24, 0.16), BARS), 60);
    this.place();
  }

  // where it goes: from the spoon up in the air, down on to the rails, round, and into the horn
  high(u) {
    const [lx, ly, r] = LOOP; if (u < 0.37) { const k = u / 0.37; return [13 + (lx - 13) * k, ly + 1.05 * (1 - k) ** 2]; }
    if (u < 0.63) { const a = (u - 0.37) / 0.26 * PI * 2; return [lx + sin(a) * r, ly + r - cos(a) * r]; }
    const k = (u - 0.63) / 0.37; return [lx + (19.5 - lx) * k, ly - 0.95 * k + 0.42 * sin(k * PI)];
  }
  /** what the tennis ball goes for */
  get aim() { const q = this.next(); return q === null ? null : { x: this.x + q, y: G + (q === RUN.pad ? 1.6 : 0.8), quiet: true }; }
  /** what he should jump on now */
  next() { return this.state === 'top' ? RUN.go : this.state === 'spoon' ? RUN.pad : this.state === 'in' && this.line > LINE && this.wound < 3 ? RUN.wind : null; }
  high_(q) { return q === RUN.pad ? G + 1.02 + sin(this.a) * 2.3 : G + 0.68; }

  press(q, w, p) {
    const n = this.next(), b = this.buttons.find((o) => o.x === q); if (b) b.v = -7;
    const live = q === n || (q === RUN.wind && this.pop); if (p && live) { p.vy = q === RUN.pad ? 11 : 9.5; p.grounded = false; p.cutJump = false; p.justBounced = true; p.falls = 0; p.kid?.actor?.flung?.(); }
    if (q !== n) { w.audio[live ? 'boing' : 'land'](); if (q === RUN.wind && this.pop) { this.upV -= 9; this.hops++; w.audio._blip(420, 0.18, 'triangle', 0.16, 1.8); } if (q === RUN.pad) this.av -= 5; return; }
    this.k = 0;
    if (q === RUN.go) { this.state = 'stairs'; this.rung = -1; w.audio.clank(); }
    else if (q === RUN.pad) { this.state = 'fly'; this.av = -11; w.audio.boing(); w.audio.toss(); w.shake?.(0.4); }
    else { this.line = 0; this.sung = 0; this.wound++; w.audio.clank(); }
  }

  update(dt, w) {
    this.paper.update(dt); if (abs(w.x - this.x - 12) > 44) return; this.t += dt; const h = min(dt, 0.03), still = w.reduced, foot = w.mode === 'foot', B = this.ball, n = this.next();
    const spots = [RUN.go, RUN.pad, RUN.wind];
    if (foot) for (const p of them(w)) {
      const was = p.runY ?? 99; p.runY = p.y; if (p.cart || p.vy > 0) continue; const x = p.x - this.x;
      if (n !== null && !p.grounded && abs(x - n) < 1.7 && p.y > this.high_(n) && p.y < this.high_(n) + 2.8) { p.x += (this.x + n - p.x) * min(1, dt * 7); p.vx *= Math.exp(-dt * 5); }      // coming down near it is coming down on it
      for (const q of spots) { const y = this.high_(q); if (abs(x - q) < (q === RUN.pad ? 1.05 : 0.98) && was >= y - 0.05 && was < y + 1.4 && p.y <= y + 0.04 && was > p.y + 0.001) { if (q === n || (q === RUN.wind && this.pop)) p.y = y; this.press(q, w, p); break; } }
    }
    for (const b of w.movers || []) if (!b.kid && !b.heavy && b.y !== undefined && (this.cool = (this.cool || 0) - dt) < 0) for (const q of spots) if (q === n && abs(b.x - this.x - q) < 0.9 && b.y > G && b.y < this.high_(q) + 0.7) { this.press(q, w); this.cool = 0.9; b.knock?.(); break; }

    // the marble
    const roll = (d) => { B.rotation.z -= d / R; };
    let [bx, by] = this.at || TOP, ox = bx, oy = by;
    if (this.state === 'top') [bx, by] = [TOP[0] + (still ? 0 : sin(this.t * 1.7) * 0.07), TOP[1]];
    else if (this.state === 'stairs') {
      this.k += dt; const go = 0.42; if (this.k < go) { const u = this.k / go; bx = TOP[0] + 0.85 * u * u; by = TOP[1] - 0.3 * max(0, u - 0.8); }
      else { const u = (this.k - go) / STEP, i = floor(u), f = u - i, P = (k) => (k < 0 ? [TOP[0] + 0.85, TOP[1] - 0.06] : k > 5 ? SPOON : [stair(k)[0], stair(k)[1] + 0.09 + R]);
        if (i > this.rung) { this.rung = i; if (i >= 1 && i <= 6) { const q = this.bars[i - 1]; q.v = -4; w.audio._blip(NOTE[i - 1], 0.34, 'triangle', 0.22, 0.995); w.audio._blip(NOTE[i - 1] * 2, 0.16, 'sine', 0.07); this.paper.puff(this.x + stair(i - 1)[0], stair(i - 1)[1] + 0.3, 2, 0.6); } }
        if (i > 6) { this.state = 'spoon'; [bx, by] = SPOON; this.av += 3.2; w.audio.thunk(); } else { const a = P(i - 1), b = P(i); bx = a[0] + (b[0] - a[0]) * f; by = a[1] + (b[1] - a[1]) * f + 4 * (i === 6 ? 0.9 : 0.5) * f * (1 - f); } }
    } else if (this.state === 'spoon') { bx = RUN.spoon; by = G + 0.86 - sin(this.a) * 2.3 + 0.74; }
    else if (this.state === 'fly') { this.k += dt / 0.95; const u = min(1, this.k), [ex, ey] = this.high(0); bx = SPOON[0] + (ex - SPOON[0]) * u; by = SPOON[1] + 0.4 + (ey - SPOON[1] - 0.4) * u + 4 * 3.1 * u * (1 - u); if (u >= 1) { this.state = 'loop'; this.k = 0; w.audio.clank(); } }
    else if (this.state === 'loop') { this.k += dt / 2.1; const u = min(1, this.k); [bx, by] = this.high(u); if ((this.tick = (this.tick || 0) - dt) < 0) { this.tick = 0.09; w.audio._blip(180 + u * 260, 0.05, 'triangle', 0.05, 1.1); } if (u >= 1) { this.state = 'drop'; this.k = 0; } }
    else if (this.state === 'drop') { this.k += dt / 0.7; [bx, by] = [19.5, this.high(1)[1] - 4 * this.k * this.k]; if (this.k >= 1) { this.state = 'in'; this.shake = 1; w.audio.thunk(); w.audio.gong(); } }
    this.at = [bx, by]; B.visible = this.state !== 'in' && !(this.state === 'drop' && this.k > 0.62); B.position.set(bx, by, Z); roll(bx - ox + (this.state === 'loop' ? 0.02 : 0)); void oy;

    // the box plays a line for every jump, and after the third…
    if (this.line < LINE) {
      const was = this.line, T = TUNE[this.wound - 1]; this.line += dt; this.crank += dt * 7; this.shake = max(this.shake, 0.22 + this.wound * 0.2);
      for (const [k, at] of T) if (at >= was && at < this.line) w.audio._blip(523 * 2 ** (k / 12), 0.16, 'triangle', 0.2, 1);
      if (this.line >= LINE && this.wound === 3) this.open(w);
    }
    this.shake *= Math.exp(-dt * 1.6); this.handle.rotation.z = -this.crank;
    if (this.pop) {
      this.pop += dt; const near = foot && abs(w.x - this.x - RUN.box) < 8; if (near && w.player.justJumped && this.up > 0.6) this.upV += 3.4;
      this.upV += ((1 - this.up) * 70 - this.upV * 4.6) * h; this.up = clamp(this.up + this.upV * h, 0.05, 1.7);
    }
    this.lidV += ((this.pop ? 2.05 : 0) - this.lid) * 60 * h - this.lidV * 6 * h; this.lid += this.lidV * h;
    // the seesaw is heavy at whichever end somebody is
    const want = this.state === 'spoon' ? 0.2 : this.state === 'fly' && this.k < 0.5 ? -0.24 : 0.2; this.av += ((want - this.a) * 90 - this.av * 7) * h; this.a = clamp(this.a + this.av * h, -0.3, 0.27);
    this.gate.rotation.z += ((this.state === 'top' ? 0 : -1.75) - this.gate.rotation.z) * min(1, dt * 14);
    for (const b of this.bars) { b.v += (-b.d * 420 - b.v * 12) * h; b.d += b.v * h; b.o.position.y = b.y + clamp(b.d, -0.2, 0.2); }
    for (const b of this.buttons) { b.v += (-b.y * 260 - b.v * 15) * h; b.y = clamp(b.y + b.v * h, -0.3, 0.08); b.p.position.y = 0.42 + b.y; }
    const q = this.next(); this.arrow.visible = foot && q !== null && abs(w.x - this.x - q) < 11; if (q !== null) this.arrow.position.set(q, this.high_(q) + 1.75 + (still ? 0 : sin(this.t * 3.4) * 0.16), 0.2);
    this.place(still);
  }

  open(w) {
    this.pop = 0.001; this.upV = 13; this.lidV = 16; this.friend.visible = true; w.audio.stomp(); w.audio.friend(); w.shake?.(1.2); w.gift?.(10);
    for (const dx of [-1.4, 0, 1.4]) this.paper.puff(this.x + RUN.box + dx, G + BOXH + 1.5, 16, 1.6); w.paper?.(this.x + RUN.box, G + BOXH + 3, 90, 1.2);
  }

  place(still) {
    this.saw.rotation.z = this.a; this.lidG.rotation.z = -this.lid; const j = still ? 0 : this.shake, b = this.box; b.rotation.z = sin(this.t * 31) * 0.035 * j; b.scale.y = 1 + sin(this.t * 24) * 0.03 * j; this.star.rotation.z = this.crank * 0.4;
    if (!this.pop) return; const y = BOXH - 0.5 + this.up * 1.9, sway = still ? 0 : sin(this.t * 1.9) * 0.05 + clamp(this.upV * 0.008, -0.08, 0.08), f = this.friend, s = clamp(1 + this.upV * 0.02, 0.8, 1.2), grow = min(1, this.pop / 0.16);
    f.position.set(-sin(sway) * 2, y, 0); f.rotation.z = sway; f.scale.set(grow * (2 - s), grow * s, 1);
    this.coil.forEach((o, k) => { const u = k / 8; o.visible = true; o.position.set(-sin(sway) * 2 * u, BOXH - 1 + (y - BOXH + 1.05) * u, 0); });
  }

  debug() { return { type: 'Marble', x: this.x, state: this.state, wound: this.wound, up: +this.up.toFixed(2), pop: +this.pop.toFixed(2), hops: this.hops }; }
}

export const MARBLES = { Marble };
