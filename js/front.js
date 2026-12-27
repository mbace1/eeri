// EERI: WHAT STANDS CLOSE TO THE LENS. Real pieces, painted ones, each on its own
// little mound at the foot of the frame (owner, 2026-12-27: "we need real foreground
// assets, these aren't it"). They stand in front of the EARTH and never in front of
// him: nothing here comes higher than the path he runs on. js/main.js folds away
// any that would stand over a hole or a way down.
//
// Cut by art-src/tools/build-front.py out of approved pictures.
import * as THREE from 'three';
import { cutMat, craftMat } from './craft.js?v=79';
import { grassOver, grassTop } from './paper.js?v=79';
import { mix } from './palette.js?v=79';

const BOX = {
  bale: [8, 8, 448, 455], barrow: [170, 471, 582, 338], boots: [603, 1559, 231, 133], brash: [8, 1108, 630, 225], can: [1323, 1108, 231, 212], cargo: [1496, 8, 406, 391], fence: [8, 1341, 673, 210], fern: [646, 1108, 669, 214], gate: [527, 837, 265, 258], grate: [1340, 1341, 171, 158],
  log: [689, 1341, 643, 158], pipes: [8, 837, 511, 263], planks: [8, 1559, 587, 152], post: [1861, 471, 145, 300], pump: [800, 837, 531, 245], roses: [1339, 837, 268, 240], sawhorse: [760, 471, 575, 322], stack: [464, 8, 292, 451], studs: [1343, 471, 510, 316], stump: [764, 8, 724, 435], valve: [8, 471, 154, 358],
};
// what each world has, how tall a piece stands, and what shares its mound with it
const SETS = {
  groundworks: [[['sawhorse', 2.1]], [['barrow', 2]], [['planks', 0.95], ['studs', 1.9]], [['fern', 1.4]], [['pipes', 1.7]]],
  pipeworks: [[['pipes', 1.8]], [['valve', 2.5], ['grate', 1.3]], [['pump', 2.1]], [['fern', 1.4]], [['sawhorse', 1.9]]],
  grove: [[['stump', 2.4]], [['fern', 1.8]], [['log', 1.3]], [['brash', 1.8]], [['log', 1.2], ['fern', 1.3]]],
  farm: [[['fence', 1.7], ['roses', 1.6]], [['bale', 2.2]], [['can', 1.3], ['boots', 0.9]], [['gate', 2], ['fence', 1.6]], [['post', 1.9], ['roses', 1.6]], [['barrow', 2]]],
  nightshift: [[['cargo', 2.4]], [['sawhorse', 2]], [['grate', 1.3], ['valve', 2.4]], [['pipes', 1.7]]],
};
const FOOT = 1.2;                                                     // how low they stand

export function frontRow(scene, world, z, w = 165) {
  const g = new THREE.Group(), set = SETS[world] || SETS.groundworks, night = world === 'nightshift', q = (k) => { const s = Math.sin(k * 91.7 + world.length * 13.1) * 43758.5; return s - Math.floor(s); };
  const mat = cutMat('front', night ? { color: '#8e9cc8' } : {}), back = cutMat('front', { color: night ? '#20263c' : '#4b3a2a' }), soils = [0, 0.16, 0.3].map((k) => craftMat(mix(grassTop(world), night ? '#0b1224' : '#1f4a2a', k + (night ? 0.45 : 0.12)), 'felt'));
  for (let x = 13, i = 0; x < w + 6; x += 12.5 + q(i) * 7, i++) {
    const team = set[i % set.length], one = new THREE.Group(), wide = team.map(([n, h]) => 1.15 * h * BOX[n][2] / BOX[n][3]), all = wide.reduce((a, b) => a + b, 0) + (team.length - 1) * 0.15;
    const half = all / 2 + 3.4, rise = (t) => { const a = Math.min(1, Math.abs(t / half)); return FOOT + 0.14 - a * a * (3 - 2 * a) * 3; };
    // the mound, down past the bottom of any frame
    // in three sheets of felt, each a little lower and darker, like the hills behind
    soils.forEach((m, n) => {
      const s = new THREE.Shape(), e = half - n * 0.35, wob = (t) => rise(t * half / e) - n * 0.42 - (n ? Math.sin(t * 1.7 + n * 2 + i) * 0.09 : 0);
      s.moveTo(-e, -4); for (let k = 0; k <= 40; k++) { const t = -e + e * 2 * k / 40; s.lineTo(t, wob(t)); } s.lineTo(e, -4); s.closePath();
      const o = new THREE.Mesh(new THREE.ShapeGeometry(s), m); o.position.z = 0.04 + n * 0.012; one.add(o);
    });
    let at = -all / 2;
    team.forEach(([n, h0], k) => {
      const h = h0 * 1.15;
      const [bx, by, bw, bh] = BOX[n], geo = new THREE.PlaneGeometry(wide[k], h).translate(0, h / 2, 0), u = geo.attributes.uv;
      for (let j = 0; j < 4; j++) u.setXY(j, (bx + u.getX(j) * bw) / 2048, 1 - (by + (1 - u.getY(j)) * bh) / 2048);
      const mid = at + wide[k] / 2, f = new THREE.Mesh(geo, mat), b = new THREE.Mesh(geo, back); at += wide[k] + 0.15;
      const y = rise(Math.abs(mid) + wide[k] * 0.3) - 0.05; f.position.set(mid, y, 0); b.position.set(mid + 0.05, y - 0.05, -0.06); if (q(i * 3 + k) > 0.5) f.scale.x = b.scale.x = -1; one.add(b, f);
    });
    const grass = grassOver(world, -half + 0.15, half - 0.15, rise, 0.08); if (night) { grass.material = grass.material.clone(); grass.material.color.set('#6d7896'); } one.add(grass);
    one.traverse((o) => { if (o.isMesh) { o.userData.noShadow = true; o.renderOrder = 6; } });
    one.position.set(x, 0, z + (i % 2) * 0.12); one.name = 'front'; one.userData.x = x; one.userData.half = all / 2 + 0.6; g.add(one);
  }
  scene.add(g); return g;
}
