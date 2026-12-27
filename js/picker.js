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
import { PAL } from './palette.js?v=80';
import { craftMat, craftBox } from './craft.js?v=80';
import { Excavator } from './excavator.js?v=80';
import { PICK } from './parts.js?v=80';

const S = 1.12, HW = 1.75, BW = 0.62, KID = 1.75;
const PIV = [-1.09, 1.33], REST = [1.34, 2.11];                 // off the model, in its own units
const L0 = Math.hypot(REST[0] - PIV[0], REST[1] - PIV[1]), A0 = Math.atan2(REST[1] - PIV[1], REST[0] - PIV[0]);
const TUBE = 2.3;                                                // one length of what slides out of the arm
const WIDE = 2.05, TALL = 1.02, GRIP = 0.6;                      // the model's basket holds a cat. This one holds him, and the arm has it by the side

// the same joints in cut card, for when the model has not arrived
export function buildPickerModel() {
  const root = new THREE.Group(), body = new THREE.Group(), nodes = { body };
  body.position.y = 0.45; root.add(body);
  const box = (g, w, h, d, c, x, y, z = 0) => { const b = craftBox(w, h, d, craftMat(c, 'balsa')); b.position.set(x, y, z); g.add(b); return b; };
  box(body, 3.1, 0.55, 1.1, PAL.MACHINE, 0, 0.35); box(body, 0.9, 0.9, 1, PAL.MACHINE, 0.95, 0.75); box(body, 0.6, 0.7, 0.7, PAL.MACHINE, -1.09, 0.8);
  box(body, 0.5, 0.5, 1.02, PAL.CLOUD, 1.05, 0.85);
  const joint = (name, x, y) => { const g = nodes[name] = new THREE.Group(); g.name = name; g.position.set(x, y, 0); body.add(g); return g; };
  const boom = joint('boom', PIV[0], PIV[1] - 0.45);
  const arm = box(boom, L0, 0.3, 0.3, PAL.MACHINE, (REST[0] - PIV[0]) / 2, (REST[1] - PIV[1]) / 2); arm.rotation.z = A0;
  const basket = joint('basket', REST[0], REST[1] - 0.45);
  box(basket, 0.6, 0.6, 0.6, PAL.HAZARD, 0, -0.42);
  joint('seat', 0, 0.6); joint('step', 0.32, 0); joint('beacon', 0, 0.95);
  const wheels = joint('wheels', 0, -0.12);
  for (const x of [-1.1, 0, 1.1]) {
    const w = new THREE.Group(); w.position.x = x; wheels.add(w);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.2, 14), craftMat(PAL.INK, 'card')); t.rotation.x = Math.PI / 2; w.add(t);
  }
  return { root, nodes };
}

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
    this.vx += (drive * PICK.top - this.vx) * Math.min(1, 5 * dt);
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
    const n = this.n, base = n.body.parent;
    asset.root.scale.setScalar(S);
    base.updateWorldMatrix(true, true);
    base.attach(n.basket);
    // the basket: stretched to fit him, about its own hinge
    const cup = new THREE.Group(); while (n.basket.children.length) cup.add(n.basket.children[0]);
    n.basket.add(cup); n.basket.rotation.set(0, 0, 0); cup.scale.set(WIDE, TALL, WIDE);
    n.basket.updateWorldMatrix(true, true);
    const b = new THREE.Box3().setFromObject(cup), o = n.basket.getWorldPosition(new THREE.Vector3());
    cup.position.x = (o.x - (b.min.x + b.max.x) / 2) / S;        // …and centred on him
    this.deep = (o.y - b.min.y) / S;                             // hinge to floor, model units
    // …and what slides out of the arm: two more lengths, each inside the last
    const slide = new THREE.Group(); slide.rotation.z = A0; n.boom.add(slide);
    this.tubes = [[0.27, PAL.MACHINE_DK], [0.21, PAL.STEEL[3]], [0.15, PAL.MACHINE_DK]].map(([w, c]) => {
      const t = craftBox(TUBE, w, w, craftMat(c, 'card')); slide.add(t); return t;
    });
    const pin = this.pin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 18), craftMat(PAL.MACHINE, 'card'));
    pin.rotation.x = Math.PI / 2; slide.add(pin);
    // he stands on the floor of it, so he is not scaled with the truck
    n.seat = new THREE.Group(); this.group.add(n.seat);
    this.lay();
  }

  get floor() { return this.y + this.up; }
  get basketX() { return this.x + PICK.ahead; }
  get perch() { return { x: this.basketX, y: this.floor }; }      // where he stands
  cup() { return { x: this.basketX, y: this.floor, hw: BW, h: this.manned ? KID : 0.9 }; }

  // where the arm has to be for the basket to be where it is
  lay() {
    const n = this.n, bx = (PICK.ahead - GRIP) / S, by = this.up / S + this.deep;
    const dx = bx - PIV[0], dy = by - PIV[1], len = Math.hypot(dx, dy), out = Math.max(0, len - L0);
    n.boom.rotation.z = Math.atan2(dy, dx) - A0;
    n.basket.position.set(PICK.ahead / S, by, 0);
    this.tubes.forEach((t, k) => { t.position.x = L0 - TUBE / 2 + out * (k + 1) / this.tubes.length; });   // they share the way out equally, so none can leave the one before it
    this.pin.position.x = len;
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
    this.upV += (lift * PICK.speed - this.upV) * Math.min(1, 9 * dt);
    const was = this.up, m = L.moveY(this.cup(), this.upV * dt);
    this.bumped = m.hit && this.upV > 0.5;
    if (m.hit && lift < 0 && !this.manned) this.backing = true;
    this.up = Math.max(PICK.low, Math.min(PICK.high, m.y - this.y));
    if (m.hit) this.upV = 0;
    this.atTop = this.up >= PICK.high - 0.02;
    this.rising = (this.up - was) / Math.max(dt, 1e-4);
    this.lay();
    this.n.basket.rotation.z = Math.sin(this.t * 2.1) * 0.012 - this.vx * 0.018;    // it swings a touch, and hangs level
    this.animate(dt, drive || Math.abs(this.upV) > 0.4);
  }
}
