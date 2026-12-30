// EERI: WHAT STANDS CLOSE TO THE LENS, and what hangs there. Each world has its own
// three little scenes for the foot of the frame and four things for the top of it,
// painted for exactly this (art brief, pack X). They stand in front of the EARTH and
// never in front of him: nothing here comes higher than the path he runs on, and what
// hangs, hangs clear of his head. js/main.js folds away any that would stand over a hole
// or a way down.
//
// Cut, and blurred a touch, by art-src/tools/build-front2.py.
import * as THREE from 'three';
import { cutMat, craftMat } from './craft.js?v=132';
import { grassOver, grassTop } from './paper.js?v=132';
import { mix } from './palette.js?v=132';
import { BOX, SHEET } from './life.js?v=132';
import { RESIDENTS } from './farm-cast.js?v=132';

// …and a few off the small animals' sheet (js/life.js), a loop at the top of each
const sky = (name, h) => [...BOX[name], h, [0.5], 'life', SHEET];
// [sheet, its size, the scenes at the foot, and what hangs: where the cords go (shares of its width)]
const PARTS = {
  groundworks: ['front_site', [2048, 1280], { barrier: [932, 8, 916, 423], toolbox: [8, 8, 916, 503], sand: [882, 519, 916, 298] },
    { hook: [1856, 8, 163, 382, 2.5, [0.5]], flags: [8, 835, 509, 257, 1.8, [0.03, 0.97]], swing: [8, 519, 406, 308, 2.3, [0.12, 0.87]], lamp: [422, 519, 452, 307, 2.1, [0.04, 0.96]] }],
  pipeworks: ['front_pipes', [2048, 1280], { bend: [8, 8, 916, 517], reeds: [8, 533, 916, 455], barrels: [932, 8, 916, 511] },
    { tap: [932, 533, 350, 382, 2.5, [0.42, 0.89]], valve: [1290, 533, 158, 368, 2.4, [0.5]], ivy: [8, 996, 383, 263, 2, [0.1, 0.9]], porthole: [1456, 533, 223, 282, 2.1, [0.5]], rain: sky('rain', 1.9), rainbow: sky('rainbow', 1.6) }],
  grove: ['front_forest', [2048, 1536], { stump: [8, 564, 916, 517], log: [932, 8, 916, 536], birch: [8, 8, 916, 548] },
    { spruce: [8, 1089, 495, 337, 2.4, [0.29, 0.75]], leaves: [511, 1089, 465, 321, 2.3, [0.2, 0.75]], house: [1160, 564, 510, 347, 2.6, [0.49]], ladder: [932, 564, 220, 348, 2.6, [0.16, 0.84]] }],
  nightshift: ['front_night', [2048, 1280], { crates: [8, 8, 916, 585], flood: [932, 8, 916, 534], drum: [8, 601, 916, 444] },
    { lamps: [1187, 601, 518, 351, 2.3, [0.1, 0.9]], chain: [932, 601, 247, 374, 2.4, [0.5]], bulbs: [8, 1053, 546, 203, 1.4, [0.03, 0.97]], bat: [1713, 601, 243, 298, 1.9, [0.12, 0.88]] }],
  farm: ['front_farm', [2048, 1536], { pumpkins: [932, 8, 916, 587], wheel: [8, 8, 916, 596], trough: [8, 612, 916, 503] },
    { apples: [1157, 612, 465, 320, 2.2, [0.2, 0.86]], flags: [461, 1123, 491, 270, 1.9, [0.03, 0.97]], onions: [932, 612, 217, 338, 2.1, [0.5]], lantern: [166, 1186, 128, 203, 1.55, [0.5]], kite: sky('kite', 2.3), martin: sky('martin', 1.7), clover: sky('clover', 1.7), bumble: sky('bumble', 1.6), cloud: sky('cloud', 1.3) }],
  yard: ['front_yard', [2048, 1024], { girders: [8, 8, 916, 604], tools: [932, 8, 916, 587] },
    { hook: [1856, 8, 172, 415, 2.5, [0.55]], girder: [8, 620, 507, 402, 2.4, [0.13, 0.87]], bucket: [523, 620, 261, 395, 2.2, [0.5]], lamp: [792, 620, 468, 393, 2.2, [0.04, 0.96]] }],
};
// who sits behind the front hills on a stick, and looks over the top when he comes by
const FOLKS = { groundworks: ['paint', 'forklift', 'mole'], pipeworks: ['frog', 'crab', 'drip'], farm: ['farmgirl', 'grandpa', 'hedgehog', 'grandma'], grove: ['hedgehog', 'owl', 'beaver', 'frog'], nightshift: ['bat', 'owl', 'moth'], yard: ['mixer', 'forklift', 'paint'] };
export const AHEAD = 0.2;                                             // how much more than its depth asks for
const FOOT = 0.4, WIDE = 5;                                           // low enough that the bottom of the picture cuts them
const some = (world) => (k) => { const s = Math.sin(k * 91.7 + world.length * 13.1) * 43758.5; return s - Math.floor(s); };
const plane = ([bx, by, bw, bh], [W, H], w, mat, py = 0) => {
  const h = w * bh / bw, geo = new THREE.PlaneGeometry(w, h).translate(0, h * (0.5 - py), 0), u = geo.attributes.uv;
  for (let j = 0; j < 4; j++) u.setXY(j, (bx + u.getX(j) * bw) / W, 1 - (by + (1 - u.getY(j)) * bh) / H);
  const m = new THREE.Mesh(geo, mat); m.userData.noShadow = true; return m;
};
// a step out of the light, like anything that close to a lens
const paint = (world, part) => cutMat(part[0], { color: world === 'nightshift' ? '#a3acd0' : '#e6e0da', alphaTest: 0.04, depthWrite: false });

/** `n` is which level of the world it is: the same pieces, begun somewhere else, each time. */
export function frontRow(scene, world, z, n0 = 0, w = 205) {
  const g = new THREE.Group(), part = PARTS[world] || PARTS.groundworks, night = world === 'nightshift', q = some(world + 'level'.slice(0, n0)), mat = paint(world, part), low = Object.values(part[2]), lean = [], stage = [], folk = paint(world, ['residents']), wood = craftMat(night ? '#5a5570' : '#b98a55', 'balsa');
  const soils = [0, 0.16, 0.3].map((k) => craftMat(mix(grassTop(world), night ? '#0b1224' : '#1f4a2a', k + (night ? 0.45 : 0.2)), 'felt'));
  for (let x = [24, 20, 28][n0 % 3], i = n0; x < w + 6; x += 17 + q(i) * 9, i++) {
    const one = new THREE.Group(), half = WIDE / 2 + 2.4, rise = (t) => { const a = Math.min(1, Math.abs(t / half)); const past = Math.max(0, Math.abs(t) - half + 1.6); return FOOT + 0.25 - a * a * (3 - 2 * a) * 2.4 - past * past * 0.62; }, out = half + 2.6;
    // the hill they stand on, for a screen tall enough to see it: three sheets of felt
    soils.forEach((m, n) => {
      const s = new THREE.Shape(), e = out - n * 0.35, X = (k) => -e + e * 2 * k / 60, y = (t) => rise(t * out / e) - n * 0.42 - (n ? Math.sin(t * 1.7 + n * 2 + i) * 0.09 : 0);
      s.moveTo(-e, -16); for (let k = 0; k <= 60; k++) s.lineTo(X(k), y(X(k))); s.lineTo(e, -16); s.closePath();
      const o = new THREE.Mesh(new THREE.ShapeGeometry(s), m); o.position.z = 0.04 + n * 0.012; one.add(o);
    });
    const f = plane(low[i % low.length], part[1], WIDE, mat); f.position.set(0, FOOT - 0.12, 0.01); f.scale.x = i % 2 ? -1 : 1; f.renderOrder = 6; f.userData.k = 1; one.add(f); lean.push({ f, x, s: { a: 0, v: 0 } });
    // one on a stick, from below: down there until he is near, and it never comes higher than the path
    {
      const names = FOLKS[world] || FOLKS.groundworks, box = RESIDENTS[names[i % names.length]], tall = 1.75, pup = new THREE.Group(), m = plane(box, [2048, 1280], tall * box[2] / box[3], folk), stick = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 3), wood); m.renderOrder = 5.7; stick.position.set(0, -1.4, -0.01); stick.renderOrder = 5.6;
      for (const o of [m, stick]) { o.userData.k = 1; o.userData.noShadow = true; } pup.add(stick, m); pup.position.set((i % 2 ? -1 : 1) * 2.05, -2.4, -0.06); pup.visible = false; one.add(pup); stage.push({ pup, x, k: 0, v: 0, hop: 0, hv: 0, t: i * 1.7, face: 1, px: pup.position.x });
    }
    const grass = grassOver(world, 0.15 - out, out - 0.15, rise, 0.08); if (night) { grass.material = grass.material.clone(); grass.material.color.set('#6d7896'); } grass.renderOrder = 7; grass.userData.k = 1; one.add(grass);
    one.traverse((o) => { if (o.isMesh) { o.userData.noShadow = true; if (!o.userData.k) o.renderOrder = 5.9; } });
    one.position.set(x, 0, z + (i % 2) * 0.12); one.name = 'front'; one.userData.x = x; one.userData.half = WIDE / 2 + 0.4 + 12 * AHEAD; g.add(one);          // …wherever on the screen it has got to
  }
  scene.add(g); let t = 0;
  // he runs past, and they feel it
  // …and they go by quicker than he does: they are nearer the lens than he is (js/distance.js)
  const slide = (at) => { for (const o of g.children) o.position.x = o.userData.x + (o.userData.x - at) * AHEAD; };
  return { group: g, slide, stage, update(dt, p, air) {
    t += dt;
    for (const q of stage) {
      const one = q.pup.parent, d = p ? p.x - one.position.x : 99, near = one.visible && Math.abs(d) < 6.5 && p.y > 3.4; q.t += dt;
      q.v += (((near ? 1 : 0) - q.k) * (near ? 46 : 22) - q.v * (near ? 6.5 : 9)) * dt; q.k = Math.max(0, q.k + q.v * dt); q.pup.visible = q.k > 0.01; if (!q.pup.visible) { q.hop = q.hv = 0; continue; }
      // he jumps: so does it, a moment later and not as well
      if (near && p.vy > 6 && q.hop <= 0 && !q.was) q.hv = 3.1; q.was = p.vy > 6; q.hv -= 13 * dt; q.hop = Math.max(0, q.hop + q.hv * dt); if (q.hop <= 0) q.hv = Math.max(0, q.hv);
      q.face += ((d < 0 ? -1 : 1) - q.face) * Math.min(1, dt * 6); q.pup.position.y = Math.min(1.72, -1.1 + 2.75 * Math.min(1.08, q.k)) + Math.min(0.34, q.hop); q.pup.scale.x = q.face; q.pup.rotation.z = Math.sin(q.t * 4.2) * 0.07 + Math.sin(q.t * 11) * 0.05 * Math.max(0, 1 - Math.abs(d) / 3);
    }
    for (const { f, s } of lean) { const x = f.parent.position.x; if (p && Math.abs(p.x - x) < 2.2 && Math.abs(p.vx || 0) > 2) s.v += Math.sign(p.vx) * dt * 2.4; s.v += (-s.a * 60 - s.v * 5 + (air ? air(x) * 1.5 : 0)) * dt; s.a += s.v * dt; f.rotation.z = -s.a; }
  } };
}

/** What hangs from the top of the set, on its cords. Each swings a little, about the rail. */
export function overhead(scene, world, z, taken = [], n0 = 0, w = 205) {
  const g = new THREE.Group(), part = PARTS[world] || PARTS.groundworks, q = some(world + '..level'.slice(0, 2 + n0)), mat = paint(world, part), all = Object.values(part[3]), hung = [], top = 24; let other = null;
  const cord = new THREE.MeshBasicMaterial({ color: world === 'nightshift' ? '#5a6388' : '#e9dcc0', transparent: true });
  for (let x = 5 + q(9) * 4 + n0 * 4, i = n0; x < w + 8; x += 12 + q(i) * 9, i++) {
    if (taken.some((t) => Math.abs(t - x) < 3.6)) x += 5;                // the sun hangs there already
    if (world === 'nightshift') x = Math.round(x / 8) * 8;                // between two of its lamps
    const [, , bw, bh, h, at] = all[i % all.length], wide = h * bw / bh, y = 13.3 + q(i * 5) * 0.8, one = new THREE.Group(), drop = top - y;
    const [, , , , , , sheet, size] = all[i % all.length], f = plane(all[i % all.length], size || part[1], wide, sheet ? (other ??= paint(world, [sheet])) : mat, 0); f.geometry.translate(0, -h, 0); f.position.y = -drop; f.renderOrder = z + 0.02; one.add(f);
    for (const a of at) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.05, drop + 0.12), cord); s.position.set((a - 0.5) * wide, -drop / 2 - 0.05, -0.01); s.renderOrder = z + 0.01; s.userData.noShadow = true; one.add(s); }
    one.position.set(x, top, z + (i % 3) * 0.02); one.name = 'hanging'; one.userData.x = x; g.add(one); hung.push({ one, f, two: at.length > 1, low: y - h, half: wide / 2 + 1.1, up: 0, a: 0, v: 0, b: 0, w: 0, t: q(i * 7) * 6 });
  }
  scene.add(g);
  const slide = (at) => { for (const o of g.children) o.position.x = o.userData.x + (o.userData.x - at) * AHEAD * 0.6; };
  // Each is a weight on a long cord: the wind pushes it, he pulls the air along as he runs under it, and
  // it goes on swinging after both have gone. What is on ONE cord turns about its ring as well, a moment later.
  return { group: g, slide, hung, update(dt, p, still, air) {
    for (const H of hung) {
      const { one, f } = H, x = one.position.x, d = p ? p.x - x : 99, up = p && Math.abs(d) < H.half + Math.abs(p.vx || 0) * 0.25 && p.y + 4 > H.low ? 1 : 0;
      if (!still) {
        const push = (air ? air(x) : 0) * 0.16 + (Math.abs(d) < 3 ? (p.vx || 0) * 0.03 * (1 - Math.abs(d) / 3) : 0), h = Math.min(dt, 0.033); H.t += dt;
        H.v += (-H.a * 2.1 - H.v * 0.34 + push * (H.two ? 0.7 : 1)) * h; H.a += H.v * h; one.rotation.z = H.a = Math.max(-0.13, Math.min(0.13, H.a));
        if (!H.two) { H.w += (-H.b * 17 - H.w * 0.9 - H.v * 9) * h; H.b += H.w * h; f.rotation.z = H.b = Math.max(-0.5, Math.min(0.5, H.b)); f.rotation.y = Math.sin(H.t * 0.5) * 0.35 + H.b * 0.6; } else f.rotation.z = -H.a * 0.4;
      }
      if (H.up !== up) { H.up += Math.sign(up - H.up) * Math.min(Math.abs(up - H.up), dt * (up ? 3.4 : 0.8)); one.position.y = top + 6 * H.up * H.up * (3 - 2 * H.up); }     // somebody pulls it up when he is as high as that
    }
  } };
}
