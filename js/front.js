// EERI: WHAT GOES BY RIGHT IN FRONT OF THE LENS, and what hangs from the top of the set.
// The first is a few big simple shapes, out of focus, along the bottom of the picture: never in
// front of him, and js/main.js folds away any that would stand over a hole or a way down.
// The second is painted (art brief, pack X), and hangs behind everything he can stand on.
//
// Cut, and blurred a touch, by art-src/tools/build-front2.py.
import * as THREE from 'three';
import { cutMat } from './craft.js?v=138';
import { BOX, SHEET } from './life.js?v=138';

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
export const PACE = 1.85;                                              // how much quicker than he does it all goes by
const some = (world) => (k) => { const s = Math.sin(k * 91.7 + world.length * 13.1) * 43758.5; return s - Math.floor(s); };
const plane = ([bx, by, bw, bh], [W, H], w, mat, py = 0) => {
  const h = w * bh / bw, geo = new THREE.PlaneGeometry(w, h).translate(0, h * (0.5 - py), 0), u = geo.attributes.uv;
  for (let j = 0; j < 4; j++) u.setXY(j, (bx + u.getX(j) * bw) / W, 1 - (by + (1 - u.getY(j)) * bh) / H);
  const m = new THREE.Mesh(geo, mat); m.userData.noShadow = true; return m;
};
// a step out of the light, like anything that close to a lens
const paint = (world, part) => cutMat(part[0], { color: world === 'nightshift' ? '#a3acd0' : '#e6e0da', alphaTest: 0.04, depthWrite: false });

// ---- RIGHT UP AGAINST THE LENS ----------------------------------------------------------------
// There were little painted scenes here, each on a hill of its own, and they stood so near the set that they read as
// more things on the ground (the owner: "they need to be closer to the screen, or simple items that are really close to
// the screen"). So: one simple shape at a time, big, a little out of focus, in the bottom of the PICTURE and not of the
// world. It goes by almost twice as fast as he does, and it ducks as he passes: it never comes as high as his boots.
const INK = { groundworks: ['#2f6b46', '#3f8a55', '#e98a2f', '#fff0d6', '#3a4f5c'], pipeworks: ['#1f6a68', '#2f8c80', '#4f8fb0', '#dff3ee', '#2b5368'], farm: ['#4f7a34', '#6f9a3c', '#d99a2c', '#ffe9a8', '#7a5230'], grove: ['#215a3c', '#2f7a4c', '#c9553f', '#ffeed6', '#4a3a2c'], nightshift: ['#141d3a', '#1d2a4e', '#31407a', '#8fa0dc', '#101730'], yard: ['#3c6f4a', '#4f8d58', '#e0a02c', '#fff0d6', '#3d4a58'] };
const leaf = (g, c, x, y, l, w, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * 0.45, 0, -l); g.quadraticCurveTo(-w, -l * 0.45, 0, 0); g.fill(); g.restore(); };
const clump = (g, [a, b], x, n, l, w, spread, y = 400) => { for (let k = 0; k < n; k++) { const t = n > 1 ? k / (n - 1) * 2 - 1 : 0; leaf(g, k % 2 ? b : a, x + t * 26, y, l * (1 - 0.3 * t * t) * (0.86 + 0.14 * ((k * 7) % 3)), w, t * spread); } };
const bar = (g, c, x, y, w, h, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
// each on a sheet 512 by 384, its foot off the bottom of it
const SHAPES = {
  leaves: (g, I) => { clump(g, I, 250, 9, 300, 62, 1.15); },
  blades: (g, I) => { clump(g, I, 150, 7, 250, 22, 0.6); clump(g, [I[1], I[0]], 350, 7, 310, 24, 0.55); },
  cone: (g, I, w) => { if (w === 'groundworks') clump(g, I, 400, 5, 190, 26, 0.8); g.fillStyle = I[2]; g.beginPath(); g.moveTo(196, 92); g.lineTo(244, 92); g.lineTo(330, 400); g.lineTo(110, 400); g.fill(); g.fillStyle = I[3]; g.beginPath(); g.moveTo(171, 184); g.lineTo(269, 184); g.lineTo(290, 258); g.lineTo(150, 258); g.fill(); },
  hoops: (g, I, w) => { for (const [x, y, r, c] of [[170, 290, 118, I[4]], [350, 320, 96, I[2]]]) { g.strokeStyle = c; g.lineWidth = 40; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } if (w !== 'nightshift') clump(g, I, 470, 4, 170, 28, 0.5); },
  reeds: (g, I) => { clump(g, I, 250, 9, 290, 18, 0.5); for (const [x, y, a] of [[190, 110, -0.1], [262, 70, 0.04], [330, 128, 0.16]]) { g.save(); g.translate(x, y); g.rotate(a); bar(g, I[4], -4, 40, 8, 320); bar(g, '#7a5138', -15, 0, 30, 92, 15); g.restore(); } },
  fence: (g, I) => { for (const x of [70, 220, 370]) { bar(g, I[4], x, 120, 50, 300, 10); } for (const y of [176, 274]) bar(g, I[4], 0, y, 512, 34, 10); clump(g, I, 300, 5, 190, 26, 0.9); },
  wheat: (g, I) => { for (let k = 0; k < 6; k++) { const x = 110 + k * 58, a = (k - 2.5) * 0.09, t = 96 + (k * 37) % 60; g.save(); g.translate(x, 400); g.rotate(a); bar(g, I[0], -7, t - 400, 14, 400 - t + 20); for (let j = 0; j < 5; j++) for (const s of [-1, 1]) leaf(g, j % 2 ? I[2] : '#e8b84a', 0, t - 400 + 20 + j * 24, 48, 15, s * 0.6); leaf(g, '#e8b84a', 0, t - 385, 50, 15, 0); g.restore(); } },
  fern: (g, I) => { for (const [x, a] of [[250, -0.75], [256, -0.2], [262, 0.34], [268, 0.9]]) { g.save(); g.translate(x, 400); g.rotate(a); bar(g, I[0], -4, -300, 8, 310); for (let j = 0; j < 9; j++) for (const s of [-1, 1]) leaf(g, j % 2 ? I[0] : I[1], 0, -40 - j * 29, 92 - j * 7, 17, s * 1.05); g.restore(); } },
  caps: (g, I) => { clump(g, I, 420, 5, 200, 30, 0.8); for (const [x, y, r] of [[170, 190, 120], [330, 282, 74]]) { bar(g, I[3], x - r * 0.24, y - 4, r * 0.48, 260, 16); g.fillStyle = I[2]; g.beginPath(); g.ellipse(x, y, r, r * 0.84, 0, Math.PI, 0); g.fill(); g.fillStyle = I[3]; for (const [a, b, c] of [[-0.45, -0.3, 0.13], [0.06, -0.52, 0.15], [0.52, -0.24, 0.11]]) { g.beginPath(); g.arc(x + a * r, y + b * r, c * r, 0, 7); g.fill(); } } },
  // things that belong to the place, and not to any meadow
  tyres: (g, I) => { for (const [x, y, r] of [[170, 300, 130], [372, 330, 100]]) { g.fillStyle = I[4]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#566372'; g.lineWidth = 9; for (let k = 0; k < 20; k++) { const q = k * Math.PI / 10; g.beginPath(); g.moveTo(x + Math.cos(q) * r * 0.86, y + Math.sin(q) * r * 0.86); g.lineTo(x + Math.cos(q + 0.1) * r, y + Math.sin(q + 0.1) * r); g.stroke(); } g.fillStyle = I[2]; g.beginPath(); g.arc(x, y, r * 0.48, 0, 7); g.fill(); g.fillStyle = I[4]; g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.fill(); } },
  barrier: (g, I) => { for (const x of [90, 380]) bar(g, I[4], x, 100, 40, 320, 8); for (const y of [130, 262]) { g.save(); g.beginPath(); g.roundRect ? g.roundRect(20, y, 470, 84, 12) : g.rect(20, y, 470, 84); g.clip(); g.fillStyle = I[3]; g.fillRect(20, y, 470, 84); g.fillStyle = I[2]; for (let k = -1; k < 6; k++) { g.beginPath(); g.moveTo(30 + k * 100, y + 84); g.lineTo(80 + k * 100, y + 84); g.lineTo(130 + k * 100, y); g.lineTo(80 + k * 100, y); g.fill(); } g.restore(); } },
  pipe: (g, I) => { const c = '#2f8c80', d = '#1f6a68'; bar(g, c, 130, 180, 120, 260, 4); g.fillStyle = c; g.beginPath(); g.moveTo(130, 200); g.quadraticCurveTo(130, 90, 260, 90); g.lineTo(400, 90); g.lineTo(400, 210); g.lineTo(290, 210); g.quadraticCurveTo(250, 210, 250, 250); g.lineTo(130, 250); g.fill(); bar(g, d, 110, 276, 160, 42, 8); bar(g, '#e98a2f', 382, 72, 44, 156, 8); bar(g, '#8fd0c8', 156, 320, 18, 90, 9); },
  bricks: (g, I) => { for (let r = 0; r < 5; r++) for (let k = 0; k < 5 - (r >> 1); k++) bar(g, (k + r) % 3 ? '#c8623f' : '#d98a58', 30 + (r % 2 ? 46 : 0) + k * 96, 330 - r * 52, 88, 44, 7); },
  spade: (g, I) => { clump(g, I, 380, 5, 180, 30, 0.8); g.save(); g.translate(210, 400); g.rotate(0.16); bar(g, '#b87f48', -13, -300, 26, 320, 10); bar(g, I[2], -58, -326, 116, 34, 15); g.restore(); g.fillStyle = '#9a5f38'; g.beginPath(); g.ellipse(210, 404, 170, 82, 0, Math.PI, 0); g.fill(); },
  girder: (g, I) => { g.save(); g.translate(60, 250); g.rotate(-0.12); bar(g, I[2], 0, 0, 420, 34); bar(g, I[2], 0, 130, 420, 34); for (let k = 0; k < 4; k++) { g.save(); g.translate(20 + k * 100, 30); g.rotate(-0.62); bar(g, I[2], 0, 0, 22, 130); g.restore(); g.save(); g.translate(112 + k * 100, 20); g.rotate(0.62); bar(g, I[2], 0, 0, 22, 130); g.restore(); } g.restore(); },
};
const KEPT = { groundworks: ['cone', 'spade', 'leaves', 'bricks'], pipeworks: ['reeds', 'pipe', 'hoops'], farm: ['wheat', 'fence', 'leaves'], grove: ['fern', 'caps', 'leaves'], nightshift: ['barrier', 'cone', 'hoops'], yard: ['tyres', 'girder', 'cone', 'barrier'] };
// out of focus without a filter (an iPad has none for a canvas): drawn big, put down very small, and brought up again
function drawn(world, name) {
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [c, g]; };
  const [a, g] = sheet(640, 480); g.translate(64, 88); SHAPES[name](g, INK[world] || INK.groundworks, world);
  const [b, h] = sheet(80, 60), [c, k] = sheet(320, 240); h.drawImage(a, 0, 0, 80, 60); k.globalAlpha = 1; k.drawImage(b, 0, 0, 320, 240);
  // how far down the sheet it begins, so that `top` means the top of the thing and not of the paper
  const px = h.getImageData(0, 0, 80, 60).data; let at = 0; while (at < 59 && !Array.from({ length: 80 }, (_, x) => px[(at * 80 + x) * 4 + 3]).some((v) => v > 90)) at++;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.begins = at / 60 * 0.75; return t;
}

/** `n0` is which level of the world it is: begun somewhere else, each time. */
export function frontRow(scene, world, n0 = 0, w = 205) {
  const g = new THREE.Group(), q = some(world + 'level'.slice(0, n0)), names = KEPT[world] || KEPT.groundworks, mats = names.map((n) => new THREE.MeshBasicMaterial({ map: drawn(world, n), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), geo = new THREE.PlaneGeometry(1, 0.75).translate(0, -0.375, 0);
  for (let x = [26, 19, 33][n0 % 3], i = n0; x < w + 6; x += 20 + q(i) * 13, i++) {
    const one = new THREE.Group(), m = new THREE.Mesh(geo, mats[i % mats.length]); m.renderOrder = 60; m.frustumCulled = false; m.userData.noShadow = true; m.visible = false; m.scale.x = q(i * 3) > 0.5 ? 1 : -1; one.add(m);
    one.name = 'front'; one.position.x = x; Object.assign(one.userData, { x, half: 2, kind: names[i % names.length], begins: mats[i % mats.length].map.userData.begins, wide: 0.92 + q(i * 5) * 0.25, lean: 0, v: 0, t: q(i * 7) * 6 }); g.add(one);
  }
  scene.add(g); let fade = 1, want = 1; const eye = new THREE.Vector3(), D = 9, turn = new THREE.Quaternion();
  return { group: g, fade: (k) => { want = k; },
    /** once a frame, when the lens is where it is going to be. `at`: what it looks at; `him`: where his boots are */
    lens(camera, at, him, dt, still, air) {
      fade += (want - fade) * Math.min(1, dt * 8); for (const m of mats) m.opacity = fade;
      const H = Math.tan(camera.fov * Math.PI / 360) * D, W = H * camera.aspect, far = Math.abs(camera.position.z), foot = eye.set(at, Math.min(4, him), 0).project(camera).y; turn.copy(camera.quaternion);
      for (const o of g.children) {
        const u = o.userData, m = o.children[0], s = (u.x - at) * PACE * D / far, size = Math.min(H * 1.7, W * 1.35) * u.wide; u.pace = (u.x - at) * PACE; m.visible = fade > 0.02 && Math.abs(s) < W + size * 0.6; if (!m.visible) continue;
        // as high as it may come: under his boots in the middle, and a little over the path out at the sides
        const side = Math.min(1, Math.abs(s) / (W * 0.8)), top = Math.max(-0.84, Math.min(-1 + size * (0.72 - u.begins) / H, foot - 0.05 + side * side * 0.36, -0.2)); u.top = top; u.foot = foot; u.s = s / W;
        if (!still) { u.t += dt; u.v += (-u.lean * 30 - u.v * 4 + (air ? air(u.x) * 0.5 : 0)) * Math.min(dt, 0.03); u.lean += u.v * Math.min(dt, 0.03); }
        m.scale.set(Math.sign(m.scale.x) * size, size, 1); m.rotation.z = still ? 0 : Math.max(-0.12, Math.min(0.12, u.lean)) + Math.sin(u.t * 1.1) * 0.012;
        m.position.set(s - 0, top * H + size * u.begins, -D); o.position.copy(camera.position); o.quaternion.copy(turn);
      }
    } };
}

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
