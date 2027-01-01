// EERI: ROWS OF THINGS THAT FALL OVER, ANOTHER KIND EVERY TIME. The first one he meets is the plain row of
// boards (js/events.js `Dominoes`). In each of these one push still does it, but something else stands there,
// it goes another way, and it ends another way. All of it is behind the path: nothing here is ever in his way.
//   grow   from knee high to a giant           back   they get up again, and he may push from either end
//   flip   cards that turn into one picture    rise   flowers that were lying down, and stand up
//   float  on the moon nothing falls: it lifts off   steel  beams, a plank, and a bucket that flies
//   doors  a row of cabins, somebody in each   stairs up instead of down, and a bell at the top
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=144';
import { Dominoes } from './events.js?v=144';
import { piece } from './farm-cast.js?v=144';
import { GROUND as G } from './parts.js?v=144';

const { sin, cos, PI, max, min, abs, asin, atan2 } = Math, clamp = (v, a, b) => max(a, min(b, v)), UP = PI / 2;
const Z = -0.78, PAINT = ['#ef6b57', '#f6c445', '#4aa7c9', '#7dbb62', '#f29a3f', '#8f7cc8'];
export const M = (c, m = 'card') => craftMat(c, m), lit = (c, k = 0.3) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: c, emissiveIntensity: k });
export const put = (o, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; o.add(m); return m; };
export const block = (o, w, h, d, x, y, z, m, r = 0) => { const q = put(o, craftBox(w, h, d, m), x, y, z); q.rotation.z = r; return q; };
export const cyl = (o, r0, r1, h, x, y, z, m, seg = 24) => put(o, new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m), x, y, z);
export const ball = (o, r, x, y, z, m) => put(o, new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), m), x, y, z);
export const ring = (o, r, t, x, y, z, m) => put(o, new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 30), m), x, y, z);
export const group = (o, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); o.add(g); return g; };
export const shape = (pts, m, d = 0.1) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m); };
/** a spring: v and x of `o` toward `to` */
export const spring = (o, to, h, k = 90, c = 7) => { o.v += ((to - o.a) * k - o.v * c) * h; o.a += o.v * h; };

// ---- a picture nine cards wide -----------------------------------------------------------
// the longest dog there is, in a helmet, cut out of paper
const longDog = (n) => {
  const S = 160, W = n * S, H = 288, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const paper = (fill, f, lift = 5) => { x.save(); x.shadowColor = 'rgba(60,35,20,.4)'; x.shadowBlur = 6; x.shadowOffsetY = lift; x.fillStyle = fill; x.beginPath(); f(); x.fill(); x.restore(); };
  const oval = (X, Y, a, b, r = 0) => { x.moveTo(X + a * cos(r), Y + a * sin(r)); x.ellipse(X, Y, a, b, r, 0, PI * 2); }, box = (X, Y, w, h, r) => x.roundRect(X, Y, w, h, r);
  x.fillStyle = '#8fd3ea'; x.fillRect(0, 0, W, H);
  for (let k = 0; k < n; k++) paper('#fff6e2', () => { oval(90 + k * 190, 44 + (k % 2) * 26, 46, 17); oval(66 + k * 190, 36 + (k % 2) * 26, 24, 19); }, 3);
  paper('#7dbb62', () => { x.moveTo(0, H); x.lineTo(0, 236); for (let k = 0; k < n; k++) x.quadraticCurveTo(k * S + S / 2, 210 + (k % 2) * 22, (k + 1) * S, 236); x.lineTo(W, H); }, 2);
  const tan = '#c9793a', dark = '#8a4a22', L = 150, R = W - 210;
  paper(dark, () => { x.moveTo(L + 20, 142); x.quadraticCurveTo(40, 120, 34, 44); x.quadraticCurveTo(66, 96, L + 40, 118); });                              // the tail
  for (const X of [L + 54, R - 10]) paper(dark, () => box(X, 190, 34, 70, 14)); for (const X of [L + 8, R - 62]) paper(tan, () => { box(X, 180, 38, 86, 16); oval(X + 26, 262, 28, 13); });
  paper(tan, () => box(L, 112, R - L + 26, 100, 50));
  for (let k = 0; k < n - 3; k++) paper(['#ef6b57', '#f6c445', '#4aa7c9'][k % 3], () => box(L + 96 + k * S, 108, 60, 108, 8), 3);                              // his jumper has stripes
  paper(tan, () => { oval(R + 62, 104, 66, 56); oval(R + 122, 124, 56, 32); }); paper(dark, () => oval(R + 24, 128, 26, 54, 0.25)); paper('#2b2b33', () => oval(R + 172, 112, 15, 12), 2);
  paper('#ef6b57', () => oval(R + 132, 158, 13, 22), 2); paper('#fff6e2', () => oval(R + 84, 92, 14, 16), 2); paper('#2b2b33', () => oval(R + 88, 94, 8, 10), 0);
  paper('#f6c445', () => { x.moveTo(R + 4, 64); x.quadraticCurveTo(R + 14, 6, R + 66, 8); x.quadraticCurveTo(R + 116, 10, R + 122, 58); x.lineTo(R + 142, 64); x.lineTo(R + 142, 74); x.lineTo(R + 2, 74); }); paper('#ffe08a', () => box(R + 56, 6, 16, 58, 7), 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

// ---- the eight of them -----------------------------------------------------------------------
// each builds `e.list` and gives `step(dt, w, h)`; `e.push(k)` sets one off
const KIND = {
  grow(e, g, d) {
    let x = 0; for (let k = 0; k < d.n; k++) {
      const H = 0.7 * 1.24 ** k, T = 0.14 + H * 0.045, o = group(g, x, G, Z), m = M(PAINT[k % 6]); block(o, T, H, 0.5 + H * 0.24, -T / 2, H / 2, 0, m); block(o, T + 0.03, H * 0.035 + 0.02, 0.52 + H * 0.24, -T / 2, H / 2, 0, M('#2b2b33'));
      for (const y of [0.27, 0.77]) { const q = cyl(o, H * 0.06, H * 0.06, 0.05, -T / 2, H * y, 0.26 + H * 0.12, M('#fff6e2')); q.rotation.x = UP; }
      e.list.push({ g: o, H, T, a: 0, v: 0, y: G, x }); x += H * 0.52 + 0.12;
    }
    return { fall: (w, o, k) => { w.audio._blip(620 / (1 + k * 0.42), 0.14, 'triangle', 0.2, 0.8); if (k > 5) { w.audio.stomp(); w.shake(0.15 * k); } }, end: (w, o) => { w.audio.splat(); w.audio.thunk(); w.shake(2); w.dust('dirt', e.x + o.x + 2, G + 0.2, 1.6); w.paper(e.x + o.x + 2.4, G + 1.6, 140, 1.3); } };
  },

  back(e, g, d) {
    for (let k = 0; k < d.n; k++) {
      const o = group(g, k * d.gap, G, Z), c = M(PAINT[k % 2 ? 1 : 0]); for (let q = 0; q < 3; q++) { const r = ring(o, 0.24, 0.055, 0, 0.1 + q * 0.13, 0, M('#c9d2da')); r.rotation.x = UP; }
      block(o, 0.28, 1.75, 0.95, 0, 1.36, 0, c); const top = cyl(o, 0.475, 0.475, 0.28, 0, 2.23, 0, c, 28); top.rotation.z = UP; for (const y of [0.85, 1.35, 1.85]) block(o, 0.3, 0.2, 0.97, 0, y, 0, M('#fff6e2'));
      e.list.push({ g: o, H: 2.5, T: 0.28, a: 0, v: 0, y: G, x: k * d.gap });
    }
    e.both = true; let wait = 0;
    return { fall: (w) => w.audio.stomp(), end: (w) => { w.audio.boing(); w.shake(0.6); wait = 0.9; }, after: (dt, w, h) => {
      if (wait > 0) { wait -= dt; if (wait > 0) return; e.upping = 0.0001; e.times++; }
      if (!(e.upping > 0)) return; e.upping += dt; let still = true; const L = e.order();
      L.reverse().forEach((o, k) => { if (e.upping < 0.1 * k) { still = false; return; } if (o.go) { o.go = false; o.v = -e.dir * 2; w.audio._blip(330 + k * 40, 0.09, 'sine', 0.16, 1.5); } spring(o, 0, h, 120, 5.5); if (abs(o.a) + abs(o.v) * 0.1 > 0.02) still = false; else { o.a = 0; o.v = 0; } });
      if (still) { e.upping = 0; e.live = false; }
    } };
  },

  flip(e, g, d) {
    const pic = longDog(d.n), back = M('#f6c445'), ink = M('#3b3b45'), frame = M('#fff6e2'), wood = M('#a9784a', 'balsa'), Hc = d.gap * 288 / 160, face = new THREE.MeshStandardMaterial({ map: pic, roughness: 0.9 });
    block(g, d.n * d.gap + 0.3, 0.16, 0.3, (d.n - 1) * d.gap / 2, G + 0.3, Z, wood); block(g, d.n * d.gap + 0.3, 0.16, 0.3, (d.n - 1) * d.gap / 2, G + 0.62 + Hc, Z, wood); for (const k of [-0.5, d.n - 0.5]) block(g, 0.24, Hc + 0.9, 0.36, k * d.gap, G + 0.42 + Hc / 2, Z, wood);
    for (let k = 0; k < d.n; k++) {
      const o = group(g, k * d.gap, G + 0.46 + Hc / 2, Z), W = d.gap; block(o, W - 0.04, Hc, 0.1, 0, 0, 0, frame); const p = new THREE.PlaneGeometry(W - 0.03, Hc - 0.02), u = p.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, (k + u.getX(i)) / d.n);
      const q = put(o, new THREE.Mesh(p, face), 0, 0, -0.056); q.rotation.y = PI; block(o, W - 0.24, Hc - 0.24, 0.02, 0, 0, 0.055, back); for (const s of [1, -1]) block(o, 0.92, 0.3, 0.02, 0.02, s * 0.29, 0.07, ink, s * -0.76);
      cyl(o, 0.05, 0.05, Hc + 0.24, 0, 0, 0, M('#8d99a6')); e.list.push({ g: o, a: 0, v: 0, x: k * d.gap, H: Hc });
    }
    e.both = true; let side = 0, t = 0;
    return { own: (dt, w, h) => {
      if (e.fresh) { e.fresh = false; side = 1 - side; t = 0; } t += dt; let still = true;
      e.order().forEach((o, k) => { if (e.live && t > k * 0.13 && o.want !== side) { o.want = side; o.go = true; w.audio._blip(420 + k * 55, 0.07, 'square', 0.1, 1.3); w.audio.land(); } spring(o, (o.want || 0) * PI, h, 80, 8.5); o.g.rotation.y = o.a * (e.dir > 0 ? 1 : -1); if (o.want !== side || abs(o.a - side * PI) > 0.05) still = false; });
      if (e.live && still && t > 0.5) { e.live = false; if (side) { w.audio.bark(); if (!e.done) { w.audio.friend(); w.paper(e.x + e.wide - 2, G + 3.5, 90, 1.2); } } e.done = true; e.times++; }
    } };
  },

  rise(e, g, d) {
    const leaf = M('#4f9a48', 'felt'), stem = M('#5fae4e', 'felt'), seed = M('#7a4a24', 'felt'), gold = [M('#ffc928', 'felt'), M('#f29a3f', 'felt'), M('#ef6b57', 'felt')];
    const petal = (r, n = 13) => { const p = []; for (let k = 0; k < n; k++) for (const [q, s] of [[0, 0.62], [0.25, 0.9], [0.5, 1], [0.75, 0.9]]) { const a = (k + q) / n * PI * 2; p.push([cos(a) * r * s, sin(a) * r * s]); } return p; };
    for (let k = 0; k < d.n; k++) {
      const last = k === d.n - 1, H = last ? 4.6 : 2.1 + (k * 7 % 4) * 0.36, r = last ? 1.35 : 0.72, o = group(g, k * d.gap + (last ? 0.5 : 0), G, Z - (k % 2) * 0.25); cyl(o, 0.075, 0.1, H, 0, H / 2, 0, stem, 12);
      for (const s of [1, -1]) { const q = ball(o, 0.36, s * 0.32, H * (0.36 + s * 0.06), 0.03, leaf); q.scale.set(1.1, 0.42, 0.14); q.rotation.z = s * 0.55; }
      const head = group(o, 0, H, 0.12), a = put(head, shape(petal(r), gold[k % 3], 0.08), 0, 0, 0), b = put(head, shape(petal(r * 0.8), M('#ffe07a', 'felt'), 0.08), 0, 0, 0.07); b.rotation.z = 0.24; const c = ball(head, r * 0.42, 0, 0, 0.17, seed); c.scale.z = 0.4;
      e.list.push({ g: o, head, a: -1.5, v: 0, x: k * d.gap, H, sway: { a: 0, v: 0 }, open: 0.42 }); a.userData.spin = 1;
    }
    let t = 0;
    return { own: (dt, w, h) => {
      if (e.fresh) { e.fresh = false; t = 0; } t += dt; let still = true;
      e.list.forEach((o, k) => {
        if (e.live && t > k * 0.17 && !o.go) { o.go = true; o.v = 5; w.audio._blip([523, 587, 659, 784, 880, 1047, 1175, 1319, 784][k % 9], 0.13, 'sine', 0.17, 1.25); w.dust('grass', e.x + o.x - 0.4, G + 0.2, 0.5); if (k === e.list.length - 1) { w.audio.boing(); w.shake(0.5); } }
        if (o.go) spring(o, 0, h, 75, 6.5); else still = false; o.open += ((o.go ? 1 : 0.42) - o.open) * min(1, dt * (o.a > -0.5 ? 9 : 1)); o.head.scale.setScalar(o.open);
        const near = o.go && w.mode === 'foot' && abs(w.x - e.x - o.x) < 0.9 && w.y < G + 3; if (near) o.sway.v += w.vx * dt * 7; spring(o.sway, w.reduced ? 0 : sin(e.t * 1.5 + k) * 0.05, h, 60, 4); o.g.rotation.z = -(o.a + o.sway.a); o.head.rotation.z = (o.a + o.sway.a) * 0.6; if (abs(o.a) > 0.04 || abs(o.v) > 0.3) still = false;
      });
      if (e.live && still) { e.live = false; if (!e.done) { w.audio.friend(); const o = e.list.at(-1); w.paper(e.x + o.g.position.x, G + 5, 110, 1.2); } e.done = true; e.times++; }
    } };
  },

  float(e, g, d) {
    const pale = ['#dfe6f5', '#c9d4ee', '#f3ecd2'].map((c) => M(c)), STAR = Array.from({ length: 10 }, (_, k) => { const a = k * PI / 5 + UP, r = k % 2 ? 0.2 : 0.44; return [cos(a) * r, sin(a) * r]; });
    for (let k = 0; k < d.n; k++) {
      const o = group(g, k * d.gap, G + 1.1, Z), glow = lit('#ffd76a', 0.05); block(o, 1.15, 2.2, 0.22, 0, 0, 0, pale[k % 3]); block(o, 1.0, 2.05, 0.03, 0, 0, 0.12, M('#5b62a0')); for (const [x, y] of [[-0.3, 0.72], [0.34, -0.7], [0.3, 0.5]]) ball(o, 0.045, x, y, 0.14, pale[2]); put(o, shape(STAR, glow, 0.08), 0, 0, 0.13);
      e.list.push({ g: o, glow, a: 0, v: 0, x: k * d.gap, H: 2.2, y: 0, t: 0, dx: 0, high: 1.5 + (k * 5 % 4) * 0.62, turn: (k % 2 ? 1 : -1) * (0.1 + (k * 3 % 5) * 0.03) });
    }
    let t = 0;
    return { own: (dt, w) => {
      if (e.fresh) { e.fresh = false; t = 0; } t += dt; let still = true;
      e.list.forEach((o, k) => {
        if (e.live && t > k * 0.24 && !o.go) { o.go = true; w.audio._blip(300 + k * 36, 0.5, 'sine', 0.13, 1.5); w.dust('dust', e.x + o.x, G + 0.1, 0.5); } if (!o.go) { still = false; return; }
        o.t += dt; const f = 1 - Math.exp(-o.t * 0.75), b = w.reduced ? 0 : 1; o.glow.emissiveIntensity = 0.05 + min(1, o.t * 0.8) * (0.62 + sin(o.t * 2.2 + k) * 0.14 * b); const p = w.x - e.x - o.x - o.dx, push = w.mode === 'foot' && abs(p) < 1.4 && abs(w.y + 0.8 - o.g.position.y) < 1.9 ? -Math.sign(p || 1) * (1.4 - abs(p)) * 5 : 0; o.v += (push - o.dx * 1.1 - o.v * 1.2) * dt; o.dx += o.v * dt;
        o.g.position.set(o.x + o.dx, G + 1.1 + f * o.high + sin(o.t * 0.9 + k * 1.7) * 0.2 * f * b, Z - f * 0.5); o.g.rotation.z = f * o.turn * 2.4 + sin(o.t * 0.55 + k) * 0.16 * f * b + o.dx * -0.25; o.g.rotation.y = sin(o.t * 0.4 + k) * 0.35 * f * b; if (f < 0.75) still = false;
      });
      if (e.live && still) { e.live = false; e.done = true; e.times++; w.audio.friend(); w.magic.burst?.(e.x + e.wide / 2, G + 4.5, 30, 1); }
    } };
  },

  steel(e, g, d) {
    const S = [M('#8fa0ae'), M('#e2703f')], H = 3.1; for (let k = 0; k < d.n; k++) { const o = group(g, k * d.gap, G, Z), m = S[k % 2]; block(o, 0.1, H, 0.9, -0.05, H / 2, 0, m); block(o, 0.1, H, 0.9, -0.41, H / 2, 0, m); block(o, 0.28, H, 0.14, -0.23, H / 2, 0.1, m); for (const y of [0.4, 1.2, 2, 2.75]) { const q = cyl(o, 0.06, 0.06, 0.04, -0.41, H * y / 3.1, 0.46, M('#4a5560'), 10); q.rotation.x = UP; } e.list.push({ g: o, H, T: 0.46, a: 0, v: 0, y: G, x: k * d.gap }); }
    const X = e.wide + 3.5, TO = X + 2.75, plank = group(g, X, G + 0.72, Z); block(plank, 4.3, 0.18, 1, 0, 0, 0, M('#d9a866', 'balsa')); cyl(g, 0.42, 0.42, 1.1, X, G + 0.36, Z, M('#f6c445')).rotation.x = UP; const a0 = 0.3;
    const b = group(g, 0, 0, Z); cyl(b, 0.46, 0.34, 0.72, 0, 0.36, 0, M('#ef6b57')); ring(b, 0.46, 0.05, 0, 0.72, 0, M('#fff6e2')).rotation.x = UP; const h2 = ring(b, 0.42, 0.035, 0, 0.72, 0, M('#8d99a6')); h2.scale.y = 1.1;
    cyl(g, 0.11, 0.14, 2.7, TO, G + 1.35, Z, M('#a9784a', 'balsa')); cyl(g, 0.62, 0.72, 0.3, TO, G + 0.15, Z, M('#8fa0ae')); for (const y of [0.9, 1.7]) cyl(g, 0.145, 0.15, 0.22, TO, G + y, Z, M('#ef6b57')); let tilt = -a0, tv = 0, fly = 0, bob = { a: 0, v: 0 };
    const seat = () => { const r = tilt; b.position.set(X + cos(r) * 1.75, G + 0.82 + sin(r) * 1.75, Z); b.rotation.z = r; }; plank.rotation.z = tilt; seat();      // the bucket waits on the low end
    return { fall: (w) => { w.audio.clank(); w.shake(0.3); }, end: (w) => { w.audio.gong(); w.audio.stomp(); w.audio.toss(); w.shake(1.6); w.dust('dirt', e.x + X - 1.6, G + 0.2, 1); fly = 0.0001; e.from = [b.position.x, b.position.y]; }, after: (dt, w, h) => {
      if (!fly) return; tv += ((a0 - tilt) * 160 - tv * 9) * h; tilt += tv * h; plank.rotation.z = tilt;
      if (fly < 1) { fly = min(1, fly + dt / 1.25); const f = fly, [x0, y0] = e.from; b.position.set(x0 + (TO - x0) * f, y0 + (G + 3.42 - y0) * f + 4 * 4.2 * f * (1 - f), Z); b.rotation.z = -a0 - f * (PI * 3 - a0); if (f >= 1) { w.audio.gong(); w.audio.friend(); w.shake(0.8); w.paper(e.x + TO, G + 4, 110, 1.2); bob.v = 5; e.live = false; e.done = true; e.times++; } }
      else { spring(bob, 0, h, 110, 3.2); b.position.set(TO, G + 3.42, Z); b.rotation.z = PI + bob.a * 0.6; }
    }, late: true };
  },

  doors(e, g, d) {
    const who = ['mole', 'grandma', 'beaver', 'frog', 'grandpa', 'hedgehog'], tall = { mole: 1.45, grandma: 1.9, beaver: 1.35, frog: 1.25, grandpa: 1.9, hedgehog: 1.15 }, W = d.gap - 0.12, H = 2.6, B = -2.05, dark = M('#3b3348'), white = M('#fff6e2');
    for (let k = 0; k < d.n; k++) {
      const o = group(g, k * d.gap, G, B), c = M(PAINT[(k * 5 + 2) % 6]); block(o, W, H, 0.08, 0, H / 2, -0.95, dark); for (const s of [1, -1]) block(o, 0.09, H, 0.95, s * (W / 2 - 0.045), H / 2, -0.5, c); block(o, W + 0.1, 0.14, 1.25, 0, 0.07, -0.42, M('#8d99a6')); const roof = block(o, W + 0.12, 0.16, 1.3, 0, H + 0.1, -0.42, white); roof.rotation.x = 0.1; cyl(o, 0.09, 0.09, 0.5, W * 0.3, H + 0.4, -0.7, M('#8d99a6'));
      const him = piece('residents', who[k % 6], 0, 0.5, 1, tall[who[k % 6]]); him.position.set(0, 0.16, -0.55); him.visible = false; o.add(him);
      const door = group(o, -W / 2 + 0.04, 0, 0.0); block(door, W - 0.08, H - 0.2, 0.09, W / 2 - 0.04, H / 2 + 0.04, 0, c); block(door, W - 0.34, 0.7, 0.03, W / 2 - 0.04, 0.72, 0.06, white); const moon = put(door, new THREE.Mesh(new THREE.ShapeGeometry(crescent()), dark), W / 2 - 0.04, H * 0.74, 0.056); moon.castShadow = false; ball(door, 0.07, W - 0.24, H * 0.5, 0.1, M('#f6c445'));
      e.list.push({ g: o, door, him, a: 0, v: 0, x: k * d.gap, H, hop: 0, hv: 0, want: 0 });
    }
    e.both = true; let t = 0;
    return { own: (dt, w, h) => {
      if (e.fresh) { e.fresh = false; t = 0; } t += dt; let shut = true; const L = e.order(), OPEN = L.length * 0.3 + 2.6;
      L.forEach((o, k) => {
        if (e.live && !o.want && t > k * 0.3 && t < OPEN) { o.want = 1; o.go = true; o.v = 9; o.hv = 5.5; o.him.visible = true; w.audio.boing(); w.audio._blip([523, 659, 784, 880, 1047, 1319][k % 6], 0.13, 'triangle', 0.2, 1.3); if (k === L.length - 1 && !e.done) { w.audio.friend(); w.paper(e.x + o.x, G + 3, 90, 1.2); } }
        if (o.want && t > OPEN + k * 0.16) { o.want = 0; o.v = -8; o.hit = true; } spring(o, o.want * 1.75, h, 90, o.want ? 6 : 14); if (o.a < 0) { o.a = 0; if (o.hit) { o.hit = false; o.go = false; o.him.visible = false; w.audio.thunk(); w.dust('dust', e.x + o.x, G + 0.3, 0.4); } o.v = max(0, o.v); }
        o.door.rotation.y = -o.a; o.hv -= 22 * h; o.hop = max(0, o.hop + o.hv * h); if (!o.hop) o.hv = o.want && !w.reduced ? (w.player?.justJumped ? 6 : max(0, sin(t * 5 + k) * 2.6)) : 0; o.him.position.y = 0.16 + min(0.7, o.hop); o.him.rotation.z = o.want && !w.reduced ? sin(t * 6 + k) * 0.07 : 0; if (o.want || o.a > 0.02) shut = false;
      });
      if (e.live && t > OPEN && !e.done) e.done = true; if (e.live && shut && t > OPEN + L.length * 0.16) { e.live = false; e.times++; }
    } };
  },

  stairs(e, g, d) {
    const RISE = 0.5; for (let k = 0; k <= d.n; k++) { const h = 0.3 + k * RISE; for (let q = 0; q <= k; q++) block(g, d.gap - 0.03, RISE - 0.03, 1.5, k * d.gap + 0.3, G + 0.05 + q * RISE, Z - 0.15, M(PAINT[(k + q) % 6])); if (k < d.n) { const o = group(g, k * d.gap, G + h, Z), m = M(k % 2 ? '#fff6e2' : '#f6c445'); block(o, 0.24, 2.2, 1.05, -0.12, 1.1, 0, m); for (const y of [0.55, 1.65]) { const q = cyl(o, 0.13, 0.13, 0.05, -0.12, y, 0.53, M('#ef6b57')); q.rotation.x = UP; } block(o, 0.27, 0.07, 1.07, -0.12, 1.1, 0, M('#2b2b33')); e.list.push({ g: o, H: 2.2, T: 0.24, a: 0, v: 0, y: G + h, x: k * d.gap }); } }
    const X = d.n * d.gap + 0.55, Y = G + 0.3 + d.n * RISE, post = M('#a9784a', 'balsa'); for (const s of [-0.95, 0.95]) block(g, 0.16, 2.5, 0.16, X + s, Y + 1.2, Z - 0.4, post); block(g, 2.3, 0.2, 0.22, X, Y + 2.45, Z - 0.4, M('#ef6b57')); const bell = group(g, X, Y + 2.35, Z - 0.4), brass = new THREE.MeshStandardMaterial({ color: '#ffc93a', roughness: 0.5, emissive: '#c9861a', emissiveIntensity: 0.35, side: THREE.DoubleSide });
    put(bell, new THREE.Mesh(new THREE.LatheGeometry([[0.05, -0.12], [0.3, -0.2], [0.42, -0.5], [0.5, -0.9], [0.72, -1.2], [0.76, -1.3]].map(([x, y]) => new THREE.Vector2(x, y)), 32), brass), 0, 0, 0); const clap = group(bell); cyl(clap, 0.03, 0.03, 1.1, 0, -0.7, 0, post); ball(clap, 0.17, 0, -1.32, 0, M('#8a6440')); const s = { a: 0, v: 0 }; let n = 0, was = 0;
    e.slope = atan2(RISE, d.gap);
    return { fall: (w, o, k) => { w.audio.stomp(); w.audio._blip(392 * 2 ** (k * 2 / 12), 0.14, 'triangle', 0.2, 1.1); w.shake(0.2); }, end: (w) => { s.v = 11; n = 0.0001; w.audio.gong(); w.audio.friend(); w.shake(1.2); w.paper(e.x + X, Y + 2.6, 120, 1.3); }, after: (dt, w, h) => { if (!n) return; n += dt; spring(s, 0, h, 34, 0.9); bell.rotation.z = s.a * 0.5; clap.rotation.z = -s.a * 0.35; if (Math.sign(s.a) !== was && abs(s.v) > 2.2) { was = Math.sign(s.a); w.audio._blip(880, 0.6, 'sine', min(0.16, abs(s.v) * 0.02), 0.995); } } };
  },
};
const crescent = () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.24, 0.9, PI * 2 - 0.9, false); s.absarc(0.15, 0, 0.19, PI * 2 - 1.45, 1.45, true); return s; };

/** one push from whoever comes by, and the rest of it goes by itself */
class DominoRow extends Dominoes {
  constructor(scene, def) {
    super(scene, { ...def, n: 0 }); this.def = def; this.x = def.x; this.how = def.how; this.wide = (def.n - 1) * def.gap; this.dir = 1; this.t = 0; this.times = 0; this.live = false;
    const g = group(scene, def.x, 0, 0); this.kind = KIND[def.how](this, g, def);
  }

  order() { return this.dir > 0 ? [...this.list] : [...this.list].reverse(); }

  update(dt, w) {
    if (abs(w.x - this.x - this.wide / 2) > 46 && !this.live) return; this.t += dt; const h = min(dt, 0.03), K = this.kind;
    if (!this.live && (!this.gone || this.both)) {
      const HIGH = this.how === 'stairs' || this.how === 'steel' ? 12 : 5.6, from = w.movers.find((m) => m.y < HIGH && ((abs(m.x - this.x) < m.hw + 0.35 && m.vx > 0.6) || (this.both && abs(m.x - this.x - this.wide) < m.hw + 0.35 && m.vx < -0.6)));
      if (from) { this.dir = from.vx > 0 ? 1 : -1; this.gone = this.live = this.fresh = true; w.audio.clank(); if (!K.own) { const o = this.order()[0]; o.go = true; o.v = 2.8; } }
    }
    if (K.own) K.own(dt, w, h); else { if (this.live && !this.upping) this.topple(h, w); K.after?.(dt, w, h); for (const o of this.list) this.lean(o); }
  }

  // each falls on the next, and the last one has all the room it wants
  topple(h, w) {
    const L = this.order(), flat = this.how === 'back' ? 1.32 : UP; L.forEach((o, k) => {
      if (!o.go || o.down) return; const nx = L[k + 1], gap = nx ? abs(nx.x - o.x) : 0, end = nx ? min(flat, UP - asin(min(1, o.T / gap)) - 0.02) - (this.slope || 0) : this.how === 'steel' ? UP - 0.1 : this.slope ? UP - 0.3 : flat, touch = nx ? asin(min(1, (gap - o.T) / o.H)) : 9;
      o.v += sin(max(0.12, o.a * this.dir)) * 34 / max(0.8, o.H / 2.5) * h; o.fell = min(end, abs(o.a) + o.v * h); o.a = o.fell * this.dir;
      if (nx && !nx.go && o.fell >= min(touch, end)) { nx.go = true; nx.down = false; nx.v = 3; this.kind.fall(w, o, k); }
      if (o.fell >= end) { o.down = true; o.v = 0; w.dust('dirt', this.x + o.x + this.dir * o.H * 0.7, o.y + 0.2, 0.5); if (!nx) { L.forEach((q) => { q.down = false; }); this.kind.end(w, o, k); if (!this.kind.late) { this.done = true; if (!this.both) { this.live = false; this.times++; } } this.fallen = true; } }
    });
    if (this.fallen) { this.fallen = false; this.upping = this.both ? -1 : 0; if (!this.both) this.topple = () => {}; }
  }

  lean(o) { o.g.rotation.z = -o.a; }

  debug() { return { type: 'DominoRow', how: this.how, x: this.x, go: this.list.filter((o) => o.go).length, n: this.list.length, live: this.live, done: this.done, times: this.times }; }
}

export const dominoRow = (scene, def) => def.how ? new DominoRow(scene, def) : new Dominoes(scene, def);
