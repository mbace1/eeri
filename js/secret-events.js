// EERI: THE HIDDEN ROOMS (js/secret-parts.js has the pictures): a pale one, and he colours it in by floating past.
import * as THREE from 'three';
import { put, block, group, M } from './domino-events.js?v=132';
import { LOOKS } from './star-events.js?v=132';
import { HW } from './star-parts.js?v=132';
import { GROUND } from './parts.js?v=132';
import { PAINT, PAID, WIDE, TALL, LOW } from './secret-parts.js?v=132';

const { sin, PI, max, min, abs, ceil } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean), Z = -1.05, FEW = 9, SCALE = [0, 2, 4, 7, 9];
const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), e3 = new THREE.Euler(), col = new THREE.Color(), cream = new THREE.Color('#eadfc8'), dusk = new THREE.Color('#414c86');

export class Picture {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x + WIDE / 2, t: 0, done: 0, full: 0, dance: 0, rang: 0 }); const night = level.world === 'nightshift', wood = M('#c98f52', 'balsa');
    const g = this.group = group(scene, this.x, GROUND + LOW + TALL / 2, Z); g.name = 'picture'; const W = WIDE + 1.2, T = TALL + 1.2, paper = night ? new THREE.MeshBasicMaterial({ color: '#2a3263' }) : new THREE.MeshLambertMaterial({ color: '#fff6e2' }); block(g, W, T, 0.1, 0, 0, -0.12, paper);
    for (const s of [-1, 1]) { block(g, 0.42, T + 0.5, 0.3, s * W / 2, 0, 0, wood); block(g, W + 0.9, 0.42, 0.34, 0, s * T / 2, 0.02, wood); block(g, 0.05, 9, 0.05, s * W * 0.36, T / 2 + 4.5, 0, M('#efe4c4')); }
    const face = night ? new THREE.MeshBasicMaterial({ color: '#ffffff' }) : new THREE.MeshLambertMaterial({ color: '#ffffff' }); const box = new THREE.BoxGeometry(0.93, 0.93, 0.16); this.mesh = put(g, new THREE.InstancedMesh(box, face, def.cells.length), 0, 0, 0.06); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
    this.cells = def.cells.map(([x, y, c], i) => { const to = new THREE.Color(PAINT[c]), from = (night ? dusk : cream).clone().lerp(to, 0.2); this.mesh.setColorAt(i, from); return { x, y, dx: x - this.x, dy: y - g.position.y, from, to, on: false, u: 0 }; }); this.lay(true);
    this.list = def.steps.map(([x, y], k) => { const o = group(scene, x, y, -0.05), hw = HW[def.look]; LOOKS[def.look](o, hw, k); const q = { o, x, y, base: y, vx: 0, vy: 0, dip: 0, dv: 0, had: [], top() { return this.y; }, overlaps: (px, phw) => abs(px - x) < hw + phw * 0.6 }; level.platforms.push(q); return q; });
  }

  lay(all) {
    let any = false; this.cells.forEach((c, i) => {
      if (!all && !c.stir && !this.dance) return; any = true; const k = c.stir ? sin(c.u * PI) : 0, turn = this.dance ? sin(this.t * 5 - c.dx * 0.5) * 0.12 * this.sway : 0;
      this.mesh.setMatrixAt(i, m4.compose(v3.set(c.dx, c.dy + (this.dance ? sin(this.t * 5 - c.dx * 0.5) * 0.13 * this.sway : 0), k * 0.55 + (c.on ? 0.05 : 0)), q4.setFromEuler(e3.set(0, k * 1.5, turn)), s3.setScalar(1 + k * 0.25 + (c.beg || 0))));
    }); if (any) this.mesh.instanceMatrix.needsUpdate = true;
  }

  paint(c, w) {
    c.on = true; this.done++; c.stir = true; c.u = 0; if (this.t - this.rang > 0.055) { this.rang = this.t; const k = this.done % 15; w.audio._blip(330 * 2 ** ((SCALE[k % 5] + 12 * Math.floor(k / 5)) / 12), 0.12, 'triangle', 0.1, 1); }
    if (this.done === this.cells.length) { this.full = 1; this.dance = 1; this.sway = 1; w.audio.found(3); w.audio.friend?.(); w.gift?.(PAID); w.shake?.(0.3); for (let k = 0; k < 6; k++) w.paper?.(this.def.x + 1 + k * 2.8, GROUND + 9 + (k % 2) * 2, 34, 1.1); w.magic.burst(this.x, GROUND + 8, 50, 1.2); w.pictured?.(this.def.k); }
  }

  update(dt, w) {
    this.t += dt; const near = abs(w.x - this.x) < 26, still = w.reduced; if (!near) return;
    if (!this.full) for (const p of them(w)) if (abs(p.x - this.x) < WIDE / 2 + 2) for (const c of this.cells) if (!c.on && abs(c.x - p.x) < 1.05 && c.y > p.y - 0.5 && c.y < p.y + 2.1) this.paint(c, w);
    if (this.said !== this.done) { this.said = this.done; w.turned?.(); }
    let tint = false; const left = this.cells.length - this.done; this.cells.forEach((c, i) => {
      if (c.stir) { c.u = min(1, c.u + dt * (still ? 9 : 3.4)); this.mesh.setColorAt(i, col.copy(c.from).lerp(c.to, min(1, c.u * 1.7))); tint = true; if (c.u >= 1) { c.last = c.stir; c.stir = false; c.end = true; } }
      // the last few wave to him
      if (!c.on && left <= FEW) { c.beg = still ? 0.1 : 0.12 + sin(this.t * 6 + i) * 0.12; c.beg2 = true; } else if (c.beg) c.beg = 0;
    }); if (tint) this.mesh.instanceColor.needsUpdate = true;
    if (this.dance) { this.sway = still ? 0 : max(0.35, this.sway - dt * 0.12); this.group.rotation.z = sin(this.t * 2.6) * 0.012 * this.sway; }
    this.lay(left <= FEW || this.cells.some((c) => c.end)); for (const c of this.cells) c.end = false;
    const h = min(dt, 0.03); for (const q of this.list) { them(w).forEach((p, i) => { const on = p.carrier === q; if (on && !q.had[i]) { q.dv = -1.8; w.audio._blip(196, 0.1, 'triangle', 0.1, 0.8); } q.had[i] = on; }); q.dv += (-130 * q.dip - 10 * q.dv) * h; q.dip = clamp(q.dip + q.dv * h, -0.2, 0.08); q.y = q.base + q.dip; q.o.position.y = q.y; }
  }

  debug() { return { type: 'Picture', x: this.x, how: this.def.how, done: this.done, of: this.cells.length, full: this.full, left: this.cells.filter((c) => !c.on).slice(0, 12).map((c) => [c.x, c.y]) }; }
}
export const HIDDEN = { Picture };
