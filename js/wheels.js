// EERI: ROUND WHEELS. The painted machines came with their wheels as odd-shaped
// scraps, half tyre and half mudguard, so the moment one turned it came apart
// (owner, 2026-12-27: "Wheels don't work on the truck"). Each scrap is swapped for
// a wheel that is really round, with a hub you can see going round.
import * as THREE from 'three';
import { PAL } from './palette.js?v=81';
import { craftMat } from './craft.js?v=81';

/** A pair on one axle: `r` round, `d` from outside to outside. */
export function pair(r, d, hub = PAL.HAZARD) {
  const g = new THREE.Group(), w = Math.min(r * 0.95, d * 0.28);
  const add = (geo, m, x, y, z, rx = Math.PI / 2) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const ink = craftMat('#2b2a30', 'card'), paint = craftMat(hub, 'card'), pale = craftMat(PAL.CLOUD, 'card'), st = craftMat(PAL.STEEL[1], 'card');
  add(new THREE.CylinderGeometry(r * 0.22, r * 0.22, d - w, 10), ink, 0, 0, 0);
  const b = r * 0.16, prof = [[r * 0.5, -w / 2], [r - b, -w / 2], [r, -w / 2 + b], [r, w / 2 - b], [r - b, w / 2], [r * 0.5, w / 2]].map(([x, y]) => new THREE.Vector2(x, y));
  for (const s of [-1, 1]) {
    const z = s * (d - w) / 2, out = z + s * w / 2;
    add(new THREE.LatheGeometry(prof, 28), ink, 0, 0, z);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, t = add(new THREE.BoxGeometry(r * 0.16, r * 0.09, w * 0.9), ink, Math.cos(a) * r, Math.sin(a) * r, z, 0); t.rotation.z = a + Math.PI / 2; }
    add(new THREE.CylinderGeometry(r * 0.62, r * 0.62, w * 0.86, 24), paint, 0, 0, z);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; add(new THREE.CylinderGeometry(r * 0.1, r * 0.1, 0.02, 12), k ? ink : pale, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, out - s * w * 0.055); }
    add(new THREE.CylinderGeometry(r * 0.17, r * 0.17, 0.06, 14), st, 0, 0, out - s * w * 0.06);
  }
  return g;
}

const HUB = { cherrypicker: PAL.MACHINE, floodlight: PAL.MACHINE, forklift: PAL.CLOUD, loader: PAL.CLOUD, flattener: PAL.MACHINE };
// What is left of a painted tyre is stuck to the bodywork as well: every dark
// scrap within reach of an axle is taken off before the round wheel goes on.
const pictures = new Map();
function picture(map) {
  if (!map?.image?.width) return null;
  if (!pictures.has(map.uuid)) {
    const c = document.createElement('canvas'), w = c.width = Math.min(512, map.image.width), h = c.height = Math.min(512, map.image.height), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(map.image, 0, 0, w, h); pictures.set(map.uuid, { w, h, d: g.getImageData(0, 0, w, h).data });
  }
  return pictures.get(map.uuid);
}
function scrape(mesh, root, axles, r, deep) {
  const pic = picture(mesh.material.map), geo = mesh.geometry, uv = geo.attributes.uv, P = geo.attributes.position; if (!pic || !uv) return;
  const to = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld), v = new THREE.Vector3(), ix = geo.index, n = ix ? ix.count : P.count, keep = [];
  for (let i = 0; i < n; i += 3) {
    const t = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k)); let x = 0, y = 0, z = 0, u = 0, w = 0;
    for (const q of t) { v.fromBufferAttribute(P, q).applyMatrix4(to); x += v.x / 3; y += v.y / 3; z += v.z / 3; u += uv.getX(q) / 3; w += uv.getY(q) / 3; }
    if (Math.abs(z) > deep && axles.some((a) => Math.hypot(x - a.x, y - a.y) < r * 1.04)) continue;   // it would stand in the wheel
    if (axles.some((a) => Math.hypot(x - a.x, y - a.y) < r * 1.5) && y < axles[0].y + r * 1.25) {
      const f = (k) => k - Math.floor(k), p = (Math.floor(f(w) * pic.h) * pic.w + Math.floor(f(u) * pic.w)) * 4;
      if (Math.max(pic.d[p], pic.d[p + 1], pic.d[p + 2]) < 92) continue;
    }
    keep.push(...t);
  }
  if (keep.length < n) { mesh.geometry = geo.clone(); mesh.geometry.setIndex(keep); }
}

/** Every `wheel…` joint of a painted machine gets a round pair in its scrap's
 *  place, all of a size and all standing on the same ground. */
export function rewheel(root, name) {
  const all = []; root.updateMatrixWorld(true); root.traverse((o) => { if (/^wheel/.test(o.name) && o.children[0]?.isMesh) all.push(o); });
  if (!all.length) return;
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), at = all.map((o) => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv));
  const r = at.reduce((q, p) => q + p.y, 0) / at.length;
  const wide = Math.max(...all.map((o) => { const q = new THREE.Box3().setFromObject(o); return q.max.z - q.min.z; })) * 1.04;
  if (all.length > 1) root.traverse((o) => { if (o.isMesh && /^(body|cab)/.test(o.name)) scrape(o, root, at, r, wide * 0.24); });
  all.forEach((o, k) => {
    o.children[0].removeFromParent(); o.position.y += r - at[k].y; o.add(pair(r, wide, HUB[name] || PAL.HAZARD));
  });
}

/** A belt round its road wheels, both sides of a machine that crawls. `z` is the
 *  middle of a belt. Gives back what turns, and what sends the shoes round. */
export function treads(parent, x0, x1, z, h = 0.8, hub = PAL.HAZARD) {
  const W = 0.44, r = h / 2, a = x0 + r, L = x1 - r - a, all = L * 2 + Math.PI * 2 * r, ink = craftMat('#2b2a30', 'card'), st = craftMat(PAL.STEEL[1], 'card'), dk = craftMat(PAL.STEEL[0], 'card');
  const ring = (q) => { const s = new THREE.Shape(); s.absarc(a, r, q, Math.PI / 2, Math.PI * 1.5); s.lineTo(a + L, r - q); s.absarc(a + L, r, q, -Math.PI / 2, Math.PI / 2); s.closePath(); return s; };
  const belt = ring(r - 0.05); belt.holes.push(ring(r - 0.13));
  const put = (geo, m, x, y, zz, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, zz); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const shoes = [], n = Math.round(all / 0.27), wheels = [];
  put(new THREE.BoxGeometry(L + r * 0.6, h * 0.5, z * 2), dk, a + L / 2, r * 1.15, 0);            // what holds the two together
  for (const s of [-1, 1]) {
    put(new THREE.ExtrudeGeometry(belt, { depth: W, bevelEnabled: false, curveSegments: 14 }), ink, 0, 0, s * z - W / 2);
    put(new THREE.ExtrudeGeometry(ring(r - 0.13), { depth: W * 0.5, bevelEnabled: false, curveSegments: 14 }), dk, 0, 0, s * z - W * 0.25);
    for (let k = 0; k < n; k++) shoes.push([put(new THREE.BoxGeometry(0.17, 0.08, W + 0.05), st, 0, 0, s * z), k * all / n]);
  }
  const big = r - 0.15, small = r * 0.42, mid = Math.max(1, Math.round((L - big) / (small * 2.3)));
  for (const [x, y, q] of [[a, r, big], [a + L, r, big], ...Array.from({ length: mid }, (_, k) => [a + L * (k + 1) / (mid + 1), 0.13 + small, small])]) {
    const w = new THREE.Group(); w.position.set(x, y, 0); w.userData.r = r; wheels.push(w);
    for (const s of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(q, q, W * 0.9, 22), craftMat(hub, 'card')); c.rotation.x = Math.PI / 2; c.position.z = s * z; w.add(c);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(q * 0.34, q * 0.34, W, 14), st); c2.rotation.x = Math.PI / 2; c2.position.z = s * z; w.add(c2);
      if (q === big) for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI * 2, o = new THREE.Mesh(new THREE.CylinderGeometry(q * 0.13, q * 0.13, W * 0.94, 10), ink); o.rotation.x = Math.PI / 2; o.position.set(Math.cos(t) * q * 0.64, Math.sin(t) * q * 0.64, s * z); w.add(o); }
    }
  }
  const run = (d) => { for (const [m, at] of shoes) {
    let p = (((at + d) % all) + all) % all;                                                       // along the ground, backwards; up; along the top
    if (p < L) { m.position.x = a + L - p; m.position.y = 0.04; m.rotation.z = 0; continue; } p -= L;
    if (p < Math.PI * r) { const t = -Math.PI / 2 - p / r; m.position.x = a + Math.cos(t) * (r - 0.04); m.position.y = r + Math.sin(t) * (r - 0.04); m.rotation.z = t + Math.PI / 2; continue; } p -= Math.PI * r;
    if (p < L) { m.position.x = a + p; m.position.y = h - 0.04; m.rotation.z = 0; continue; } p -= L;
    const t = Math.PI / 2 - p / r; m.position.x = a + L + Math.cos(t) * (r - 0.04); m.position.y = r + Math.sin(t) * (r - 0.04); m.rotation.z = t + Math.PI / 2;
  } };
  run(0); return { wheels, run };
}

/** WHERE HE SITS, and you can see that it is a seat: a cushion under him, a back
 *  behind him, a wheel in his hands (owner, 2026-12-27: "sitting on some machines
 *  doesn't work"). Measured off the riding clip, whose feet are at 0.4. */
export function chair(c = PAL.HAZARD) {
  const g = new THREE.Group(), box = (w, h, d, m, x, y, r = 0) => { const o = new THREE.Mesh(new RoundedBox(w, h, d), m); o.position.set(x, y, 0); o.rotation.z = r; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const red = craftMat(c, 'felt'), dk = craftMat(PAL.STEEL[0], 'card'), ink = craftMat('#2b2a30', 'card');
  box(0.56, 0.15, 0.62, red, -0.16, 0.6); box(0.15, 0.62, 0.62, red, -0.47, 0.86, 0.14); box(0.3, 0.2, 0.34, dk, -0.18, 0.44);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.56, 10), dk); rod.position.set(0.66, 0.58, 0); rod.rotation.z = 0.36; g.add(rod);
  const w = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 10, 22), ink); w.position.set(0.55, 0.86, 0); w.rotation.set(0, Math.PI / 2, 0); w.rotation.order = 'ZYX'; w.rotation.z = 0.36 + 0.5; g.add(w);
  g.userData.wheel = w; return g;
}
class RoundedBox extends THREE.ExtrudeGeometry {
  constructor(w, h, d) { const b = Math.min(w, h, d) * 0.28, s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); super(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 3 }); this.translate(0, 0, -d / 2 + b); }
}
