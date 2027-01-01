// EERI: THE CRAFT BOX GANG. New ones to meet in every world (owner, 2026-12-28: "start on more
// enemy types"). Paint pots, buoys, pumpkins and boxes in a pile, a toolbox that snaps, a cloud that
// puffs: card and felt all of them, and all with the same button eyes, so a child who has met one
// knows the next. What they DO is js/foe-events.js; this is only what they are made of.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=144';

const { sin, cos, PI, max, min, abs, pow, atan2 } = Math;
const quiet = (o) => { o.userData.noShadow = true; return o; };
const mats = {}, mat = (c, m = 'card', glow = 0) => (mats[c + m + glow] ??= craftMat(c, m, glow ? { emissive: c, emissiveIntensity: glow } : {}));
const mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
const box = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; };
const tube = (r0, r1, h, n = 28) => new THREE.CylinderGeometry(r0, r1, h, n);
const lathe = (pts, n = 30, a = 0, b = PI * 2) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n, a, b);
/** a round thing with ribs in it: a pumpkin, a shell */
const ribbed = (r, n, deep, squash) => { const g = new THREE.SphereGeometry(r, 48, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = atan2(z, x), k = 1 - deep * pow(abs(cos(a * n / 2)), 5); p.setXYZ(i, x * k, p.getY(i) * squash, z * k); } g.computeVertexNormals(); return g; };

// ---- the face -------------------------------------------------------------------------
const WHITE = '#fffdf4', INK = '#2b2430', BLUSH = '#ff8f86';
const flat = (r, d = 0.035, n = 26) => { const g = tube(r, r, d, n); g.rotateX(PI / 2); return g; };
const arc = (r, t, a = PI, n = 14) => new THREE.TorusGeometry(r, t, 6, n, a);
/** Two felt eyes, two cheeks and a stitched mouth, looking at you. `s` is how big, `gap` how far apart.
 *  `look(x, y)` −1…1, `shut` 0…1, `mood`: smile | oh | cross | flat */
export class Face {
  constructor(parent, s = 1, { gap = 0.17, brow = true, cheeks = true, mouth = -0.2 } = {}) {
    const g = this.g = new THREE.Group(); parent.add(g); this.eyes = []; this.lids = []; this.s = s; const white = mat(WHITE, 'felt', 0.34), ink = mat(INK, 'felt', 0.02), pink = mat(BLUSH, 'felt', 0.16);
    for (const e of [-1, 1]) {
      const o = new THREE.Group(); o.position.set(e * gap * s, 0.04 * s, 0.02); g.add(o); quiet(mesh(o, flat(0.155 * s, 0.02), ink, 0, 0, -0.012)); quiet(mesh(o, flat(0.135 * s, 0.035), white));
      const p = new THREE.Group(); p.position.z = 0.028; o.add(p); quiet(mesh(p, flat(0.075 * s, 0.022), ink)); quiet(mesh(p, flat(0.026 * s, 0.014), white, 0.026 * s, 0.03 * s, 0.016)); this.eyes.push({ o, p });
      const lid = quiet(mesh(g, arc(0.1 * s, 0.021 * s), ink, e * gap * s, 0.07 * s, 0.05)); lid.rotation.z = PI; lid.visible = false; this.lids.push(lid);
      if (brow) { const b = quiet(box(g, 0.2 * s, 0.05 * s, 0.03, ink, e * gap * 1.05 * s, 0.225 * s, 0.045)); (this.brows ??= []).push({ b, e }); }
      if (cheeks) quiet(mesh(g, flat(0.062 * s, 0.016), pink, e * (gap + 0.17) * s, -0.13 * s, 0.018));
    }
    const m = (this.mouths = { smile: arc(0.09 * s, 0.02 * s), cross: arc(0.08 * s, 0.02 * s), flat: new THREE.BoxGeometry(0.15 * s, 0.036 * s, 0.03), oh: flat(0.075 * s, 0.03) });
    for (const k in m) { m[k] = quiet(mesh(g, m[k], ink, 0, mouth * s + (k === 'smile' ? 0.05 * s : k === 'cross' ? -0.05 * s : 0), 0.035)); m[k].visible = k === 'smile'; if (k === 'smile') m[k].rotation.z = PI; }
    this.mood_ = 'smile'; this.shut = 0;
  }
  mood(k) { if (k === this.mood_) return; this.mouths[this.mood_].visible = false; this.mouths[k].visible = true; this.mood_ = k; }
  look(x, y) { for (const { p } of this.eyes) { p.position.x = max(-1, min(1, x)) * 0.05 * this.s; p.position.y = max(-1, min(1, y)) * 0.045 * this.s; } }
  /** `shut`: eyes closed, `frown`: −1 kind … 1 cross */
  set(shut, frown = 0) {
    const c = shut > 0.6; this.eyes.forEach(({ o }) => { o.visible = !c; o.scale.y = max(0.1, 1 - shut); }); this.lids.forEach((l) => { l.visible = c; });
    for (const { b, e } of this.brows || []) { b.rotation.z = e * frown * 0.42; b.position.y = (0.235 - max(0, frown) * 0.045) * this.s; b.visible = !c; }
  }
}

// ---- what is in a pile ----------------------------------------------------------------
// every one: its feet at y = 0, `h` high, and a face on the front of it
const PAINT = ['#e2463b', '#f5b92e', '#3f8fd6'], TYRE = ['#e8503f', '#f7c531', '#3d9be0'], CARD = ['#d9a263', '#e6b67a', '#cf9552'];
const PIECES = {
  groundworks(g, k, top) {                                                       // paint pots, and they have run over
    const c = PAINT[k % 3], tin = mat('#e8e6e0', 'card', 0.05), wet = mat(c, 'felt', 0.12); mesh(g, tube(0.52, 0.5, 0.58), tin, 0, 0.29); mesh(g, tube(0.532, 0.516, 0.36), wet, 0, 0.27); for (const y of [0.03, 0.56]) { const t = mesh(g, new THREE.TorusGeometry(0.52, 0.036, 8, 32), tin, 0, y); t.rotation.x = PI / 2; }
    mesh(g, tube(0.48, 0.48, 0.04), wet, 0, 0.58); for (const [a, h] of [[-0.9, 0.2], [-0.35, 0.12], [0.75, 0.26], [1.15, 0.13], [2.6, 0.2], [-2.3, 0.24]]) { const d = quiet(mesh(g, new THREE.CapsuleGeometry(0.052, h, 4, 10), wet, sin(a) * 0.535, 0.55 - h / 2, cos(a) * 0.535)); d.scale.z = 0.5; }
    if (top) { const b = new THREE.Group(); b.position.set(0.2, 0.58, -0.05); b.rotation.z = -0.5; g.add(b); box(b, 0.1, 0.62, 0.07, mat('#c98a4b', 'balsa'), 0, 0.3); box(b, 0.24, 0.12, 0.09, tin, 0, 0.62); box(b, 0.22, 0.2, 0.08, mat('#fff1cf', 'felt'), 0, 0.77); box(b, 0.22, 0.1, 0.085, wet, 0, 0.85); }
    return { h: 0.6, z: 0.535, y: 0.28 };
  },
  pipeworks(g, k, top) {                                                         // buoys, red and white, with a rope round them
    const pro = [[0, 0], [0.42, 0.01], [0.54, 0.12], [0.56, 0.3], [0.54, 0.47], [0.42, 0.59], [0, 0.6]], a = mat(k % 2 ? '#ff8f2e' : '#ea4b43', 'felt', 0.1), b = mat('#fff6e6', 'felt', 0.12); for (let i = 0; i < 6; i++) mesh(g, lathe(pro, 6, i * PI / 3 - PI / 6 * 3, PI / 3), i % 2 ? b : a);
    const rope = mesh(g, new THREE.TorusGeometry(0.57, 0.03, 8, 40), mat('#f2dfae', 'felt'), 0, 0.09); rope.rotation.x = PI / 2;
    if (top) { box(g, 0.07, 0.75, 0.07, mat('#8d99a6'), 0, 0.95); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(0.48, -0.17); f.lineTo(0, -0.34); this.flag = quiet(mesh(g, new THREE.ShapeGeometry(f), craftMat('#ffd23f', 'felt', { side: THREE.DoubleSide, emissive: '#ffd23f', emissiveIntensity: 0.15 }), 0.03, 1.32)); }
    return { h: 0.58, z: 0.565, y: 0.32 };
  },
  farm(g, k, top) {                                                              // pumpkins
    mesh(g, ribbed(0.56, 8, 0.13, 0.62), mat(['#ef8425', '#f7a035', '#e8702a'][k % 3], 'felt', 0.1), 0, 0.31); const green = mat('#5f9440', 'felt', 0.05);
    if (top) { const s = mesh(g, tube(0.055, 0.1, 0.26, 8), green, 0.02, 0.72); s.rotation.z = -0.3; for (const e of [-1, 1]) { const l = quiet(mesh(g, new THREE.SphereGeometry(0.2, 12, 8), green, e * 0.22, 0.63, 0.06)); l.scale.set(1, 0.16, 0.6); l.rotation.z = -e * 0.25; } const c = quiet(mesh(g, arc(0.12, 0.022, PI * 1.5, 18), green, 0.24, 0.74, 0.05)); c.rotation.z = 0.6; }
    return { h: 0.6, z: 0.55, y: 0.33 };
  },
  grove(g, k, top) {                                                             // slices of a birch, a leaf on top
    const bark = mat(k % 2 ? '#b98352' : '#f1e7d6', k % 2 ? 'balsa' : 'card', 0.06), ring = mat('#f0cf96', 'balsa'), dark = mat(k % 2 ? '#7a5233' : '#4d443d'); mesh(g, tube(0.54, 0.55, 0.56, 24), bark, 0, 0.29); mesh(g, tube(0.49, 0.49, 0.045), ring, 0, 0.575); for (const r of [0.34, 0.18]) { const t = quiet(mesh(g, new THREE.TorusGeometry(r, 0.014, 5, 26), mat('#c99b62'), 0, 0.6)); t.rotation.x = PI / 2; }
    for (const [a, y, w] of [[-1.05, 0.44, 0.16], [1.0, 0.12, 0.2], [-0.85, 0.1, 0.12], [1.2, 0.42, 0.12], [2.4, 0.3, 0.2], [-2.2, 0.36, 0.2]]) { const d = quiet(box(g, w, 0.035, 0.03, dark, sin(a) * 0.545, y, cos(a) * 0.545)); d.rotation.y = a; }
    if (top) { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.34, 0.1, 0.34, 0.42, 0, 0.66); s.bezierCurveTo(-0.34, 0.42, -0.34, 0.1, 0, 0); for (const [r, c] of [[-0.75, '#7fbf49'], [0.35, '#5fa63f']]) { const l = quiet(mesh(g, new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), mat(c, 'felt', 0.08), 0, 0.58, 0.05)); l.rotation.z = r; } }
    return { h: 0.6, z: 0.555, y: 0.3 };
  },
  nightshift(g, k, top) {                                                        // parcels
    const c = mat(CARD[k % 3], 'card', 0.12), tape = mat('#fbe7b4', 'card', 0.1), w = [1.02, 0.92, 0.84][k % 3], b = box(g, w, 0.58, 0.86, c, 0, 0.29); b.rotation.y = [0.1, -0.14, 0.06][k % 3]; const t = quiet(box(b, 0.17, 0.592, 0.872, tape)); t.position.x = -w * 0.3;
    if (top) { const red = mat('#ff6a5c', 'felt', 0.14); for (const e of [-1, 1]) { const l = quiet(mesh(g, new THREE.TorusGeometry(0.15, 0.055, 8, 20), red, e * 0.17, 0.68, 0.1)); l.scale.y = 0.72; l.rotation.z = e * 0.5; } quiet(mesh(g, new THREE.SphereGeometry(0.085, 12, 8), red, 0, 0.64, 0.12)); }
    return { h: 0.58, z: 0.455, y: 0.3 };
  },
  yard(g, k, top) {                                                              // playground tyres, painted
    const c = mat(TYRE[k % 3], 'felt', 0.1), pro = [[0.26, 0.06], [0.42, 0.01], [0.54, 0.1], [0.565, 0.3], [0.54, 0.5], [0.42, 0.59], [0.26, 0.54]]; mesh(g, lathe(pro), c); mesh(g, tube(0.27, 0.27, 0.4), mat('#39313a'), 0, 0.28); const tread = mat(['#b9382c', '#d79f17', '#2a78b8'][k % 3], 'felt');
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; if (cos(a) > 0.35) continue; const d = quiet(box(g, 0.09, 0.34, 0.05, tread, sin(a) * 0.565, 0.3, cos(a) * 0.565)); d.rotation.y = a; }
    if (top) { const o = mat('#ff7a2a', 'felt', 0.14); mesh(g, tube(0.05, 0.25, 0.62, 20), o, 0, 0.88); mesh(g, tube(0.115, 0.165, 0.16, 20), mat('#fff8ea', 'felt', 0.12), 0, 0.92); box(g, 0.62, 0.05, 0.62, o, 0, 0.58); }
    return { h: 0.59, z: 0.57, y: 0.3 };
  },
};
/** one of a pile: `k` is which, from the bottom, `top` has the hat on */
export function pilePiece(world, k, top) {
  const g = new THREE.Group(), it = {}, q = (PIECES[world] || PIECES.groundworks).call(it, g, k, top), face = new Face(g, 1, { gap: 0.17 }); face.g.position.set(0, q.y, q.z); return { g, face, h: q.h, flag: it.flag };
}

// ---- the snapper ----------------------------------------------------------------------
const TOOTH = (() => { let g; return () => (g ??= (() => { const s = new THREE.Shape(); s.moveTo(-0.11, 0); s.lineTo(0.11, 0); s.lineTo(0, 0.19); const e = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }); return e; })()); })();
const LOOK = {                                                                    // body, trim, tongue
  groundworks: ['#de3f33', '#f3ede0'], pipeworks: ['#c98bf2', '#ffe3f1'], farm: ['#d9a45c', '#fff3dc'], grove: ['#9a6a42', '#6fae48'], nightshift: ['#2f9c93', '#f0b45a'], yard: ['#f6c02d', '#3a3540'],
};
export const JAW = { w: 1.72, base: 0.5, lid: 0.42, d: 1.0 };
/** Its middle at x = 0, its feet at y = 0, the hinge at its right end, so it opens to the left: that is where he comes from.
 *  `open(0…1)`. The mouth is felt, and the teeth are as sharp as felt is */
export function snapJaw(world) {
  const [c, trim] = LOOK[world] || LOOK.groundworks, g = new THREE.Group(), lid = new THREE.Group(), { w, base, d } = JAW, body = mat(c, world === 'farm' || world === 'grove' ? 'balsa' : 'felt', 0.08), edge = mat(trim, 'felt', 0.1), red = mat('#8e2333', 'felt', 0.08), white = mat(WHITE, 'felt', 0.3);
  lid.position.set(w / 2, base, 0); g.add(lid); const L = new THREE.Group(); L.position.x = -w / 2; lid.add(L);      // the lid's own middle
  if (world === 'pipeworks') {                                                    // a clam
    const half = (up) => { const o = new THREE.SphereGeometry(1, 44, 12, 0, PI * 2, 0, PI / 2), p = o.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = atan2(z, x - 1.05), k = 1 + 0.06 * cos(a * 26); p.setXYZ(i, x * w * 0.54 * k, y * (up ? 0.66 : -0.54) * (1 + 0.09 * cos(a * 26)), z * d * 0.62 * k); } if (!up) { const q = o.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; } o.computeVertexNormals(); return o; };
    mesh(g, half(false), body, 0, base + 0.02); mesh(L, half(true), body, 0, 0); for (const [o, y] of [[g, base + 0.015], [L, 0.01]]) { const r = mesh(o, tube(1, 1, 0.05, 40), edge, 0, y); r.scale.set(w * 0.53, 1, d * 0.6); }
  } else if (world === 'grove') {                                                 // a stump with a mossy lid
    mesh(g, tube(0.83, 0.92, base, 26), body, 0, base / 2); for (const [x, s] of [[-0.75, 1], [0.8, -1]]) { const r = mesh(g, new THREE.SphereGeometry(0.26, 12, 8), body, x, 0.08, 0.25); r.scale.set(1.35, 0.55, 0.9); r.rotation.z = s * 0.2; }
    mesh(L, tube(0.86, 0.86, 0.14, 26), body, 0, 0.07); const top = mesh(L, new THREE.SphereGeometry(0.93, 30, 10, 0, PI * 2, 0, PI / 2), edge, 0, 0.12); top.scale.y = 0.36; for (const [x, z, s] of [[0.5, 0.35, 1], [0.24, 0.55, 0.7]]) { quiet(mesh(L, tube(0.06 * s, 0.07 * s, 0.24 * s, 10), mat('#fff1da', 'felt'), x, 0.42, z - 0.2)); const cap = mesh(L, new THREE.SphereGeometry(0.17 * s, 16, 8, 0, PI * 2, 0, PI / 2), mat('#e8503f', 'felt', 0.1), x, 0.42 + 0.1 * s, z - 0.2); cap.scale.y = 0.8; }
  } else {
    box(g, w, base, d, body, 0, base / 2); box(L, w + 0.06, JAW.lid, d + 0.06, body, 0, JAW.lid / 2);
    if (world === 'groundworks' || world === 'yard') {                            // a toolbox: a steel edge, two latches, a handle
      box(g, w + 0.04, 0.09, d + 0.04, edge, 0, 0.05); box(L, w + 0.1, 0.08, d + 0.1, edge, 0, 0.05); if (world === 'yard') for (let k = 0; k < 5; k++) { const s = quiet(box(g, 0.13, 0.4, 0.02, edge, -0.62 + k * 0.31, 0.27, d / 2 + 0.012)); s.rotation.z = -0.5; s.scale.y = 0.82; }
      const steel = mat(world === 'yard' ? '#3a3540' : '#c7ced4', 'card', 0.05); for (const e of [-1, 1]) box(L, 0.09, 0.26, 0.12, steel, e * 0.36, JAW.lid + 0.12); box(L, 0.86, 0.12, 0.16, mat('#3a3540', 'felt'), 0, JAW.lid + 0.28);
    } else if (world === 'farm') {                                                // a picnic basket with the cloth hanging out
      const dark = mat('#a8742f', 'balsa'); for (let k = 0; k < 3; k++) box(g, w + 0.05, 0.05, d + 0.05, dark, 0, 0.1 + k * 0.16); for (let k = 0; k < 9; k++) quiet(box(g, 0.05, base - 0.04, 0.03, dark, -0.76 + k * 0.19, base / 2, d / 2 + 0.028)); for (let k = 0; k < 2; k++) box(L, w + 0.1, 0.05, d + 0.1, dark, 0, 0.1 + k * 0.2);
      for (let k = 0; k < 7; k++) for (let j = 0; j < 2; j++) quiet(box(g, 0.165, 0.13, 0.02, (k + j) % 2 ? mat('#e2463b', 'felt', 0.1) : white, -0.5 + k * 0.165, base - 0.06 - j * 0.13, d / 2 + 0.055)); const h = mesh(L, new THREE.TorusGeometry(0.5, 0.05, 8, 24, PI), dark, 0, JAW.lid - 0.02); h.scale.y = 0.75;
    } else {                                                                      // a suitcase that has been places
      for (const [o, y, hh] of [[g, base / 2, base], [L, JAW.lid / 2, JAW.lid]]) for (const e of [-1, 1]) box(o, 0.16, hh + 0.02, d + 0.08, edge, e * (w / 2 - 0.06), y); const h = mesh(L, new THREE.TorusGeometry(0.24, 0.055, 8, 20, PI), edge, 0, JAW.lid); h.scale.y = 0.8;
      const s1 = quiet(mesh(g, flat(0.13, 0.02), mat('#ffd23f', 'felt', 0.15), -0.42, 0.24, d / 2 + 0.01)); s1.rotation.z = 0.3; const s2 = quiet(box(g, 0.3, 0.2, 0.02, mat('#ff7a6a', 'felt', 0.15), 0.34, 0.24, d / 2 + 0.01)); s2.rotation.z = -0.2; quiet(box(g, 0.18, 0.05, 0.02, white, 0.34, 0.24, d / 2 + 0.024)).rotation.z = -0.2;
    }
  }
  // the inside of it: only seen when it opens
  const inn = new THREE.Group(); g.add(inn); const k = world === 'pipeworks' || world === 'grove' ? 0.84 : 0.97; quiet(box(inn, w * k * 0.95, 0.03, d * k * 0.84, red, 0, base + 0.035)); quiet(box(L, w * k * 0.95, 0.03, d * k * 0.84, red, 0, -0.012));
  const tongue = new THREE.Group(); tongue.position.set(0.3, base + 0.06, 0); inn.add(tongue); const t = mesh(tongue, new THREE.SphereGeometry(0.34, 18, 10), mat('#ff7f8f', 'felt', 0.14), -0.42, 0.02); t.scale.set(1.75, 0.3, 0.86);
  const teeth = (o, y, up, zz) => { for (let i = 0; i < 6; i++) { const q = quiet(mesh(o, TOOTH(), white, -w * k / 2 + 0.14 + i * 0.26, y, zz)); q.rotation.z = up ? 0 : PI; if (!up) q.position.x += 0.13; } for (let i = 0; i < 3; i++) { const q = quiet(mesh(o, TOOTH(), white, -w * k / 2 + 0.03, y, -0.26 + i * 0.26)); q.rotation.y = -PI / 2; if (!up) q.rotation.z = PI; } }, zz = d * k / 2 - (k < 0.9 ? 0.16 : 0.1);
  teeth(inn, base + 0.03, true, zz); teeth(L, -0.02, false, zz); inn.visible = false; const lt = L.children.slice(-10);
  const face = new Face(L, 1.18, { gap: 0.2, cheeks: true, mouth: -0.4 }); face.g.position.set(-0.24, world === 'grove' ? 0.29 : world === 'pipeworks' ? 0.27 : 0.23, world === 'grove' ? 0.82 : world === 'pipeworks' ? 0.6 : d / 2 + 0.05); if (world === 'pipeworks') face.g.rotation.x = -0.35; for (const m in face.mouths) face.mouths[m].material = mat(INK, 'felt', 0.02), face.mouths[m].scale.setScalar(0.001);
  return { g, lid, face, tongue, open(k) { lid.rotation.z = -k * 1.02; inn.visible = k > 0.02; for (const o of lt) o.visible = k > 0.02; } };
}

// ---- the cloud that puffs --------------------------------------------------------------
const SKYS = { groundworks: ['#fffaf0', '#d5e8f4', '#ff7d4d'], pipeworks: ['#eefcff', '#a9dcec', '#ffb52e'], farm: ['#fff8ee', '#ffd9b8', '#e2463b'], grove: ['#f7fbef', '#c4dfc4', '#f0a52e'], nightshift: ['#aab4ee', '#6a74bd', '#ffd23f'], yard: ['#fffaf0', '#cfe0ee', '#ff8f2e'] };
const cloudGeo = (() => { const made = {}; return (k, d) => (made[k + '/' + d] ??= (() => { const s = new THREE.Shape(); const B = [[-0.78, -0.18, 0.4], [-0.42, 0.26, 0.46], [0.16, 0.42, 0.5], [0.66, 0.1, 0.44], [0.5, -0.3, 0.34], [0, -0.34, 0.36], [-0.44, -0.36, 0.32]], n = 90, pts = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, cx = cos(a), cy = sin(a); let r = 0.4; for (const [x, y, q] of B) { const t = x * cx + y * cy, m = q * q - (x * x + y * y - t * t); if (m > 0) r = max(r, t + Math.sqrt(m)); } pts.push(new THREE.Vector2(cx * r * k, cy * r * k)); } s.setFromPoints(pts); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 8 }); })()); })();
/** Hanging in the middle of itself, facing left: its mouth is at (−1, −0.1). `puff(k)`: 0 empty … 1 full to bursting */
export function puffCloud(world) {
  const [a, b, c] = SKYS[world] || SKYS.groundworks, g = new THREE.Group(), it = new THREE.Group(); g.add(it); mesh(it, cloudGeo(1.12, 0.12), mat(b, 'felt', 0.12), 0.05, 0.04, -0.3); mesh(it, cloudGeo(0.98, 0.2), mat(a, 'felt', 0.2), 0, 0, -0.1);
  const face = new Face(it, 1.35, { gap: 0.2, cheeks: false }); face.g.position.set(-0.32, 0.18, 0.18); for (const m in face.mouths) face.mouths[m].scale.setScalar(0.001);
  const cheeks = [[-0.62, -0.17], [0.08, -0.2]].map(([x, y]) => { const o = mesh(it, new THREE.SphereGeometry(0.2, 20, 12), mat(BLUSH, 'felt', 0.18), x, y, 0.16); o.scale.z = 0.45; return o; });
  const lips = new THREE.Group(); lips.position.set(-0.3, -0.27, 0.2); it.add(lips); quiet(mesh(lips, new THREE.TorusGeometry(0.085, 0.04, 10, 22), mat('#e8615c', 'felt', 0.12))); quiet(mesh(lips, flat(0.075, 0.02), mat(INK, 'felt', 0.02), 0, 0, -0.01));
  // a scarf, so there is something to flap
  const wool = mat(c, 'felt', 0.12), band = quiet(mesh(it, new THREE.TorusGeometry(1.5, 0.085, 8, 26, 0.86), wool, 0.02, 0.98, 0.17)); band.rotation.z = -PI / 2 - 0.43; band.scale.z = 0.7; const scarf = new THREE.Group(); scarf.position.set(0.52, -0.42, 0.2); it.add(scarf); quiet(mesh(scarf, new THREE.SphereGeometry(0.12, 12, 8), wool));
  const tails = [0, 1].map((k) => { const t = new THREE.Group(); t.position.set(0.04, 0, k * 0.03); scarf.add(t); quiet(box(t, 0.56, 0.16, 0.04, wool, 0.28, 0)); quiet(box(t, 0.07, 0.165, 0.045, mat(WHITE, 'felt', 0.12), 0.42, 0)); for (let j = 0; j < 3; j++) quiet(box(t, 0.1, 0.035, 0.03, mat(WHITE, 'felt', 0.12), 0.6, -0.055 + j * 0.055)); t.rotation.z = -0.5 + k * 0.35; return t; });
  return { g, it, face, lips, cheeks, tails, puff(k, blow = 0) { const s = 1 + k * 0.2 - blow * 0.06; it.scale.set(s, 1 + k * 0.13 - blow * 0.05, s); for (const o of cheeks) o.scale.set(0.85 + k * 0.42, 0.85 + k * 0.42, 0.45 + k * 0.6); lips.scale.setScalar(0.8 + blow * 0.75 - k * 0.15); } };
}
