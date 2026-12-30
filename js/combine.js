// EERI: THE COMBINE HARVESTER, World 5's own ride. The verb is to HARVEST.
//
// Drive into the wheat and the red reel eats it; what it eats goes up in the box behind
// the cab, where he can see it. At the end of the field there is an empty bin in the
// road. The spout swings out by itself, Ⓐ lets the grain go, and the bin is the road.
//
// The field is worth something on foot as well: it is taller than he is, it parts for
// him, and it closes behind.
import * as THREE from 'three';
import { arrowCard } from './gizmos.js?v=126';
import { craftMat, craftBox } from './craft.js?v=126';
import { Truck } from './picker.js?v=126';
import { Puppet } from './farm-cast.js?v=126';
import { Fluff, bit } from './farm-events.js?v=126';
import { FIELDS } from './harvest-kinds.js?v=126';
import { GROUND } from './parts.js?v=126';

const ROWS = GROUND, POUR = 0.8, REEL = 2.4;
export class Combine extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 2.55; this.h = 3.6; this.full = 0; this.show = 0; this.out = 0; this.pouring = false; this.near = false; this.shadow.scale.set(3, 1, 0.85);
  }
  doze() {}
  /** where the grain leaves the spout, once it is out */
  mouth() { const [x, y] = this.suit.mouth; return { x: this.x + x, y: this.y + y * this.group.scale.y }; }
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls; const A = this.suit;
    this.roll(dt, controls ? controls.drive : 0); this.animate(dt, this.vx, Infinity, 2.7);
    for (const w of this.n.wheels.children) w.rotation.z -= this.vx * dt / w.userData.r;
    this.spin = (this.spin || 0) + ((this.manned ? 2.2 + Math.abs(this.vx) * 1.3 : 0) - (this.spin || 0)) * Math.min(1, 3 * dt); A.reel.rotation.z -= this.spin * dt;
    this.show += (this.full - this.show) * Math.min(1, 5 * dt); A.tank.scale.setScalar(Math.max(0.01, 0.35 + 0.65 * this.show)); A.tank.visible = this.show > 0.03; A.tank.position.y += ((3.02 - (1 - this.show) * 0.55) - A.tank.position.y) * Math.min(1, 8 * dt);
    const to = this.manned && this.near ? 1 : 0; this.out += Math.sign(to - this.out) * Math.min(Math.abs(to - this.out), dt * 1.5);
    const e = this.out * this.out * (3 - 2 * this.out); A.spout.rotation.y = -Math.PI * e;
  }
}

// one stalk, one tile tall: a stem, a leaf, and an ear of fat grains
function stalkGeo(ear = true, how) {
  const P = [], C = [], N = [], c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1);
  const add = (g, col, x, y, turn, sx, sy, sz) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(m.compose(new THREE.Vector3(x, y, 0), q.setFromAxisAngle(z, turn), new THREE.Vector3(sx, sy, sz))); g.computeVertexNormals(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); };
  if (how) FIELDS[how].geo(add, ear); else add(new THREE.CylinderGeometry(1, 1.2, 1, 5, 1, true), '#b98f35', 0, ear ? 0.4 : 0.5, 0, 0.022, ear ? 0.8 : 1, 0.022);
  if (ear && !how) {
    add(new THREE.CircleGeometry(1, 8), '#a9a344', 0.1, 0.36, 0.95, 0.15, 0.026, 1);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) add(new THREE.OctahedronGeometry(1, 1), k % 2 ? '#f7cf5a' : '#eeb93c', s * 0.05, 0.74 + k * 0.056, s * -0.42, 0.045, 0.052, 0.07);
    add(new THREE.OctahedronGeometry(1, 1), '#ffe08a', 0, 0.975, 0, 0.04, 0.052, 0.06);
  }
  const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); return g;
}

export class Harvest {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.t = 0; this.cut = 0; this.rows = 0; this.top = 0; this.pourT = 0; this.flow = [0, 0]; this.quiet = 0;
    const g = this.group = new THREE.Group(); g.name = 'harvest'; scene.add(g); this.reap = def.c0 !== undefined;
    // ---- the field
    const S = this.stalks = [], rnd = (k) => { const v = Math.sin(k * 91.7 + def.w0) * 4375.5; return v - Math.floor(v); };
    const F = this.kind = FIELDS[def.how]; (F?.rows || [[-0.95, 2.5, 0.27], [-0.5, 2.25, 0.29], [0.72, 0.85, 0.6]]).forEach(([z, h, step], r) => { for (let x = def.w0 + r * 0.13, k = r * 500; x < def.w1 + 1; x += step, k++) S.push({ x: x + (rnd(k) - 0.5) * 0.2, z: z + (rnd(k + 7) - 0.5) * 0.22, h: h * (0.88 + rnd(k + 3) * 0.2), a: 0, v: 0, p: rnd(k + 1) * 6, c: -1 }); });
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    this.mesh = new THREE.InstancedMesh(stalkGeo(true, def.how), mat, S.length); this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.mesh.userData.noShadow = true; g.add(this.mesh);
    const stub = new THREE.InstancedMesh(stalkGeo(false, def.how), mat, S.length), m = this.m = new THREE.Matrix4(), tint = new THREE.Color(); stub.frustumCulled = false; stub.userData.noShadow = true; g.add(stub);
    S.forEach((s, k) => { stub.setMatrixAt(k, m.makeScale(1.7, 0.2 + rnd(k) * 0.12, 1.7).setPosition(s.x, GROUND, s.z)); this.mesh.setColorAt(k, tint.setScalar(s.z < -0.7 ? 0.8 : 0.92 + rnd(k + 9) * 0.12)); this.lay(k, s); });
    this.straw = new Fluff(scene, bit(new THREE.PlaneGeometry(0.36, 0.06), F?.bits || ['#f7cf5a', '#e0a733', '#fff0b0']), 60);
    if (this.reap) this.bin(g, def);
  }

  // ---- the bin: boards round an empty hole, and a hen asleep at the bottom of it
  bin(g, { c0, c1 }) {
    const W = c1 + 1 - c0, mid = this.mid = c0 + W / 2, wood = [craftMat('#a86d3a', 'timber'), craftMat('#8f5930', 'timber'), craftMat('#b87b45', 'timber')];
    const box = (w, h, d, m, x, y, z) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; };
    for (let k = 0; k < 10; k++) box(W / 10 - 0.03, GROUND + 0.35, 0.12, wood[k % 3], c0 + (k + 0.5) * W / 10, (GROUND + 0.35) / 2, -0.92);
    for (const x of [c0 + 0.08, c1 + 0.92]) { box(0.2, GROUND + 0.55, 0.24, wood[1], x, (GROUND + 0.55) / 2, -0.9); box(0.16, GROUND - 0.05, 1.7, wood[0], x, (GROUND - 0.05) / 2, -0.05); }
    const gold = craftMat('#ecb63a', 'felt'), it = this.grain = new THREE.Group(); g.add(it); it.visible = false;
    this.body = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 1, 1.7), gold); it.add(this.body); this.body.receiveShadow = true;
    this.mound = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 10, 0, Math.PI * 2, 0, Math.PI / 2), gold); this.mound.receiveShadow = true; it.add(this.mound);
    // every grain is a grain: they sit on the face of it and go up with it
    const seed = new THREE.OctahedronGeometry(1, 1), n = 260, q = this.seeds = new THREE.InstancedMesh(seed, new THREE.MeshLambertMaterial({ color: '#ffffff' }), n), m = this.m, c = new THREE.Color(), e = new THREE.Euler();
    for (let k = 0; k < n; k++) { const u = (k * 0.618034) % 1, v = (k * 0.7548777) % 1, top = k % 4 === 0; m.makeRotationFromEuler(e.set(0, 0, k * 2.4)).scale(new THREE.Vector3(0.075, 0.13, 0.06)); m.setPosition(c0 + 0.25 + u * (W - 0.5), top ? 0.02 : -0.12 - v * (GROUND - 0.2), top ? -0.6 + v * 1.4 : 0.86); q.setMatrixAt(k, m); q.setColorAt(k, c.set(['#ffdf7e', '#d9992a', '#f7cb52', '#fff0b4'][k % 4])); }
    q.frustumCulled = false; q.userData.noShadow = true; it.add(q);
    q.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vH = ( modelMatrix * instanceMatrix * vec4( position, 1.0 ) ).y;').replace('void main() {', 'varying float vH;\nvoid main() {'); sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vH;\nvoid main() {\n if ( vH < 0.02 ) discard;'); };
    // what comes out of the spout: a band of gold with grains in it
    const K = this.K = 16, geo = this.band = new THREE.BufferGeometry(), ix = []; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((K + 1) * 6), 3)); for (let k = 0; k < K; k++) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(ix);
    this.stream = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#f0bd45', side: THREE.DoubleSide })); this.stream.frustumCulled = false; this.stream.userData.noShadow = true; g.add(this.stream); this.stream.visible = false;
    this.fall = new THREE.InstancedMesh(seed, new THREE.MeshLambertMaterial({ color: '#ffe28a' }), 54); this.fall.frustumCulled = false; this.fall.userData.noShadow = true; this.fall.visible = false; g.add(this.fall);
    // …and over the empty bin a sign: an ear of wheat, and which way it goes
    const s = this.say = new THREE.Group(); s.position.set(mid, GROUND + 4.5, -0.7); g.add(s);
    const disc = (r, c, z) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 30), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); o.position.z = z; s.add(o); };
    disc(1.02, '#8f5930', 0); disc(0.92, '#fff3cf', 0.02);
    for (const [x, r] of [[-0.42, 0.22], [-0.12, 0], [-0.7, 0.42]]) { const e = new THREE.Mesh(stalkGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); e.scale.setScalar(1.15); e.position.set(x + 0.12, -0.62, 0.06); e.rotation.z = r; s.add(e); }
    const down = arrowCard(0.95, '#e8922a', '#7a3f12'); down.rotation.z = Math.PI; down.position.set(0.42, 0, 0.1); s.add(down); this.arrow = down;
    this.hen = new Puppet('hen', 1.05); this.hen.g.position.set(mid - 1.2, 0, -0.35); g.add(this.hen.g); this.hen.g.scale.x = -1;
  }

  lay(k, s) {
    const c = Math.cos(s.a), n = Math.sin(s.a), e = this.m.elements, h = s.h; const wide = this.kind ? h * this.kind.wide : 1.25; let x = s.x, y = GROUND, q = h, w = wide;
    if (s.c >= 0) { const u = Math.min(1, s.c / 0.34); q = h * (1 - u); w = wide * (1 - u); x -= u * 0.5; y += Math.sin(u * 2.6) * 0.5; }
    e[0] = c * w; e[1] = n * w; e[2] = 0; e[3] = 0; e[4] = -n * q; e[5] = c * q; e[6] = 0; e[7] = 0; e[8] = 0; e[9] = 0; e[10] = w; e[11] = 0; e[12] = x; e[13] = y; e[14] = s.z; e[15] = 1; this.mesh.setMatrixAt(k, this.m);
  }

  get cleared() { return this.rows >= ROWS; }
  update(dt, w) {
    const D = this.def, X = w.x, end = D.c1 ?? D.w1; if (X < D.w0 - 26 || X > end + 26) return;
    if (this.say) { const k = this.cleared ? 0 : 1; this.say.scale.setScalar(Math.max(0.001, this.say.scale.x + (k - this.say.scale.x) * Math.min(1, dt * 6))); this.say.visible = this.say.scale.x > 0.02; if (!w.reduced) this.arrow.position.y = Math.sin(this.t * 4) * 0.12; }
    this.t += dt; const T = this.t, exc = w.exc?.suit?.reel ? w.exc : null, on = exc && w.riding && this.reap, hx = on ? exc.x + REEL : -99, step = Math.min(dt, 0.03), foot = w.mode === 'foot' && w.y < GROUND + 1.6; let fresh = 0;
    this.stalks.forEach((s, k) => {
      if (s.c > 0.4) return;
      if (s.c >= 0) { s.c += dt; s.a += dt * 5; this.lay(k, s); return; }
      if (on && s.x < hx && s.x > exc.x - 3) { s.c = 0; this.cut++; fresh++; return; }
      const d = s.x - X, near = foot && Math.abs(d) < 1 ? (1 - Math.abs(d)) * (d < 0 ? 0.62 : -0.62) : on && s.x - hx < 0.9 ? 0.4 * (0.9 - s.x + hx) : 0;
      const to = near + (w.reduced ? 0 : Math.sin(T * 1.5 + s.x * 0.55 + s.p * 0.2) * 0.055 + Math.sin(T * 3.7 + s.p) * 0.015);
      s.v += ((to - s.a) * 80 - s.v * 9) * step; s.a += s.v * step; this.lay(k, s);
    });
    this.mesh.instanceMatrix.needsUpdate = true; this.straw.update(dt); this.quiet -= dt;
    if (fresh) { exc.full = Math.min(1, this.cut / this.stalks.length * 1.04) * (1 - this.rows / ROWS); this.straw.puff(hx, GROUND + 1.1, 1, 0.8); if (fresh % 2) this.straw.puff(exc.x - 2.5, GROUND + 1.4, 1, 0.7); if (this.quiet < 0) { this.quiet = 0.11; w.audio._noise(0.13, 0.07, 1500 + (this.cut % 5) * 260, 1.4); } }
    else if (foot && this.quiet < 0 && Math.abs(w.player.vx) > 1.5 && X > D.w0 && X < D.w1 + 1 && this.stalks.some((s) => s.c < 0 && Math.abs(s.x - X) < 0.5)) { this.quiet = 0.17; w.audio._noise(0.12, 0.03, 2100 + Math.random() * 700, 1.2); }
    if (this.reap) this.pour(dt, w, on ? exc : null);
  }

  pour(dt, w, exc) {
    const D = this.def, near = !!exc && !this.cleared && exc.x + exc.hw > D.c0 - 2.4 && exc.x < D.c0; if (exc) exc.near = near;
    if (near && this.pourT === 0 && this.cut > this.stalks.length * 0.8) exc.full = Math.max(exc.full, (ROWS - this.rows) / ROWS);       // never short of it, whatever happened on the way
    if (!near) this.want = false; else if (exc.pouring) this.want = true;      // a press is a whole layer of it, however short the press
    const go = near && this.want && exc.out > 0.92 && exc.full > 0.02, F = this.flow;
    if (go) { F[0] = 0; F[1] = Math.min(1, F[1] + dt * 3.4); } else if (F[1] > 0) { F[0] += dt * 3.4; if (F[0] >= 1) F[0] = F[1] = 0; }
    if (go && F[1] === 1) {
      this.pourT += dt; exc.full = Math.max(0.03, exc.full - dt / POUR / ROWS); if ((this.hiss = (this.hiss || 0) - dt) < 0) { this.hiss = 0.09; w.audio._noise(0.12, 0.08, 1300 + this.rows * 260, 1); }
      if (this.pourT >= POUR) {
        this.pourT = 0; this.want = exc.pouring; this.level.fillRow(D.c0, D.c1, this.rows, 'G'); this.rows++; this.hen.talk = 0.8; this.hen.squash(5); w.audio.cluck(); w.audio.thunk(); w.shake(0.4);
        exc.full = Math.max(exc.full, (ROWS - this.rows) / ROWS);       // there is always enough of it
        if (this.cleared) { exc.full = 0; w.audio.friend(); w.paper(this.mid, GROUND + 1, 50, 1); w.magic.nudge(this.mid, 7, 1); this.straw.puff(this.mid, GROUND, 24, 1.4); }
      }
    }
    const top = this.rows + (go ? this.pourT / POUR : 0); this.top += (Math.max(top, this.rows) - this.top) * Math.min(1, dt * 7);
    this.grain.visible = this.top > 0.02; if (this.grain.visible) {
      const H = Math.max(0.03, this.top - 0.05), k = 0.3 * Math.min(1, this.top) * (this.cleared ? 0.25 : 1), W = D.c1 + 1 - D.c0; this.body.scale.y = H; this.body.position.set(this.mid, H / 2, -0.05); this.mound.scale.set(W / 2 - 0.15, k, 0.82); this.mound.position.set(this.mid, H - 0.01, -0.05); this.seeds.position.y = H;
    }
    const h = this.hen; h.g.position.y = this.top + 0.02; h.g.position.x = this.mid - 1.2; h.update(dt, { asleep: this.rows === 0 && !go, still: w.reduced });
    // the grain in the air
    const seen = F[1] > F[0]; this.stream.visible = this.fall.visible = seen; if (!seen || !(exc || this.last)) return;
    if (exc) this.last = exc.mouth(); const a = this.last, bx = this.mid, by = this.top, P = this.band.attributes.position, at = (u) => [a.x + (bx - a.x) * u, a.y + (by - a.y) * u * u + Math.sin(u * Math.PI) * 0.35];
    for (let k = 0; k <= this.K; k++) { const u = F[0] + (F[1] - F[0]) * k / this.K, [x, y] = at(u), t = 0.15 + u * 0.16 + Math.sin(u * 17 - this.t * 26) * 0.03; P.setXYZ(k * 2, x + t * (0.35 + u), y + t * (1 - u), 0.2); P.setXYZ(k * 2 + 1, x - t * (0.35 + u), y - t * (1 - u), 0.2); }
    P.needsUpdate = true; const m = this.m, e = m.elements;
    for (let k = 0; k < 54; k++) { const u = (k / 54 + this.t * 1.7) % 1, [x, y] = at(u), s = u < F[0] || u > F[1] ? 0 : 0.07 + (k % 3) * 0.02, j = Math.sin(k * 37) * (0.14 + u * 0.24); e.fill(0); e[0] = s; e[5] = s * 1.5; e[10] = s; e[12] = x + j; e[13] = y + Math.cos(k * 53) * 0.12; e[14] = 0.3 + (k % 4) * 0.07; e[15] = 1; this.fall.setMatrixAt(k, m); }
    this.fall.instanceMatrix.needsUpdate = true;
  }
  debug() { return { type: 'Harvest', of: this.stalks.length, cut: this.cut, rows: this.rows, bin: this.def.c0 }; }
}
export const REAP = { Harvest };
