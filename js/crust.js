// EERI: THE CUT FACE OF THE GROUND. A third of every picture is the earth under the road,
// and it was four near browns with a photograph of torn card between them (owner,
// 2026-12-28: "get closer to Yoshi's Crafted World"). It is a stack of craft paper now:
// each layer its own colour, its own print, its lower edge cut by hand, hanging over the
// next one down with its raw edge showing and a shadow under it. No picture files: the
// prints are drawn here, once.
//
// One mesh for a whole level per layer and part, so a level is about thirty of these.
import * as THREE from 'three';
import { mix, PAL } from './palette.js?v=114';
import { craftMat } from './craft.js?v=114';

// from the grass down: [what it is made of, the print on it, how much of the print you see,
// how its lower edge is cut]. The colours are js/ground.js's
const LAYERS = {
  groundworks: [['card', 'flute', 0.16, 'wave'], ['felt', 'stitch', 0.7, 'wave'], ['card', 'dots', 0.24, 'zig'], ['felt', 'stitch', 0.55, 'wave'], ['card', 'chevron', 0.16, 'wave'], ['card', 'dots', 0.12, 'wave']],
  pipeworks:   [['card', 'flute', 0.16, 'wave'], ['felt', 'waves', 0.4, 'scallop'], ['card', 'dots', 0.24, 'wave'], ['felt', 'stitch', 0.55, 'scallop'], ['card', 'waves', 0.2, 'wave'], ['card', 'dots', 0.12, 'wave']],
  grove:       [['felt', 'stitch', 0.6, 'scallop'], ['card', 'leaf', 0.24, 'wave'], ['felt', 'stitch', 0.5, 'scallop'], ['card', 'dots', 0.18, 'wave'], ['felt', 'leaf', 0.16, 'wave'], ['card', 'dots', 0.12, 'wave']],
  farm:        [['card', 'flute', 0.16, 'wave'], ['felt', 'stitch', 0.7, 'scallop'], ['card', 'check', 0.16, 'wave'], ['felt', 'stitch', 0.55, 'scallop'], ['card', 'leaf', 0.16, 'wave'], ['card', 'dots', 0.12, 'wave']],
  yard:        [['card', 'dots', 0.18, 'step'], ['card', 'chevron', 0.24, 'step'], ['felt', 'stitch', 0.7, 'step'], ['card', 'flute', 0.18, 'step'], ['card', 'dots', 0.16, 'step'], ['card', 'chevron', 0.12, 'step']],
  nightshift:  [['felt', 'stitch', 0.5, 'wave'], ['card', 'stars', 0.5, 'scallop'], ['felt', 'stitch', 0.4, 'wave'], ['card', 'stars', 0.4, 'scallop'], ['card', 'dots', 0.14, 'wave'], ['card', 'stars', 0.24, 'wave']],
};
const styleOf = (world) => LAYERS[world] || LAYERS.groundworks;

// ---- the prints: white on nothing, two tiles wide and one high, dyed by the layer --------
const PRINT = {
  flute: (g) => { for (let x = 4; x < 256; x += 16) g.fillRect(x, 0, 6, 128); },
  dots: (g) => { for (const [x, y] of [[32, 34], [96, 34], [160, 34], [224, 34], [0, 94], [64, 94], [128, 94], [192, 94], [256, 94]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } },
  stitch: (g) => { g.lineCap = 'round'; g.lineWidth = 7; for (let x = 16; x < 256; x += 32) { g.beginPath(); g.moveTo(x - 8, 100); g.lineTo(x + 8, 100); g.stroke(); } },
  chevron: (g) => { g.lineWidth = 13; g.lineJoin = 'miter'; for (const y of [40, 100]) { g.beginPath(); for (let x = -32; x <= 288; x += 32) g.lineTo(x, y + ((x / 32) & 1 ? -14 : 14)); g.stroke(); } },
  waves: (g) => { g.lineWidth = 9; g.lineCap = 'round'; for (const y of [38, 94]) { g.beginPath(); for (let x = -4; x <= 260; x += 4) g.lineTo(x, y + Math.sin(x / 256 * Math.PI * 8) * 9); g.stroke(); } },
  check: (g) => { for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 14, 128); for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 256, 14); },
  leaf: (g) => { for (const [x, y, a] of [[40, 36, 0.6], [168, 36, -0.6], [104, 94, -0.5], [232, 94, 0.5]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, -20, 22, 0); g.quadraticCurveTo(0, 20, -22, 0); g.fill(); g.restore(); } },
  stars: (g) => { for (const [x, y, r] of [[34, 40, 13], [120, 84, 10], [178, 34, 9], [226, 92, 13]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? r * 0.45 : r, t = k * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.fill(); } },
};
const prints = new Map();
function printTex(name) {
  if (!prints.has(name)) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#ffffff'; PRINT[name](g);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; prints.set(name, t);
  }
  return prints.get(name);
}

// ---- the cut: how far the lower edge hangs below its line, at x --------------------------
const fract = (x) => x - Math.floor(x);
const CUT = {
  wave: (x, k) => 0.17 + 0.075 * Math.sin(x * 1.7 + k * 2.1) + 0.04 * Math.sin(x * 4.1 + k),
  scallop: (x, k) => 0.08 + 0.2 * Math.sqrt(Math.max(0, 1 - (fract(x / 0.95 + k * 0.37) * 2 - 1) ** 2)),
  zig: (x, k) => 0.09 + 0.2 * (1 - Math.abs(fract(x / 0.8 + k * 0.31) * 2 - 1)),
  step: (x, k) => (fract(x / 2.4 + k * 0.4) < 0.5 ? 0.1 : 0.22),
};
/** Where the sheet over line `k` (0 = under the top layer) ends, in tiles below the line. */
export const hang = (world, k, x) => CUT[(styleOf(world)[k] || styleOf(world)[0])[3]](x, k);

/** Strips between two curves, all in one mesh. runs: [[x0, x1], …], hi/lo: (x) => y */
function strips(runs, hi, lo, fine, uv) {
  const pos = [], tex = [], idx = [], nor = [];
  for (const [x0, x1] of runs) {
    const n = Math.max(1, Math.ceil((x1 - x0) * fine)), at = pos.length / 3;
    for (let k = 0; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n;
      for (const y of [hi(x), lo(x)]) { pos.push(x, y, 0); nor.push(0, 0, 1); tex.push(x * uv[0], y * uv[1]); }
      if (k < n) { const a = at + k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(idx);
  return g;
}

const lay = (into, geo, m, z, name) => { const o = new THREE.Mesh(geo, m); o.position.z = z; o.name = name; o.userData.staged = true; o.receiveShadow = m.isMeshLambertMaterial && !m.transparent; into.add(o); return o; };
const shade = () => new THREE.MeshBasicMaterial({ color: PAL.INK, transparent: true, opacity: 0.2, depthWrite: false });
/** the raw edge of a layer of this colour: the inside of the card, which is paler */
const raw = (world, colour) => mix(colour, world === 'nightshift' ? '#a9b4e6' : '#fff1d6', world === 'nightshift' ? 0.32 : 0.5);

/** The print on a layer, from `lo` to `hi`. */
export function printOn(into, world, k, colour, runs, hi, lo, z, fine = 0.5) {
  const [, name, seen] = styleOf(world)[k] || styleOf(world)[0]; if (!name || !runs.length) return null;
  const m = new THREE.MeshLambertMaterial({ map: printTex(name), color: mix(colour, world === 'nightshift' ? '#c9d0ff' : '#fff6e0', 0.72), transparent: true, opacity: seen, depthWrite: false });
  return lay(into, strips(runs, hi, lo, fine, [0.5, 1]), m, z, 'crust:print');
}

/** One layer's lower edge: its shadow, its raw edge and its face, over the layer below. */
export function sheet(into, world, k, colour, runs, hi, lo, z) {
  if (!runs.length) return;
  const stuff = (styleOf(world)[k] || styleOf(world)[0])[0], m = craftMat(colour, stuff);
  lay(into, strips(runs, hi, (x) => lo(x - 0.07) - 0.15, 8, [1, 1]), shade(), z - 0.0024, 'crust:shade');
  lay(into, strips(runs, hi, (x) => lo(x) - 0.055, 8, [1, 1]), craftMat(raw(world, colour), 'card'), z - 0.0012, 'crust:edge');
  lay(into, strips(runs, hi, lo, 8, [m.__craft, m.__craftV ?? m.__craft]), m, z, 'crust:sheet');
}

/** What the boxes behind a layer are made of. */
export const stuffOf = (world, k) => (styleOf(world)[k] || styleOf(world)[0])[0];
