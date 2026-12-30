// EERI: the cardboard car, as it looks and as it drives. The data is js/cart-parts.js.
// Walk into it and he is in. It goes by itself; right is faster, left is slower, and
// jump is a hop. A crest taken fast throws it in the air. Nothing on the way can hurt.
import * as THREE from 'three';
import { mix, PAL } from './palette.js?v=132';
import { craftMat, craftBox } from './craft.js?v=132';
import { pair } from './wheels.js?v=132';
import { GROUND } from './parts.js?v=132';
import { Drops } from './world2-events.js?v=132';
import { piece } from './farm-cast.js?v=132';
import { KIND } from './cart-kinds.js?v=132';

const CRUISE = 8.2, FAST = 11.5, SLOW = 3.2, PULL = 11, G = 26, HOP = 10.6, WHEEL = 0.33, AXLE = 0.72, SEAT_Y = 0.2;
const M = (c, k = 'card', o) => craftMat(c, k, o);
// each world's own: the box, the trim, the hubs
const LOOKS = {
  groundworks: ['#f2b21c', '#e8542e', '#e8542e'], pipeworks: ['#f4f8fa', '#2fb4c8', '#ffb52e'],
  grove: ['#a5673a', '#5fae3f', '#ffb52e'], nightshift: ['#3f6fd8', '#ffd23c', '#ff8a4a'], farm: ['#d8412f', '#fff1d6', '#fff1d6'], yard: ['#3f86b8', '#ffc22e', '#e8542e'],
};
// a side cut out of card, with the cockpit open: nose at the right
const SIDE = [[-1.05, 0.3], [1.15, 0.3], [1.3, 0.52], [1.18, 0.78], [0.55, 0.92], [0.42, 1.0], [0.36, 0.8], [-0.52, 0.8], [-0.62, 1.32], [-0.98, 1.3], [-1.12, 0.7]];
const shape = (pts, r = 0.07) => {                       // corners a child's scissors would leave
  const s = new THREE.Shape(), n = pts.length;
  pts.forEach((p, k) => {
    const a = pts[(k + n - 1) % n], b = pts[(k + 1) % n], to = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(r, d / 2) / d; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    s[k ? 'lineTo' : 'moveTo'](...to(a)); s.quadraticCurveTo(...p, ...to(b));
  });
  s.closePath(); return s;
};
const slab = (g, pts, d, m, z, r) => {
  const geo = new THREE.ExtrudeGeometry(shape(pts, r), { depth: d, bevelEnabled: false, curveSegments: 5 });
  const o = new THREE.Mesh(geo, m); o.position.z = z; o.castShadow = o.receiveShadow = true; g.add(o); return o;
};

export class Cart {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.t = 0; this.rides = 0; this.dust = 0; this.rattle = 0;
    const g = this.group = new THREE.Group(); g.name = 'cart'; scene.add(g);
    const body = this.body = new THREE.Group(); g.add(body); this.wheels = [];
    this.kind = null; if (KIND[def.how]) this.kind = KIND[def.how](this, g, body, scene, level); else if (def.ring) this.ring(scene, body); else this.car(level, g, body);
    this.feel = { cruise: CRUISE, fast: FAST, slow: SLOW, hop: HOP, ...this.kind?.feel };
    this.stop(scene, def.ring ? '#fff6e4' : (LOOKS[level.world] || LOOKS.groundworks)[1]);
    this.home();
  }

  // the tyres that stop it
  stop(scene, trim) {
    const def = this.def, ty = new THREE.Group(), ink = M(def.ring ? '#e8432f' : '#2b2a30'), T = new THREE.TorusGeometry(0.36, 0.17, 10, 24);
    for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(T, k === 1 ? M(trim) : ink); o.rotation.x = Math.PI / 2; o.position.set((k % 2) * 0.05, 0.17 + k * 0.32, -0.75); o.castShadow = true; ty.add(o); const q = o.clone(); q.position.z = 0.78; q.position.x += 0.06; if (k < 2) ty.add(q); }
    ty.position.set(def.end + 1.5, GROUND, 0); scene.add(ty); this.tyres = ty;
  }

  // the car: a box with wheels on
  car(level, g, body) {
    if (level.world === 'farm') return this.wagon(g, body);
    const [c, trim, hub] = LOOKS[level.world] || LOOKS.groundworks, night = level.world === 'nightshift';
    const box = M(c), dark = M(mix(c, PAL.INK, 0.3)), edge = M(trim), pale = M('#fff6e4'), kraft = M(mix(PAL.EARTH[3], PAL.CLOUD, 0.25));
    // two sides, a second skin of plain card a hair bigger behind each, and the box between them
    for (const s of [-1, 1]) {
      slab(body, SIDE, 0.07, box, s > 0 ? 0.47 : -0.54);
      slab(body, SIDE.map(([x, y]) => [x * 1.035, y + (y > 0.6 ? 0.045 : -0.03)]), 0.05, kraft, s > 0 ? 0.42 : -0.47);
      slab(body, [[-1.0, 0.42], [1.2, 0.42], [1.22, 0.52], [-1.04, 0.56]], 0.03, edge, s > 0 ? 0.535 : -0.57, 0.02);
    }
    const add = (w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; b.castShadow = b.receiveShadow = true; body.add(b); return b; };
    add(2.15, 0.08, 0.9, dark, 0.03, 0.34); add(0.08, 0.5, 0.88, box, 1.2, 0.56, 0, -0.1); add(0.8, 0.07, 0.88, box, 0.84, 0.86, 0, -0.2);
    add(0.08, 0.9, 0.88, box, -0.98, 0.84, 0, 0.1); add(0.1, 0.55, 0.7, edge, -0.6, 0.86, 0, 0.12);
    // a number on the door, two bottle-top lamps, and a flag on a straw
    const disc = (r, m, x, y, z, turn = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 26), m); o.rotation.x = Math.PI / 2; o.rotation.z = turn; o.position.set(x, y, z); body.add(o); return o; };
    disc(0.21, pale, -0.02, 0.6, 0.55); add(0.07, 0.24, 0.03, M(PAL.INK), 0, 0.6, 0.58); add(0.09, 0.06, 0.03, M(PAL.INK), -0.05, 0.69, 0.58, 0.6);
    const lamp = night ? new THREE.MeshLambertMaterial({ color: '#fff3b0', emissive: '#ffe27a', emissiveIntensity: 0.9 }) : M('#fff3b0');
    for (const z of [-0.28, 0.28]) { const o = disc(0.13, lamp, 1.27, 0.62, z); o.rotation.set(0, 0, Math.PI / 2 - 0.1); const q = disc(0.16, edge, 1.24, 0.62, z); q.rotation.set(0, 0, Math.PI / 2 - 0.1); }
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), pale); straw.position.set(-0.92, 1.75, -0.36); straw.rotation.z = 0.12; body.add(straw);
    const f = new THREE.Group(); f.position.set(-1.0, 2.36, -0.36); body.add(f); this.flag = f;
    slab(f, [[0, 0.02], [-0.66, -0.17], [0, -0.4]], 0.03, edge, 0, 0.03);
    this.extra(level.world, body, add, edge, dark);
    // it turns the wheels it stands on: bottle tops on an axle
    this.wheels = [-0.68, 0.76].map((x) => { const w = pair(WHEEL, 1.42, hub); w.position.set(x, WHEEL, 0); g.add(w); return w; });
  }

  // …on the farm the hay wagon: wooden sides, red wheels, and he sits in the hay
  wagon(g, body) {
    const put = (o, n, w, x, y, z, px = 0.5, py = 0.5) => { const p = piece('farm_cast3', n, w, px, py); p.position.set(x, y, z); o.add(p); return p; };
    const W = 2.7, H = W * 277 / 577, y0 = 0.34, wood = M('#d9b483', 'balsa'), red = M('#d8412f'), straw = M('#f0c44a', 'felt');
    put(body, 'wagon', W, 0, y0, -0.56, 0.5, 1); put(body, 'wagon', W, 0, y0, 0.56, 0.5, 1); put(body, 'load', 2.0, -0.18, y0 + H * 0.36, -0.4, 0.5, 1);
    const bed = craftBox(W - 0.1, 0.14, 1.1, wood); bed.position.set(0, y0 + 0.22, 0); bed.castShadow = true; body.add(bed);
    for (const x of [-1, 1]) for (let k = 0; k < 4; k++) { const r = craftBox(0.09, 0.09, 1.1, wood); r.position.set(x * (W / 2 - 0.06), y0 + H * (0.45 + k * 0.17), 0); body.add(r); }
    for (let k = 0; k < 16; k++) { const s = craftBox(0.5, 0.08, 0.12, straw); s.position.set(-1.05 + (k * 0.37) % 2.1, y0 + H * 0.36 + (k % 3) * 0.07, -0.28 + (k % 5) * 0.17); s.rotation.set(0, k * 1.1, (k * 1.7) % 0.9 - 0.45); body.add(s); }
    const pole = craftBox(0.7, 0.1, 0.1, red); pole.position.set(W / 2 + 0.3, y0 + 0.1, 0); pole.rotation.z = 0.12; body.add(pole);
    this.flag = new THREE.Group();
    this.wheels = [-0.84, 0.84].map((x) => {
      const w = new THREE.Group(); w.position.set(x, 0.42, 0); g.add(w);
      for (const z of [-0.72, 0.72]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.055, 8, 28), red); rim.position.z = z - 0.03; rim.castShadow = true; w.add(rim); put(w, 'wheel', 0.9, 0, 0, z + 0.03); }
      const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 10), wood); ax.rotation.x = Math.PI / 2; w.add(ax); return w;
    });
  }

  // …and in World 2 a swim ring, with a stream down the hill to ride it on
  ring(scene, body) {
    const def = this.def, wet = (c, o = 1) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.22, side: THREE.DoubleSide, transparent: o < 1, opacity: o });
    const red = M('#e8432f', 'felt'), white = M('#fff6e4', 'felt'), y = M('#ffd23c', 'felt');
    for (let k = 0; k < 8; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.3, 14, 10, Math.PI / 4 + 0.01), k % 2 ? white : red); o.rotation.x = Math.PI / 2; o.rotation.z = k * Math.PI / 4; o.scale.z = 0.86; o.position.y = 0.3; o.castShadow = true; body.add(o); }
    const at = (geo, m, x, h) => { const o = new THREE.Mesh(geo, m); o.position.set(x, h, 0); o.castShadow = true; body.add(o); return o; };       // a duck's head on the front of it
    at(new THREE.CylinderGeometry(0.15, 0.2, 0.5, 16), y, 0.92, 0.68); at(new THREE.SphereGeometry(0.27, 20, 14), y, 0.98, 1.02);
    at(new THREE.ConeGeometry(0.12, 0.28, 12), M('#ff7a2e'), 1.3, 0.98).rotation.z = -Math.PI / 2;
    for (const s of [-1, 1]) { const e = at(new THREE.SphereGeometry(0.05, 10, 8), M('#2b2a30'), 1.12, 1.12); e.position.z = s * 0.2; }
    this.flag = new THREE.Group();
    // the stream: a cloth over the top of the hill, its edge cut into waves
    const x0 = def.x - 1.2, x1 = def.end + 0.9, n = Math.round((x1 - x0) * 3), P = [], I = [], F = [];
    for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, h = this.ground(x) + 0.13; P.push(x, h, -0.86, x, h, 0.99); F.push([x, h]); if (k) { const q = k * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const top = new THREE.Mesh(geo, wet('#6fcbea')); top.receiveShadow = true; scene.add(top);
    for (const [deep, c, z] of [[0.5, '#2f8fc4', 0.985], [0.34, '#45b4dc', 1.0], [0.12, '#d8f4fa', 1.015]]) {
      const s = new THREE.Shape(); F.forEach(([x, h], k) => s[k ? 'lineTo' : 'moveTo'](x, h + 0.01));
      for (let k = F.length - 1; k > 0; k--) { const [x, h] = F[k], [u, v] = F[k - 1]; s.quadraticCurveTo((x + u) / 2, (h + v) / 2 - deep * 1.5, u, v - deep * 0.7); }
      s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 4), wet(c)); m.position.z = z; scene.add(m);
    }
    this.foam = Array.from({ length: Math.round((x1 - x0) / 1.7) }, (_, k) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.5, 4, 8), wet('#ffffff')); m.userData = { at: k * 1.7, x0, len: x1 - x0 }; m.position.z = [0.3, 0.75, -0.2][k % 3]; scene.add(m); return m; });
    this.drops = new Drops(scene, 0, 30);
  }

  // what makes it this world's own
  extra(world, body, add, edge, dark) {
    const ball = (r, m, x, y, z, sy = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); o.scale.y = sy; o.position.set(x, y, z); o.castShadow = true; body.add(o); return o; };
    if (world === 'pipeworks') { const y = M('#ffd23c'); ball(0.2, y, 0.9, 1.06, 0, 0.8); ball(0.13, y, 1.02, 1.26, 0); add(0.13, 0.05, 0.12, M('#ff7a2e'), 1.17, 1.24, 0); }
    else if (world === 'grove') for (const [x, r] of [[0.7, 0.5], [0.95, -0.3], [1.1, -0.9]]) { const o = ball(0.2, edge, x, 1.0, 0.1 * (r > 0 ? 1 : -1), 0.4); o.rotation.z = r; }
    else if (world === 'groundworks') { const o = ball(0.2, M('#fff6e4'), 0.86, 0.94, 0); o.scale.set(1.1, 0.75, 1); add(0.5, 0.05, 0.44, M('#fff6e4'), 0.9, 0.94); }
  }

  /** what works it, till he has (js/cue.js) */
  get cue() { return this.def.how === 'rocket' ? 'flutter' : null; }
  get lit() { return !!this.kind?.got; }
  /** how far up he sits */
  get seatY() { return SEAT_Y + (this.level.world === 'farm' && !this.def.ring ? 0.28 : 0); }
  home() { this.x = this.def.x; this.v = 0; this.air = 0; this.tilt = 0; this.y = this.floor(this.x); this.vy = 0; this.state = 'wait'; this.sq = 0; this.sv = 0; this.kind?.home(); this.place(0); }
  ground(x) { return Math.max(GROUND, this.level.groundTop(x, 40)); }
  floor(x) { return Math.max((this.ground(x - AXLE) + this.ground(x + AXLE)) / 2, this.ground(x) - 0.14); }     // it stands on four wheels, not on its middle
  hole(x) { return this.level.groundTop(x, 40) < GROUND - 1; }
  slope(x) { return (this.ground(x + AXLE) - this.ground(x - AXLE)) / (AXLE * 2); }

  /** js/kid.js hands him over while he is in it. True: this frame was mine. */
  drive(p, dt, input) {
    const ax = input.axis(), down = this.slope(this.x), hop = input.take('jump') || input.take('up');
    if (this.state !== 'ride') { p.cart = null; return false; }
    this.rt += dt;
    if (hop) this.buf = 0.14; else this.buf -= dt;
    const F = this.feel, want = ax > 0 ? F.fast : ax < 0 ? F.slow : F.cruise, left = this.def.end - this.x;
    this.v += (want - this.v) * Math.min(1, dt * (ax ? 2.4 : 1.6)) - (this.air ? 0 : down * PULL * dt);
    this.v = Math.max(2.6, Math.min(13, this.v));
    if (left < 3) this.v = Math.min(this.v, 3 + left * 3);
    if (!this.air && this.hole(this.x + 0.7)) { this.buf = 0.1; this.v = Math.max(this.v, 7.5); }      // it jumps a hole by itself
    this.x += this.v * dt;
    this.vy -= G * dt; this.kind?.push?.(dt, input); if (this.vy < -2 && this.y < GROUND + 1 && this.hole(this.x)) this.vy = -2;      // nobody lands on a hole: it carries on over
    this.y += this.vy * dt;
    const top = this.floor(this.x);
    p.justLanded = false;
    if (this.y <= top) {
      if (this.air > 0.16) { this.land = Math.min(1, -this.vy / 12 + 0.25); this.sv -= 5 * this.land; }
      this.y = top; this.air = 0; this.vy = this.slope(this.x) * this.v;
      if (this.buf > 0) { this.vy = Math.max(this.vy, 0) * 0.5 + F.hop; this.buf = 0; this.air = 0.001; p.justJumped = true; this.kind?.hop?.(); this.sv += 3; }
    } else this.air += dt;
    p.x = this.x - 0.18; p.y = this.y + this.seatY; p.vx = this.v; p.vy = this.vy; p.grounded = !this.air; p.groundedT = 0; p.carrier = null; p.climbing = false; p.falls = 0;
    p.kid.setFace(1);
    if (left <= 0) this.out(p);
    else this.seat(p, ax);
    return true;
  }

  // over the tyres, and he likes it
  out(p) {
    this.state = 'done'; this.v = 0; this.bump = true; p.cart = null; this.sv -= 4;
    p.x = this.x; p.y = this.y + 0.5; p.vx = 5.8; p.vy = 10; p.cutJump = false; p.grounded = false; p.kid.group.rotation.z = 0; p.kid.actor?.flung();
  }

  seat(p, ax) {
    const k = p.kid, A = k.actor, at = k.at || (k.at = {});
    Object.assign(at, { x: p.x, y: p.y, z: 0, vx: this.v, vy: this.vy, ax: 1, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null, drive: Math.min(1, this.v / FAST) * (ax < 0 ? -0.4 : 0.6), lever: this.air > 0.12 ? 1 : 0 });
    k.pose('ride', p.t);
    if (A && this.air > 0.2 && !this.whee) { this.whee = true; k.act('fist'); } else if (!this.air) this.whee = false;
    const c = Math.cos(this.tilt), s = Math.sin(this.tilt), up = this.seatY + this.sq * 0.4;
    // he climbs in: a little hop over the side, from wherever he was
    const j = Math.max(0, 1 - this.rt / 0.24), e = j * j * (3 - 2 * j);
    k.group.position.set(this.x - 0.18 * c - up * s + this.from[0] * e, this.y - 0.18 * s + up * c + this.from[1] * e + Math.sin(j * Math.PI) * 0.75, 0); k.group.rotation.z = this.tilt * (1 - e); k.group.visible = true; k.group.scale.setScalar(p.size || 1);
    k.shadow.visible = false;
  }

  place(dt) {
    const g = this.group, want = this.air > 0.05 ? Math.atan2(this.vy, Math.max(4, this.v)) * 0.55 : Math.atan(this.slope(this.x));
    this.tilt += (want - this.tilt) * Math.min(1, dt * (this.air > 0.05 ? 5 : 16));
    this.sv += (-240 * this.sq - 15 * this.sv) * dt; this.sq = Math.max(-0.2, Math.min(0.2, this.sq + this.sv * dt));
    g.position.set(this.x, this.y, 0); g.rotation.z = this.tilt;
    this.body.position.y = this.sq; this.body.scale.set(1 - this.sq * 0.3, 1 + this.sq * 0.6, 1);
    for (const w of this.wheels) w.rotation.z -= this.v * dt / WHEEL;
    this.flag.rotation.y = Math.sin(this.t * (5 + this.v * 2)) * (0.25 + this.v * 0.03);
  }

  update(dt, w) {
    if (!this.t) this.kind?.settle?.(); this.t += dt; dt = Math.min(dt, 0.05);
    const p = w.player, near = Math.abs(p.x - this.x);
    if (this.state === 'done' && p.x < this.def.x + 3 && near > 18) this.home();                       // he went back for another go: so did it
    if (this.state !== 'ride' && near > 40) return;
    if (this.state === 'wait') {
      if (!w.reduced) this.sq = Math.sin(this.t * 3) * 0.012;
      if (w.mode === 'foot' && !w.riding && p.mercyT <= 0 && near < 0.95 && p.y < this.y + 1.5 && !p.climbing) this.start(p, w);
    } else if (this.state === 'done') {
      if (this.bump) { this.bump = false; this.kind?.end?.(w); w.audio.boing(); w.shake(0.6); w.paper(this.x + 1, this.y + 0.8, 26, 0.8); this.twang = 1; }
      const f = this.floor(this.x);                                             // he got off while it was in the air: down it comes
      if (this.y > f) { this.vy = Math.min(this.vy, 0) - G * dt; this.y = Math.max(f, this.y + this.vy * dt); }
      if (this.y <= f) { this.y = f; this.vy = 0; this.air = 0; }
    } else {
      if (p.cart !== this) { this.state = 'done'; this.v = 0; }                  // the level took him out of it
      if (this.land) { this.kind?.land?.(w, this.land); if (this.drops) { this.drops.throw(this.x, this.y + 0.3, 14, this.v * 0.3, 9); w.audio._noise(0.5, 0.12, 620, 0.5); } else w.audio.thunk(); w.shake(0.35 * this.land); w.paper(this.x, this.y + 0.1, 8 + 10 * this.land, 0.6); this.land = 0; }
      this.rattle -= dt * this.v;
      if (!this.air && this.rattle < 0) { this.rattle = this.drops ? 2.4 : 1.5; this.roll(w); }
    }
    this.twang = Math.max(0, (this.twang || 0) - dt * 1.6); this.tyres.rotation.z = w.reduced ? 0 : -Math.sin(this.twang * 16) * this.twang * 0.22;
    if (this.foam) {
      this.drops.update(dt); this.wetT = (this.wetT || 0) - dt * this.v;
      if (this.state === 'ride' && !this.air && this.wetT < 0) { this.wetT = 0.7; this.drops.throw(this.x - 0.7, this.y + 0.3, 2, -this.v * 0.15, 5.5); }
      for (const m of this.foam) { const u = m.userData; if (!w.reduced) u.at = (u.at + dt * 5) % u.len; const x = u.x0 + u.at; m.position.x = x; m.position.y = this.ground(x) + 0.17; m.rotation.z = Math.PI / 2 + Math.atan(this.slope(x)); }
    }
    this.place(dt); this.kind?.step(dt, w);
  }

  roll(w) { if (this.kind?.roll) return this.kind.roll(w); if (this.drops) w.audio._noise(0.35, 0.07, 900, 0.6); else w.audio.chuff(0.35); }
  greet(w) { w.audio.clank(); }

  start(p, w) {
    this.state = 'ride'; this.rides++; this.rt = 0; this.mate = null; this.buf = 0; this.v = Math.max(3, p.vx); this.vy = 0; this.air = 0; this.sv -= 4; p.cart = this; this.from = [p.x - this.x + 0.18, p.y - this.y - this.seatY];
    if (this.drops) { this.drops.throw(this.x, this.y + 0.4, 16, 1, 8); w.audio._noise(0.5, 0.15, 620, 0.5); } else this.greet(w); w.audio.found(1); w.paper(this.x, this.y + 1, 14, 0.7);
  }

  /** what the camera and the boxes on the road ask */
  get heavy() { return this.state === 'ride'; }
  debug() { return { type: 'Cart', x: this.x, y: this.y, v: this.v, state: this.state, rides: this.rides, air: this.air, how: this.def.how, ...this.kind?.debug() }; }
}
export const CART = { Cart };
