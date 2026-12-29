// EERI — PAPER: the grass he runs on, and what hangs over his head.
//
// Playtest, 2026-12-27: "foreground assets all seem very low quality", and
// "a bit more clear and colorful, like Yoshi's Crafted World". Two things on
// screen in every second of the game were the worst made things in it: a photo
// of felt whose join showed every two tiles, and four sets of plain grey beams
// hung in front of the lens. Both are cut out of coloured paper here, in code,
// like the drawings and the finds (js/doodles.js).
import * as THREE from 'three';
import { airy, bend } from './breeze.js?v=120';

const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296;
const cache = new Map();

/** [the back sheet, the middle, the front, a flower or two] */
const GRASS = {
  groundworks: ['#2f8f3e', '#48b24a', '#77d058', ['#fff6dc', '#ffd23c', '#ff8f6b']],
  pipeworks:   ['#1f8a72', '#34ab86', '#66d0a0', ['#fff6dc', '#7fd6f5', '#ffd23c']],
  grove:       ['#35792c', '#559f35', '#8fc94a', ['#fff6dc', '#ff9ec4', '#ffd23c']],
  farm:        ['#3f9a3a', '#62bf45', '#9be05e', ['#fff6dc', '#ffd23c', '#ff6f61']],
  yard:        ['#4b7c9c', '#a9b2b8', '#cfd5d8', ['#ffd23c', '#ffd23c', '#ffd23c']],
  nightshift:  ['#1c5a62', '#2a7a74', '#46a089', ['#cfe6ff', '#ffd98a', '#cfe6ff']],
};
export const grassTop = (world) => (GRASS[world] || GRASS.groundworks)[1];

const SPAN = 12, TALL = 0.62, PX = 96;
/** the yard has no grass: concrete slabs, a blue rail under them, and a weed or two in the joints */
function slabs() {
  const c = document.createElement('canvas'); c.width = SPAN * PX; c.height = Math.round(TALL * PX);
  const g = c.getContext('2d'), r = rnd(77), top = TALL - 0.26, one = 2; g.scale(PX, PX); g.lineJoin = 'round';
  const card = (x, y, w, h, q, colour) => { g.save(); g.shadowColor = 'rgba(20,28,40,0.5)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = colour; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); g.restore(); };
  card(-1, top + 0.02, SPAN + 2, 0.22, 0, '#3f7598'); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(0, top + 0.19, SPAN, 0.02);
  for (let k = 0; k < SPAN / one; k++) {
    const x = k * one, tone = ['#d3d8da', '#c6cdd0', '#dadddd'][k % 3]; card(x + 0.015, top - 0.03, one - 0.03, 0.15, 0.03, tone);
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x + 0.03, top - 0.025, one - 0.06, 0.028);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(110,125,135,0.5)' : 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(x + 0.1 + r() * (one - 0.2), top + 0.03 + r() * 0.07, 0.012 + r() * 0.012, 0, 7); g.fill(); }
    g.fillStyle = '#dfe5e8'; g.strokeStyle = '#2f5b78'; g.lineWidth = 0.015; g.beginPath(); g.arc(x + one / 2, top + 0.165, 0.035, 0, 7); g.fill(); g.stroke();
    if (k % 2) for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.3, h = 0.13 + r() * 0.08; g.strokeStyle = i % 2 ? '#57a84a' : '#7cc75c'; g.lineWidth = 0.032; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + a * 0.1, top - h * 0.7, x + a * 0.36, top - h); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04 });
}
/** three sheets of blades, one behind another, that join up with themselves */
function grassSheet(world) {
  const key = `grass:${world}`;
  if (cache.has(key)) return cache.get(key);
  if (world === 'yard') return cache.set(key, slabs()).get(key);
  const c = document.createElement('canvas'); c.width = SPAN * PX; c.height = Math.round(TALL * PX);
  const g = c.getContext('2d'), r = rnd(41 + world.length * 97); g.scale(PX, PX); g.lineJoin = 'round';
  const [back, mid, front, petals] = GRASS[world] || GRASS.groundworks;
  // the picture is drawn three times over, one width apart, so nothing is cut at
  // the join and there is no join to see
  const sheet = (colour, foot, low, high, step, seed) => {
    const q = rnd(seed), n = Math.round(SPAN / step), tip = Array.from({ length: n }, () => [low + q() * (high - low), (q() - 0.5) * step * 1.3, 0.75 + q() * 0.5]);
    const path = new Path2D(); path.moveTo(-SPAN, foot);
    for (let k = -n; k < n * 2; k++) {
      const [h, lean, fat] = tip[((k % n) + n) % n], x = k * step, w = step * fat * 0.56;
      path.lineTo(x - w, TALL - 0.24); path.quadraticCurveTo(x - w * 0.6 + lean * 0.3, TALL - 0.24 - h * 0.6, x + lean, TALL - 0.24 - h);
      path.quadraticCurveTo(x + w * 0.8 + lean * 0.3, TALL - 0.24 - h * 0.5, x + w, TALL - 0.24);
    }
    // the foot is cut in scallops, a paper edge laid over the earth
    for (let k = n * 2; k >= -n; k--) { const s = 0.5, x = k * step; if (Math.round(x / s) !== Math.round((x + step) / s)) { const x0 = Math.round(x / s) * s; path.lineTo(x0 + s, foot); path.quadraticCurveTo(x0 + s / 2, foot + 0.13, x0, foot); } }
    path.closePath();
    g.save(); g.shadowColor = 'rgba(16,30,20,0.55)'; g.shadowBlur = 0.05 * PX; g.shadowOffsetX = 0.02 * PX; g.shadowOffsetY = 0.03 * PX; g.fillStyle = colour; g.fill(path); g.restore();
    // the cut edge of a sheet of paper is lighter than its face
    g.save(); g.clip(path); g.strokeStyle = 'rgba(255,255,255,0.32)'; g.lineWidth = 0.035; g.stroke(path); g.restore();
  };
  sheet(back, TALL - 0.06, 0.16, 0.33, 0.16, 7); sheet(mid, TALL - 0.1, 0.1, 0.25, 0.15, 19); sheet(front, TALL - 0.17, 0.05, 0.16, 0.2, 31);
  for (let i = 0; i < 7; i++) {
    const x = 0.5 + (i + r() * 0.6) * (SPAN - 1) / 7, y = TALL - 0.36 + r() * 0.08, q = 0.045 + r() * 0.02;
    g.save(); g.shadowColor = 'rgba(16,30,20,0.5)'; g.shadowBlur = 3; g.shadowOffsetY = 2; g.fillStyle = petals[i % 3];
    for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(x + Math.cos(a * 1.257) * q, y + Math.sin(a * 1.257) * q, q * 0.72, 0, 7); g.fill(); }
    g.restore(); g.fillStyle = petals[i % 3] === '#ffd23c' ? '#c9702a' : '#ffb01f'; g.beginPath(); g.arc(x, y, q * 0.55, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  const m = airy(new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.04 }));
  cache.set(key, m);
  return m;
}

const blade = (x, y) => (x > 0.001 && x < 0.999 ? 0.16 * Math.max(0, y - 0.35) / 0.65 : 0);          // the tips; the foot is glued down, and so are the ends
/** The grass along one run of ground, x0 to x1, with the ground's top at y. The
 *  picture is pinned to the WORLD and not to the run, so two runs that touch join. */
export function grass(world, x0, x1, y, z) {
  const geo = bend(new THREE.PlaneGeometry(x1 - x0, TALL, Math.max(1, Math.round((x1 - x0) / 0.5)), 2), blade), uv = geo.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setX(k, (x0 + uv.getX(k) * (x1 - x0)) / SPAN);
  const m = new THREE.Mesh(geo, grassSheet(world));
  m.name = 'grass';   m.position.set((x0 + x1) / 2, y - 0.24 + TALL / 2 + 0.02, z); m.userData.noShadow = true;
  return m;
}

/** …and over a hill: the same grass, laid along `at(x)`. */
export function grassOver(world, x0, x1, at, z) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.35)), geo = new THREE.PlaneGeometry(x1 - x0, TALL, n, 1), p = geo.attributes.position, uv = geo.attributes.uv, mx = (x0 + x1) / 2; bend(geo, blade);
  for (let k = 0; k < p.count; k++) { const x = mx + p.getX(k); p.setY(k, p.getY(k) + at(x) - 0.22 + TALL / 2); uv.setX(k, x / SPAN); }
  const m = new THREE.Mesh(geo, grassSheet(world)); m.position.set(mx, 0, z); m.userData.noShadow = true; m.frustumCulled = false;
  return m;
}

// ---- what hangs ------------------------------------------------------------
const cut = (g, colour, path, rim = 0.05) => {
  const p = new Path2D(); path(p);
  g.save(); g.shadowColor = 'rgba(20,16,30,0.4)'; g.shadowBlur = 7; g.shadowOffsetX = 3; g.shadowOffsetY = 5; g.fillStyle = colour; g.fill(p); g.restore();
  g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = rim; g.stroke(p); g.restore();
};
const star = (x, y, q, inner = 0.48, n = 5) => (p) => { for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? q * inner : q; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } p.closePath(); };
const puff = (...c) => (p) => { for (const [x, y, q] of c) { p.moveTo(x + q, y); p.arc(x, y, q, 0, 7); } };
// Only the sun. The clouds, birds, drops and stars that hung with it are gone
// (owner, 2026-12-27: "these aren't it… sun is ok"); js/front.js has what replaced them.
const SUN = [1.8, 1.8, (g) => { cut(g, '#ff9f2e', star(0.9, 0.9, 0.82, 0.74, 12)); cut(g, '#ffd23c', puff([0.9, 0.9, 0.5])); g.fillStyle = '#8a4a1a'; for (const x of [0.74, 1.06]) { g.beginPath(); g.ellipse(x, 0.84, 0.045, 0.075, 0, 0, 7); g.fill(); } g.strokeStyle = '#8a4a1a'; g.lineWidth = 0.045; g.beginPath(); g.arc(0.9, 0.93, 0.17, 0.4, 2.74); g.stroke(); }];

/** The paper sun on its string, now and then, in the worlds that are out of doors. */
export function hangings(scene, world, z, w = 205) {
  if (world !== 'groundworks' && world !== 'farm') return null;
  const g = new THREE.Group(), q = rnd(world.length * 131 + 5), hung = [];
  const cord = new THREE.MeshBasicMaterial({ color: '#f4efe2', transparent: true });
  for (let x = 11, i = 0; x < w + 10; x += 36 + q() * 12, i++) {
    const [cw, ch, draw] = SUN, key = 'hang:sun';
    if (!cache.has(key)) {
      const c = document.createElement('canvas'); c.width = cw * PX; c.height = ch * PX; const k = c.getContext('2d'); k.scale(PX, PX); k.lineJoin = k.lineCap = 'round'; draw(k);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(key, t);
    }
    const top = 24, y = 11.7 + q() * 1.5, one = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({ map: cache.get(key), transparent: true, depthWrite: false }));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.035, top - y - ch / 2 + 0.2), cord);
    s.position.y = (y + ch / 2 - 0.2 - top) / 2; m.position.y = y - top; m.renderOrder = z + 0.02; s.renderOrder = z + 0.01;
    m.userData.noShadow = s.userData.noShadow = true;
    one.add(s, m); one.position.set(x, top, z + (i % 3) * 0.02); one.name = 'hanging'; one.userData.x = x; g.add(one); hung.push([one, m, q() * 6, 0.35 + q() * 0.3, { a: 0, v: 0 }]);
  }
  scene.add(g);
  let t = 0;
  return { group: g, update(dt, air) { t += dt; for (const [one, m, at, k, w] of hung) { if (air) { w.v += (air(one.position.x) * 0.16 - w.a * 2.1 - w.v * 0.4) * dt; w.a += w.v * dt; } one.rotation.z = Math.sin(t * k + at) * 0.022 + w.a; m.rotation.z = Math.sin(t * k * 1.7 + at) * 0.07; } } };
}
