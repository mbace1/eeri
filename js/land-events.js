// EERI: hills to run over, and rooms to go into. The data is js/land-parts.js.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=132';
import { craftMat, cutMat, cutCopy, craftBox } from './craft.js?v=132';
import { carpenter } from './carpenter.js?v=132';
import { grassOver, grassTop } from './paper.js?v=132';
import { groundPalette } from './ground.js?v=132';
import { sheet, printOn, hang } from './crust.js?v=132';
import { piece, leafage, hinged, wideOf } from './farm-cast.js?v=132';
import { arrowCard } from './gizmos.js?v=132';
import { rise, DOOR } from './land-parts.js?v=132';
import { GROUND, H } from './parts.js?v=132';

const M = (c, k = 'card', o) => craftMat(c, k, o);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const disc = (g, r, m, x, y, z, n = 28) => { const c = new THREE.Mesh(new THREE.CircleGeometry(r, n), m); c.position.set(x, y, z); g.add(c); return c; };
/** a shape cut out of card, `d` thick, its picture the size it is on everything else */
export const slab = (g, shape, d, m, z) => {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 10 }), uv = geo.attributes.uv, k = m.__craft || 1, kv = m.__craftV || k;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * kv);
  const o = new THREE.Mesh(geo, m); o.position.z = z; g.add(o); return o;
};

// ---- the hill --------------------------------------------------------------------
export class Hill {
  constructor(scene, level, def) {
    this.def = def; this.hill = true; this.x = (def.x0 + def.x1) / 2; this.hw = (def.x1 - def.x0) / 2;
    level.platforms.push(this); level.hills.push(this);
    const { x0, x1 } = def, at = (x) => this.top(x), sand = level.world === 'yard', earth = sand ? ['#b9853a', '#cf9c48', '#dfae58', '#ecc06c'] : groundPalette(level.world).earth;      // in the yard a hill is a heap of sand
    const g = this.group = new THREE.Group(); g.name = 'hill'; scene.add(g);
    // THE EARTH ITSELF COMES UP (owner, 2026-12-28: "hills don't look right, but feel pasted
    // on"). It was a smooth shape in a brown of its own, striped, with a ruled foot. Now it is
    // the ground's own torn card, sheet on sheet in the ground's own colours, bent up over the
    // hill, and the last of them lies where the ground's top sheet lies: there is no join.
    const night = level.world === 'nightshift', high = Math.max(...def.pts.map((p) => p[1])), foot = sand ? GROUND - 0.12 : GROUND - 1;
    const body = new THREE.Shape(), m = Math.max(8, Math.round((x1 - x0) * 3)); body.moveTo(x0, GROUND - 0.3);
    for (let k = 0; k <= m; k++) { const x = x0 + (x1 - x0) * k / m; body.lineTo(x, at(x) - 0.02); }
    body.lineTo(x1, GROUND - 0.3); body.closePath(); slab(g, body, 1.675, M(sand ? earth[3] : mix(earth[2], PAL.CLOUD, night ? 0.04 : 0.14), 'felt'), -0.8);      // in front of the grass the ground has under here
    // At its foot every sheet but the last has thinned away to nothing, and the last is the
    // ground's top sheet: the same height, the same colour, the same cut edge (js/crust.js).
    const h = (x) => Math.max(0, at(x) - GROUND), up = (x) => at(x) - 0.04, base = (x) => (sand ? foot : GROUND - 1 - hang(level.world, 0, x));
    const layers = high > 2.2 ? 5 : high > 0.7 ? 3 : 1, of = sand ? 'groundworks' : level.world, thick = (x) => h(x) / layers, runs = [[x0, x1]];
    for (let k = 0; k < layers; k++) {
      const last = k === layers - 1, odd = k % 2, tone = earth[odd ? 2 : 3], style = sand ? (odd ? 2 : 1) : odd, over = (x) => up(x) - thick(x) * k, under = (x) => up(x) - thick(x) * (k + 1), z = 0.892 - k * 0.004;
      sheet(g, of, style, tone, runs, over, last ? base : (x) => under(x) - hang(of, style, x) * Math.min(1, thick(x) * 1.5), z);
      printOn(g, of, style, tone, runs, over, last ? (x) => Math.max(base(x), sand ? foot : GROUND - 1) : under, z + 0.0004, 6);
    }
    const lip = new THREE.Shape(), n = Math.round((x1 - x0) * 3), X = (k) => x0 + (x1 - x0) * k / n;
    for (let k = 0; k <= n; k++) lip[k ? 'lineTo' : 'moveTo'](X(k), at(X(k)));
    for (let k = n; k >= 0; k--) lip.lineTo(X(k), at(X(k)) - 0.14);
    lip.closePath(); slab(g, lip, 1.68, M(sand ? '#f3cd80' : grassTop(level.world), 'felt'), -0.84);
    // where it stops dead, what you see is the end of a pile of card: the same cut the ground has
    if (!sand) for (const [x, s] of [[x0, 1], [x1, -1]]) {
      const t = h(x) - 0.12; if (t < 0.5) continue;
      const card = mix(earth[3], PAL.CLOUD, night ? 0.1 : s > 0 ? 0.42 : 0.2), end = (w, c, X, z) => { const b = new THREE.Shape(); b.moveTo(X - w / 2, GROUND); b.lineTo(X + w / 2, GROUND); b.lineTo(X + w / 2, GROUND + t); b.lineTo(X - w / 2, GROUND + t); slab(g, b, 0.02, M(c, 'flutecoarse'), z); };
      end(0.36, card, x + s * 0.18, 0.9); end(0.05, mix(earth[1], PAL.INK, 0.35), x + s * 0.38, 0.901);
    }
    if (!sand) g.add(grassOver(level.world, x0, x1, at, 0.93));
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
let LIGHT = null;                                 // the light in a doorway, one picture for all of them
const light = () => {
  if (LIGHT) return LIGHT;
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const q = c.getContext('2d'), d = q.createLinearGradient(0, 0, 0, 128);
  d.addColorStop(0, '#d98a3c'); d.addColorStop(0.35, '#ffc56b'); d.addColorStop(1, '#fff0b8'); q.fillStyle = d; q.fillRect(0, 0, 64, 128);
  for (const [x0, x1] of [[0, 20], [64, 44]]) { const e = q.createLinearGradient(x0, 0, x1, 0); e.addColorStop(0, 'rgba(120,62,24,0.75)'); e.addColorStop(1, 'rgba(120,62,24,0)'); q.fillStyle = e; q.fillRect(0, 0, 64, 128); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; LIGHT = new THREE.MeshBasicMaterial({ map }); LIGHT.__shared = true; return LIGHT;
};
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
// …and THE INSIDE: a painted wall, the whole height of the room, and what stands and hangs there (art PR
// #39). [what, how tall, how far along the room, how far up the wall, what it does]: `sway`
// hangs from its top and swings when he goes by, `hop` jumps. `up` is for the floor upstairs,
// and is only put where there is one.
const papered = (g, name, y0, y1, s, whole) => { const h = y1 - y0, w = s.b - s.a, geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv; for (let k = 0; k < 4; k++) if (!whole) uv.setX(k, uv.getX(k) * w / h); const o = new THREE.Mesh(geo, cutMat(name, { transparent: false, alphaTest: 0 })); o.position.set((s.a + s.b) / 2, (y0 + y1) / 2, -0.98); o.receiveShadow = true; g.add(o); };
const floorOf = (g, x0, x1, c) => {
  add(g, x1 - x0, 0.44, 1.98, M(c, 'balsa'), (x0 + x1) / 2, GROUND - 0.2, 0.03);
  for (let x = x0 + 1; x < x1 - 0.2; x += 2) { add(g, 0.045, 0.3, 0.02, M(mix(c, '#3a2414', 0.55)), x, GROUND - 0.2, 1.02); for (const q of [-0.2, 0.2]) disc(g, 0.05, M('#e0b14a'), x + q, GROUND - 0.19, 1.026, 10); }
};
const furnish = (g, s, K, wall, list, up = []) => {
  papered(g, wall, GROUND, s.top, s, K.bark); K.loose = K.loose || [];
  // nothing stands in anything else, in an upper floor, on a belt or on the springs: it moves along
  // a little, and where there is no room for it, it is left out (a house from the table is 7 wide)
  const taken = K.taken = s.taken || [], over = (p, q) => Math.min(p[1], q[1]) - Math.max(p[0], q[0]) > 0.15 && Math.min(p[3], q[3]) - Math.max(p[2], q[2]) > 0.05;
  const fits = (b, low) => { if (b[0] < s.a + 0.9 || b[1] > s.b - 0.8 || taken.some((q) => over(b, q))) return false; for (let c = Math.floor(b[0] + 0.1); c <= b[1] - 0.1; c++) { if (low && s.moves(c)) return false; for (let y = Math.floor(b[2] + 0.1); y <= b[3] - 0.1; y++) if (s.solid(c, y)) return false; } return true; };
  const at = (u) => s.a + 1.4 + (s.b - s.a - 2.8) * u, put = ([n, h, u, dy = 0, how = '', sheet = 'rooms'], y, k) => {
    const sway = how === 'sway', [o, part] = sway ? hinged(sheet, n, h) : [piece(sheet, n, 0, 0.5, 1, h)], w = wideOf(sheet, n, h), y0 = y + dy - (sway ? h : 0); if (y0 + h > s.top + 0.05) return;
    const move = [0, -0.5, 0.5, -1, 1, -1.5, 1.5, -2, 2].find((d) => fits([at(u) + d - w / 2, at(u) + d + w / 2, y0, y0 + h], y0 <= GROUND + 0.1)); if (move === undefined) return;
    const x = at(u) + move; taken.push([x - w / 2, x + w / 2, y0, y0 + h]);
    o.position.set(x, y + dy, -0.8 + (k % 5) * 0.012); g.add(o); if (how) K.loose.push({ g: part || o, x, y: y + dy, a: 0, s: k % 2 ? 1 : -1, t: -1, how, floor: y });
  };
  list.forEach((q, k) => put(q, q[4] === 'sway' && q[3] < 0 ? s.top : GROUND, k));
  up.forEach((q, k) => { const x = at(q[2]), y = [x - 0.6, x, x + 0.6].map((v) => s.floor(v)); if (y.every((v) => v === y[0]) && y[0] > GROUND + 2) put(q, y[0], k + 2); });
};

const KIND = {
  // World 1: the house they are building, finished
  house: {
    tex: 'housewall', wall: '#ffffff', side: '#f0c56a', back: '#8fc3d8', post: '#fffaf0', trim: '#fffaf0', door: '#d8403f',
    window: (C, x, y) => C.piece('houseWindow', 1.95, x, y - 0.12, 0.24, 0, 'houses'),
    front(C, f, s) { outside(C, f, s, this); for (let x = s.a + 1.25; x < s.b - 0.6; x += 2.3) C.piece('houseTrim', 2.3, x, s.top - 0.36, 0.34, 0, 'houses'); },
    roof(C, g, s) {
      const m = (s.a + s.b) / 2; C.piece('houseChimney', 1.9, s.b - (s.b - s.a) * 0.24, s.top + 4.6, -0.75, 0, 'houses');
      C.roof(s.a, s.b, s.top + 0.9, { tex: 'houseroof', c: '#ffffff', rise: 3.1, rows: 1, trim: this.trim }); if (s.b - s.a > 9) C.piece('houseGable', 4.4, m, s.top + 2.4, 1.42, 0, 'houses');
    },
    inside(C, g, s) {
      furnish(g, s, this, 'wall_house', [['houseSofa', 1.7, 0.36], ['housePaint', 1.25, 0.56, 0, 'hop'], ['houseRobot', 1.7, 0.7, 1.7], ['houseToolbox', 0.95, 0.72, 0, 'hop'], ['houseRug', 0.95, 0.86], ['houseLamp', 1.5, 0.5, -0.05, 'sway'], ['houseLamp', 1.5, 0.86, -0.05, 'sway']],
        [['housePlant', 1.5, 0.4, 0, 'hop'], ['houseRobot', 1.5, 0.66, 1.3], ['houseToolbox', 0.9, 0.74, 0, 'hop']]);
    },
  },
  // World 5: the farmhouse. Somebody lives here
  farmhouse: {
    tex: 'farmwall', wall: '#ffffff', side: '#f2e2c4', back: '#f7d9a6', post: '#fffaf0', trim: '#fffaf0', door: '#3f78b8',
    window: (C, x, y, k, door) => { C.piece(k % 3 === 2 ? 'gingham' : 'window', 2.15, x, y, 0.2); if (!door) C.piece('flowers', 1.9, x, y - 1.35, 0.32); },
    front(C, f, s) { outside(C, f, s, this); },
    roof(C, g, s) { C.piece('chimney', 2, s.b - (s.b - s.a) * 0.27, s.top + 4.6, -0.9); C.roof(s.a, s.b, s.top + 0.9, { tex: 'farmroof', c: '#ffffff', rise: 3.3, rows: 1, trim: this.trim }); },
    inside(C, g, s) {
      // two rooms, papered: the living room, and the bedroom over it
      const up = GROUND + 5, tall = s.top - GROUND > 7, paper = (name, y0, y1) => papered(g, name, y0, y1, s);
      paper('livingroom', GROUND, tall ? GROUND + 4.6 : s.top); if (tall) { paper('bedroom', GROUND + 4.6, s.top); C.beam(s.a, GROUND + 4.35, s.b, GROUND + 4.35, { t: 0.4, d: 0.14, z: -0.9, c: '#fffaf0' }); }
      // [what, how tall, how far along the room, how far up the wall]
      const put = (list, y) => { for (const [n, h, u, dy = 0, z = -0.8] of list) { const o = piece('farm_home', n, 0, 0.5, 1, h), x = s.a + 1.4 + (s.b - s.a - 2.8) * u; if (x < s.b - 1) { o.position.set(x, y + dy, z); g.add(o); } } };
      put([['clock', 1.95, 0.12], ['fire', 2.75, 0.33], ['sheepart', 1.15, 0.6, 2.15], ['sofa', 1.75, 0.6], ['yarn', 0.95, 0.75, 0, -0.7], ['lamp', 2.5, 0.8, 0, -0.84], ['books', 2.9, 0.92]], GROUND);
      if (tall) put([['night', 1.35, 0.4, 1.75], ['bed', 1.65, 0.4], ['teddy', 0.95, 0.53, 0, -0.7], ['bunk', 2.7, 0.66], ['tractor', 0.8, 0.79, 0, -0.7], ['wardrobe', 2.8, 0.91]], up);
      lampOn(g, s.a + 1.4 + (s.b - s.a - 2.8) * 0.33, GROUND + 3.3, -0.5, '#ffe9a8', 0.4);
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
      furnish(g, s, this, 'wall_barn', [['trough', 1.5, 0.16, 0, '', 'farm_cast3'], ['collar', 1.6, 0.3, 4.2, 'sway', 'farm_cast3'], ['bales', 2.1, 0.46, 0, '', 'farm_cast3'], ['swallow', 1.4, 0.36, 5.4, '', 'farm_cast3'], ['fork', 2.1, 0.66, 0, '', 'farm_cast3'], ['rope', 1.5, 0.74, 4.1, 'sway', 'farm_cast3'], ['bales', 1.9, 0.88, 0, '', 'farm_cast3'], ['lantern', 1.7, 0.22, 7.2, 'sway', 'farm_cast3'], ['lantern', 1.7, 0.64, 7.8, 'sway', 'farm_cast3']]);
      const straw = ['#f1c75c', '#dba63a', '#e8b64a'];
      for (let x = s.a + 1.2, k = 0; x < s.b - 1; x += 0.34, k++) C.beam(x, GROUND + 0.06, x + 0.7, GROUND + 0.1 + (k * 7 % 5) * 0.05, { t: 0.09, d: 0.05, z: -0.4 + (k % 4) * 0.12, c: straw[k % 3] });
    },
  },
  // World 3: the giant tree. Somebody lives in it, and it is asleep
  tree: {
    wall: '#b27c50', side: '#8f6341', back: '#7d543a', bark: true,
    front(g, s) {
      const w = s.b - s.a, h = s.top - GROUND, m = (s.a + s.b) / 2, y = GROUND + h * 0.52, ink = M('#24130d', 'felt'), dk = M('#8f6341', 'felt');
      const put = (n, x, yy, k, z, r = 0, flip = 1) => { const o = piece('bigtree', n, k, 0.5, 0.5); o.position.set(x, yy, z); o.rotation.z = r; o.scale.x = flip; g.add(o); };
      // the face, asleep: lids of felt, a nose that is a knot in the bark
      for (const q of [-1, 1]) {
        const lid = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.12, 8, 24, Math.PI), ink); lid.rotation.z = Math.PI; lid.position.set(m + q * w * 0.17, y + 0.5, 0.2); g.add(lid);
      }
      for (const [r, c, z] of [[0.72, '#7d5038', 0.1], [0.56, '#c98d5a', 0.16], [0.38, '#a86f44', 0.2], [0.2, '#d9a068', 0.24]]) { const o = slab(g, leaf(r, 11, 0.02), 0.07, M(c, 'card'), z); o.position.x = m; o.position.y = y - 0.35; }
      const grin = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 26, Math.PI * 0.8), ink); grin.rotation.z = Math.PI * 1.1; grin.position.set(m, y - 0.9, 0.2); g.add(grin);
      // what grows on it
      for (const [n, x, yy, k, r, f] of [['toad', 0.2, 0.055, 1.2, 0, 1], ['pair', -0.24, 0.05, 1.1, 0, 1], ['leaves', 0.33, 0.05, 1.9, 0, 1], ['leaves', -0.36, 0.045, 1.6, 0, -1]]) put(n, m + x * w, GROUND + yy * h, k, 0.22, r, f);
      // bark off in places, down to the card, as on every tree in the wood
      for (const [n, q, yy, k] of [['torn0', -1, 0.86, 3.4], ['torn1', 1, 0.46, 3.2], ['torn2', -1, 0.4, 3.6], ['torn1', 1, 0.3, 2.8]]) { const o = piece('trees', n, k, 0.5, 0.5); o.position.set((q < 0 ? s.a : s.b) - q * k / 2, GROUND + yy * h, 0.12); g.add(o); }
      for (const [x, yy] of [[-0.3, 0.75], [0.32, 0.52], [-0.12, 0.2]]) { disc(g, 0.2, M('#8a6a2a'), m + x * w + 0.03, GROUND + yy * h - 0.03, 0.1); disc(g, 0.17, M('#e0b14a'), m + x * w, GROUND + yy * h, 0.12); }
    },
    roof(g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a, y = s.top + 2.2;
      // roots, both sides, and the crown
      for (const q of [-1, 1]) for (const [d, hh, ww] of [[0.5, 1.9, 1.5], [1.4, 1, 1.9]]) {
        const r = new THREE.Shape(), x = q < 0 ? s.a : s.b; r.moveTo(x - q * 0.4, GROUND - 0.1); r.lineTo(x - q * 0.4, GROUND + hh); r.quadraticCurveTo(x + q * ww * 0.3, GROUND + 0.2, x + q * (ww + d * 0.4), GROUND - 0.1); r.closePath(); slab(g, r, 0.5, M('#9c6b45', 'felt'), -1.55);
      }
      const up = new THREE.Group(); up.position.set(m, y + 2.2, -1.2); g.add(up);
      leafage(up, w * 0.6, [[-1.08, -0.4, 1.3, 0.22, -0.6], [1.1, -0.38, 1.3, -0.22, -0.58]]);
      for (const [n, x, yy, r] of [['oakTop', -0.47, -0.9, 0.44], ['oakTop', 0.47, -0.95, 0.4]]) { const o = piece('trees', n, w * r, 0.5, 0.5); o.position.set(m + x * w, y + yy + 1, 1.2 + r * 0.1); g.add(o); }
    },
    inside(g, s) {
      s.taken = [[s.a + 1.4 + (s.b - s.a - 2.8) * 0.74 - 0.6, s.a + 1.4 + (s.b - s.a - 2.8) * 0.74 + 0.6, GROUND, GROUND + 2]];                          // the owl's own spot
      furnish(g, s, this, 'wall_tree', [['treeClock', 2.5, 0.33], ['treeStove', 2.6, 0.46], ['treeTable', 1.9, 0.62], ['treeBooks', 2.4, 0.86], ['treeLantern', 1.7, 0.29, 5.2, 'sway'], ['treeLantern', 1.7, 0.66, 8.4, 'sway']],
        [['treeBed', 1.6, 0.5], ['treeBooks', 2, 0.64]]);
      // an owl at home, in its reading glasses. It looks at whoever is there
      const o = new THREE.Group(), put = (n, w, x, y, z, px = 0.5, py = 0.5, to = o) => { const q = piece('rooms', n, w, px, py); q.position.set(x, y, z); to.add(q); return q; };
      put('owlFeet', 0.62, 0, 0.12, 0.06); put('owlWingL', 0.62, -0.42, 1.02, -0.04, 0.8, 0.1); put('owlWingR', 0.62, 0.42, 1.02, -0.04, 0.2, 0.1); put('owlBody', 1.02, 0, 0.65, 0);
      const head = new THREE.Group(); head.position.set(0, 1.12, 0.05); o.add(head); const open = put('owlHead', 1.12, 0, 0.36, 0, 0.5, 0.5, head), shut = put('owlWink', 1.12, 0, 0.36, 0, 0.5, 0.5, head); put('owlSpecs', 0.9, 0, 0.36, 0.04, 0.5, 0.5, head);
      const x = s.a + 1.4 + (s.b - s.a - 2.8) * 0.74; o.position.set(x, GROUND, -0.72); g.add(o); this.owl = { x, head, open, shut, t: 0 }; shut.visible = false;
    },
  },
  // World 3: the sawmill
  mill: {
    tex: 'millwall', wall: '#ffffff', side: '#c98c58', back: '#8f6242', post: '#7a4a2d', trim: '#f0d3a0', door: '#4b9159',
    window: (C, x, y) => C.piece('window', 1.75, x, y, 0.2, 0, 'mill_kit'),
    front(C, f, s) {
      const w = s.b - s.a, h = s.top - GROUND, m = (s.a + s.b) / 2, y = GROUND + h * 0.66, r = Math.min(1.75, w * 0.24);
      const q = outside(C, f, s, this, (x, yy) => (Math.abs(x - m) < r + 1.3 && yy > GROUND + h * 0.45) || (w > 12 && yy < GROUND + h * 0.45 && x > s.b - 6));
      C.dot(r + 0.42, '#f0d3a0', m, y, 0.3, 0, 40); C.ring(r + 0.42, 0.14, '#7a4a2d', m, y, 0.34);
      for (let k = 0; k < 12; k++) C.pin(m + Math.cos(k / 12 * 6.283) * (r + 0.26), y + Math.sin(k / 12 * 6.283) * (r + 0.26), 0.33, 0.07);
      const saw = this.saw = piece('mill_kit', 'saw', r * 2.06, 0.5, 0.5); saw.position.set(m, y, 0.46); f.add(saw);
      // what has been sawn today, under an awning of its own
      if (w > 12) {
        const X = s.b - 3.1; C.piece('awning', 5, X, GROUND + 3.3, 0.62, 0, 'mill_kit'); C.piece('planks', 2, X + 1.1, GROUND + 1, 0.4, 0, 'mill_kit');
        for (let k = 0; k < 3; k++) C.log(X - 1.75 + (k < 2 ? k * 0.8 : 0.4), GROUND + 0.4 + (k < 2 ? 0 : 0.68), 0.62, 0.39);
      }
    },
    roof(C, g, s) {
      C.piece('flue', 1.9, s.a + (s.b - s.a) * 0.76, s.top + 4.6, -0.75, 0, 'mill_kit');
      C.roof(s.a, s.b, s.top + 0.9, { tex: 'millroof', c: '#ffffff', rise: 3, rows: 1, trim: this.trim });
    },
    inside(C, g, s) {
      furnish(g, s, this, 'wall_mill', [['millRollers', 1.35, 0.1], ['millPlanks', 1.1, 0.572], ['millDust', 1.05, 0.475, 0, 'hop'], ['millBench', 1.55, 0.82], ['millPencil', 1.7, 0.94, 1.9], ['millBroom', 1.9, 0.68], ['millLamp', 1.7, 0.2, -0.05, 'sway'], ['millLamp', 1.7, 0.5, -0.05, 'sway'], ['millLamp', 1.7, 0.86, -0.05, 'sway']],
        [['millPlanks', 1, 0.78], ['millPencil', 1.6, 0.93, 0.8]]);
    },
  },
  // World 4: the depot
  shed: {
    floor: '#8790c4', tex: 'depotwall', wall: '#ffffff', side: '#34509a', back: '#3a5482', post: '#f3b93a', trim: '#f3b93a', door: '#f3b93a',
    window: (C, x, y, k) => (k % 3 === 2 ? C.piece('depotPort', 1.7, x, y, 0.2, 0, 'houses*') : C.piece('depotWindow', 2.2, x, y, 0.2, 0, 'houses*')),
    front(C, f, s) {
      const q = outside(C, f, s, this);
      for (let x = s.a + 1.3; x < s.b - 0.6; x += 2.5) C.piece('depotTrim', 2.5, x, s.top - 0.3, 0.34, 0, 'houses');
      if (q.mid) for (const x of q.X.slice(1, -1)) C.piece('depotLamp', 1.5, x + 0.55, q.mid - 0.9, 0.5, 0, 'houses*');
    },
    roof(C, g, s) {
      const m = (s.a + s.b) / 2; C.roof(s.a, s.b, s.top + 0.9, { tex: 'depotroof', c: '#ffffff', rise: 2.4, run: 1.7, rows: 1, hip: 1, trim: this.trim });
      const sign = disc(g, 0.86, glow('#ffd76a', 0.8), m, s.top + 2.1, 1.34); sign.name = 'sign'; C.dot(1.05, '#2f4468', m, s.top + 2.1, 1.28, 0, 36); C.ring(1.02, 0.12, '#f3b93a', m, s.top + 2.1, 1.32);
    },
    inside(C, g, s) {
      furnish(g, s, this, 'wall_depot', [['depotLamp', 1.9, 0.16, 4.3, 'sway'], ['depotCart', 1.2, 0.36], ['depotGifts', 1.7, 0.5, 0, 'hop'], ['depotNap', 1.55, 0.66], ['depotTrolley', 2, 0.8], ['depotTape', 0.8, 0.89, 0, 'hop'], ['depotBucket', 1.2, 0.97, 0, 'hop']],
        [['depotGifts', 1.5, 0.9, 0, 'hop'], ['depotBucket', 1.1, 0.34, 0, 'hop']]);
    },
  },
  // World 2: the pumping station
  pump: {
    floor: '#d9a066', tex: 'stationwall', wall: '#ffffff', side: '#2f8f8c', back: '#34707e', post: '#f0ead8', trim: '#f08a4c', door: '#8fa3b5',
    window: (C, x, y, k) => (k % 2 ? C.piece('stationWindow', 1.75, x, y, 0.2, 0, 'houses') : C.piece('stationPort', 1.95, x, y, 0.2, 0, 'houses')),
    front(C, f, s) {
      const q = outside(C, f, s, this);
      // two pipes up the wall, and a wheel on one
      const x = q.X[1] + 0.62, p = (X, c) => { C.put(new THREE.CylinderGeometry(0.17, 0.17, s.top - GROUND - 0.8, 16), 'balsa', c, X, (s.top + GROUND) / 2, 0.3); for (let y = GROUND + 1.2; y < s.top - 1; y += 2.4) C.put(new THREE.CylinderGeometry(0.23, 0.23, 0.2, 16), 'balsa', '#f0ead8', X, y, 0.3); };
      if (q.X.length > 2) { p(x, '#f08a4c'); p(x + 0.5, '#f3b93a'); C.ring(0.42, 0.09, '#e2574c', x + 0.25, GROUND + 3.1, 0.62); for (let k = 0; k < 3; k++) C.beam(x + 0.25 - Math.cos(k * 1.047) * 0.4, GROUND + 3.1 - Math.sin(k * 1.047) * 0.4, x + 0.25 + Math.cos(k * 1.047) * 0.4, GROUND + 3.1 + Math.sin(k * 1.047) * 0.4, { t: 0.1, d: 0.08, z: 0.62, c: '#e2574c' }); C.pin(x + 0.25, GROUND + 3.1, 0.66); }
    },
    roof(C, g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a; C.roof(s.a, s.b, s.top + 0.9, { tex: 'stationroof', c: '#ffffff', rise: 2.2, rows: 1, hip: 1, trim: '#f0ead8' });
      for (const [q, h] of [[-0.3, 3.2], [-0.12, 2.4], [0.3, 3.8]]) { C.put(new THREE.CylinderGeometry(0.55, 0.55, h, 22), 'balsa', '#f0ead8', m + q * w, s.top + 1.3 + h / 2, -0.4); for (const y of [0.25, 0.8]) C.put(new THREE.CylinderGeometry(0.64, 0.64, 0.22, 22), 'balsa', '#e2574c', m + q * w, s.top + 1.3 + h * y + 0.4, -0.4); }
    },
    inside(C, g, s) {
      furnish(g, s, this, 'wall_station', [['stationPump', 2, 0.36], ['stationGauge', 1.6, 0.5, 2.3], ['stationWheel', 1.4, 0.6, 2.2], ['stationFish', 1.7, 0.73], ['stationPipe', 0.95, 0.9], ['stationGauge', 1.3, 0.92, 2.6], ['stationLamp', 1.8, 0.34, -0.05, 'sway'], ['stationLamp', 1.8, 0.8, -0.05, 'sway']],
        [['stationFish', 1.5, 0.94], ['stationWheel', 1.2, 0.7, 1.3]]);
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
    this.def = def; this.k = 0; const K = this.kind = { ...KIND[def.kind] }, { c0, c1, top, way } = def, s = { a: c0, b: c1 + 1, top, way, floor: (x) => level.groundTop(x, top - 0.4), solid: (c, cy) => level.solidCell(c, cy), moves: (c) => /[CcT]/.test(level.map[H - GROUND]?.[c] || '') }, C = carpenter(), tex = K.tex;
    const g = this.group = new THREE.Group(); g.name = 'indoors'; scene.add(g);
    const w = s.b - s.a, h = top - GROUND, m = (s.a + s.b) / 2;
    add(g, w, h + 0.9, 0.12, M(K.back, K.bark ? 'felt' : 'card'), m, GROUND + (h + 0.9) / 2, -1.06);
    add(g, w, 1, 1.9, M(K.side, K.bark ? 'felt' : tex || 'balsa'), m, top + 0.5, 0);
    const side = M(K.side, K.bark ? 'felt' : tex);
    [[c0, way[0]], [c1, way[1]]].forEach(([c, door]) => {
      const part = (y0, y1) => y1 > y0 && add(g, 1, y1 - y0, 1.8, side, c + 0.5, (y0 + y1) / 2, 0);
      if (door === null) part(GROUND, top); else { part(GROUND, door); part(door + DOOR, top); }
    });
    // a tree that is cut open shows its wood: pale inside the bark, with the grain running up it
    if (K.bark) [[c0, way[0]], [c1, way[1]]].forEach(([c, door], q) => (door === null ? [[GROUND, top]] : [[GROUND, door], [door + DOOR, top]]).forEach(([y0, y1]) => {
      if (y1 - y0 < 0.4) return;
      const wave = (x, wide, y, k) => x + wide + 0.05 * Math.sin(y * 1.7 + k * 2 + q), strip = (x, wide, col, z, k) => { const o = new THREE.Shape(), n = Math.ceil((y1 - y0) * 3); o.moveTo(wave(x, -wide, y0, k), y0); for (let i = 1; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; o.lineTo(wave(x, -wide, y, k), y); } for (let i = n; i >= 0; i--) { const y = y0 + (y1 - y0) * i / n; o.lineTo(wave(x, wide, y, k + 0.6), y); } o.closePath(); slab(g, o, 0.03, M(col, 'felt'), z); };
      strip(c + 0.5, 0.33, '#c08a58', 0.91, 0); for (const [k, x] of [0.32, 0.5, 0.69].entries()) strip(c + x, 0.028, '#8f5f3a', 0.945, k);
    }));
    if (tex) { K.inside(C, g, s); K.roof(C, g, s); C.done(g); } else { K.inside(g, s); K.roof(g, s); }
    // a floor to it, wherever there is ground under the grass
    if (!K.bark) { let from = null; for (let c = c0; c <= c1 + 1; c++) { const on = c <= c1 && level.solidCell(c, GROUND - 1) && !/[CcT]/.test(level.map[H - GROUND][c]); if (on && from === null) from = c; if (!on && from !== null) { floorOf(g, from, c, K.floor || '#c98f56'); from = null; } } }
    // the front: all of it but the doorways, which are holes in it
    const f = this.front = new THREE.Group(); f.position.z = 1.02; g.add(f);
    const cut = new THREE.Shape(), D = 1.05;
    cut.moveTo(s.a, GROUND);
    if (way[0] !== null) { if (way[0] > GROUND) { cut.lineTo(s.a, way[0]); } else cut.lineTo(s.a, GROUND); cut.lineTo(s.a + D, way[0]); cut.lineTo(s.a + D, way[0] + DOOR); cut.lineTo(s.a, way[0] + DOOR); }
    cut.lineTo(s.a, top); cut.lineTo(s.b, top);
    if (way[1] !== null) { cut.lineTo(s.b, way[1] + DOOR); cut.lineTo(s.b - D, way[1] + DOOR); cut.lineTo(s.b - D, way[1]); if (way[1] > GROUND) cut.lineTo(s.b, way[1]); }
    if (way[1] !== null && way[1] === GROUND) cut.lineTo(s.b - D, GROUND); else cut.lineTo(s.b, GROUND);
    cut.closePath(); s.shape = cut;
    if (tex) { K.front(C, f, s); C.done(f); } else { slab(f, cut, 0.06, M(K.wall, K.bark ? 'felt' : 'card'), 0); K.front(f, s); }
     let n = 0; f.traverse((o) => { o.renderOrder = 1.5 + n++ * 1e-4; });
    this.mats = new Set(); const own = new Map(); f.traverse((o) => { if (o.isMesh) { if (o.material.__copies) { if (!own.has(o.material)) own.set(o.material, cutCopy(o.material)); o.material = own.get(o.material); } o.userData.noShadow = true; this.mats.add(o.material); o.material.transparent = true; } });     // from the start: a material that turns see-through later has to be made again, and that is a stutter in the doorway
    // the doorways, lit, so that it is somewhere to go and not a hole: light that
    // falls off toward the jambs, between two posts (it was a flat yellow panel)
    for (const [x, y] of [[s.a + 0.5, way[0]], [s.b - 0.5, way[1]]]) if (y !== null) {
      const post = M(PAL.MACHINE, 'balsa'); add(g, 0.98, 0.2, 1.95, post, x, y + DOOR - 0.06, 0.02);
      const l = new THREE.Mesh(new THREE.PlaneGeometry(1, DOOR), light()); l.position.set(x, y + DOOR / 2, -0.95); g.add(l);
    }
    // THE WAY OUT IS UPSTAIRS (he ran to the blank wall at the far end and stood
    // there, in five houses out of six). So: a sign at the wall that sends him back,
    // one where the stairs are, and one at the door. They wave while he is inside.
    this.signs = [];
    if (way[1] > GROUND) for (const [x, y, r] of [[c1 - 0.8, GROUND + 1.9, Math.PI / 2], ...(def.up ? [[def.up, GROUND + 2.7, 0]] : []), [c1 - 0.9, way[1] + 1.9, -Math.PI / 2]]) {
      const q = new THREE.Group(), a = arrowCard(0.8, '#ffffff', '#1f6b3c'); disc(q, 0.66, glow('#f6ecd2', 0.25), 0, 0, 0, 24); disc(q, 0.57, glow('#35a05a', 0.3), 0, 0, 0.02, 24);
      a.rotation.z = r; a.position.z = 0.06; q.add(a); q.position.set(x, y, -0.45); q.userData = { a, r }; g.add(q); this.signs.push(q);
    }
  }

  update(dt, w) {
    const d = this.def, p = w.player, inn = p.x > d.c0 + 0.1 && p.x < d.c1 + 0.9 && p.y < d.top - 0.2;
    if (inn && !this.was) w.audio._noise?.(0.25, 0.05, 900, 0.4);
    this.was = inn; this.k += ((inn ? 1 : 0) - this.k) * Math.min(1, dt * (w.reduced ? 60 : 9));
    if ((inn || this.k > 0.02) && this.kind.loose) for (const b of this.kind.loose) {
      const near = Math.abs(p.x - b.x) < 0.9 && Math.abs(p.vx) > 1 && (b.how === 'sway' ? p.y < b.y : p.y > b.floor - 1 && p.y < b.floor + 2);
      if (b.t < 0 && inn && near) { b.t = 0; b.s = Math.sign(p.vx); if (!w.reduced && b.how === 'hop') w.audio._blip?.(170 + (b.x % 3) * 40, 0.09, 'triangle', 0.12, 1.5); }
      if (b.t < 0) continue; b.t += dt; if (w.reduced) { b.t = -1; continue; }
      if (b.how === 'sway') { b.g.rotation.z = b.s * Math.sin(b.t * 5) * 0.2 * Math.exp(-b.t * 1.1); if (b.t > 4) { b.t = -1; b.g.rotation.z = 0; } continue; }
      const u = Math.min(1, b.t / 0.42), up = Math.sin(u * Math.PI);
      b.g.position.y = b.y + up * 0.62; b.g.rotation.z = b.a + up * 0.2 * b.s; b.g.scale.y = 1 + (u > 0.85 ? -Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.14 : 0); if (b.t > 1.1) b.t = -1;
    }
    if (inn && this.kind.owl) {
      const q = this.kind.owl, dx = p.x - q.x; q.t += dt; const blink = q.t % 3.7 > 3.52; q.open.visible = !blink; q.shut.visible = blink;
      const to = w.reduced ? 0 : Math.max(-0.22, Math.min(0.22, -dx * 0.05)); q.head.rotation.z += (to - q.head.rotation.z) * Math.min(1, dt * 4); q.head.position.x = -q.head.rotation.z * 0.3;
    }
    if (this.kind.saw && !w.reduced) this.kind.saw.rotation.z -= dt * 1.4;
    if (inn && !w.reduced) { this.t = (this.t || 0) + dt; this.signs.forEach((q, k) => { const u = Math.max(0, Math.sin(this.t * 4 - k * 0.8)) * 0.16, { a, r } = q.userData; a.position.x = -Math.sin(r) * u; a.position.y = Math.cos(r) * u; }); }
    const a = 1 - this.k; this.front.visible = a > 0.02;
    if (a === this.shown) return; this.shown = a;
    for (const m of this.mats) { m.opacity = a; m.depthWrite = a > 0.4; }
  }

  debug() { return { type: 'indoors', kind: this.def.kind, in: !!this.was }; }
}

export const LAND = { Hill, Indoors };
