// EERI — DOODLES: things somebody made, and things somebody buried.
//
// Two kinds of picture, both drawn here in code and cut out of paper like the
// rest of the set:
//
//   ON THE WALLS, in World 1, crayon drawings taped to the big blank boards:
//   a digger, a robot, his house, a rocket. The first world's walls were the
//   emptiest thing in the game, and a six-year-old's own wall has these on it.
//
//   IN THE GROUND, in every world, one or two finds a level: dinosaur bones, a
//   mole asleep in a room of its own, an ants' nest, a treasure chest. The
//   deep brown band is a third of an upright phone and it had nothing to say.
//
// None of it can be stood on, collected or missed. It is there to be pointed at.
import * as THREE from 'three';

const PX = 72;
const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
const cache = new Map();

function card(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w * PX; c.height = h * PX;
  const g = c.getContext('2d'); g.scale(PX, PX); g.lineCap = g.lineJoin = 'round';
  draw(g, w, h, rnd(key.length * 7919 + key.charCodeAt(0) * 131));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const out = { t, w, h }; cache.set(key, out);
  return out;
}

// ---- crayon ---------------------------------------------------------------
// a line gone over three times by somebody pressing hard
const crayon = (g, r, colour, width, path) => {
  for (let i = 0; i < 3; i++) {
    g.save(); g.translate((r() - 0.5) * 0.05, (r() - 0.5) * 0.05);
    g.globalAlpha = 0.62; g.strokeStyle = colour; g.lineWidth = width * (0.7 + r() * 0.5);
    g.beginPath(); path(g); g.stroke(); g.restore();
  }
};
const scribble = (g, r, colour, x, y, w, h) => crayon(g, r, colour, 0.09, (p) => {
  const n = Math.ceil(h / 0.1);
  for (let i = 0; i <= n; i++) { const yy = y + (i / n) * h; p[i ? 'lineTo' : 'moveTo'](i % 2 ? x + w : x, yy + (r() - 0.5) * 0.05); }
});
const ring = (x, y, q) => (p) => { p.moveTo(x + q, y); p.arc(x, y, q, 0, 6.4); };
const poly = (...pts) => (p) => pts.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y));
const INK = '#4a3a34', RED = '#e0483c', BLUE = '#3b8fd0', YEL = '#f2ae1d', GRN = '#4fa53f', PNK = '#ec7fae';

const kidAt = (g, r, x, y) => {
  crayon(g, r, INK, 0.05, ring(x, y, 0.17)); crayon(g, r, GRN, 0.09, (p) => p.arc(x, y - 0.03, 0.2, 3.2, 6.2));
  crayon(g, r, INK, 0.05, poly([x, y + 0.18], [x, y + 0.6], [x - 0.15, y + 0.9])); crayon(g, r, INK, 0.05, poly([x, y + 0.6], [x + 0.15, y + 0.9]));
  crayon(g, r, INK, 0.05, poly([x - 0.24, y + 0.16], [x, y + 0.36], [x + 0.24, y + 0.16]));
};
const sun = (g, r, x, y) => { scribble(g, r, YEL, x - 0.16, y - 0.18, 0.32, 0.36); crayon(g, r, YEL, 0.05, ring(x, y, 0.24));
  for (let a = 0; a < 6.2; a += 0.78) crayon(g, r, YEL, 0.05, poly([x + Math.cos(a) * 0.34, y + Math.sin(a) * 0.34], [x + Math.cos(a) * 0.5, y + Math.sin(a) * 0.5])); };

const DRAWN = {
  digger(g, r) {
    sun(g, r, 2.5, 0.55); scribble(g, r, YEL, 0.75, 1.05, 0.85, 0.45); crayon(g, r, INK, 0.05, poly([0.7, 1.55], [0.7, 1], [1.65, 1], [1.65, 1.55], [0.7, 1.55]));
    crayon(g, r, INK, 0.05, poly([0.9, 1], [0.9, 0.62], [1.35, 0.62], [1.4, 1])); crayon(g, r, YEL, 0.1, poly([1.6, 1.15], [2.1, 0.75], [2.5, 1.3])); crayon(g, r, INK, 0.07, poly([2.4, 1.28], [2.7, 1.35], [2.55, 1.6], [2.35, 1.5], [2.4, 1.28]));
    for (const x of [0.85, 1.18, 1.5]) crayon(g, r, INK, 0.07, ring(x, 1.72, 0.14)); crayon(g, r, GRN, 0.08, poly([0.25, 1.95], [2.8, 1.93]));
  },
  robot(g, r) {
    scribble(g, r, BLUE, 1.05, 0.95, 0.8, 0.6); crayon(g, r, INK, 0.05, poly([1, 0.9], [1.9, 0.9], [1.9, 1.6], [1, 1.6], [1, 0.9])); crayon(g, r, INK, 0.05, poly([1.12, 0.85], [1.12, 0.35], [1.78, 0.35], [1.78, 0.85]));
    crayon(g, r, RED, 0.07, ring(1.3, 0.58, 0.07)); crayon(g, r, RED, 0.07, ring(1.6, 0.58, 0.07)); crayon(g, r, INK, 0.05, (p) => p.arc(1.45, 0.66, 0.14, 0.3, 2.8)); crayon(g, r, INK, 0.05, poly([1.45, 0.33], [1.45, 0.16]));
    crayon(g, r, INK, 0.06, poly([1, 1.05], [0.6, 0.7])); crayon(g, r, INK, 0.06, poly([1.9, 1.05], [2.3, 0.7])); crayon(g, r, INK, 0.07, poly([1.2, 1.62], [1.2, 1.92])); crayon(g, r, INK, 0.07, poly([1.7, 1.62], [1.7, 1.92]));
    for (const x of [0.4, 2.55]) crayon(g, r, PNK, 0.08, (p) => { p.moveTo(x, 1.5); p.bezierCurveTo(x - 0.4, 1.15, x - 0.05, 0.98, x, 1.22); p.bezierCurveTo(x + 0.05, 0.98, x + 0.4, 1.15, x, 1.5); });
  },
  home(g, r) {
    sun(g, r, 0.5, 0.5); scribble(g, r, RED, 1.1, 1.05, 1.0, 0.75); crayon(g, r, INK, 0.05, poly([1.05, 1.85], [1.05, 1], [2.15, 1], [2.15, 1.85])); crayon(g, r, BLUE, 0.09, poly([0.9, 1.02], [1.6, 0.42], [2.3, 1.02], [0.9, 1.02]));
    crayon(g, r, YEL, 0.08, poly([1.5, 1.85], [1.5, 1.42], [1.75, 1.42], [1.75, 1.85])); kidAt(g, r, 0.62, 1.05); kidAt(g, r, 2.55, 0.98); crayon(g, r, GRN, 0.09, poly([0.2, 1.95], [2.85, 1.94]));
  },
  rocket(g, r) {
    scribble(g, r, RED, 1.25, 0.7, 0.5, 0.75); crayon(g, r, INK, 0.05, (p) => { p.moveTo(1.2, 1.5); p.lineTo(1.2, 0.75); p.quadraticCurveTo(1.25, 0.35, 1.5, 0.16); p.quadraticCurveTo(1.75, 0.35, 1.8, 0.75); p.lineTo(1.8, 1.5); p.closePath(); });
    crayon(g, r, BLUE, 0.07, ring(1.5, 0.78, 0.14)); crayon(g, r, INK, 0.05, poly([1.2, 1.15], [0.9, 1.6], [1.2, 1.5])); crayon(g, r, INK, 0.05, poly([1.8, 1.15], [2.1, 1.6], [1.8, 1.5]));
    crayon(g, r, YEL, 0.1, poly([1.3, 1.58], [1.38, 1.9], [1.5, 1.62], [1.6, 1.95], [1.7, 1.58])); for (const [x, y] of [[0.4, 0.4], [2.5, 0.5], [0.6, 1.2], [2.6, 1.3], [2.2, 0.25]]) { crayon(g, r, YEL, 0.05, poly([x - 0.1, y], [x + 0.1, y])); crayon(g, r, YEL, 0.05, poly([x, y - 0.1], [x, y + 0.1])); }
  },
};
function drawing(name) {
  return card('draw:' + name, 3, 2.16, (g, w, h, r) => {
    g.fillStyle = 'rgba(40,28,20,0.28)'; g.fillRect(0.1, 0.12, w - 0.14, h - 0.14);
    g.fillStyle = '#fffaf0'; g.beginPath(); poly([0.05, 0.08], [w - 0.09, 0.04], [w - 0.12, h - 0.1], [0.08, h - 0.07])(g); g.fill();
    DRAWN[name](g, r);
    g.fillStyle = 'rgba(243,214,140,0.92)';
    for (const [x, y, a] of [[0.12, 0.1, -0.7], [w - 0.18, 0.1, 0.7]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-0.26, -0.08, 0.52, 0.17); g.restore(); }
  });
}

// ---- buried ---------------------------------------------------------------
const cutPaper = (g, fill, path, edge = 'rgba(30,18,10,0.45)') => {
  g.save(); g.translate(0.05, 0.07); g.fillStyle = edge; g.beginPath(); path(g); g.fill(); g.restore();
  g.fillStyle = fill; g.beginPath(); path(g); g.fill();
};
const bone = (g, x0, y0, x1, y1, t, c = '#f3e6c8') => {
  for (const [dx, dy, col] of [[0.04, 0.06, 'rgba(30,18,10,0.5)'], [0, 0, c]]) {
    g.strokeStyle = g.fillStyle = col; g.lineWidth = t; g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 + dx, y1 + dy); g.stroke();
    for (const [x, y] of [[x0, y0], [x1, y1]]) { g.beginPath(); g.arc(x + dx, y + dy, t * 0.72, 0, 6.3); g.fill(); }
  }
};
const FOUND = {
  bones: { w: 7.2, h: 2.5, draw(g) {
    const spine = (x) => 0.95 + Math.sin((x - 1.2) * 0.75) * 0.28;
    for (let x = 2.3; x < 4.5; x += 0.36) bone(g, x, spine(x), x - 0.16, spine(x) + 0.98 - Math.abs(x - 3.3) * 0.24, 0.085);
    for (let x = 0.35; x < 5.3; x += 0.3) bone(g, x, spine(x) + (x < 1.4 ? (1.4 - x) * 0.45 : 0), x + 0.13, spine(x + 0.13) + (x < 1.4 ? (1.4 - x) * 0.45 : 0), 0.14 + Math.min(0.08, x * 0.02));
    bone(g, 2.1, 1.2, 1.85, 1.75, 0.15); bone(g, 1.85, 1.75, 2.15, 2.28, 0.12); bone(g, 2.15, 2.28, 2.42, 2.3, 0.09);
    bone(g, 4.35, 1.05, 4.55, 1.5, 0.1); bone(g, 4.55, 1.5, 4.85, 1.62, 0.08);
    const skull = (p) => { p.moveTo(5.25, 0.5); p.bezierCurveTo(5.5, 0.12, 6.0, 0.18, 6.2, 0.42); p.lineTo(6.95, 0.66); p.quadraticCurveTo(7.1, 0.85, 6.9, 0.94); p.lineTo(5.75, 0.98); p.quadraticCurveTo(5.2, 0.95, 5.25, 0.5); };
    cutPaper(g, '#f6ead0', skull); cutPaper(g, '#efdfba', (p) => { p.moveTo(5.55, 1.08); p.lineTo(6.8, 1.12); p.quadraticCurveTo(6.75, 1.36, 6.4, 1.34); p.lineTo(5.65, 1.3); p.closePath(); });
    g.fillStyle = '#f6ead0'; for (let x = 6.0; x < 6.85; x += 0.17) { g.beginPath(); g.moveTo(x, 0.93); g.lineTo(x + 0.13, 0.93); g.lineTo(x + 0.065, 1.08); g.fill(); }
    g.fillStyle = '#3a2618'; g.beginPath(); g.arc(5.78, 0.52, 0.14, 0, 6.3); g.fill(); g.beginPath(); g.arc(6.7, 0.72, 0.045, 0, 6.3); g.fill();
  } },
  mole: { w: 3.5, h: 1.9, draw(g) {
    cutPaper(g, '#5b3b25', (p) => p.roundRect(0.08, 0.08, 3.28, 1.66, 0.7)); g.fillStyle = '#7a5233'; g.beginPath(); g.roundRect(0.2, 0.2, 3.04, 1.42, 0.6); g.fill();
    g.fillStyle = 'rgba(255,214,120,0.35)'; g.beginPath(); g.arc(2.75, 0.62, 0.62, 0, 6.3); g.fill();
    cutPaper(g, '#ffd98a', (p) => p.arc(2.75, 0.62, 0.17, 0, 6.3)); g.strokeStyle = '#3a2618'; g.lineWidth = 0.04; g.beginPath(); g.moveTo(2.75, 0.2); g.lineTo(2.75, 0.45); g.stroke();
    cutPaper(g, '#a9713f', (p) => p.roundRect(0.5, 1.2, 1.95, 0.24, 0.06)); cutPaper(g, '#a9713f', (p) => p.roundRect(0.42, 0.72, 0.14, 0.78, 0.05));
    cutPaper(g, '#fff4dc', (p) => p.roundRect(0.56, 0.98, 0.52, 0.26, 0.12)); cutPaper(g, '#4a4048', (p) => p.ellipse(1.02, 0.95, 0.32, 0.27, 0, 0, 6.3));
    cutPaper(g, '#f0a0a0', (p) => p.arc(1.33, 0.95, 0.075, 0, 6.3)); g.strokeStyle = '#fff4dc'; g.lineWidth = 0.035; g.beginPath(); g.arc(1.08, 0.88, 0.07, 0.2, 2.9); g.stroke();
    cutPaper(g, '#d8574a', (p) => p.roundRect(1.2, 0.92, 1.24, 0.38, 0.16)); g.fillStyle = '#f2c14e'; for (const x of [1.4, 1.72, 2.04]) g.fillRect(x, 0.93, 0.1, 0.36);
    g.fillStyle = '#fff4dc'; g.font = '900 0.32px system-ui'; g.fillText('z', 1.5, 0.68); g.font = '900 0.22px system-ui'; g.fillText('z', 1.78, 0.46);
  } },
  chest: { w: 2.2, h: 1.6, draw(g) {
    g.fillStyle = 'rgba(255,214,90,0.32)'; g.beginPath(); g.arc(1.1, 0.72, 0.7, 0, 6.3); g.fill();
    cutPaper(g, '#8a5a30', (p) => p.roundRect(0.35, 0.18, 1.5, 0.5, 0.2)); g.fillStyle = '#f6c437'; for (const [x, y] of [[0.6, 0.78], [0.85, 0.7], [1.1, 0.74], [1.35, 0.69], [1.6, 0.78]]) { g.beginPath(); g.arc(x, y, 0.16, 0, 6.3); g.fill(); }
    cutPaper(g, '#a9713f', (p) => p.roundRect(0.3, 0.8, 1.6, 0.66, 0.07)); g.fillStyle = '#f2ae1d'; g.fillRect(0.55, 0.8, 0.13, 0.66); g.fillRect(1.52, 0.8, 0.13, 0.66); cutPaper(g, '#f6c437', (p) => p.roundRect(0.96, 0.86, 0.28, 0.3, 0.05)); g.fillStyle = '#4a2f1a'; g.beginPath(); g.arc(1.1, 0.98, 0.05, 0, 6.3); g.fill();
  } },
  ants: { w: 4.6, h: 2.1, draw(g, w, h, r) {
    const go = [[0.4, 0.4, 1.5, 0.75], [1.5, 0.75, 2.7, 0.55], [2.7, 0.55, 4.1, 0.9], [1.5, 0.75, 1.2, 1.6], [2.7, 0.55, 2.9, 1.55]];
    for (const [c, t, dy] of [['rgba(30,18,10,0.4)', 0.34, 0.05], ['#5b3b25', 0.3, 0]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = t; for (const [a, b, x, y] of go) { g.beginPath(); g.moveTo(a, b + dy); g.lineTo(x, y + dy); g.stroke(); } for (const [x, y, q] of [[0.5, 0.45, 0.3], [1.5, 0.75, 0.3], [4.0, 0.88, 0.45], [1.2, 1.6, 0.42], [2.9, 1.5, 0.5]]) { g.beginPath(); g.ellipse(x, y + dy, q * 1.25, q * 0.85, 0, 0, 6.3); g.fill(); } }
    g.fillStyle = '#fff4dc'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(2.65 + (i % 3) * 0.24, 1.45 + Math.floor(i / 3) * 0.17, 0.09, 0.065, 0, 0, 6.3); g.fill(); } g.fillStyle = '#e8473f'; g.beginPath(); g.arc(1.2, 1.62, 0.17, 0, 6.3); g.fill(); g.fillStyle = '#5fb04a'; g.fillRect(1.18, 1.36, 0.05, 0.12);
    for (const [x, y] of [[0.8, 0.52], [1.95, 0.68], [2.35, 0.6], [3.3, 0.7], [3.9, 0.9], [1.35, 1.15], [2.8, 1.05]]) { g.fillStyle = '#d8794a'; for (const d of [-0.1, 0, 0.1]) { g.beginPath(); g.arc(x + d, y, 0.062, 0, 6.3); g.fill(); } g.strokeStyle = '#d8794a'; g.lineWidth = 0.022; for (const d of [-0.07, 0, 0.07]) { g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d * 1.5, y + 0.12); g.stroke(); } }
  } },
};
// what is under each world: [first find, second find] for its three levels
const UNDER = {
  groundworks: [['bones', 'mole'], ['ants', 'chest'], ['mole', 'bones']],
  pipeworks: [['chest', 'mole'], ['bones', 'ants'], ['mole', 'chest']],
  grove: [['mole', 'ants'], ['bones', 'chest'], ['ants', 'mole']],
  nightshift: [['mole', 'chest'], ['ants', 'bones'], ['bones', 'mole']],
};
const DIM = { groundworks: '#ffffff', pipeworks: '#e4e8ec', grove: '#dfe0cc', nightshift: '#8c93b4' };

// where the big boards are on the near sheet, World 1 [x, y, scale]
const WALL = [[10.2, 7.3, 1], [46.2, 6.7, 0.85], [61.4, 7.3, 1]];

export class Doodles {
  constructor(scene) { this.scene = scene; this.made = []; }

  put(c, x, y, z, s = 1, tint = '#ffffff', rot = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(c.w * s, c.h * s), new THREE.MeshBasicMaterial({ map: c.t, color: tint, transparent: true, depthWrite: false }));
    m.position.set(x, y, z); m.rotation.z = rot; m.renderOrder = z > 0 ? 1 : z; m.name = 'doodle';
    m.userData.y = y; m.userData.rot = rot;
    this.scene.add(m); this.made.push(m);
    return m;
  }

  setLevel(world, i, level) {
    this.clear();
    const names = Object.keys(DRAWN);
    if (world === 'groundworks') WALL.forEach(([x, y, s], k) => this.put(drawing(names[(k + i) % names.length]), x, y, -1.93, s, '#ffffff', (k % 2 ? 1 : -1) * 0.04));

    // the finds: under unbroken ground, one early and one late, and whatever
    // small thing was buried there makes room
    const finds = (UNDER[world] || UNDER.groundworks)[i % 3];
    const solid = (x, w) => { for (let c = Math.floor(x - w / 2 - 0.6); c <= x + w / 2 + 0.6; c++) if (!level.solidCell(c, 3) || !level.solidCell(c, 0) || level.solidCell(c, 4)) return false; return x - w / 2 > 1 && x + w / 2 < level.w - 2; };
    finds.forEach((name, k) => {
      const f = FOUND[name], want = level.w * (k ? 0.63 : 0.16) + i * 1.5;
      let x = null;
      for (let d = 0; d < 40 && x === null; d += 0.5) x = solid(want + d, f.w) ? want + d : solid(want - d, f.w) ? want - d : null;
      if (x === null) return;
      const y = 3.45 - f.h / 2;
      level.clearFinds?.(x, y, f.w, f.h);
      this.put(card('found:' + name, f.w, f.h, f.draw), x, y, 0.93, 1, DIM[world] || DIM.groundworks);
    });
  }

  /** The drawings ride the wall when it jumps, and flap on their tape. */
  update(lift) {
    for (const m of this.made) if (m.position.z < 0) { m.position.y = m.userData.y + lift * 1.3; m.rotation.z = m.userData.rot + lift * 0.35; }
  }

  clear() {
    for (const m of this.made) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.made = [];
  }
}
