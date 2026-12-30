// EERI: THE CAR IN THE HILLS, ANOTHER KIND EVERY TIME. The first one he meets (1-1) is the plain cardboard car
// (js/cart-events.js), and all of these drive the way it does: walk in and it goes, right is faster, left is
// slower. What JUMP is good for is different in each:
// The hills are not there yet when these are built: `settle` puts what stands on the road on it, the first frame.
//   tub     a bath on wheels: hop through the soap bubbles, and it fills with foam
//   hens    the hay wagon: they all want to come along, and every hop has them flapping
//   rocket  a firework on the back: hold the jump and it burns
//   ghosts  things pop up in the dark. Hop, and THEY get the fright: it is only somebody under a sheet
//   stomp   a road roller: heavy, slow, no hop to speak of, and a road full of tins
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, shape, spring, lit, M } from './domino-events.js?v=122';
import { piece, Puppet } from './farm-cast.js?v=122';
import { GROUND as G } from './parts.js?v=122';
import { pair } from './wheels.js?v=122';

const { sin, cos, PI, max, min, abs, exp } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const clear = (c, o, glow = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, transparent: true, opacity: o, depthWrite: false, emissive: c, emissiveIntensity: glow });
/** little things that fly off and are gone: `make` one, `n` of them */
class Bits {
  constructor(scene, n, make) { this.k = 0; this.list = Array.from({ length: n }, (_, k) => { const m = make(k); m.visible = false; scene.add(m); return { m, t: 9, vx: 0, vy: 0, life: 1, g: 0 }; }); }
  add(x, y, z, vx, vy, life, g = 0, s = 1) { const q = this.list[this.k++ % this.list.length]; Object.assign(q, { vx, vy, life, g, s, t: 0 }); q.m.position.set(x, y, z); q.m.visible = true; }
  update(dt) { for (const q of this.list) { if (q.t > q.life) continue; q.t += dt; q.vy -= q.g * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.scale.setScalar(max(0.01, q.s * (1 - q.t / q.life))); if (q.t > q.life) q.m.visible = false; } }
}
const NOTE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349];
const axle = (e, g, xs, r, d, hub) => { e.wheels = xs.map((x) => { const w = pair(r, d, hub); w.position.set(x, r, 0); g.add(w); return w; }); };

export const KIND = {
  // ---- a bath, with the shower still on ---------------------------------------------------
  tub(e, g, body, scene) {
    const white = M('#fbfdff'), rim = M('#e3eef3'), gold = M('#ffb52e'), teal = M('#2fb4c8'), foam = M('#ffffff', 'felt');
    const side = [[-1.15, 0.98], [-1.02, 0.56], [-0.78, 0.36], [0.82, 0.36], [1.06, 0.56], [1.2, 0.98]];
    for (const z of [0.42, -0.52]) { put(body, shape(side, white, 0.1), 0, 0, z); put(body, shape([[-1.07, 0.76], [-1.02, 0.6], [1.08, 0.6], [1.12, 0.76]], teal, 0.03), 0, 0, z > 0 ? 0.52 : -0.55); }
    block(body, 1.7, 0.1, 0.9, 0.02, 0.4, 0, white); block(body, 0.1, 0.66, 0.9, 1.08, 0.7, 0, white, -0.2); block(body, 0.1, 0.66, 0.9, -1.04, 0.7, 0, white, 0.2);
    for (const z of [0.5, -0.5]) { const o = put(body, new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 2.36, 6, 14), rim), 0.02, 1.0, z); o.rotation.z = PI / 2; } for (const x of [-1.17, 1.22]) { const o = put(body, new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.98, 6, 14), rim), x, 1.0, 0); o.rotation.x = PI / 2; }
    // two taps on the nose of it, and the shower over his head
    for (const z of [-0.2, 0.2]) { cyl(body, 0.045, 0.05, 0.22, 1.2, 1.16, z, gold); for (const r of [0, PI / 2]) { const o = cyl(body, 0.03, 0.03, 0.26, 1.2, 1.28, z, gold); o.rotation.set(PI / 2, 0, r); } ball(body, 0.055, 1.2, 1.31, z, M(z < 0 ? '#ef6b57' : '#4aa7c9')); }
    const pole = put(body, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.16, 0.95], [-1.24, 1.9], [-1.16, 2.62], [-0.82, 2.86], [-0.5, 2.76]].map(([x, y]) => new THREE.Vector3(x, y, -0.3))), 30, 0.045, 10), gold), 0, 0, 0); void pole;
    const rose = cyl(body, 0.1, 0.24, 0.16, -0.44, 2.66, -0.3, gold); rose.rotation.z = 0.35;
    const duck = group(body, 0.86, 1.02, 0.3); ball(duck, 0.15, 0, 0.1, 0, M('#ffd23c', 'felt')).scale.y = 0.8; ball(duck, 0.1, 0.1, 0.27, 0, M('#ffd23c', 'felt')); block(duck, 0.1, 0.04, 0.09, 0.22, 0.26, 0, M('#ff7a2e'));
    e.flag = new THREE.Group(); axle(e, g, [-0.72, 0.78], 0.33, 1.3, '#ffb52e');
    // the foam, that grows with every bubble
    const suds = Array.from({ length: 15 }, (_, k) => { const q = ball(body, 0.19 + (k * 7 % 5) * 0.035, -0.94 + k * 0.137, 0.96 + (k * 5 % 3) * 0.07, [0.26, -0.3, 0.02][k % 3], foam); if (abs(q.position.x + 0.18) < 0.34) q.position.z = k % 2 ? 0.4 : -0.42; q.userData.r = 1; return q; });
    // the bubbles, over the whole of the road: some he drives through, and most of them he has to want
    const d = e.def, skin = clear('#d9f4ff', 0.42, 0.35), glint = lit('#ffffff', 0.5), pink = clear('#ff8fd0', 0.85, 0.5), list = [];
    const S = [[8, 0], [10.4, 1], [12.8, 1], [19, 0], [22, 1], [24.3, 1], [28.6, 1], [31, 1], [33.4, 1], [38, 1], [40.5, 1]].filter(([x]) => x < d.end - d.x - 2);
    for (const [dx, up] of S) { const x = d.x + dx, high = up ? 3.15 : 1.5, q = group(scene, x, 0, 0.1), r = up ? 0.62 : 0.52; put(q, new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), skin), 0, 0, 0).castShadow = false; const o = put(q, new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.045, 8, 34), pink), 0, 0, 0); o.castShadow = false; const s = ball(q, r * 0.15, -r * 0.42, r * 0.45, r * 0.62, glint); s.scale.set(1.3, 0.8, 0.4); s.rotation.z = 0.7; list.push({ g: q, x, y: 0, high, t: 9, on: true }); }
    const drops = new Bits(scene, 34, (k) => new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), k % 3 ? glint : skin)), rain = new Bits(body, 14, () => new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.09, 3, 6), lit('#8fdcf0', 0.4)));
    let n = 0, wet = 0, big = 0;
    return {
      get got() { return n; }, all: list.length, list,
      settle() { for (const b of list) { b.y = e.ground(b.x) + b.high; b.g.position.y = b.y; } },
      home() { n = 0; big = 0; for (const b of list) { b.on = true; b.t = 9; b.g.visible = true; b.g.scale.setScalar(1); } },
      step(dt, w) {
        const ride = e.state === 'ride', still = w.reduced;
        for (const [k, b] of list.entries()) { b.t += dt; if (b.on) { if (!still) { b.g.position.y = b.y + sin(e.t * 1.6 + k) * 0.09; b.g.rotation.z = sin(e.t + k) * 0.2; }
          if (ride && abs(b.x - e.x) < 1.15 && abs(b.y - e.y - 1.25) < 1.25) { b.on = false; b.t = 0; n++; w.audio._blip(NOTE[min(n - 1, NOTE.length - 1)], 0.28, 'triangle', 0.2, 1); w.audio._noise(0.05, 0.1, 2600, 2); for (let i = 0; i < 7; i++) drops.add(b.x, b.y, 0.5, cos(i) * 3 + e.v * 0.4, sin(i) * 3 + 1.5, 0.5, 6); } }
          else if (b.t < 0.12) b.g.scale.setScalar(1 + b.t * 3); else b.g.visible = false; }
        big += (n / list.length - big) * min(1, dt * 5); suds.forEach((q, k) => { const s = 0.35 + big * (0.85 + (k % 4) * 0.18); q.scale.setScalar(s); });
        if (ride && !still && (wet -= dt) < 0) { wet = 0.07; rain.add(-0.42 + rnd(-0.16, 0.16), 2.5, -0.3 + rnd(-0.1, 0.1), 0.1, -4, 0.36); }
        rain.update(dt); drops.update(dt);
      },
      end(w) { for (let i = 0; i < 12 + n * 2; i++) drops.add(e.x + rnd(-1, 1), e.y + 1.1, 0.6, rnd(-3, 5), rnd(3, 9), 1.1, 12, 1.5); if (n === list.length) w.audio.found(3); w.audio.splash(0.8); big *= 0.4; },
      roll(w) { w.audio.squeak(0.35); },
      debug: () => ({ got: n, all: list.length }),
    };
  },

  // ---- the hay wagon, and everybody who wants to come along -------------------------------------
  hens(e, g, body, scene) {
    e.wagon(g, body); const d = e.def, seat = [[-1.0, 1.02, 0.36], [0.72, 0.98, 0.4], [-0.62, 1.1, -0.34], [1.02, 1.0, -0.2], [0.42, 0.98, -0.42], [-1.12, 1.06, -0.1]];
    const list = [6, 9.5, 13, 16.4, 25, 27.6].filter((x) => d.x + x < d.end - 3).map((dx, k) => { const p = new Puppet('hen', 0.8 + (k % 3) * 0.07); scene.add(p.g); return { p, home: d.x + dx, seat: seat[k], z: k % 2 ? 0.62 : -0.5 }; });
    const down = new Bits(scene, 22, (k) => new THREE.Mesh(new THREE.CircleGeometry(0.1, 6).scale(1, 0.45, 1), new THREE.MeshLambertMaterial({ color: ['#e8812c', '#fff1d6', '#f2a83c'][k % 3], side: THREE.DoubleSide })));
    const fluff = (x, y, n) => { for (let i = 0; i < n; i++) down.add(x, y, 0.7, rnd(-2, 2), rnd(1, 4), 0.9, 5); };
    return {
      get got() { return list.filter((h) => h.st !== 'road').length; }, list,
      home() { for (const h of list) Object.assign(h, { st: 'road', x: h.home, y: G, vy: 0, t: 0, a: 0, v: 0, dir: -1 }); },
      step(dt, w) {
        const h0 = min(dt, 0.03), ride = e.state === 'ride', c = cos(e.tilt), s = sin(e.tilt); list.forEach((h, k) => {
          h.t += dt; let z = h.z, walk = 0;
          if (h.st === 'road') { h.y = max(G, e.ground(h.home)); if (ride && e.x > h.home - 3.2 && e.x < h.home + 1) { h.st = 'up'; h.t = 0; h.from = [h.x, h.y, h.z]; h.p.talk = 0.8; w.audio.cluck(); } }
          if (h.st === 'up' || h.st === 'in') {
            const [sx, sy, sz] = h.seat, X = e.x + sx * c - sy * s, Y = e.y + sx * s + sy * c;
            if (h.st === 'up') { const u = min(1, h.t / 0.5), q = u * u * (3 - 2 * u); h.x = h.from[0] + (X - h.from[0]) * q; h.y = h.from[1] + (Y - h.from[1]) * q + sin(u * PI) * 1.5; z = h.from[2] + (sz - h.from[2]) * q; walk = 4; if (u >= 1) { h.st = 'in'; h.p.squash(6); fluff(h.x, h.y + 0.4, 3); } }
            // up in the air they leave the hay a bit, each a moment after the last, and come down on it again
            else { const want = e.air > 0.08 ? 0.75 + (k % 3) * 0.28 : 0; if (want && !h.a0) { h.p.talk = 0.6; if (k < 2) w.audio.cluck(); fluff(h.x, h.y + 0.5, 2); } h.a0 = want > 0; spring(h, want, h0, want ? 46 : 150, want ? 7 : 15); h.a = max(0, h.a); h.x = X; h.y = Y + h.a; z = sz; walk = h.a > 0.15 ? 5 : 0; }
            h.dir = 1;
          } else if (h.st === 'off') { h.x += h.vx * dt; h.vy -= 20 * dt; h.y += h.vy * dt; const f = max(G, e.ground(h.x)); walk = 4; if (h.y <= f) { h.y = f; h.vy = 0; h.vx *= exp(-dt * 6); if (abs(h.vx) < 0.4) { h.vx = 0; walk = 0; } } }
          h.p.g.position.set(h.x, h.y, z); h.p.g.scale.x = h.dir; h.p.g.rotation.z = h.st === 'in' ? e.tilt * 0.6 : 0;
          h.p.update(dt, { walk, still: w.reduced, nod: h.st === 'road' && !w.reduced && (e.t * 0.6 + k * 0.37) % 1 > 0.8 ? 0.8 : 0 });
        }); down.update(dt);
      },
      land() { for (const h of list) if (h.st === 'in') h.p.squash(5); },
      end(w) { list.forEach((h, k) => { if (h.st === 'in' || h.st === 'up') Object.assign(h, { st: 'off', vx: -2.6 + k * 1.0, vy: 6 + (k % 3) * 1.4, z: k % 2 ? 0.62 : -0.5, dir: k > 2 ? 1 : -1 }); }); fluff(e.x, e.y + 1.4, 14); w.audio.cluck(); },
      debug: () => ({ got: list.filter((h) => h.st !== 'road').length, all: list.length, flap: +max(...list.map((h) => h.a)).toFixed(2) }),
    };
  },

  // ---- a firework on the back of it ------------------------------------------------------------
  rocket(e, g, body, scene, level) {
    e.car(level, g, body); const red = M('#ef4b3f'), cream = M('#fff1d6'), gold = M('#ffc22e'), kraft = M('#b98a55'), r = group(body, -1.28, 1.5, 0); r.rotation.z = 0.12;
    const lie = (o) => { o.rotation.z = PI / 2; return o; }, X = 1.62; e.flag.visible = false; body.children.filter((o) => o.geometry?.type === 'CylinderGeometry' && o.position.y > 1.6).forEach((o) => { o.visible = false; });
    lie(cyl(r, 0.27, 0.27, X, 0, 0, 0, red)); for (const x of [-0.55, -0.05, 0.45]) lie(cyl(r, 0.278, 0.278, 0.17, x, 0, 0, cream)); const nose = put(r, new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.55, 28), gold), X / 2 + 0.26, 0, 0); nose.rotation.z = -PI / 2;
    lie(cyl(r, 0.16, 0.24, 0.2, -X / 2 - 0.08, 0, 0, kraft)); for (const z of [-0.3, 0.3]) { const o = put(r, shape([[-0.2, 0], [0.3, 0], [-0.1, 0.42], [-0.42, 0.42]], gold, 0.05), -0.6, z > 0 ? -0.02 : 0.06, z > 0 ? 0.26 : -0.31); o.rotation.x = z > 0 ? 0.5 : -0.5; }
    for (const x of [-0.35, 0.4]) { const o = put(r, new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.035, 8, 26), kraft), x, 0, 0); o.rotation.y = PI / 2; } block(body, 0.16, 0.5, 0.3, -0.98, 1.18, 0, kraft); 
    const star = shape(Array.from({ length: 10 }, (_, k) => { const a = k * PI / 5 + PI / 2, q = k % 2 ? 0.09 : 0.2; return [cos(a) * q, sin(a) * q]; }), gold, 0.03); put(r, star, 0.2, 0, 0.275);
    const flame = group(r, -X / 2 - 0.16, 0, 0), tongues = [['#ff7a2e', 0.24, 1.15], ['#ffc83d', 0.17, 0.85], ['#fff6cf', 0.09, 0.5]].map(([c, q, L], k) => { const o = put(flame, new THREE.Mesh(new THREE.ConeGeometry(q, L, 18), lit(c, 0.95)), -L / 2, 0, k * 0.02); o.rotation.z = PI / 2; o.castShadow = false; return o; }); flame.visible = false;
    const sparks = new Bits(scene, 90, (k) => new THREE.Mesh(k % 3 ? new THREE.SphereGeometry(0.075, 8, 6) : new THREE.OctahedronGeometry(0.13), lit(['#ffe27a', '#ff8a3c', '#ff5f8f', '#7fd8ff'][k % 4], 1)));
    const seat = r.position.clone(); let off = 0, fuel = 1, burns = 0, on = false, dot = 0, hum = 0, best = 0;
    return {
      get got() { return burns; },
      home() { fuel = 1; on = false; off = 0; r.visible = true; r.position.copy(seat); r.rotation.z = 0.12; },
      /** in the air, with the jump held: up it goes, for as long as there is powder in it */
      push(dt, input) { const want = !!(input.down.jump || e.mate?.down.jump) && e.air > 0.1 && fuel > 0; if (want && !on) burns++; on = want; if (on) { fuel -= dt / 0.95; e.vy += (max(3.4, e.vy) - e.vy) * min(1, dt * 12) + 26 * dt; e.v = min(13, e.v + 9 * dt); } else if (!e.air) fuel = min(1, fuel + dt * 2.2); best = max(best, e.air); },
      step(dt, w) {
        if (e.state !== 'ride') on = false; flame.visible = on; const c = cos(e.tilt), s = sin(e.tilt), bx = e.x - 2.2 * c - 1.4 * s, by = e.y + 1.4 * c - 2.2 * s;
        if (on) { const f = w.reduced ? 1 : 0.8 + sin(e.t * 61) * 0.15 + sin(e.t * 37) * 0.15; flame.scale.set(f, 0.9 + (f - 0.8) * 0.5, 1); if ((dot -= dt) < 0) { dot = 0.022; sparks.add(bx, by, 0.1, rnd(-3, 1), rnd(-3, 1.5), rnd(0.5, 1), 6); } if ((hum -= dt) < 0) { hum = 0.09; w.audio._noise(0.16, 0.13, 520 + (1 - fuel) * 700, 0.7); } }
        else if (e.state === 'ride' && !w.reduced && (dot -= dt) < 0) { dot = 0.14; sparks.add(bx, by, 0.1, rnd(-1, 0), rnd(-0.5, 1), 0.4, 3, 0.6); }
        // …and when he stops it goes on without him, up, and off
        if (off && r.visible) { off += dt; const k = off - 1; r.rotation.z += (PI / 2 - r.rotation.z) * min(1, dt * 9); r.position.y = seat.y + k * 1.5 + k * k * 13; flame.visible = true; flame.scale.setScalar(1.15); const y = e.y + r.position.y; for (let i = 0; i < 2; i++) sparks.add(e.x + r.position.x + rnd(-0.1, 0.1), y - 1.1, 0.1, rnd(-1, 1), rnd(-4, -1), 0.6, 3);
          if (k > 0.72) { r.visible = false; for (let i = 0; i < 60; i++) { const a = i * PI / 15, q = 3.4 + Math.floor(i / 30) * 3; sparks.add(e.x + r.position.x, y, 0.2, cos(a) * q, sin(a) * q + 1, 1.3, 4, 1.8); } w.audio.boom(); w.audio._blip(880, 0.5, 'triangle', 0.16, 0.5); w.shake(0.3); } }
        sparks.update(dt); void tongues;
      },
      end(w) { off = 1; w.audio._noise(0.7, 0.2, 700, 0.6); },
      debug: () => ({ got: burns, gone: !r.visible, fuel: +fuel.toFixed(2), on, best: +best.toFixed(2) }),
    };
  },

  // ---- the ghost train --------------------------------------------------------------------------
  ghosts(e, g, body, scene) {
    const plum = M('#6b4fa8'), dark = M('#47327a'), lime = M('#b6e24a'), cream = M('#fff1d6'), glow = lit('#ffe27a', 0.95);
    // a round little tub with a scalloped edge and a big round lamp in front
    const side = [[-1.12, 0.32], [1.0, 0.32], [1.2, 0.56], [1.12, 0.92], [0.5, 0.98], [0.3, 0.84], [-0.4, 0.84], [-0.56, 1.5], [-0.8, 1.62], [-1.06, 1.46], [-1.2, 0.7]];
    for (const z of [0.44, -0.52]) { put(body, shape(side, plum, 0.08), 0, 0, z); put(body, shape(side.map(([x, y]) => [x * 1.04, y + (y > 0.6 ? 0.05 : -0.03)]), lime, 0.05), 0, 0, z > 0 ? 0.39 : -0.44); for (let k = 0; k < 7; k++) { const o = cyl(body, 0.15, 0.15, 0.03, -0.9 + k * 0.32, 0.42, z > 0 ? 0.535 : -0.535, k % 2 ? lime : cream); o.rotation.x = PI / 2; } }
    block(body, 2.1, 0.08, 0.86, -0.02, 0.36, 0, dark); block(body, 0.1, 0.56, 0.86, 1.1, 0.64, 0, plum, -0.12); block(body, 0.66, 0.07, 0.86, 0.8, 0.94, 0, plum, -0.1); block(body, 0.1, 1.1, 0.86, -0.98, 0.98, 0, plum, 0.12); block(body, 0.12, 0.6, 0.66, -0.62, 1.0, 0, lime, 0.12);
    const lamp = cyl(body, 0.24, 0.17, 0.26, 1.3, 0.96, 0, lime); lamp.rotation.z = -PI / 2 - 0.05; const eye = ball(body, 0.2, 1.42, 0.96, 0, glow); eye.scale.x = 0.5;
    const beam = put(body, new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[1.45, 1.05], [6.6, 2.5], [6.6, -0.1], [1.45, 0.86]].map(([x, y]) => new THREE.Vector2(x, y)))), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0.08, depthWrite: false })), 0, 0, -0.3); beam.castShadow = beam.receiveShadow = false;
    const f = group(body, -0.98, 2.28, -0.3); cyl(body, 0.03, 0.03, 0.9, -0.95, 1.9, -0.3, cream, 8); put(f, shape([[0, 0.02], [-0.62, -0.14], [-0.4, -0.2], [-0.62, -0.32], [0, -0.42]], lime, 0.03), 0, 0, 0); e.flag = f; axle(e, g, [-0.68, 0.74], 0.33, 1.42, '#b6e24a');
    // five of them behind the road. Under every sheet is somebody
    const d = e.def, WHO = [['owl', 1.35], ['hedgehog', 1.5], ['mole', 1.05], ['moth', 1.45], ['bat', 1.6], ['frog', 1.5]], sheet = M('#f4f1ff', 'felt'), ink = M('#3a2f5c'), pink = M('#ff9fb6');
    const list = [9, 15.5, 22, 32.5, 37.5, 42].filter((x) => d.x + x < d.end - 3).map((dx, k) => {
      const x = d.x + dx, q = group(scene, x, G, -0.92), friend = piece('residents', WHO[k][0], WHO[k][1] * 0.95, 0.5, 1), up = group(q), gs = group(up); up.add(friend); friend.position.y = 0; const lamp = new THREE.PointLight('#c9b6ff', 0, 5, 1.6); q.add(lamp); lamp.position.set(0, 1.4, 1.2);
      // the sheet: a dome with a wavy hem, two eyes and a round mouth
      const s = new THREE.Shape(); s.moveTo(-0.78, 0.06); s.bezierCurveTo(-0.78, 1.0, -0.66, 2.16, 0, 2.18); s.bezierCurveTo(0.66, 2.16, 0.78, 1.0, 0.78, 0.06); for (let i = 0; i < 4; i++) s.quadraticCurveTo(0.78 - (i + 0.5) * 0.39, i % 2 ? 0.34 : -0.12, 0.78 - (i + 1) * 0.39, 0.06);
      const cloth = put(gs, new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 14 }), sheet), 0, 0, 0.1); void cloth;
      const eyes = [-0.24, 0.24].map((X) => { const o = put(gs, new THREE.Mesh(new THREE.CircleGeometry(0.14, 22), ink), X, 1.5, 0.275); o.scale.y = 1.3; const c = put(gs, new THREE.Mesh(new THREE.CircleGeometry(0.045, 12), cream), X + 0.05, 1.58, 0.285); void c; return o; }), mouth = put(gs, new THREE.Mesh(new THREE.CircleGeometry(0.13, 22), ink), 0, 1.12, 0.275); for (const X of [-0.44, 0.44]) put(gs, new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), pink), X, 1.26, 0.274);
      const arms = [-1, 1].map((S) => { const o = group(gs, S * 0.6, 1.05, 0.2); const m = put(o, new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 12), sheet), S * 0.24, 0.12, 0); m.rotation.z = -S * 1.05; o.userData.s = S; return o; });
      return { q, up, gs, friend, eyes, mouth, arms, lamp, x, y: G, k };
    });
    let frights = 0;
    const o = {
      get got() { return frights; }, list,
      settle() { for (const h of list) h.q.position.y = h.y = max(G, e.ground(h.x)); },
      home() { frights = 0; for (const h of list) { Object.assign(h, { st: 'hid', t: 0, a: 0, v: 0 }); h.gs.visible = true; h.gs.position.set(0, 0, 0); h.gs.rotation.z = 0; h.up.position.y = -2.7; h.q.visible = false; h.friend.visible = true; } },
      /** he hops: whoever is near him has the fright of their life */
      hop() { for (const h of list) if ((h.st === 'boo' || h.st === 'wait') && abs(h.x - e.x) < 4.2) { h.st = 'eek'; h.t = 0; frights++; o.eek = h; } },
      step(dt, w) {
        const h0 = min(dt, 0.03), ride = e.state === 'ride', still = w.reduced; if (o.eek) { w.audio._blip(520, 0.4, 'triangle', 0.2, 2.3); w.audio.found(2); w.paper(o.eek.x, o.eek.y + 1.6, 10, 0.7); o.eek = null; }
        for (const h of list) {
          h.t += dt; if (h.st === 'hid' && ride && e.x > h.x - 5.6 && e.x < h.x + 1) { h.st = 'boo'; h.t = 0; h.q.visible = true; w.audio._blip(240, 0.5, 'sine', 0.2, 1.6); }
          if (h.st === 'hid') { h.lamp.intensity = 0; continue; }
          spring(h, 1, h0, 90, 9); h.up.position.y = -2.7 * (1 - h.a); h.lamp.intensity = 5 * clamp(h.a, 0, 1);
          const wave = still ? 0.4 : sin(e.t * 7 + h.k) * 0.4; h.arms.forEach((m) => { m.rotation.z = m.userData.s * (h.st === 'eek' ? 1.1 : 0.45 + wave); });
          if (h.st === 'boo') { h.gs.rotation.z = still ? 0 : sin(e.t * 3 + h.k) * 0.07; h.mouth.scale.setScalar(1 + (still ? 0 : sin(e.t * 9) * 0.2)); }
          // the sheet goes up like a kite, and there is somebody standing there who feels a bit silly
          else if (h.st === 'eek') { const t = h.t; h.gs.position.set(t * 1.1, still ? t * 4 : t * 3 + t * t * 5, 0); h.gs.rotation.z = still ? 0 : sin(t * 9) * 0.3; h.eyes.forEach((m) => m.scale.set(1.35, 1.75, 1)); if (t > 1.3) h.gs.visible = false; h.friend.position.y = still ? 0 : abs(sin(t * 8)) * 0.5 * exp(-t * 1.1); h.friend.rotation.z = still ? 0 : sin(t * 11) * 0.09 * exp(-t * 0.7); }
        }
      },
      land() {},
      roll(w) { w.audio.squeak(0.5); },
      debug: () => ({ got: frights, up: list.filter((h) => h.st !== 'hid').length, all: list.length }),
    }; return o;
  },

  // ---- the road roller ----------------------------------------------------------------------
  stomp(e, g, body, scene) {
    const yel = M('#ffc22e'), dk = M('#3a3f4a'), red = M('#e8542e'), cream = M('#fff1d6'), st = M('#aeb8c2'), blue = M('#3f86b8');
    block(body, 1.5, 0.52, 0.86, -0.42, 0.86, 0, yel); block(body, 1.5, 0.12, 0.9, -0.42, 0.62, 0, dk); block(body, 0.5, 0.42, 0.8, 0.42, 1.0, 0, yel, -0.12); for (let k = 0; k < 3; k++) block(body, 0.05, 0.26, 0.03, 0.3 + k * 0.11, 1.0, 0.42, dk, -0.12);
    block(body, 0.12, 0.62, 0.7, -0.78, 1.3, 0, red, 0.12); for (const z of [0.445, -0.445]) for (let k = 0; k < 5; k++) block(body, 0.13, 0.17, 0.02, -1.02 + k * 0.28, 0.72, z, k % 2 ? cream : red, -0.5);
    // a roof to sit under, on four sticks, scalloped
    for (const [x, z] of [[-1.05, 0.4], [-1.05, -0.4], [0.5, 0.4], [0.5, -0.4]]) cyl(body, 0.04, 0.04, 1.75, x, 1.95, z, dk, 10); block(body, 1.95, 0.1, 1.04, -0.28, 2.86, 0, blue); for (const z of [0.53, -0.53]) for (let k = 0; k < 8; k++) { const o = cyl(body, 0.122, 0.122, 0.03, -1.13 + k * 0.243, 2.79, z, k % 2 ? cream : blue); o.rotation.x = PI / 2; }
    const pipe = cyl(body, 0.08, 0.1, 0.6, 0.55, 1.48, -0.2, dk); void pipe; cyl(body, 0.11, 0.11, 0.09, 0.55, 1.8, -0.2, red);
    // the big drum, on two arms, and a pair of fat wheels
    const drum = group(g, 1.02, 0.6, 0); const dr = cyl(drum, 0.6, 0.6, 1.36, 0, 0, 0, st, 40); dr.rotation.x = PI / 2; for (const z of [0.69, -0.69]) { for (const [r, m, k] of [[0.48, yel, 0], [0.16, dk, 0.02]]) { const o = cyl(drum, r, r, 0.03, 0, 0, z + Math.sign(z) * k, m, 34); o.rotation.x = PI / 2; } for (let k = 0; k < 5; k++) { const a = k * PI * 0.4, o = cyl(drum, 0.08, 0.08, 0.03, cos(a) * 0.32, sin(a) * 0.32, z + Math.sign(z) * 0.02, k ? cream : red, 16); o.rotation.x = PI / 2; } }
    for (const z of [0.8, -0.8]) block(body, 1.0, 0.13, 0.09, 0.62, 0.72, z, red, -0.2); block(body, 0.12, 0.13, 1.68, 0.18, 0.82, 0, red);
    const back = pair(0.46, 1.36, '#ffc22e'); back.position.set(-0.78, 0.46, 0); g.add(back); e.wheels = [back]; e.flag = new THREE.Group();
    // the tins: out of the workmen's hut, all along the road
    const d = e.def, PAINT = [['#ef6b57', '#fff1d6'], ['#4aa7c9', '#fff1d6'], ['#7dbb62', '#ffe08a'], ['#f6c445', '#e8542e'], ['#8f7cc8', '#fff1d6']];
    const list = [5.5, 7.2, 8.9, 12.5, 15, 17.4, 20, 22.4, 25.2, 26.6].filter((x) => d.x + x < d.end - 2).map((dx, k) => {
      const x = d.x + dx, q = group(scene, x, G, 0.1), o = group(q), [a, b] = PAINT[k % 5], r = 0.3 + (k % 3) * 0.05, h = 0.72 + (k % 2) * 0.22;
      cyl(o, r, r, h, 0, h / 2, 0, st, 30); cyl(o, r + 0.012, r + 0.012, h * 0.68, 0, h / 2, 0, M(a), 30); cyl(o, r + 0.02, r + 0.02, h * 0.2, 0, h * 0.52, 0, M(b), 30); for (const y of [0.03, h - 0.03]) { const t = ring(o, r, 0.03, 0, y, 0, st); t.rotation.x = PI / 2; } return { q, o, x, h, k, y: G };
    });
    const puff = new Bits(scene, 16, () => new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), M('#f7f2e8', 'felt'))); let n = 0, smoke = 0;
    return {
      feel: { cruise: 6, fast: 8.4, slow: 2.9, hop: 7.4 }, get got() { return n; }, list,
      settle() { for (const c of list) { c.q.position.y = c.y = max(G, e.ground(c.x)); c.q.rotation.z = Math.atan(e.slope(c.x)); } },
      home() { n = 0; for (const c of list) { Object.assign(c, { flat: false, t: 9, a: 0, v: 0 }); c.o.scale.set(1, 1, 1); c.o.position.y = 0; c.o.rotation.z = 0; } },
      step(dt, w) {
        const h0 = min(dt, 0.03), ride = e.state === 'ride'; drum.rotation.z -= e.v * dt / 0.6; drum.position.y = 0.6;
        for (const c of list) {
          c.t += dt; c.v -= 26 * h0; c.a += c.v * h0; if (c.a < 0) { c.a = 0; c.v = c.v < -3 ? -c.v * 0.3 : 0; } c.o.position.y = c.a; if (c.a > 0 && !c.flat && !w.reduced) c.o.rotation.z = sin(c.t * 14) * 0.16; else c.o.rotation.z *= 0.8;
          if (!c.flat && ride && e.x + 1.15 > c.x && e.y < c.y + 1.3 + c.a) { c.flat = true; c.t = 0; n++; const f = NOTE[min(n - 1, NOTE.length - 1)] / 2; w.audio._blip(f, 0.3, 'triangle', 0.24, 1); w.audio._blip(f * 2.76, 0.12, 'square', 0.05, 1); w.audio._noise(0.08, 0.16, 1700, 3); w.paper(c.x, c.y + 0.2, 5, 0.4); e.sv += 2; }
          if (c.flat) { const u = min(1, c.t / 0.12), k = 1 - 0.9 * u + (c.t < 0.5 && c.t > 0.12 ? sin((c.t - 0.12) * 30) * 0.05 * (0.5 - c.t) * 2 : 0); c.o.scale.set(1 + u * 0.5, max(0.08, k), 1 + u * 0.35); }
        }
        if (ride && !w.reduced && (smoke -= dt) < 0) { smoke = 0.22; puff.add(e.x + 0.45, e.y + 1.95, -0.2, -1.2, 1.6, 0.9, -1, 0.9); } puff.update(dt);
      },
      /** down it comes, all of it, and everything on the road jumps */
      land(w, k) { w.shake(0.55); w.dust?.('dirt', e.x + 0.6, e.y + 0.2, 0.8); for (const c of list) if (abs(c.x - e.x) < 7) { c.v = c.flat ? 3 : 4.6 + k * 2; c.t = c.flat ? c.t : 0; } },
      end(w) { w.dust?.('dirt', e.x + 1, e.y + 0.3, 1); },
      roll(w) { w.audio.chuff(0.6); },
      debug: () => ({ got: n, all: list.length, up: +max(...list.map((c) => c.a)).toFixed(2) }),
    };
  },
};
