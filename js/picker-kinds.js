// EERI: THE CHERRY PICKER, ANOTHER KIND EVERY TIME. The first one he meets (1-2) is the plain lift truck
// (js/picker.js). All of these drive the way it does and reach what it reaches: ▲ ▼ up and down, ◀ ▶ along.
// What carries him, and what happens on the way up, is different in each:
//   fruit    real cherries. They hang in the trees, he picks them as he goes by, and somebody up there is hungry
//   balloon  no arm at all: a hot-air balloon on a rope. ▲ lights the flame, and it floats, it does not stop dead
//   squeeze  no arm here either: an accordion. It goes up in puffs, and plays every step of the way
// `now` is what the lift is doing this frame: { lift: 1 | 0 | -1, on: is he in it, vy }.
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M } from './domino-events.js?v=144';
import { Puppet } from './farm-cast.js?v=144';
import { PICK } from './parts.js?v=144';

const { sin, cos, PI, max, min, abs, floor, hypot, atan2, exp } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const NOTE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const rod = (o, a, b, r, m, z = 0) => { const q = put(o, new THREE.Mesh(new THREE.CapsuleGeometry(r, hypot(b[0] - a[0], b[1] - a[1]), 6, 12), m), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); q.rotation.z = atan2(b[1] - a[1], b[0] - a[0]) - PI / 2; return q; };
/** a rope or a rod that is laid between two places again every frame */
const lay = (q, ax, ay, bx, by) => { q.position.x = (ax + bx) / 2; q.position.y = (ay + by) / 2; q.scale.y = max(0.01, hypot(bx - ax, by - ay)); q.rotation.z = atan2(by - ay, bx - ax) - PI / 2; };

/** a basket of cane, his feet at 0 */
function wicker(o, trim) {
  const a = M('#c98f4a', 'balsa'), b = M('#e0b06a', 'balsa'), dark = M('#9a6a34', 'balsa'), W = 0.68, Z = 0.5; block(o, W * 2, 0.16, Z * 2, 0, -0.1, 0, dark);
  for (let k = 0; k < 5; k++) for (const z of [-Z, Z]) for (let j = 0; j < 5; j++) block(o, 0.27, 0.14, 0.1, -W + 0.14 + j * 0.27, 0.05 + k * 0.14, z + ((j + k) % 2 ? 0.03 : 0), (j + k) % 2 ? a : b);
  for (const x of [-W, W]) block(o, 0.1, 0.7, Z * 2, x, 0.33, 0, a); const t = M(trim, 'felt');
  for (const z of [-Z, Z]) rod(o, [-W, 0.74], [W, 0.74], 0.085, t, z); for (const x of [-W, W]) { const q = put(o, new THREE.Mesh(new THREE.CapsuleGeometry(0.085, Z * 2, 6, 12), t), x, 0.74, 0); q.rotation.x = PI / 2; }
}

export const KIT = {
  // ---- real cherries -----------------------------------------------------------------------
  fruit(P, w, level) {
    const n = P.n, d = level.def.lift, scene = P.group.parent, red = M('#e02f3f'), deep = M('#b81f34'), stalk = M('#5f8f3a', 'felt'), leaf = M('#77b64a', 'felt'), yel = M('#ffc233');
    for (const o of n.basket.children) o.visible = false; const b = group(n.basket); wicker(b, '#e8483f'); block(b, 0.2, 2.0, 0.2, -0.78, 1.0, 0, yel); const pin = cyl(b, 0.2, 0.2, 0.3, -0.75, 2.05, 0, yel); pin.rotation.x = PI / 2;
    const cherry = (o, x, y, z, r, m) => { const q = ball(o, r, x, y, z, m); const s = put(q, new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 8, 6), M('#ff9aa0')), -r * 0.4, r * 0.4, r * 0.75); s.castShadow = false; return q; };
    // in the trees: two and a leaf, between where the bolts are
    const AT = [[-6.8, 3.6], [-3.6, 3.2], [-7, 5.2], [-4.6, 5.7], [-3.4, 4.7], [-5, 6.1], [-4.7, 7.3], [-3.3, 6.5], [-0.9, 6.3], [-0.7, 7.8], [-3.5, 8.3], [-1.1, 8.6]];
    const list = AT.map(([x, y], k) => { const g = group(scene, d.c0 + x, P.y + y + 1, 0.35); rod(g, [0, 0.5], [-0.16, 0.06], 0.022, stalk); rod(g, [0, 0.5], [0.17, -0.02], 0.022, stalk); cherry(g, -0.17, -0.06, 0, 0.17, red); cherry(g, 0.18, -0.14, 0.05, 0.17, deep); const l = block(g, 0.3, 0.05, 0.16, 0.16, 0.54, 0, leaf, 0.4); l.scale.y = 1.4; return { g, x: g.position.x, y: g.position.y, t: -1, k }; });
    // …and in the basket, heaped up as he goes; and the shower of them at the end
    const heap = list.map((_, k) => { const q = cherry(b, -0.46 + (k % 4) * 0.31, 0.72 + floor(k / 4) * 0.16, 0.3 - floor(k / 4) * 0.07, 0.17, k % 3 ? red : deep); q.visible = false; return q; });
    const rain = Array.from({ length: 24 }, (_, k) => { const m = cherry(scene, 0, 0, 0.6, 0.16, k % 3 ? red : deep); m.visible = false; return { m, t: -1 }; });
    const bear = new Puppet('bear'); bear.g.position.set(d.c0 + 4.6, d.top, -0.9); bear.g.scale.x = -1; scene.add(bear.g);
    const S = { got: 0, fed: 0, t: 0, home: 0, was: false, munch: 0 };
    const tip = () => {
      const c = min(rain.length, S.got * 2); rain.forEach((r, k) => { if (k >= c) return; const T = 0.7 + k * 0.03, x = P.basketX + rnd(-0.4, 0.4), y = P.floor + 0.9, to = bear.g.position.x - 1.2 + rnd(-0.7, 0.9); Object.assign(r, { t: -k * 0.05, x, y, vx: (to - x) / T, vy: (d.top + 0.16 - y) / T + 11 * T, hit: 0 }); });
      heap.forEach((q) => { q.visible = false; }); S.fed += S.got; S.got = 0; S.munch = 3.2; w.audio.toss();
    };
    return {
      step(dt, now) {
        S.t += dt; const bx = P.basketX, fy = P.floor + 1.1;
        for (const q of list) {
          if (q.t < 0) { q.g.rotation.z = w.reduced ? 0 : sin(S.t * 1.8 + q.k) * 0.09; if (now.on && abs(q.x - bx) < 1.35 && abs(q.y - fy) < 1.15) { q.t = 0; w.audio._blip(NOTE[2 + S.got % 12], 0.14, 'triangle', 0.18, 1.2); w.audio._blip(NOTE[2 + S.got % 12] * 2, 0.09, 'sine', 0.07, 1); } continue; }
          if (q.t > 1) continue; const k = q.t = min(1, q.t + dt / 0.32); q.g.position.set(q.x + (bx - q.x) * k, q.y + (P.floor + 0.8 - q.y) * k + sin(k * PI) * 0.7, 0.35); q.g.scale.setScalar(1 - k * 0.3);
          if (k >= 1) { q.t = 2; q.g.visible = false; heap[S.got].visible = true; S.got++; }
        }
        if (S.was && !now.on && S.got && P.floor > d.top - 0.6) tip(); S.was = now.on;
        for (const r of rain) { if (r.t === -1) continue; r.t += dt; if (r.t < 0) continue; const y = r.y + r.vy * r.t - 11 * r.t * r.t, down = y < d.top + 0.16 && r.vy - 22 * r.t < 0; r.m.visible = true; r.m.position.set(r.x + r.vx * min(r.t, r.hit || 9), down ? d.top + 0.16 : y, 0.6); if (down && !r.hit) { r.hit = r.t; if (Math.random() < 0.4) w.audio.land(); } if (r.hit && r.t > r.hit + 1 + r.vx * 0.12) { r.t = -1; r.m.visible = false; } }
        if (S.munch > 0) { const b4 = floor(S.munch * 3); S.munch -= dt; if (S.munch < 2.4 && floor(S.munch * 3) !== b4) { bear.squash(1.6); bear.talk = 0.3; bear.face(floor(S.munch * 3) % 2 ? 2 : 0); w.audio.squeak(0.5); } if (S.munch <= 0) { bear.face(0); w.paper(bear.g.position.x, d.top + 1.8, 24, 0.8); w.audio.friend(); } }
        bear.update(dt, { still: w.reduced, nod: S.munch > 0 && S.munch < 2.4 ? 0.35 : 0 });
        // the truck is home and empty: they grow again, for whoever wants another go
        S.home = !now.on && P.up < PICK.low + 0.1 ? S.home + dt : 0; if (S.home > 5 && list.some((q) => q.t > 1)) { list.forEach((q) => { q.t = -1; q.g.visible = true; q.g.position.set(q.x, q.y, 0.35); q.g.scale.setScalar(1); }); S.got = 0; heap.forEach((q) => { q.visible = false; }); }
      },
      debug: () => ({ got: S.got, fed: S.fed, all: list.length, left: list.filter((q) => q.t < 0).length }),
    };
  },

  // ---- a balloon on a rope -----------------------------------------------------------------
  balloon(P, w) {
    const n = P.n; for (const o of n.basket.children) o.visible = false; n.boom.visible = false;
    const b = group(n.basket), rope = M('#e8d3a4', 'felt'), steel = M('#c9d2da'), gold = M('#ffc233'); wicker(b, '#2f9fc0');
    // eight pieces of felt, sewn together, a patch where it was torn
    const bag = group(b, 0, 3.2), sewn = [], R = 1.75, pts = [[0.42, 0], [0.62, 0.35], [1.12, 0.95], [1.58, 1.6], [R, 2.3], [1.62, 2.95], [1.2, 3.45], [0.62, 3.78], [0.01, 3.88]], line = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26), C = ['#ef5b45', '#fff3d6', '#ffb52e', '#2fa9c4', '#fff3d6', '#7fbf4d'], N = 12;
    for (let k = 0; k < N; k++) { const m = M(C[k % C.length], 'felt').clone(); m.side = THREE.DoubleSide; m.emissive?.set('#ff9a3c'); m.emissiveIntensity = 0; sewn.push(m); put(bag, new THREE.Mesh(new THREE.LatheGeometry(line, 5, k * 2 * PI / N, 2 * PI / N), m), 0, 0); const a = k * 2 * PI / N, seam = new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(sin(a) * p.x * 1.004, p.y, cos(a) * p.x * 1.004))); put(bag, new THREE.Mesh(new THREE.TubeGeometry(seam, 26, 0.022, 6), rope), 0, 0); }
    const hem = ring(bag, 0.43, 0.06, 0, 0, 0, gold); hem.rotation.x = PI / 2; ball(bag, 0.13, 0, 3.92, 0, gold);
    for (let k = 0; k < 9; k++) { const a = -1.2 + k * 0.3, r = 1.7, q = put(bag, new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), M(C[(k * 2 + 3) % 6 === 1 ? 0 : (k * 2 + 3) % 6], 'felt')), sin(a) * r, 1.62, cos(a) * r); q.rotation.set(PI, 0, 0); }
    const lines = [[-0.62, 0.48], [0.62, 0.48], [-0.62, -0.48], [0.62, -0.48]].map(([x, z]) => { const q = put(b, new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), rope), 0, 0, z * 0.85); q.userData.x = x; return q; });
    const burner = group(b, 0, 2.12); cyl(burner, 0.17, 0.12, 0.2, 0, 0, 0, steel); block(burner, 1.0, 0.05, 0.05, 0, -0.06, 0, steel); const hot = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.92 }), fire = group(burner, 0, 0.1); for (const [r, h, c] of [[0.24, 1.05, '#ff7a14'], [0.14, 0.7, '#ffe36b']]) { const q = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14).translate(0, h / 2, 0), hot(c)); q.position.z = c === '#ffe36b' ? 0.12 : 0; fire.add(q); }
    // what holds it: a drum on the truck's nose
    const drum = group(n.body, 1.95, 0.98); block(n.body, 0.7, 0.16, 0.9, 1.9, 0.62, 0, M('#ffc233')); for (const z of [-0.34, 0.34]) { const q = cyl(drum, 0.3, 0.3, 0.07, 0, 0, z, M('#e8483f')); q.rotation.x = PI / 2; } const core = cyl(drum, 0.2, 0.2, 0.62, 0, 0, 0, rope); core.rotation.x = PI / 2; block(drum, 0.06, 0.5, 0.08, 0, 0, 0.4, steel);
    const line2 = put(P.group, new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 8), rope), 0, 0, 0.05);
    // bags of sand: off they go, when it first leaves the ground
    const sand = [-0.5, 0, 0.5].map((x) => { const o = group(b, x, 0.42, 0.68); const q = ball(o, 0.17, 0, -0.08, 0, M('#d9b071', 'felt')); q.scale.set(0.9, 1.15, 0.8); cyl(o, 0.05, 0.07, 0.1, 0, 0.14, 0, M('#e8483f', 'felt')); return { o, x, vy: 0, y: 0, off: false }; });
    const S = { fill: 0.35, burn: 0, t: 0, hiss: 0, sway: 0, sv: 0, home: 0, fired: 0 };
    return {
      ease: 2.1, speed: 3.3,
      step(dt, now) {
        S.t += dt; const h = min(dt, 0.03), up = now.on && now.lift > 0; S.fill += ((now.on || P.up > 1.2 ? 1 : 0.35) - S.fill) * min(1, dt * (now.on ? 2.6 : 0.8)); S.burn += ((up ? 1 : now.on ? 0.12 : 0) - S.burn) * min(1, dt * 12); if (up) S.fired += dt;
        if (up && (S.hiss -= dt) < 0) { S.hiss = 0.24; w.audio._noise(0.34, 0.09, 420, 0.7); }
        // it hangs back when the truck goes, and swings on when it stops
        S.sv += ((-P.vx * 0.05 - S.sway) * 9 - S.sv * 1.5) * h; S.sway += S.sv * h; const a = w.reduced ? 0 : S.sway + sin(S.t * 1.1) * 0.015; n.basket.rotation.z = -a * 0.7;
        const f = S.fill, limp = 1 - f; bag.scale.set(0.62 + f * 0.38, 0.25 + f * 0.75 + (w.reduced ? 0 : S.burn * sin(S.t * 19) * 0.008), 0.62 + f * 0.38); bag.rotation.z = a * 1.4 - limp * 0.3 + (w.reduced ? 0 : limp * sin(S.t * 1.6) * 0.05); bag.position.y = 3.2 - limp * 0.6; for (const m of sewn) m.emissiveIntensity = S.burn * 0.16;
        for (const q of lines) lay(q, q.userData.x, 0.74, q.userData.x * 0.62, bag.position.y);
        fire.visible = S.burn > 0.04; fire.scale.set(0.6 + S.burn * 0.5, S.burn * (w.reduced ? 1 : 0.85 + Math.random() * 0.35) + 0.05, 1);
        lay(line2, 1.95, 1.1, PICK.ahead - 0.3, P.up - 0.12); drum.rotation.z = -P.up * 2.4;
        if (now.on && P.up > 1.1) for (const [k, s] of sand.entries()) if (!s.off && P.up > 1.1 + k * 0.45) { s.off = true; s.vy = 1.5; s.y = 0; s.up = P.up; w.audio.toss(); }
        for (const s of sand) if (s.off && s.o.visible) { s.vy -= 22 * h; s.y += s.vy * h; s.o.position.y = 0.42 + s.y - (P.up - s.up); if (s.up + 0.42 + s.y < 0.1) { s.o.visible = false; w.audio.land(); w.dust('dust', P.basketX + s.x, P.y + 0.1, 0.7); } }
        S.home = !now.on && P.up < PICK.low + 0.1 ? S.home + dt : 0; if (S.home > 4) for (const s of sand) { s.off = false; s.o.visible = true; s.o.position.y = 0.42; }
      },
      debug: () => ({ fill: S.fill, burn: S.burn, fired: S.fired, bags: sand.filter((s) => !s.off).length }),
    };
  },

  // ---- an accordion ------------------------------------------------------------------------
  squeeze(P, w, level) {
    const n = P.n, d = level.def.lift; for (const o of n.basket.children) o.visible = false; n.boom.visible = false;
    const red = M('#d9343f'), wine = M('#a3223a'), gold = M('#ffc233'), white = M('#fffaf0'), black = M('#33303f'), cream = M('#fff0cf', 'felt'), b = group(n.basket);
    // the top of it is what he stands on: a keyboard in front, a rail of brass round him
    block(b, 1.6, 0.42, 1.2, 0, -0.21, 0, red); block(b, 1.66, 0.08, 1.26, 0, -0.02, 0, gold); block(b, 1.66, 0.08, 1.26, 0, -0.42, 0, gold); const keys = Array.from({ length: 7 }, (_, k) => block(b, 0.19, 0.3, 0.08, -0.62 + k * 0.207, -0.22, 0.64, white)); for (const k of [0, 1, 3, 4, 5]) block(b, 0.1, 0.17, 0.1, -0.516 + k * 0.207, -0.16, 0.67, black);
    for (const z of [-0.5, 0.5]) { for (const x of [-0.68, 0.68]) rod(b, [x, 0], [x, 0.74], 0.05, gold, z); rod(b, [-0.68, 0.76], [0.68, 0.76], 0.06, gold, z); } for (const x of [-0.68, 0.68]) { const q = put(b, new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 1, 6, 12), gold), x, 0.76, 0); q.rotation.x = PI / 2; ball(b, 0.1, x, 0.8, 0.5, red); }
    // the bottom rolls along in front of the truck, with the buttons
    const base = group(P.group), tow = put(P.group, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), gold), 0, 0, 0); block(base, 1.5, 0.2, 1.2, 0, 0.2, 0, red); block(base, 1.56, 0.06, 1.26, 0, 0.3, 0, gold); for (let k = 0; k < 6; k++) { const q = cyl(base, 0.055, 0.055, 0.06, -0.55 + k * 0.22, 0.2, 0.62, white); q.rotation.x = PI / 2; } const roll = [-0.52, 0.52].map((x) => { const q = group(base, x, 0.12); for (const z of [-0.5, 0.5]) { const o = cyl(q, 0.12, 0.12, 0.12, 0, 0, z, black); o.rotation.x = PI / 2; } return q; });
    // the folds: each is two sheets, out and in again
    const F = 13, wide = 0.98, thin = 0.72, outer = new THREE.CylinderGeometry(thin, wide, 0.5, 4, 1).rotateY(PI / 4).translate(0, 0.25, 0), inner = new THREE.CylinderGeometry(wide, thin, 0.5, 4, 1).rotateY(PI / 4).translate(0, -0.25, 0);
    const edge = new THREE.BoxGeometry(wide * 1.44, 1, wide * 1.44 * 0.8), folds = Array.from({ length: F }, (_, k) => { const g = group(P.group), m = k % 2 ? cream : red, u = put(g, new THREE.Mesh(outer, m), 0, 0), v = put(g, new THREE.Mesh(inner, k % 2 ? cream : wine), 0, 0); u.scale.z = v.scale.z = 0.8; const e = put(g, new THREE.Mesh(edge, gold), 0, 0); return { g, u, v, e }; });
    const S = { t: 0, note: 0, played: 0, hit: 0, bob: 0, bv: 0, high: false }, step = 0.55;
    return {
      ease: 9, speed: 2.9,
      // in puffs: it breathes
      puff: () => (w.reduced ? 1 : 0.55 + 0.9 * (0.5 + 0.5 * sin(S.t * 11))),
      step(dt, now) {
        S.t += dt; const h = min(dt, 0.03), k = floor((P.up - PICK.low + 0.05) / step);
        if (k !== S.note) { const dn = k < S.note, f = NOTE[clamp(k, 0, 13)], q = now.on ? 1 : 0.45; S.note = k; S.played++; S.hit = 1; S.bv += dn ? -1.2 : 1.6; w.audio._blip(f, 0.3, 'sawtooth', 0.055 * q, 1); w.audio._blip(f * 1.006, 0.3, 'square', 0.028 * q, 1); w.audio._blip(f / 2, 0.34, 'triangle', 0.1 * q, 1); keys.forEach((o, j) => { o.userData.k = j === ((k % 7) + 7) % 7 ? 1 : o.userData.k || 0; }); }
        if (P.atTop && !S.high) { S.high = true; [523, 659, 784, 1047].forEach((f) => w.audio._blip(f, 0.9, 'sawtooth', 0.03, 1)); } if (P.up < PICK.high - 1) S.high = false;
        for (const o of keys) { o.userData.k = max(0, (o.userData.k || 0) - dt * 5); o.position.z = 0.64 - o.userData.k * 0.05; o.position.y = -0.22 - o.userData.k * 0.04; }
        S.bv += (-S.bob * 160 - S.bv * 9) * h; S.bob += S.bv * h; const wob = w.reduced ? 0 : S.bob; n.basket.rotation.z = wob * (S.note % 2 ? 1 : -1) * 0.6 - P.vx * 0.014;
        // the foot of it stops at the wall, and the rest leans over the edge
        const at = d && d.c0 > P.x ? min(PICK.ahead, d.c0 - 0.85 - P.x) : PICK.ahead, x0 = max(1.9, at); base.position.x = x0; lay(tow, 1.4, 0.45, x0 - 0.6, 0.2); for (const q of roll) q.rotation.z -= P.vx * dt / 0.12;
        const y0 = 0.33, y1 = max(y0 + 0.05, P.up - 0.44), x1 = PICK.ahead, H = (y1 - y0) / F;
        folds.forEach((f, j) => { const t = (j + 0.5) / F, s = t * t * (3 - 2 * t), y = y0 + (y1 - y0) * t, lean = (x1 - x0) * 6 * t * (1 - t) / max(0.5, y1 - y0); f.g.position.set(x0 + (x1 - x0) * s + wob * sin(t * PI) * 0.5 * (S.note % 2 ? 1 : -1), y, 0); f.g.rotation.z = -Math.atan(lean); f.u.scale.y = f.v.scale.y = H * 1.02; f.e.scale.y = min(0.05, H * 0.35); });
      },
      debug: () => ({ played: S.played, note: S.note }),
    };
  },
};
