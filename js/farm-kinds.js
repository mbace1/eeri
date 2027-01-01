// EERI: THE FARM, ANOTHER KIND EVERY TIME. 3-1 has the hens, the sheep, the hay and the dog. In 3-2 and 3-3
// somebody else does it, and what he can do with them is the same:
//   ducks    he comes, and up they go, once round over his head and down again where they were
//   chicks   they roll up into balls of fluff and roll away, and then there are legs on them again
//   cow      a back to bounce on, with a bell
//   pig      fast asleep, and as good as a trampoline. It blows a bubble, and that bursts
//   jack     the box a rooster jumps out of, higher every time
//   pillows  three of them on top of each other, full of feathers
//   goat     it comes along like the dog, but it does not fetch the ball: it heads it back up
//   board    a hen on a skateboard. She does fetch it
import * as THREE from 'three';
import { put, block, cyl, ball, ring, group, M, lit } from './domino-events.js?v=135';
import { Puppet, piece } from './farm-cast.js?v=135';
import { GROUND } from './parts.js?v=135';

const { sin, cos, PI, max, min, abs, floor, sign, exp } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
/** bits that fly up and come down (js/farm-events.js has the same, and imports this file) */
function bits(scene, colours, n, geo = new THREE.SphereGeometry(0.08, 8, 6), low = GROUND) {
  const list = Array.from({ length: n }, (_, k) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: colours[k % colours.length], side: THREE.DoubleSide })); m.visible = false; scene.add(m); return { m, t: 9 }; }); let i = 0;
  return { puff(x, y, c, k = 1, z = 0.4) { for (; c > 0; c--) { const p = list[i++ % n]; p.t = 0; p.vx = rnd(-3, 3) * k; p.vy = rnd(2, 6) * k; p.s = rnd(-7, 7); p.m.position.set(x + rnd(-0.3, 0.3), y, z + rnd(-0.2, 0.4)); p.m.visible = true; } },
    step(dt, float = 0) { for (const p of list) { if (p.t > 1.5) continue; p.t += dt; p.vy = max(float ? -1.2 : -20, p.vy - (float ? 11 : 22) * dt); p.vx *= exp(-dt * 1.6); p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.rotation.z += p.s * dt; p.m.scale.setScalar(max(0.01, 1 - p.t / 1.5)); p.m.visible = p.t < 1.45 && p.m.position.y > low - 0.1; } } };
}
const who = (w, ride) => (ride ? w.exc.x : w.x);

// ---- in place of the hens -----------------------------------------------------------------
export const FLOCK = {
  ducks(scene, level, def) {
    const down = bits(scene, ['#ffffff', '#fff0c8'], 16, new THREE.CircleGeometry(0.12, 6).scale(1, 0.45, 1)), S = { flown: 0 }, white = M('#fff6e2', 'felt'), tip = M('#e9d2a0', 'felt');
    const list = def.xs.map((x, k) => {
      const p = new Puppet('duck', 0.9 + (k % 3) * 0.07); scene.add(p.g); const wings = [-1, 1].map((s) => { const g = group(p.it, -0.02 * p.W, 0.12 * p.W, s > 0 ? 0.16 : -0.12); const a = ball(g, 0.3, -0.12, 0.2, 0, white); a.scale.set(0.8, 1.15, 0.22); const b = ball(g, 0.2, -0.2, 0.46, 0, tip); b.scale.set(0.8, 1.1, 0.2); g.visible = false; return g; });
      return { p, wings, home: x, x, y: 0, z: k % 2 ? 0.55 : -0.3, u: -1, late: 0, dir: k % 2 ? -1 : 1, t: k * 1.7, calm: 0, k };
    });
    const free = (x, y) => !level.solidCell(floor(x), floor(GROUND + y));
    return { at: () => list.map((h) => h.x), update(dt, w) {
      const ride = w.mode === 'riding' && w.exc, X = who(w, ride); down.step(dt, 1);
      for (const h of list) {
        h.t += dt; h.calm -= dt;
        if (h.u < 0 && h.calm < 0 && abs(h.x - X) < (ride ? 5.5 : 2.3) && (ride || w.y < GROUND + 2.6)) {
          // one of them is up, and so are all of them
          const s = h.x >= X ? 1 : -1; S.flown++; w.audio.quack(); for (const q of list) if (q.u < 0 && abs(q.home - h.home) < 7) { q.u = 0; q.late = abs(q.home - h.home) * 0.05; q.out = s; q.p.talk = 0.8; }
        }
        let walk = 0;
        if (h.u >= 0) {
          if ((h.late -= dt) > 0) { h.p.update(dt, { still: w.reduced }); continue; }
          if (!h.up) { h.up = true; down.puff(h.x, GROUND + 0.6, 4, 0.7); [523, 587, 659, 784, 880][h.k % 5] && w.audio._blip([523, 587, 659, 784, 880][h.k % 5], 0.16, 'triangle', 0.12, 1.2); }
          h.u += dt / 4.4; const u = min(1, h.u), a = u * PI * 2, was = h.x, y = 4.7 * sin(PI * u) ** 0.7 + sin(h.t * 5) * 0.06, x = h.home + h.out * 5.4 * sin(a) * (0.9 + 0.1 * cos(a)); if (free(x, y + 0.3) || abs(x - h.home) < 1) h.x = x; h.y = max(0, y); h.dir = h.x > was + 1e-4 ? 1 : h.x < was - 1e-4 ? -1 : h.dir;
          if (h.u >= 1) { h.u = -1; h.up = false; h.x = h.home; h.y = 0; h.calm = 1.6; h.p.squash(4); down.puff(h.x, GROUND + 0.2, 3, 0.5); }
        } else walk = !w.reduced && sin(h.t * 0.9) > 0.55 ? 0.9 : 0;
        const air = h.u >= 0; for (const [j, g] of h.wings.entries()) { g.visible = air; g.rotation.z = 0.2; g.rotation.x = air ? (j ? 1 : -1) * (0.7 + sin(h.t * 24) * 0.85) : 0; } h.p.legs.forEach((l) => { l.visible = !air; });
        const g = h.p.g; g.position.set(h.x, GROUND + h.y, air ? 0.75 : h.z); g.scale.x += (h.dir - g.scale.x) * min(1, dt * 9); g.rotation.z = air ? h.dir * clamp((0.5 - h.u) * 0.7, -0.3, 0.3) : 0; h.p.update(dt, { walk, nod: air ? 0 : sin(h.t * 1.1 + h.k) > 0.7 ? 0.5 : 0, still: w.reduced });
      }
    }, debug: () => ({ flown: S.flown, high: max(...list.map((h) => h.y)), down: list.every((h) => h.u < 0) }) };
  },

  chicks(scene, level, def) {
    const COL = ['#ffd84a', '#ffe27a', '#ffc93a'], beak = M('#f0862c'), ink = new THREE.MeshBasicMaterial({ color: '#1a1410' }), S = { rolled: 0 }, down = bits(scene, ['#ffe27a', '#fff3b8'], 16, new THREE.CircleGeometry(0.09, 6).scale(1, 0.5, 1)), list = [];
    def.xs.forEach((X, i) => { for (let k = 0; k < 3; k++) {
      const r = 0.24 + ((i + k) % 3) * 0.025, x = X + (k - 1) * 0.72, g = group(scene, x, GROUND, k % 2 ? 0.5 : -0.2 + (k > 1 ? 0.75 : 0)), roll = group(g), fuzz = M(COL[(i + k) % 3], 'felt'); ball(roll, r, 0, 0, 0, fuzz); for (const [a, b] of [[0.4, 0.5], [2.3, -0.4], [4.2, 0.2]]) ball(roll, r * 0.36, cos(a) * r * 0.78, sin(a) * r * 0.78, b * r, fuzz);
      const face = group(g), head = ball(face, r * 0.68, r * 0.5, r * 1.02, 0, fuzz); void head; const n = put(face, new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.13, 10), beak), r * 1.22, r * 0.98, 0); n.rotation.z = -PI / 2; for (const s of [-1, 1]) ball(face, 0.032, r * 0.94, r * 1.2, s * r * 0.36, ink); const tuft = ball(face, 0.05, r * 0.42, r * 1.74, 0, fuzz); tuft.scale.y = 1.8; const wing = ball(face, r * 0.5, -r * 0.18, r * 0.05, r * 0.86, M('#f0b52a', 'felt')); wing.scale.set(1.2, 0.8, 0.35);
      const legs = [-1, 1].map((s) => { const q = group(g, s * 0.07, 0, s * 0.05); cyl(q, 0.018, 0.018, 0.14, 0, -r - 0.05, 0, beak); block(q, 0.11, 0.03, 0.07, 0.025, -r - 0.11, 0, beak); return q; });
      list.push({ g, roll, face, legs, wing, r, x, home: X, z: g.position.z, vx: 0, y: 0, vy: 0, t: 9, k: 0, dir: k % 2 ? -1 : 1, s: rnd(0, 6), hop: rnd(1, 4), i: list.length }); } });
    return { at: () => list.map((h) => h.x), update(dt, w) {
      const ride = w.mode === 'riding' && w.exc, X = who(w, ride), h0 = min(dt, 0.03); down.step(dt, 1);
      for (const h of list) {
        h.t += dt; h.s += dt;
        if (h.t > 2.3 && abs(h.x - X) < (ride ? 5.5 : 1.7) && (ride || w.y < GROUND + 2.2)) { const s = h.x >= X ? 1 : -1; h.t = 0; h.vx = s * rnd(4.5, 8.5); h.vy = rnd(2.5, 5); h.dir = s; S.rolled++; down.puff(h.x, GROUND + 0.4, 1, 0.6); if (h.i % 3 === 0) w.audio._blip(1320 + (h.i * 137) % 500, 0.07, 'triangle', 0.1, 1.35); }
        const up = h.t > 1.7; h.k += ((h.t < 1.7 ? 1 : 0) - h.k) * min(1, dt * 14);
        if (up && h.told !== true) { h.told = true; if (h.t < 3 && h.i % 2 === 0) w.audio._blip(1760 + (h.i * 91) % 400, 0.06, 'triangle', 0.08, 1.25); h.vy = 2.4; } if (!up) h.told = false;
        const nx = h.x + h.vx * h0; if (level.solidCell(floor(nx), GROUND - 1) && !level.solidCell(floor(nx), GROUND) && abs(nx - h.home) < 9) h.x = nx; else h.vx *= -0.5; h.vx *= exp(-h0 * (up ? 9 : 1.3)); h.vy -= 22 * h0; h.y = max(0, h.y + h.vy * h0); if (!h.y && h.vy < 0) h.vy = h.vy < -2 && !up ? -h.vy * 0.45 : 0;
        if (up && !w.reduced && (h.hop -= dt) < 0) { h.hop = rnd(1.4, 4); h.vy = 2.2; if (abs(h.x - h.home) > 1.4) h.dir = sign(h.home - h.x); h.vx = h.dir * 2.6; }
        // …and they do not go through each other
        for (const q of list) if (q !== h && abs(q.x - h.x) < h.r + q.r - 0.06 && abs(q.z - h.z) < 0.3 && abs(q.y - h.y) < 0.3) { const d = h.x >= q.x ? 1 : -1; h.vx += d * 9 * h0; q.vx -= d * 9 * h0; }
        const legs = 0.12 * (1 - h.k); h.g.position.set(h.x, GROUND + h.y + h.r + legs, h.z); h.g.scale.x = h.dir; h.roll.rotation.z -= h.vx * h0 / h.r * h.dir; h.face.scale.setScalar(max(0.01, 1 - h.k)); h.face.visible = h.k < 0.97; h.face.rotation.z = sin(h.s * 2.1) * 0.06; h.wing.rotation.z = sin(h.s * 9) * 0.12; h.legs.forEach((l, j) => { l.visible = h.k < 0.5; l.rotation.z = abs(h.vx) > 0.4 ? sin(h.s * 22 + j * PI) * 0.6 : 0; });
      }
    }, debug: () => ({ rolled: S.rolled, down: list.every((h) => h.t > 2 && !h.y), of: list.length }) };
  },
};

// ---- in place of the sheep: whose back it is ------------------------------------------------
export const BACKS = {
  cow(scene) {
    const p = new Puppet('cow', 0.86), S = { rung: 0, a: 0, v: 0 }; const milk = bits(scene, ['#ffffff', '#fdf6e8'], 14);
    return { p, top: 1.98, half: 1.25, hit(w, x) { const n = [659, 784, 988, 1175][S.rung++ % 4]; w.audio.moo(); w.audio._blip(n, 0.7, 'sine', 0.16, 1); w.audio._blip(n * 2.7, 0.25, 'sine', 0.05, 1); S.v += 12; milk.puff(x - 0.25 * p.g.scale.x, GROUND + 0.75, 6, 0.55, 0.3); },
      step(dt, w) { milk.step(dt); const h = min(dt, 0.03); S.v += (-S.a * 70 - S.v * 3) * h; S.a = clamp(S.a + S.v * h, -0.45, 0.45); p.gift.rotation.z = S.a; }, debug: () => ({ rung: S.rung }) };
  },
  pig(scene) {
    const p = new Puppet('pig', 2.35), S = { popped: 0, k: 0, t: 0, gone: 0 }; p.legs.forEach((l) => { l.visible = false; }); p.y0 = 0.31 * p.W; const cap = group(p.head, -0.1 * p.W, 0.3 * p.W, 0.06); cap.rotation.z = 0.45; const blue = M('#4a7fc9', 'felt'), cream = M('#fff1d2', 'felt'); ring(cap, 0.33, 0.1, 0, 0, 0, cream).rotation.x = PI / 2; put(cap, new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.8, 22), blue), 0, 0.4); ball(cap, 0.12, 0, 0.84, 0, cream);
    const straw = group(scene), gold = M('#e9b645', 'balsa'); const mk = (x) => { for (let k = 0; k < 26; k++) block(straw, 0.75, 0.05, 0.05, x - 1.5 + (k * 0.618 % 1) * 3, GROUND + 0.05 + (k % 4) * 0.05, -0.25 + (k * 0.37 % 1) * 0.9, gold, (k * 1.7 % 1) * 0.7 - 0.35); };
    const film = put(scene, new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: 0.55, depthWrite: false }))); film.castShadow = false; const spark = put(film, new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })), -0.35, 0.45, 0.72); spark.castShadow = false; const drops = bits(scene, ['#dff4ff', '#ffffff'], 12);
    return { p, top: 1.62, half: 1.2, asleep: true, set(x) { mk(x); }, hit(w, x) { w.audio.oink(1); if (S.k > 0.25) { S.popped++; w.audio._blip(900, 0.06, 'sine', 0.24, 2.4); drops.puff(film.position.x, film.position.y, 8, 0.6, 0.6); } S.gone = 0.9; S.t = 0; },
      step(dt, w) { drops.step(dt); S.t += dt; S.gone -= dt; const near = abs(w.x - p.g.position.x) < 9, q = (S.t % 3.4) / 3.4, k = S.gone > 0 ? 0 : q < 0.62 ? q / 0.62 : max(0.12, 1 - (q - 0.62) * 2.2); S.k += (k - S.k) * min(1, dt * 6); if (!S.snore && q < 0.1 && near && !w.reduced && w.mode === 'foot') { S.snore = true; w.audio._noise(0.7, 0.035, 170, 2.5); } if (q > 0.5) S.snore = false;
        const r = 0.05 + 0.34 * S.k, d = p.g.scale.x; film.scale.setScalar(r); film.position.set(p.g.position.x + d * (0.71 * p.W + r * 0.6), GROUND + 0.36 * p.W + r * 0.25, 0.5); film.visible = S.gone <= 0; if (!w.reduced) p.it.scale.y *= 1 + 0.035 * sin(q * PI * 2 - 1); }, debug: () => ({ popped: S.popped }) };
  },
};

// ---- in place of the hay ------------------------------------------------------------------
export const cushion = (() => { let g; return () => { if (g) return g; g = new THREE.SphereGeometry(1, 34, 20); const p = g.attributes.position, f = (v, e) => sign(v) * abs(v) ** e; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i), 0.5), f(p.getY(i), 0.85), f(p.getZ(i), 0.5)); g.computeVertexNormals(); return g; }; })();
export const SPRINGY = {
  jack(g, scene, def, top) {
    const S = { a: 0, v: 0, lid: 0, to: 0, n: 0 }, red = M('#d8473f'), blue = M('#3f8fc0'), cream = M('#fff1d2'), gold = M('#efb63c'), W = 2.3, H = top - 0.12;
    block(g, W, H, 1.3, 0, H / 2, 0, red); for (const y of [0.09, H - 0.09]) block(g, W + 0.1, 0.18, 1.4, 0, y, 0, blue); for (const x of [-1, 1]) block(g, 0.18, H, 1.4, x * (W / 2 - 0.02), H / 2, 0, blue); for (const x of [-0.6, 0, 0.6]) { const q = block(g, 0.32, 0.32, 0.05, x, H / 2, 0.66, x ? cream : gold, PI / 4); void q; }
    const crank = group(g, W / 2 + 0.1, H * 0.5, 0.2); cyl(crank, 0.06, 0.06, 0.3, 0.08, 0, 0, gold).rotation.z = PI / 2; const arm = group(crank, 0.22); block(arm, 0.08, 0.42, 0.08, 0, 0.17, 0, gold); ball(arm, 0.1, 0.06, 0.38, 0, red);
    const lid = group(g, -W / 2, H, 0); block(lid, W + 0.12, 0.12, 1.42, W / 2, 0.06, 0, blue); const coil = group(g, 0, H - 0.1, -0.15), loops = Array.from({ length: 9 }, () => { const q = ring(coil, 0.36, 0.05, 0, 0, 0, gold); q.rotation.x = PI / 2 + 0.12; return q; }), head = group(coil), bird = piece('farm_cast2', 'roosterTalk', 1.35, 0.4, 0.85); bird.position.z = 0.1; head.add(bird); ball(head, 0.42, 0, -0.02, 0, cream).scale.y = 0.4; const paper = bits(scene, ['#d8473f', '#3f8fc0', '#efb63c', '#7dbb62'], 20, new THREE.PlaneGeometry(0.16, 0.1), def.cy);
    return { hit(n, w) { S.to = 1.1 + 0.75 * min(n, 3); S.hold = 0.75; S.n++; S.v += 9; paper.puff(def.x, def.cy + top + 0.3, 5 + n * 2, 1 + n * 0.12); [392, 494, 587].slice(0, min(n, 3)).forEach((f, i) => setTimeout(() => w.audio._blip(f, 0.12, 'triangle', 0.16, 1.1), i * 70)); if (n >= 2) w.audio.cluck(); },
      step(dt, w, near) { paper.step(dt, 1); const h = min(dt, 0.03); S.hold = (S.hold || 0) - h; const to = S.hold > 0 ? S.to : 0; S.v += ((to - S.a) * (to ? 230 : 60) - S.v * (to ? 11 : 13)) * h; S.a = max(0, S.a + S.v * h); const a = S.a; S.lid += (clamp(a * 3, 0, 2.2) - S.lid) * min(1, h * 22); lid.rotation.z = S.lid + (near && a < 0.05 && !w.reduced ? abs(sin(performance.now() / 110)) * 0.05 : 0); coil.visible = a > 0.06; loops.forEach((q, i) => { q.position.set(sin(a * 6 + i) * 0.03, a * i / 9, 0); }); head.position.y = a + 0.1; head.rotation.z = sin(performance.now() / 70) * 0.12 * min(1, a); arm.rotation.x += (abs(S.v) * 0.8 + (near && !w.reduced ? 2 : 0)) * h; }, debug: () => ({ sprung: S.n, out: +S.a.toFixed(2) }) };
  },
  pillows(g, scene, def, top) {
    const S = { a: 0, v: 0, n: 0 }, n = 3, H = top / n, feathers = bits(scene, ['#ffffff', '#fff4dc'], 26, new THREE.CircleGeometry(0.13, 8).scale(1, 0.4, 1), def.cy), list = ['#7fb7e6', '#f29bb0', '#ffe08a'].map((c, k) => { const q = group(g, (k - 1) * 0.07, H * k, 0), b = put(q, new THREE.Mesh(cushion(), M(c, 'felt')), 0, H / 2); b.scale.set(1.55 - k * 0.09, H * 0.62, 0.72); const seam = put(q, new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 60), M('#fff6e2', 'felt')), 0, H / 2); void seam; seam.visible = false; const dots = M(['#ffffff', '#ffe9ef', '#f0862c'][k], 'felt'); for (let i = 0; i < 6; i++) { const d = cyl(q, 0.09, 0.09, 0.03, -1.05 + i * 0.42, H / 2 + (i % 2 ? 0.08 : -0.08), 0.7, dots); d.rotation.x = PI / 2; } for (const s of [-1, 1]) for (const z of [-1, 1]) ball(q, 0.085, s * (1.5 - k * 0.09), H / 2, z * 0.62, dots); return q; });
    return { hit(k, w) { S.v -= 7 + k; S.n++; feathers.puff(def.x, def.cy + top, 5 + 3 * k, 0.9 + k * 0.15); w.audio._noise(0.28, 0.16, 380, 0.7); w.audio._blip([330, 415, 523][min(k, 3) - 1], 0.22, 'sine', 0.18, 1.2); },
      step(dt, w, near) { feathers.step(dt, 1); const h = min(dt, 0.03); S.v += (-S.a * 170 - S.v * 8) * h; S.a = clamp(S.a + S.v * h, -0.6, 0.35); const u = 1 + S.a + (near && !w.reduced ? sin(performance.now() / 170) * 0.03 : 0); list.forEach((q, k) => { q.position.y = H * k * u; q.scale.set(1 + (1 - u) * 0.3, u, 1 + (1 - u) * 0.3); q.rotation.z = (k - 1) * 0.03 + S.a * (k - 1) * 0.12; }); }, debug: () => ({ sprung: S.n }) };
  },
};

// ---- in place of the dog -------------------------------------------------------------------
export const PALS = {
  goat: () => { const p = new Puppet('goat', 0.86); return { p, voice(w) { w.audio.baa(0.7); }, wag: 0.2,
    /** it has the ball: up with it, and only the third time does he get it back */
    has(ball, me, w) { me.heads = (me.heads || 0) + 1; p.squash(7); p.head.rotation.z = 0.6; if (me.heads % 3) { ball.t = 0.25; ball.vy = 11; ball.vx = me.dir * 2.4; ball.vz = 0; w.audio._blip(330 + 90 * (me.heads % 3), 0.12, 'triangle', 0.24, 0.7); return; } ball.t = 9; w.audio.baa(1); } }; },
  board: () => {
    const p = new Puppet('hen', 1.15), up = 0.42; p.y0 += up; const b = group(p.g), deck = block(b, 1.25, 0.08, 0.42, 0, 0.39, 0.02, M('#3fa9b5')); void deck; for (const s of [-1, 1]) { block(b, 0.26, 0.08, 0.42, s * 0.7, 0.45, 0.02, M('#3fa9b5'), s * 0.5); block(b, 0.1, 0.1, 0.36, s * 0.42, 0.3, 0.02, M('#8d949c')); } block(b, 1.0, 0.02, 0.36, 0, 0.44, 0.02, M('#ffd84a')); const wheels = [-1, 1].flatMap((s) => [-1, 1].map((z) => { const q = group(b, s * 0.42, 0.17, z * 0.19 + 0.02); cyl(q, 0.16, 0.16, 0.09, 0, 0, 0, M('#e2574c')).rotation.x = PI / 2; block(q, 0.2, 0.04, 0.1, 0, 0, 0, M('#fff1d2')); return q; }));
    const helmet = group(p.head, 0.02 * p.W, 0.27 * p.W, 0.02), dome = put(helmet, new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 10, 0, PI * 2, 0, PI / 2), M('#e2574c'))); dome.scale.z = 0.8; block(helmet, 0.46, 0.05, 0.3, 0.02, 0, 0, M('#fff1d2'));
    return { p, glide: true, voice(w) { w.audio.cluck(); }, wag: 0.15, step(me, dt, w) { for (const q of wheels) q.rotation.z -= abs(me.vx) * dt / 0.16; me.turn = me.air ? (me.turn || 0) + (w.reduced ? 0 : dt * 9) : 0; b.rotation.z = me.air ? clamp(me.vy * 0.03, -0.3, 0.3) : 0; if (!me.air && abs(me.vx) > 3 && (me.rum = (me.rum || 0) - dt) < 0 && abs(w.x - me.x) < 12) { me.rum = 0.2; w.audio._noise(0.12, 0.025, 260, 1.5); } } };
  },
};
