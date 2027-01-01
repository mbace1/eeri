// EERI: THE CHERRY PICKER, World 3's own ride (DESIGN §7: a machine that lifts
// you is a new verb, not a digger with another coat on).
//
// He stands IN the basket, so what moves is him. ◀ ▶ drive the truck, ▲ ▼ take
// the basket up and down, and it goes STRAIGHT up and down, which no real boom
// does and every child expects. The arm works out how to get there by itself.
//
// It never turns round. It backs up. A basket on the end of an arm that swung
// through the picture every time he changed his mind would be a hazard.
import * as THREE from 'three';
import { Excavator } from './excavator.js?v=140';
import { PICK } from './parts.js?v=140';
import { KIT } from './picker-kinds.js?v=140';

const HW = 1.75, BW = 0.62, KID = 1.75;

// What the two of them share: a small truck that faces right, always, and backs up.
export class Truck extends Excavator {
  constructor(level, x, y, asset) {
    super(level, x, y, asset, false);
    this.face = 1; this.turn = -0.2; this.manned = false; this.shadow.scale.set(2, 1, 0.75);
  }
  get swinging() { return false; }
  body() { return { x: this.x, y: this.y, hw: this.hw, h: 2 }; }
  work(dt) { this.update(dt, null); }

  // drive, as far as the first thing in the way of any of these boxes
  roll(dt, drive, boxes = [this.body()]) {
    const L = this.level;
    this.vx += (drive * (this.pace || PICK.top) - this.vx) * Math.min(1, 5 * dt);
    if (Math.abs(this.vx) < 0.02 && !drive) this.vx = 0;
    const want = this.vx * dt; let dx = want; this.blocked = 0;
    for (const b of boxes) {
      const m = L.moveX(b, want);
      if (Math.abs(m.x - b.x) < Math.abs(dx)) dx = m.x - b.x;
      if (m.hit) { this.blocked = Math.sign(want); this.vx = 0; }
    }
    const nose = this.x + dx + Math.sign(want) * this.hw;
    if (want && (L.groundTop(nose, this.y + 0.5) < this.y - 1.5 || L.foothill(this.x, this.x + dx, this.hw + 0.25, this.y))) { dx = 0; this.vx = 0; }
    this.x += dx;
    this.vy -= 30 * dt;
    const my = L.moveY(this.body(), this.vy * dt); this.y = my.y; if (my.hit) this.vy = 0;
  }

  // the body: wheels, springs, breath, smoke. `r` is a wheel, `back` the exhaust
  animate(dt, busy, r = 0.36, back = 1.9) {
    const n = this.n;
    this.group.rotation.y = this.turn;
    for (const w of n.wheels.children) w.rotation.z -= (this.vx * dt) / r;
    this.squashV += -this.squash * 30 * dt - this.squashV * 8 * dt;
    this.squash += this.squashV * dt;
    const nap = this.asleep ? Math.sin(this.t * 1.7) * 0.012 + this.stir * Math.sin(this.t * 5) * 0.012 : 0;
    this.group.scale.y = 1 + Math.max(-0.1, Math.min(0.06, this.squash)) + nap;
    if (n.beacon) n.beacon.rotation.y += dt * (this.manned ? 6 : 0);
    this.group.position.set(this.x, this.y, this.group.position.z);
    const gy = this.level.groundTop(this.x, this.y + 0.1);
    this.shadow.position.set(this.x + 0.3, gy + 0.02, this.group.position.z); this.shadow.visible = gy > -3;
    this.puffT -= dt;
    if (this.puffT <= 0 && this.manned && busy) {
      this.puffT = 0.3; const p = this.puffs.find((q) => q.life >= 1);
      if (p) { p.life = 0; p.position.set(this.x - back, this.y + 0.7, 0.3); }
    }
    for (const p of this.puffs) {
      if (p.life >= 1) { p.material.opacity = 0; continue; }
      p.life = Math.min(1, p.life + dt / 0.9);
      p.position.y += 0.9 * dt; p.position.x -= 0.5 * dt; p.scale.setScalar(1 + p.life * 2.2);
      p.material.opacity = 0.45 * (1 - p.life);
    }
  }
}

export class Picker extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = HW; this.h = 2.2;
    this.up = PICK.low; this.upV = 0; this.pushT = 0;
    const n = this.n; this.grip = asset.grip;                    // where on the basket the arm has hold of it
    n.seat = new THREE.Group(); this.group.add(n.seat);
    this.lay();
  }

  /** which kind of lift it is here (js/picker-kinds.js); `w` is what it can make a noise and a mess with */
  dress(how, w) { this.how = how; this.kit = KIT[how](this, w, this.level); }
  debug() { return { how: this.how || 'plain', up: this.up, ...this.kit?.debug() }; }

  get floor() { return this.y + this.up; }
  get basketX() { return this.x + PICK.ahead; }
  get perch() { return { x: this.basketX, y: this.floor }; }      // where he stands
  cup() { return { x: this.basketX, y: this.floor, hw: BW, h: this.manned ? KID : 0.9 }; }

  // where the arm has to be for the basket to be where it is
  lay() {
    const n = this.n, A = this.arm, dx = PICK.ahead + this.grip[0] - A.x, dy = this.up + this.grip[1] - A.y, d = Math.min(A.a + A.b - 0.02, Math.hypot(dx, dy));
    const at = Math.acos((A.a * A.a + d * d - A.b * A.b) / (2 * A.a * d)), bend = Math.acos((A.a * A.a + A.b * A.b - d * d) / (2 * A.a * A.b)) - Math.PI;
    n.boom.rotation.z = Math.atan2(dy, dx) + at; n.stick.rotation.z = bend;       // the elbow goes up and back, over the cab
    n.basket.position.set(PICK.ahead, this.up, 0);
    n.seat.position.set(PICK.ahead + 0.12, this.up + 0.1, 0);
  }

  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls;
    // left resting on the cliff, it would be up there for good and he would be
    // down here. It backs off until the basket is clear of the edge
    if (this.manned || this.up <= PICK.low + 0.05) this.backing = false;
    const drive = this.backing ? -0.6 : controls ? controls.drive : 0, L = this.level;
    // the truck and the basket are two boxes on one arm: whichever meets
    // something first stops them both
    this.roll(dt, drive, [this.body(), this.cup()]);

    // up and down. With nobody in it, it comes down again by itself
    const lift = this.manned ? (controls.boomUp ? 1 : 0) - (controls.boomDown ? 1 : 0) : -1;
    const K = this.kit, fast = lift * (K?.speed || PICK.speed) * (this.manned && lift ? K?.puff?.() || 1 : 1);
    this.upV += (fast - this.upV) * Math.min(1, (K?.ease || 9) * dt);
    const was = this.up, m = L.moveY(this.cup(), this.upV * dt);
    this.bumped = m.hit && (lift > 0 || this.upV > 0.5);       // as long as he pushes, so the arrow stays
    if (m.hit && lift < 0 && !this.manned) this.backing = true;
    this.up = Math.max(PICK.low, Math.min(PICK.high, m.y - this.y));
    if (m.hit) this.upV = 0;
    this.atTop = this.up >= PICK.high - 0.02;
    this.rising = (this.up - was) / Math.max(dt, 1e-4);
    this.lay();
    this.n.basket.rotation.z = Math.sin(this.t * 2.1) * 0.012 - this.vx * 0.018;    // it swings a touch, and hangs level
    K?.step(dt, { lift, on: this.manned, vy: this.rising });
    this.animate(dt, drive || Math.abs(this.upV) > 0.4);
  }
}
