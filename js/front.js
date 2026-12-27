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
// what each world has: [piece, how tall, how far along], the ones in front last. The
// leaves stand on the feet of things, so that nothing is a sticker on the glass.
const SETS = {
  groundworks: [[['sawhorse', 3], ['fern', 1.7, -2], ['fern', 1.35, 2.3]], [['barrow', 2.9], ['fern', 1.3, 2.4]], [['studs', 2.7, 1.2], ['planks', 1.5, -1.2], ['fern', 1.4, 2.8]], [['fern', 2.4, -0.6], ['fern', 1.7, 2.6]], [['pipes', 2.8], ['fern', 1.5, -2.6]]],
  pipeworks: [[['pipes', 2.9], ['fern', 1.4, 2.8]], [['valve', 3.2, -0.8], ['grate', 1.9, 0.9], ['fern', 1.3, -2.2]], [['pump', 2.9], ['fern', 1.3, 2.9]], [['fern', 2.3], ['valve', 2.9, 2.6]], [['sawhorse', 2.9], ['fern', 1.5, -2.2]]],
  grove: [[['stump', 3.1]], [['fern', 2.5], ['fern', 1.6, 3]], [['log', 1.9], ['fern', 1.7, 2.9]], [['brash', 2.5]], [['log', 1.8, 0.8], ['fern', 2, -2.6]]],
  farm: [[['fence', 2.3], ['roses', 2.2, 2.8]], [['bale', 2.9], ['fern', 1.3, -1.6]], [['can', 2.1], ['boots', 1.3, 1.9], ['roses', 1.7, -1.9]], [['gate', 2.7], ['fence', 2.2, 5], ['roses', 1.7, 2]], [['post', 2.8], ['roses', 1.9, 1.3], ['fern', 1.3, -1.5]], [['barrow', 2.8], ['roses', 1.6, 2.6]]],
  nightshift: [[['cargo', 3.2]], [['sawhorse', 2.8], ['grate', 1.6, 2.2]], [['valve', 3, 0.8], ['grate', 2, -0.7]], [['pipes', 2.7], ['sawhorse', 2, 3.2]]],
};
const LEAF = /fern|roses/;
const FOOT = 0.45;                                                    // low enough that the bottom of the picture cuts them

export function frontRow(scene, world, z, w = 165) {
  const g = new THREE.Group(), set = SETS[world] || SETS.groundworks, night = world === 'nightshift', q = (k) => { const s = Math.sin(k * 91.7 + world.length * 13.1) * 43758.5; return s - Math.floor(s); };
  // a step out of the light, like anything that close to a lens
  const mat = cutMat('front', { color: night ? '#7e8cb8' : '#dcd6d0', alphaTest: 0.04, depthWrite: false }), soils = [0, 0.16, 0.3].map((k) => craftMat(mix(grassTop(world), night ? '#0b1224' : '#1f4a2a', k + (night ? 0.45 : 0.2)), 'felt'));
  for (let x = 13, i = 0; x < w + 6; x += 14.5 + q(i) * 8, i++) {
    const flip = q(i * 3) > 0.5 ? -1 : 1, team = set[i % set.length].map(([n, h, at = 0], k) => ({ n, h: LEAF.test(n) && k ? h * 1.4 : h, at: at * flip })), one = new THREE.Group();
    team.forEach((t) => { t.w = t.h * BOX[t.n][2] / BOX[t.n][3]; });
    const lo = Math.min(...team.map((t) => t.at - t.w / 2)), hi = Math.max(...team.map((t) => t.at + t.w / 2)), mid = (lo + hi) / 2, half = (hi - lo) / 2 + 3, rise = (t) => { const a = Math.min(1, Math.abs((t - mid) / half)); return FOOT + 0.2 - a * a * (3 - 2 * a) * 2.6; };
    // the hill they stand on, for a screen tall enough to see it: three sheets of felt
    soils.forEach((m, n) => {
      const s = new THREE.Shape(), e = half - n * 0.35, X = (k) => mid - e + e * 2 * k / 40, y = (t) => rise(mid + (t - mid) * half / e) - n * 0.42 - (n ? Math.sin(t * 1.7 + n * 2 + i) * 0.09 : 0);
      s.moveTo(mid - e, -4); for (let k = 0; k <= 40; k++) s.lineTo(X(k), y(X(k))); s.lineTo(mid + e, -4); s.closePath();
      const o = new THREE.Mesh(new THREE.ShapeGeometry(s), m); o.position.z = 0.04 + n * 0.012; one.add(o);
    });
    team.forEach((t, k) => {
      const [bx, by, bw, bh] = BOX[t.n], geo = new THREE.PlaneGeometry(t.w, t.h).translate(0, t.h / 2, 0), u = geo.attributes.uv;
      for (let j = 0; j < 4; j++) u.setXY(j, (bx + u.getX(j) * bw) / 2048, 1 - (by + (1 - u.getY(j)) * bh) / 2048);
      const f = new THREE.Mesh(geo, mat); f.position.set(t.at, Math.min(rise(t.at - t.w * 0.3), rise(t.at + t.w * 0.3)) - 0.06, k * 0.012); f.scale.x = flip; f.renderOrder = 6 + k * 0.1; f.userData.k = 1; one.add(f);
    });
    const grass = grassOver(world, mid - half + 0.15, mid + half - 0.15, rise, 0.08); if (night) { grass.material = grass.material.clone(); grass.material.color.set('#6d7896'); } grass.renderOrder = 7; grass.userData.k = 1; one.add(grass);
    one.traverse((o) => { if (o.isMesh) { o.userData.noShadow = true; if (!o.userData.k) o.renderOrder = 5.9; } });
    one.position.set(x, 0, z + (i % 2) * 0.12); one.name = 'front'; one.userData.x = x + mid; one.userData.half = (hi - lo) / 2 + 0.4; g.add(one);
  }
  scene.add(g); return g;
}
