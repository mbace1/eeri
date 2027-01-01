// EERI: WHAT HANGS FROM THE TOP OF THE SET, painted (art brief, pack X), behind everything he can stand on.
//
// Nothing stands in front of the lens any more. It was tried four ways, painted scenes and big soft shapes, and the owner
// (2027-01-01): "No foreground assets. They don't work." Do not bring it back.
//
// Cut, and blurred a touch, by art-src/tools/build-front2.py.
import * as THREE from 'three';
import { cutMat } from './craft.js?v=144';
import { BOX, SHEET } from './life.js?v=144';

// …and a few off the small animals' sheet (js/life.js), a loop at the top of each
const sky = (name, h) => [...BOX[name], h, [0.5], 'life', SHEET];
// [sheet, its size, the scenes at the foot, and what hangs: where the cords go (shares of its width)]
const PARTS = {
  groundworks: ['front_site', [2048, 1280], { barrier: [932, 8, 916, 423], toolbox: [8, 8, 916, 503], sand: [882, 519, 916, 298] },
    { hook: [1856, 8, 163, 382, 2.5, [0.5]], flags: [8, 835, 509, 257, 1.8, [0.03, 0.97]], cloud: sky('cloud', 1.3) }],
  pipeworks: ['front_pipes', [2048, 1280], { bend: [8, 8, 916, 517], reeds: [8, 533, 916, 455], barrels: [932, 8, 916, 511] },
    { tap: [932, 533, 350, 382, 2.5, [0.42, 0.89]], valve: [1290, 533, 158, 368, 2.4, [0.5]], ivy: [8, 996, 383, 263, 2, [0.1, 0.9]], rain: sky('rain', 1.9), rainbow: sky('rainbow', 1.6) }],
  grove: ['front_forest', [2048, 1536], { stump: [8, 564, 916, 517], log: [932, 8, 916, 536], birch: [8, 8, 916, 548] },
    { spruce: [8, 1089, 495, 337, 2.4, [0.29, 0.75]], leaves: [511, 1089, 465, 321, 2.3, [0.2, 0.75]], house: [1160, 564, 510, 347, 2.6, [0.49]] }],
  nightshift: ['front_night', [2048, 1280], { crates: [8, 8, 916, 585], flood: [932, 8, 916, 534], drum: [8, 601, 916, 444] },
    { chain: [932, 601, 247, 374, 2.4, [0.5]], bat: [1713, 601, 243, 298, 1.9, [0.12, 0.88]] }],
  farm: ['front_farm', [2048, 1536], { pumpkins: [932, 8, 916, 587], wheel: [8, 8, 916, 596], trough: [8, 612, 916, 503] },
    { apples: [1157, 612, 465, 320, 2.2, [0.2, 0.86]], flags: [461, 1123, 491, 270, 1.9, [0.03, 0.97]], onions: [932, 612, 217, 338, 2.1, [0.5]], kite: sky('kite', 2.3), martin: sky('martin', 1.7), clover: sky('clover', 1.7), bumble: sky('bumble', 1.6), cloud: sky('cloud', 1.3) }],
  yard: ['front_yard', [2048, 1024], { girders: [8, 8, 916, 604], tools: [932, 8, 916, 587] },
    { hook: [1856, 8, 172, 415, 2.5, [0.55]], cloud: sky('cloud', 1.3), bucket: [523, 620, 261, 395, 2.2, [0.5]] }],
};
const some = (world) => (k) => { const s = Math.sin(k * 91.7 + world.length * 13.1) * 43758.5; return s - Math.floor(s); };
const plane = ([bx, by, bw, bh], [W, H], w, mat, py = 0) => {
  const h = w * bh / bw, geo = new THREE.PlaneGeometry(w, h).translate(0, h * (0.5 - py), 0), u = geo.attributes.uv;
  for (let j = 0; j < 4; j++) u.setXY(j, (bx + u.getX(j) * bw) / W, 1 - (by + (1 - u.getY(j)) * bh) / H);
  const m = new THREE.Mesh(geo, mat); m.userData.noShadow = true; return m;
};
// a step out of the light, like anything that close to a lens
const paint = (world, part) => cutMat(part[0], { color: world === 'nightshift' ? '#a3acd0' : '#e6e0da', alphaTest: 0.04, depthWrite: false });

/** What hangs from the top of the set, on its cords. Each swings a little, about the rail. It hangs BEHIND everything he can
 *  stand on: in front of him it looked like something to reach, and it was pulled up when he tried (the owner). No lamps. */
export function overhead(scene, world, z, taken = [], n0 = 0, w = 205) {
  const g = new THREE.Group(), part = PARTS[world] || PARTS.groundworks, q = some(world + '..level'.slice(0, 2 + n0)), mat = paint(world, part), all = Object.values(part[3]), hung = [], top = 24; let other = null;
  const cord = new THREE.MeshBasicMaterial({ color: world === 'nightshift' ? '#5a6388' : '#e9dcc0', transparent: true });
  for (let x = 5 + q(9) * 4 + n0 * 4, i = n0; x < w + 8; x += 12 + q(i) * 9, i++) {
    if (taken.some((t) => Math.abs(t - x) < 3.6)) x += 5;                // the sun hangs there already
    if (world === 'nightshift') x = Math.round(x / 8) * 8;                // between two of its lamps
    const [, , bw, bh, h, at] = all[i % all.length], wide = h * bw / bh, y = 13.3 + q(i * 5) * 0.8, one = new THREE.Group(), drop = top - y;
    const [, , , , , , sheet, size] = all[i % all.length], f = plane(all[i % all.length], size || part[1], wide, sheet ? (other ??= paint(world, [sheet])) : mat, 0); f.geometry.translate(0, -h, 0); f.position.y = -drop; f.renderOrder = z + 0.02; one.add(f);
    for (const a of at) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.05, drop + 0.12), cord); s.position.set((a - 0.5) * wide, -drop / 2 - 0.05, -0.01); s.renderOrder = z + 0.01; s.userData.noShadow = true; one.add(s); }
    one.position.set(x, top, z + (i % 3) * 0.02); one.name = 'hanging'; one.userData.x = x; g.add(one); hung.push({ one, f, two: at.length > 1, a: 0, v: 0, b: 0, w: 0, t: q(i * 7) * 6 });
  }
  scene.add(g);
  // Each is a weight on a long cord: the wind pushes it, he pulls the air along as he runs under it, and
  // it goes on swinging after both have gone. What is on ONE cord turns about its ring as well, a moment later.
  return { group: g, hung, update(dt, p, still, air) {
    for (const H of hung) {
      const { one, f } = H, x = one.position.x, d = p ? p.x - x : 99;
      if (!still) {
        const push = (air ? air(x) : 0) * 0.16 + (Math.abs(d) < 3 ? (p.vx || 0) * 0.03 * (1 - Math.abs(d) / 3) : 0), h = Math.min(dt, 0.033); H.t += dt;
        H.v += (-H.a * 2.1 - H.v * 0.34 + push * (H.two ? 0.7 : 1)) * h; H.a += H.v * h; one.rotation.z = H.a = Math.max(-0.13, Math.min(0.13, H.a));
        if (!H.two) { H.w += (-H.b * 17 - H.w * 0.9 - H.v * 9) * h; H.b += H.w * h; f.rotation.z = H.b = Math.max(-0.5, Math.min(0.5, H.b)); f.rotation.y = Math.sin(H.t * 0.5) * 0.35 + H.b * 0.6; } else f.rotation.z = -H.a * 0.4;
      }
    }
  } };
}
