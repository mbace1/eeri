// EERI: THE FARM'S PUPPETS. Felt animals cut from the approved sheets, joined with
// brass pins: a body, a head on a pin, legs that swing, a tail that wags.
// The rectangles come from art-src/tools/build-farm-cast.py; pins are read off the art.
import * as THREE from 'three';
import { cutMat, craftMat } from './craft.js?v=79';

export const CAST = {
  egg: [591, 718, 118, 144], henBody: [8, 517, 232, 193], henHead: [707, 8, 190, 207], henLeg: [335, 718, 82, 144], henTail: [425, 718, 158, 144], henTalk: [8, 302, 196, 207], henWink: [212, 302, 193, 204],
  pigBody: [393, 8, 306, 243], pigHead: [487, 517, 227, 189], pigLeg: [253, 718, 74, 178], pigTail: [871, 718, 132, 91], pigTalk: [8, 718, 237, 189], pigWink: [722, 517, 230, 189],
  sheepBody: [8, 8, 377, 286], sheepHead: [248, 517, 231, 190], sheepLeg: [413, 302, 80, 195], sheepTail: [8, 915, 98, 76], sheepTalk: [740, 302, 235, 194], sheepWink: [501, 302, 231, 194], wool: [717, 718, 146, 115],
};
export const KITBOX = {
  bale: [8, 8, 403, 409], bigdoor: [568, 425, 275, 230], chimney: [419, 8, 185, 269], door: [400, 425, 160, 235], flowers: [8, 906, 246, 176], gable: [8, 425, 384, 244], gingham: [642, 677, 213, 202], hay: [670, 1090, 162, 168], loft: [840, 1090, 143, 157],
  mud0: [8, 677, 226, 221], mud1: [8, 1272, 250, 125], picEeri: [262, 906, 214, 176], picFish: [484, 906, 214, 176], picRainbow: [450, 1090, 212, 174], picSheep: [8, 1090, 212, 174], picSun: [228, 1090, 214, 174], picTractor: [706, 906, 212, 174], porch: [612, 8, 286, 246], rooster: [242, 677, 171, 218], window: [421, 677, 213, 202],
};
// World 3's trees, off art-src/tools/build-trees.py
export const TREES = { birch: [8, 8, 453, 385], wood: [469, 8, 110, 310], cap: [8, 401, 443, 176], capMid: [459, 401, 443, 176], capDark: [8, 585, 443, 176] };
const MOSS = { lump: [8, 8, 162, 265], moss: [178, 8, 276, 248], hang: [462, 8, 156, 234], toad: [626, 8, 161, 168], shelf: [795, 8, 216, 156], drip: [8, 281, 338, 113], leaves: [354, 281, 230, 107], pair: [592, 281, 126, 101] };
const SHEET = { bigtree: [MOSS, 1024, 512], trees: [TREES, 1024, 1024], farm_cast: [CAST, 1024, 1024], farm_kit: [KITBOX, 1024, 2048] };

/** one piece as a flat shape `w` wide, its pin (px, py: shares of it, from the top left) at the origin */
export function pieceGeo(sheet, name, w, px = 0.5, py = 0.5, h = 0) {
  const [T, W, H] = SHEET[sheet], [x, y, a, b] = T[name]; h = h || w * b / a;
  const g = new THREE.PlaneGeometry(w, h); g.translate(w * (0.5 - px), h * (py - 0.5), 0);
  const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * a) / W, 1 - (y + (1 - u.getY(i)) * b) / H);
  return g;
}
const mats = {};
const BACK = { bigtree: '#33201a', trees: '#3d4a2c' };
const mat = (sheet, back) => (mats[sheet + !!back] ??= cutMat(sheet, back ? { color: BACK[sheet] || '#a5805c' } : {}));
/** …and as a cut-out: the picture, and the edge of the card it is glued to */
export function piece(sheet, name, w, px, py, h) {
  const g = new THREE.Group(), geo = pieceGeo(sheet, name, w, px, py, h);
  const f = new THREE.Mesh(geo, mat(sheet)), b = new THREE.Mesh(geo, mat(sheet, true)); b.position.set(0.015, -0.02, -0.05);
  f.userData.noShadow = b.userData.noShadow = true; g.add(b, f); return g;
}

/** A head of felt leaves, `r` round: caps laid like roof tiles, the lowest at the back.
 *  Gives back every cap with where it hangs, for whoever wants to shake them. */
export function leafage(g, r, extra = []) {
  return [['capDark', 0, -0.62, 1.5, 0, -0.5], ['capDark', -0.72, -0.42, 1.35, 0.42, -0.46], ['capDark', 0.74, -0.4, 1.35, -0.4, -0.45], ['capMid', 0.06, -0.3, 1.5, -0.06, -0.38], ['capMid', -0.66, -0.02, 1.35, 0.36, -0.32], ['capMid', 0.68, 0.02, 1.35, -0.36, -0.31],
    ['capDark', 0, 0.12, 1.6, 0.04, -0.27], ['cap', -0.36, 0.34, 1.25, 0.22, -0.18], ['cap', 0.4, 0.36, 1.2, -0.24, -0.16], ['cap', 0.02, 0.62, 1.15, 0, -0.08], ...extra].map(([n, x, y, w, a, z], k) => {
    const o = piece('trees', n, w * r, 0.5, 0.5, w * r * 0.44); o.position.set(x * r, y * r, z); o.rotation.z = a; if (k % 2) o.scale.x = -1; g.add(o); return { one: o, x: x * r, y: y * r, k: 1 + z };
  });
}

// [piece, width, the pin on it, where that pin sits on the body], in shares of the body's width, facing right
const BUILD = {
  sheep: { body: 1.9, leg: 0.95, tall: 1.25, head: ['Head', 0.58, 0.34, 0.73, 0.39, 0.07], tail: ['Tail', 0.25, 0.71, 0.43, -0.4, 0.05], legs: [0.155, 0.57, 0.18, [-0.27, 0.24], -0.27], foot: 0.66 },
  hen: { body: 0.82, head: ['Head', 0.6, 0.18, 0.65, 0.35, 0.09], tail: ['Tail', 0.42, 0.86, 0.49, -0.4, 0.05], legs: [0.21, 0.46, 0.17, [-0.2, 0.26], -0.3], foot: 0.6 },
  pig: { body: 1.02, head: ['Head', 0.68, 0.19, 0.68, 0.36, 0.05], tail: ['Tail', 0.32, 0.83, 0.58, -0.45, 0.02], legs: [0.16, 0.51, 0.18, [-0.26, 0.28], -0.25], foot: 0.565 },
};

export class Puppet {
  /** `size` makes the whole of it bigger; its feet are at the origin */
  constructor(kind, size = 1) {
    const K = this.K = BUILD[kind], W = K.body * size; this.W = W; this.kind = kind;
    const g = this.g = new THREE.Group(), it = this.it = new THREE.Group(); g.add(it); it.position.y = this.y0 = K.foot * W;
    const pin = (p, w, px, py, x, y, z) => { const o = piece('farm_cast', kind + p, w * W, px, py); o.position.set(x * W, y * W, z); it.add(o); return o; };
    const [lw, lx, ly, at, y] = K.legs;
    this.legs = [...at.map((x) => pin('Leg', lw, lx, ly, x + 0.05, y + 0.02, -0.16)), ...at.map((x) => pin('Leg', lw, lx, ly, x - 0.03, y, 0.1))];
    this.tail = pin('Tail', ...K.tail.slice(1), -0.06); pin('Body', 1, 0.5, 0.5, 0, 0, 0);
    const [, w, px, py, x, yy] = K.head; this.head = new THREE.Group(); this.head.position.set(x * W, yy * W, 0.14); it.add(this.head);
    this.faces = ['Head', 'Wink', 'Talk'].map((f) => { const o = piece('farm_cast', kind + f, w * W, px, py); this.head.add(o); return o; });
    this.s = 1; this.v = 0; this.talk = 0; this.t = Math.random() * 9; this.face(0);
  }

  face(k) { if (k === this.now) return; this.now = k; this.faces.forEach((f, j) => { f.visible = j === k; }); }
  /** squash it: it comes back by itself */
  squash(k) { this.v -= k; }
  /** `walk`: how fast its feet are going. `nod`: head down */
  update(dt, { walk = 0, nod = 0, still = false, asleep = false } = {}) {
    this.t += dt; this.talk = Math.max(0, this.talk - dt);
    this.v += ((1 - this.s) * 260 - this.v * 13) * Math.min(dt, 0.03); this.s = Math.max(0.5, Math.min(1.4, this.s + this.v * Math.min(dt, 0.03)));
    const k = still ? 1 : this.s; this.it.scale.set(1 + (1 - k) * 0.55, k, 1);
    const p = this.t * Math.max(5, walk * 5.2), a = still ? 0 : Math.min(0.55, walk * 0.3);
    this.legs.forEach((l, j) => { l.rotation.z = Math.sin(p + (j % 3 ? Math.PI : 0)) * a; });
    this.it.position.y = this.y0 * (1 - (1 - k) * 0.6) + (still ? 0 : Math.abs(Math.sin(p)) * a * 0.09); this.it.rotation.z = still ? 0 : Math.sin(p) * a * 0.05;
    this.head.rotation.z = -nod + (still ? 0 : Math.sin(this.t * 1.7) * 0.05 + (this.talk ? Math.sin(this.t * 24) * 0.07 : 0));
    this.tail.rotation.z = still ? 0 : Math.sin(this.t * (this.talk ? 20 : 4)) * (this.talk ? 0.35 : 0.12);
    this.face(this.talk ? 2 : asleep || (this.t * 0.29) % 1 > 0.965 ? 1 : 0);
  }
}

/** THE HAYSTACK: what the loader digs on the farm. The same states the bank has
    (js/pieces.js), a row of round bales off the top each time. */
export function buildHayModel(rows, width) {
  const root = new THREE.Group(), nodes = {}, n = Math.max(2, Math.round(width * 0.8)), d = width / n * 1.16;
  for (let s = 0; s < rows; s++) {
    const g = nodes[`state${s}`] = new THREE.Group(), h = rows - s; g.name = `state${s}`; root.add(g);
    const core = new THREE.Mesh(new THREE.BoxGeometry(width - 0.5, h - 0.35, 1.2), craftMat('#c98f2c', 'felt')); core.position.set(width / 2, (h - 0.35) / 2, 0); g.add(core);
    for (let r = 0; r < h; r++) for (let k = 0; k < n + (r % 2); k++) {
      const x = r % 2 ? Math.min(width - d * 0.42, Math.max(d * 0.42, k * width / n)) : (k + 0.5) * width / n;
      for (const [z, q] of [[-0.55, 1], [0.7 + (k % 2) * 0.05, 1.04]]) { const o = piece('farm_kit', 'bale', d * q, 0.5, 0.5); o.position.set(x, r + d * 0.47, z); o.rotation.z = (k * 2.4 + r) % 6; g.add(o); }
      const c = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.46, d * 0.46, 1.2, 20, 1, true), craftMat('#e0a93c', 'felt')); c.rotation.x = Math.PI / 2; c.position.set(x, r + d * 0.47, 0.06); g.add(c);
    }
    for (let k = 0; k < 4 + s * 3; k++) { const o = piece('farm_kit', 'hay', 0.5 + (k % 3) * 0.15, 0.5, 1); o.position.set((k * 1.37) % width, 0, 0.86); g.add(o); }
  }
  return { root, nodes };
}
