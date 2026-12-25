// EERI: World 3, falling trees. See js/events.js for how one of these is written.
//
//   Timber    the half-cut giant on the lip of a hole. It groans, it goes, and
//             it is the bridge. The biggest one sticks half way, and waits.
//   Topple    a row of thin ones. They come down one by one at his heels.
//   Catapult  a tree that lands on one end of a board. He is on the other end.
//
// The trees that fall are the YELLOW ones. Everything green stays where it is.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=73';
import { craftMat, craftBox } from './craft.js?v=73';

const M = (c, k = 'balsa') => craftMat(c, k);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const rod = (g, r0, r1, h, m, x, y, z = 0) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 14), m); c.position.set(x, y, z); g.add(c); return c; };
const FLAT = Math.PI / 2;

// one layer of leaves: a scalloped piece of card, cut out by hand
function leaf(r, n, m) {
  const s = new THREE.Shape(), at = (k, q) => [Math.cos(k / n * Math.PI * 2) * q, Math.sin(k / n * Math.PI * 2) * q];
  s.moveTo(...at(0, r));
  for (let k = 0; k < n; k++) s.quadraticCurveTo(...at(k + 0.5, r * 1.42), ...at(k + 1, r * (0.94 + (k % 3) * 0.05)));
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false, curveSegments: 5 }), m);
}

// a whole tree, base at 0 and standing up: trunk, bark, the cut, the crown.
// `cut` is the side the wedge is taken out of, which is the way it will go.
function tree(h, r, crown, cut = 1) {
  const g = new THREE.Group(), bark = M(PAL.EARTH[1]), dark = M(PAL.EARTH[0]), pale = M(mix(PAL.EARTH[3], PAL.CLOUD, 0.45)), red = M(PAL.HAZARD, 'card');
  rod(g, r, r * 0.86, h, bark, 0, h / 2);
  for (let y = 1.1, k = 0; y < h - 0.3; y += 0.85, k++) rod(g, r * 1.05, r * 1.04, 0.09, dark, 0, y + (k % 3) * 0.08);
  // where the saw has been, and the ribbon that says this one is coming down
  rod(g, r * 1.03, r * 1.03, 0.34, pale, 0, 0.42);
  add(g, r * 1.1, 0.16, r * 2.2, M(PAL.INK), cut * r * 0.62, 0.42);
  rod(g, r * 1.12, r * 1.1, 0.24, red, 0, 1.62);
  // three stubs, so it is still a tree when it is lying down
  for (const [y, s] of [[0.45, 1], [0.58, -1], [0.7, 1]]) add(g, r * 1.5, 0.16, 0.16, dark, s * r * 1.3, h * y, 0.1, s * 0.5);
  const top = g.userData.top = new THREE.Group(); top.position.y = h + crown * 0.25; g.add(top);
  const gold = [PAL.MACHINE_DK, PAL.MACHINE, mix(PAL.MACHINE, PAL.CLOUD, 0.28), mix(PAL.MACHINE, PAL.CLOUD, 0.55)].map((c) => M(c, 'felt')), edge = M(mix(PAL.MACHINE_DK, PAL.EARTH[0], 0.55), 'card');
  for (const [x, y, q, m, z] of [[0, 0, 1, 0, -0.42], [-0.62, -0.28, 0.66, 1, -0.3], [0.6, -0.2, 0.7, 1, -0.28], [0.05, 0.42, 0.68, 2, -0.18], [-0.3, 0.05, 0.42, 3, -0.06], [0.42, 0.24, 0.32, 3, -0.05]]) {
    const l = leaf(crown * q * 0.74, 9 - m, gold[m]); l.position.set(x * crown, y * crown, z); l.rotation.z = x * 2; top.add(l);
    // …and the darker card it is glued to, so each layer has an edge
    const b = leaf(crown * q * 0.74 + 0.07, 9 - m, edge); b.position.set(x * crown + 0.03, y * crown - 0.05, z - 0.05); b.rotation.z = x * 2; top.add(b);
  }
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

  // stuck half way, straining. His step at the lip is what frees it
  stuck(dt, far, w) {
    if ((this.creak -= dt) < 0) { this.creak = 0.7; this.v += 0.3; w.audio.boom(); w.dust('dirt', this.x0, 4.3, 0.3); }
    this.v += ((HANG - this.a) * 60 - this.v * 5) * dt; this.a += this.v * dt;
    if (far < 3.4 && far > -20 && !w.riding) { this.state = 'going'; this.freed = true; this.v = 2.6; w.audio.warn(); w.audio.stomp(); w.shake(0.8); w.scare(); }
  }

  update(dt, w) {
    if (this.state === 'down') return;
    this.t += dt;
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

export const WORLD3 = { timber: Timber, topple: Topple, catapult: Catapult };
