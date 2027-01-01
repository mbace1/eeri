// EERI: WHAT STANDS BEHIND THE ROAD STANDS ON THE GROUND (owner, 2026-12-28: "some
// buildings seem to be behind elevated ground hills").
//
// The two nearest sheets of the set are one long painting to a world: barns, pump houses,
// site huts, all on one strip of flat ground. The hills belong to the level. So a barn stood
// up to its loft in a hill it knew nothing about. Here the painting is cut along its own
// gaps, and every level puts the pieces down again: one that would be behind a hill, or
// behind a house he is going to walk into, stays in the box, and
// wherever that leaves flat ground empty another one is put down. Nothing is painted twice: the pieces are
// windows on the same picture.
import * as THREE from 'three';
import { rise } from './land-parts.js?v=138';
import { reach, softMap } from './breeze.js?v=138';

const COLS = 512;               // enough to find the gaps in a sheet of sixty tiles
const GAP = 0.3;                // two things nearer than this are one thing
const PAD = [0.12, 0.62];       // what is cut with a piece: its edge on the left, its shadow on the right
const LIP = 0.16;               // the torn edge of the ground

// where the ground starts in a sheet (share of its height from the top), and what stands on it
function survey(img, w, h) {
  const H = Math.round(COLS * (img.height / img.width)), cv = document.createElement('canvas'); cv.width = COLS; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, COLS, H);
  const a = g.getImageData(0, 0, COLS, H).data, solid = (x, y) => a[(y * COLS + x) * 4 + 3];
  let foot = H; for (let y = H - 1; y > 0; y--) { let k = 0; for (let x = 0; x < COLS; x++) if (solid(x, y) > 235) k++; if (k < COLS * 0.995) break; foot = y; }
  const top = foot - Math.ceil(LIP * 1.6 * H / h), u = w / COLS, list = [];
  for (let x = 0; x < COLS; x++) {
    let tall = 0; for (let y = 0; y < top; y++) if (solid(x, y) > 60) { tall = top - y; break; }
    if (!tall) continue;
    const last = list[list.length - 1];
    if (last && (x - last[1]) * u < GAP) { last[1] = x + 1; last[2] = Math.max(last[2], tall); } else list.push([x, x + 1, tall]);
  }
  return { foot: foot / H, list: list.map(([p, q]) => [p * u, q * u]) };
}

// `soft(u, v)`, where a thing has one, says how leafy it is there: those are cut fine enough to bend (js/breeze.js)
const FINE = 0.5;
const quads = (list) => {
  const pos = [], uv = [], nor = [], idx = [], air = [];
  for (const [x0, x1, y0, y1, u0, u1, v0, v1, soft] of list) {
    const n = pos.length / 3, A = soft ? Math.max(1, Math.round((x1 - x0) / FINE)) : 1, B = soft ? Math.max(1, Math.round((y1 - y0) / FINE)) : 1;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      const a = i / A, b = 1 - j / B, u = u0 + (u1 - u0) * a, v = v0 + (v1 - v0) * b;
      pos.push(x0 + (x1 - x0) * a, y0 + (y1 - y0) * b, 0); uv.push(u, v); nor.push(0, 0, 1);
      air.push(soft && i && i < A ? soft(u, v) * reach((y1 - y0) * b) : 0);
      if (i < A && j < B) { const k = n + j * (A + 1) + i; idx.push(k, k + A + 1, k + 1, k + A + 1, k + A + 2, k + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aSoft', new THREE.Float32BufferAttribute(air, 1)); g.setIndex(idx); return g;
};

/** One painted lane: `sheets` are its planes in the world, left to right or turned over, each with the clear sheet over it (or none) */
const ROOM = 17;                                              // how long a stretch of it may stand empty
export class Street {
  constructor(sheets, z, gold = false) {
    this.z = z; this.slack = 8 * -z / 40;                  // how far it slides against the path while both are on the screen
    const seen = new Map(); this.sheets = []; this.key = '';
    for (const { mesh, glass } of sheets) {
      const { width: w, height: h } = mesh.geometry.parameters, img = mesh.material.map.image;
      if (!img?.width) continue;
      if (!seen.has(img)) seen.set(img, survey(img, w, h));
      const s = seen.get(img), flip = Math.sign(mesh.scale.x), x = mesh.position.x, at = (u) => x + flip * (u - w / 2);
      const one = { mesh, glass, w, h, flip, soft: softMap(img, w, h, gold), foot: s.foot, n: [...seen.keys()].indexOf(img) }; this.sheets.push(one);
      // `l` and `r` are where it is cut: in the gap on either side, never into what is next to it
      one.things = s.list.map(([p, q], k) => ({ of: one, p, q, id: `${one.n}:${k}`, l: Math.max(0, p - PAD[0], k ? s.list[k - 1][1] : 0), r: Math.min(w, q + PAD[1], k + 1 < s.list.length ? s.list[k + 1][0] : w), a: Math.min(at(p), at(q)), b: Math.max(at(p), at(q)) }));
    }
    // a thing painted across two sheets is one thing: both halves go together
    const all = this.sheets.flatMap((s) => s.things).sort((m, n) => m.a - n.a); this.things = [];
    for (const t of all) { const last = this.things[this.things.length - 1]; if (last && t.a - last.b < 0.3) { last.parts.push(t); last.b = Math.max(last.b, t.b); last.id += t.id; } else this.things.push({ a: t.a, b: t.b, parts: [t], id: t.id }); }
    // what runs off either end of the painting is half a thing, and stays where it is
    if (all.length) { this.things[0].cut = true; this.things[this.things.length - 1].cut = true; }
  }

  /** `land` is where nothing may stand: [[from, to], …] in tiles; `w` is how long the level is */
  lay(land, w = 190) {
    const key = JSON.stringify([land, w]); if (key === this.key) return; this.key = key;
    // (on the nearest sheet a small thing keeps its distance from the one before it: less is more)
    const no = land.map(([a, b]) => [a - this.slack, b + this.slack]), clear = (a, b) => !no.some(([p, q]) => a < q && b > p), end = w + 16;
    let last = -99; const put = this.put = this.things.filter((t) => clear(t.a, t.b)).sort((m, n) => m.a - n.a).filter((t) => { if (this.z > -4 && !t.cut && t.b - t.a < 7.5 && t.a - last < 6) return false; last = t.b; return true; }).map((t) => ({ t, a: t.a, b: t.b }));
    // …and where that left a LONG flat place empty (a short one is somewhere for the eye to rest), something else off the same sheet stands there: the
    // one that has been used least, and never one that is already in the same picture
    const spare = this.things.filter((t) => !t.cut).sort((m, n) => (n.b - n.a) - (m.b - m.a)), used = new Map(put.map((p) => [p.t.id, 1])), stuck = [];
    for (let guard = 0; guard < 260; guard++) {
      const walls = [...no, ...put.map((p) => [p.a - 1, p.b + 1]), ...stuck].sort((m, n) => m[0] - n[0]); let x = -8, hole = null;
      for (const [p, q] of walls) { if (p - x > 0.6 && p < end) { hole = [x, p]; const wide = Math.min(...put.map((o) => Math.max(o.a - p, x - o.b, 0))); if (p - x > ROOM || (p - x > 9 && wide > 9)) break; hole = null; } x = Math.max(x, q); }
      if (!hole) { if (end - x > ROOM) hole = [x, end]; else break; }
      const [p, q] = hole, near = put.filter((o) => o.a < q + 16 && o.b > p - 16).map((o) => o.t.id);
      const fits = spare.filter((t) => t.b - t.a <= q - p && !near.includes(t.id)).sort((m, n) => (used.get(m.id) || 0) - (used.get(n.id) || 0) || (n.b - n.a) - (m.b - m.a)), t = fits[0];
      if (!t) { stuck.push([p, q]); continue; }
      const wide = t.b - t.a, room = q - p - wide, a = room > 8 ? p + 1.2 : p + room / 2;
      put.push({ t, a, b: a + wide }); used.set(t.id, (used.get(t.id) || 0) + 1);
    }
    for (const s of this.sheets) {
      const { w, h, foot } = s, y = h * (0.5 - foot), list = [], X = (u) => u - w / 2;
      // the ground, with its torn edge wherever nothing was painted in front of it
      let c = 0; const strip = (p, q, lip) => { if (q > p) list.push([X(p), X(q), -h / 2, y + lip, p / w, q / w, 0, 1 - foot + lip / h]); };
      for (const t of s.things) { const p = Math.max(0, t.p - 0.05), q = Math.min(w, t.q + 0.05); strip(c, p, LIP); strip(p, q, 0); c = q; }
      strip(c, w, LIP);
      for (const { t, a } of put) for (const o of t.parts) if (o.of === s) { const d = (a - t.a) * s.flip; list.push([X(o.l) + d, X(o.r) + d, y, h / 2, o.l / w, o.r / w, 1 - foot, 1, s.soft]); }
      const g = quads(list); s.mesh.geometry.dispose(); s.mesh.geometry = g; if (s.glass) { if (s.glass.geometry !== g) s.glass.geometry.dispose(); s.glass.geometry = g; }
    }
  }

  /** for the tests: where everything stands now */
  standing() { return (this.put || []).map((p) => [+p.a.toFixed(2), +p.b.toFixed(2)]).sort((m, n) => m[0] - n[0]); }
}

/** Where a level has something in front of the set that is higher than a kerb */
export function crowded(def) {
  const out = [];
  for (const e of def.events || []) {
    if (e.type === 'Hill') { let a = null; for (let x = e.x0; x <= e.x1; x += 0.25) if (rise(e.pts, x) > 0.45) { a ??= x; out.last = x; } if (a != null) out.push([a, out.last]); }
    else if (e.type === 'Indoors') out.push([e.c0 - 0.5, e.c1 + 1.5]);
    else if (e.type === 'Herd') out.push([e.sty - 6, e.sty + 5]);
    else if (e.type === 'Plot') out.push([e.x + 1, e.x + 13]);
    else if (e.type === 'Mill') out.push([e.x - 3, e.x + 3]);
  }
  delete out.last; return out;
}
