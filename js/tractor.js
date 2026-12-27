// EERI: THE FARM'S TRACTOR, off the drawing in art-src/farm-world (tractor-side). It does
// the loader's job in the loader's way (js/excavator.js moves both), so it is the loader's
// joints with another machine built round them: a big wheel behind, a small one in front, a
// red bonnet with a pipe, a cab with nothing in the windows, and a scoop on two arms.
import * as THREE from 'three';
import { PAL } from './palette.js?v=82';
import { craftMat } from './craft.js?v=82';
import { buildLoaderModel } from './rigs.js?v=82';
import { pair, chair } from './wheels.js?v=82';

const RED = '#dc3a35', DEEP = '#b52b2c', CREAM = '#f3dcae', GOLD = '#efb63c', INK = '#3a3a3f';
const M = (c) => craftMat(c, 'card');
// the drawing's own pixels, in tiles: 285 of them to one, the ground at 928
const X = (p) => (p - 790) / 285, Y = (p) => (928 - p) / 285;

function solid(g, s, d, c, z = 0, soft = 0.07) {
  const b = Math.min(soft, d / 2.2), geo = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 16 });
  geo.translate(0, 0, -d / 2 + b); const o = new THREE.Mesh(geo, M(c)); o.position.z = z; o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
/** a block with round corners, by its two corners on the drawing */
function block(g, x0, y0, x1, y1, d, c, z = 0, r = 0.12) {
  const s = new THREE.Shape(), a = X(x0), b = X(x1), t = Y(y0), u = Y(y1); r = Math.min(r, (b - a) / 2.1, (t - u) / 2.1);
  s.moveTo(a + r, u); s.lineTo(b - r, u); s.quadraticCurveTo(b, u, b, u + r); s.lineTo(b, t - r); s.quadraticCurveTo(b, t, b - r, t);
  s.lineTo(a + r, t); s.quadraticCurveTo(a, t, a, t - r); s.lineTo(a, u + r); s.quadraticCurveTo(a, u, a + r, u);
  return solid(g, s, d, c, z);
}
/** a mudguard: part of a ring round an axle */
function guard(g, x, y, r0, r1, from, to, d, c, z) {
  const s = new THREE.Shape(); s.absarc(X(x), Y(y), r1 / 285, from, to, false); s.absarc(X(x), Y(y), r0 / 285, to, from, true); s.closePath(); return solid(g, s, d, c, z);
}
function bar(g, a, b, t, d, c, z) {
  const o = new THREE.Mesh(new THREE.CapsuleGeometry(t / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), 6, 14), M(c)); o.scale.z = d / t;
  o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); o.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
const can = (g, r, h, c, x, y, z = 0, rx = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 22), M(c)); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };

export function buildTractorModel() {
  const made = buildLoaderModel(), n = made.nodes, old = []; made.root.traverse((o) => { if (o.isMesh) old.push(o); }); for (const o of old) o.removeFromParent();
  const b = new THREE.Group(); b.position.y = -n.house.position.y; n.house.add(b);

  // the wheels
  n.wheels.clear(); n.wheels.position.set(0, 0, 0);
  for (const [x, y, r, d] of [[519, 712, 216, 1.72], [1062, 786, 142, 1.44]]) { const w = pair(r / 285, d, CREAM); w.position.set(X(x), Y(y), 0); w.userData.r = r / 285; n.wheels.add(w); }

  // the body, back to front
  block(b, 430, 510, 760, 790, 0.76, DEEP); block(b, 720, 596, 900, 786, 0.86, RED);
  block(b, 878, 446, 1222, 772, 0.92, RED, 0, 0.26); block(b, 1212, 520, 1236, 700, 0.66, CREAM, 0, 0.05); block(b, 1190, 706, 1256, 800, 0.8, GOLD, 0, 0.08);
  for (const z of [-1, 1]) {
    guard(b, 519, 712, 230, 292, 0.32, 2.62, 0.46, RED, z * 0.62); guard(b, 1062, 786, 152, 200, 0.5, 2.95, 0.38, RED, z * 0.54);
    block(b, 742, 682, 888, 788, 0.16, GOLD, z * 0.5, 0.06);
    for (const p of [935, 982, 1029]) block(b, p - 9, 520, p + 9, 580, 0.03, DEEP, z * 0.465, 0.03);
  }
  // the pipe, with its lid, and the ring behind
  can(b, 0.175, 0.1, INK, X(1062), Y(438)); can(b, 0.15, 0.5, INK, X(1062), Y(360)); can(b, 0.11, 0.32, INK, X(1062), Y(256)); made.lid = bar(b, [X(1050), Y(205)], [X(1118), Y(158)], 0.09, 0.24, INK, 0);
  bar(b, [X(290), Y(655)], [X(420), Y(655)], 0.16, 0.16, GOLD, 0); const eye = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 10, 24), M(GOLD)); eye.position.set(X(248), Y(634), 0); b.add(eye);

  // the cab: tall enough for him, and open, so that you can see who is driving
  const top = 3.3, back = X(520), front = X(866);
  for (const z of [-0.5, 0.5]) { bar(b, [back, 1.6], [back + 0.06, top], 0.15, 0.13, RED, z); bar(b, [front, 1.3], [front - 0.16, top], 0.15, 0.13, RED, z); }
  const roof = new THREE.Shape(), a = back - 0.12, e = front + 0.04, h = 0.24; roof.moveTo(a, top); roof.lineTo(e, top); roof.quadraticCurveTo(e + 0.04, top + h, e - 0.2, top + h); roof.lineTo(a + 0.2, top + h); roof.quadraticCurveTo(a - 0.04, top + h, a, top); solid(b, roof, 1.24, RED);
  // it looks where it is going: a face on the glass
  const pane = new THREE.Group(); pane.position.set(front + 0.0, 2.15, 0); pane.rotation.z = 0.08; b.add(pane);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.82), M(CREAM)); pane.add(glass); pane.position.y = 1.86;
  for (const z of [-0.19, 0.19]) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), M('#2b2a30')); q.scale.set(0.5, 1.5, 1); q.position.set(0.03, 0.08, z); pane.add(q); }
  const grin = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 18, Math.PI), M('#2b2a30')); grin.rotation.set(0, Math.PI / 2, Math.PI, 'YXZ'); grin.position.set(0.035, -0.1, 0); pane.add(grin);

  // the lamp, which goes round while nobody is driving
  const mid = (a + e) / 2; can(b, 0.2, 0.09, GOLD, mid, top + h + 0.04);
  const dome = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.12, 8, 18), new THREE.MeshLambertMaterial({ color: '#ff8a1c', emissive: '#ff8a1c', emissiveIntensity: 0.45 })); dome.position.set(mid, top + h + 0.18, 0); b.add(dome);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.2), new THREE.MeshBasicMaterial({ color: '#ffdc8a', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); f.position.x = 0.2; f.userData.noShadow = true;
  n.beacon.clear(); n.beacon.add(f); n.house.add(n.beacon); n.beacon.position.set(mid, top + h + 0.2 - n.house.position.y, 0);

  // where he sits, and the way up to it
  n.house.add(n.seat); n.seat.position.set(-0.42, 0.98 - n.house.position.y, 0); n.step.position.set(-0.1, 0.55, 0.72); const c = chair(GOLD); c.position.set(0.04, 0.2, 0.1); n.seat.add(c);

  // the arms, outside the bonnet, and the scoop between them
  made.arm = { x: 0.65, y: 1.18, a: 1.35, b: 0.42 };
  n.boom.position.set(0.65, 1.18 - n.house.position.y, 0); n.stick.position.set(1.35, 0, 0); n.bucket.position.set(0.42, 0, 0);
  for (const z of [-0.62, 0.62]) {
    bar(n.boom, [0, 0], [1.35, 0], 0.2, 0.15, GOLD, z); can(n.boom, 0.17, 0.2, INK, 0, 0, z, Math.PI / 2); can(n.boom, 0.14, 0.2, INK, 1.35, 0, z, Math.PI / 2); bar(n.stick, [0, 0], [0.42, 0], 0.17, 0.13, GOLD, z);
  }
  can(n.boom, 0.06, 1.24, INK, 1.0, 0, 0, Math.PI / 2);
  const s = new THREE.Shape(); s.moveTo(-0.12, 0.42); s.quadraticCurveTo(-0.3, -0.3, 0.34, -0.36); s.lineTo(0.82, -0.36); s.lineTo(0.82, -0.29); s.lineTo(0.36, -0.27); s.quadraticCurveTo(-0.16, -0.22, -0.02, 0.42); s.closePath();
  const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 10 }), craftMat(PAL.STEEL[1], 'balsa')); plate.position.z = -0.75; plate.material.side = THREE.DoubleSide; n.bucket.add(plate);
  const k = new THREE.Shape(); k.moveTo(-0.1, 0.42); k.quadraticCurveTo(-0.28, -0.3, 0.34, -0.36); k.lineTo(0.8, -0.36); k.closePath();
  for (const z of [-0.77, 0.73]) { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(k, { depth: 0.04, bevelEnabled: false }), craftMat(PAL.STEEL[2], 'balsa')); o.position.z = z; n.bucket.add(o); }
  n.boom.rotation.z = 0.24; n.stick.rotation.z = -0.9; n.bucket.rotation.z = 0.5; made.live = true;
  return made;
}
