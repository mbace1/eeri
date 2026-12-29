// EERI: WHAT THERE IS TO THROW AT. A saucepan lid painted as a bullseye hangs on
// a string, and a net of bolts hangs over the way on. Ring one and down comes
// the other. The ball itself is his (js/ball.js).
import * as THREE from 'three';
import { R } from './ball.js?v=117';

const lam = (c, e = 0.1) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };


export class Toss {
  constructor(group, level, def) { this.def = def; this.t = 0; this.hang(group, def.gong, def.net); }

  hang(group, { x, y }, { c0, c1 }) {
    const lid = this.lid = new THREE.Group(); lid.position.set(x, y + 1.1, -0.1); lid.name = 'ball:lid';
    const face = new THREE.Group(); face.position.y = -1.1; lid.add(face);
    const disc = (r, c, z, e) => { const m = mesh(new THREE.CylinderGeometry(r, r, 0.1, 32), lam(c, e), 0, 0, z); m.rotation.x = Math.PI / 2; face.add(m); };
    disc(0.86, '#8d99a6', 0); disc(0.76, '#e23b2e', 0.03, 0.25); disc(0.52, '#fff8e6', 0.05, 0.25); disc(0.27, '#e23b2e', 0.07, 0.3);
    face.rotation.y = -0.35;
    const string = lam('#f3e2b8'), cord = (px, py, h) => mesh(new THREE.CylinderGeometry(0.028, 0.028, h, 6), string, px, py + h / 2);
    lid.add(cord(0, -0.3, 14));
    group.add(lid);
    // the net: a hammock of string, slung over the way on
    const net = this.net = new THREE.Group(), w = (c1 - c0 + 1) / 2 + 0.25; net.position.set((c0 + c1 + 1) / 2, y + 2.6, -0.15); net.name = 'ball:net';
    const sag = (u) => -0.95 * (1 - u * u);
    for (const z of [-0.45, 0, 0.45]) net.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-1, -0.6, 0, 0.6, 1].map((u) => new THREE.Vector3(u * w, sag(u) + Math.abs(z) * 0.7, z))), 20, 0.035, 5), string));
    for (let u = -0.8; u < 0.9; u += 0.2) net.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.45, 0, 0.45].map((z) => new THREE.Vector3(u * w, sag(u) + Math.abs(z) * 0.7, z))), 6, 0.028, 4), string));
    for (const s of [-1, 1]) net.add(cord(s * w, 0, 14));
    group.add(net); this.nw = w; this.sag = sag; this.swing = 0; this.sv = 0;
  }

  /** The bolts that belong to it go up into the net. */
  stock(bolts) {
    if (!this.net) return;
    const { c0, c1 } = this.def.net;
    this.held = bolts.filter((b) => b.position.x > c0 && b.position.x < c1 + 1);
    this.held.forEach((b, k) => {
      const u = this.held.length < 2 ? 0 : (k / (this.held.length - 1) - 0.5) * 1.3;
      b.netted = true; b.nx = b.position.x; b.position.set(this.net.position.x + u * this.nw, this.net.position.y + this.sag(u) + 0.42, -0.1); b.rotation.z = u;
    });
  }

  /** what the throw is aimed at, while it is still worth hitting */
  get aim() { return this.rung ? null : this.def.gong; }

  update(dt, w) {
    this.t += dt;
    this.sv += (-60 * this.swing - 2.2 * this.sv) * dt; this.swing += this.sv * dt;
    this.lid.rotation.z = w.reduced ? 0 : this.swing + (this.rung ? 0 : Math.sin(this.t * 1.7) * 0.05);
    const b = w.toy, L = this.def.gong;
    if (!this.rung && b?.flying && Math.hypot(b.x - L.x, b.y + R - L.y) < 1.05) {
      this.rung = true; this.ft = 0; this.sv = Math.sign(b.vx || 1) * 9; b.knock();
      w.audio.gong(); w.shake(0.7); w.paper(L.x, L.y, 70, 1); w.magic.nudge(L.x, 9, 0.8, 0.04);
    }
    if (this.rung) this.spill(dt, w);
  }

  debug() { return { kind: 'toss', x: this.def.gong.x, rung: !!this.rung }; }

  // the net lets go at one end, and down they all come, one after the other
  spill(dt, w) {
    this.ft += dt;
    if (this.net.visible) {
      const k = Math.min(1, this.ft * 2.6); this.net.rotation.z = k * k * 1.5; this.net.position.y += dt * k * 9;
      if (this.ft > 1) this.net.visible = false;
    }
    (this.held || []).forEach((b, k) => {
      const u = this.ft - 0.12 - k * 0.07; if (!b.netted || u < 0) return;
      b.fv = (b.fv ?? 0) - 26 * dt; b.position.y += b.fv * dt; b.rotation.y += dt * 9;
      b.position.x += (b.nx - b.position.x) * Math.min(1, dt * 7); b.position.z *= 1 - Math.min(1, dt * 6); b.rotation.z *= 0.9;
      if (b.position.y < b.baseY) { b.position.y = b.baseY; if (b.fv < -6) { b.fv *= -0.45; w.audio.bolt(k); } else { b.netted = false; b.position.x = b.nx; b.position.z = 0; b.rotation.z = 0; } }
    });
  }
}
export const PLAY = { Toss };
