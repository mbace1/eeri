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
//
// Each one takes `update(dt, w)` where `w` is this frame: who is where, and the
// three ways of making a noise. None of them knows about main.js.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=70';
import { craftMat, craftBox } from './craft.js?v=70';

const M = (c, k = 'balsa') => craftMat(c, k);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const rnd = (a, b) => a + Math.random() * (b - a);

// ---- a stack of boxes ------------------------------------------------------
const S = 0.86;
export class Crates {
  constructor(scene, def) {
    this.x = def.x; this.hit = false; this.boxes = []; this.t = 0;
    const kraft = [PAL.EARTH[3], mix(PAL.EARTH[3], PAL.CLOUD, 0.3), mix(PAL.EARTH[2], PAL.CLOUD, 0.25)].map((c) => M(c, 'card'));
    const tape = [PAL.MACHINE, PAL.CLOUD, PAL.HAZARD].map((c) => M(c, 'card'));
    let n = 0;
    for (let row = 0; row < def.n; row++) {
      for (let k = 0; k < def.n - row; k++, n++) {
        const g = new THREE.Group();
        add(g, S, S, S, kraft[n % 3], 0, 0);
        add(g, 0.2, S + 0.02, S + 0.02, tape[(n * 2 + def.n) % 3], 0, 0);
        g.position.set(def.x + (k - (def.n - row - 1) / 2) * (S + 0.05) + rnd(-0.04, 0.04), 4 + S / 2 + row * S, rnd(-0.08, 0.08));
        g.rotation.y = rnd(-0.12, 0.12);
        scene.add(g);
        this.boxes.push({ g, vx: 0, vy: 0, vz: 0, sx: 0, sz: 0, down: false });
      }
    }
    this.hw = def.n * S / 2; this.top = 4 + def.n * S;
  }

  update(dt, w) {
    if (!this.hit) {
      const by = w.movers.find((m) => Math.abs(m.x - this.x) < this.hw + m.hw - 0.12 && m.y < this.top - 0.1 && Math.abs(m.vx) > 0.6);
      if (!by) return;
      this.hit = true;
      const push = Math.sign(by.vx) * (by.heavy ? 9 : 5.5), up = by.heavy ? 9 : 6;
      for (const b of this.boxes) {
        const h = (b.g.position.y - 4) / 2;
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
      p.x += b.vx * dt; p.y += b.vy * dt; p.z = Math.max(-0.5, Math.min(3, p.z + b.vz * dt));
      b.g.rotation.x += b.sx * dt; b.g.rotation.z += b.sz * dt;
      const floor = (p.z > 1 ? 0 : Math.max(0, w.level.groundTop(p.x, 9))) + S / 2;
      if (p.y < floor && b.vy < 0 && p.y > floor - 1) { p.y = floor; b.vy *= -0.42; b.vx *= 0.6; b.vz *= 0.5; b.sx *= 0.4; b.sz *= 0.4; }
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
export class Drum {
  constructor(scene, def, lid) {
    this.def = def; this.lid = lid; this.state = 'wait'; this.t = 0; this.vx = 0; this.vy = 0;
    const g = this.group = new THREE.Group(), side = M(PAL.MACHINE), dk = M(PAL.MACHINE_DK), cord = M(PAL.HAZARD, 'card');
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
