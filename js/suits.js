// EERI — SUITS: the machines he drives, wearing the good models.
//
// Owner, 2026-12-27: "Machines are old models. Need better looks and actions."
//
// The shelf had a whole family of round, smiling machines on it for a year, and
// every machine you could DRIVE was still the block one from the first week. The
// reason was written down twice in the manifest: the new meshes have their own
// proportions, the arm no longer reached the wall, so they were put back.
//
// So the block machine stays, as a skeleton nobody sees. The game goes on turning
// ITS joints and measuring ITS bucket. The model is cut at its own joints and each
// length is hung on the matching bone, turned and scaled to fit between the two
// pins. What you see and what the game measures cannot come apart, because one is
// hanging off the other.

import * as THREE from 'three';
import { PAL } from './palette.js?v=82';
import { craftMat, snugBox } from './craft.js?v=82';
import { treads, chair, pair } from './wheels.js?v=82';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const mesh = (parent, geo, c, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, craftMat(c, 'balsa')); m.position.set(x, y, z); parent.add(m); return m;
};
const roundBar = (parent, r, len, c, x, y, z, axis = 'z', seg = 18) => {
  const m = mesh(parent, new THREE.CylinderGeometry(r, r, len, seg), c, x, y, z);
  if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2;
  return m;
};

// ---- another coat of paint -------------------------------------------------
// The models are all the same yellow. A child tells machines apart by colour long
// before he does by what is on the end of the arm, so each world's own is its own
// colour. Only the yellow is moved: faces, tyres and lamps are left as they were.
const coats = new Map();
function repaint(root, hue, sat = 1, light = 1) {
  root.traverse((o) => {
    if (!o.isMesh || !o.material.map) return;
    const src = o.material.map, key = src.uuid + hue;
    if (!coats.has(key)) {
      const img = src.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data, col = new THREE.Color(), hsl = {};
      for (let i = 0; i < p.length; i += 4) {
        const hi = Math.max(p[i], p[i + 1], p[i + 2]), lo = Math.min(p[i], p[i + 1], p[i + 2]);
        if (hi - lo < 60 || p[i + 2] !== lo) continue;               // grey, cream or not yellow
        col.setRGB(p[i] / 255, p[i + 1] / 255, p[i + 2] / 255, THREE.LinearSRGBColorSpace).getHSL(hsl, THREE.LinearSRGBColorSpace);
        if (hsl.h < 0.075 || hsl.h > 0.18) continue;                 // the lamp is orange; leave it
        col.setHSL(hue, Math.min(1, hsl.s * sat), Math.min(1, hsl.l * light), THREE.LinearSRGBColorSpace);
        p[i] = col.r * 255; p[i + 1] = col.g * 255; p[i + 2] = col.b * 255;
      }
      g.putImageData(d, 0, 0);
      const t = new THREE.CanvasTexture(c); t.flipY = src.flipY; t.colorSpace = src.colorSpace;
      t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.anisotropy = 4;
      coats.set(key, t);
    }
    o.material = o.material.clone(); o.material.map = coats.get(key);
  });
  coats.clear();
}

// ---- the fitting room ------------------------------------------------------
// Everything below works on one machine at a time: `made` is the block one the
// game knows, `gltf` the model, `S` how much bigger the model is drawn, `cx` the
// spot on the model that stands on the machine's own middle.
function fitting(made, gltf, S, cx) {
  // every piece and where it stood, written down before anything is taken off
  const n = made.nodes, parts = {}, stood = {};
  gltf.updateMatrixWorld(true);
  gltf.traverse((o) => { parts[o.name] ??= o; stood[o.name] ??= o.getWorldPosition(V(0, 0)); });
  const part = (name) => parts[name], at = (name) => stood[name].clone();
  // the block machine stops being drawn; its joints stay
  const gone = []; made.root.traverse((o) => { if (o.isMesh) gone.push(o); });
  for (const o of gone) o.removeFromParent();
  const spot = (p) => V((p.x - cx) * S, p.y * S, p.z * S);            // model → machine

  /** A piece that does not bend, on `bone`, standing where it stood on the model. */
  const wear = (name, bone) => {
    const p = part(name), here = spot(at(name)); p.removeFromParent();
    const off = V(0, 0); for (let o = bone; o && o !== made.root; o = o.parent) off.add(o.position);
    p.position.copy(here.sub(off)); p.scale.setScalar(S); bone.add(p); return p;
  };
  /** A length of arm: from its own pin to the next one, fitted between two bones. */
  const hang = (name, next, bone, len) => {
    const a = at(name), b = next.isVector3 ? next : at(next), p = part(name), d = b.clone().sub(a);
    const g = new THREE.Group(); g.rotation.z = -Math.atan2(d.y, d.x);
    p.position.set(0, 0, 0); g.scale.setScalar(len / Math.hypot(d.x, d.y));
    g.add(p); bone.add(g); return g;
  };
  /** Wheels: each on its own axle, and each knows how big it is. */
  const roll = (list) => {
    while (n.wheels.children.length) n.wheels.remove(n.wheels.children[0]);
    n.wheels.position.set(0, 0, 0);
    for (const w of list) { const p = part(w), y = at(w).y; wear(w, n.wheels); p.userData.r = y * S; }
  };
  /** On tracks: the painted belt was a scrap with wheels stuck to it, so a real
   *  one is built in its place, and the shoes go round (js/wheels.js). */
  const crawl = (x0, x1, z, h) => {
    n.wheels.clear(); n.wheels.position.set(0, 0, 0); part('tracks')?.removeFromParent();
    const t = treads(n.wheels.parent, x0, x1, z, h); n.wheels.add(...t.wheels); made.gone = 0;
    made.cleats = (d) => t.run(made.gone += d);
  };
  /** The lamp's turning light, which goes out when somebody is driving. */
  const flash = (name) => {
    const p = spot(at(name));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.2),
      new THREE.MeshBasicMaterial({ color: '#ffdc8a', transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    f.position.x = 0.2; f.userData.noShadow = true;
    n.beacon.clear(); n.beacon.add(f);
    n.beacon.position.set(p.x, p.y - n.house.position.y + 0.05, p.z);
  };
  /** Where he sits, and the way up to it, in the machine's own measure. */
  const seat = (x, y, z = 0) => {
    let o = n.seat; n.house.add(o); o.position.set(x, y - n.house.position.y, z);
    n.step.position.set(x + 0.1, 0.55, 0.72);
    const c = chair(); c.position.set(0.04, 0.2, 0.16); o.add(c);
  };
  return { n, part, at, wear, hang, roll, crawl, flash, seat, S };
}

// ---- the diggers -----------------------------------------------------------
const PIN = [0.86, 1.12], BOOM = 1.95, STICK = 1.2;                   // the arm the game bends
function digger(made, gltf, on = 'tracks') {
  const f = fitting(made, gltf, 1.92, -0.8), { n } = f;
  // the pins come off the model before anything is moved
  const A = { boom: f.at('boom'), stick: f.at('stick'), bucket: f.at('bucket') };
  const [boom, stick, bucket] = ['boom', 'stick', 'bucket'].map(f.part);
  for (const o of [bucket, stick, boom]) o.removeFromParent();
  const length = (o, a, b, bone, len) => {
    const d = b.clone().sub(a), g = new THREE.Group();
    g.rotation.z = -Math.atan2(d.y, d.x); g.scale.setScalar(len / Math.hypot(d.x, d.y));
    o.position.set(0, 0, 0); g.add(o); bone.add(g);
  };
  length(boom, A.boom, A.stick, n.boom, BOOM); length(stick, A.stick, A.bucket, n.stick, STICK);
  n.boom.position.set(PIN[0], PIN[1] - n.house.position.y, 0.42); n.stick.position.x = BOOM; n.bucket.position.x = STICK;
  if (on === 'tracks') f.crawl(-1.28, 1.22, 0.76, 0.84); else f.part('tracks').removeFromParent();
  f.wear('beacon', n.house); f.flash('beacon'); f.wear('house', n.house);
  f.seat(-0.62, 1.36);
  made.arm = { x: PIN[0], y: PIN[1], a: BOOM, b: STICK };
  return { f, bucket };
}
const SUIT = {
  excavator(made, gltf) {
    const { bucket } = digger(made, gltf), g = new THREE.Group();
    g.rotation.z = 1.75; g.scale.setScalar(1.92); bucket.position.set(0, 0, 0); g.add(bucket); made.nodes.bucket.add(g);
  },
  // World 3's: the TREE FELLER, off its approved painting (owner, 2026-12-27: "tree
  // felling machine doesn't look like it should"). Dark green, six fat wheels, and on
  // the arm a yellow head: two jaws to hold the tree, two rollers to run it, a saw.
  skidder(made, gltf) {
    repaint(gltf, 0.385, 0.72, 0.56);
    const n = made.nodes, green = '#2f6b46'; digger(made, gltf, 'wheels');
    n.wheels.clear(); n.wheels.position.set(0, 0, 0);
    for (const x of [-1.16, 0.02, 1.2]) { const w = new THREE.Group(); w.position.set(x, 0.52, 0); w.userData.r = 0.52; w.add(pair(0.52, 2.1, green)); n.wheels.add(w); }
    const under = n.wheels.parent; mesh(under, snugBox(2.7, 0.34, 1.15), PAL.STEEL[0], 0, 0.72, 0);
    const claw = new THREE.Group(); claw.rotation.z = 1.43; n.bucket.add(claw); const yel = PAL.MACHINE, blk = '#2b2a30';
    roundBar(claw, 0.16, 0.5, green, 0, 0, 0); roundBar(claw, 0.15, 0.2, yel, 0, -0.16, 0, 'y'); roundBar(claw, 0.25, 0.12, yel, 0, -0.27, 0, 'y');
    mesh(claw, snugBox(0.86, 0.2, 0.5), yel, 0, -0.4, 0); mesh(claw, snugBox(0.1, 0.5, 0.16), yel, 0, -0.68, 0);
    for (const s of [-1, 1]) { roundBar(claw, 0.17, 0.27, blk, s * 0.2, -0.68, 0, 'x'); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = mesh(claw, snugBox(0.27, 0.05, 0.06), blk, s * 0.2, -0.68 + Math.cos(a) * 0.175, Math.sin(a) * 0.175); r.rotation.x = a; } }
    roundBar(claw, 0.33, 0.12, yel, 0, -0.96, 0, 'y');
    made.jaws = [1, -1].map((s) => {
      const j = new THREE.Group(); j.position.set(s * 0.42, -0.42, 0); claw.add(j); roundBar(j, 0.13, 0.54, yel, 0, 0, 0); roundBar(j, 0.06, 0.58, green, 0, 0, 0);
      const c = new THREE.Shape(); c.moveTo(-0.08, 0.04); c.quadraticCurveTo(0.5, -0.12, 0.3, -0.72); c.quadraticCurveTo(0.2, -0.95, -0.06, -1.02); c.quadraticCurveTo(0.2, -0.56, 0.02, -0.3); c.quadraticCurveTo(-0.02, -0.16, -0.08, 0.04);
      const f = mesh(j, new THREE.ExtrudeGeometry(c, { depth: 0.26, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 }), yel, 0, 0, -0.13); if (s < 0) { f.scale.x = -1; f.material.side = THREE.DoubleSide; }
      return j;
    });
    const saw = made.saw = new THREE.Group(); saw.position.set(0, -1.06, 0); claw.add(saw);
    mesh(saw, new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28), PAL.STEEL[3]); mesh(saw, new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18), PAL.HAZARD);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, t = mesh(saw, new THREE.ConeGeometry(0.08, 0.17, 4), PAL.STEEL[2], Math.cos(a) * 0.49, 0, Math.sin(a) * 0.49); t.rotation.set(Math.PI / 2, 0, -a - 0.9); }
  },

  // ---- the crane ----------------------------------------------------------
  crane(made, gltf) {
    const f = fitting(made, gltf, 1.65, -0.65), { n } = f, L = 4.6, drop = 3.2;
    f.part('ball').removeFromParent();
    f.hang('boom', 'arm', n.boom, L); f.part('arm')?.removeFromParent();
    n.boom.position.set(0.42, 2.0 - n.house.position.y, 0); n.arm.position.set(L, 0, 0);
    f.crawl(-1.4, 1.36, 0.78, 0.8);
    f.wear('beacon', n.house); f.flash('beacon'); f.wear('house', n.house);
    f.seat(-0.78, 1.48);
    // the ball: big, round, and striped, so you can see it turn on its chain
    n.arm.add(n.ball); n.ball.position.set(0, -drop, 0);
    for (let i = 0, k = Math.floor((drop - 0.6) / 0.17); i < k; i++) {
      const link = mesh(n.arm, new THREE.TorusGeometry(0.085, 0.03, 6, 10), i % 2 ? PAL.STEEL[2] : PAL.STEEL[1], 0, -0.1 - i * 0.17, 0);
      link.scale.y = 1.35; link.rotation.y = i % 2 ? Math.PI / 2 : 0;
    }
    mesh(n.ball, new THREE.SphereGeometry(0.62, 28, 20), PAL.STEEL[0]);
    roundBar(n.ball, 0.16, 0.2, PAL.STEEL[2], 0, 0.64, 0, 'y');
    for (const [y, c] of [[0.14, PAL.MACHINE], [-0.14, PAL.MACHINE]]) {
      const t = mesh(n.ball, new THREE.TorusGeometry(Math.sqrt(0.62 ** 2 - y * y), 0.045, 8, 30), c, 0, y, 0); t.rotation.x = Math.PI / 2;
    }
    made.ballDrop = drop; made.boomLen = L;
  },

  // ---- the roller ---------------------------------------------------------
  flattener(made, gltf) {
    const f = fitting(made, gltf, 1.12, 0), { n } = f;
    n.house.add(n.boom);
    const drum = f.wear('drum', made.root); n.wheels.parent.add(drum);
    f.roll(['wheelR']); drum.userData.r = f.at('drum').y; made.drum = drum;
    f.wear('beacon', n.house); f.flash('beacon'); f.wear('body', n.house);
    f.seat(-0.85, 0.98);
  },

  // ---- the pump: a little red tanker ---------------------------------------
  // It DRINKS. The tank has a window down its side, and what comes out of the
  // trench goes up in there: where the water went is the best part of the job.
  pump(made, gltf) {
    const f = fitting(made, gltf, 0.95, 0.1), { n } = f;
    f.part('tipper').removeFromParent();
    f.roll(['wheelF', 'wheelM', 'wheelR']);
    f.wear('beacon', n.house); f.flash('beacon'); f.wear('cab', n.house); f.wear('body', n.house);
    const T = new THREE.Group(); T.position.set(-0.72, 1.22 - n.house.position.y, 0); n.house.add(T);
    const R = 0.6, W = 1.72, blue = '#3f8fd0', dk = '#2a6aa3';
    roundBar(T, R, W, blue, 0, 0, 0, 'x', 28);
    for (const s of [-1, 1]) {
      const e = mesh(T, new THREE.SphereGeometry(R, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), blue, s * W / 2, 0, 0);
      e.rotation.z = -s * Math.PI / 2; e.scale.y = 0.42;
    }
    for (const x of [-0.62, 0, 0.62]) roundBar(T, R + 0.035, 0.1, dk, x, 0, 0, 'x', 28);
    roundBar(T, 0.17, 0.14, dk, 0.32, R + 0.03, 0, 'y'); roundBar(T, 0.21, 0.06, PAL.STEEL[2], 0.32, R + 0.11, 0, 'y');
    // the window, and what is in it
    const glass = new THREE.Group(); glass.position.set(0, 0, R * 0.93); T.add(glass);
    const pane = (w, h, c, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c })); m.position.z = z; m.userData.noShadow = true; glass.add(m); return m; };
    mesh(glass, snugBox(1.18, 0.52, 0.08), PAL.MACHINE, 0, 0, 0.02);
    pane(1.04, 0.38, '#12304a', 0.07);
    const water = pane(1.04, 0.38, '#5fd0ee', 0.075), top = pane(1.04, 0.05, '#d8f8ff', 0.08);
    made.fill = (k, t) => {
      const h = Math.max(0.001, 0.36 * k); water.scale.y = h / 0.38; water.position.y = -0.18 + h / 2;
      top.position.y = -0.18 + h + Math.sin(t * 6) * 0.012; top.visible = water.visible = k > 0.02;
      T.scale.set(1, 1 + 0.05 * k, 1 + 0.05 * k);
    };
    made.fill(0, 0);
    // the hose: ribs on a soft arm, and a lump goes up it with every gulp
    n.boom.position.set(1.22, 1.62 - n.house.position.y, 0); n.stick.position.x = 1.35; n.bucket.position.x = 1.35;
    made.arm = { x: 1.22, y: 1.62, a: 1.35, b: 1.35 };
    made.ribs = [];
    const len = (bone, L, from) => {
      roundBar(bone, 0.14, L, PAL.INK, L / 2, 0, 0, 'x', 14); mesh(bone, new THREE.SphereGeometry(0.17, 14, 10), PAL.DARK);
      for (let x = 0.12; x < L; x += 0.165) {
        const r = mesh(bone, new THREE.TorusGeometry(0.14, 0.05, 8, 18), PAL.STEEL[0], x, 0, 0); r.rotation.y = Math.PI / 2;
        made.ribs.push([r, from + x]);
      }
    };
    len(n.boom, 1.35, 0); len(n.stick, 1.35, 1.35);
    const back = mesh(n.house, new THREE.TorusGeometry(0.34, 0.12, 10, 20, Math.PI), PAL.STEEL[0], 0.98, 1.6 - n.house.position.y, 0); back.scale.set(0.8, 0.7, 1);
    const cup = new THREE.Group(); n.bucket.add(cup);
    const bell = mesh(cup, new THREE.CylinderGeometry(0.17, 0.36, 0.42, 20, 1, true), PAL.MACHINE, 0.14, 0, 0); bell.rotation.z = Math.PI / 2; bell.material.side = THREE.DoubleSide;
    const lip = mesh(cup, new THREE.TorusGeometry(0.36, 0.055, 8, 22), PAL.HAZARD, 0.36, 0, 0); lip.rotation.y = Math.PI / 2;
    n.boom.rotation.z = 0.5; n.stick.rotation.z = -1.5; n.bucket.rotation.z = -0.4;
    f.seat(-0.7, 1.32);
  },

  // ---- the loader: a fork truck with a great big scoop -----------------------
  loader(made, gltf) {
    repaint(gltf, 0.045, 1.05, 0.98);
    const f = fitting(made, gltf, 1.62, -0.36), { n } = f;
    f.part('carriage').removeFromParent();
    f.roll(['wheelF', 'wheelR']);
    f.wear('beacon', n.house); f.flash('beacon'); f.wear('body', n.house);
    n.boom.position.set(0.55, 0.95 - n.house.position.y, 0); n.stick.position.x = 1.35; n.bucket.position.x = 0.42;
    made.arm = { x: 0.55, y: 0.95, a: 1.35, b: 0.42 };
    for (const z of [-0.52, 0.52]) {
      mesh(n.boom, snugBox(1.5, 0.2, 0.15), PAL.STEEL[0], 0.68, 0, z); roundBar(n.boom, 0.17, 0.2, PAL.DARK, 0, 0, z); roundBar(n.boom, 0.15, 0.2, PAL.DARK, 1.35, 0, z);
      mesh(n.stick, snugBox(0.5, 0.17, 0.13), PAL.STEEL[0], 0.2, 0, z);
    }
    // the scoop: one bent plate with ends on it
    const s = new THREE.Shape(); s.moveTo(-0.12, 0.42); s.quadraticCurveTo(-0.3, -0.3, 0.34, -0.36); s.lineTo(0.82, -0.36); s.lineTo(0.82, -0.29);
    s.lineTo(0.36, -0.27); s.quadraticCurveTo(-0.16, -0.22, -0.02, 0.42); s.closePath();
    const plate = mesh(n.bucket, new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: 10 }), PAL.STEEL[1], 0, 0, -0.75);
    plate.material.side = THREE.DoubleSide;
    const e = new THREE.Shape(); e.moveTo(-0.1, 0.42); e.quadraticCurveTo(-0.28, -0.3, 0.34, -0.36); e.lineTo(0.8, -0.36); e.closePath();
    for (const z of [-0.77, 0.73]) mesh(n.bucket, new THREE.ExtrudeGeometry(e, { depth: 0.04, bevelEnabled: false }), PAL.STEEL[2], 0, 0, z);
    for (const z of [-0.6, -0.3, 0, 0.3, 0.6]) mesh(n.bucket, new THREE.ConeGeometry(0.075, 0.24, 4), PAL.MACHINE, 0.9, -0.33, z).rotation.z = -Math.PI / 2;
    n.boom.rotation.z = 0.24; n.stick.rotation.z = -0.9; n.bucket.rotation.z = 0.5;
    f.seat(-0.95, 0.98);
  },
};

export function suit(name, made, gltf) {
  if (!SUIT[name]) return made;
  gltf.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  SUIT[name](made, gltf);
  made.live = true;
  return made;
}
