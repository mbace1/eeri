// EERI: THE CRANE TRUCK, World 6's second ride. The verb is to BUILD THE WAY.
//
// Three girders on its own back, and a ravine in front of it. A press: the boom goes round
// for one, brings it over his head and lays it down. Then he drives out on to it, over
// nothing, and lays the next.
import * as THREE from 'three';
import { arrowCard } from './gizmos.js?v=141';
import { craftMat, craftBox } from './craft.js?v=141';
import { Truck } from './picker.js?v=141';
import { Fluff, bit } from './farm-events.js?v=141';
import { BRIDGE } from './site-parts.js?v=141';
import { GROUND } from './parts.js?v=141';
import { PIECE, Feel, under } from './spans.js?v=141';

const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, between = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
export const THICK = 0.56, TILT = 0.24;

/** a girder, its middle at the top of it: two flanges, a lattice, rivets, and yellow where you walk */
export function girder(long = BRIDGE.long) {
  const g = new THREE.Group(), face = craftMat('#4f8fb8', 'card'), lit = craftMat('#7fb4d6', 'card'), deep = craftMat('#2f5f80', 'card'), gold = craftMat('#ffd23c', 'card'), rivet = craftMat('#dfe5e8', 'balsa'), w = long - 0.06;
  const box = (a, h, d, m, x, y, z = 0, turn = 0) => { const o = craftBox(a, h, d, m); o.position.set(x, y, z); o.rotation.z = turn; o.castShadow = o.receiveShadow = true; g.add(o); };
  box(w, 0.13, 1.5, face, 0, -0.1); box(w, 0.07, 1.52, gold, 0, -0.035); box(w, 0.12, 1.5, face, 0, -THICK + 0.06); box(w - 0.2, 0.34, 1.0, deep, 0, -THICK / 2);
  const n = Math.round(long * 1.6), s = w / n; for (let i = 0; i < n; i++) for (const z of [0.58]) box(Math.hypot(s, 0.32), 0.085, 0.1, lit, -w / 2 + (i + 0.5) * s, -THICK / 2, z, (i % 2 ? -1 : 1) * Math.atan2(0.32, s));
  for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) { box(0.24, THICK + 0.05, 1.56, face, x, -THICK / 2); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 12), rivet); r.rotation.x = Math.PI / 2; r.position.set(x, -THICK / 2, 0.79); g.add(r); }
  return g;
}

export class CraneTruck extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 2.05; this.h = 4.4; this.press = false; this.near = null; this.yaw = 0; this.reach = 2.5; this.drop = 0.9; this.swing = 0; this.sv = 0; this.shadow.scale.set(2.6, 1, 0.85);
    this.load = Array.from({ length: BRIDGE.n }, (_, k) => { const g = girder(); this.suit.deck.add(g); g.position.set(-0.55, (k + 1) * (THICK + 0.03), 0); return g; });
  }
  doze() {}
  /** what it carries here: girders, or one of js/spans.js */
  dress(how) {
    if (this.how === how) return; this.how = how; const make = PIECE[how]; if (!make) return; for (const g of this.load) this.suit.deck.remove(g);
    this.load = this.load.map((o, k) => { const g = make(BRIDGE.n - 1 - k); this.suit.deck.add(g); g.position.copy(o.position); return g; });
  }
  /** how far down the hook hangs, for its girder's top to be at `y` */
  hang(y) { return this.suit.high + this.y - y - 0.62; }
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls; const A = this.suit;
    this.roll(dt, controls && !this.busy ? controls.drive : 0); this.animate(dt, this.vx, Infinity, 2.2);
    for (const w of this.n.wheels.children) w.rotation.z -= this.vx * dt / w.userData.r;
    if (!this.busy) { const k = Math.min(1, dt * 4); this.yaw += (0 - this.yaw) * k; this.reach += (2.5 - this.reach) * k; this.drop += (0.9 - this.drop) * k; }
    // the hook is heavy, and the rope is a rope
    const push = -this.vx * 0.03; this.sv += ((push - this.swing) * 26 - this.sv * 2.6) * Math.min(dt, 0.03); this.swing += this.sv * Math.min(dt, 0.03);
    A.jib.rotation.y = -this.yaw; A.inner.position.x = this.reach - 2.5; A.hook.position.x = this.reach; A.rope.scale.y = Math.max(0.05, this.drop); A.block.position.y = -this.drop;
    A.hook.rotation.set(0, this.yaw, this.busy ? 0 : this.swing);      // what hangs there stays the way it lies
  }
}

export class Bridge {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.done = 0; this.t = 0; this.job = null; this.bridge = true; this.loose = -1; this.laid = []; const g = this.group = new THREE.Group(); g.name = 'bridge'; scene.add(g);
    // two piers in the ravine: that is where the ends go
    this.sea = under(g, def); this.feel = new Feel(scene, this);
    const stone = craftMat('#c3cbce', 'card'), cap = craftMat('#e4e8e9', 'card'), pad = craftMat('#2f5b78', 'card');
    const box = (w, h, d, m, x, y, z = 0) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    if (!this.sea) for (let k = 1; k < BRIDGE.n; k++) { const x = def.c0 + k * BRIDGE.long, top = GROUND - THICK; box(0.9, top - 0.3, 1.2, stone, x, (top - 0.3) / 2); box(1.3, 0.3, 1.5, cap, x, top - 0.21); box(1.0, 0.07, 1.3, pad, x, top - 0.03); }
    // where the next one goes: its outline in dashes, and an arrow
    const gh = this.ghost = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#fff6da' }), L = BRIDGE.long; g.add(gh);
    for (let k = 0; k < 8; k++) for (const y of [0, -THICK]) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 4, 8), m); o.rotation.z = Math.PI / 2; o.position.set(-L / 2 + (k + 0.5) * L / 8, y, 0.7); gh.add(o); }
    for (const x of [-L / 2 + 0.05, L / 2 - 0.05]) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), m); o.position.set(x, -THICK / 2, 0.7); gh.add(o); }
    const back = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.1, THICK), new THREE.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: 0.28, depthWrite: false })); back.position.set(0, -THICK / 2, 0.66); gh.add(back);
    const ar = this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); ar.rotation.z = Math.PI; gh.add(ar);
    this.dust = new Fluff(scene, bit(new THREE.CircleGeometry(0.1, 8), ['#dfe4e5', '#c3cbce', '#f4efe2']), 40);
  }
  get cleared() { return this.done === BRIDGE.n && this.loose < 0; }
  mid(k = this.done) { return this.def.c0 + (k + 0.5) * BRIDGE.long; }
  get at() { return { x: this.mid(this.loose < 0 ? this.done : this.loose), y: GROUND + 1.9 }; }
  /** built, and he is still out on it */
  over(x) { return this.cleared && x < this.def.c1 + 4; }

  update(dt, w) {
    const exc = w.exc?.kind === 'cranetruck' ? w.exc : null; exc?.dress(this.def.how);
    if (w.x < this.def.c0 - 34 || w.x > this.def.c1 + 30) return; this.t += dt; this.dust.update(dt); this.feel.update(dt, w); const edge = this.def.c0 + (this.loose < 0 ? this.done : this.loose) * BRIDGE.long;
    if (exc) {
      exc.near = !this.cleared && !this.job && w.riding && exc.x + exc.hw > edge - 1.5 ? 'seat' : null; if (exc.near && exc.press) { this.job = { t: 0, x: exc.x, k: this.loose < 0 ? this.done : this.loose, bang: this.loose >= 0 }; w.audio._blip(120, 0.5, 'sawtooth', 0.05, 1.5); }
      if (this.job) this.job.bang ? this.bang(dt, w, exc) : this.lay(dt, w, exc); exc.busy = !!this.job;
    }
    const gh = this.ghost; gh.visible = !this.cleared && !(this.job && this.job.t > 2.6) && !(this.loose >= 0 && this.job); if (gh.visible) { const up = this.loose >= 0; gh.children.forEach((o) => { if (o !== this.arrow) o.visible = !up; }); gh.position.set(this.mid(up ? this.loose : this.done), GROUND, 0); this.arrow.position.set(up ? BRIDGE.long / 2 - 0.6 : 0, (up ? 2.3 : 1.1) + (w.reduced ? 0 : Math.abs(Math.sin(this.t * 3.4)) * 0.3), 0.6); this.arrow.visible = !this.job; }
  }

  // round for it; down, and on; round the other way, over his head and out; down
  lay(dt, w, exc) {
    const j = this.job, g = exc.load[BRIDGE.n - 1 - j.k], was = j.t; j.t += dt; const t = j.t, hit = (at) => was < at && t >= at, A = exc.suit;
    const far = this.mid(j.k) - (exc.x + A.mast), rest = A.deckY + exc.y + (BRIDGE.n - j.k) * (THICK + 0.03);
    const high = 0.55, low = exc.hang(rest), end = exc.hang(GROUND);
    if (t < 1.45) { exc.yaw = Math.PI * between(t, 0, 0.75); exc.reach = mix(2.5, A.back, between(t, 0.1, 0.8)); exc.drop = t < 1.05 ? mix(0.9, low, between(t, 0.6, 1.0)) : mix(low, high, between(t, 1.1, 1.45)); }
    else { exc.yaw = Math.PI * (1 - between(t, 1.4, 2.3)); exc.reach = mix(A.back, far, between(t, 1.6, 2.5)); exc.drop = t < 3.2 ? mix(high, end, between(t, 2.45, 2.95)) : mix(end, 0.9, between(t, 3.2, 3.6)); }
    if (hit(1.05)) { A.sling.add(g); g.position.set(0, -0.62, 0); w.audio.clank(); A.legs.visible = true; } if (hit(1.45)) w.audio._blip(150, 0.7, 'sawtooth', 0.04, 0.8);
    if (hit(2.95)) {
      this.group.add(g); g.position.set(this.mid(j.k), GROUND, 0); g.rotation.set(0, 0, 0); A.legs.visible = false; const c = this.def.c0 + j.k * BRIDGE.long; this.laid[j.k] = g; this.done++;
      if (this.def.how === 'crooked') { this.loose = j.k; this.lean(j.k, TILT); } else this.settle(exc, j.k);
      if (this.sea) w.audio.splat(); w.audio.thunk(); w.audio.clank(); w.shake(0.9); for (const x of [c, c + BRIDGE.long]) this.dust.puff(x, GROUND, 9, 1.1); w.magic.nudge(this.mid(j.k), 6, 1);
      if (this.cleared) this.hooray(w);
    }
    if (t > 3.3) this.job = null;
  }
  /** it lies there, and will carry him */
  settle(exc, k) { const c = this.def.c0 + k * BRIDGE.long; this.level.fillRow(c, c + BRIDGE.long - 1, GROUND - 1, 'G'); exc.track = [exc.track[0], c + BRIDGE.long - exc.hw - 0.2]; }      // it comes when it is called, on to its own bridge too
  /** one end down, the other up in the air */
  lean(k, a) { const g = this.laid[k], c = this.def.c0 + k * BRIDGE.long, h = BRIDGE.long / 2; g.rotation.z = a; g.position.set(c + h * Math.cos(a), GROUND + h * Math.sin(a), 0); }
  // THE CROOKED ONE: the hook goes out to the end that sticks up, and down it comes. Bang
  bang(dt, w, exc) {
    const j = this.job, was = j.t; j.t += dt; const t = j.t, hit = (at) => was < at && t >= at, A = exc.suit, far = this.def.c0 + (j.k + 1) * BRIDGE.long - 0.7 - (exc.x + A.mast), end = exc.hang(GROUND);
    exc.yaw = 0; exc.reach = mix(2.5, far, between(t, 0, 0.6)); const top = end - Math.sin(TILT) * BRIDGE.long - 0.5, fall = t < 0.95 ? 0 : Math.min(1, ((t - 0.95) / 0.2) ** 2);
    exc.drop = t < 0.6 ? 0.9 : t < 0.95 ? mix(0.9, Math.max(0.3, top - 0.7), between(t, 0.6, 0.95)) : t < 1.5 ? mix(Math.max(0.3, top - 0.7), end, fall) : mix(end, 0.9, between(t, 1.5, 2));
    const a = t < 1.02 ? TILT : t < 1.15 ? TILT * (1 - (t - 1.02) / 0.13) : w.reduced ? 0 : Math.exp(-(t - 1.15) * 9) * 0.05 * Math.abs(Math.sin((t - 1.15) * 26)); this.lean(j.k, a);
    if (hit(1.15)) { const c = this.def.c0 + j.k * BRIDGE.long; this.loose = -1; this.settle(exc, j.k); w.audio.stomp(); w.audio.clank(); w.audio.gong?.(); w.shake(1.4); this.dust.puff(c + BRIDGE.long, GROUND, 14, 1.5); w.magic.nudge(c + BRIDGE.long, 6, 1.4); if (this.cleared) this.hooray(w); }
    if (t > 2) { this.job = null; this.lean(j.k, 0); }
  }
  hooray(w) { w.audio.friend(); w.paper((this.def.c0 + this.def.c1) / 2, GROUND + 3, 70, 1.2); }
  debug() { return { type: 'Bridge', done: this.done, busy: !!this.job, c0: this.def.c0, c1: this.def.c1, how: this.def.how, loose: this.loose, rung: this.feel.rung, hops: this.feel.hops }; }
}
export const SPANS = { Bridge };
