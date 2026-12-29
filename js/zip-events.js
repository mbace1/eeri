// EERI: the wire, as it looks and as it runs. The data is js/zip-parts.js.
// Stand under the handle and he has it. Off it goes by itself; jump lets go early.
import * as THREE from 'three';
import { mix, PAL } from './palette.js?v=119';
import { craftMat, craftBox } from './craft.js?v=119';
import { wireAt, HANG } from './zip-parts.js?v=119';

const M = (c, k = 'card') => craftMat(c, k);
const TRIM = { groundworks: '#e8542e', pipeworks: '#2fb4c8', grove: '#e8542e', nightshift: '#ffd23c', farm: '#d8412f', yard: '#e8542e' };
const FLAGS = ['#e8542e', '#ffd23c', '#2fb4c8', '#fff6e4', '#5fae3f'];

export class Zip {
  constructor(scene, level, def) {
    this.def = def; this.level = level; this.t = 0; this.state = 'wait'; this.x = def.x0; this.v = 0; this.goes = 0; this.swing = 0; this.sw = 0;
    const g = this.group = new THREE.Group(); g.name = 'zip'; scene.add(g);
    const night = level.world === 'nightshift', trim = M(TRIM[level.world] || TRIM.groundworks), wood = M(mix(PAL.EARTH[3], PAL.CLOUD, 0.2), 'balsa'), pale = M('#fff6e4');
    const put = (geo, m, x, y, z = 0, into = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; into.add(o); return o; };
    // a post at each end, striped, with its feet on whatever is there
    for (const [x, y, dir] of [[def.x0 - 0.7, def.y0 + 0.35, 1], [def.x1 + 0.9, def.y1 + 0.35, -1]]) {
      const foot = Math.max(0, level.groundTop(x, y - 1.2)), h = y - foot;
      const post = craftBox(0.26, h, 0.26, wood); post.position.set(x, foot + h / 2, -0.5); post.castShadow = true; g.add(post);
      for (let k = 0; k < Math.floor(h / 0.9); k++) { const b = craftBox(0.29, 0.22, 0.29, k % 2 ? pale : trim); b.position.set(x, foot + 0.45 + k * 0.9, -0.5); g.add(b); }
      const arm = craftBox(0.9, 0.2, 0.2, trim); arm.position.set(x + dir * 0.1, y - 0.1, -0.42); g.add(arm);
      const stay = craftBox(0.12, 1.3, 0.12, wood); stay.position.set(x - dir * 0.42, y - 0.8, -0.5); stay.rotation.z = dir * -0.7; g.add(stay);
      put(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 20), pale, x + dir * 0.42, y - 0.33, -0.3).rotation.x = Math.PI / 2;
    }
    const pts = Array.from({ length: 25 }, (_, k) => { const x = def.x0 - 0.3 + (def.x1 - def.x0 + 0.8) * k / 24; return new THREE.Vector3(x, wireAt(def, x), -0.12); });
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 7), M(night ? '#c8d4ea' : '#3a3f4a'), 0, 0);
    // paper flags along it, that flap as he goes by
    this.flags = []; const tri = new THREE.Shape(); tri.moveTo(-0.24, 0); tri.lineTo(0.24, 0); tri.lineTo(0, -0.46); tri.closePath(); const tg = new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: false });
    for (let x = def.x0 + 1.6, k = 0; x < def.x1 - 0.8; x += 1.35, k++) { const f = put(tg, M(FLAGS[k % FLAGS.length], 'felt'), x, wireAt(def, x) - 0.03, -0.26); this.flags.push({ f, x, a: 0, v: 0 }); }
    // the handle: a bottle top on the wire, two straps, and a bar to hold
    const h = this.handle = new THREE.Group(); g.add(h);
    for (const z of [-0.2, -0.04]) { const c = put(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), z < -0.1 ? pale : trim, 0, 0.04, z, h); c.rotation.x = Math.PI / 2; }
    for (const s of [-1, 1]) { const b = craftBox(0.05, 0.36, 0.05, M('#2b2a30')); b.position.set(s * 0.13, -0.16, 0.05); b.rotation.z = s * 0.45; h.add(b); }
    const bar = put(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 12), trim, 0, -0.34, 0.06, h); bar.rotation.z = Math.PI / 2;
    this.place(0);
  }

  drive(p, dt, input) {
    if (this.state !== 'ride') { p.cart = null; return false; }
    const d = this.def, x = this.x, slope = (wireAt(d, x + 0.2) - wireAt(d, x - 0.2)) / 0.4;
    this.rt += dt; this.v = Math.max(3.4, Math.min(12.5, this.v + (-slope * 17 - this.v * 0.18) * dt)); if (d.x1 - x < 2.5) this.v = Math.max(3.4, Math.min(this.v, 4 + (d.x1 - x) * 3));
    this.x = Math.min(d.x1, x + this.v * dt);
    const off = input.take('jump') || input.take('up'), end = this.x >= d.x1;
    p.justLanded = false; p.x = this.x; p.y = wireAt(d, this.x) - HANG; p.vx = this.v; p.vy = 0; p.grounded = false; p.groundedT = 0; p.carrier = null; p.climbing = false; p.falls = 0; p.kid.setFace(1);
    if ((off && this.rt > 0.15) || end) {
      this.state = 'done'; p.cart = null; p.vx = Math.min(this.v, 5.8); p.vy = end ? 4 : 7; p.cutJump = false; p.kid.group.rotation.z = 0; if (off) p.justJumped = true;
      if (end) p.kid.actor?.bounced(); return true;
    }
    const k = p.kid, at = k.at || (k.at = {}), j = Math.max(0, 1 - this.rt / 0.2), e = j * j * (3 - 2 * j), a = this.swing;
    Object.assign(at, { x: p.x, y: p.y, z: 0, vx: this.v, vy: 0, ax: 1, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null });
    k.pose('hang', p.t);
    k.group.position.set(this.x + Math.sin(a) * HANG + this.from[0] * e, wireAt(d, this.x) - Math.cos(a) * HANG + this.from[1] * e, 0.02); k.group.rotation.z = a * (1 - e); k.group.visible = true; k.group.scale.setScalar(p.size || 1);
    const gy = this.level.groundTop(p.x, p.y + 0.1); k.shadow.position.set(p.x, gy + 0.02, 0); k.shadow.visible = gy > 0; k.shadow.scale.setScalar(0.6); k.shadow.material.opacity = 0.14;
    return true;
  }

  place(dt) {
    // he hangs back while it gathers speed, and swings forward when it slows
    const acc = this.state === 'ride' && dt ? (this.v - (this.pv ?? this.v)) / dt : 0; this.pv = this.v;
    this.sw += (-26 * this.swing - 2.6 * this.sw - Math.max(-20, Math.min(20, acc)) * 0.55) * dt; this.swing = Math.max(-0.75, Math.min(0.75, this.swing + this.sw * dt));
    this.handle.position.set(this.x, wireAt(this.def, this.x), 0); this.handle.rotation.z = this.swing;
  }

  update(dt, w) {
    this.t += dt; dt = Math.min(dt, 0.05); const p = w.player, d = this.def;
    if (this.state !== 'ride' && (p.x < d.x0 - 30 || p.x > d.x1 + 30)) return;
    const near = Math.abs(p.x - this.x), hands = wireAt(d, this.x) - HANG;
    if (this.state === 'wait') {
      this.swing += w.reduced ? 0 : Math.sin(this.t * 2) * 0.0006;
      if (w.mode === 'foot' && !p.cart && !p.climbing && p.mercyT <= 0 && near < 0.55 && Math.abs(p.y - hands) < 0.75) {
        this.state = 'ride'; this.goes++; this.rt = 0; this.v = Math.max(3.4, p.vx); this.pv = this.v; p.cart = this; this.from = [p.x - this.x, p.y - hands]; this.hiss = 0; w.audio.clank(); w.audio.found(1);
      }
    } else if (this.state === 'done') {
      // the handle runs back up by itself, for whoever wants another go
      this.v = 0; if (near > 1.2 || this.x < d.x1 - 0.5) this.x = Math.max(d.x0, this.x - dt * 9); if (this.x <= d.x0) this.state = 'wait';
    } else {
      if (p.cart !== this) { this.state = 'done'; } this.hiss -= dt * this.v; if (this.hiss < 0) { this.hiss = 1.1; w.audio._noise(0.12, 0.05 + this.v * 0.004, 1800 + this.v * 160, 3); }
    }
    for (const q of this.flags) {
      if (this.state === 'ride' && Math.abs(q.x - this.x) < 0.5) q.v += this.v * dt * 26;
      q.v += (-70 * q.a - 4 * q.v) * dt; q.a += q.v * dt; q.f.rotation.z = Math.max(-1.3, Math.min(1.3, q.a)) + (w.reduced ? 0 : Math.sin(this.t * 2.3 + q.x) * 0.06);
    }
    this.place(dt);
  }
  debug() { return { type: 'Zip', x: this.x, v: this.v, state: this.state, goes: this.goes }; }
}
export const ZIP = { Zip };
