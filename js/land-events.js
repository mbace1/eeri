// EERI: hills to run over, and rooms to go into. The data is js/land-parts.js.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=79';
import { craftMat, cutCopy, craftBox } from './craft.js?v=79';
import { carpenter } from './carpenter.js?v=79';
import { grassOver, grassTop } from './paper.js?v=79';
import { groundPalette } from './ground.js?v=79';
import { piece, leafage } from './farm-cast.js?v=79';
import { rise, DOOR } from './land-parts.js?v=79';
import { GROUND, H } from './parts.js?v=79';

const M = (c, k = 'card', o) => craftMat(c, k, o);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const disc = (g, r, m, x, y, z, n = 28) => { const c = new THREE.Mesh(new THREE.CircleGeometry(r, n), m); c.position.set(x, y, z); g.add(c); return c; };
/** a shape cut out of card, `d` thick, its picture the size it is on everything else */
const slab = (g, shape, d, m, z) => {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 10 }), uv = geo.attributes.uv, k = m.__craft || 1, kv = m.__craftV || k;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * kv);
  const o = new THREE.Mesh(geo, m); o.position.z = z; g.add(o); return o;
};

// ---- the hill --------------------------------------------------------------------
export class Hill {
  constructor(scene, level, def) {
    this.def = def; this.hill = true; this.x = (def.x0 + def.x1) / 2; this.hw = (def.x1 - def.x0) / 2;
    level.platforms.push(this); level.hills.push(this);
    const { x0, x1 } = def, at = (x) => this.top(x), earth = groundPalette(level.world).earth;
    const g = this.group = new THREE.Group(); g.name = 'hill'; scene.add(g);
    // three sheets, each a little lower and a little darker: a hill on a map
    const sheet = (down, pinch, colour, kind, depth, z) => {
      const s = new THREE.Shape(), a = x0 + pinch, b = x1 - pinch, n = Math.max(8, Math.round((b - a) * 3)), y = (x) => Math.max(GROUND - 0.3, at(x) - down);
      s.moveTo(a, GROUND - 0.3);
      for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; s.lineTo(x, y(x)); }
      s.lineTo(b, GROUND - 0.3); s.closePath();
      return slab(g, s, depth, M(colour, kind), z);
    };
    const face = mix(earth[3], PAL.CLOUD, level.world === 'nightshift' ? 0.05 : 0.14);
    sheet(0.02, 0, face, 'topsoil', 1.6, -0.8);
    if (Math.max(...def.pts.map((p) => p[1])) > 1.4) sheet(1.15, 0.1, mix(earth[2], face, 0.35), level.world === 'farm' ? 'felt' : 'strata', 0.05, 0.805);
    if (Math.max(...def.pts.map((p) => p[1])) > 2.6) sheet(2.35, 0.2, mix(earth[1], face, 0.25), 'gritty', 0.05, 0.86);
    const lip = new THREE.Shape(), n = Math.round((x1 - x0) * 3), X = (k) => x0 + (x1 - x0) * k / n;
    for (let k = 0; k <= n; k++) lip[k ? 'lineTo' : 'moveTo'](X(k), at(X(k)));
    for (let k = n; k >= 0; k--) lip.lineTo(X(k), at(X(k)) - 0.14);
    lip.closePath(); slab(g, lip, 1.68, M(grassTop(level.world), 'felt'), -0.84);
    g.add(grassOver(level.world, x0, x1, at, 0.93));
  }

  top(x) { return GROUND + rise(this.def.pts, x); }
  overlaps(x, hw) { return Math.abs(x - this.x) < this.hw + Math.min(hw, 0.05); }
  update() {}
  debug() { return { type: 'hill', x0: this.def.x0, x1: this.def.x1 }; }
}

// ---- the rooms ----------------------------------------------------------------------
// Each kind says what its walls are made of, what is on the front, and what hangs
// inside. `s` is the room: { a, b } its two outer edges, `top` its ceiling.
const leaf = (r, n, wob = 0.05) => {
  const s = new THREE.Shape(), at = (k, q) => [Math.cos(k / n * Math.PI * 2) * q, Math.sin(k / n * Math.PI * 2) * q];
  s.moveTo(...at(0, r));
  for (let k = 0; k < n; k++) s.quadraticCurveTo(...at(k + 0.5, r * 1.4), ...at(k + 1, k === n - 1 ? r : r * (0.95 + (k % 3) * wob)));
  return s;
};
const round = (x, y, w, h, r) => { const s = new THREE.Shape(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const glow = (c, k = 0.9) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: k });
const lampOn = (g, x, y, z, colour = '#ffe08a', cord = 1.2, shade = PAL.HAZARD) => {
  add(g, 0.05, cord, 0.05, M(PAL.INK), x, y + cord / 2 + 0.3, z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.34, 18), M(shade)); c.position.set(x, y + 0.2, z); g.add(c);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), glow(colour)); b.position.set(x, y + 0.02, z); g.add(b);
};

// THE OUTSIDE of anything that is a house: a wall of real planks or corrugated card,
// a frame holding it up, windows between the posts, and a door standing open.
const outside = (C, f, s, K, at) => {
  const h = s.top - GROUND, mid = h > 7.5 ? GROUND + Math.round(h * 0.47) : null, [d0, d1] = s.way, D = 1.05;
  const holes = [d0 === null ? null : [s.a, d0, s.a + D, d0 + DOOR], d1 === null ? null : [s.b - D, d1, s.b, d1 + DOOR]].filter(Boolean);
  const keep = (x0, y0, x1, y1) => !holes.some((q) => x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]), c = K.post;
  C.cut(s.shape, { tex: K.tex, c: K.wall });
  const side = (y) => [keep(s.a, y - 0.2, s.a + D, y + 0.2) ? s.a : s.a + D, keep(s.b - D, y - 0.2, s.b, y + 0.2) ? s.b : s.b - D];
  const X = C.frame(s.a, s.b, GROUND, s.top, { c, mid, keep, in0: d0 === null ? 0 : D, in1: d1 === null ? 0 : D, sole: side(GROUND + 0.2), across: mid ? side(mid) : null });
  // round the doorways: what is over them, and what is under the high one
  for (const [q, d] of [[s.a, d0], [s.b, d1]]) if (d !== null) {
    const x = q + (q === s.a ? 0.24 : -0.24), o = q === s.a ? 1 : -1;
    if (d + DOOR < s.top - 0.6) C.beam(x, d + DOOR, x, s.top, { t: 0.46, d: 0.24, z: 0.12, c });
    if (d > GROUND) { C.beam(x, GROUND, x, d - 0.1, { t: 0.46, d: 0.24, z: 0.12, c }); C.beam(q - o * 0.1, d - 0.18, q + o * 1.5, d - 0.18, { t: 0.36, d: 0.5, z: 0.2, c }); }
    C.beam(q - o * 0.1, d + DOOR + 0.12, q + o * 1.6, d + DOOR + 0.12, { t: 0.4, d: 0.34, z: 0.18, c: K.trim }); C.pin(q + o * 1.4, d + DOOR + 0.12, 0.36);
  }
  const wide = X.length > 2, X0 = X[0] + (d0 === GROUND ? 0.3 : 0);
  if (d0 === GROUND) C.door(X0, GROUND + 0.42, 1.15, 2.3, { c: K.door, z: 0.16 });
  // a window in every gap that has nothing else in it
  const m = (s.a + s.b) / 2;
  for (const [y0, y1] of mid ? [[GROUND, mid], [mid, s.top]] : [[GROUND, s.top]]) for (let k = 0; k + 1 < X.length; k++) {
    const low = y0 === GROUND, door = low && k === 0 && d0 === GROUND && wide, shift = door ? 0.62 : 0, x = (X[k] + X[k + 1]) / 2 + shift, y = (y0 + y1) / 2 + (low ? 0.25 : -0.05);
    if (!wide && low) continue;
    if (keep(x - 1.3, y - 1, x + 1.3, y + 1) && (!at || !at(x, y, m))) K.window(C, x, y, k + (low ? 1 : 0), door);
  }
  return { mid, X, keep };
};
// …and THE INSIDE: the same frame seen from behind, and lamps
const within = (C, s, K, { c, tex = 'siding', turn = false, step = 5 } = {}) => {
  C.sheet(s.a, GROUND, s.b, s.top, { tex, c: K.back, z: -1, d: 0.06, turn });
  C.beam(s.a, GROUND + 0.22, s.b, GROUND + 0.22, { t: 0.44, d: 0.14, z: -0.9, c });
  const n = Math.max(1, Math.round((s.b - s.a - 2) / step)), X = []; for (let k = 0; k <= n; k++) X.push(s.a + 1.2 + (s.b - s.a - 2.4) * k / n);
  return X;
};
const post = (C, x, s, c) => {
  C.beam(x, GROUND, x, s.top, { t: 0.4, d: 0.16, z: -0.88, c }); C.pin(x, GROUND + 0.6, -0.8, 0.1); C.pin(x, s.top - 0.9, -0.8, 0.1);
  for (const q of [-1, 1]) C.beam(x + q * 0.1, s.top - 1.3, x + q * 1, s.top - 0.2, { t: 0.24, d: 0.14, z: -0.89, c });
};

const KIND = {
  // World 1: the house they are building, finished
  house: {
    tex: 'siding', wall: '#fff0cc', side: '#eed7a2', back: '#8fc3d8', post: '#fffaf0', trim: '#fffaf0', door: '#3f86c8',
    window: (C, x, y, k, door) => C.window(x, y, 1.6, 1.5, { curtain: '#e2574c', box: true, shutter: door ? null : '#4d93cf' }),
    front(C, f, s) { outside(C, f, s, this); },
    roof(C, g, s) { C.roof(s.a, s.b, s.top + 0.9, { c: '#dd5343', rise: 3.1, trim: this.trim }); C.chimney(s.b - (s.b - s.a) * 0.27, s.top + 2.2, 2.9); },
    inside(C, g, s) {
      const X = within(C, s, this, { c: '#fffaf0', tex: 'bare' }), h = s.top - GROUND;
      for (let x = s.a + 0.6; x < s.b; x += 1.2) C.flat(0.5, h, '#a9d8e8', x, GROUND + h / 2, -0.985, 0, 0, 'felt');
      if (h > 6) C.beam(s.a, GROUND + 4.1, s.b, GROUND + 4.1, { t: 0.36, d: 0.14, z: -0.9, c: '#fffaf0' });
      const art = ['#ffd23c', '#ff7f5f', '#7cc63e', '#b58be0'];
      for (let x = s.a + 3, k = 0; x < s.b - 2; x += 4.4, k++) for (let y = GROUND + 2.2, q = 0; y < s.top - 0.8; y += 4, q++) {
        if ((k + q) % 2) C.window(x, y, 1.5, 1.3, { z: -0.88, glass: '#c8ecff', curtain: '#f2a33c' });
        else {
          C.flat(1.4, 1.1, '#fffaf0', x, y, -0.92, 0, 0, 'felt'); C.dot(0.27, art[(k + q) % 4], x - 0.18, y + 0.1, -0.88); C.flat(1.1, 0.16, '#6fb84a', x, y - 0.32, -0.88, 0.04); C.dot(0.13, '#e2574c', x + 0.34, y - 0.1, -0.87);
          for (const [a, b, c, d] of [[-0.75, -0.6, 0.75, -0.6], [-0.75, 0.6, 0.75, 0.6], [-0.75, -0.6, -0.75, 0.6], [0.75, -0.6, 0.75, 0.6]]) C.beam(x + a, y + b, x + c, y + d, { t: 0.16, d: 0.12, z: -0.88, c: '#b98350' });
        }
        lampOn(g, x + 2.1, y + 0.5, -0.5, '#ffe9a8', 0.9);
      }
    },
  },
  // World 5: the farmhouse. Somebody lives here
  farmhouse: {
    tex: 'farmwall', wall: '#ffffff', side: '#f2e2c4', back: '#f7d9a6', post: '#fffaf0', trim: '#fffaf0', door: '#3f78b8',
    window: (C, x, y, k, door) => { C.piece(k % 3 === 2 ? 'gingham' : 'window', 2.15, x, y, 0.2); if (!door) C.piece('flowers', 1.9, x, y - 1.35, 0.32); },
    front(C, f, s) { outside(C, f, s, this); },
    roof(C, g, s) { C.piece('chimney', 2, s.b - (s.b - s.a) * 0.27, s.top + 4.6, -0.9); C.roof(s.a, s.b, s.top + 0.9, { tex: 'farmroof', c: '#ffffff', rise: 3.3, rows: 1, trim: this.trim }); },
    inside(C, g, s) {
      within(C, s, this, { c: '#fffaf0', tex: 'bare' }); const up = GROUND + 5, tall = s.top - GROUND > 7, m = (s.a + s.b) / 2;
      for (let x = s.a + 0.6, k = 0; x < s.b; x += 0.9, k++) C.flat(0.3, s.top - GROUND, k % 2 ? '#fbe6bd' : '#f3cf93', x, (s.top + GROUND) / 2, -0.985, 0, 0, 'felt');
      if (tall) C.beam(s.a, GROUND + 4.1, s.b, GROUND + 4.1, { t: 0.36, d: 0.14, z: -0.9, c: '#fffaf0' });
      // downstairs: windows, what the children painted, and the kitchen
      const art = ['picEeri', 'picTractor', 'picSheep', 'picRainbow', 'picSun', 'picFish'];
      for (let x = s.a + 5.4, k = 0; x < s.b - 1.4; x += 2.9, k++) { if (k % 2) C.piece('window', 1.6, x, GROUND + 2.75, -0.86); else C.piece(art[k / 2 % 6], 1.5, x, GROUND + 2.8, -0.86); if (tall) { if (k % 2) C.piece(art[(k + 5) / 2 % 6 | 0], 1.6, x, up + 2.3, -0.86, 0.04); else C.piece('window', 1.7, x, up + 2.3, -0.86); } }
      const T = m + 1.4, wood = '#e6b878';                              // a table with a checked cloth, and a stool each side
      C.beam(T - 1.3, GROUND + 1.15, T + 1.3, GROUND + 1.15, { t: 0.2, d: 0.5, z: -0.6, c: wood }); for (const q of [-1.1, 1.1]) C.beam(T + q, GROUND, T + q, GROUND + 1.1, { t: 0.16, d: 0.2, z: -0.6, c: wood });
      for (let k = 0; k < 9; k++) C.flat(0.27, 0.36, k % 2 ? '#fffaf0' : '#e2574c', T - 1.08 + k * 0.27, GROUND + 1.08, -0.32, 0, 0, 'felt');
      C.dot(0.28, '#fffaf0', T - 0.4, GROUND + 1.52, -0.5); C.dot(0.2, '#e2a24c', T - 0.4, GROUND + 1.56, -0.47); C.flat(0.3, 0.42, '#4d93cf', T + 0.55, GROUND + 1.46, -0.5, 0, 0, 'felt');
      const S = s.b - 2.7; C.flat(1.7, 1.7, '#4c5a66', S, GROUND + 0.85, -0.66, 0, 0, 'balsa'); C.flat(1, 0.75, '#ffb04a', S, GROUND + 0.8, -0.62, 0, 0.8); C.beam(S - 1, GROUND + 1.75, S + 1, GROUND + 1.75, { t: 0.16, d: 0.5, z: -0.6, c: '#2f3942' }); C.flat(0.6, 0.42, '#e2574c', S + 0.3, GROUND + 2.05, -0.5, 0, 0, 'felt'); C.beam(S + 0.5, GROUND + 1.8, S + 0.5, s.top, { t: 0.26, d: 0.2, z: -0.86, c: '#4c5a66' });
      if (tall) {                                                       // upstairs: two beds
        for (const [x, c] of [[m - 0.6, '#4d93cf'], [m + 3.6, '#e2574c']]) { C.beam(x - 1.3, up, x - 1.3, up + 1.5, { t: 0.2, d: 0.3, z: -0.6, c: wood }); C.beam(x + 1.3, up, x + 1.3, up + 0.95, { t: 0.2, d: 0.3, z: -0.6, c: wood }); C.flat(2.5, 0.6, c, x, up + 0.5, -0.6, 0, 0, 'felt'); C.flat(0.7, 0.34, '#fffaf0', x - 0.85, up + 0.85, -0.55, 0.08, 0, 'felt'); for (let k = 0; k < 4; k++) C.dot(0.13, '#ffd23c', x - 0.3 + k * 0.42, up + 0.5, -0.56); }
      }
      for (let x = s.a + 3.4; x < s.b - 1; x += 5.6) { lampOn(g, x, GROUND + 3.2, -0.5, '#ffe9a8', 0.4); if (tall) lampOn(g, x + 1.2, s.top - 1.1, -0.5, '#ffe9a8', 0.7, '#4d93cf'); }
    },
  },
  // World 5: the barn, with the sheep in it
  barn: {
    tex: 'barnwall', wall: '#ffffff', side: '#e8b9a8', back: '#c98a5a', post: '#fff3d6', trim: '#fff3d6', door: '#d9503f',
    window: (C, x, y, k) => C.piece(k % 2 ? 'loft' : 'hay', 1.8, x, y, 0.2),
    front(C, f, s) {
      const m = (s.a + s.b) / 2, w = Math.min(9.5, (s.b - s.a) * 0.6); outside(C, f, s, this, (x, y) => Math.abs(x - m) < w / 2 + 0.4);
      C.piece('bigdoor', 6.2, m, GROUND + 2.7, 0.3); C.piece('hay', 2.3, m, GROUND + 7.1, 0.26);
    },
    roof(C, g, s) {
      const m = (s.a + s.b) / 2; C.piece('rooster', 2.6, s.a + (s.b - s.a) * 0.24, s.top + 5.7, -0.8); C.roof(s.a, s.b, s.top + 0.9, { tex: 'barnroof', c: '#ffffff', rise: 3.6, rows: 1, hip: 1.1, trim: this.trim });
      C.piece('gable', 7.4, m, s.top + 2.9, 1.42);
    },
    inside(C, g, s) {
      const c = '#f0d3a0', X = within(C, s, this, { c, turn: true, tex: 'siding' }); for (const x of X) post(C, x, s, c);
      const straw = ['#f1c75c', '#dba63a', '#e8b64a'];
      for (let k = 0; k + 1 < X.length; k++) { const x = (X[k] + X[k + 1]) / 2; C.piece('hay', 1.7, x, s.top - 2.6, -0.86); lampOn(g, x + 1.3, s.top - 1.5, -0.4, '#ffe08a', 1.1, '#d9503f'); C.piece('bale', 1.9, x + 0.6, GROUND + 0.95, -0.8); if (k % 2) C.piece('bale', 1.5, x - 1, GROUND + 0.75, -0.75); }
      for (let x = s.a + 1.2, k = 0; x < s.b - 1; x += 0.34, k++) C.beam(x, GROUND + 0.06, x + 0.7, GROUND + 0.1 + (k * 7 % 5) * 0.05, { t: 0.09, d: 0.05, z: -0.4 + (k % 4) * 0.12, c: straw[k % 3] });
    },
  },
  // World 3: the giant tree. Somebody lives in it, and it is asleep
  tree: {
    wall: '#ffffff', side: '#b9a79c', back: '#6b4a3a', bark: true,
    front(g, s) {
      const w = s.b - s.a, h = s.top - GROUND, m = (s.a + s.b) / 2, y = GROUND + h * 0.52, ink = M('#24130d', 'felt'), dk = M('#c8b4a8', 'bark');
      const put = (n, x, yy, k, z, r = 0, flip = 1) => { const o = piece('bigtree', n, k, 0.5, 0.5); o.position.set(x, yy, z); o.rotation.z = r; o.scale.x = flip; g.add(o); };
      // the face, asleep: lids of felt, a nose that is a knot in the bark
      for (const q of [-1, 1]) {
        const lid = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.12, 8, 24, Math.PI), ink); lid.rotation.z = Math.PI; lid.position.set(m + q * w * 0.17, y + 0.5, 0.2); g.add(lid);
        put('lump', m + q * w * 0.17, y + 1.72, 0.62, 0.22, q * 1.32, q);
      }
      for (const [r, c, z] of [[0.72, '#7d5038', 0.1], [0.56, '#c98d5a', 0.16], [0.38, '#a86f44', 0.2], [0.2, '#d9a068', 0.24]]) { const o = slab(g, leaf(r, 11, 0.02), 0.07, M(c, 'card'), z); o.position.x = m; o.position.y = y - 0.35; }
      const grin = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 26, Math.PI * 0.8), ink); grin.rotation.z = Math.PI * 1.1; grin.position.set(m, y - 0.9, 0.2); g.add(grin);
      // what grows on it
      for (const [n, x, yy, k, r, f] of [['moss', 0.34, 0.83, 2.6, 0, 1], ['moss', -0.33, 0.9, 2.3, 0.1, -1], ['shelf', -0.36, 0.36, 1.7, 0, 1], ['shelf', 0.36, 0.6, 1.4, 0, -1], ['hang', -0.12, 0.93, 1.3, 0, 1], ['moss', 0.3, 0.2, 2, -0.2, 1], ['lump', -0.44, 0.62, 0.9, 0, 1], ['toad', 0.2, 0.055, 1.2, 0, 1], ['pair', -0.24, 0.05, 1.1, 0, 1], ['leaves', 0.33, 0.05, 1.9, 0, 1], ['leaves', -0.36, 0.045, 1.6, 0, -1]]) if (s.way[0] !== GROUND || x > -0.3 || yy > 0.35) put(n, m + x * w, GROUND + h * yy, k, 0.16 + (k % 1) * 0.05, r, f);
    },
    roof(g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a, y = s.top + 2.2;
      // roots, both sides, and the crown
      for (const q of [-1, 1]) for (const [d, hh, ww] of [[0.5, 1.9, 1.5], [1.4, 1, 1.9]]) {
        const r = new THREE.Shape(), x = q < 0 ? s.a : s.b; r.moveTo(x - q * 0.4, GROUND - 0.1); r.lineTo(x - q * 0.4, GROUND + hh); r.quadraticCurveTo(x + q * ww * 0.3, GROUND + 0.2, x + q * (ww + d * 0.4), GROUND - 0.1); r.closePath(); slab(g, r, 0.5, M('#c2ada2', 'bark'), -1.55);
      }
      const up = new THREE.Group(); up.position.set(m, y + 2.2, -1.2); g.add(up);
      leafage(up, w * 0.62, [['capDark', -1.02, -0.3, 1.2, 0.6, -0.55], ['capDark', 1.04, -0.28, 1.2, -0.6, -0.54], ['capMid', -0.98, -0.62, 1, 0.9, -0.52], ['capMid', 1, -0.6, 1, -0.9, -0.51]]);
      for (const [n, x, yy, r, a] of [['capMid', -0.5, -0.95, 0.52, 0.3], ['cap', 0.5, -1, 0.46, -0.3], ['cap', -0.05, -0.5, 0.5, 0]]) { const o = piece('trees', n, w * r, 0.5, 0.5, w * r * 0.4); o.position.set(m + x * w, y + yy + 1, 1.2 + r * 0.1); o.rotation.z = a; g.add(o); }
    },
    inside(g, s) {
      const w = s.b - s.a, m = (s.a + s.b) / 2;
      // the rings of it, going up
      for (let k = 0; k < 7; k++) { const x = s.a + 1.4 + k * (w - 2.8) / 6; add(g, 0.16, s.top - GROUND, 0.04, M(k % 2 ? '#5e3d2b' : '#3a241b'), x, (s.top + GROUND) / 2, -0.97, (k - 3) * 0.008); }
      for (let y = GROUND + 1.6, k = 0; y < s.top - 0.5; y += 2.7, k++) {
        const x = m + (k % 2 ? 1 : -1) * w * (0.2 + (k % 3) * 0.06);
        disc(g, 0.62, M('#7a5038'), x, y, -0.93); disc(g, 0.44, glow('#ffe7a0', 0.85), x, y, -0.92);
        // a toadstool with a light in it, growing out of the wall
        const X = x + (k % 2 ? -1 : 1) * 3.1, cap = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 10, 0, 6.3, 0, 1.5), glow('#f0702a', 0.35)); cap.scale.y = 0.7; cap.position.set(X, y + 0.55, -0.55); g.add(cap);
        for (const [dx, dy] of [[-0.2, 0.17], [0.14, 0.22], [0.02, 0.08], [0.3, 0.06]]) disc(g, 0.055, M(PAL.CLOUD), X + dx, y + 0.55 + dy, -0.14);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.5, 14), glow('#ffe7a0', 0.8)); stem.position.set(X, y + 0.32, -0.55); g.add(stem);
      }
      for (let k = 0; k < 9; k++) {                                     // what grows in there
        const x = s.a + 1.3 + (k * 2.37) % (w - 2.6), y = GROUND + 0.8 + (k * 1.83) % (s.top - GROUND - 2), o = piece('bigtree', ['shelf', 'pair', 'moss'][k % 3], [1.1, 0.8, 1.5][k % 3], 0.5, 0.5); o.position.set(x, y, -0.85); if (k % 2) o.scale.x = -1; g.add(o);
      }
    },
  },
  // World 3: the sawmill
  mill: {
    tex: 'siding', wall: '#d99a5b', side: '#b97a45', back: '#8f6242', post: '#8a5636', trim: '#f0d3a0', door: '#4b9159',
    window: (C, x, y) => C.window(x, y, 1.6, 1.5, { frame: '#f0d3a0', glass: '#ffdf8f' }),
    front(C, f, s) {
      const w = s.b - s.a, h = s.top - GROUND, m = (s.a + s.b) / 2, y = GROUND + h * 0.66, r = Math.min(1.75, w * 0.24);
      const q = outside(C, f, s, this, (x, yy) => (Math.abs(x - m) < r + 1.3 && yy > GROUND + h * 0.45) || (w > 12 && yy < GROUND + h * 0.45 && x > s.b - 6));
      C.dot(r + 0.42, '#f0d3a0', m, y, 0.3, 0, 40); C.ring(r + 0.42, 0.14, '#8a5636', m, y, 0.34);
      for (let k = 0; k < 12; k++) C.pin(m + Math.cos(k / 12 * 6.283) * (r + 0.26), y + Math.sin(k / 12 * 6.283) * (r + 0.26), 0.33, 0.07);
      const saw = this.saw = new THREE.Group(); saw.position.set(m, y, 0.42); f.add(saw); blade(saw, r);
      // what has been sawn today, stacked under the eaves
      if (w > 12) { const X = q.X[q.X.length - 2] + 0.6; for (let k = 0; k < 6; k++) { const j = k < 3 ? k : k < 5 ? k - 2.5 : 1; C.log(X + j * 0.8 + 0.4, GROUND + 0.4 + (k < 3 ? 0 : k < 5 ? 0.68 : 1.36), 0.62, 0.39); } }
    },
    roof(C, g, s) {
      C.roof(s.a, s.b, s.top + 0.9, { c: '#4f9a63', rise: 3, trim: this.trim });
      const x = s.a + (s.b - s.a) * 0.76, y = s.top + 2.6, p = (r, h, c, yy) => C.put(new THREE.CylinderGeometry(r, r, h, 20), 'balsa', c, x, yy, -0.2); p(0.42, 2.4, '#8d98a5', y + 1.2); p(0.52, 0.16, '#6d7884', y + 0.9); p(0.52, 0.16, '#6d7884', y + 2.2);
      C.put(new THREE.ConeGeometry(0.8, 0.5, 20), 'balsa', '#e2574c', x, y + 2.85, -0.2);
    },
    inside(C, g, s) {
      const c = '#5f3f2a', X = within(C, s, this, { c, turn: true }); for (const x of X) post(C, x, s, c);
      if (s.top - GROUND > 6) C.beam(s.a, GROUND + 4.3, s.b, GROUND + 4.3, { t: 0.34, d: 0.14, z: -0.9, c });
      for (let k = 0; k + 1 < X.length; k++) {
        const x = (X[k] + X[k + 1]) / 2; C.window(x, GROUND + 5.9, 1.6, 1.3, { z: -0.88, frame: '#e8c48c', glass: '#bfe88f' }); lampOn(g, x + 0.1, s.top - 1.7, -0.5, '#ffe08a', 1.4, '#3f9a48');
        // tools on their hooks, and planks waiting
        if (k % 2 === 0) for (let j = 0; j < 5; j++) C.beam(x - 1 + j * 0.42, GROUND + 0.45, x - 0.86 + j * 0.42, GROUND + 2.5 + (j % 3) * 0.35, { t: 0.32, d: 0.1, z: -0.84 + j * 0.01, c: ['#e8b878', '#d99a5b', '#f0cf98'][j % 3] });
        else { C.beam(x - 1.2, GROUND + 2.9, x + 1.2, GROUND + 2.9, { t: 0.2, d: 0.3, z: -0.8, c: '#e8c48c', pins: 2 }); C.beam(x - 0.7, GROUND + 2.7, x - 0.7, GROUND + 1.6, { t: 0.14, d: 0.1, z: -0.8, c: '#e8b878' }); C.flat(0.62, 0.34, '#9aa6b2', x - 0.6, GROUND + 1.5, -0.8, 0, 0, 'balsa'); C.beam(x + 0.5, GROUND + 2.7, x + 0.5, GROUND + 1.5, { t: 0.3, d: 0.06, z: -0.8, c: '#b9c4cf' }); C.dot(0.2, '#e2574c', x + 0.5, GROUND + 2.6, -0.76); }
      }
    },
  },
  // World 4: the depot
  shed: {
    tex: 'ribs', wall: '#5b8fd6', side: '#4a78b8', back: '#3a5482', post: '#f3b93a', trim: '#f3b93a', door: '#f3b93a',
    window: (C, x, y, k) => C.window(x, y, 1.9, 1.3, { frame: '#2f4468', glass: k % 3 ? '#ffd76a' : '#ffb95a' }),
    front(C, f, s) {
      const q = outside(C, f, s, this);
      for (let x = s.a + 0.5; x < s.b - 0.3; x += 1.05) C.beam(x, s.top - 0.46, x + 0.32, s.top - 0.06, { t: 0.26, d: 0.05, z: 0.35, c: '#2b3040', r: 0.01 });
      if (q.mid) for (const x of q.X.slice(1, -1)) lampOn(f, x, q.mid - 0.75, 0.55, '#ffe9a8', 0.1, '#f3b93a');
    },
    roof(C, g, s) {
      const m = (s.a + s.b) / 2; C.roof(s.a, s.b, s.top + 0.9, { c: '#5474ad', rise: 2.2, run: 1.7, rows: 2, hip: 1, trim: this.trim });
      const sign = disc(g, 0.86, glow('#ffd76a', 0.8), m, s.top + 2.1, 1.34); sign.name = 'sign'; C.dot(1.05, '#2f4468', m, s.top + 2.1, 1.28, 0, 36); C.ring(1.02, 0.12, '#f3b93a', m, s.top + 2.1, 1.32);
    },
    inside(C, g, s) {
      const c = '#f3b93a', X = within(C, s, this, { c: '#2f4468', tex: 'ribs' }), box = ['#e3b77c', '#d98a4a', '#5aa0d0', '#e0604c', '#7cc063'];
      for (let y = GROUND + 0.3, q = 0; y < s.top - 1.6; y += 2.1, q++) {
        if (q) C.beam(s.a, y - 0.08, s.b, y - 0.08, { t: 0.2, d: 0.5, z: -0.72, c: '#7f8fb0' });
        for (let x = s.a + 0.9, k = 0; x < s.b - 0.7; x += 1.25, k++) if ((k * 7 + q * 3) % 5) {
          const hh = 0.75 + ((k * 3 + q) % 3) * 0.26, b = mix(box[(k + q * 2) % 5], '#3a5482', 0.22), Y = y + 0.03 + hh / 2;
          C.flat(1.02, hh, b, x, Y, -0.66, 0, 0, 'balsa'); C.flat(0.2, hh, mix(b, '#ffffff', 0.4), x, Y, -0.65); C.edge(x - 0.5, x + 0.5, Y + hh / 2 - 0.02, { z: -0.65, t: 0.09, d: 0.06 }); if (k % 3 === 1) C.dot(0.17, '#fffaf0', x + 0.3, Y, -0.63);
        }
      }
      for (const x of X) { C.beam(x, GROUND, x, s.top, { t: 0.24, d: 0.3, z: -0.62, c }); for (let y = GROUND + 1; y < s.top; y += 2.1) C.pin(x, y, -0.46, 0.08); }
      for (let x = s.a + 3; x < s.b - 1; x += 4.4) lampOn(g, x, s.top - 1.3, -0.4, '#ffe9a8', 1, PAL.MACHINE);
    },
  },
  // World 2: the pumping station
  pump: {
    tex: 'ribs', wall: '#58c0cd', side: '#3f9cab', back: '#34707e', post: '#f0ead8', trim: '#f08a4c', door: '#8fa3b5',
    window: (C, x, y, k) => (k % 2 ? C.window(x, y, 1.5, 1.7, { glass: '#bfeeff', frame: '#f0ead8' }) : C.window(x, y, 1.9, 1.9, { round: true, frame: '#f08a4c', glass: '#8fe0f2' })),
    front(C, f, s) {
      const q = outside(C, f, s, this);
      // two pipes up the wall, and a wheel on one
      const x = q.X[1] + 0.62, p = (X, c) => { C.put(new THREE.CylinderGeometry(0.17, 0.17, s.top - GROUND - 0.8, 16), 'balsa', c, X, (s.top + GROUND) / 2, 0.3); for (let y = GROUND + 1.2; y < s.top - 1; y += 2.4) C.put(new THREE.CylinderGeometry(0.23, 0.23, 0.2, 16), 'balsa', '#f0ead8', X, y, 0.3); };
      if (q.X.length > 2) { p(x, '#f08a4c'); p(x + 0.5, '#f3b93a'); C.ring(0.42, 0.09, '#e2574c', x + 0.25, GROUND + 3.1, 0.62); for (let k = 0; k < 3; k++) C.beam(x + 0.25 - Math.cos(k * 1.047) * 0.4, GROUND + 3.1 - Math.sin(k * 1.047) * 0.4, x + 0.25 + Math.cos(k * 1.047) * 0.4, GROUND + 3.1 + Math.sin(k * 1.047) * 0.4, { t: 0.1, d: 0.08, z: 0.62, c: '#e2574c' }); C.pin(x + 0.25, GROUND + 3.1, 0.66); }
    },
    roof(C, g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a; C.roof(s.a, s.b, s.top + 0.9, { c: '#f08a4c', rise: 1.9, rows: 2, hip: 1, trim: '#f0ead8' });
      for (const [q, h] of [[-0.3, 3.2], [-0.12, 2.4], [0.3, 3.8]]) { C.put(new THREE.CylinderGeometry(0.55, 0.55, h, 22), 'balsa', '#f0ead8', m + q * w, s.top + 1.3 + h / 2, -0.4); for (const y of [0.25, 0.8]) C.put(new THREE.CylinderGeometry(0.64, 0.64, 0.22, 22), 'balsa', '#e2574c', m + q * w, s.top + 1.3 + h * y + 0.4, -0.4); }
    },
    inside(C, g, s) {
      const w = s.b - s.a, col = ['#f08a4c', '#f3b93a', '#6fd0e2'], X = within(C, s, this, { c: '#f0ead8', tex: 'ribs' });
      const across = (y, r, c, z, x0 = s.a, x1 = s.b) => C.put(new THREE.CylinderGeometry(r, r, x1 - x0, 18), 'balsa', c, (x0 + x1) / 2, y, z, Math.PI / 2);
      for (let k = 0; k < 3; k++) { const y = GROUND + 1.6 + k * 2.9; if (y > s.top - 1) break; across(y, 0.27, col[k], -0.72); for (let x = s.a + 1.4 + k * 0.7; x < s.b; x += 2.9) { across(y, 0.35, '#f0ead8', -0.72, x, x + 0.34); C.pin(x + 0.17, y, -0.37, 0.07); } }
      for (const x of X) C.beam(x, GROUND, x, s.top, { t: 0.32, d: 0.12, z: -0.92, c: '#f0ead8' });
      for (let x = s.a + 2, k = 0; x < s.b - 1; x += 3.4, k++) { const y = GROUND + 3 + (k % 2) * 2.6; if (y > s.top - 1) continue; C.dot(0.55, '#fffaf0', x, y, -0.5); C.ring(0.55, 0.1, '#e2574c', x, y, -0.48); for (let j = 0; j < 7; j++) { const a = -0.5 + j * 0.69; C.dot(0.045, '#33414f', x + Math.cos(a) * 0.4, y + Math.sin(a) * 0.4, -0.46, 0, 8); } C.beam(x, y, x + 0.3, y + 0.24, { t: 0.08, d: 0.04, z: -0.45, c: '#e2574c', r: 0.01 }); C.pin(x, y, -0.44, 0.07); }
      for (let x = s.a + 3; x < s.b - 1; x += 4.4) lampOn(g, x, s.top - 1.4, -0.35, '#dff6ff', 1.1, PAL.MACHINE);
    },
  },
};

/** a round saw, facing us */
export function blade(g, r, teeth = 18) {
  const s = new THREE.Shape();
  for (let k = 0; k < teeth; k++) { const a = k / teeth * Math.PI * 2, b = (k + 0.75) / teeth * Math.PI * 2; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); s.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
  s.closePath(); slab(g, s, 0.08, M(PAL.STEEL[3], 'balsa'), 0);
  disc(g, r * 0.62, M(PAL.STEEL[2], 'balsa'), 0, 0, 0.09); disc(g, r * 0.3, M(PAL.HAZARD), 0, 0, 0.1); disc(g, r * 0.1, M(PAL.INK), 0, 0, 0.11);
  add(g, r * 0.12, r * 0.4, 0.02, M(PAL.CLOUD), r * 0.44, 0, 0.1); // …so that you can see it turn
}

export class Indoors {
  constructor(scene, level, def) {
    this.def = def; this.k = 0; const K = this.kind = { ...KIND[def.kind] }, { c0, c1, top, way } = def, s = { a: c0, b: c1 + 1, top, way }, C = carpenter(), tex = K.tex;
    const g = this.group = new THREE.Group(); g.name = 'indoors'; scene.add(g);
    const w = s.b - s.a, h = top - GROUND, m = (s.a + s.b) / 2;
    add(g, w, h + 0.9, 0.12, M(K.back, K.bark ? 'bark' : 'card'), m, GROUND + (h + 0.9) / 2, -1.06);
    add(g, w, 1, 1.9, M(K.side, K.bark ? 'bark' : tex || 'balsa'), m, top + 0.5, 0);
    const side = M(K.side, K.bark ? 'bark' : tex);
    [[c0, way[0]], [c1, way[1]]].forEach(([c, door]) => {
      const part = (y0, y1) => y1 > y0 && add(g, 1, y1 - y0, 1.8, side, c + 0.5, (y0 + y1) / 2, 0);
      if (door === null) part(GROUND, top); else { part(GROUND, door); part(door + DOOR, top); }
    });
    if (tex) { K.inside(C, g, s); K.roof(C, g, s); C.done(g); } else { K.inside(g, s); K.roof(g, s); }
    // the front: all of it but the doorways, which are holes in it
    const f = this.front = new THREE.Group(); f.position.z = 1.02; g.add(f);
    const cut = new THREE.Shape(), D = 1.05;
    cut.moveTo(s.a, GROUND);
    if (way[0] !== null) { if (way[0] > GROUND) { cut.lineTo(s.a, way[0]); } else cut.lineTo(s.a, GROUND); cut.lineTo(s.a + D, way[0]); cut.lineTo(s.a + D, way[0] + DOOR); cut.lineTo(s.a, way[0] + DOOR); }
    cut.lineTo(s.a, top); cut.lineTo(s.b, top);
    if (way[1] !== null) { cut.lineTo(s.b, way[1] + DOOR); cut.lineTo(s.b - D, way[1] + DOOR); cut.lineTo(s.b - D, way[1]); if (way[1] > GROUND) cut.lineTo(s.b, way[1]); }
    if (way[1] !== null && way[1] === GROUND) cut.lineTo(s.b - D, GROUND); else cut.lineTo(s.b, GROUND);
    cut.closePath(); s.shape = cut;
    if (tex) { K.front(C, f, s); C.done(f); } else { slab(f, cut, 0.06, M(K.wall, K.bark ? 'bark' : 'card'), 0); K.front(f, s); }
     let n = 0; f.traverse((o) => { o.renderOrder = 1.5 + n++ * 1e-4; });
    this.mats = new Set(); const own = new Map(); f.traverse((o) => { if (o.isMesh) { if (o.material.__copies) { if (!own.has(o.material)) own.set(o.material, cutCopy(o.material)); o.material = own.get(o.material); } o.userData.noShadow = true; this.mats.add(o.material); o.material.transparent = true; } });     // from the start: a material that turns see-through later has to be made again, and that is a stutter in the doorway
    // the doorways, lit, so that it is somewhere to go and not a hole
    for (const [x, y] of [[s.a + 0.5, way[0]], [s.b - 0.5, way[1]]]) if (y !== null) { add(g, 0.98, 0.2, 1.95, M(PAL.MACHINE, 'balsa'), x, y + DOOR - 0.06, 0.02); add(g, 0.96, DOOR, 0.05, glow('#ffd98a', 0.4), x, y + DOOR / 2, -0.96); }
  }

  update(dt, w) {
    const d = this.def, p = w.player, inn = p.x > d.c0 + 0.1 && p.x < d.c1 + 0.9 && p.y < d.top - 0.2;
    if (inn && !this.was) w.audio._noise?.(0.25, 0.05, 900, 0.4);
    this.was = inn; this.k += ((inn ? 1 : 0) - this.k) * Math.min(1, dt * (w.reduced ? 60 : 9));
    if (this.kind.saw && !w.reduced) this.kind.saw.rotation.z -= dt * 1.4;
    const a = 1 - this.k; this.front.visible = a > 0.02;
    if (a === this.shown) return; this.shown = a;
    for (const m of this.mats) { m.opacity = a; m.depthWrite = a > 0.4; }
  }

  debug() { return { type: 'indoors', kind: this.def.kind, in: !!this.was }; }
}

export const LAND = { Hill, Indoors };
