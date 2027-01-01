// EERI — the two things that mark a level rather than a room: the CHECKPOINT
// and the FLAG (DESIGN §4.2).
//
// The flag is the owner's, exactly as stated: it BUILDS ITSELF IN THREE
// PHASES as you come up on it, with a puff of smoke on each, and it activates
// by being RUN PAST — no button, no stopping, because a six-year-old at a
// sprint should not have to stop and press something to finish a level. Level
// 3 of a world carries the big one, and it has to be tellable from the small
// one at a distance, so it is taller AND a different colour rather than
// merely larger.
//
// Both are made here, out of what the rest of the set is made of (the owner, 2027-01-01: "the ending flag is a
// bit out of the current style": it had been grey steel): a turned pole painted in two colours like a barber's, a
// round of wood to stand in, felt with a stitched hem and a star sewn on. Names: `phase0 phase1 phase2 pole`.

import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=138';
import { craftMat, craftBox } from './craft.js?v=138';

const CREAM = '#fff3d9', WOOD = '#e0a765', GOLD = '#ffc83a';
const shade = (o) => { o.traverse((m) => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return o; };
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
const outline = (pts, k = 1) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * k, y * k)); s.closePath(); return s; };
const starPts = (r, inner = 0.5) => Array.from({ length: 10 }, (_, k) => { const a = Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * inner : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const slab = (shape, depth, bevel = 0.03) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -depth / 2);

/** A pole in two colours, and the round of wood it stands in. */
function post(parent, x, H, r, colour, foot = 1) {
  const a = craftMat(colour, 'balsa'), b = craftMat(CREAM, 'balsa'), n = Math.round(H / 0.42), h = H / n;
  for (let k = 0; k < n; k++) mesh(parent, new THREE.CylinderGeometry(r, r, h, 20), k % 2 ? b : a, x, h * (k + 0.5), 0);
  const wood = craftMat(WOOD, 'balsa');
  mesh(parent, new THREE.CylinderGeometry(0.5 * foot, 0.56 * foot, 0.2, 28), wood, x, 0.1, 0); mesh(parent, new THREE.CylinderGeometry(0.3 * foot, 0.36 * foot, 0.16, 24), craftMat(mix(WOOD, '#7a4a20', 0.25), 'balsa'), x, 0.28, 0);
  for (const s of [-1, 1]) { const b2 = mesh(parent, new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), craftMat(GOLD, 'balsa'), x + s * 0.4 * foot, 0.1, 0.38 * foot); b2.rotation.x = Math.PI / 2; }
}
/** Felt, cut with a swallow's tail (or straight, to hang between two posts), hemmed, with a star on it. It can wave. */
function banner(w, h, colour, tail, star = CREAM) {
  const g = new THREE.Group(), N = 22, waves = [], sheet = (W, Hh, z, mat, cut) => {
    const geo = new THREE.PlaneGeometry(W, Hh, N, 6), p = geo.attributes.position;
    if (cut) for (let i = 0; i < p.count; i++) { const u = p.getX(i) / W + 0.5, v = Math.abs(p.getY(i) / Hh) * 2; p.setX(i, (u * (1 - cut * (1 - v)) - 0.5) * W); }
    const m = mesh(g, geo, mat, 0, 0, z); waves.push({ p, x0: Float32Array.from(p.array), z }); return m;
  };
  const felt = (c) => { const m = craftMat(c, 'felt').clone(); m.side = THREE.DoubleSide; return m; };
  sheet(w, h, 0, felt(mix(colour, '#3a1512', 0.28)), tail); sheet(w - 0.16, h - 0.16, 0.03, felt(colour), tail);
  const sx = tail ? -w * 0.12 : 0, S = mesh(g, slab(outline(starPts(h * 0.3)), 0.03, 0.02), craftMat(star, 'felt'), sx, 0, 0.09);
  // the hem, a stitch at a time
  const thread = craftMat(CREAM, 'felt'), dash = []; for (const y of [-1, 1]) for (let x = -w / 2 + 0.2; x < w / 2 - 0.16; x += 0.2) { const d = mesh(g, new THREE.PlaneGeometry(0.11, 0.028), thread, x, y * (h / 2 - 0.14), 0.05); dash.push(d); }
  g.userData.wave = (t, k) => {
    const lift = (x) => { const u = x / w + 0.5; return Math.sin(u * 5.2 - t * 4.6) * 0.13 * k * (tail ? u : Math.sin(u * Math.PI)); };
    for (const { p, x0 } of waves) { for (let i = 0; i < p.count; i++) p.setZ(i, lift(x0[i * 3])); p.needsUpdate = true; }
    S.position.z = 0.09 + lift(sx); for (const d of dash) d.position.z = 0.05 + lift(d.position.x);
  };
  return g;
}

// Phases are CUMULATIVE in the picture and EXCLUSIVE in the tree: phase1 is a whole flag-in-progress, not the delta
// from phase0. The child of a phase called `cloth` is what is run up the pole when he goes by.
export function buildFlagModel(big = false) {
  const root = new THREE.Group(), nodes = {}, H = big ? 4.7 : 4.1, red = '#e2503f', blue = '#2f8fc0', main = big ? blue : red;
  const pole = new THREE.Group(); pole.name = 'pole';
  if (big) for (const s of [-1, 1]) post(pole, s * 2.1, H, 0.13, red, 0.95); else post(pole, 0, H, 0.12, red);
  // the way out stands just past the big one: so he runs THROUGH it, and it is up as he comes out
  const off = big ? -1.5 : 0; pole.position.x = off;
  root.add(shade(pole)); nodes.pole = pole;
  for (let p = 0; p < 3; p++) {
    const g = new THREE.Group(); g.position.x = off; g.name = `phase${p}`; const gold = craftMat(GOLD, 'balsa'), rope = craftMat('#f2dfb8', 'balsa');
    // 0: something on top, and a line to run it up on
    if (big) {
      const beam = craftBox(4.9, 0.3, 0.3, craftMat(WOOD, 'balsa')); beam.position.set(0, H + 0.06, 0); g.add(beam);
      for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.2, 20, 14), gold, s * 2.1, H + 0.34, 0);
      // a string of little flags, under the beam
      const COL = [red, GOLD, '#4fae5a', CREAM, '#ef8ab0']; if (p >= 1) for (let k = 0; k < 9; k++) { const u = k / 8 * 2 - 1, t = mesh(g, slab(outline([[-0.17, 0], [0.17, 0], [0, -0.36]]), 0.03, 0.015), craftMat(COL[k % 5], 'felt'), u * 1.75, H - 0.2 - (1 - u * u) * 0.22, 0.2); t.rotation.z = u * 0.22; }
    } else { mesh(g, new THREE.SphereGeometry(0.2, 20, 14), gold, 0, H + 0.14, 0); const line = mesh(g, new THREE.CylinderGeometry(0.02, 0.02, H - 0.7, 6), rope, 0.2, H / 2 + 0.2, 0.06); void line; }
    // 1: the felt goes on, half way up. 2: and it is ready for him
    if (p >= 1) {
      const c = big ? banner(3.5, 1.5, main, 0) : banner(1.9, 1.25, main, 0.3); c.name = 'cloth'; c.position.set(big ? 0 : 1.1, 0, big ? 0.05 : 0); c.userData.low = big ? 1.9 : 1.5; c.userData.high = big ? H - 1.55 : H - 0.82; c.position.y = c.userData.low; g.add(c);
    }
    if (p >= 2) { const s = mesh(g, slab(outline(starPts(big ? 0.62 : 0.42, 0.52)), 0.12, 0.05), gold, 0, H + (big ? 0.72 : 0.55), 0); s.name = 'star'; }
    g.visible = false; root.add(shade(g)); nodes[`phase${p}`] = g;
  }
  return { root, nodes };
}

// A tiny shared puff pool — the flag's three phases and the checkpoint each
// cost one. Reduced motion still gets the puff; it is an event, not a loop.
// These are BARE on purpose: a puff of smoke is not made of anything, and
// craft.js names exactly this case (a lamp, a pane, a shadow) as the surface
// that must not take a material map.
class Puffs {
  constructor(scene, n = 10) {
    this.items = [];
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 8, 7),
        new THREE.MeshBasicMaterial({ color: PAL.CLOUD, transparent: true, opacity: 0 }),
      );
      m.life = 1; scene.add(m); this.items.push(m);
    }
  }
  burst(x, y, n = 5) {
    for (let i = 0; i < n; i++) {
      const p = this.items.find((q) => q.life >= 1);
      if (!p) return;
      p.life = 0;
      p.position.set(x + (Math.random() - 0.5) * 0.8, y + Math.random() * 0.5, (Math.random() - 0.5) * 0.7);
      p.vx = (Math.random() - 0.5) * 1.6; p.vy = 1.2 + Math.random() * 1.4;
      p.scale.setScalar(0.5);
    }
  }
  update(dt) {
    for (const p of this.items) {
      if (p.life >= 1) { p.material.opacity = 0; continue; }
      p.life = Math.min(1, p.life + dt / 0.75);
      p.position.x += p.vx * dt; p.position.y += p.vy * dt;
      p.scale.setScalar(0.5 + p.life * 1.8);
      p.material.opacity = 0.65 * (1 - p.life);
    }
  }
}

// distances at which each phase lands, in tiles ahead of the flag
const PHASE_AT = [15, 10, 5.5];

export class Flag {
  constructor(scene, def, asset) {
    this.x = def.x; this.y = def.y; this.big = !!def.big;
    this.n = asset.nodes;
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.group.position.set(this.x, this.y, 0);
    scene.add(this.group);
    this.puffs = new Puffs(scene);
    this.phase = -1;
    this.raised = false;
    this.t = 0;
  }

  // one phase per call, so the puff and the sound fire exactly once each
  build() {
    if (this.phase >= 2) return false;
    this.phase++;
    for (let p = 0; p < 3; p++) {
      if (this.n[`phase${p}`]) this.n[`phase${p}`].visible = p === this.phase;
    }
    this.puffs.burst(this.x, this.y + (this.big ? 3.6 : 2.6), 6);
    return true;
  }

  // returns 'phase' the frame a section lands, 'raised' the frame it is run
  // past, and null otherwise — the caller owns the noise and the banner
  update(dt, playerX, still = false) {
    this.t += dt;
    this.puffs.update(dt);
    const d = this.x - playerX;
    let event = null;
    const want = PHASE_AT.filter((a) => d <= a).length - 1;
    if (want > this.phase && this.build()) event = 'phase';
    if (!this.raised && this.phase >= 2 && playerX > this.x) {
      this.raised = true;
      this.puffs.burst(this.x, this.y + 1.2, 8);
      event = 'raised';
    }
    // he goes by, and up it runs, a little past the top and back. It waves from the start: a still flag
    // at the end of a level reads as a prop nobody switched on
    const g = this.n[`phase${Math.max(1, this.phase)}`], cl = g?.children.find((o) => o.name === 'cloth'), star = this.n.phase2?.children.find((o) => o.name === 'star');
    this.v = (this.v || 0) + ((this.raised ? 1 : 0) - (this.up || 0)) * 90 * Math.min(dt, 0.03) - (this.v || 0) * 9 * Math.min(dt, 0.03); this.up = (this.up || 0) + this.v * Math.min(dt, 0.03);
    if (cl) { const { low, high, wave } = cl.userData; cl.position.y = low + (high - low) * this.up; wave(still ? 0 : this.t, this.raised ? 1 : 0.55); }
    if (star) star.rotation.y = still ? 0.3 : this.raised ? this.t * 2.6 : Math.sin(this.t * 1.5) * 0.5;
    return event;
  }
}

// ---- the checkpoint ------------------------------------------------------
// The midway gate. Nothing here costs a life, because there are none: what a
// checkpoint buys is the middle of a level back, which is the only currency
// this game has (DESIGN §4.1).

// The little sister of the flag: the same pole, and a pennant rolled up on it that springs open.
export function buildCheckpointModel() {
  const root = new THREE.Group(), nodes = {};
  post(root, 0, 2.3, 0.085, '#3f9a5a', 0.72);
  // the ball on top IS the state: red is "not yet", green is "you have this back"
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), craftMat(PAL.HAZARD, 'balsa').clone()); lamp.position.set(0, 2.45, 0); root.add(lamp); nodes.lamp = lamp;
  const roll = mesh(root, new THREE.CylinderGeometry(0.1, 0.1, 0.62, 16), craftMat('#4fae5a', 'felt'), 0.16, 1.85, 0.02); nodes.roll = roll;
  const cloth = banner(1.1, 0.72, '#4fae5a', 0.3); cloth.position.set(0.64, 1.85, 0.02); cloth.visible = false; root.add(cloth); nodes.cloth = cloth;
  shade(root); return { root, nodes };
}

export class Checkpoint {
  constructor(scene, def, asset) {
    this.x = def.x; this.y = def.y;
    this.n = asset.nodes;
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.group.position.set(this.x, this.y, 0);
    scene.add(this.group);
    this.puffs = new Puffs(scene, 6);
    this.lit = false;
    this.t = 0;
  }

  light() {
    if (this.lit) return false;
    this.lit = true;
    this.n.lamp?.material.color.set(PAL.GREEN);
    if (this.n.cloth) this.n.cloth.visible = true;
    if (this.n.roll) this.n.roll.visible = false;
    this.puffs.burst(this.x, this.y + 1.6, 5);
    return true;
  }

  update(dt, playerX, playerY) {
    this.t += dt;
    this.puffs.update(dt);
    if (this.n.cloth && this.lit) { this.open = Math.min(1, (this.open || 0) + dt * 3.2); const u = this.open, e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; this.n.cloth.scale.x = Math.max(0.05, e); this.n.cloth.position.x = 0.09 + 0.55 * e; this.n.cloth.userData.wave?.(this.t, 0.7); }
    // passing it is enough — you never have to touch it precisely
    if (!this.lit && playerX > this.x && Math.abs(playerY - this.y) < 3.5) return this.light();
    return false;
  }
}
