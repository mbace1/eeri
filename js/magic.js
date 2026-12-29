// EERI — THE MAGIC: a set that is pleased to see you.
//
// Owner, 2026-12-24, on the first trailer: "no visual upgrades or
// enchantment". Light and shadow had made the diorama solid. Nothing in it
// yet answered the boy running through it. Four things, all in the scene and
// none of them a filter:
//
//   POP-UP    scenery lies folded on the table and swings up as he comes,
//             like a page of a pop-up book. Every standing piece, both ways.
//   SHAFTS    a few soft bars of sun lean through the back of the set.
//   MOTES     dust in the light: paper fluff, bubbles, pollen, sparks. The
//             ones near the lens are big and soft, which is what makes the
//             set feel small and close.
//   CONFETTI  cut paper, thrown when a machine wakes, when a job is done and
//             for a golden bolt; a pinch of it for every ordinary one.
//
// All behind or in front of the lane, never a thing you could stand on, and
// none of it carries information: with reduced motion everything is simply
// up, the air is still, and the game is the same game.

import * as THREE from 'three';
import { PAL } from './palette.js?v=116';
import { lampTexture } from './light.js?v=116';

const AIR = {
  groundworks: { mote: '#fff3d6', drift: [0.35, 0.05], alpha: 0.5,  shaft: '#ffe9b8', k: 0.09 },
  pipeworks:   { mote: '#d8f4ff', drift: [0.06, 0.55], alpha: 0.5,  shaft: '#e2f3ff', k: 0.1 },
  grove:       { mote: '#fff2a0', drift: [0.22, 0.12], alpha: 0.75, shaft: '#ffeeb0', k: 0.2 },
  farm:        { mote: '#ffe9a8', drift: [0.4, 0.08], alpha: 0.6, shaft: '#ffe9b8', k: 0.1 },
  yard:        { mote: '#ffffff', drift: [0.4, 0.05], alpha: 0.45, shaft: '#fff0cc', k: 0.08 },
  nightshift:  { mote: '#ffcf80', drift: [0.12, 0.28], alpha: 0.6,  shaft: '#8fb0ff', k: 0.05 },
};
const PAPER = [PAL.MACHINE, PAL.GREEN, '#e8473f', '#3fa7e0', '#fff8e4', '#ff8fb1'];
const MOTES = 110, SCRAPS = 220, SHAFTS = 5, SHAFT_STEP = 9;
const BOX = { x: 17, y0: 3.5, y1: 18, z0: -6, z1: 9 };

export class Magic {
  constructor(scene, reduced) {
    this.scene = scene; this.reduced = reduced; this.t = 0;
    this.pops = []; this.scraps = [];

    // ---- shafts
    this.shafts = [];
    const map = shaftTexture();
    for (let i = 0; i < SHAFTS; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + (i % 3) * 1.3, 26), new THREE.MeshBasicMaterial({
        map, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
      }));
      m.name = 'magic:shaft'; m.rotation.z = 0.56; m.renderOrder = 2;
      scene.add(m); this.shafts.push(m);
    }

    // ---- motes
    const pos = new Float32Array(MOTES * 3);
    this.seed = [];
    for (let i = 0; i < MOTES; i++) {
      const r = (n) => ((Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1 + 1) % 1;
      this.seed.push({ x: (r(1) * 2 - 1) * BOX.x, y: BOX.y0 + r(2) * (BOX.y1 - BOX.y0), z: BOX.z0 + r(3) ** 1.6 * (BOX.z1 - BOX.z0), p: r(4) * 6.28, s: 0.5 + r(5) });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.motes = new THREE.Points(geo, new THREE.PointsMaterial({
      map: lampTexture(THREE), size: 0.3, sizeAttenuation: true, transparent: true, depthWrite: false,
      toneMapped: false, blending: THREE.AdditiveBlending,
    }));
    this.motes.name = 'magic:motes'; this.motes.frustumCulled = false; this.motes.renderOrder = 3;
    scene.add(this.motes);

    // ---- confetti: one draw for all of it
    this.paper = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.13),
      new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12 }), SCRAPS);
    this.paper.name = 'magic:confetti'; this.paper.frustumCulled = false; this.paper.count = 0;
    this.paper.userData.noShadow = true;
    const c = new THREE.Color();
    for (let i = 0; i < SCRAPS; i++) this.paper.setColorAt(i, c.set(PAPER[i % PAPER.length]));
    scene.add(this.paper);
    this.o = new THREE.Object3D();
    this.rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#fff8e4', transparent: true, opacity: 0, depthWrite: false }));
      m.name = 'magic:ring'; m.visible = false; m.renderOrder = 4; scene.add(m);
      return { m, t: 9, reach: 1 };
    });
    this.setWorld('groundworks', []);
  }

  /** The world's air, and every standing piece in it: folded, waiting. */
  setWorld(world, pieces, walls = []) {
    const a = this.air = AIR[world] || AIR.groundworks;
    this.motes.material.color.set(a.mote); this.motes.material.opacity = a.alpha;
    for (const s of this.shafts) s.material.color.set(a.shaft);
    this.pops = [];
    // the walls of the set: they rise straight up out of the table, back first
    this.walls = this.reduced ? [] : walls.map((w) => ({ k: 1, delay: w.name === 'mid' ? 0 : 0.22, sheets: w.sheets.map((m) => ({ m, y: m.position.y })) }));
    if (this.reduced) return;
    for (const g of pieces) {
      if (g.userData.flood) continue;                  // a light that lies down is a light that is off
      const lift = g.name.startsWith('art:') ? null : 0;   // art hangs from its middle, a model from its foot
      this.pops.push({ g, x: g.position.x, y: g.position.y, z: g.position.z, foot: lift, rz: g.rotation.z, k: 0, up: false, wait: 0 });
      g.visible = false;
    }
  }

  /** A level begins: fold everything again, so the page opens for him too. */
  fold() { for (const p of this.pops) { p.up = false; p.k = 0; p.wait = 0; p.g.visible = false; } for (const w of this.walls) w.k = -w.delay; this.fresh = true; }

  /** A sound with a shape: a paper ring off him, and every standing thing it
   *  passes jumps. `reach` in tiles, `amp` how hard. */
  toot(x, y, reach = 9, amp = 1) {
    if (this.reduced) return;
    if (amp >= 1) this.ear?.horn(x, reach);        // what works behind him hears it too (js/clockwork.js)
    this.rings.forEach((r, i) => { r.t = -i * 0.09; r.reach = reach * 0.42; r.m.position.set(x, y, 1.2); });
    this.nudge(x, reach, amp, 0.045);
    this.thump = { t: 0, a: amp };          // …and the painted sheets jump on the table
  }

  /** Shake what stands near x. Landings and passing machines use a small one. */
  nudge(x, reach, amp, lag = 0) {
    if (this.reduced) return;
    for (const p of this.pops) {
      const d = Math.abs(p.x - x);
      if (d > reach || p.k < 1) continue;
      const a = amp * (1 - 0.6 * d / reach);
      if (p.jig && p.jig.t < 0.6 && a < p.jig.a * 1.3) continue;      // let it finish its hop
      p.jig = { t: -d * lag, a, s: p.x < x ? 1 : -1 };
    }
  }

  burst(x, y, n = 60, power = 1) {
    if (this.reduced) return;
    for (let i = 0; i < n; i++) {
      if (this.scraps.length >= SCRAPS) this.scraps.shift();
      const a = (i / n) * Math.PI * 2, r = Math.random();
      this.scraps.push({ x, y, z: 0.4 + Math.random() * 1.4, vx: Math.cos(a) * (2 + r * 5) * power, vy: (4 + r * 8) * power, vz: (Math.random() - 0.35) * 3,
        t: 0, life: 1.5 + Math.random() * 1.3, w: 3 + Math.random() * 9, p: Math.random() * 6 });
    }
  }

  update(dt, camera, cx, high = true) {
    this.t += dt;
    const half = Math.tan(camera.fov * Math.PI / 360) * camera.position.z * camera.aspect / (camera.zoom || 1);

    // the pages turn where he can see them turn: just inside the picture
    const reach = Math.max(3.5, half * 0.8);
    for (const p of this.pops) {
      if (p.g.userData.away) continue;                 // there is a hole there, or a house (js/main.js)
      if (!p.up) {
        if (Math.abs(p.x - cx) > reach) continue;
        p.up = true; p.g.visible = true;
        p.wait = this.fresh ? 0.6 + (p.x - cx + reach) / (reach * 2) * 0.6 : 0;   // the first page opens left to right
      }
      if (p.jig) {
        const j = p.jig; j.t += dt;
        const e = j.t < 0 ? 0 : j.a * Math.exp(-3.6 * j.t);
        // A small thing hops; a building only shivers. They all used to swing by the
        // same angle, and ten degrees on something three storeys tall is an earthquake
        // (owner, 2026-12-27: "too much movement when shaking buildings").
        const small = Math.min(1, 1.7 / (p.tall ??= Math.max(0.5, this.height(p.g)))) ** 1.4;
        p.g.rotation.z = p.rz + Math.sin(j.t * 15) * 0.12 * small * e * j.s;
        p.g.position.y = p.y + Math.abs(Math.sin(j.t * 10)) * 0.4 * small * e;
        if (j.t > 1.6) { p.g.rotation.z = p.rz; p.g.position.y = p.y; p.jig = null; }
      }
      if (p.k >= 1) continue;
      if (p.wait > 0) p.wait -= dt; else p.k = Math.min(1, p.k + dt / 0.62);
      const k = p.k, back = 1 + 2.3 * (k - 1) ** 3 + 1.3 * (k - 1) ** 2;   // …with a little overshoot
      const a = (1 - back) * 1.5;
      p.g.rotation.x = -a;
      if (p.foot === null) {
        const h = this.height(p.g) / 2;
        p.g.position.set(p.x, p.y - h * (1 - Math.cos(a)), p.z - h * Math.sin(a));
      }
    }
    this.fresh = false;

    let lift = 0;
    if (this.thump) {
      const j = this.thump; j.t += dt;
      lift = Math.abs(Math.sin(j.t * 11)) * 0.32 * j.a * Math.exp(-4.5 * j.t);
      if (j.t > 1.3) { this.thump = null; lift = 0; }
    }
    this.lift = lift;
    for (const w of this.walls) {
      if (w.k >= 1) { for (const s of w.sheets) s.m.position.y = s.y + lift * (w.delay ? 1 : 0.6); continue; }
      w.k = Math.min(1, w.k + dt / 0.9);
      const k = Math.max(0, w.k), back = 1 + (k - 1) ** 3;      // no overshoot: it would show the sheet's foot
      for (const s of w.sheets) s.m.position.y = s.y - (1 - back) * 13;
    }

    for (const r of this.rings) {
      r.t += dt; const k = r.t / 0.5;
      r.m.visible = k > 0 && k < 1;
      if (r.m.visible) { r.m.scale.setScalar(0.3 + r.reach * k); r.m.material.opacity = 0.75 * (1 - k); }
    }

    // sun, leaning in from the upper left; they breathe, and hold still in the world
    const first = Math.floor(cx / SHAFT_STEP) - 2;
    this.shafts.forEach((s, i) => {
      s.visible = high;                 // five big see-through sheets: a slow phone goes without
      const n = first + i, w = Math.sin(n * 12.9) * 0.5 + 0.5;
      s.position.set(n * SHAFT_STEP + w * 4, 10.5, -1.75 - w * 3.6);
      const edge = Math.max(0, 1 - Math.abs(s.position.x - cx) / (SHAFT_STEP * 2.6));
      s.material.opacity = this.air.k * (0.7 + 0.3 * Math.sin(this.t * 0.5 + n * 2)) * Math.min(1, edge * 3);
    });

    const p = this.motes.geometry.attributes.position, [dx, dy] = this.air.drift, t = this.reduced ? 0 : this.t;
    const wrap = (v, lo, hi) => lo + ((v - lo) % (hi - lo) + (hi - lo)) % (hi - lo);
    this.seed.forEach((m, i) => p.setXYZ(i,
      wrap(m.x + dx * m.s * t + Math.sin(t * 0.7 * m.s + m.p) * 0.5, cx - BOX.x, cx + BOX.x),
      wrap(m.y + dy * m.s * t + Math.sin(t * 0.9 * m.s + m.p * 2) * 0.35, BOX.y0, BOX.y1), m.z));
    p.needsUpdate = true;

    if (this.scraps.length || this.paper.count) {
      const o = this.o, drag = Math.exp(-1.9 * dt);
      this.scraps = this.scraps.filter((s) => (s.t += dt) < s.life);
      this.scraps.forEach((s, i) => {
        s.vx *= drag; s.vz *= drag; s.vy = Math.max(-2.4, s.vy * Math.exp(-0.6 * dt) - 15 * dt);
        s.x += (s.vx + Math.sin(s.t * 5 + s.p) * 0.9) * dt; s.y += s.vy * dt; s.z += s.vz * dt;
        if (s.y < 4.05 && s.vy < 0 && s.z < 0.8) { s.y = 4.05; }
        o.position.set(s.x, s.y, s.z); o.rotation.set(s.t * s.w + s.p, s.t * s.w * 0.7, s.p);
        o.scale.setScalar(Math.min(1, (s.life - s.t) * 3)); o.updateMatrix();
        this.paper.setMatrixAt(i, o.matrix);
      });
      this.paper.count = this.scraps.length; this.paper.instanceMatrix.needsUpdate = true;
    }
  }

  height(g) { return g.userData.sceneryRow?.h ?? g.children[0]?.geometry?.parameters?.height ?? 4; }
}

let shaftMap = null;
function shaftTexture() {
  if (shaftMap) return shaftMap;
  const W = 64, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const e = Math.sin(Math.PI * x / (W - 1)) ** 2, v = y / (H - 1);
    const i = (y * W + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    img.data[i + 3] = 255 * e * Math.min(1, v * 4) * (1 - v) ** 0.8;
  }
  g.putImageData(img, 0, 0);
  return (shaftMap = new THREE.CanvasTexture(c));
}
