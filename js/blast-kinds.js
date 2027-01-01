// EERI: WHAT ELSE COMES DOWN IN THE YARD. 6-1 has the old block (js/blast-events.js). The jumps, the count and the
// stair that is left are the same; what falls, and how, is not:
//   chimney  five rings of brick, still smoking. It goes over like a tower of building blocks, a ring at a time
//   castle   a bouncy castle. He jumps the plug out of it, and it sighs, sags and lies down
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M } from './domino-events.js?v=144';
import { cushion } from './farm-kinds.js?v=144';
import { BLAST } from './blast-parts.js?v=144';

const { sin, cos, PI, max, min, abs, random } = Math, still = (o) => { o.userData.noShadow = true; return o; };
const lamp = (g, x, y, z) => { const m = new THREE.MeshLambertMaterial({ color: '#8c8478', emissive: '#ff5a2e', emissiveIntensity: 0 }); still(put(g, new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), m), x, y, z)); return m; };

export const RAZE = {
  chimney: () => {
    const wide = (k) => 4.5 - k * 0.32, brick = [M('#d9694a'), M('#c9583d')], cream = M('#fff3da'), red = M('#e2503f'), joint = M('#f0b48c'), steel = M('#8d949c'), dark = M('#4a4f66'); let puffT = 0;
    return { wide, grav: 17, squash: 5, gap: 0.16, bits: ['#d9694a', '#c9583d', '#f0b48c', '#fff3da'], dust: ['#fff3da', '#e8d6c6', '#d8c4b6'],
      floor(g, k, h) {
        const r = wide(k) / 2, z = 1.15 / r, b = group(g); b.scale.z = z; cyl(b, r - 0.12, r, h - 0.1, 0, (h - 0.1) / 2, 0, k % 2 ? cream : brick[0], 36); cyl(b, r + 0.06, r + 0.06, 0.22, 0, h - 0.11, 0, k % 2 ? red : joint, 36); if (!k) cyl(b, r + 0.2, r + 0.3, 0.3, 0, 0.15, 0, dark, 36);
        // the bricks stand out of the paper a little, all round the front
        if (k % 2 === 0) for (let row = 0; row < 5; row++) for (let q = 0; q < 9; q++) { const a = -1.25 + (q + (row % 2) * 0.5) * 0.29; if (a > 1.3) continue; const y = 0.32 + row * 0.35, R = r - 0.1 * y / h + 0.015, o = still(block(b, R * 0.25, 0.26, 0.07 / z, sin(a) * R, y, cos(a) * R, (q * 3 + row * 5) % 4 ? brick[1] : joint)); o.rotation.y = a; }
        else { still(cyl(b, r - 0.01, r + 0.01, 0.5, 0, 1.0, 0, red, 36)); }
        for (const y of [0.45, 0.95, 1.45]) { const o = still(block(g, 0.46, 0.08, 0.1, -r * 0.42, y + 0.1, 1.15 * 0.93 + 0.1, steel)); void o; }
        if (!k) { still(block(g, 1.1, 1.2, 0.12, r * 0.25, 0.62, 1.16, dark)); still(cyl(g, 0.55, 0.55, 0.12, r * 0.25, 1.22, 1.16, dark).rotateX(PI / 2)); for (const x of [-0.26, 0, 0.26]) still(block(g, 0.09, 1.1, 0.06, r * 0.25 + x, 0.62, 1.25, steel)); }
        return [group(g, 0, 1.0, 1.25)].map((o) => { for (const s of [-1, 0, 1]) still(block(o, 0.5, 0.2, 0.1, r * 0.25 + s * 0.52, 0.55, 0, s ? M('#f6c445') : dark)); return o; });
      },
      hat(o) { const r = wide(4) / 2; const b = group(o); b.scale.z = 1.15 / r; cyl(b, r + 0.18, r - 0.02, 0.42, 0, 0.2, 0, dark, 36); cyl(b, r - 0.18, r - 0.18, 0.06, 0, 0.42, 0, M('#2b2f3f'), 36); },
      // a great mushroom of a button, in a striped collar
      box(p, cap) { cyl(p, 0.95, 1.05, 0.5, 0, 0.25, 0, dark, 28); for (let k = 0; k < 9; k++) { const a = -1.3 + k * 0.325, o = still(block(p, 0.2, 0.34, 0.06, sin(a) * 1.0, 0.27, cos(a) * 1.0, M(k % 2 ? '#4a4f66' : '#f6c445'), 0.3)); o.rotation.y = a; } const rod = group(p); cyl(rod, 0.3, 0.3, 0.5, 0, 0.7, 0, M('#d9d2c4')); const top = put(rod, new THREE.Mesh(new THREE.SphereGeometry(0.9, 28, 12, 0, PI * 2, 0, PI / 2), red), 0, cap - 0.42, 0); top.scale.y = 0.46; cyl(rod, 0.9, 0.84, 0.12, 0, cap - 0.47, 0, red, 28); return { rod, lamps: [-0.55, 0, 0.55].map((x) => lamp(p, x, 0.62, 0.78)) }; },
      idle(b, dt, near) { if (!near || (puffT -= dt) > 0) return; puffT = 0.42; const f = b.floors[4]; b.puff(f.home.x + (random() - 0.5), f.y + BLAST.tall + 0.7, 0.75 + random() * 0.35, 0.5); Object.assign(b.dust[(b.m + 33) % 34], { vy: 1.5, life: 2.2 }); },
      pop(b, f, w) { w.audio.knock?.(); w.audio._blip(160 + f.k * 34, 0.14, 'square', 0.12, 0.7); },
      /** over it goes: out to its place while it falls, and once round on the way */
      pose(f, e, b) { const q = f.home.y - f.rest.y < 0.1 ? min(1, b.state === 'fall' || b.state === 'down' ? e : 0) : min(1, max(0, (f.home.y - f.y) / (f.home.y - f.rest.y))), a = f.k ? -PI * 2 * q : 0, h = BLAST.tall * (1 - 0.64 * e) / 2, x = f.home.x + (f.rest.x - f.home.x) * q; f.g.rotation.z = a + (f.wob || 0); f.g.position.x = x + sin(a) * h; f.g.position.y = f.y + (1 - cos(a)) * h; },
      land(f, w) { w.audio._blip(196 - f.k * 12, 0.2, 'triangle', 0.2, 0.8); } };
  },
  castle: () => {
    const COL = ['#e2503f', '#f6c445', '#3f9fd0', '#f6c445', '#e2503f'], cream = M('#fff3da', 'felt'), teal = M('#3fa98c', 'felt'), dark = M('#4a4f66'), net = M('#8a5f3c'); let plug = null, fly = null, t = 0;
    return { wide: () => BLAST.wide, grav: 8, squash: 3, gap: 0.12, soft: true, bits: ['#e2503f', '#f6c445', '#3f9fd0', '#3fa98c'], dust: ['#ffffff', '#fff6e2', '#eaf6fb'],
      floor(g, k, h) {
        const W = BLAST.wide, c = M(COL[k], 'felt'), d = M(COL[(k + 2) % 5], 'felt'), puffy = (x, y, z, sx, sy, sz, m) => { const o = put(g, new THREE.Mesh(cushion(), m), x, y, z); o.scale.set(sx, sy, sz); return o; };
        puffy(0, h * 0.46, 0, W / 2 - 0.45, h * 0.52, 0.95, c); for (const y of [h * 0.12, h * 0.88]) puffy(0, y, 0.3, W / 2 - 0.3, 0.2, 0.8, cream);
        for (const s of [-1, 1]) { puffy(s * (W / 2 - 0.45), h * 0.5, 0.25, 0.62, h * 0.54, 0.85, d); for (const y of [0.32, 0.68]) still(puffy(s * (W / 2 - 0.45), h * y, 0.27, 0.66, 0.1, 0.88, cream)); }
        if (k === 0) { still(puffy(0, 0.85, 0.62, 1.05, 1.0, 0.42, cream)); still(puffy(0, 0.76, 0.72, 0.74, 0.82, 0.4, dark)); }
        else for (const x of [-2.1, 0, 2.1]) { if (k % 2) { const o = still(cyl(g, 0.46, 0.46, 0.1, x, h * 0.5, 0.96, cream)); o.rotation.x = PI / 2; const i = still(cyl(g, 0.32, 0.32, 0.1, x, h * 0.5, 1.0, dark)); i.rotation.x = PI / 2; } else { const s = new THREE.Shape(); for (let q = 0; q < 10; q++) { const r = q % 2 ? 0.22 : 0.52, a = q * PI / 5 + PI / 2; s[q ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } still(put(g, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), cream), x, h * 0.5, 0.94)); } }
        void net; return [];
      },
      hat(o) { const mk = (x, r, H, a, b) => { cyl(o, r, r, H, x, H / 2, 0, M(a, 'felt')); ring(o, r, 0.12, x, H, 0, cream).rotation.x = PI / 2; const c = put(o, new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, 1.5, 26), M(b, 'felt')), x, H + 0.75, 0); void c; const p = group(o, x, H + 1.45, 0); block(p, 0.06, 0.8, 0.06, 0, 0.35, 0, dark); const f = still(block(p, 0.62, 0.36, 0.05, 0.33, 0.56, 0, teal)); f.name = 'flag'; }; mk(-3.2, 0.72, 1.1, '#f6c445', '#3f9fd0'); mk(3.2, 0.72, 1.1, '#f6c445', '#3f9fd0'); mk(0, 0.95, 1.5, '#fff3da', '#e2503f'); for (const x of [-1.65, 1.65]) for (const s of [-0.35, 0.35]) { const q = put(o, new THREE.Mesh(cushion(), teal), x + s, 0.3, 0); q.scale.set(0.27, 0.42, 0.6); } },
      // the plug: a cork in a fat brass neck, and a hose from it to the castle
      box(p, cap) { cyl(p, 0.62, 0.95, 0.45, 0, 0.22, 0, M('#3f9fd0'), 28); ring(p, 0.66, 0.14, 0, 0.5, 0, M('#efb63c')).rotation.x = PI / 2; const rod = plug = group(p); cyl(rod, 0.62, 0.42, cap - 0.45, 0, (cap - 0.45) / 2 + 0.33, 0, M('#d9a066'), 28); cyl(rod, 0.86, 0.82, 0.24, 0, cap - 0.12, 0, M('#e2503f'), 28); const pull = ring(rod, 0.2, 0.05, 0.62, cap - 0.36, 0.55, M('#efb63c')); void pull; return { rod, lamps: [-0.5, 0, 0.5].map((x) => lamp(p, x, 0.24, 0.88)), hose: ['#3f9fd0', 0.16] }; },
      idle(b, dt, near, w) {
        t += dt; if (fly) { fly.vy -= 16 * dt; plug.position.x += fly.vx * dt; plug.position.y += fly.vy * dt; plug.rotation.z -= dt * 9; if (plug.position.y < -7) plug.visible = false; }
        if (b.state === 'pop' || (b.state === 'fall' && b.ct < 1.2)) { if (random() < dt * 26) { b.puff(b.x + (random() - 0.5) * 0.6, 5.0 + random() * 0.6, 0.45, (random() - 0.5) * 2); Object.assign(b.dust[(b.m + 33) % 34], { vy: 5, life: 0.8, z: 0.2 }); } if ((this.hiss = (this.hiss || 0) - dt) < 0) { this.hiss = 0.16; w.audio._noise(0.24, 0.11, 2600 - min(b.ct, 1) * 1500, 0.9); w.audio._blip(420 - min(b.ct + (b.state === 'fall' ? 1 : 0), 2) * 130 + sin(t * 20) * 30, 0.16, 'sawtooth', 0.05, 0.92); } }
        if (near && b.state !== 'down' && !w.reduced) for (const f of b.floors) f.breath = 1 + sin(t * 2.2 - f.k * 0.6) * 0.012 + (b.state === 'pop' ? sin(t * 26 + f.k) * 0.025 : 0); else for (const f of b.floors) f.breath = 1;
      },
      pop(b, f, w) { if (f.k) return; fly = { vx: -2.6, vy: 13 }; w.audio._blip(300, 0.12, 'sine', 0.3, 3); w.audio.boing(); },
      pose(f, e, b) { const go = b.state === 'fall' && !f.down ? 1 : 0; f.sway = (f.sway || 0) + (go - (f.sway || 0)) * 0.08; f.g.rotation.z = f.tilt * e + (f.wob || 0) + sin(b.t * 7 + f.k * 1.3) * 0.06 * f.sway; f.g.position.x += sin(b.t * 5 + f.k * 1.1) * 0.35 * f.sway * (1 - e); f.g.scale.y *= f.breath || 1; f.g.scale.x *= 2 - (f.breath || 1); },
      land(f, w) { w.audio._noise(0.35, 0.14, 420 - f.k * 40, 0.8); w.audio.boing(); }, quiet: true };
  },
};
void abs; void ball;
