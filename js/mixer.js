// EERI: THE MIXER TRUCK, World 6's first ride. The verb is to POUR.
//
// Under the silo, one press, and the drum is full and goes round. At the hole the chute
// folds out by itself, a press is a row, and four rows are a road. It is soft for a while:
// run through it, and there are his footprints, and there they stay.
import * as THREE from 'three';
import { arrowCard } from './gizmos.js?v=135';
import { craftMat, craftBox } from './craft.js?v=135';
import { Truck } from './picker.js?v=135';
import { Fluff, bit } from './farm-events.js?v=135';
import { POURED } from './harvest-kinds.js?v=135';
import { GROUND } from './parts.js?v=135';

const ROWS = GROUND, POUR = 0.8, FILL = 1.7, WET = 30, STRIDE = 0.8;
const GREYS = ['#c3cbce', '#aeb8bd', '#dbe0e1'];
const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export class Mixer extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 2.5; this.h = 3.5; this.full = 0; this.out = 0; this.pouring = false; this.near = null; this.spin = 0; this.stop = Infinity; this.shadow.scale.set(3, 1, 0.85);
  }
  doze() {}
  dress(how) { this.how = how; this.kit = POURED[how].truck(this); }      // js/harvest-kinds.js
  mouth() { const [x, y] = this.suit.mouth; return { x: this.x + x, y: this.y + y }; }
  /** where the silo has to be over it */
  top() { const [x, y] = this.suit.lid; return { x: this.x + x, y: this.y + y }; }
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls; const A = this.suit;
    if (this.x > this.stop) { this.x = this.stop; this.vx = Math.min(0, this.vx); }
    this.roll(dt, controls && !this.busy ? controls.drive : 0); if (this.x > this.stop) { this.x = this.stop; this.vx = 0; } this.animate(dt, this.vx, Infinity, 2.7);
    for (const w of this.n.wheels.children) w.rotation.z -= this.vx * dt / w.userData.r;
    const want = this.manned ? 0.7 + this.full * 1.6 + (this.near === 'pour' && this.pouring ? 2 : 0) : 0; this.spin += (want - this.spin) * Math.min(1, 3 * dt); A.drum.rotation.x += this.spin * dt; this.kit?.step(this.full, this.spin, this.t);
    const to = this.manned && this.near === 'pour' ? 1 : 0; this.out += Math.sign(to - this.out) * Math.min(Math.abs(to - this.out), dt * 2);
    A.chute.rotation.z = 1.35 * (1 - ease(this.out));
  }
}

/** what falls: a band with lumps in it, from `a` to `b`, `f0` to `f1` of the way */
class Stream {
  constructor(scene, kind) {
    this.kind = kind; const K = this.K = 14, ix = [], g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((K + 1) * 6), 3));
    for (let k = 0; k < K; k++) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix);
    this.band = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#b7c0c4', side: THREE.DoubleSide })); this.lumps = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#e3e8e9' }), 40); this.m = new THREE.Matrix4();
    for (const o of [this.band, this.lumps]) { o.frustumCulled = false; o.userData.noShadow = true; o.visible = false; scene.add(o); }
    this.f = [0, 0]; this.t = 0; if (kind) { const c = new THREE.Color(); this.lumps.material.color.set('#ffffff'); for (let k = 0; k < 40; k++) this.lumps.setColorAt(k, c.set(kind.lumps[k % kind.lumps.length])); }
  }
  /** true once it has got there */
  update(dt, on, a, b) {
    const F = this.f; this.t += dt; if (a) { this.a = a; this.b = b; }
    if (on) { F[0] = 0; F[1] = Math.min(1, F[1] + dt * 3.6); } else if (F[1] > 0) { F[0] += dt * 3.6; if (F[0] >= 1) F[0] = F[1] = 0; }
    const seen = F[1] > F[0] && !!this.a; this.lumps.visible = seen; this.band.visible = seen && !this.kind; if (!seen) return false;
    const A = this.a, B = this.b, P = this.geo.attributes.position, at = (u) => [A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u * u];
    for (let k = 0; k <= this.K; k++) { const u = F[0] + (F[1] - F[0]) * k / this.K, [x, y] = at(u), t = 0.2 + u * 0.1 + Math.sin(u * 15 - this.t * 24) * 0.035; P.setXYZ(k * 2, x + t, y, 0.3); P.setXYZ(k * 2 + 1, x - t, y, 0.3); }
    P.needsUpdate = true;
    for (let k = 0; k < 40; k++) { const u = (k / 40 + this.t * 1.6) % 1, [x, y] = at(u), s = u < F[0] || u > F[1] ? 0 : (0.05 + (k % 3) * 0.03) * (this.kind ? 1.7 : 1); this.lumps.setMatrixAt(k, this.m.makeScale(s, s, s).setPosition(x + Math.sin(k * 37) * 0.2, y, 0.36)); }
    this.lumps.instanceMatrix.needsUpdate = true; return on && F[1] === 1;
  }
}

export class Road {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.t = 0; this.rows = 0; this.top = 0; this.pourT = 0; this.fillT = 0; this.wet = 0; this.steps = 0; this.last = 0; this.road = true;
    const g = this.group = new THREE.Group(); g.name = 'road'; scene.add(g); const { c0, c1 } = def, W = c1 + 1 - c0; this.mid = c0 + W / 2;
    const K = this.kind = POURED[def.how]; this.silo(g, def.silo);
    // the hole: planks round it, and iron rods waiting for the concrete
    const wood = ['#b9824d', '#a5703f', '#c69159'].map((c) => craftMat(c, 'timber')), iron = craftMat('#c4683a', 'balsa');
    const box = (w, h, d, m, x, y, z) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; };
    for (let r = 0; r < 5; r++) box(W, GROUND / 5 - 0.03, 0.1, wood[r % 3], this.mid, (r + 0.5) * GROUND / 5, -0.92);
    for (const x of [c0 + 0.06, c1 + 0.94]) for (let r = 0; r < 5; r++) box(0.12, GROUND / 5 - 0.03, 1.7, wood[(r + 1) % 3], x, (r + 0.5) * GROUND / 5, -0.05);
    const rod = (len, x, y, turn) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 10), iron); o.position.set(x, y, -0.6); o.rotation.z = turn; g.add(o); };
    for (let k = 0; k < 6; k++) rod(GROUND - 0.5, c0 + 0.8 + k * (W - 1.6) / 5, (GROUND - 0.5) / 2, 0); for (const y of [0.9, 2.0, 3.0]) rod(W - 0.6, this.mid, y, Math.PI / 2);
    // the concrete: one block, and its top is as many points as it needs to hold a footprint
    const N = this.N = W * 12, geo = this.geo = new THREE.BoxGeometry(W - 0.02, 1, 1.72, N, 1, 1), p = geo.attributes.position; this.dent = new Float32Array(N + 1); this.ups = [];
    for (let k = 0; k < p.count; k++) if (p.getY(k) > 0) this.ups.push([k, Math.round((p.getX(k) / (W - 0.02) + 0.5) * N)]);
    for (let k = 0; k < p.count; k++) p.setY(k, 0);
    this.slab = new THREE.Mesh(geo, [0, 0, 1, 0, 0, 0].map((q) => craftMat(q ? K?.slab || '#dfe4e5' : K?.side || '#c3cbce', 'card'))); this.slab.position.set(this.mid, 0, -0.04); this.slab.receiveShadow = true; this.slab.visible = false; g.add(this.slab);
    // the stones in the face of it, which come up with it
    if (K) this.bed = K.bed(g, c0, W); this.stones = Array.from({ length: K ? 0 : 46 }, (_, k) => { const o = new THREE.Mesh(new THREE.CircleGeometry(0.05 + (k % 4) * 0.022, 7), new THREE.MeshLambertMaterial({ color: ['#a3adb2', '#dfe4e5', '#94a0a6'][k % 3] })); o.position.set(c0 + 0.3 + ((Math.sin(k * 91.7) * 4375.5 % 1 + 1) % 1) * (W - 0.6), 0.2 + ((Math.sin(k * 37.3) * 2917.1 % 1 + 1) % 1) * (GROUND - 0.5), 0.835); o.scale.y = 0.7; o.rotation.z = k; o.visible = false; g.add(o); return o; });
    // over the hole a sign: which way it goes
    const s = this.say = new THREE.Group(); s.position.set(this.mid, GROUND + 3.6, -0.7); g.add(s);
    const disc = (r, c, z) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 30), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); o.position.z = z; s.add(o); };
    disc(0.92, '#2f5b78', 0); disc(0.82, '#fff6e2', 0.02); const down = this.arrow = arrowCard(1.0, '#aeb8bd', '#2f5b78'); down.rotation.z = Math.PI; down.position.z = 0.1; s.add(down);
    this.fall = new Stream(g, K); this.fill = new Stream(g, K); this.spray = new Fluff(scene, bit(new THREE.CircleGeometry(0.09, 7), K?.bits || GREYS), 34);
  }

  // yellow and cream, on blue legs, behind the road: its spout comes out over it
  silo(g, x) {
    const s = this.tower = new THREE.Group(); s.position.set(x, GROUND, -1.55); g.add(s); const cream = craftMat('#f7ecd2', 'card'), gold = craftMat('#f6b92f', 'card'), blue = craftMat('#3f7598', 'card');
    const put = (geo, m, px, py, pz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; s.add(o); return o; };
    if (this.kind) this.kind.silo(s); else {
    for (const q of [-1.15, 1.15]) { put(new THREE.BoxGeometry(0.26, 4.6, 0.26), blue, q, 2.3, 0.3); put(new THREE.BoxGeometry(0.5, 0.16, 0.5), blue, q, 0.08, 0.3); }
    for (const a of [-1, 1]) { const o = put(new THREE.BoxGeometry(0.13, 2.7, 0.1), blue, 0, 1.6, 0.24 + a * 0.02); o.rotation.z = a * 1.02; }
    put(new THREE.BoxGeometry(2.8, 0.22, 0.5), blue, 0, 4.6, 0.3);
    put(new THREE.CylinderGeometry(1.25, 0.42, 1.1, 32), gold, 0, 5.0); put(new THREE.CylinderGeometry(1.25, 1.25, 2.4, 36), cream, 0, 6.7);
    for (const y of [5.62, 6.7, 7.85]) put(new THREE.CylinderGeometry(1.31, 1.31, 0.3, 36), gold, 0, y); put(new THREE.CylinderGeometry(0.35, 1.25, 0.6, 32), gold, 0, 8.3); }
    // the spout
    const c = new THREE.CatmullRomCurve3([[0, 4.7, 0], [0, 4.25, 0.5], [0, 4.05, 1.3], [0, 3.75, 1.6]].map((v) => new THREE.Vector3(...v))); put(new THREE.TubeGeometry(c, 20, 0.27, 16), gold, 0, 0);
    this.lip = put(new THREE.TorusGeometry(0.3, 0.07, 10, 24), blue, 0, 3.72, 1.62); this.lip.rotation.x = Math.PI / 2 - 0.3; this.lamp = put(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshLambertMaterial({ color: '#ff8a1c', emissive: '#ff8a1c', emissiveIntensity: 0.3 }), 0, 4.6, 0.62);
  }

  get cleared() { return this.rows >= ROWS; }
  /** where the sign goes: the silo first, then the hole */
  get at() { return this.want === 'pour' ? { x: this.mid, y: GROUND + 2.4 } : { x: this.def.silo, y: GROUND + 4.4 }; }

  update(dt, w) {
    const D = this.def; if (w.x < D.silo - 30 || w.x > D.c1 + 30) return; this.t += dt; this.spray.update(dt);
    const exc = w.exc?.kind === 'mixer' && w.riding ? w.exc : null; if (exc) this.truck = exc; const T = this.truck || w.exc;
    this.want = T && T.full > 0.02 ? 'pour' : 'load'; let loads = false, pours = false;
    if (exc) {
      exc.stop = this.cleared ? Infinity : D.c0 - exc.hw - 0.1;               // three rows are one step down, and it would drive in
      const off = D.silo - exc.top().x, under = off > -2.6 && off < 4.6;      // anywhere about the silo will do: it finds the spout by itself
      exc.near = this.cleared ? null : exc.full > 0.02 && exc.x + exc.hw > D.c0 - 1.6 && exc.x < D.c0 ? 'pour' : under && exc.full < 0.02 ? 'load' : null;
      if (exc.near === 'load' && exc.pouring) this.fillT = Math.max(this.fillT, 0.001);
      exc.busy = this.fillT > 0;
      if (exc.busy) { const go = Math.sign(off) * Math.min(Math.abs(off), dt * 4.2); exc.x += go; exc.vx = 0; for (const q of exc.n.wheels.children) q.rotation.z -= go / q.userData.r; }
      if (exc.near === 'pour' && exc.pouring) this.press = true; if (exc.near !== 'pour') this.press = false;
      loads = this.fillT > 0 && Math.abs(off) < 0.12; pours = exc.near === 'pour' && this.press && exc.out > 0.95;
    }
    // into the drum
    const lid = T?.top?.(), filled = this.fill.update(dt, loads, loads ? { x: D.silo, y: GROUND + 3.65 } : null, lid && { x: lid.x, y: lid.y });
    if (filled) { this.fillT += dt; T.full = Math.max(T.full, 0.02); if ((this.hiss = (this.hiss || 0) - dt) < 0) { this.hiss = 0.1; if (this.kind) this.kind.rattle(w.audio); else w.audio._noise(0.13, 0.07, 500 + this.fillT * 300, 0.8); T.squashV -= 0.25; } if (this.fillT > FILL) { this.fillT = 0; T.full = 1; T.busy = false; w.audio.clank(); w.audio.friend(); this.spray.puff(lid.x, lid.y, 12, 1); } }
    this.lamp.material.emissiveIntensity = this.want === 'load' ? 0.45 + Math.sin(this.t * 5) * 0.35 : 0.2;
    // out of it
    if (pours) this.mx = exc.mouth(); const landed = this.fall.update(dt, pours, pours ? this.mx : null, this.mx && { x: this.mx.x + 0.9, y: this.top });
    if (landed) {
      this.pourT += dt; exc.full = Math.max(0.03, 1 - (this.rows + this.pourT / POUR) / ROWS); if ((this.hiss = (this.hiss || 0) - dt) < 0) { this.hiss = 0.1; if (this.kind) this.kind.rattle(w.audio); else w.audio._noise(0.14, 0.09, 380 + this.rows * 90, 0.7); this.spray.puff(this.mx.x + 0.9, this.top + 0.1, 2, 0.6); }
      if (this.pourT >= POUR) {
        this.pourT = 0; this.press = exc.pouring;
        // one row is not a floor yet: he goes through and is put back. Stood on, it was a pit too deep to jump out of
        if (this.rows) this.level.fillRow(D.c0, D.c1, this.rows, 'G'); this.rows++; w.audio.thunk(); w.shake(0.4);
        if (this.cleared) { exc.full = 0; exc.near = null; this.wet = WET; w.audio.friend(); w.paper(this.mid, GROUND + 1, 50, 1); w.magic.nudge(this.mid, 7, 1); }
      }
    }
    const top = this.rows + (landed ? this.pourT / POUR : 0); this.top += (Math.max(top, this.rows) - this.top) * Math.min(1, dt * 7); this.walk(dt, w); this.lay(landed);
    const k = this.cleared || exc ? 0 : 1; this.say.scale.setScalar(Math.max(0.001, this.say.scale.x + (k - this.say.scale.x) * Math.min(1, dt * 6))); this.say.visible = this.say.scale.x > 0.02; if (!w.reduced) this.arrow.position.y = Math.sin(this.t * 4) * 0.1;
  }

  // soft: every step he takes in it stays there
  walk(dt, w) {
    if (this.wet <= 0) return; this.wet -= dt; const p = w.player, D = this.def;
    if (w.mode !== 'foot' || !p.grounded || w.x < D.c0 + 0.2 || w.x > D.c1 + 0.8 || p.y > GROUND + 0.3) { this.last = -99; return; }
    if (Math.abs(w.x - this.last) < STRIDE) return; const hard = this.last === -99 ? 1.5 : 1; this.last = w.x; this.steps++;
    const c = (w.x - D.c0) / (D.c1 + 1 - D.c0) * this.N; for (let k = 0; k <= this.N; k++) { const d = (k - c) / 12; if (Math.abs(d) < 0.42) this.dent[k] = Math.max(-0.24, this.dent[k] - (Math.abs(d) < 0.2 ? 0.15 * hard : -0.05 * Math.cos((Math.abs(d) - 0.31) * 14))); }
    if (this.kind) { this.kind.rattle(w.audio, 0.05); if (!w.reduced) this.bed.kick(w.x); } else w.audio._noise(0.12, 0.09, 300 + Math.random() * 120, 0.9); this.spray.puff(w.x, GROUND + 0.05, 4, 0.7); this.moved = true;
  }

  lay(landed) {
    this.slab.visible = this.top > 0.02; if (this.bed && this.slab.visible) this.bed.step(1 / 60, this.top, (x) => this.dent[Math.round((x - this.def.c0) * 12)] || 0); if (!this.slab.visible || (this.still === this.top && !this.moved && !landed)) return; this.still = this.top; this.moved = false;
    const p = this.geo.attributes.position, W = this.def.c1 + 1 - this.def.c0, at = this.mx ? (this.mx.x + 0.9 - this.def.c0) / W : 0.2;
    for (const [k, q] of this.ups) { const u = q / this.N, wave = landed ? Math.exp(-((u - at) ** 2) * 60) * 0.3 + Math.sin(u * 22 - this.t * 7) * 0.05 : 0; p.setY(k, Math.max(0.02, this.top + wave + this.dent[q])); }
    p.needsUpdate = true; this.geo.computeVertexNormals(); for (const s of this.stones) s.visible = s.position.y < this.top - 0.15;
  }
  debug() { return { type: 'Road', rows: this.rows, silo: this.def.silo, c0: this.def.c0, wet: this.wet, steps: this.steps, want: this.want }; }
}
export const POURS = { Road };
