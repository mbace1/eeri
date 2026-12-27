// EERI: World 3, falling trees. See js/events.js for how one of these is written.
//
//   Timber    the half-cut giant on the lip of a hole. It groans, it goes, and
//             it is the bridge. The biggest one sticks half way, and waits.
//   Topple    a row of thin ones. They come down one by one at his heels.
//   Catapult  a tree that lands on one end of a board. He is on the other end.
//
// The trees that fall are the YELLOW ones. Everything green stays where it is.
import * as THREE from 'three';
import { LORRY } from './world3-parts.js?v=80';
import { buildFriend } from './friends.js?v=80';
import { PAL, mix } from './palette.js?v=80';
import { craftMat, craftBox, cutMat } from './craft.js?v=80';
import { piece, leafage } from './farm-cast.js?v=80';
import { bareModel } from './assets.js?v=80';

const M = (c, k = 'balsa') => craftMat(c, k);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const rod = (g, r0, r1, h, m, x, y, z = 0) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 14), m); c.position.set(x, y, z); g.add(c); return c; };
const FLAT = Math.PI / 2;

// A BIRCH, all of them: white bark and golden felt (owner, 2026-12-27: "the unified style
// should be better"). Cut from the same picture as the ones that only stand there.
let barkMat, backMat;
const birch = () => (barkMat ??= craftMat('#ffffff', 'birchbark')), back = () => (backMat ??= cutMat('trees', { color: '#c9a878' }));

// a whole tree, base at 0 and standing up: trunk, bark, the cut, the crown.
// `cut` is the side the wedge is taken out of, which is the way it will go.
function tree(h, r, crown, cut = 1) {
  const g = new THREE.Group(), bark = birch(), dark = M(PAL.EARTH[0]), pale = M(mix(PAL.EARTH[3], PAL.CLOUD, 0.45)), red = M(PAL.HAZARD, 'card');
  rod(g, r, r * 0.86, h, bark, 0, h / 2);
  { const u = g.children[0].geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, u.getY(i) * h / (r * 9)); }
  // where the saw has been, and the ribbon that says this one is coming down
  rod(g, r * 1.03, r * 1.03, 0.34, pale, 0, 0.42);
  add(g, r * 1.1, 0.16, r * 2.2, M(PAL.INK), cut * r * 0.62, 0.42);
  rod(g, r * 1.12, r * 1.1, 0.24, red, 0, 1.62);
  // three stubs, so it is still a tree when it is lying down
  for (const [y, s] of [[0.45, 1], [0.58, -1], [0.7, 1]]) add(g, r * 1.5, 0.16, 0.16, dark, s * r * 1.3, h * y, 0.1, s * 0.5);
  const top = g.userData.top = new THREE.Group(); top.position.y = h + crown * 0.25; g.add(top);
  // two heads of leaves, one behind the other: gold, all of them
  for (const [w, x, y, z, m] of [[2.5, -0.16, 0.12, -0.34, -1], [2.7, 0, -0.06, 0.02, 1]]) { const o = piece('trees', 'birchTop', w * crown, 0.5, 0.56); o.position.set(x * crown, y * crown, z); o.scale.x = m; o.rotation.z = m < 0 ? 0.16 : 0; if (m < 0) o.children[1].material = back(); top.add(o); }
  return g;
}

// ---- the big one ------------------------------------------------------------
const TR = 0.52, HANG = 0.6;
export class Timber {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.state = 'up'; this.a = 0; this.v = 0; this.t = 0; this.creak = 0;
    const wide = def.c1 - def.c0 + 1;
    this.len = wide + 1.1;
    const g = this.group = tree(this.len, TR, 1.2 + wide * 0.13);
    g.userData.top.position.y += 0.9;      // clear of the hole when it is down
    this.x0 = def.c0 - TR - 0.12; g.position.set(this.x0, 4, -0.95); scene.add(g);
    // the stump it leaves behind
    const s = this.stump = new THREE.Group(); s.position.set(this.x0, 4, -0.95); scene.add(s);
    rod(s, TR * 1.3, TR * 1.08, 0.3, M(PAL.EARTH[0]), 0, 0.15);
    for (const k of [-1, 1]) add(s, 0.62, 0.24, 0.3, M(PAL.EARTH[0]), k * TR * 1.2, 0.1, 0.2, -k * 0.35);
  }

  debug() { return { is: 'timber', c0: this.def.c0, state: this.state }; }

  // A WHOLE ONE, and it waits for the machine: three bites, and it leans further
  // with each (main.js asks `fell` where the next cut goes).
  get fell() { return this.def.sticks === 'saw' && this.state === 'up' ? { x: this.x0, y: 5, big: true } : null; }
  sway(dt) { const to = (this.cuts || 0) * 0.035; this.v += ((to - this.a) * 60 - this.v * 5) * dt; this.a += this.v * dt; this.group.rotation.z = -this.a; }
  bite(w) {
    this.cuts = (this.cuts || 0) + 1; this.v += 0.5; w.dust('dirt', this.x0, 4.6, 1); w.paper(this.x0, 5, 26, 0.7);
    if (this.cuts < 3) { w.audio.stomp(); return; }
    this.state = 'going'; this.freed = true; this.v = 0.5; this.a = Math.max(0.08, this.a); w.audio.warn(); w.shake(0.8);
  }

  // stuck half way, straining. His step at the lip is what frees it
  stuck(dt, far, w) {
    if ((this.creak -= dt) < 0) { this.creak = 0.7; this.v += 0.3; w.audio.boom(); w.dust('dirt', this.x0, 4.3, 0.3); }
    this.v += ((HANG - this.a) * 60 - this.v * 5) * dt; this.a += this.v * dt;
    if (far < 3.4 && far > -20 && !w.riding) { this.state = 'going'; this.freed = true; this.v = 2.6; w.audio.warn(); w.audio.stomp(); w.shake(0.8); w.scare(); }
  }

  update(dt, w) {
    if (this.cut) { this.cut = false; this.bite(w); }   // the saw went through (js/main.js)
    if (this.state === 'down') return;
    this.t += dt;
    if (this.def.sticks === 'saw' && this.state === 'up') { this.sway(dt); return; }
    const g = this.group, far = this.def.c0 - w.x;
    if (this.state === 'up') {
      if (far < this.def.near + 5 && far > -20) { this.state = 'groan'; w.audio.clank(); }
      return;
    }
    if (this.state === 'groan') {
      // it leans a bit more with every crack, and does not go until he is here
      if ((this.creak -= dt) < 0) { this.creak = 0.5; this.v += 0.35; w.audio.stomp(); w.dust('dirt', this.x0, 4.3, 0.3); }
      this.v += ((0.07 - this.a) * 50 - this.v * 5) * dt; this.a += this.v * dt;
      if (far < this.def.near && (!w.riding || this.def.sticks)) { this.state = 'going'; this.v = 0.45; this.a = Math.max(0.05, this.a); w.audio.warn(); w.scare(); }
    } else if (this.state === 'stuck') this.stuck(dt, far, w);
    else {
      this.v += Math.sin(Math.max(0.16, this.a)) * 8.5 * dt; this.a += this.v * dt;
      if (this.def.sticks && !this.freed && this.a > HANG) { this.state = 'stuck'; w.audio.thunk(); w.shake(0.8); w.paper(this.x0 + 5, 11, 40, 1); }
      if (this.a >= FLAT) {
        this.a = FLAT;
        if (!this.landed) {
          this.landed = true;
          this.level.fillRow(this.def.c0, this.def.c1, 3);
          w.audio.thunk(); w.audio.splat(); w.shake(2); w.magic.nudge(this.def.c1, 12, 1.4);
          for (let x = this.def.c0; x < this.def.c1 + 3; x += 1.2) if (x > this.def.c1 || x < this.def.c0 + 1) w.dust('dirt', x, 4.2, 0.9);
          w.paper(this.def.c1 + 2, 5.4, 110, 1.2);
        }
        if (this.v > 1.2) this.v *= -0.12; else this.state = 'down';
      }
    }
    // the lip gives as it goes over, and it beds down flush with the floor
    const k = Math.max(0, this.a / FLAT) ** 2;
    g.position.set(this.x0 + (this.def.c0 - 0.4 - this.x0) * k, 4 - (TR - 0.03) * k, -0.95 * (1 - k));
    g.rotation.z = -this.a;
  }
}

// ---- the ones in the way ---------------------------------------------------------
export class Stand {
  constructor(scene, level, def) {
    this.def = def; this.level = level;
    this.list = def.xs.map((c, k) => {
      const h = 5.2 + (k % 2) * 0.5, g = tree(h, 0.36, 1.25 + (k % 2) * 0.15); g.position.set(c + 0.5, 4, -0.1); scene.add(g);
      const s = new THREE.Group(); s.position.set(c + 0.5, 4, -0.1); s.visible = false; scene.add(s); rod(s, 0.44, 0.38, 0.22, M(PAL.EARTH[1]), 0, 0.11); rod(s, 0.33, 0.33, 0.03, M(mix(PAL.EARTH[3], PAL.CLOUD, 0.45)), 0, 0.235);
      return { c, x: c + 0.5, h, g, s, a: 0, v: 0, cut: false };
    });
  }

  get fell() { const t = this.list.find((q) => !q.cut); return t ? { x: t.x, y: 5 } : null; }
  bite(w) {
    const t = this.list.find((q) => !q.cut); if (!t) return;
    t.cut = true; t.v = 0.9; t.s.visible = true; this.level.clearRow(t.c, t.c, 4); for (let cy = 5; cy < 9; cy++) this.level.clearRow(t.c, t.c, cy);
    w.audio.warn(); w.dust('dirt', t.x, 4.6, 1); w.paper(t.x, 5, 30, 0.8);
  }

  debug() { return { is: 'stand', left: this.list.filter((q) => !q.cut).length }; }
  update(dt, w) {
    if (this.cut) { this.cut = false; this.bite(w); }   // the saw went through (js/main.js)
    for (const t of this.list) {
      if (!t.cut || t.done) { if (!t.cut && !w.reduced) t.g.rotation.z = Math.sin((t.t = (t.t || t.c) + dt) * 1.3) * 0.008; continue; }
      t.v += Math.sin(Math.max(0.14, t.a)) * 12 * dt; t.a += t.v * dt;
      if (t.a >= FLAT - 0.03) {
        t.a = FLAT - 0.03;
        if (!t.land) { t.land = true; w.audio.thunk(); w.shake(1.1); w.magic.nudge(t.x + t.h, 5, 0.8); w.dust('dirt', t.x + t.h - 1, 4.2, 1); w.paper(t.x + t.h, 5, 60, 1); }
        if (t.v > 1.4) t.v *= -0.2; else t.done = true;
      }
      const k = Math.min(1, t.a / FLAT); t.g.rotation.z = -t.a; t.g.position.set(t.x + k * 0.5, 4 + 0.36 * k, -0.1 - 1.3 * k);   // down, and behind the path
    }
  }
}

// a block with its corners rubbed round, as on the painted machines
function block(g, w, h, d, m, x, y, z = 0, r = 0.07) {
  r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelThickness: r, bevelSize: r, bevelSegments: 3 }); geo.translate(0, 0, -d / 2 + r);
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o;
}

// ---- the log lorry -------------------------------------------------------------------
const log = (g, r, len, x, y, z) => {
  const o = new THREE.Group(); o.position.set(x, y, z); g.add(o);
  const side = (r0, r1, h, m, at) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 20), m); b.position.x = at; b.rotation.z = FLAT; o.add(b); return b; };
  side(r, r * 0.95, len, M(PAL.EARTH[2], 'flutecoarse'), 0);
  // the bark has come off in places, and branches have been
  for (const [k, w] of [[-0.31, 0.5], [0.08, 0.34], [0.36, 0.42]]) side(r * 1.02, r * 1.02, w, M(mix(PAL.EARTH[2], PAL.EARTH[3], 0.55), 'flutecoarse'), k * len);
  for (const [k, a] of [[-0.18, 0.5], [0.22, -0.4], [0.44, 0.9]]) { const s = rod(o, r * 0.34, r * 0.28, r * 0.9, M(PAL.EARTH[1]), k * len, Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9 + 0.02); s.rotation.x = a; }
  const pale = mix(PAL.EARTH[3], PAL.CLOUD, 0.5);
  for (const s of [-1, 1]) for (const [q, c, e] of [[1.03, PAL.EARTH[1], -0.03], [0.9, pale, 0.02], [0.66, PAL.EARTH[3], 0.03], [0.5, pale, 0.04], [0.22, PAL.EARTH[3], 0.05]]) side(r * q, r * q, 0.05, M(c, 'card'), s * (len / 2 + e));
  return o;
};
export class Lorry {
  constructor(scene, level, def) {
    this.scene = scene; this.def = def; this.x = def.x0; this.vx = 0; this.t = 0; this.state = 'wait'; this.hw = LORRY.hw; this.n = 0; this.went = 0;
    level.platforms.push(this);
    const g = this.group = new THREE.Group(); g.position.set(this.x, 4, -0.1); scene.add(g);
    const st = M(PAL.STEEL[1]), ink = M(PAL.INK);
    // THE TRAILER, cut to match the tractor: round corners, thick timber, nothing thin
    const yel = M(PAL.MACHINE), navy = M('#2c5d92'), deep = M('#21476f'), plank = [M(PAL.EARTH[3]), M(mix(PAL.EARTH[3], PAL.EARTH[2], 0.4))];
    block(g, 8.3, 0.3, 0.8, yel, -0.15, 0.62);
    for (let k = 0; k < 5; k++) block(g, 6.9, 0.13, 0.27, plank[k % 2], 0, 0.93, (k - 2) * 0.29, 0.04);
    for (const x of [-3.05, -1.02, 1.02, 3.05]) {
      block(g, 0.3, 0.26, 1.72, navy, x, 0.84);
      for (const z of [-0.74, 0.74]) { rod(g, 0.085, 0.085, 1.1, st, x, 1.45, z); rod(g, 0.13, 0.13, 0.2, yel, x, 2.02, z); rod(g, 0.14, 0.14, 0.16, deep, x, 1.0, z); }
    }
    // the wall that keeps the logs out of the cab
    block(g, 0.2, 1.25, 1.5, navy, 3.52, 1.55); block(g, 0.26, 0.16, 1.62, yel, 3.52, 2.2); block(g, 0.26, 0.16, 1.62, yel, 3.52, 1.5);
    // mudguard, tail lamp, and a striped board over the back wheels
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.075, 8, 22, Math.PI * 0.76), yel); m.position.set(-2.7, 0.14, s * 0.66); m.rotation.z = Math.PI * 0.12; m.scale.set(1.04, 0.92, 2.6); g.add(m);
      block(g, 0.12, 0.26, 0.26, M(PAL.HAZARD, 'card'), -4.32, 0.66, s * 0.27, 0.05);
      for (let k = 0; k < 5; k++) block(g, 0.26, 0.2, 0.06, k % 2 ? M(PAL.CLOUD, 'card') : M(PAL.HAZARD, 'card'), -0.95 + k * 0.27, 0.62, s * 0.42, 0.03);
    }
    // THE TRACTOR is the painted dump truck with the tipper off it
    this.wheels = [];
    this.ready = bareModel('pump').then((toy) => {
      if (!toy) return;
      const S = 1.36, part = {}; toy.traverse((o) => { part[o.name] ??= o; });
      part.tipper.removeFromParent();
      const back = part.wheelR.clone(true);
      toy.scale.setScalar(S); toy.position.set(4.0, 0, 0); g.add(toy);
      for (const x of [-3.2, -2.2]) { const w = back.clone(true); w.scale.setScalar(S); w.position.set(x, 0.41, 0); g.add(w); this.wheels.push(w); }
      this.wheels.push(part.wheelF, part.wheelM, part.wheelR);
      const w = this.driver = buildFriend(4); w.g.scale.setScalar(0.92); w.g.position.set(4.95, 0.98, 0.5); w.g.rotation.y = 0.35; w.legs.forEach((l) => { l.visible = false; }); g.add(w.g);   // …and somebody at the wheel
      rod(g, 0.085, 0.085, 1.5, st, 4.45, 1.75, 0.5); rod(g, 0.12, 0.12, 0.12, ink, 4.45, 2.5, 0.5);      // the exhaust
    });
    // three logs, and where each of them lies until the grab comes for it
    this.logs = [[-0.42, 1.26], [0.42, 1.26], [0, 1.6]].map(([z, y], k) => ({ o: log(scene, 0.33, 6.4, def.x0 - 8.5 + (k - 1) * 0.35, 4.35 + (k === 1 ? 0.6 : 0), -1.5 + k * 0.1), z, y, k: 0 }));
    // the grab: it comes down out of the top of the picture on its cable
    const q = this.grab = new THREE.Group(); q.position.set(def.x0 - 8.5, 15, -0.9); scene.add(q);
    add(q, 0.12, 16, 0.12, ink, 0, 8.6); block(q, 1.0, 0.5, 0.7, yel, 0, 0.55, 0, 0.12); block(q, 0.5, 0.3, 0.5, navy, 0, 0.92); rod(q, 0.2, 0.2, 0.78, ink, 0, 0.42).rotation.x = FLAT;
    this.claws = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.25, 0.3, 0); q.add(p); const m = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.14, 10, 20, 2), st); m.rotation.z = s > 0 ? -1 : 2.1; m.position.y = -0.55; p.add(m); return p; });
  }

  top() { return 4 + [1, 1.6, 1.6, LORRY.top][this.n]; }   // on the bed, then on whatever has been laid on it
  overlaps(x, hw) { return Math.abs(x - this.x) < this.hw + hw; }
  debug() { return { is: 'lorry', state: this.state, x: +this.x.toFixed(1), logs: this.n }; }

  load(dt, w) {
    // one log at a time: down, shut, up and over, and gently into the cradle
    const l = this.logs[this.n], q = this.grab, was = this.k ?? 0; this.k = was + dt / (w.reduced ? 0.7 : 1.05);
    const u = this.k, X0 = this.def.x0 - 8.5, X1 = this.x, S = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, t)));
    const rest = l.o.userData.at ||= l.o.position.clone(), held = u > 0.28, y = u < 0.28 ? S(11, rest.y, u / 0.28) : u < 0.6 ? S(rest.y, 9.2, (u - 0.28) / 0.32) : S(9.2, 4 + l.y, (u - 0.72) / 0.28);
    const x = S(X0, X1, (u - 0.42) / 0.34), z = S(rest.z, l.z, (u - 0.42) / 0.34);
    q.position.set(x, y + 0.4, z); this.claws[0].rotation.z = held ? 0.1 : -0.5; this.claws[1].rotation.z = held ? -0.1 : 0.5;
    if (held) l.o.position.set(x, y, z);
    if (was < 0.28 && held) w.audio.clank();
    if (u >= 1) { this.k = 0; this.n++; w.audio.thunk(); w.shake(0.5); w.dust('dirt', this.x, 5.2, 0.6); this.group.position.y = 3.9; scene0(this, l); if (this.n === 3) { this.state = 'ready'; w.audio.horn(); } }
  }

  /** At the mill they roll off, one after another, on to the pile at its door. */
  unload(dt, w) {
    this.drop = (this.drop ?? -1) + dt / (w.reduced ? 0.4 : 0.6); if (this.drop < 0) return;
    const l = this.logs[this.n - 1], o = l.o;
    if (!l.from) { this.scene.attach(o); l.from = o.position.clone(); }
    const u = Math.min(1, this.drop), k = 3 - this.n, to = [this.x - 0.4 + k * 0.5, 4.35 + (k === 2 ? 0.55 : 0), k === 2 ? -1.9 : -1.55 - k * 0.68];
    o.position.set(l.from.x + (to[0] - l.from.x) * u, l.from.y + (to[1] - l.from.y) * u * u + Math.sin(u * Math.PI) * 0.5, l.from.z + (to[2] - l.from.z) * u); o.rotation.x = -u * 6;
    if (u >= 1) { this.n--; this.drop = 0; w.audio.thunk(); w.shake(0.35); w.dust('dirt', to[0], 4.3, 0.6); }
  }

  update(dt, w) {
    this.t += dt; const p = w.player, d = this.def, on = p.carrier === this && !w.riding;
    if (this.state === 'wait' && w.x > d.x0 - 13 && w.x < d.x0 + 12) this.state = 'load';
    if (this.state === 'load') this.load(dt, w); else this.grab.position.y += (17 - this.grab.position.y) * Math.min(1, dt * 1.2);
    if (this.state === 'ready' && on) { this.state = 'go'; w.audio.horn(); }
    if (this.state === 'back' && Math.abs(this.x - d.x0) < 0.1) this.state = 'ready';
    // off it on the way: it stops, and comes back for him
    if (this.state === 'go' && !on) { this.off = (this.off || 0) + dt; if (this.off > 2.2 && w.x < this.x - 5) this.state = 'back'; } else this.off = 0;
    const goal = this.state === 'go' ? d.x1 : this.state === 'back' ? d.x0 : this.x, far = goal - this.x, top = this.state === 'go' && !on ? 0 : LORRY.speed;
    this.vx += (Math.max(-top, Math.min(top, far * 2.4)) - this.vx) * Math.min(1, dt * 2.6);
    const dx = this.vx * dt; this.x += dx;
    if (this.state === 'go' && Math.abs(far) < 0.12) { this.state = 'there'; this.vx = 0; this.off = -1.1; w.audio.clank(); w.audio.horn(); }
    if (this.state === 'there' && this.n) this.unload(dt, w);
    if (this.driver) { const D = this.driver, wave = this.state === 'ready' || this.state === 'there'; D.arms[1].rotation.z = wave && !w.reduced ? 2.5 + Math.sin(this.t * 9) * 0.4 : 0.5; D.arms[0].rotation.x = -1.1; D.body.position.y = go0(this) && !w.reduced ? Math.sin(this.t * 24) * 0.02 : 0; }
    if (on) { p.x = w.level.moveX(p.box(), dx).x; p.y = this.top(); p.kid.group.position.x = p.x; p.kid.group.position.y = p.y; }
    const g = this.group, go = Math.abs(this.vx) > 0.3; g.position.x = this.x; g.position.y += (4 - g.position.y) * Math.min(1, dt * 9);
    if (go && !w.reduced) { g.position.y += Math.sin(this.t * 31) * 0.007; if (Math.random() < dt * 7) w.dust('dirt', this.x - 4.6, 4.2, 0.5); if ((this.hum = (this.hum || 0) - dt) < 0) { this.hum = 0.3; w.audio.boom(); } }
    for (const q of this.wheels) q.rotation.z -= dx / 0.42;
  }
}
const go0 = (l) => Math.abs(l.vx) > 0.3;
// a log that has been put down belongs to the lorry
const scene0 = (l, q) => { l.group.attach(q.o); q.o.position.set(0, q.y, q.z); };

// ---- the row at his heels -----------------------------------------------------
export class Topple {
  constructor(scene, level, def) {
    this.def = def; this.list = []; this.hit = false;
    for (let k = 0; k < def.n; k++) {
      const h = def.tall + (k % 3) * 0.35 + k * 0.08, g = tree(h, 0.2 + (k % 2) * 0.03, 0.95 + (k % 3) * 0.1);
      g.position.set(def.x + k * def.gap, 4, k % 2 ? -1.3 : -0.85); scene.add(g);
      this.list.push({ g, h, a: 0, v: 0, t: 0, go: false, down: false });
    }
  }

  debug() { return { is: 'topple', x: this.def.x, gone: this.list.filter((o) => o.go).length, down: this.list.filter((o) => o.down).length, hit: this.hit }; }

  update(dt, w) {
    this.list.forEach((d, k) => {
      if (d.down) return;
      const x = d.g.position.x, prev = this.list[k - 1];
      if (!d.go) {
        // the first waits for him; the rest keep up with him, and wait if he does
        const past = !w.riding && w.x > x + d.h * 0.55 && w.x < x + 14;
        if (prev ? !prev.go || !((prev.t > 0.55 && !w.riding && w.x > x + 1.2) || (past && prev.t > 0.2)) : !past) {
          if (!prev && !w.riding && w.x > x - 5 && w.x < x + 6) d.g.rotation.z = -0.03 - Math.sin((d.t += dt) * 9) * 0.02;
          return;
        }
        d.go = true; d.t = 0; d.v = 0.9; w.audio.stomp(); if (!prev) { w.audio.warn(); w.scare(); }
      }
      d.t += dt;
      d.v += Math.sin(Math.max(0.14, d.a)) * 15 * dt; d.a += d.v * dt;
      if (d.a >= FLAT - 0.03) {
        d.a = FLAT - 0.03;
        if (!d.land) {
          d.land = true;
          const tip = x + d.h, last = k === this.list.length - 1;
          w.audio.thunk(); w.shake(last ? 1.4 : 0.6); w.magic.nudge(tip, 4, 0.7);
          w.dust('dirt', tip - 1, 4.2, 0.9); w.paper(tip, 5, last ? 90 : 26, 0.9);
          // whoever stopped to look gets a hatful of leaves and jumps out of
          // them. No push: there may be a hole in front of him
          if (!this.hit && w.grounded && w.x > x + 0.8 && w.x < tip + 0.9 && w.y < 5) {
            this.hit = true; w.player.vy = 7; w.player.cutJump = false; w.scare(); w.audio.jump(); w.paper(w.x, w.y + 1.4, 60, 0.9);
          }
        }
        if (d.v > 1.4) d.v *= -0.2; else d.down = true;
      }
      d.g.rotation.z = -d.a; d.g.position.y = 4 + 0.2 * Math.max(0, d.a / FLAT);
    });
  }
}

// ---- the board ------------------------------------------------------------------
const BL = 6, TIP = 0.2;
export class Catapult {
  constructor(scene, level, def) {
    this.def = def; this.state = 'up'; this.a = 0; this.v = 0; this.t = 0; this.flying = 0; this.shots = 0;
    const b = this.board = new THREE.Group(), wood = M(PAL.MACHINE), red = M(PAL.HAZARD), pale = M(PAL.CLOUD, 'card');
    add(b, BL, 0.26, 1.3, wood, 0, -0.03);
    add(b, 1.6, 0.28, 1.34, red, -BL / 2 + 0.82, -0.02); add(b, 0.5, 0.29, 1.36, pale, -BL / 2 + 0.82, -0.02);  // stand here
    b.position.set(def.x + BL / 2, 4.62, -0.25); scene.add(b);
    const log = rod(scene, 0.5, 0.5, 1.4, M(PAL.EARTH[1]), def.x + BL / 2, 4.1, -0.25); log.rotation.x = FLAT;
    rod(scene, 0.4, 0.4, 0.06, M(mix(PAL.EARTH[3], PAL.CLOUD, 0.45)), def.x + BL / 2, 4.1, 0.46).rotation.x = FLAT;
    rod(scene, 0.2, 0.2, 0.08, M(PAL.EARTH[2]), def.x + BL / 2, 4.1, 0.47).rotation.x = FLAT;
    const g = this.group = tree(def.tall, 0.3, def.tall * 0.09 + 0.7, -1);
    this.base = def.x + BL + def.tall - 0.4; g.position.set(this.base, 4, -1.1); scene.add(g);
    const s = this.strings = new THREE.Group(); g.add(s); s.visible = false;
    for (const y of [def.tall / 2, def.tall]) add(s, 0.035, 14, 0.035, M(PAL.CLOUD), 0, y + 7, 0.3);
    this.tilt = TIP;
  }

  debug() { return { is: 'catapult', x: this.def.x, state: this.state, shots: this.shots }; }

  throw_(w) {
    const p = w.player, over = 2.2, vy = Math.sqrt(60 * (this.def.top - p.y + over));
    this.flying = vy / 30 + Math.sqrt(2 * over / 40.5) + 0.25;
    p.vy = vy; p.cutJump = false; p.jumpBufT = p.groundedT = 0; p.grounded = false;
    p.kid?.actor?.flung(); this.shots++; w.audio.jump();
    this.steer(p);
  }

  // straight up until he is past the edge of the deck, then over on to it
  steer(p) {
    const d = this.def, left = Math.max(0.12, this.flying - 0.25);
    const go = (d.to - p.x) / left, room = (d.x + BL - 0.9 - p.x) / 0.12;
    p.vx = Math.max(-8, Math.min(8, p.y < d.top ? Math.min(go, room) : go));
  }

  // how high the board is under him, so he is drawn walking on it and not in it
  lift(dt, w) {
    const d = this.def, k = w.player.kid?.group, off = w.x - d.x - BL / 2;
    const want = k && w.grounded && w.y < 4.5 && Math.abs(off) < BL / 2 ? Math.max(0, 0.72 + off * Math.tan(this.tilt)) : 0;
    this.up = (this.up || 0) + (want - (this.up || 0)) * Math.min(1, dt * 16);
    if (k && this.up > 0.01 && w.grounded && w.y < 4.5) k.position.y += this.up;
  }

  update(dt, w) {
    this.t += dt;
    // running or jumping, over any part of it. Not on his way back to the left
    const d = this.def, on = !w.riding && w.y < 7.5 && w.vx > -1 && w.x > d.x - 0.3 && w.x < d.x + 4.6;
    // in the air he is a thrown thing, and it always gets him there
    if (this.flying > 0) { this.flying = w.grounded || w.riding || w.x < d.x - 2 || w.x > d.to + 3 ? 0 : this.flying - dt; if (this.flying > 0) this.steer(w.player); }
    let want = 0;
    if (this.state === 'up') {
      if (!w.riding && w.y < d.top + 3 && w.x > d.x - 7 && w.x < d.x + 5) { this.state = 'hang'; w.audio.clank(); w.audio.stomp(); }
    } else if (this.state === 'hang') {
      // half over, on its last splinter, for as long as it takes him to get here
      want = Math.min(0.72, 0.16 + Math.max(0, w.x - d.x + 7) * 0.09);
      if (Math.random() < dt * 5) w.audio.boom();
      if (w.x < d.x - 9 || w.x > d.x + 9) this.state = 'up';
      if (on) { this.state = 'slam'; this.v = 3.4; w.audio.warn(); w.scare(); }
    }
    if (this.state === 'slam') {
      this.v += 26 * dt; this.a += this.v * dt;
      if (this.a >= FLAT - 0.12) {
        this.a = FLAT - 0.12; this.state = 'down'; this.t = 0;
        w.audio.thunk(); w.audio.splat(); w.shake(1.6); w.magic.nudge(d.x + BL, 8, 1.2);
        w.dust('dirt', d.x + BL - 0.4, 4.3, 1.2); w.paper(d.x + BL, 5, 80, 1.1);
        if (!w.riding && w.y < d.top - 1 && w.x > d.x - 1 && w.x < d.x + BL + 0.6) this.throw_(w);
      }
    } else if (this.state === 'down') {
      if (this.t > 2.4) { this.state = 'back'; this.t = 0; this.strings.visible = true; }
    } else if (this.state === 'back') {
      const k = Math.min(1, this.t / 1.1); this.a = (FLAT - 0.12) * (1 - k) ** 2;
      if (k === 1) { this.state = 'up'; this.v = 0; this.strings.visible = false; }
    } else {
      this.v += ((want - this.a) * 40 - this.v * 8) * dt; this.a += this.v * dt;
    }
    const down = this.state === 'down' || (this.state === 'back' && this.t < 0.5);
    this.tilt += ((down ? -TIP : TIP) - this.tilt) * Math.min(1, dt * (down ? 34 : 7));
    this.board.rotation.z = this.tilt; this.lift(dt, w);
    this.group.rotation.z = this.a + (this.state === 'hang' ? Math.sin(this.t * 30) * 0.008 : 0);
    this.group.position.z = -1.1 + 0.75 * Math.max(0, this.a / FLAT);
    this.group.position.y = 4 + 0.35 * Math.max(0, this.a / FLAT);
    this.strings.rotation.z = -this.a;
  }
}

// ---- the treetops ---------------------------------------------------------------
// Green, so it stays up. He goes through it, in a basket or on his own two feet:
// it shakes, it drops leaves, and the first time, a bird has had enough of this.
export class Crown {
  constructor(scene, level, def) {
    this.def = def; this.in = 0; this.shake = 0; this.t = def.x; this.drip = 0; this.fly = -1;
    const g = this.group = new THREE.Group(); g.position.set(def.x, def.y, -1.5); scene.add(g);
    const floor = level.groundTop(def.x, def.y), h = def.y - floor;
    this.trunk = new THREE.Group(); this.trunk.position.set(def.x, floor, -2); scene.add(this.trunk);
    const w = piece('trees', 'wood', 0.95, 0.5, 1, h); this.trunk.add(w);
    this.leaves = leafage(g, def.r);
    const b = this.bird = new THREE.Group(); b.visible = false; scene.add(b);
    const red = M(PAL.HAZARD, 'felt'), body = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), red); body.scale.set(1.25, 0.95, 0.9); b.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), red); head.position.set(0.3, 0.2, 0); b.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), M(PAL.MACHINE)); beak.position.set(0.53, 0.18, 0); beak.rotation.z = -FLAT; b.add(beak);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), M(PAL.INK)); eye.position.set(0.38, 0.27, 0.14); b.add(eye);
    this.wings = [1, -1].map((s) => { const w = new THREE.Group(); w.position.z = s * 0.16; b.add(w); const c2 = craftBox(0.34, 0.05, 0.5, M(mix(PAL.HAZARD, PAL.INK, 0.25), 'felt')); c2.position.z = s * 0.25; w.add(c2); return { w, s }; });
  }

  debug() { return { is: 'crown', x: this.def.x, met: this.fly >= 0 }; }

  update(dt, w) {
    const d = this.def; this.t += dt;
    const inside = Math.hypot(w.x - d.x, w.y + 0.8 - d.y) < d.r + 0.5;
    const speed = Math.hypot(w.x - (this.px ?? w.x), w.y - (this.py ?? w.y)) / Math.max(dt, 1e-4); this.px = w.x; this.py = w.y;
    if (inside && speed < 40) {
      this.shake = Math.max(this.shake, Math.min(1, speed / 3));
      if (speed > 0.6 && (this.drip -= dt) < 0) { this.drip = 0.28; w.dust('leaf', w.x + (Math.random() - 0.5) * d.r, w.y + 1 + Math.random(), 1); w.audio.land(); }
      if (this.fly < 0) { this.fly = 0; w.dust('leaf', d.x, d.y + 0.5, 1.6); w.audio.hoot ? w.audio.hoot() : w.audio.friend(); this.bird.visible = true; }
    }
    this.shake *= Math.exp(-2.6 * dt);
    if (!w.reduced) for (const { one, x, y, k } of this.leaves) {
      one.position.x = x + Math.sin(this.t * 1.1 + x) * 0.04 + Math.sin(this.t * 23 + y * 3) * 0.13 * this.shake * k;
      one.position.y = y + Math.sin(this.t * 19 + x * 4) * 0.1 * this.shake * k;
    }
    if (this.fly >= 0 && this.bird.visible) {
      const t = this.fly += dt, b = this.bird;
      b.position.set(d.x + t * 3.4, d.y + 0.6 + t * 1.5 + Math.sin(t * 5) * 0.28, 0.9); b.rotation.z = 0.28;
      b.scale.setScalar(Math.min(1.25, t * 6));
      for (const { w: wing, s } of this.wings) wing.rotation.x = Math.sin(t * 26) * 0.95 * s;
      if (t > 5) b.visible = false;
    }
  }
}

export const WORLD3 = { timber: Timber, topple: Topple, catapult: Catapult, crown: Crown, stand: Stand, lorry: Lorry };
