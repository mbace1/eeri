// EERI: THE DISTANCE. "Can you add a bit more layered feel and parallax scrolling?"
// (owner, 2026-12-28). A set is deep when its layers do not move together, and ours nearly
// did: the lens is long, so the sky still went by at 0.39 of his pace and the nearest wall
// at 0.94. Two things put that right.
//
// 1. THE FAR SHEETS TRAVEL WITH THE LENS (`FOLLOW`), each by its own share, so the sky all
//    but stands still while the wall beside him goes at his own pace.
// 2. THERE ARE MORE OF THEM: clouds at two depths, a ridge, a row of roofs or treetops, a
//    hedge, and tufts at the wall's foot. Each world has its own. They are cut paper too:
//    drawn here, once, on one tile that repeats, then given the same edge, shadow, haze and
//    time of day as the painted sheets (paperLane in js/stage.js).
//
//                          his pace = 1
//   sky 0.16 · high cloud 0.21 · ridge 0.25 · skyline 0.3 · low cloud 0.38 · row 0.42
//   far 0.52 · hedge 0.66 · mid 0.84 · tufts 0.89 · near 0.94 · him 1 · the lens's own 1.3
import * as THREE from 'three';
import { mix } from './palette.js?v=135';
import { reach, softMap } from './breeze.js?v=135';

/** The share of the lens's travel each sheet goes along with. */
export const FOLLOW = { sky: 0.6, high: 0.5, ridge: 0.45, skyline: 0.41, low: 0.3, row: 0.28, far: 0.25, hedge: 0.13, tufts: 0 };
const TILE = 64;                                  // tiles of world to one painted tile

// ---- cutting paper -------------------------------------------------------------------------
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const PALE = '#fff4de';
/** One piece: its shadow on what is behind it, its face, its corrugation and its raw edge. */
function cut(g, colour, path, { edge = 0.09, lines = 0.05, shade = 0.3 } = {}) {
  const p = new Path2D(); path(p);
  g.save(); g.shadowColor = `rgba(24,18,40,${shade})`; g.shadowBlur = 9; g.shadowOffsetX = 4; g.shadowOffsetY = 5; g.fillStyle = colour; g.fill(p); g.restore();
  // round things are several circles: their raw edge goes on first, all the way round, and the face over it
  if (!edge) { g.save(); g.strokeStyle = mix(colour, PALE, 0.55); g.lineWidth = 0.13; g.stroke(p); g.fillStyle = colour; g.fill(p); g.restore(); }
  g.save(); g.clip(p);
  if (lines) { g.fillStyle = `rgba(255,255,255,${lines})`; for (let x = -8; x < TILE + 8; x += 0.34) g.fillRect(x, -2, 0.13, 40); }
  if (edge) { g.strokeStyle = mix(colour, PALE, 0.55); g.lineWidth = edge * 2; g.lineJoin = 'round'; g.stroke(p); }
  g.restore();
}
const sew = (g, colour, path, w = 0.07) => { const p = new Path2D(); path(p); g.save(); g.strokeStyle = colour; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash([0.32, 0.26]); g.stroke(p); g.restore(); };
const box = (x, y, w, h) => (p) => p.rect(x, y, w, h);
const poly = (...q) => (p) => { q.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.closePath(); };
/** A sheet right across the tile, from the table up to `top(x)`. */
const across = (top, step = 0.2) => (p) => { p.moveTo(-9, -3); for (let x = -9; x <= TILE + 9; x += step) p.lineTo(x, top(x)); p.lineTo(TILE + 9, -3); p.closePath(); };
/** Smooth land that meets itself at the end of the tile. */
const land = (base, seed, ...waves) => (x) => waves.reduce((y, [n, a], i) => y + a * Math.sin(x / TILE * Math.PI * 2 * n + seed * (i + 1.7)), base);
/** A round, scalloped thing: a bush, a treetop, a cloud. */
const lobes = (x, y, w, h, n = 5) => (p) => { for (let k = 0; k < n; k++) { const t = n > 1 ? k / (n - 1) : 0.5, r = h * (0.42 + 0.3 * Math.sin(Math.PI * t)), cx = x + w * (t - 0.5) * 0.8, cy = y + r * 0.62 + h * 0.34 * Math.sin(Math.PI * t); p.moveTo(cx + r, cy); p.arc(cx, cy, r, 0, 7); } p.rect(x - w * 0.42, y - 0.02, w * 0.84, h * 0.4); };
/** Things at uneven steps along the tile, each drawn again past the end so that it joins up. */
function along(g, seed, from, gap, draw) {
  const q = rnd(seed), all = []; for (let x = from; x < TILE - gap[0] * 0.55; x += gap[0] + q() * (gap[1] - gap[0])) all.push([x, q(), q(), all.length]);
  for (const [x, a, b, i] of all) for (const at of [x - TILE, x, x + TILE]) if (at > -9 && at < TILE + 9) draw(at, a, b, i);
}

const P = {
  bush: (g, c, x, y, w, h, sewn = true) => { cut(g, c, (p) => lobes(x, y, w, h)(p), { edge: 0 }); if (sewn) sew(g, mix(c, PALE, 0.5), (p) => p.arc(x, y + h * 0.1, h * 0.72, 0.5, 2.64)); },
  tree: (g, c, x, y, h, trunk = '#a9785a') => { cut(g, trunk, box(x - 0.16, y, 0.32, h * 0.5)); cut(g, mix(c, '#1d4a48', 0.22), lobes(x, y + h * 0.34, h * 0.72, h * 0.42), { edge: 0 }); cut(g, c, lobes(x, y + h * 0.55, h * 0.56, h * 0.36), { edge: 0 }); sew(g, mix(c, PALE, 0.55), (p) => p.arc(x, y + h * 0.6, h * 0.2, 0.4, 2.7)); },
  fir: (g, c, x, y, h) => { cut(g, '#a9785a', box(x - 0.14, y, 0.28, h * 0.3)); for (let k = 0; k < 3; k++) { const b = y + h * (0.16 + k * 0.24), w = h * (0.3 - k * 0.065); cut(g, mix(c, PALE, k * 0.07), poly([x - w, b], [x - w * 0.5, b - 0.14], [x, b + 0.04], [x + w * 0.5, b - 0.14], [x + w, b], [x, b + h * 0.36])); } },
  house: (g, wall, roof, x, y, w, h, lit) => { cut(g, wall, box(x - w / 2, y, w, h)); cut(g, roof, poly([x - w * 0.62, y + h], [x + w * 0.62, y + h], [x, y + h + w * 0.5])); for (const k of w > 2.6 ? [-0.26, 0.26] : [0]) cut(g, lit, box(x + w * k - 0.28, y + h * 0.42, 0.56, 0.62), { lines: 0, edge: 0.06, shade: 0.15 }); },
  tank: (g, c, leg, x, y, h) => { for (const k of [-0.8, 0.68]) cut(g, leg, box(x + k, y, 0.16, h * 0.62)); sew(g, leg, (p) => { p.moveTo(x - 0.75, y + 0.2); p.lineTo(x + 0.75, y + h * 0.55); }, 0.1); cut(g, c, box(x - 1.15, y + h * 0.56, 2.3, h * 0.32)); cut(g, mix(c, '#ffffff', 0.35), box(x - 1.15, y + h * 0.68, 2.3, 0.34), { edge: 0.03 }); cut(g, leg, poly([x - 1.35, y + h * 0.88], [x + 1.35, y + h * 0.88], [x, y + h * 1.06])); },
  stack: (g, c, x, y, w, h, bands) => { cut(g, c, poly([x - w / 2, y], [x + w / 2, y], [x + w * 0.38, y + h], [x - w * 0.38, y + h])); for (const k of [0.74, 0.88]) cut(g, bands, box(x - w * 0.42, y + h * k, w * 0.84, h * 0.07), { edge: 0.03, lines: 0, shade: 0 }); },
  crane: (g, c, x, y, h, way) => { cut(g, c, box(x - 0.2, y, 0.4, h)); cut(g, c, box(way > 0 ? x - 1.7 : x - 5, y + h, 6.7, 0.34)); cut(g, c, poly([x - 0.2, y + h], [x + 0.2, y + h], [x, y + h + 1.5])); sew(g, c, (p) => { p.moveTo(x, y + h + 1.4); p.lineTo(x + way * 4.6, y + h + 0.3); p.moveTo(x + way * 3.6, y + h); p.lineTo(x + way * 3.6, y + h - 1.9); }, 0.08); cut(g, mix(c, '#2b3352', 0.25), box(x - way * 1.5 - 0.35, y + h - 0.6, 0.7, 0.8)); },
  crates: (g, cs, x, y, w, n, i) => { for (let k = 0; k < n; k++) { const c = cs[(i + k) % cs.length], at = x - w / 2 + (k % 2) * 0.3; cut(g, c, box(at, y + k * 1.32, w, 1.3)); for (let r = 0.5; r < w - 0.2; r += 0.5) { g.fillStyle = 'rgba(24,18,40,.13)'; g.fillRect(at + r, y + k * 1.32 + 0.16, 0.12, 0.98); } } },
  heap: (g, c, x, y, w, h, sewn) => { const f = (p) => { p.moveTo(x - w / 2, y); p.bezierCurveTo(x - w * 0.24, y + h * 0.25, x - w * 0.14, y + h, x, y + h); p.bezierCurveTo(x + w * 0.16, y + h, x + w * 0.26, y + h * 0.22, x + w / 2, y); p.closePath(); }; cut(g, c, f); if (sewn) sew(g, mix(c, PALE, 0.6), (p) => { p.moveTo(x - w * 0.26, y + h * 0.24); p.quadraticCurveTo(x, y + h * 0.62, x + w * 0.26, y + h * 0.24); }); },
  reeds: (g, c, x, y, h, q) => { for (let k = -2; k <= 2; k++) cut(g, k % 2 ? c : mix(c, PALE, 0.2), poly([x + k * 0.2 - 0.1, y], [x + k * 0.2 + 0.1, y], [x + k * (0.32 + q * 0.12), y + h * (1 - Math.abs(k) * 0.16)]), { edge: 0.02 }); },
  cone: (g, x, y) => { cut(g, '#ff7a3c', poly([x - 0.34, y], [x + 0.34, y], [x + 0.08, y + 0.95], [x - 0.08, y + 0.95])); cut(g, '#ffffff', poly([x - 0.24, y + 0.32], [x + 0.24, y + 0.32], [x + 0.17, y + 0.54], [x - 0.17, y + 0.54]), { edge: 0, lines: 0, shade: 0 }); },
  cap: (g, c, x, y, h) => { cut(g, '#f4e8cf', box(x - 0.12, y, 0.24, h * 0.6)); cut(g, c, (p) => { p.arc(x, y + h * 0.5, h * 0.42, 0, Math.PI); p.closePath(); }); for (const k of [-0.18, 0.14]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + k * h, y + h * 0.66, h * 0.06, 0, 7); g.fill(); } },
  fence: (g, c, x0, y, w) => { for (let x = x0; x < x0 + w; x += 0.62) cut(g, c, poly([x, y], [x + 0.38, y], [x + 0.38, y + 0.95], [x + 0.19, y + 1.15], [x, y + 0.95]), { edge: 0.04 }); },
  crest: (g, c, base, n, a, k) => { const y = (x) => base + a * (1 - Math.abs(Math.sin(x / TILE * Math.PI * n + k))); cut(g, c, across(y, 0.1), { edge: 0.12 }); sew(g, mix(c, '#ffffff', 0.6), (p) => { for (let x = -9; x < TILE + 9; x += 0.2) p.lineTo(x, y(x) - 0.42); }); },
};
const roll = (g, c, top, sewn = true) => { cut(g, c, across(top), { edge: 0.11 }); if (sewn) sew(g, mix(c, PALE, 0.55), (p) => { for (let x = -9; x < TILE + 9; x += 0.4) p.lineTo(x, top(x) - 0.4); }); };

// ---- what each world has out there ---------------------------------------------------------
// y is the world's own: the road is at 4. `row` stands behind the painted far sheet, whose
// ground is at 4 too; `hedge` stands in front of that and behind the big things of `mid`.
const WORLDS = {
  groundworks: {
    ridge: (g) => { roll(g, '#a9c6e6', land(8.2, 1, [2, 1.3], [5, 0.5])); roll(g, '#b9b6e2', land(6.4, 4, [3, 1], [4, 0.5])); },
    row: (g) => { along(g, 7, 2, [5, 8.5], (x, a, b, i) => (i % 3 === 2 ? P.tree(g, '#74b88a', x, 3.6, 4.6 + a) : P.house(g, ['#f3d9b4', '#f0b9a0', '#cfe0d2'][i % 3], ['#d9705c', '#5f8fc4', '#c98a4a'][(i + 1) % 3], x, 3.6, 2.6 + a, 2.6 + b * 1.6, '#fdf3cf'))); roll(g, '#8fcf97', land(4.4, 2, [4, 0.3])); },
    hedge: (g) => { along(g, 21, 3, [5, 9], (x, a, b, i) => (i % 3 ? P.bush(g, ['#58b06a', '#6fbf62'][i % 2], x, 3.9, 2.6 + a * 1.6, 1.5 + b * 0.7) : P.heap(g, '#e3b268', x, 3.8, 5, 1.9 + a, true))); roll(g, '#7cc36a', land(4.2, 3, [6, 0.16])); },
    tufts: (g) => along(g, 33, 4, [8, 15], (x, a, b, i) => (i % 3 === 1 ? P.cone(g, x, 3.9) : P.bush(g, '#4ea35c', x, 3.8, 1.8 + a, 0.95 + b * 0.35))),
  },
  pipeworks: {
    ridge: (g) => { roll(g, '#a5d3ee', land(8.4, 2, [2, 1.2], [3, 0.7])); roll(g, '#8fc4e6', land(6.4, 5, [3, 0.9], [5, 0.4])); },
    row: (g) => { along(g, 11, 3, [6, 10], (x, a, b, i) => (i % 2 ? P.stack(g, '#f1d3b8', x, 3.6, 1.7, 6 + a * 2.4, '#e8705a') : P.tank(g, ['#5fb4c9', '#f0a05e', '#78c0a0'][i % 3], '#6f87a8', x, 3.6, 5.4 + b * 1.6))); P.crest(g, '#7ec6de', 4.5, 22, 0.5, 0.4); },
    hedge: (g) => { P.crest(g, '#4fb0d4', 4.9, 24, 0.55, 0); P.crest(g, '#3798c6', 4.2, 20, 0.6, 1.1); },
    tufts: (g) => along(g, 35, 3, [7, 13], (x, a, b, i) => (i % 3 === 1 ? P.bush(g, '#3fa88c', x, 3.8, 1.8 + a, 0.9 + b * 0.3) : P.reeds(g, '#4fb27a', x, 3.8, 1.5 + b * 0.6, a))),
  },
  farm: {
    ridge: (g) => { roll(g, '#a8c8d8', land(8.2, 3, [2, 1.2], [5, 0.45])); roll(g, '#9ecbb4', land(6.6, 6, [3, 0.8], [4, 0.5])); },
    row: (g) => { along(g, 13, 2, [5, 9], (x, a, b, i) => (i % 4 === 1 ? P.house(g, '#f7ead2', '#cf5f52', x, 3.7, 2.8 + a, 2.4, '#ffe9a8') : P.tree(g, ['#7dbb6a', '#e6a84c', '#94c874'][i % 3], x, 3.7, 4 + a * 1.4))); roll(g, '#a9cf74', land(4.6, 3, [4, 0.35])); },
    hedge: (g) => { along(g, 23, 2, [3.4, 7], (x, a, b, i) => P.bush(g, ['#4fa35a', '#68b557', '#3f9560'][i % 3], x, 3.9, 2.4 + a * 1.8, 1.2 + b * 0.6)); roll(g, '#86c35c', land(4.2, 4, [5, 0.16])); },
    tufts: (g) => along(g, 37, 4, [8, 14], (x, a, b, i) => (i % 2 ? P.reeds(g, '#e4b64a', x, 3.8, 1.4 + b * 0.5, a) : P.bush(g, '#58aa52', x, 3.8, 1.8 + a, 0.9 + b * 0.3))),
  },
  grove: {
    ridge: (g) => { roll(g, '#9dc9dc', land(8.8, 1, [2, 1.3], [5, 0.6])); along(g, 41, 1, [2.6, 4.4], (x, a) => P.fir(g, '#8fc4c0', x, 5.6, 4.4 + a * 2)); roll(g, '#92c9b4', land(6.2, 5, [3, 0.7])); },
    row: (g) => { along(g, 17, 1, [2.8, 5.2], (x, a, b, i) => (i % 3 === 1 ? P.tree(g, '#7dbf86', x, 3.8, 5.6 + a * 1.4) : P.fir(g, ['#4f9f86', '#5fae7c'][i % 2], x, 3.8, 5.4 + a * 2.2))); roll(g, '#74b876', land(4.6, 2, [4, 0.4])); },
    hedge: (g) => { along(g, 25, 2, [4, 8], (x, a, b, i) => (i % 3 === 2 ? P.fir(g, '#3f8f6a', x, 3.8, 2.8 + a) : P.bush(g, ['#4d9d58', '#62ad4f'][i % 2], x, 3.9, 2.6 + a * 1.6, 1.4 + b * 0.6))); roll(g, '#5fa652', land(4.2, 3, [6, 0.18])); },
    tufts: (g) => along(g, 39, 4, [8, 14], (x, a, b, i) => (i % 2 ? P.cap(g, ['#e0574a', '#eb9a3e'][i % 4 > 1 ? 1 : 0], x, 3.8, 1.3 + b * 0.5) : P.reeds(g, '#5aa850', x, 3.8, 1.2 + b * 0.5, a))),
  },
  nightshift: {
    ridge: (g) => { roll(g, '#5a62b8', land(8, 2, [2, 1], [5, 0.5])); along(g, 43, 1, [2.7, 4], (x, a, b, i) => { const h = 4 + a * 4.4; cut(g, ['#4c55ab', '#5560b8'][i % 2], box(x - 1.3, 4, 2.6, h)); for (let r = 0; r < h - 1.4; r += 1.05) for (const k of [-0.75, 0, 0.75]) if (((r * 7 + k * 5 + i * 3) | 0) % 3 === 0) { g.fillStyle = '#ffd98a'; g.fillRect(x + k - 0.17, 4.9 + r, 0.34, 0.5); } }); },
    row: (g) => { along(g, 19, 2, [4.4, 7.6], (x, a, b, i) => (i % 3 === 1 ? P.stack(g, '#454d92', x, 3.6, 1.4, 5.6 + a * 2, '#7a83d6') : P.house(g, ['#3f478c', '#4a5298'][i % 2], ['#6a4f9e', '#4f6bb4'][i % 2], x, 3.6, 2.8 + a, 2.6 + b * 1.4, '#ffd98a'))); roll(g, '#3f4a94', land(4.5, 2, [4, 0.3])); },
    hedge: (g) => { along(g, 27, 2, [4, 8], (x, a, b, i) => P.bush(g, ['#2f6a86', '#35598f'][i % 2], x, 3.9, 2.6 + a * 1.6, 1.3 + b * 0.6)); roll(g, '#2f5684', land(4.2, 3, [6, 0.16])); },
    tufts: (g) => along(g, 45, 4, [8, 14], (x, a, b, i) => (i % 3 === 1 ? P.cone(g, x, 3.9) : P.bush(g, '#2f7a80', x, 3.8, 1.8 + a, 0.9 + b * 0.3))),
  },
  yard: {
    ridge: (g) => { roll(g, '#a9cbe8', land(7.4, 1, [2, 1], [5, 0.4])); along(g, 47, 5, [13, 19], (x, a, b, i) => P.crane(g, '#9fb4e0', x, 5, 5.4 + a * 2, i % 2 ? 1 : -1)); roll(g, '#bcc4e8', land(5.8, 5, [3, 0.7])); },
    row: (g) => { along(g, 29, 3, [5.4, 9], (x, a, b, i) => P.crates(g, ['#e8836a', '#5fa6cf', '#f0bd5c', '#7cc0a0'], x, 3.7, 4 + a * 0.6, 1 + ((b * 3.2) | 0), i)); roll(g, '#d9c9b4', land(4.3, 2, [4, 0.25])); },
    hedge: (g) => { along(g, 31, 3, [6, 10], (x, a, b, i) => (i % 3 === 2 ? P.crates(g, ['#f0bd5c', '#e8836a'], x, 3.8, 3, 1, i) : P.heap(g, ['#e9b765', '#b9bec9'][i % 2], x, 3.8, 5 + a * 2, 1.8 + b, i % 2 === 0))); roll(g, '#e6cfa4', land(4.15, 3, [6, 0.14])); },
    tufts: (g) => along(g, 49, 4, [9, 15], (x, a, b, i) => (i % 2 ? P.cone(g, x, 3.9) : P.heap(g, '#c9a366', x, 3.85, 2.2 + a, 0.9 + b * 0.3))),
  },
};
const SKY = { groundworks: '#ffffff', pipeworks: '#ffffff', farm: '#fff4e4', grove: '#ffffff', nightshift: '#6f79c8', yard: '#ffffff' };
// EIGHT CLOUDS, and no two next to each other the same (the owner: "most clouds look too similar"). Every one is made as the
// rest of the set is: a sheet of pale card behind, a white one in front with its raw edge showing, and something sewn on.
// Drawn in its own box, a unit high and as wide as it says; `y` up from its foot.
const puffs = (...q) => (p) => { for (const [x, y, r] of q) { p.moveTo(x + r, y); p.arc(x, y, r, 0, 7); } };
const pill = (p, x, y, w, h) => { const r = h / 2; p.moveTo(x - w / 2 + r, y); p.lineTo(x + w / 2 - r, y); p.arc(x + w / 2 - r, y + r, r, -Math.PI / 2, Math.PI / 2); p.lineTo(x - w / 2 + r, y + h); p.arc(x - w / 2 + r, y + r, r, Math.PI / 2, Math.PI * 1.5); p.closePath(); };
const curl = (p, x, y, r, way = 1) => { for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 3.2, q = r * (1 - k / 44); p[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * way, y + Math.sin(a) * q); } };
const CLOUDS = [
  // a loaf: flat underneath, three humps
  { w: 2.7, cut: (p) => { puffs([-0.8, 0.34, 0.34], [-0.28, 0.58, 0.42], [0.36, 0.5, 0.36], [0.86, 0.3, 0.3])(p); p.rect(-0.82, 0, 1.68, 0.4); }, sew: (p) => { p.moveTo(-0.8, 0.16); p.lineTo(0.8, 0.16); } },
  // long and thin: two strips, one sliding off the other
  { w: 3.9, cut: (p) => { pill(p, -0.25, 0, 3.3, 0.36); pill(p, 0.45, 0.27, 1.9, 0.34); }, sew: (p) => { p.moveTo(-1.5, 0.18); p.lineTo(0.9, 0.18); } },
  // a tower
  { w: 1.9, cut: (p) => { puffs([-0.5, 0.34, 0.34], [0.52, 0.32, 0.32], [0, 0.5, 0.5], [0.08, 1.0, 0.4], [-0.26, 0.86, 0.3])(p); p.rect(-0.5, 0, 1.02, 0.4); }, sew: (p) => { p.arc(0.08, 1.0, 0.26, 0.3, 2.7); p.moveTo(-0.46, 0.3); p.arc(-0.2, 0.3, 0.26, Math.PI, Math.PI * 1.9); } },
  // a snail of a cloud, wound up
  { w: 2.5, cut: (p) => { puffs([0, 0.52, 0.52], [0.66, 0.3, 0.3], [-0.72, 0.26, 0.26], [1.05, 0.2, 0.2])(p); p.rect(-0.74, 0, 1.8, 0.34); }, sew: (p) => curl(p, 0, 0.52, 0.36) },
  // one small round one
  { w: 1.5, cut: (p) => { puffs([-0.3, 0.3, 0.3], [0.1, 0.4, 0.4], [0.46, 0.24, 0.24])(p); p.rect(-0.3, 0, 0.76, 0.3); }, sew: (p) => { p.arc(0.1, 0.4, 0.24, 0.5, 2.6); } },
  // a feather: blown along, with a tail
  { w: 3.4, cut: (p) => { p.moveTo(-1.7, 0.06); p.bezierCurveTo(-1, 0.02, 0.4, -0.06, 1.2, 0.08); p.bezierCurveTo(1.75, 0.2, 1.6, 0.86, 1.04, 0.8); p.bezierCurveTo(0.86, 1.12, 0.28, 1.06, 0.2, 0.72); p.bezierCurveTo(-0.24, 0.8, -0.56, 0.5, -0.66, 0.34); p.bezierCurveTo(-1, 0.3, -1.4, 0.22, -1.7, 0.06); }, sew: (p) => curl(p, 1.02, 0.44, 0.22, -1) },
  // three sheets of waves, one behind the other
  { w: 3.0, cut: (p) => { p.moveTo(-1.45, 0); for (let k = 0; k < 6; k++) { const x = -1.45 + k * 0.483, h = [0.34, 0.6, 0.78, 0.7, 0.5, 0.3][k]; p.quadraticCurveTo(x + 0.02, h + 0.16, x + 0.25, h); p.quadraticCurveTo(x + 0.46, h - 0.1, x + 0.483, [0.34, 0.6, 0.78, 0.7, 0.5, 0.3, 0][k + 1] * 0.8); } p.lineTo(1.45, 0); p.closePath(); }, sew: (p) => { for (const y of [0.14, 0.32]) { p.moveTo(-1.05 + y, y); p.lineTo(1.05 - y, y); } } },
  // a big one with a little one in front of it
  { w: 3.1, cut: (p) => { puffs([-0.5, 0.56, 0.5], [0.12, 0.74, 0.48], [0.62, 0.44, 0.38])(p); p.rect(-0.9, 0.1, 1.7, 0.4); }, two: (p) => { puffs([0.52, 0.22, 0.22], [0.86, 0.3, 0.3], [1.2, 0.18, 0.18])(p); p.rect(0.52, 0, 0.68, 0.22); }, sew: (p) => { p.arc(-0.5, 0.56, 0.3, 0.6, 2.5); } },
];
const cloud = (seed, gap, size, y0, up, order) => (world) => (g) => { const night = world === 'nightshift', turn = (world || '').length * 3 % order.length; along(g, seed, 4, gap, (x, a, b, i) => {
  const c = SKY[world] || '#ffffff', K = CLOUDS[order[(i + turn) % order.length]], s = size * (0.85 + a * 0.4), y = y0 + b * up, flip = (i * 5) % 3 === 1 ? -1 : 1, back = mix(c, night ? '#4a53a4' : '#9fc9ea', 0.42), edge = mix(c, night ? '#a9b4ee' : '#ffe9cc', 0.55), thread = mix(c, night ? '#c9d0ff' : '#86b6de', 0.75);
  const lay = (fn, k, dx, dy) => (p) => { const q = new Path2D(); fn(q); p.addPath(q, new DOMMatrix([s * k * flip, 0, 0, s * k, x + dx * s, y + dy * s])); };
  cut(g, back, lay(K.cut, 0.94, 0.16, 0.12), { edge: 0, lines: 0, shade: 0.16 });
  for (const [fn, tone] of [[K.cut, c], [K.two, mix(c, back, 0.18)]]) if (fn) { cut(g, edge, lay(fn, 1, 0, 0), { edge: 0, lines: 0, shade: 0.2 }); const q = new Path2D(); lay(fn, 1, 0, 0)(q); g.save(); g.clip(q); g.fillStyle = tone; const r = new Path2D(); lay(fn, 1, 0, 0.045)(r); g.fill(r); g.restore(); }
  sew(g, thread, lay(K.sew, 1, 0, 0), 0.08);
}); };

// name → [depth, foot, top, dots to a tile of world, how far gone into the sky]
export const LANES = {
  high:  [-44, 11, 25, 20, 0.12],
  ridge: [-38, 0, 14, 20, 0.34],
  low:   [-26, 10, 20, 24, 0],
  row:   [-22, 0, 12, 28, 0.24],
  hedge: [-10, 0, 7.5, 40, 0.04],
  tufts: [-4, 0, 6.2, 48, 0],
};
const art = (world, name) => (name === 'high' ? cloud(51, [20, 34], 2.1, 14.2, 5.5, [1, 4, 5, 0, 3, 6])(world) : name === 'low' ? cloud(53, [27, 44], 1.9, 12.4, 3.0, [3, 2, 6, 7, 1, 0])(world) : (WORLDS[world] || WORLDS.groundworks)[name]);

/** One lane: its tile painted once, laid end to end on a single sheet. */
export function paperRow(world, name) {
  const [z, y0, y1, px] = LANES[name], h = y1 - y0, c = document.createElement('canvas'); c.width = TILE * px; c.height = Math.round(h * px);
  const g = c.getContext('2d'); g.setTransform(px, 0, 0, -px, 0, y1 * px); art(world, name)(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  const n = 8, geo = new THREE.PlaneGeometry(TILE * n, h), uv = geo.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * n);
  geo.parameters.width = TILE;                    // the paper shader measures in the painting's own size
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.name = `${world}/${name} (cut)`; m.position.set(TILE * (n / 2 - 1), y0 + h / 2, z); m.renderOrder = z;
  return m;
}

const LEAFY = ['row', 'hedge', 'tufts'];            // …and in the forest every one of them but the clouds
/** Cut a sheet to what is on it. A lane is a rectangle a hundred tiles long and most of it is
 *  nothing, and nothing costs as much to draw as a tree does: these are the biggest things on
 *  the screen, one behind another (v20.6: eleven lanes cut out cost less than five whole ones). */
export function trim(mesh, name = '', world = '') {
  const { width: w, height: h } = mesh.geometry.parameters, img = mesh.material.map?.image; if (!img?.width) return;
  const cols = Math.round(w), rows = Math.round(h * 2), K = 4, c = document.createElement('canvas'); c.width = cols * K; c.height = rows * K;
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  const a = g.getImageData(0, 0, c.width, c.height).data, top = [], foot = [];
  for (let x = 0; x < cols; x++) { let hi = -1, lo = -1; for (let y = 0; y < c.height; y++) for (let k = 0; k < K; k++) if (a[(y * c.width + x * K + k) * 4 + 3] > 1) { if (hi < 0) hi = y; lo = y; break; } top.push(hi < 0 ? -1 : Math.floor(hi / K)); foot.push(Math.ceil((lo + 1) / K)); }
  // a shadow falls a little way off the thing it is the shadow of: one column and one tile more, all round
  const round = [-1, 0, 1], full = mesh.geometry.attributes.uv, n = Math.round(full.getX(1)), pos = [], uv = [], nor = [], idx = [], air = [], W = w * n, soft = LEAFY.includes(name) || (world === 'grove' && name) ? softMap(img, w, h, world === 'grove') : null;
  for (let t = 0; t < n; t++) for (let x = 0; x < cols; x++) {
    const near = round.map((d) => (x + d + cols) % cols).filter((k) => top[k] >= 0); if (!near.length) continue;
    const hi = Math.max(0, Math.min(...near.map((k) => top[k])) - 2), lo = Math.min(rows, Math.max(...near.map((k) => foot[k])) + 2);
    // cut across every tile, at the same heights in every column, so that what is leafy can bend (js/breeze.js)
    const cuts = [hi]; if (soft) for (let k = hi + 2 - (hi % 2); k < lo; k += 2) cuts.push(k); cuts.push(lo); const at = pos.length / 3;
    cuts.forEach((v, r) => { for (const q of [0, 1]) { const u = t + (x + q) / cols, up = mesh.position.y + h / 2 - v / rows * h - 4.6; pos.push(u * w - W / 2, h / 2 - v / rows * h, 0); uv.push(u, 1 - v / rows); nor.push(0, 0, 1); air.push(soft ? soft(u, 1 - v / rows) * reach(up) * 1.25 : 0); }
      if (r) { const k = at + r * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('aSoft', new THREE.Float32BufferAttribute(air, 1)); geo.setIndex(idx);
  geo.parameters = mesh.geometry.parameters; mesh.geometry.dispose(); mesh.geometry = geo;
}

/** Everything that travels with the lens. */
export class Distance {
  constructor(scene) { this.scene = scene; this.groups = {}; this.own = []; this.t = 0; this.x = 0; }
  /** Hang a sheet in the lane it belongs to. */
  hang(name, mesh) {
    if (!FOLLOW[name]) { this.scene.add(mesh); return mesh; }
    if (!this.groups[name]) { const g = this.groups[name] = new THREE.Group(); g.name = `distance:${name}`; this.scene.add(g); }
    this.groups[name].add(mesh); return mesh;
  }
  /** Something that stands in a lane and belongs to one place in the level: it is where it
   *  was put when the lens is there, and goes by at the pace of the ground it stands on. */
  stand(object) {
    const z = object.position.z, name = z < -26 ? 'skyline' : z < -18 ? 'row' : z < -12 ? 'far' : null; if (!name) return;
    const g = new THREE.Group(); g.name = 'distance:one'; object.parent.add(g); g.add(object); this.own.push({ g, x: object.position.x, k: FOLLOW[name] });
  }
  /** `x` is what the lens is looking at. */
  look(x, dt = 0) {
    this.x = x; this.t += dt;
    for (const [name, g] of Object.entries(this.groups)) g.position.x = x * FOLLOW[name] + (name === 'low' ? this.t * 0.16 : name === 'high' ? this.t * 0.07 : 0) % TILE;
    for (const o of this.own) o.g.position.x = (x - o.x) * o.k;
  }
  dispose() { for (const g of [...Object.values(this.groups), ...this.own.map((o) => o.g)]) { while (g.children.length) this.scene.add(g.children[0]); g.removeFromParent(); } this.groups = {}; this.own = []; }
}
