// EERI: THE NIGHT SHIFT'S BIG ONES, ANOTHER KIND THE SECOND TIME. They play the way the first one does.
//   BUTTONS bell       a brass bell off a hotel desk: he lands on it, ding, and the lamps come on
//   STALLS  icecream   an ice cream cart instead of the kiosk with the buns
//   ROCKETS presents   presents instead of tubes: a balloon out of each, and it bursts into a heart, a star or a butterfly
//   TOWERS  wheel      a big wheel instead of the clock, and a star to ring at the top
//   FLIERS  bed        his own bed instead of the moon, and sheep to count on the way
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M } from './domino-events.js?v=134';
import { buildLamp } from './light.js?v=134';
import { starShape } from './night-kinds.js?v=134';

const { sin, cos, PI, min, abs } = Math, calm = (o) => { o.traverse((q) => { q.userData.noShadow = true; q.castShadow = false; }); return o; };
const glow = (c, i) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: i }), halo = (g, x, y, r, colour, i, z) => { const o = buildLamp(THREE, { x, y, r, colour, i, z }); g.add(o); return o; };
const cut = (g, s, d, m, x = 0, y = 0, z = 0) => put(g, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m), x, y, z);
const pipe = (g, a, b, r, m, z = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], o = cyl(g, r, r, Math.hypot(dx, dy), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, m, 12); o.rotation.z = -Math.atan2(dx, dy); return o; };

export const BUTTONS = {
  bell(me, g) {
    const wood = M('#8a4f3d', 'balsa'), brass = glow('#f0b83a', 0.32), dk = M('#b9803a'); cyl(g, 1.12, 1.18, 0.2, 0, 0.1, 0, wood, 36); cyl(g, 1.0, 1.06, 0.08, 0, 0.24, 0, dk, 36); const d = group(g, 0, 0.28, 0), dome = put(d, new THREE.Mesh(new THREE.SphereGeometry(0.94, 36, 16, 0, PI * 2, 0, PI / 2), brass)); dome.scale.y = 0.6; const rim = ring(d, 0.94, 0.06, 0, 0.02, 0, dk); rim.rotation.x = PI / 2; const knob = group(d, 0, 0.56, 0); cyl(knob, 0.07, 0.07, 0.2, 0, 0.06, 0, dk); cyl(knob, 0.2, 0.24, 0.1, 0, 0.16, 0, glow('#fff0c0', 0.3)); const shine = calm(ball(d, 0.16, -0.42, 0.36, 0.6, glow('#fff6d8', 0.7))); shine.scale.set(1.5, 0.6, 0.3); shine.rotation.z = 0.6;
    me.red = brass; const S = { v: 0, a: 0 };
    return { ding(a, k) { S.v = 9; for (const [q, v] of [[1, 0.2], [2.76, 0.07], [5.4, 0.03]]) a._blip([1175, 1397, 1568][k % 3] * q, 1.7 / q, 'sine', v, 0.999); }, step(k, dt, still) { const h = min(dt, 0.03); S.v += (-700 * S.a - 5 * S.v) * h; S.a += S.v * h; d.rotation.z = still ? 0 : S.a * 0.35; d.scale.y = 1 - k * 0.45; knob.position.y = 0.56 - k * 0.1; } };
  },
};

export const STALLS = {
  icecream(me, g) {
    const pink = M('#f0668c'), cream = M('#e8d9bc'), mint = M('#3fae98'), wood = M('#e2b173', 'balsa'), dk = M('#7a5140', 'balsa'), scoop = ['#ff8fae', '#fff0c8', '#8fdcc0', '#a8754f', '#c9a2ee'].map((c) => M(c, 'felt'));
    block(g, 3.3, 1.35, 1.0, 0, 1.35, 0, cream); for (let k = 0; k < 6; k++) block(g, 0.29, 1.3, 0.04, -1.38 + k * 0.55, 1.36, 0.52, k % 2 ? mint : pink); block(g, 3.6, 0.16, 1.2, 0, 2.08, 0, wood); for (const x of [-1.05, 1.05]) { const w = ring(g, 0.52, 0.09, x, 0.6, 0.62, dk); w.scale.set(1, 1, 0.7); for (let k = 0; k < 4; k++) block(g, 0.95, 0.06, 0.05, x, 0.6, 0.62, wood, k * PI / 4); calm(ball(g, 0.12, x, 0.6, 0.68, pink)); }
    // tubs under the lid, and a cone as tall as he is
    [0, 1, 2, 3].forEach((k) => { cyl(g, 0.3, 0.26, 0.3, -1.25 + k * 0.66, 2.3, 0.05, M('#e8eef2')); ball(g, 0.29, -1.25 + k * 0.66, 2.46, 0.05, scoop[k]); }); const big = group(g, 1.35, 2.16, 0); const c = cyl(big, 0.42, 0.06, 1.15, 0, 0.6, 0, M('#dd9a4e', 'flutecoarse')); void c; ring(big, 0.42, 0.06, 0, 1.17, 0, wood).rotation.x = PI / 2; const pile = [[0, 1.4, 0.46], [0.03, 1.95, 0.4], [-0.02, 2.42, 0.32]].map(([x, y, r], k) => ball(big, r, x, y, 0, scoop[[0, 2, 1][k]])); ball(big, 0.12, 0, 2.82, 0, M('#e2453a')); void pile;
    // the umbrella, and lamps round the edge of it
    pipe(g, [-0.45, 2.1], [-0.45, 4.9], 0.055, wood, -0.2); const top = group(g, -0.45, 4.35, -0.1); for (let k = 0; k < 10; k++) { const o = put(top, new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.95, 5, 1, true, k * PI / 5, PI / 5), new THREE.MeshLambertMaterial({ color: k % 2 ? '#fff5df' : '#ff8fae', side: THREE.DoubleSide })), 0, 0.42, 0); o.userData.noShadow = true; } ball(top, 0.13, 0, 0.95, 0, M('#ffc22e'));
    const bulb = new THREE.SphereGeometry(0.09, 10, 8); me.bulbs = Array.from({ length: 7 }, (_, k) => { const a = PI * k / 6, x = -0.45 - cos(a) * 1.96, z = sin(a) * 1.96 - 0.1; calm(put(g, new THREE.Mesh(bulb, glow('#ffe7a8', 0.8)), x, 4.24, z)); const o = halo(g, x, 4.22, 0.55, '#ffd884', 0.16, z + 0.05); o.visible = false; return { o, k }; }); me.inside = halo(g, 0, 2.6, 5.2, '#ffc0b8', 0.2, -0.9); me.steam = []; me.spout = [0, 0]; me.tray = [-0.5, 2.6];
    const b = new THREE.Group(), cone = cyl(b, 0.17, 0.02, 0.42, 0, -0.18, 0, M('#dd9a4e', 'flutecoarse')), s = ball(b, 0.2, 0, 0.11, 0, scoop[0]); void cone; return { bun: b, next(k) { s.material = scoop[k % 5]; } };
  },
};

const RIB = ['#fff1d2', '#ffd23f', '#ff7a5c', '#ffffff', '#58d0c0'];
export const ROCKETS = {
  presents: {
    shape: (i) => ['heart', 'star', 'butterfly'][i % 3],
    /** `h` high, `r` half as wide: he lands on the lid of it */
    build(scene, o, k, h, r, a, b, tail) {
      const tube = group(o), m = M(a), rib = M(RIB[k % 5]); block(tube, r * 2, h - 0.3, 1.25, 0, (h - 0.3) / 2, 0, m); block(tube, 0.26, h - 0.28, 1.29, 0, (h - 0.3) / 2, 0, rib); const lid = group(tube, 0, h - 0.17, 0); block(lid, r * 2 + 0.18, 0.32, 1.42, 0, 0, 0, m); block(lid, 0.28, 0.34, 1.46, 0, 0, 0, rib);
      const g = glow(RIB[k % 5], 0.25), s = new THREE.Group(); s.material = g; s.position.set(0, h - 0.1, 0.78); tube.add(s); for (const q of [-1, 1]) { const l = calm(put(s, new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 22), g), q * 0.24, 0.03, 0)); l.scale.set(1.25, 0.8, 1); l.rotation.z = q * 0.35; const t = calm(block(s, 0.12, 0.42, 0.04, q * 0.16, -0.28, 0, g)); t.rotation.z = q * 0.4; } calm(ball(s, 0.11, 0, 0, 0.04, g));
      const f = new THREE.Group(); f.visible = false; scene.add(f); const l = ball(f, 0.44, 0, 0.5, 0, glow(a, 0.45)); l.scale.y = 1.2; const n = put(f, new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.14, 12), glow(b, 0.45)), 0, -0.06, 0); void n; const w = calm(ball(f, 0.1, -0.15, 0.72, 0.36, glow('#ffffff', 0.8))); w.scale.set(1, 1.5, 0.4); tail.scale.set(0.3, 1.5, 1); tail.rotation.z = PI; tail.position.y = -0.1; f.add(tail); return { tube, s, f, tail };
    },
  },
};
/** where strip `k` of a flower goes, for the shapes that are not a flower */
export const SHAPES = {
  heart: (a, out) => { const r = out ? 1 : 0.68; return [sin(a) ** 3 * 0.98 * r, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16 * r]; },
  butterfly: (a, out) => { const r = (out ? 1 : 0.55) * (0.3 + 0.78 * abs(sin(a * 2)) ** 0.8 * (cos(a) > 0 ? 1 : 0.75)); return [sin(a) * r * 1.1, cos(a) * r]; },
};

export const TOWERS = {
  wheel(me, g, C) {
    const top = C.at + C.r, wood = M('#ecd3a0', 'balsa'), blue = M('#5a6fc0'), pale = M('#fff1d2'), back = -1.35; for (const s of [-1, 1]) for (const z of [0, -0.35]) pipe(g, [s * 2.3, 4], [0, C.at + 0.1], 0.13, blue, back + z); pipe(g, [-1.35, 6], [1.35, 6], 0.09, pale, back); pipe(g, [0, C.at], [0, top + 2.5], 0.11, blue, back - 0.1); block(g, 5.4, 0.25, 0.9, 0, 4.1, back, wood); for (let k = 0; k < 9; k++) block(g, 0.3, 0.16, 0.04, -2.4 + k * 0.6, 4.1, back + 0.47, M(['#ef6b57', '#f6c445', '#58b7a8'][k % 3]));
    const w = group(g, 0, C.at, -0.98), W = calm(group(w)), rim = glow('#ff8f6b', 0.18); for (const [r, t] of [[C.r, 0.07], [C.r - 0.42, 0.045], [0.75, 0.05]]) ring(W, r, t, 0, 0, 0, rim); for (let k = 0; k < 12; k++) { const a = k * PI / 6; pipe(W, [sin(a) * 0.2, cos(a) * 0.2], [sin(a) * C.r, cos(a) * C.r], k % 4 === 2 ? 0.055 : 0.03, k % 2 ? pale : blue, 0); } const geo = new THREE.SphereGeometry(0.12, 12, 9);
    me.hours = Array.from({ length: 12 }, (_, k) => { const a = (k + 0.5) * PI / 6, m = glow(['#ffd24a', '#ff8fae', '#7fe0c8'][k % 3], 0.22); calm(put(W, new THREE.Mesh(geo, m), sin(a) * C.r, cos(a) * C.r, 0.08)); return { m, k: 0, on: 0 }; }); const hub = cut(W, starShape(0.55, 0.55), 0.1, glow('#ffd24a', 0.4), 0, 0, 0.06); void hub;
    const bell = me.bell = group(g, 0, top + 2.45, -1.1); pipe(bell, [0, 0], [0, -0.35], 0.03, pale); cut(bell, starShape(0.72, 0.52), 0.18, glow('#ffd24a', 0.5), 0, -0.95, -0.09); me.bellY = top + 1.5; me.glow = halo(g, 0, C.at, 7.5, '#ffc9ae', 0.42, -1.6); const none = new THREE.Object3D(); g.add(none);
    return { hand: (k) => (k ? none : w), seat(b, k) { const c = ['#ef6b57', '#f6c445', '#58b7a8'][k], m = M(c), n = C.hw; block(b, n * 2, 0.14, 1.2, 0, -0.07, 0, wood); block(b, n * 2 + 0.06, 0.3, 0.1, 0, -0.18, 0.6, m); for (let q = 0; q < 5; q++) { const o = cyl(b, 0.17, 0.17, 0.1, -n + 0.17 + q * (n * 2 - 0.34) / 4, -0.33, 0.6, m, 16); o.rotation.x = PI / 2; } const h = block(b, n * 2, 0.85, 0.1, 0, 0.42, -0.55, m); void h; const st = calm(cut(b, starShape(0.24), 0.05, M('#fff1d2'), 0, 0.46, -0.5)); void st; for (const s of [-1, 1]) { calm(block(b, 0.09, 0.6, 1.1, s * (n - 0.04), 0.26, 0, M(c, 'balsa'))).visible = false; ball(b, 0.09, s * (n - 0.05), 0.93, -0.55, M('#fff1d2')); } },
      ring(a) { [523, 659, 784, 1047, 1319].forEach((f, k) => setTimeout(() => { a._blip(f, 0.8, 'sine', 0.14, 0.999); a._blip(f * 2, 0.4, 'triangle', 0.04, 1); }, k * 90)); }, tick(a, k) { a._blip(k % 2 ? 392 : 494, 0.09, 'triangle', 0.05, 1.02); } };
  },
};

const sheep = (o, asleep) => {
  const n = 10, m = put(o, new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 14, 10), asleep, n)), T = new THREE.Matrix4(); m.frustumCulled = false; for (let k = 0; k < n; k++) { const a = k * 2.4, d = 0.34 * Math.sqrt((k + 0.4) / n); T.makeScale(1.05, 1, 0.8).setPosition(cos(a) * d * 1.35, sin(a) * d, 0.1 - d * 0.25); m.setMatrixAt(k, T); }
  const dk = glow('#4a4668', 0.15), h = group(o, 0.45, 0.12, 0.14); ball(h, 0.17, 0, 0, 0, dk).scale.set(1.15, 1, 0.9); for (const s of [-1, 1]) { const e = ball(h, 0.07, -0.08, 0.1, s * 0.14, dk); e.scale.set(0.8, 1.4, 0.6); } ball(h, 0.11, -0.05, 0.16, 0.02, glow('#d8daf4', 0.25)); const eye = block(h, 0.08, 0.022, 0.02, 0.06, 0.03, 0.155, M('#fff6e8')); void eye; for (const x of [-0.24, -0.1, 0.12, 0.26]) block(o, 0.07, 0.24, 0.07, x, -0.42, 0.04, dk); calm(o); return m;
};
export const FLIERS = {
  bed: {
    build(me, g) {
      const wood = M('#c9834a', 'balsa'), dk = M('#a5652f', 'balsa'), white = M('#fffaf0', 'felt'), b = group(g), cord = M('#efe0c0'), pat = ['#ef6b57', '#f6c445', '#58b7a8', '#7fa6e0', '#f29bb0'].map((c) => M(c, 'felt')); block(b, 3.0, 0.24, 1.15, 0, -0.52, 0, wood); block(b, 2.8, 0.36, 1.1, 0, -0.24, 0, white); for (const [x, h] of [[-1.5, 1.9], [1.5, 1.25]]) { block(b, 0.14, h - 0.35, 1.15, x, h / 2 - 0.72, 0, dk); for (const z of [-0.55, 0.55]) { block(b, 0.17, h, 0.17, x, h / 2 - 0.95, z, wood); ball(b, 0.14, x, h - 0.88, z, M('#ffd24a')); } } const pil = ball(b, 0.42, -1.05, 0.08, -0.05, white); pil.scale.set(0.95, 0.6, 1.1); pil.rotation.z = 0.35;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) block(b, 0.33, 0.29, 0.05, -0.27 + i * 0.32, -0.14 - j * 0.28, 0.6 + (i + j) % 2 * 0.01, pat[(i * 2 + j) % 5]); block(b, 1.95, 0.1, 1.24, 0.52, -0.03, 0, pat[3]); block(b, 0.24, 0.13, 1.26, -0.42, 0, 0, white);
      const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.3, 1.0, -1.15, 1.2); s.quadraticCurveTo(-0.95, 0.9, -1.15, 0.75); s.quadraticCurveTo(-0.8, 0.6, -0.95, 0.35); s.quadraticCurveTo(-0.6, 0.3, -0.5, 0); s.closePath(); const wings = [-1, 1].map((k) => { const w = group(b, 0.25, -0.2, k * 0.62); cut(w, s, 0.06, white, 0, 0, k > 0 ? 0 : -0.06); return { w, k }; }); for (const x of [-1.42, 1.42]) { const q = calm(block(g, 0.04, 15, 0.04, x, 8.0, -0.5, cord)); void q; } me.body = b; me.body.rotation.z = 0; me.glow = halo(g, 0, 0.6, 6.5, '#c9d4ff', 0.2, -0.75);
      return { step(t, up, still) { for (const { w, k } of wings) { w.rotation.x = k * (0.35 + (still ? 0 : sin(t * (up ? 9 : 2)) * (up ? 0.45 : 0.12))); } } };
    },
    asleep: () => glow('#7c83b8', 0.1), awake: () => glow('#fffaf0', 0.55), star: sheep,
    sing(a, k) { const f = 300 + (k % 5) * 22; for (let q = 0; q < 5; q++) setTimeout(() => a._blip(f * (q % 2 ? 1.05 : 0.97), 0.075, 'sawtooth', 0.035, 0.99), q * 62); a._blip(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14][k % 7] / 12), 0.6, 'sine', 0.1, 0.999); },
  },
};

