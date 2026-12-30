// EERI: THINGS THAT HAPPEN.
//
// Owner, after playing World 1 with the kid: "We played the world 1 and it was
// quite boring. Jump run, use machine, up down, up down. Finish level."
// Everything in the set stood still until he did something to it. These don't.
//
//   Crates  a stack of cardboard boxes. Run into it and it goes everywhere;
//           drive into it and it goes further. Never in the way of anybody.
//   Lid     planks over a hole. They creak, and then they are not there.
//   Drum    …and what comes down the hole after him. It is only cardboard: if
//           it catches him it shoves him along and bursts.
//   Tower   a scaffold leaning on the bank. Dig the bank and it comes down,
//           across the gap nobody can jump. The way out is what you knocked over.
//   Loose   a deck of boards that drop one by one behind whoever runs along it.
//           Stop and you go with them, down to where you came from; and they
//           come back up on their strings, because this is a puppet theatre.
//   Dominoes  a row of big boards. The first one is all it takes.
//   Runaway the cable drum again, parked in plain sight on the end of a deck.
//           Walk past it and it comes after you, as far as the next hole.
//
// Each one takes `update(dt, w)` where `w` is this frame: who is where, and the
// three ways of making a noise. None of them knows about main.js.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=126';
import { craftMat, craftBox, cutMat } from './craft.js?v=126';
import { pieceGeo } from './farm-cast.js?v=126';

const M = (c, k = 'balsa') => craftMat(c, k);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const rnd = (a, b) => a + Math.random() * (b - a);

// a crate of slats with the printed side all round it, and an apple
const crateGeo = {};
const appleCrate = (name, s) => {
  if (!crateGeo[name]) {
    const g = new THREE.BoxGeometry(s * 1.04, s, s), from = pieceGeo('farm_cast3', name, 1).attributes.uv, u = g.attributes.uv;
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) u.setXY(f * 4 + i, from.getX(i), from.getY(i));
    crateGeo[name] = g;
  }
  const o = new THREE.Mesh(crateGeo[name], crateGeo.mat ||= cutMat('farm_cast3', { side: THREE.FrontSide })); o.castShadow = true; return o;
};
const apple = (c) => {
  const g = new THREE.Group(), o = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), M(c, 'felt')); o.scale.y = 0.9; o.castShadow = true; g.add(o);
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), M('#4f9a48', 'felt')); l.scale.set(1.2, 0.35, 0.6); l.position.set(0.07, 0.19, 0); l.rotation.z = 0.5; g.add(l); return g;
};

// ---- a stack of boxes ------------------------------------------------------
const S = 0.86;
export class Crates {
  constructor(scene, def, world) {
    this.x = def.x; this.hit = false; this.boxes = []; this.t = 0; const farm = world === 'farm';
    const kraft = [PAL.EARTH[3], mix(PAL.EARTH[3], PAL.CLOUD, 0.3), mix(PAL.EARTH[2], PAL.CLOUD, 0.25)].map((c) => M(c, 'card'));
    const tape = [PAL.MACHINE, PAL.CLOUD, PAL.HAZARD].map((c) => M(c, 'card'));
    let n = 0;
    for (let row = 0; row < def.n; row++) {
      for (let k = 0; k < def.n - row; k++, n++) {
        const g = new THREE.Group();
        if (farm) g.add(appleCrate(n % 5 === 3 ? 'crateEyes' : 'crate1', S)); else {
          add(g, S, S, S, kraft[n % 3], 0, 0);
          add(g, 0.2, S + 0.02, S + 0.02, tape[(n * 2 + def.n) % 3], 0, 0);
        }
        g.position.set(def.x + (k - (def.n - row - 1) / 2) * (S + 0.05) + rnd(-0.04, 0.04), 4 + S / 2 + row * S, rnd(-0.08, 0.08));
        g.rotation.y = rnd(-0.12, 0.12);
        scene.add(g);
        this.boxes.push({ g, vx: 0, vy: 0, vz: 0, sx: 0, sz: 0, down: false });
      }
    }
    // on the farm there are apples in them, and out they come
    if (farm) for (let k = 0; k < 9; k++) { const g = apple(k % 3 === 1 ? '#8cc63f' : '#e0342b'), top = k < 2; g.position.set(top ? def.x + (k - 0.5) * 0.32 : def.x + rnd(-1, 1), top ? 4 + def.n * S + 0.1 : 4.6 + rnd(0, 1.6), top ? 0.1 : 0); g.visible = top; scene.add(g); this.boxes.push({ g, vx: 0, vy: 0, vz: 0, sx: 0, sz: 0, down: false, r: 0.17 }); }
    this.hw = def.n * S / 2; this.top = 4 + def.n * S;
  }

  update(dt, w) {
    if (!this.hit) {
      const by = w.movers.find((m) => Math.abs(m.x - this.x) < this.hw + m.hw - 0.12 && m.y < this.top - 0.1 && Math.abs(m.vx) > 0.6);
      if (!by) return;
      this.hit = true;
      const push = Math.sign(by.vx) * (by.heavy ? 9 : 5.5), up = by.heavy ? 9 : 6;
      for (const b of this.boxes) {
        const h = (b.g.position.y - 4) / 2; b.g.visible = true;
        b.vx = push * rnd(0.35, 1.15); b.vy = up * rnd(0.45, 0.95) + h * 1.6; b.vz = rnd(-1.6, 3);
        b.sx = rnd(-9, 9); b.sz = -Math.sign(by.vx) * rnd(4, 13);
      }
      w.audio.splat(); w.audio.clank(); w.shake(by.heavy ? 0.9 : 0.5); w.magic.nudge(this.x, 5, 0.9);
      w.paper(this.x, 5.2, by.heavy ? 50 : 26, 0.8);
      return;
    }
    if (this.t > 2.4) return;
    this.t += dt;
    for (const b of this.boxes) {
      const p = b.g.position;
      b.vy -= 24 * dt;
      p.x += b.vx * dt; p.y += b.vy * dt; p.z = Math.max(-0.5, Math.min(0.5, p.z + b.vz * dt));   // on the table: past its edge they fell down the front of the soil
      b.g.rotation.x += b.sx * dt; b.g.rotation.z += b.sz * dt;
      // a heap of earth in the way is a wall: it bounces off. And the floor is looked for from
      // the box, not from over his head: under a deck it found the deck, and fell for ever
      if (p.y > 4 && w.level.solidCell(Math.floor(p.x), Math.floor(p.y))) { p.x -= b.vx * dt * 1.5; b.vx *= -0.45; }
      const floor = Math.max(0, w.level.groundTop(p.x, p.y + 0.35)) + (b.r || S / 2);
      if (p.y < floor && b.vy < 0 && p.y > floor - 1) { p.y = floor; b.vy *= -0.42; b.vx *= 0.6; b.vz *= 0.5; b.sx *= 0.4; b.sz *= 0.4; b.down = true; }
      // a box that has landed lies down on the nearest side, not on a corner
      if (b.down) for (const k of ['x', 'z']) { const q = Math.PI / 2; b.g.rotation[k] += (Math.round(b.g.rotation[k] / q) * q - b.g.rotation[k]) * Math.min(1, dt * 11); }
      b.g.scale.setScalar(Math.max(0.001, Math.min(1, (2.3 - this.t) * 2.2)));
      b.g.visible = this.t < 2.3;
    }
  }
}

// ---- the floor that is not a floor -----------------------------------------
const CREAK = 0.34;
export class Lid {
  constructor(scene, level, def) {
    this.level = level; this.c0 = def.c0; this.c1 = def.c1; this.t = 0; this.state = 'up'; this.boards = [];
    const wood = [PAL.EARTH[2], PAL.EARTH[3], mix(PAL.EARTH[2], PAL.CLOUD, 0.2)].map((c) => M(c)), nail = M(PAL.DARK);
    for (let c = def.c0; c <= def.c1; c++) {
      const g = new THREE.Group(), n = c - def.c0;
      add(g, 0.94, 0.26, 1.66, wood[n % 3], 0, -0.13);
      for (const z of [-0.5, 0.6]) add(g, 0.1, 0.05, 0.1, nail, n % 2 ? 0.2 : -0.2, 0.01, z);
      g.position.set(c + 0.5, 4, 0); g.rotation.z = (n % 2 ? 1 : -1) * 0.025;
      scene.add(g); this.boards.push({ g, r: g.rotation.z, vy: 0, sz: 0, wait: 0 });
    }
    // the hole it is lying over says what it is, once it is too late
    for (const [x, s] of [[def.c0 - 0.02, 1], [def.c1 + 1.02, -1]]) {
      const b = add(scene, 0.3, 0.5, 1.7, M(PAL.MACHINE), x - s * 0.16, 4.1); b.name = 'lid:edge';
    }
  }

  update(dt, w) {
    const on = !w.riding && w.grounded && Math.abs(w.y - 4) < 0.15 && w.x > this.c0 + 0.15 && w.x < this.c1 + 0.85;
    if (this.state === 'up') { if (on) { this.state = 'creak'; w.audio.clank(); w.scare(); } return; }
    if (this.state === 'gone') return;
    this.t += dt;
    if (this.state === 'creak') {
      for (const b of this.boards) { const d = Math.abs(b.g.position.x - w.x); b.g.position.y = 4 - 0.12 * Math.max(0, 1 - d / 2.5) + Math.sin(this.t * 60 + d) * 0.03; b.g.rotation.z = b.r + Math.sin(this.t * 50 + d * 3) * 0.05; }
      if (this.t < CREAK) return;
      this.state = 'fall'; this.t = 0; this.at = w.x;
      this.level.clearRow(this.c0, this.c1, 3);
      for (const b of this.boards) { b.wait = Math.abs(b.g.position.x - w.x) * 0.05; b.sz = rnd(-6, 6); }
      w.audio.splat(); w.audio.thunk(); w.shake(1.3); w.magic.nudge(w.x, 7, 1.1);
      for (let x = this.c0 + 0.5; x <= this.c1 + 1; x += 1.6) w.dust('dirt', x, 3.6, 1);
      return;
    }
    let left = 0;
    for (const b of this.boards) {
      if ((b.wait -= dt) > 0) { left++; continue; }
      const p = b.g.position; b.vy -= 24 * dt; p.y += b.vy * dt; b.g.rotation.z += b.sz * dt;
      if (p.y < 1.15) { p.y = 1.15; b.vy *= -0.3; b.sz *= 0.3; }
      const k = Math.min(1, (1.9 - this.t) * 2.5); b.g.scale.setScalar(Math.max(0.001, k)); b.g.visible = k > 0; if (k > 0) left++;
    }
    if (!left) this.state = 'gone';
  }
}

// ---- and what comes after him -----------------------------------------------
const R = 0.86, ROLL = 5.1;
// …or something else that has got away (`runaway(x, cy, pit, how)`)
const ROLLS = {
  tyre(g) {
    const rub = M('#34343c', 'felt'), red = M('#e2503f'), cream = M('#fff1d2'), o = new THREE.Mesh(new THREE.TorusGeometry(R - 0.27, 0.27, 16, 40), rub); o.scale.z = 1.9; g.add(o);
    for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; add(g, 0.1, 0.14, 0.92, rub, Math.cos(a) * (R - 0.03), Math.sin(a) * (R - 0.03), 0, a); }
    const hub = (r, d, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 28), m); c.rotation.x = Math.PI / 2; g.add(c); }; hub(0.4, 0.7, red); hub(0.17, 0.78, cream); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 36), cream); w.position.z = s * 0.49; g.add(w); for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4, b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), cream); b.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, s * 0.36); g.add(b); } }
  },
};
export class Drum {
  constructor(scene, def, lid) {
    this.def = def; this.lid = lid; this.state = 'wait'; this.t = 0; this.vx = 0; this.vy = 0;
    const g = this.group = new THREE.Group(), side = M(PAL.MACHINE), dk = M(PAL.MACHINE_DK), cord = M(PAL.HAZARD, 'card');
    if (def.how) { ROLLS[def.how](g); g.visible = false; scene.add(g); return; }
    const disc = (r, d, m, z) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 28), m); c.rotation.x = Math.PI / 2; c.position.z = z; g.add(c); return c; };
    disc(R, 0.16, side, 0.6); disc(R, 0.16, side, -0.6); disc(R * 0.72, 1.1, cord, 0);
    disc(R * 0.34, 0.2, dk, 0.62); disc(R * 0.14, 0.24, M(PAL.DARK), 0.63);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; add(g, 0.16, 0.42, 0.06, dk, Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, 0.69, a - Math.PI / 2); }
    g.visible = false; scene.add(g);
  }

  burst(w) {
    this.state = 'gone'; this.group.visible = false;
    w.audio.splat(); w.audio.stomp(); w.shake(0.8); w.paper(this.group.position.x, this.group.position.y, 90, 1);
  }

  update(dt, w) {
    if (this.state === 'gone') return;
    const p = this.group.position;
    if (this.state === 'wait') {
      if (this.lid.state !== 'fall' && this.lid.state !== 'gone') return;
      if ((this.t += dt) < 0.3) return;
      this.state = 'drop'; this.group.visible = true; p.set(this.def.c0 + 1.1, 11, 0); this.vy = -4; w.audio.warn();
    }
    const tarp = this.def.tarp, over = p.x > tarp.c0 + 0.2, floor = p.x < this.def.end ? 1 : 4;
    this.vy -= 26 * dt; p.y += this.vy * dt;
    if (p.y < floor + R && this.vy <= 0) {
      p.y = floor + R;
      if (this.state === 'flung' && floor === 4) return this.burst(w);        // up and out, and bang
      if (this.vy < -6) { w.audio.thunk(); w.shake(1); w.dust('dirt', p.x, floor, 1.2); this.vy *= -0.22; } else this.vy = 0;
      if (this.state === 'drop') this.state = 'roll';
      if (over && this.state === 'roll') { this.state = 'flung'; this.vy = 17; w.audio.jump(); }
    }
    // it keeps up, and it never quite catches anybody who is running
    const want = this.state === 'roll' ? (w.x - p.x > 2.5 ? 9.5 : ROLL) : this.state === 'flung' ? 5.4 : 0;
    this.vx += (want - this.vx) * Math.min(1, dt * 3);
    p.x += this.vx * dt; this.group.rotation.z -= this.vx * dt / R;
    if (this.state === 'roll' && Math.random() < dt * 9) w.dust('dirt', p.x - 0.5, floor, 0.35);
    // it is right behind him: he knows
    if (!w.riding && Math.abs(p.x - w.x) < R + w.hw - 0.12 && w.y < p.y + R - 0.15 && w.y + 1.5 > p.y - R) {
      if (w.struck(p.x - Math.sign(this.vx || 1) * 2)) this.burst(w);
    }
  }
}

// ---- the tower ----------------------------------------------------------------
// Built standing at 0 and falling about its own right foot, which is the lip.
export class Tower {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.a = 0; this.v = 0; this.state = 'up'; this.seen = 0; this.t = 0;
    const L = this.len = def.c1 - def.c0 + 2.5, g = this.group = new THREE.Group(), w = 1;
    const post = M(PAL.MACHINE), brace = M(PAL.STEEL[1]), plank = M(PAL.EARTH[3]), red = M(PAL.HAZARD), pale = M(PAL.CLOUD, 'card');
    for (const x of [-w + 0.08, -0.08]) for (const z of [-0.62, 0.62]) add(g, 0.17, L, 0.17, post, x, L / 2, z);
    const lift = L / 4;
    for (let k = 0; k < 4; k++) {
      const y = k * lift;
      add(g, w + 0.16, 0.14, 1.5, plank, -w / 2, y + 0.1);
      const d = Math.hypot(w, lift - 0.2);
      add(g, 0.1, d, 0.08, brace, -w / 2, y + lift / 2, 0.68, (k % 2 ? 1 : -1) * Math.atan2(w, lift - 0.2));
    }
    // the side that ends up on top is boarded, because that is the way out
    for (let y = 0.3; y < L; y += 0.62) add(g, 0.1, 0.54, 1.46, y % 1.24 < 0.62 ? plank : pale, -w - 0.02, y);
    add(g, w + 0.3, 0.2, 1.7, red, -w / 2, L);
    const flag = this.flag = new THREE.Group(); flag.position.set(-w / 2, L + 0.1, 0); g.add(flag);
    add(flag, 0.08, 1, 0.08, post, 0, 0.5); add(flag, 0.7, 0.44, 0.05, red, 0.36, 0.76);
    g.position.set(def.c0, 4, 0); scene.add(g);
  }

  update(dt, w) {
    if (this.state === 'down') return;
    this.t += dt;
    const p = w.bank ? 1 - w.bank.remaining / w.bank.states : 0;
    if (this.state === 'up') {
      if (p > this.seen) { this.seen = p; this.v += 0.75; w.audio.clank(); }        // every bite, it lurches
      const rest = p * 0.16 + (p ? Math.sin(this.t * 3) * 0.012 : 0);
      this.v += ((rest - this.a) * 60 - this.v * 5) * dt; this.a += this.v * dt;
      if (p >= 1) { this.state = 'going'; this.v = 0.25; w.audio.warn(); w.scare(); }
    } else {
      this.v += Math.sin(Math.max(0.12, this.a)) * 5.4 * dt; this.a += this.v * dt;
      if (this.a >= Math.PI / 2) {
        this.a = Math.PI / 2;
        if (this.v > 1) {
          if (!this.landed) {
            this.landed = true;
            this.level.fillRow(this.def.c0, this.def.c1 + 1, 4);
            w.audio.thunk(); w.audio.splat(); w.shake(2); w.magic.nudge(this.def.c1, 12, 1.4);
            for (let x = this.def.c0; x < this.def.c0 + this.len; x += 1.2) w.dust(x > this.def.c0 + 1 && x < this.def.c1 + 1 ? 'dirt' : 'heavy', x, 4.4, 1.3);
            w.paper(this.def.c1, 6, 130, 1.3);
          }
          this.v *= -0.2;
        } else { this.state = 'down'; }
      }
    }
    this.group.rotation.z = -this.a;
  }
}

// ---- the deck that will not stay up ------------------------------------------
const HOLD = 0.42, AWAY = 3;
export class Loose {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.dropped = 0;
    const wood = [PAL.EARTH[2], PAL.EARTH[3], mix(PAL.EARTH[3], PAL.CLOUD, 0.25)].map((c) => M(c)), cord = M(PAL.CLOUD), tag = M(PAL.MACHINE);
    this.boards = [];
    for (let c = def.c0; c <= def.c1; c++) {
      const n = c - def.c0, g = new THREE.Group();
      add(g, 0.93, 0.3, 1.6, wood[n % 3], 0, -0.15);
      add(g, 0.93, 0.31, 0.1, tag, 0, -0.15, 0.78);                       // the yellow edge: these are not the steel ones
      const strings = new THREE.Group(); g.add(strings);                   // only while it is being hauled back
      for (const x of [-0.38, 0.38]) add(strings, 0.035, 14, 0.035, cord, x, 7, 0);
      strings.visible = false;
      const r = (n % 2 ? 1 : -1) * 0.03;
      g.position.set(c + 0.5, def.cy + 1, 0); g.rotation.z = r; scene.add(g);
      this.boards.push({ g, strings, c, r, state: 'up', t: 0, vy: 0, sz: 0 });
    }
  }

  update(dt, w) {
    const top = this.def.cy + 1, on = !w.riding && w.grounded && Math.abs(w.y - top) < 0.15;
    for (const b of this.boards) {
      const p = b.g.position;
      if (b.state === 'up') {
        if (on && Math.abs(w.x - p.x) < 0.62) { b.state = 'shake'; b.t = 0; w.audio.boom(); }
        continue;
      }
      b.t += dt;
      if (b.state === 'shake') {
        p.y = top - 0.05 - Math.abs(Math.sin(b.t * 42)) * 0.05; b.g.rotation.z = b.r + Math.sin(b.t * 55) * 0.06;
        if (b.t < HOLD) continue;
        b.state = 'fall'; b.t = 0; b.vy = 1.2; b.sz = rnd(-5, 5); this.dropped++;
        this.level.clearRow(b.c, b.c, this.def.cy); w.audio.stomp(); w.dust('dirt', p.x, top - 0.3, 0.4);
      } else if (b.state === 'fall') {
        b.vy -= 24 * dt; p.y += b.vy * dt; p.z = Math.min(1.1, p.z + dt * 1.6); b.g.rotation.z += b.sz * dt;
        const floor = Math.max(0, this.level.groundTop(p.x, 9)) + 0.2;
        if (p.y < floor && b.vy < 0) { if (b.vy < -6) w.dust('dirt', p.x, floor, 0.5); p.y = floor; b.vy *= -0.35; b.sz *= 0.3; }
        const k = Math.max(0.001, Math.min(1, (1.5 - b.t) * 3)); b.g.scale.setScalar(k); b.g.visible = b.t < 1.5;
        // never through somebody who is standing in the way of it
        if (b.t > AWAY && !(Math.abs(w.x - p.x) < 1.1 && w.y < top + 0.1 && w.y + 1.6 > top - 1)) { b.state = 'back'; b.t = 0; b.g.visible = b.strings.visible = true; b.g.scale.setScalar(1); b.g.rotation.z = b.r; p.z = 0; }
      } else if (b.state === 'back') {
        const k = Math.min(1, b.t / 0.7); p.y = top + 9 * (1 - k) ** 3 + Math.sin(k * 9) * 0.1 * (1 - k);
        if (k < 1) continue;
        if (Math.abs(w.x - p.x) < 0.9 && w.y < top - 0.02 && w.y + 1.6 > top - 1) continue;
        b.state = 'up'; b.strings.visible = false; p.y = top; this.level.fillRow(b.c, b.c, this.def.cy, 'L');
      }
    }
  }
}

// ---- one push ------------------------------------------------------------------
const DH = 2.5, DT = 0.26;
export class Dominoes {
  constructor(scene, def) {
    this.def = def; this.gone = false; this.done = false; this.list = [];
    const face = [PAL.HAZARD, PAL.MACHINE, PAL.CLOUD, PAL.STEEL[1]].map((c) => M(c, 'card')), pip = M(PAL.INK), light = M(PAL.CLOUD);
    for (let k = 0; k < def.n; k++) {
      const g = new THREE.Group(), m = face[k % 4];
      add(g, DT, DH, 1.15, m, -DT / 2, DH / 2);
      add(g, DT + 0.03, 0.08, 1.17, pip, -DT / 2, DH / 2);
      // the spots go on the side that ends up on top, and on the edge he sees
      for (let q = 0; q <= k % 3; q++) for (const y of [0.3, 0.8]) add(g, 0.05, 0.2, 0.2, k % 4 === 2 ? pip : light, -DT - 0.01, DH * y, (q - (k % 3) / 2) * 0.36);
      add(g, 0.12, 0.12, 0.03, k % 4 === 2 ? pip : light, -DT / 2, DH * 0.8, 0.58); add(g, 0.12, 0.12, 0.03, k % 4 === 2 ? pip : light, -DT / 2, DH * 0.3, 0.58);
      g.position.set(def.x + k * def.gap + DT / 2, 4, -0.78); scene.add(g);
      this.list.push({ g, a: 0, v: 0, go: false, hit: false });
    }
    // where each one stops: leaning on the back of the next, the last one flat
    this.rest = Math.PI / 2 - Math.asin(Math.min(1, DT / def.gap)) - 0.02;
    this.touch = Math.asin(Math.min(1, (def.gap - DT) / DH));
  }

  update(dt, w) {
    if (this.done) return;
    if (!this.gone) {
      const by = w.movers.find((m) => Math.abs(m.x - this.def.x) < m.hw + 0.35 && m.y < 5 && m.vx > 0.6);
      if (!by) return;
      this.gone = true; this.list[0].go = true; this.list[0].v = 2.8; w.audio.clank();
    }
    let still = true;
    this.list.forEach((d, k) => {
      if (!d.go) { still = false; return; }
      const next = this.list[k + 1], end = next ? this.rest : Math.PI / 2;
      if (d.a >= end) return;
      still = false;
      d.v += Math.sin(Math.max(0.12, d.a)) * 34 * dt; d.a = Math.min(end, d.a + d.v * dt);
      d.g.rotation.z = -d.a;
      if (next && !next.go && d.a >= this.touch) { next.go = true; next.v = 3; w.audio.stomp(); w.shake(0.25); }
      if (d.a >= end) {
        w.dust('dirt', d.g.position.x + DH * 0.7, 4.2, 0.6); w.magic.nudge(d.g.position.x + 2, 3, 0.5);
        if (!next) { w.audio.splat(); w.audio.thunk(); w.shake(1.4); w.paper(d.g.position.x + 2, 5.5, 120, 1.2); }
      }
    });
    if (still) this.done = true;
  }
}

// ---- the one that gets away -------------------------------------------------------
export class Runaway extends Drum {
  constructor(scene, def) {
    super(scene, def, null);
    const p = this.group.position; p.set(def.x, def.cy + 1 + R, -0.95); this.group.visible = true;
    // the chock that was holding it, and is not any more
    this.chock = add(scene, 0.5, 0.34, 0.7, M(PAL.HAZARD), def.x + R + 0.1, def.cy + 1.17, -0.95);
  }

  update(dt, w) {
    if (this.state === 'gone') return;
    const p = this.group.position, d = this.def;
    if (this.state === 'wait') {
      if (w.riding || w.x < d.x + 2.3 || w.x > d.pit || w.y > 5.6) return;
      this.state = 'drop'; this.t = 0; this.vx = 3.4; this.vy = 2.5; this.chock.visible = false;
      w.audio.warn(); w.audio.clank(); w.scare();
    }
    this.vy -= 26 * dt; p.y += this.vy * dt; p.z += (0 - p.z) * Math.min(1, dt * 5);
    const hole = p.x > d.pit - 0.1, floor = hole ? 0.6 : 4;
    if (p.y < floor + R && this.vy <= 0) {
      if (hole) return this.burst(w);
      p.y = floor + R;
      // a tyre does not roll, it hops: over his head, if he lets it
      if (d.how) { this.vy = 10; this.sq = 1; if (Math.abs(p.x - w.x) < 14) w.audio.boing(); w.dust('dirt', p.x, floor, 0.6); }
      else if (this.vy < -6) { w.audio.thunk(); w.shake(1); w.dust('dirt', p.x, floor, 1.2); this.vy *= -0.3; } else this.vy = 0;
      this.state = 'roll';
    }
    const want = w.x - p.x > 3.4 ? 8.6 : ROLL;
    this.vx += ((this.state === 'roll' ? want : 3.4) - this.vx) * Math.min(1, dt * 3);
    p.x += this.vx * dt; this.group.rotation.z -= this.vx * dt / R;
    if (this.sq > 0 && !w.reduced) { this.sq = Math.max(0, this.sq - dt * 5); this.group.scale.setScalar(1 + this.sq * 0.12); }
    if (!d.how && this.state === 'roll' && !hole && Math.random() < dt * 9) w.dust('dirt', p.x - 0.5, floor, 0.35);
    if (!w.riding && Math.abs(p.x - w.x) < R + w.hw - 0.12 && w.y < p.y + R - 0.3 && w.y + 1.5 > p.y - R) {
      if (w.struck(p.x - Math.sign(this.vx || 1) * 2)) this.burst(w);
    }
  }
}
