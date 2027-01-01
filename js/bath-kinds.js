// EERI: THE PIPES, ANOTHER KIND EVERY TIME. The first of each he meets is as it was. Further on somebody else
// does it, and he does the same with it:
//   POOLS  foam, paint        what is in the puddle, and so what is on him
//   SPRAY  elephant           waters pinwheels
//   MILLS  buckets            three that tip into each other
//   LIFTS  jelly              a jellyfish, and he sits in its bell
//   SEA    sub                a submarine, and she blows out of her hatch
//   RIDES  duck, tub          what the wave brings him
//   TUBES  glass, snake, fish what is round a pipe, and he can be seen going through
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M, lit } from './domino-events.js?v=142';
import { cushion } from './farm-kinds.js?v=142';

const { sin, cos, PI, max, min, abs, sign } = Math, still = (o) => { o.traverse((q) => { q.userData.noShadow = true; q.castShadow = false; }); return o; };
const soft = (g, x, y, z, sx, sy, sz, m) => { const o = put(g, new THREE.Mesh(cushion(), m), x, y, z); o.scale.set(sx, sy, sz); return o; };
const clear = (c, o) => new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
const tube = (g, pts, r, m, seg = 40) => put(g, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 14), m));
/** two dots of ink on card: enough for a toy to look somewhere */
const eye = (g, x, y, z, r = 0.12) => { const e = group(g, x, y, z); still(ball(e, r, 0, 0, 0, M('#fffaf0'))).scale.z = 0.4; still(ball(e, r * 0.58, r * 0.25, 0, r * 0.32, M('#2a2630'))).scale.z = 0.4; return e; };

export const POOLS = {
  foam: { rim: '#8fc7dc', brown: ['#cfeaf4', '#e6f6fb', '#ffffff'], spot: '#ffffff', tint: ['#ffffff', '#d9eef7'], hiss: 2200, pitch: 520 },
  paint: { rim: '#c08f5e', brown: ['#3f8fe0', '#e2503f', '#f6c445'], spot: '#f7f0df', tint: ['#2f7fe0', '#1f5fb8'], hiss: 300, pitch: 200, prints: true },
};

export const SPRAY = {
  elephant(g) {
    const grey = M('#8fb0cf', 'felt'), dk = M('#7497b9', 'felt'), pink = M('#f2a9b5', 'felt'), red = M('#e2503f', 'felt'), cream = M('#fff1d2', 'felt'), me = group(g); for (const x of [-0.55, 0.4]) for (const z of [-0.25, 0.25]) cyl(me, 0.2, 0.23, 0.6, x, 0.3, z, z < 0 ? dk : grey);
    const body = ball(me, 0.8, -0.1, 1.05, 0, grey); body.scale.set(1.12, 0.86, 0.72); const cloth = ball(me, 0.8, -0.15, 1.16, 0, red); cloth.scale.set(0.72, 0.8, 0.745); for (const s of [-1, 1]) still(ball(me, 0.07, -0.15 + s * 0.42, 0.93, 0.5, cream)); tube(me, [[-0.95, 1.2, 0], [-1.2, 1.05, 0], [-1.25, 0.8, 0]], 0.045, dk, 10);
    const head = group(me, 0.75, 1.55, 0.05); ball(head, 0.5, 0, 0, 0, grey); const ears = [-1, 1].map((s) => { const e = group(head, -0.12, 0.12, s * 0.36), o = ball(e, 0.44, -0.12, 0, 0, dk); o.scale.set(0.9, 1.05, 0.2); still(ball(e, 0.3, -0.12, -0.02, 0.06 * s, pink)).scale.set(0.9, 1.05, 0.2); return e; }); eye(head, 0.3, 0.12, 0.38, 0.1);
    const trunk = group(head, 0.38, -0.08, 0), segs = []; let at = trunk; for (let k = 0; k < 6; k++) { const q = group(at, k ? 0.17 : 0, 0, 0); ball(q, 0.185 - k * 0.014, 0.05, 0, 0, k % 2 ? dk : grey); segs.push(q); at = q; }
    const wheels = ['#e2503f', '#f6c445', '#3f9fd0', '#7dbb62'], beds = [-3.4, -2.2, 2.4, 3.6].map((x, k) => { const f = group(g, x, -0.05, 0.05 * k); block(f, 0.07, 1.3 + (k % 2) * 0.35, 0.07, 0, 0.65 + (k % 2) * 0.17, 0, M('#fff1d2')); const h = group(f, 0, 1.32 + (k % 2) * 0.35, 0.09); for (let q = 0; q < 4; q++) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.52, 0.06); s.quadraticCurveTo(0.44, 0.42, 0, 0); const o = still(put(h, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), M(wheels[(q + k) % 4], 'felt')))); o.rotation.z = q * PI / 2; } still(ball(h, 0.09, 0, 0, 0.06, M('#fff1d2'))); f.scale.setScalar(0.001); f.h = h; return f; });
    return { me, beds, mouth: [1.6, 2.5], step(t, go, s, dt) { ears.forEach((e, k) => { e.rotation.y = (k ? 1 : -1) * (0.25 + 0.3 * abs(sin(t * (1.6 + go * 3))) * s); }); const up = 0.12 + go * 0.36; segs.forEach((q, k) => { q.rotation.z = (k ? 1 : -1.2) * up + sin(t * (2 + go * 5) - k * 0.5) * 0.05 * s; }); head.rotation.z = go * 0.16; beds.forEach((b, k) => { if (s) b.h.rotation.z -= dt * (1 + go * (7 + k)); }); } };
  },
};

export const MILLS = {
  buckets(g) {
    const wood = M('#b9824a', 'balsa'), dk = M('#8a5a34', 'balsa'), cols = ['#e2503f', '#f6c445', '#3f9fd0'].map((c) => M(c)), steel = M('#c9d2d8'), water = new THREE.MeshLambertMaterial({ color: '#6fbfee', emissive: '#3f9fe0', emissiveIntensity: 0.3 }); for (const x of [-2.5, 2.5]) { block(g, 0.24, 6.1, 0.24, x, 3.05, -0.35, wood); block(g, 0.7, 0.2, 0.7, x, 0.1, -0.35, dk); } block(g, 5.5, 0.24, 0.26, 0, 6.05, -0.35, wood); block(g, 5.2, 0.14, 0.14, 0, 2.2, -0.45, dk, 0.45);
    // the tap, and three buckets on their pins
    cyl(g, 0.16, 0.16, 1.1, -1.9, 6.0, 0.1, M('#efb63c')).rotation.z = PI / 2; cyl(g, 0.14, 0.18, 0.5, -1.35, 5.8, 0.1, M('#efb63c')); const wheel = ring(g, 0.24, 0.06, -1.7, 6.35, 0.1, cols[0]); wheel.rotation.x = PI / 2; const at = [[-1.15, 4.55, 1], [0.95, 3.1, -1], [-0.75, 1.6, 1]];
    const list = at.map(([x, y, d], k) => { block(g, 0.12, 0.12, 0.9, x, y, -0.1, steel); const b = group(g, x, y, 0.15), can = put(b, new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.5, 1.05, 24, 1, true), new THREE.MeshLambertMaterial({ color: ['#e2503f', '#f6c445', '#3f9fd0'][k], side: THREE.DoubleSide }))); void can; cyl(b, 0.5, 0.5, 0.06, 0, -0.5, 0, cols[k]); ring(b, 0.68, 0.055, 0, 0.52, 0, steel).rotation.x = PI / 2; const w = cyl(b, 0.6, 0.6, 0.06, 0, -0.3, 0, water); still(w); const pour = still(put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1), water), 0, 0, 0.3)); pour.visible = false; return { b, w, pour, d, x, y, full: 0, a: 0, v: 0, t: 0 }; });
    const jet = still(put(g, new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1), water), -1.35, 5.1, 0.12)); block(g, 3.2, 0.5, 0.9, 0.2, 0.25, 0.1, wood); still(block(g, 2.9, 0.06, 0.75, 0.2, 0.5, 0.12, water)); let sum = 0, tips = 0, n = 0;
    return { step(dt, t, v, s, w, near) {
      const h = min(dt, 0.03), fill = (b, q) => { b.full = min(1.05, b.full + q); }; fill(list[0], h * v * 0.42); wheel.rotation.z += h * v; jet.scale.x = 0.8 + 0.2 * sin(t * 30) * s;
      list.forEach((b, k) => {
        if (b.full >= 1 && !b.go) { b.go = true; b.t = 0; tips++; if (near) { w.audio._blip([523, 392, 294][k], 0.3, 'triangle', 0.2, 0.99); w.audio._noise(0.35, 0.08, 800, 0.8); } }
        if (b.go) { b.t += h; const q = min(b.full, h * 1.9); b.full -= q; if (b.t > 0.2 && list[k + 1]) fill(list[k + 1], q * 1.02); if (b.full <= 0.01) b.go = false; } const was = b.a; b.v += ((b.go ? -b.d * 1.75 : 0) - b.a) * 90 * h - b.v * 7 * h; b.a += b.v * h; sum += abs(b.a - was); b.b.rotation.z = s ? b.a : 0;
        b.w.position.y = -0.42 + b.full * 0.8; b.w.scale.setScalar(0.82 + b.full * 0.22); b.w.visible = b.full > 0.03 && abs(b.a) < 1.2; const nx = list[k + 1], y0 = b.y - 0.1, y1 = nx ? nx.y + 0.5 : 0.5; b.pour.visible = !!b.go && b.t > 0.12; b.pour.position.set(b.x + b.d * 0.85, (y0 + y1) / 2, 0.3); b.pour.scale.set(0.8 + 0.2 * sin(t * 34), y0 - y1, 1);
      }); n = sum;
    }, debug: () => ({ turned: +n.toFixed(2), tips }) };
  },
};

export const LIFTS = {
  jelly(scene, x, cy) {
    // where it lives: a rock pool with a rim of stones
    const pool = group(scene, x, cy, -0.4); for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2, o = soft(pool, cos(a) * 0.95, 0.16, sin(a) * 0.42, 0.26, 0.2, 0.2, M(['#a9b6bf', '#8fa0ac', '#c4ced4'][k % 3], 'felt')); o.rotation.y = k; } still(cyl(pool, 0.85, 0.85, 0.08, 0, 0.17, 0, lit('#4fb4dc', 0.25))).scale.z = 0.45; const weed = [-0.8, 0.75].map((q) => { const o = tube(pool, [[0, 0, 0], [0.12, 0.4, 0], [-0.08, 0.8, 0], [0.1, 1.15, 0]], 0.07, M('#3fa98c', 'felt'), 14); o.position.set(q, 0.1, -0.35); return o; });
    const make = () => { const g = new THREE.Group(), it = group(g), dome = new THREE.SphereGeometry(1.5, 30, 16, 0, PI * 2, 0, PI * 0.56), bell = still(put(it, new THREE.Mesh(dome, clear('#ff8fc0', 0.42)))); bell.renderOrder = 5; const inner = still(put(it, new THREE.Mesh(dome, clear('#ffd3ea', 0.35)))); inner.scale.setScalar(0.86); inner.renderOrder = 4; const rim = still(ring(it, 1.46, 0.09, 0, -0.27, 0, M('#ff6fae', 'felt'))); rim.rotation.x = PI / 2; for (let k = 0; k < 5; k++) { const a = -0.9 + k * 0.45, o = still(ball(it, 0.13 + (k % 2) * 0.05, sin(a) * 1.1, 0.86 - abs(a) * 0.35, 0.98 - abs(a) * 0.25, M('#fff0f8', 'felt'))); o.scale.z = 0.4; }
      const arms = Array.from({ length: 6 }, (_, k) => { const a = group(it, -1.05 + k * 0.42, -0.3, (k % 2 ? -0.35 : 0.3)), segs = []; let q = a; for (let j = 0; j < 5; j++) { const o = group(q, 0, j ? -0.28 : 0, 0); still(ball(o, 0.115 - j * 0.013, 0, -0.14, 0, M(k % 2 ? '#ff9fcb' : '#c79bff', 'felt'))).scale.y = 1.5; segs.push(o); q = o; } return segs; }); return { g, it, arms, wave(t, k) { arms.forEach((s, i) => s.forEach((o, j) => { o.rotation.z = sin(t * 3.2 - j * 0.7 + i) * 0.16 * k; })); } }; };
    const a = make(), b = make(); scene.add(a.g, b.g); b.g.visible = false; let bt = 9, was = 0;
    return { ball: a.g, off(px, py) { bt = 0; b.g.position.set(px, py, 0.4); }, step(dt, t, s, k) { a.wave(t, s); const p = 1 + sin(t * 3.2) * 0.06 * s; a.it.scale.set(1 / p, p, 1 / p); weed.forEach((o, i) => { o.rotation.z = sin(t * 1.3 + i) * 0.12 * s; }); void was; void k;
      // the one that has let him go swims on, up and out of the picture
      bt += dt; b.g.visible = bt < 2.6; if (b.g.visible) { const q = max(0, sin(bt * 5)); b.g.position.y += dt * (1.6 + q * 4); b.g.position.x += dt * 0.7; b.g.rotation.z = -0.2; b.it.scale.set(1 - q * 0.14, 1 + q * 0.18, 1 - q * 0.14); b.g.scale.setScalar(max(0.01, min(1, (2.6 - bt) * 1.6)) * 0.9); b.wave(bt * 2, 1.4); } } };
  },
};

export const SEA = {
  sub(b, her) {
    const Y = M('#f6c445', 'felt'), dk = M('#e0a32c', 'felt'), red = M('#e2503f'), steel = M('#9fb0bb'), ink = M('#3a4152'), glass = lit('#8fdcf5', 0.35), hull = new THREE.CapsuleGeometry(1.1, 5.6, 14, 30), h = put(b, new THREE.Mesh(hull, Y), 0.55, -1.16, 0); h.rotation.z = PI / 2; h.scale.z = 0.56;
    block(b, 4.7, 0.16, 1.2, 0, -0.08, 0, steel); for (let k = 0; k < 8; k++) still(block(b, 0.08, 0.03, 1.0, -2.05 + k * 0.585, 0.0, 0, ink)); for (const x of [-1.9, 2.9]) { const o = ring(b, 1.12, 0.06, x, -1.16, 0, dk); o.rotation.y = PI / 2; o.scale.x = 0.57; } still(block(b, 6.2, 0.2, 0.06, 0.55, -1.5, 0.6, red));
    for (const [x, r] of [[-1.1, 0.34], [0.4, 0.34], [1.9, 0.34], [3.4, 0.28]]) { still(cyl(b, r, r, 0.1, x, -0.86, 0.6, steel)).rotation.x = PI / 2; still(cyl(b, r * 0.72, r * 0.72, 0.1, x, -0.86, 0.64, glass)).rotation.x = PI / 2; for (let k = 0; k < 6; k++) still(ball(b, 0.035, x + cos(k * PI / 3) * r * 0.86, -0.86 + sin(k * PI / 3) * r * 0.86, 0.66, ink)); }
    // the hatch she blows out of, a screw, a rudder, a fin, a lamp on her nose and something to look out of
    ring(b, 0.42, 0.1, 0, 0.02, 0, red).rotation.x = PI / 2; const lid = group(b, -0.42, 0.06, 0); cyl(lid, 0.4, 0.4, 0.08, 0.42, 0, 0, dk); ball(lid, 0.09, 0.42, 0.08, 0, red);
    her.tail = group(b, -3.35, -1.16, 0); block(her.tail, 0.7, 1.5, 0.12, -0.05, 0.25, 0, red); const screw = group(b, -3.85, -1.16, 0); ball(screw, 0.16, 0, 0, 0, steel); for (let k = 0; k < 4; k++) { const q = group(screw); q.rotation.x = k * PI / 2; const o = ball(q, 0.32, 0, 0.42, 0, M('#efb63c')); o.scale.set(0.3, 1.05, 0.62); } her.fin = group(b, 1.1, -1.35, 0.62); block(her.fin, 0.9, 0.3, 0.12, -0.3, 0, 0, red);
    ball(b, 0.2, 4.42, -0.95, 0, lit('#fff1b8', 0.9)); ring(b, 0.21, 0.06, 4.34, -0.95, 0, steel).rotation.y = PI / 2; const scope = group(b, 2.95, -0.1, -0.35); cyl(scope, 0.09, 0.09, 1.5, 0, 0.7, 0, steel); const eyeOf = group(scope, 0, 1.45, 0); cyl(eyeOf, 0.13, 0.13, 0.5, 0.16, 0, 0, red).rotation.z = PI / 2; still(cyl(eyeOf, 0.1, 0.1, 0.04, 0.42, 0, 0, glass)).rotation.z = PI / 2; her.eye = new THREE.Group();
    her.tick = (dt) => { screw.rotation.x += dt * (1.5 + abs(her.vx) * 5); eyeOf.rotation.y = sin(her.t * 0.8) * 1.1; const o = her.squash < -0.05 ? 1.9 : 0; lid.rotation.z += (o - lid.rotation.z) * min(1, dt * (o ? 24 : 5)); };
  },
};

export const RIDES = {
  duck: { water: null, dress(g, r) {
    const Y = M('#ffd23f', 'felt'), dk = M('#f0b52a', 'felt'), O = M('#f0862c'); const b = ball(g, 1.5, -0.1, -0.52, 0, Y); b.scale.set(1.45, 0.62, 0.62); block(g, 3.7, 0.12, 1.3, -0.1, -0.07, 0, dk); const tail = ball(g, 0.5, -2.0, 0.1, 0, Y); tail.scale.set(0.9, 0.7, 0.6); tail.rotation.z = 0.7; const wing = ball(g, 0.75, -0.35, -0.42, 0.86, dk); wing.scale.set(1.15, 0.5, 0.22);
    const h = group(g, 1.75, 0.95, -0.5); ball(h, 0.72, 0, 0, 0, Y); ball(h, 0.6, -0.1, -0.7, 0, Y).scale.set(0.9, 0.9, 0.8); const beak = ball(h, 0.32, 0.72, -0.08, 0, O); beak.scale.set(1.25, 0.42, 1); eye(h, 0.34, 0.2, 0.6, 0.16); const tuft = ball(h, 0.16, -0.15, 0.74, 0, dk); tuft.scale.y = 1.5; r.nod = h; },
    step(r) { r.nod.rotation.z = sin(r.t * 5) * 0.08; }, honk(w) { w.audio._blip(620, 0.12, 'square', 0.1, 1.7); setTimeout(() => w.audio._blip(760, 0.14, 'square', 0.09, 0.7), 130); },
    crowd(g) { return Array.from({ length: 5 }, (_, k) => { const q = group(g, -3.2 - k * 1.5, 1, 0.3 + (k % 2) * 0.35), Y = M('#ffd23f', 'felt'); ball(q, 0.4, 0, 0, 0, Y).scale.set(1.2, 0.75, 0.8); ball(q, 0.26, 0.3, 0.38, 0, Y); ball(q, 0.11, 0.55, 0.36, 0, M('#f0862c')).scale.set(1.3, 0.5, 1); still(ball(q, 0.04, 0.38, 0.45, 0.23, M('#2a2630'))); return q; }); } },
  tub: { water: ['#ffffff', ['#ffc4dc', '#ff9cc4', '#e884b4']], dress(g, r) {
    const W = M('#fffaf0'), rim = M('#f3e3c4'), gold = M('#efb63c'); block(g, 3.7, 0.7, 0.14, 0, -0.32, 0.62, W); block(g, 3.7, 1.25, 0.14, 0, -0.05, -0.62, W); block(g, 3.9, 0.12, 1.3, 0, -0.07, 0, M('#dff2fa', 'felt')); for (const s of [-1, 1]) { const o = cyl(g, 0.66, 0.5, 1.2, s * 1.85, -0.08, 0, W); o.scale.set(0.45, 1, 1); ring(g, 0.64, 0.09, s * 1.85, 0.54, 0, rim).rotation.x = PI / 2; const f = ball(g, 0.17, s * 1.35, -0.75, 0.42, gold); f.scale.y = 1.2; } const o = cyl(g, 0.09, 0.09, 3.7, 0, 0.58, -0.62, rim); o.rotation.z = PI / 2; const o2 = cyl(g, 0.08, 0.08, 3.7, 0, 0.03, 0.62, rim); o2.rotation.z = PI / 2;
    tube(g, [[-1.7, 0.4, -0.45], [-1.7, 1.15, -0.45], [-1.4, 1.4, -0.45], [-1.15, 1.1, -0.45]], 0.09, gold, 18); for (let k = 0; k < 9; k++) still(ball(g, 0.2 + (k * 7 % 3) * 0.06, -1.4 + k * 0.35, 0.02, 0.42 - (k % 3) * 0.32, M('#ffffff', 'felt'))); r.nod = group(g); },
    step() {}, honk(w) { for (const k of [0, 1, 2]) setTimeout(() => w.audio._blip(420 + k * 160, 0.1, 'sine', 0.16, 1.8), k * 90); },
    crowd(g) { return Array.from({ length: 9 }, (_, k) => { const q = group(g, -2.4 - k * 1.05, 1, 0.45 + (k % 2) * 0.4); for (const [x, y, r] of [[0, 0, 0.46], [-0.4, -0.08, 0.32], [0.38, -0.06, 0.34], [0.06, 0.3, 0.28]]) still(ball(q, r, x, y, 0, lit('#ffffff', 0.25))); return q; }); },
    // a bottle of bubble bath where the water tower was
    tower(g) { const P = M('#e884b4', 'felt'), cream = M('#fff1d2', 'felt'); cyl(g, 1.75, 1.85, 5.4, 0, 2.7, 0, P, 32); const s = ball(g, 1.75, 0, 5.4, 0, P); s.scale.y = 0.55; cyl(g, 0.7, 0.7, 0.8, 0, 6.5, 0, M('#3fa9b5')); block(g, 1.7, 0.42, 0.7, 0.45, 7.05, 0, M('#3fa9b5')); still(cyl(g, 1.86, 1.9, 2.3, 0, 2.9, 0, cream, 32)); const d = group(g, 0, 2.9, 1.9); still(ball(d, 0.55, 0, -0.1, 0, M('#ffd23f', 'felt'))).scale.set(1.2, 0.8, 0.2); still(ball(d, 0.36, 0.4, 0.45, 0, M('#ffd23f', 'felt'))).scale.z = 0.3; still(ball(d, 0.15, 0.78, 0.42, 0, M('#f0862c'))).scale.set(1.3, 0.5, 0.4); } },
};

// ---- round a pipe: from `a` to `b`, behind the path ------------------------------------------
const lumps = (curve, n = 60) => curve.getSpacedPoints(n);
export const TUBES = {
  glass(g, A, B) {
    const hi = max(A.y, B.y) + 3, pts = [A, new THREE.Vector3(A.x, A.y + 1.6, -1.5), new THREE.Vector3(A.x * 0.7 + B.x * 0.3, hi, -1.7), new THREE.Vector3(A.x * 0.3 + B.x * 0.7, hi, -1.7), new THREE.Vector3(B.x, B.y + 1.3, -1.5), B], c = new THREE.CatmullRomCurve3(pts); const t = still(put(g, new THREE.Mesh(new THREE.TubeGeometry(c, 70, 0.56, 16), clear('#bfeaff', 0.34)))); t.renderOrder = 3; const steel = M('#e2503f'); for (const u of [0.14, 0.32, 0.5, 0.68, 0.86]) { const p = c.getPointAt(u), o = ring(g, 0.6, 0.08, p.x, p.y, p.z, steel); o.lookAt(p.clone().add(c.getTangentAt(u))); } still(put(g, new THREE.Mesh(new THREE.TubeGeometry(c, 70, 0.07, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })), 0, 0.3, 0.42));
    const him = group(g); ball(him, 0.36, 0, 0, 0, M('#6b8f4e', 'felt')); ball(him, 0.3, 0.12, -0.12, 0.12, M('#f3cfae', 'felt')); him.visible = false; const bub = Array.from({ length: 9 }, () => still(ball(g, 0.12, 0, 0, 0, lit('#ffffff', 0.4)))); return { step(u, t, s) { him.visible = u >= 0; if (u >= 0) { him.position.copy(c.getPointAt(u)); him.rotation.z = -u * 14; } bub.forEach((o, k) => { const q = u >= 0 ? u - k * 0.035 : -1; o.visible = q > 0 || (u < 0 && k < 5 && !!s); if (q > 0) o.position.copy(c.getPointAt(q)); else if (o.visible) o.position.copy(c.getPointAt((t * 0.09 + k * 0.2) % 1)); o.position.y += 0.12 * sin(t * 9 + k); }); } };
  },
  snake(g, A, B) {
    // a long sock of a snake: his mouth is one end, and what he has swallowed comes out at the other
    const hi = max(A.y, B.y) + 2.4, c = new THREE.CatmullRomCurve3([A.clone().setZ(-1.1), new THREE.Vector3(A.x - 0.3, A.y + 1.9, -1.5), new THREE.Vector3(A.x * 0.72 + B.x * 0.28, hi - 0.4, -1.7), new THREE.Vector3((A.x + B.x) / 2, hi - 1.7, -1.7), new THREE.Vector3(A.x * 0.25 + B.x * 0.75, hi, -1.7), new THREE.Vector3(B.x + 0.2, B.y + 1.5, -1.5), B.clone().setZ(-1.1)]), N = 46, P = lumps(c, N), cols = ['#7dbb62', '#ffd23f', '#7dbb62', '#e2503f'].map((k) => M(k, 'felt')), rings = P.map((p, i) => { const o = ball(g, 0.52, p.x, p.y, p.z, cols[(i >> 1) % 4]); return o; });
    for (const [E, d] of [[A, -1], [B, 1]]) { const h = ball(g, 1.05, E.x, E.y + 0.1, -1.15, cols[0]); h.scale.set(1.02, 0.95, 0.6); for (const s of [-1, 1]) { const q = eye(g, E.x + s * 0.5, E.y + 1.02, -0.72, 0.24); void q; } const o = still(ring(g, 0.78, 0.12, E.x, E.y, -0.5, M('#e2503f', 'felt'))); void o; void d; }
    return { step(u, t, s) { rings.forEach((o, i) => { const q = i / N, k = u >= 0 ? max(0, 1 - abs(q - u) * 9) : 0; o.scale.setScalar(1 + k * 0.75 + sin(t * 2 - i * 0.4) * 0.03 * s); }); } };
  },
  fish(g, A, B) {
    const mk = (E, d, c1, c2) => { const f = group(g, E.x, E.y, -1.25), body = ball(f, 1.55, d * 0.55, 0.45, -0.15, M(c1, 'felt')); body.scale.set(1.15, 0.95, 0.55); const tail = group(f, d * 2.25, 0.55, -0.15); for (const s of [-1, 1]) { const o = ball(tail, 0.75, d * 0.45, s * 0.5, 0, M(c2, 'felt')); o.scale.set(0.95, 0.6, 0.25); o.rotation.z = d * s * 0.6; } const top = ball(f, 0.8, d * 0.6, 1.85, -0.15, M(c2, 'felt')); top.scale.set(1.2, 0.5, 0.3); for (let k = 0; k < 4; k++) still(ball(f, 0.18, d * (0.9 + (k % 2) * 0.55), 0.2 + (k >> 1) * 0.7, 0.62 - (k % 2) * 0.12, M(c2, 'felt'))).scale.z = 0.3; const lips = still(ring(f, 0.72, 0.2, 0, 0, 0.75, M('#ff8f7a', 'felt'))); eye(f, -d * 0.05, 1.22, 0.72, 0.3); const fin = group(f, d * 1.25, -0.2, 0.65); still(ball(fin, 0.45, d * 0.2, -0.1, 0, M(c2, 'felt'))).scale.set(1, 0.6, 0.25); return { f, tail, lips, fin, body, d }; };
    const two = [mk(A, B.x > A.x ? -1 : 1, '#f0862c', '#ffd23f'), mk(B, B.x > A.x ? 1 : -1, '#3f9fd0', '#8fdcf5')], bub = Array.from({ length: 7 }, () => { const o = still(ball(g, 0.16, 0, 0, -1.4, clear('#dff4ff', 0.75))); o.visible = false; return o; });
    return { step(u, t, s) { two.forEach((q, i) => { const mine = u < 0 ? 0 : i ? max(0, (u - 0.5) * 2) : max(0, 1 - u * 2), k = sin(min(1, mine) * PI); q.f.scale.set(1 + k * 0.16, 1 + k * 0.12, 1); q.lips.scale.setScalar(1 + k * 0.25 + sin(t * 2 + i * 2) * 0.04 * s); q.tail.rotation.y = sin(t * 3 + i) * 0.4 * s; q.fin.rotation.z = sin(t * 4 + i) * 0.3 * s; }); bub.forEach((o, k) => { const q = u < 0 ? -1 : u - k * 0.04; o.visible = q > 0 && q < 1; if (o.visible) o.position.set(A.x + (B.x - A.x) * q, max(A.y, B.y) + 0.6 + sin(q * PI) * 1.6 + sin(k * 9) * 0.2, -1.2); }); } };
  },
};
void sign;
