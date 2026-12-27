// EERI: hills to run over, and rooms to go into. The data is js/land-parts.js.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=76';
import { craftMat, craftBox } from './craft.js?v=76';
import { grassOver, grassTop } from './paper.js?v=76';
import { groundPalette } from './ground.js?v=76';
import { rise, DOOR } from './land-parts.js?v=76';
import { GROUND, H } from './parts.js?v=76';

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
    if (Math.max(...def.pts.map((p) => p[1])) > 1.4) sheet(1.15, 0.1, mix(earth[2], face, 0.35), 'strata', 0.05, 0.805);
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
const pane = (g, x, y, w, h, z, frame, glass, k = 0.35) => { add(g, w + 0.3, h + 0.3, 0.08, M(frame, 'balsa'), x, y, z); add(g, w, h, 0.09, glow(glass, k), x, y, z + 0.01); add(g, 0.09, h, 0.1, M(frame, 'balsa'), x, y, z + 0.02); add(g, w, 0.09, 0.1, M(frame, 'balsa'), x, y, z + 0.02); };

const KIND = {
  // World 1: the house they are building, finished on the inside
  house: {
    wall: '#f3e3c3', side: PAL.EARTH[3], back: '#8fc3d8',
    front(g, s) {
      const w = s.b - s.a;
      for (let y = GROUND + 1; y < s.top; y += 1) add(g, w, 0.06, 0.04, M('#dcc79c'), (s.a + s.b) / 2, y, 0.05);
      for (let x = s.a + 3.4, k = 0; x < s.b - 2; x += 4.2, k++) for (let y = GROUND + 1.9; y < s.top - 1; y += 4) {
        pane(g, x, y, 1.5, 1.5, 0.08, PAL.CLOUD, '#6fc4ea');
        add(g, 2.1, 0.18, 0.3, M(PAL.HAZARD, 'balsa'), x, y - 0.95, 0.15);
        for (let q = -2; q < 3; q++) disc(g, 0.15, glow(['#ff7f9e', '#ffd23c', '#ffffff'][(q + 2 + k) % 3], 0.25), x + q * 0.38, y - 0.72, 0.33, 9);
      }
    },
    roof(g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a + 1.6, h = 2.6, r = new THREE.Shape();
      r.moveTo(m - w / 2, s.top + 0.9); r.lineTo(m - w * 0.3, s.top + 0.9 + h); r.lineTo(m + w * 0.3, s.top + 0.9 + h); r.lineTo(m + w / 2, s.top + 0.9); r.closePath();
      slab(g, r, 2.1, M('#d9503f'), -1);
      for (let k = 0; k < 4; k++) { const y = s.top + 1 + k * 0.62, q = w - (w * 0.4) * (k * 0.62 + 0.1) / h - 0.2; for (let x = -q / 2 + 0.4; x < q / 2; x += 0.8) { const t = new THREE.Mesh(new THREE.CircleGeometry(0.42, 14, Math.PI, Math.PI), M(k % 2 ? '#c4402f' : '#e4604c')); t.position.set(m + x, y + 0.5, 1.12 + k * 0.004); g.add(t); } }
      add(g, 1.1, 2.2, 1, M('#b98a62', 'balsa'), m + w * 0.18, s.top + 4, -0.3); add(g, 1.35, 0.3, 1.2, M(PAL.CLOUD), m + w * 0.18, s.top + 5.1, -0.3);
    },
    inside(g, s) {
      for (let x = s.a + 0.6; x < s.b; x += 1.2) add(g, 0.5, s.top - GROUND, 0.02, M('#a4d2e2'), x, (s.top + GROUND) / 2, -0.98);
      for (let y = GROUND + 0.3; y < s.top - 1; y += 4) add(g, s.b - s.a, 0.5, 0.1, M(PAL.CLOUD, 'balsa'), (s.a + s.b) / 2, y - 0.05, -0.95);
      const art = ['#ffd23c', '#ff7f5f', '#7cc63e', '#b58be0'];
      for (let x = s.a + 3, k = 0; x < s.b - 2; x += 4.4, k++) for (let y = GROUND + 2.2, q = 0; y < s.top - 0.8; y += 4, q++) {
        if ((k + q) % 2) pane(g, x, y, 1.5, 1.3, -0.93, PAL.CLOUD, '#bfe9ff', 0.6);
        else { add(g, 1.5, 1.2, 0.08, M(PAL.EARTH[2], 'balsa'), x, y, -0.93); add(g, 1.24, 0.94, 0.09, M(PAL.CLOUD), x, y, -0.92); disc(g, 0.3, glow(art[(k + q) % 4], 0.2), x - 0.15, y, -0.86); add(g, 0.5, 0.12, 0.02, M(PAL.GREEN), x + 0.2, y - 0.3, -0.85); }
        lampOn(g, x + 2.1, y + 0.5, -0.5, '#ffe9a8', 0.9);
      }
    },
  },
  // World 3: the giant tree. Somebody lives in it, and it is asleep
  tree: {
    wall: '#8a5a3c', side: '#6f4630', back: '#4a2f22', bark: true,
    front(g, s) {
      const w = s.b - s.a, h = s.top - GROUND, dk = M('#6b432c', 'flutecoarse'), lt = M('#a06c48', 'flutecoarse');
      for (let k = 0, x = s.a + 0.35; x < s.b - 0.2; x += 0.95, k++) add(g, 0.22 + (k % 3) * 0.1, h - (k % 4) * 0.7, 0.1, k % 3 === 1 ? lt : dk, x, GROUND + h / 2 + (k % 2 ? 0.4 : -0.2), 0.07, (k % 2 ? 1 : -1) * 0.012);
      // the face
      const m = (s.a + s.b) / 2, y = GROUND + h * 0.52, ink = M('#33201a');
      for (const q of [-1, 1]) {
        const lid = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.12, 8, 24, Math.PI), ink); lid.rotation.z = Math.PI; lid.position.set(m + q * w * 0.17, y + 0.5, 0.2); g.add(lid);
        add(g, 1.7, 0.3, 0.2, dk, m + q * w * 0.17, y + 1.75, 0.2, q * -0.18);
        disc(g, 0.5, glow('#d9805f', 0.15), m + q * w * 0.27, y - 0.7, 0.18);
      }
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), M('#a06c48')); nose.scale.set(1, 0.8, 0.6); nose.position.set(m, y - 0.35, 0.25); g.add(nose);
      const grin = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 26, Math.PI * 0.8), ink); grin.rotation.z = Math.PI * 1.1; grin.position.set(m, y - 0.9, 0.2); g.add(grin);
      for (const [x, yy, r] of [[-0.36, 0.86, 0.5], [0.38, 0.9, 0.4], [0.33, 0.16, 0.45]]) { disc(g, r, dk, m + x * w, GROUND + h * yy, 0.16); disc(g, r * 0.6, M('#33201a'), m + x * w, GROUND + h * yy, 0.17); }
    },
    roof(g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a, green = ['#2f7a3f', '#3f9a48', '#58b850', '#86d160'], y = s.top + 2.2;
      // roots, both sides, and the crown
      for (const q of [-1, 1]) for (const [d, hh, ww] of [[0.5, 1.9, 1.5], [1.4, 1, 1.9]]) {
        const r = new THREE.Shape(), x = q < 0 ? s.a : s.b; r.moveTo(x - q * 0.4, GROUND - 0.1); r.lineTo(x - q * 0.4, GROUND + hh); r.quadraticCurveTo(x + q * ww * 0.3, GROUND + 0.2, x + q * (ww + d * 0.4), GROUND - 0.1); r.closePath(); slab(g, r, 0.5, M('#6f4630', 'flutecoarse'), -1.55);
      }
      for (const [x, yy, r, c, z] of [[-0.62, 0.4, 0.42, 0, -1.6], [0.62, 0.3, 0.42, 0, -1.6], [0, 1.6, 0.62, 0, -1.7], [-0.4, 0.9, 0.4, 1, -1.3], [0.42, 1, 0.4, 1, -1.3], [0, 0.6, 0.44, 1, -1.2], [-0.2, 1.4, 0.3, 2, -1], [0.24, 1.3, 0.28, 2, -1], [0.02, 0.5, 0.26, 2, 1.2], [-0.42, 0.2, 0.22, 2, 1.25], [0.44, 0.2, 0.2, 2, 1.25], [-0.2, 0.3, 0.14, 3, 1.4], [0.24, 0.5, 0.13, 3, 1.4]])
        { const l = slab(g, leaf(w * r * 0.72, 9 + (c % 2)), 0.12, M(green[c], 'felt'), z); l.position.x = m + x * w; l.position.y = y + yy * 1.7; }
    },
    inside(g, s) {
      const w = s.b - s.a, m = (s.a + s.b) / 2;
      // the rings of it, going up
      for (let k = 0; k < 7; k++) { const x = s.a + 1.4 + k * (w - 2.8) / 6; add(g, 0.16, s.top - GROUND, 0.04, M(k % 2 ? '#5e3d2b' : '#3a241b'), x, (s.top + GROUND) / 2, -0.97, (k - 3) * 0.008); }
      for (let y = GROUND + 1.6, k = 0; y < s.top - 0.5; y += 2.7, k++) {
        const x = m + (k % 2 ? 1 : -1) * w * (0.2 + (k % 3) * 0.06);
        disc(g, 0.62, M('#7a5038'), x, y, -0.93); disc(g, 0.44, glow('#ffe7a0', 0.85), x, y, -0.92);
        lampOn(g, x + (k % 2 ? -1 : 1) * 3.1, y + 0.7, -0.5, '#ffd76a', 0.8, PAL.GREEN);
      }
      for (let k = 0; k < 9; k++) {                                     // toadstools that shine a little
        const x = s.a + 1.3 + (k * 2.37) % (w - 2.6), y = GROUND + 0.8 + (k * 1.83) % (s.top - GROUND - 2), c = ['#ff7f6a', '#7fd8ff', '#ffd76a'][k % 3];
        add(g, 0.12, 0.3, 0.12, M(PAL.CLOUD), x, y, -0.85); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 8, 0, 6.3, 0, 1.57), glow(c, 0.45)); cap.position.set(x, y + 0.12, -0.85); cap.scale.y = 0.75; g.add(cap);
      }
    },
  },
  // World 3: the sawmill
  mill: {
    wall: '#c9824a', side: '#a8653a', back: '#7a5236',
    front(g, s) {
      const w = s.b - s.a, h = s.top - GROUND, m = (s.a + s.b) / 2;
      for (let x = s.a + 0.6, k = 0; x < s.b; x += 1.1, k++) add(g, 0.07, h, 0.05, M('#8f5530', 'balsa'), x, GROUND + h / 2, 0.06);
      add(g, w, 0.5, 0.14, M(PAL.EARTH[3], 'balsa'), m, GROUND + h * 0.36, 0.1);
      const saw = this.saw = new THREE.Group(); saw.position.set(m, GROUND + h * 0.62, 0.2); g.add(saw); blade(saw, 1.9);
    },
    roof(g, s) {
      const n = Math.max(2, Math.round((s.b - s.a) / 5)), w = (s.b - s.a) / n;
      for (let k = 0; k < n; k++) {
        const x = s.a + k * w, r = new THREE.Shape(); r.moveTo(x - 0.15, s.top + 0.9); r.lineTo(x - 0.15, s.top + 1.2); r.lineTo(x + w * 0.86, s.top + 3); r.lineTo(x + w + 0.1, s.top + 0.9); r.closePath();
        slab(g, r, 2, M(k % 2 ? '#d9503f' : '#c4402f'), -0.95); disc(g, 0.42, glow('#ffe7a0', 0.6), x + w * 0.62, s.top + 1.7, 1.07); }
    },
    inside(g, s) {
      const w = s.b - s.a;
      for (let y = GROUND + 0.5, k = 0; y < s.top; y += 0.75, k++) add(g, w, 0.68, 0.03, M(k % 2 ? '#8a5e3e' : '#80563a', 'balsa'), (s.a + s.b) / 2, y, -0.985);
      for (let x = s.a + 2.4; x < s.b; x += 5.2) { add(g, 0.42, s.top - GROUND, 0.2, M('#5f3f2a', 'balsa'), x, (s.top + GROUND) / 2, -0.88); lampOn(g, x + 2.6, s.top - 1.7, -0.5, '#ffe08a', 1.4, '#3f9a48'); }
      for (let x = s.a + 4, k = 0; x < s.b - 2; x += 5.2, k++) pane(g, x + 1, GROUND + 5.6, 1.5, 1.2, -0.9, PAL.EARTH[3], '#a9e07a', 0.45);
    },
  },
  // World 4: the depot
  shed: {
    wall: '#4a6fa0', side: '#39567e', back: '#2b3a55',
    front(g, s) {
      const w = s.b - s.a, h = s.top - GROUND, m = (s.a + s.b) / 2;
      for (let x = s.a + 0.4; x < s.b; x += 0.8) add(g, 0.34, h, 0.08, M('#5880b5', 'balsa'), x, GROUND + h / 2, 0.05);
      add(g, w, 0.7, 0.14, M(PAL.MACHINE), m, s.top - 1, 0.1);
      for (let x = s.a + 0.8; x < s.b - 0.4; x += 1.4) add(g, 0.5, 0.7, 0.15, M(PAL.INK), x, s.top - 1, 0.11, 0);
      for (let x = s.a + 3.4; x < s.b - 2; x += 4.4) pane(g, x, GROUND + 3.4, 1.9, 1.1, 0.1, PAL.STEEL[0], '#ffd76a', 0.7);
    },
    roof(g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a + 0.8, r = new THREE.Shape(); r.moveTo(m - w / 2, s.top + 0.9); r.quadraticCurveTo(m, s.top + 4, m + w / 2, s.top + 0.9); r.closePath(); slab(g, r, 2, M('#6d8fc0', 'balsa'), -0.95);
      const sign = disc(g, 0.9, glow('#ffd76a', 0.8), m, s.top + 1.75, 1.08); sign.name = 'sign';
    },
    inside(g, s) {
      const w = s.b - s.a, box = [PAL.EARTH[3], '#d98a4a', '#5aa0d0', '#e0604c', '#7cc063'];
      for (let y = GROUND + 0.1, q = 0; y < s.top - 1.4; y += 2.1, q++) {
        add(g, w, 0.12, 0.5, M(PAL.STEEL[1], 'balsa'), (s.a + s.b) / 2, y + 0.02, -0.8);
        for (let x = s.a + 0.9, k = 0; x < s.b - 0.7; x += 1.25, k++) if ((k * 7 + q * 3) % 5) { const hh = 0.7 + ((k * 3 + q) % 3) * 0.28; add(g, 1, hh, 0.35, M(mix(box[(k + q * 2) % 5], '#2b3a55', 0.35)), x, y + 0.08 + hh / 2, -0.82); }
      }
      for (let x = s.a + 1.5; x < s.b; x += 4) add(g, 0.16, s.top - GROUND, 0.55, M(PAL.MACHINE_DK, 'balsa'), x, (s.top + GROUND) / 2, -0.78);
      for (let x = s.a + 3; x < s.b - 1; x += 4.4) lampOn(g, x, s.top - 1.3, -0.4, '#ffe9a8', 1, PAL.MACHINE);
    },
  },
  // World 2: the pumping station
  pump: {
    wall: '#3f8fa0', side: '#2f6c7a', back: '#26505c',
    front(g, s) {
      const h = s.top - GROUND, w = s.b - s.a, m = (s.a + s.b) / 2;
      for (let y = GROUND + 0.5, k = 0; y < s.top; y += 0.6, k++) for (let x = s.a + 0.5 + (k % 2) * 0.5; x < s.b - 0.3; x += 1.05) if ((k * 5 + Math.round(x)) % 4 === 0) add(g, 0.9, 0.46, 0.04, M('#4fa6b6'), x, y, 0.05);
      for (let x = s.a + 3; x < s.b - 2; x += 4) { const y = GROUND + h * 0.5; const r = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.17, 10, 30), M(PAL.MACHINE, 'balsa')); r.position.set(x, y, 0.14); g.add(r); disc(g, 0.88, glow('#8fe0f2', 0.45), x, y, 0.1); }
      add(g, w, 0.5, 0.2, M(PAL.HAZARD, 'balsa'), m, s.top - 0.6, 0.1);
    },
    roof(g, s) {
      const m = (s.a + s.b) / 2, w = s.b - s.a; add(g, w + 0.8, 0.5, 2.1, M(PAL.MACHINE, 'balsa'), m, s.top + 1.1, 0.02);
      for (const [q, h] of [[-0.3, 2.4], [0, 1.6], [0.3, 3]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, h, 20), M('#e0704c', 'balsa')); c.position.set(m + q * w, s.top + 1.3 + h / 2, -0.2); g.add(c); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.34, 20), M(PAL.CLOUD)); t.position.set(m + q * w, s.top + 1.4 + h, -0.2); g.add(t); }
    },
    inside(g, s) {
      const w = s.b - s.a, col = ['#e0704c', PAL.MACHINE, '#5fc0d8'];
      for (let k = 0; k < 3; k++) { const y = GROUND + 1.6 + k * 2.9; if (y > s.top - 1) break; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, w, 16), M(col[k], 'balsa')); p.rotation.z = Math.PI / 2; p.position.set((s.a + s.b) / 2, y, -0.75); g.add(p); }
      for (let x = s.a + 2, k = 0; x < s.b - 1; x += 3.4, k++) { const y = GROUND + 3 + (k % 2) * 2.6; if (y > s.top - 1) continue; disc(g, 0.55, M(PAL.CLOUD), x, y, -0.5); const r = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 24), M(PAL.STEEL[0], 'balsa')); r.position.set(x, y, -0.49); g.add(r); add(g, 0.42, 0.07, 0.04, M(PAL.HAZARD), x + 0.1, y + 0.1, -0.46, 0.7 + k); }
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
    this.def = def; this.k = 0; const K = this.kind = { ...KIND[def.kind] }, { c0, c1, top, way } = def, s = { a: c0, b: c1 + 1, top };
    const g = this.group = new THREE.Group(); g.name = 'indoors'; scene.add(g);
    const w = s.b - s.a, h = top - GROUND, m = (s.a + s.b) / 2;
    add(g, w, h + 0.9, 0.12, M(K.back, K.bark ? 'flute' : 'card'), m, GROUND + (h + 0.9) / 2, -1.06);
    add(g, w, 1, 1.9, M(K.side, 'balsa'), m, top + 0.5, 0);
    const side = M(K.side, K.bark ? 'flutecoarse' : 'balsa');
    [[c0, way[0]], [c1, way[1]]].forEach(([c, door]) => {
      const part = (y0, y1) => y1 > y0 && add(g, 1, y1 - y0, 1.8, side, c + 0.5, (y0 + y1) / 2, 0);
      if (door === null) part(GROUND, top); else { part(GROUND, door); part(door + DOOR, top); }
    });
    K.inside(g, s); K.roof(g, s);
    // the front: all of it but the doorways, which are holes in it
    const f = this.front = new THREE.Group(); f.position.z = 1.02; g.add(f);
    const cut = new THREE.Shape(), D = 1.05;
    cut.moveTo(s.a, GROUND);
    if (way[0] !== null) { if (way[0] > GROUND) { cut.lineTo(s.a, way[0]); } else cut.lineTo(s.a, GROUND); cut.lineTo(s.a + D, way[0]); cut.lineTo(s.a + D, way[0] + DOOR); cut.lineTo(s.a, way[0] + DOOR); }
    cut.lineTo(s.a, top); cut.lineTo(s.b, top);
    if (way[1] !== null) { cut.lineTo(s.b, way[1] + DOOR); cut.lineTo(s.b - D, way[1] + DOOR); cut.lineTo(s.b - D, way[1]); if (way[1] > GROUND) cut.lineTo(s.b, way[1]); }
    if (way[1] !== null && way[1] === GROUND) cut.lineTo(s.b - D, GROUND); else cut.lineTo(s.b, GROUND);
    cut.closePath(); slab(f, cut, 0.06, M(K.wall, K.bark ? 'flute' : 'card'), 0);
    K.front(f, s); let n = 0; f.traverse((o) => { o.renderOrder = 1.5 + n++ * 1e-4; });
    this.mats = new Set(); f.traverse((o) => { if (o.isMesh) { o.userData.noShadow = true; this.mats.add(o.material); } });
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
    for (const m of this.mats) { m.opacity = a; m.depthWrite = a > 0.98; m.transparent = a <= 0.98; }
  }

  debug() { return { type: 'indoors', kind: this.def.kind, in: !!this.was }; }
}

export const LAND = { Hill, Indoors };
