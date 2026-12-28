// EERI: WHAT IS IN THE DIRT. A heap of earth was a wall with a job printed on it:
// hold a button until it is gone (owner, 2026-12-27: "up and down digging is
// still boring and not as clear"). Now there is something STUCK in every row, and
// he can see it. One bite of the bucket, out it flies, and it lies on the table
// for the rest of the level. Nothing is counted: it is a duck, that is the prize.
import * as THREE from 'three';

const lam = (c, e = 0.16) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
const add = (g, geo, m, x = 0, y = 0, z = 0, r = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = r; g.add(o); return o; };
const ball = (r) => new THREE.SphereGeometry(r, 18, 12), rod = (r, h, s = r) => new THREE.CylinderGeometry(r, s, h, 14), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

const MAKE = [
  // a rubber duck
  (g) => { const y = lam('#ffd02e', 0.3); add(g, ball(0.36), y, 0, -0.08).scale.set(1.2, 0.8, 0.9); add(g, ball(0.24), y, 0.24, 0.27); add(g, new THREE.ConeGeometry(0.1, 0.22, 10), lam('#f5762a'), 0.5, 0.25, 0, -1.57); for (const z of [-0.12, 0.17]) add(g, ball(0.045), lam('#1a1410', 0), 0.35, 0.35, z); add(g, new THREE.ConeGeometry(0.15, 0.3, 10), y, -0.45, 0.08, 0, 0.9); },
  // a bone
  (g) => { const w = lam('#fff6dc', 0.3); add(g, rod(0.1, 0.75), w, 0, 0, 0, 1.57); for (const s of [-1, 1]) for (const k of [-1, 1]) add(g, ball(0.16), w, s * 0.4, k * 0.12); g.rotation.z = 0.4; },
  // a boot
  (g) => { const r = lam('#e23b2e'), k = lam('#2a2018', 0); add(g, rod(0.2, 0.55, 0.19), r, -0.12, 0.17); add(g, ball(0.23), r, 0.13, -0.15).scale.set(1.45, 0.8, 0.9); add(g, box(0.72, 0.09, 0.42), k, 0.06, -0.34); add(g, rod(0.22, 0.09), lam('#ffd02e'), -0.12, 0.45); },
  // an alarm clock
  (g) => { const b = lam('#39a7d8'), y = lam('#ffd02e', 0.3), k = lam('#1a1410', 0); const face = (r, m, z) => { const o = add(g, rod(r, 0.2), m, 0, 0, z); o.rotation.x = 1.57; }; face(0.38, b, 0); face(0.29, lam('#fffaf0', 0.4), 0.03); for (const s of [-1, 1]) { add(g, ball(0.14), y, s * 0.25, 0.38); add(g, rod(0.035, 0.2), k, s * 0.22, -0.4, 0, s * -0.4); } add(g, box(0.05, 0.2, 0.03), k, 0, 0.08, 0.15); add(g, box(0.16, 0.05, 0.03), k, 0.06, 0, 0.15); },
  // somebody's teddy
  (g) => { const c = lam('#b5763c'), p = lam('#f0cf9c'), k = lam('#1a1410', 0); add(g, ball(0.27), c, 0, -0.17); add(g, ball(0.24), c, 0, 0.24); add(g, ball(0.16), p, 0, -0.16, 0.15); add(g, ball(0.1), p, 0, 0.18, 0.18); for (const s of [-1, 1]) { add(g, ball(0.1), c, s * 0.19, 0.43); add(g, ball(0.11), c, s * 0.3, -0.05); add(g, ball(0.12), c, s * 0.17, -0.4, 0.1); add(g, ball(0.035), k, s * 0.09, 0.29, 0.21); } },
  // a crown
  (g) => { const y = lam('#ffc21a', 0.45); add(g, new THREE.CylinderGeometry(0.36, 0.32, 0.26, 20, 1, true), Object.assign(y, { side: THREE.DoubleSide }), 0, -0.1); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.2; add(g, new THREE.ConeGeometry(0.11, 0.3, 8), y, Math.cos(a) * 0.32, 0.13, Math.sin(a) * 0.32); add(g, ball(0.055), lam('#e23b2e', 0.4), Math.cos(a) * 0.33, 0.3, Math.sin(a) * 0.33); } },
  // a fish, or what is left of one
  (g) => { const w = lam('#eaf4f0', 0.3); add(g, rod(0.035, 0.7), w, 0, 0, 0, 1.57); for (let i = 0; i < 4; i++) add(g, box(0.05, 0.42 - i * 0.07, 0.05), w, 0.12 - i * 0.13, 0); add(g, new THREE.ConeGeometry(0.22, 0.34, 3), w, 0.42, 0, 0, -1.57); add(g, ball(0.045), lam('#1a1410', 0), 0.4, 0.05, 0.13); add(g, new THREE.ConeGeometry(0.2, 0.24, 3), w, -0.42, 0, 0, -1.57); },
];

export class Buried {
  /** `rect` is the bank's; `seed` so 1-1 always hides the same three. */
  constructor(parent, rect, seed) {
    this.parent = parent; this.rect = rect; this.t = 0;
    const w = rect.c1 - rect.c0 + 1;
    this.list = Array.from({ length: rect.rows }, (_, r) => {
      const g = new THREE.Group(), k = (seed + r) % MAKE.length; MAKE[k](g); g.name = 'buried';
      const it = { g, r, state: 'in', x: rect.c0 + w * [0.26, 0.7, 0.44, 0.8][r % 4], y: rect.cy0 + r + 0.45, z: 0.86, tilt: r % 2 ? 0.35 : -0.3, vx: 0, vy: 0 };
      g.position.set(it.x, it.y, it.z); g.rotation.z += it.tilt; g.rotation.y = -0.25; it.rest = g.rotation.z - it.tilt; parent.add(g); return it;
    });
  }

  /** The top row has gone: whatever was in it is loose. */
  out(row, away = -1) {
    const it = this.list.find((o) => o.r === row && o.state === 'in'); if (!it) return null;
    Object.assign(it, { state: 'fly', vx: away * (3.2 + row * 2), vy: 11, vz: 0.5, n: 0 }); return it;
  }

  update(dt, armed, reduced) {
    this.t += dt;
    for (const it of this.list) {
      const g = it.g;
      if (it.state === 'in') { g.rotation.z = it.rest + it.tilt + (armed && !reduced ? Math.sin(this.t * 9 + it.r * 2) * 0.13 : 0); continue; }
      if (it.state !== 'fly') continue;
      it.vy -= 24 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.z = Math.min(1.5, it.z + it.vz * dt); g.rotation.z += dt * 8;
      const floor = this.rect.cy0 + 0.36;
      if (it.y < floor && it.vy < 0) { it.y = floor; it.vy *= -0.42; it.vx *= 0.5; if (++it.n > 2) { it.state = 'rest'; g.rotation.z = it.rest; } }
      g.position.set(it.x, it.y, it.z);
    }
  }
}
