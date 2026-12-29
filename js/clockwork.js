// EERI: WHAT WORKS AWAY BEHIND HIM. A set on a table is alive when something in it is busy
// (owner, 2026-12-29: "a living handcrafted diorama … animated scenery"). So every level has
// a few plots along its nearest painted street where the painting is taken away and a thing
// that WORKS is stood in its place: a pump house with its gears turning, a crane setting down
// a box, stones going up a belt into a silo, somebody in a window.
//
// Nobody has to touch them and nothing depends on them. But they know he is there: they go
// faster as he passes, somebody looks out, the fish come to the glass; a ball or a horn sets
// the whole thing off. They stand behind the path, on ground that is flat and theirs alone.
//
// Pictures: art-src/tools/build-clockwork.py. Every number named `px` is in the pixels of
// the picture it was painted in, so a gear sits where the painter put it.
import * as THREE from 'three';
import { cutMat, craftBox, craftMat } from './craft.js?v=120';
import { pieceGeo, wideOf, rectOf } from './farm-cast.js?v=120';
import { stepBack } from './quiet.js?v=120';

const { sin, cos, PI, min, max, abs, sign, floor, ceil, sqrt } = Math, Z = -1.72, G = 4, SEEN = 25;
const ease = (v, to, k) => v + (to - v) * min(1, k), clamp = (v, a = 0, b = 1) => max(a, min(b, v)), smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };

// what stands where; each level of a world begins further along
const PLAN = {
  groundworks: ['cabin', 'plant', 'crane'],
  pipeworks: ['pump', 'tank', 'tower'],
  farm: ['cock', 'tower', 'lift'],
  grove: ['lift'],
  nightshift: ['crane', 'cabin', 'tower'],
  yard: ['plant', 'crane', 'cabin'],
};
const HALF = { cabin: 2.9, plant: 4.4, crane: 3.9, pump: 2.6, tank: 2.5, tower: 1.9, cock: 1.7, lift: 1.9 };
const FEET = { cabin: 5.4, plant: 2.8, crane: 4.2, pump: 4.8, tank: 3.9, tower: 3.0, cock: 0.9, lift: 1.4 };          // …and how wide its foot is
const INSIDE = { groundworks: ['paint', 'mixer'], nightshift: ['owl', 'moth'], yard: ['mixer', 'forklift'] };

/** one material for each sheet, for this world's air and nobody else's */
class Paints {
  constructor(world) { this.world = world; this.m = {}; }
  get(sheet, back) {
    return this.m[sheet + !!back] ??= (() => {
      const m = cutMat(sheet, { color: back ? '#7d6652' : this.world === 'nightshift' ? '#a9b2d6' : '#ffffff' }), o = new THREE.Mesh(new THREE.BufferGeometry(), m); stepBack(o, this.world); return m;
    })();
  }
  /** a cut-out, its pin at the origin: [how wide] or, with w = 0, [how high] */
  card(sheet, name, w, px = 0.5, py = 0.5, h = 0, thick = true) {
    const g = new THREE.Group(), geo = pieceGeo(sheet, name, w, px, py, h), f = new THREE.Mesh(geo, this.get(sheet)); g.add(f); f.castShadow = thick; f.userData.noShadow = !thick;
    if (thick) { const b = new THREE.Mesh(geo, this.get(sheet, true)); b.position.set(0.02, -0.025, -0.05); b.userData.noShadow = true; g.add(b); }
    return g;
  }
  dispose() { for (const m of Object.values(this.m)) m.dispose(); }
}

/** a chain that pays out: links of one length, cut off at the top where it goes over the wheel */
class Chain {
  constructor(paints, links, wide) {
    const [x, y, a, b] = rectOf('clockwork', 'chain'), W = 2048, H = 2304; this.s = wide * b / a; this.n = links; this.u = [x / W, (x + a) / W]; this.v = [1 - (y + b) / H, 1 - y / H];
    const geo = this.geo = new THREE.BufferGeometry(), idx = []; this.pos = new Float32Array(links * 12); this.uv = new Float32Array(links * 8);
    for (let i = 0; i < links; i++) { const k = i * 4; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); for (let j = 0; j < 4; j++) { this.pos[(k + j) * 3] = (j % 2 - 0.5) * wide; this.uv[(k + j) * 2] = this.u[j % 2]; } }
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(links * 4).fill([0, 0, 1]).flat(), 3)); geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, paints.get('clockwork')); this.mesh.userData.noShadow = true; this.mesh.frustumCulled = false; this.set(1);
  }
  set(L) {
    for (let i = 0; i < this.n; i++) { const a = min(L, i * this.s), b = min(L, (i + 1) * this.s), f = (b - a) / this.s; for (let j = 0; j < 4; j++) { const k = i * 4 + j, top = j > 1; this.pos[k * 3 + 1] = -L + (top ? b : a); this.uv[k * 2 + 1] = this.v[0] + (this.v[1] - this.v[0]) * (top ? f : 0); } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.uv.needsUpdate = true;
  }
}

const round = {}, dots = (key, make) => (round[key] ??= make());
/** little paper discs: steam, splashes, dust, bubbles */
class Bits {
  constructor(g, n, colour) {
    this.all = []; const geo = dots('disc', () => new THREE.CircleGeometry(0.5, 14)), mat = new THREE.MeshLambertMaterial({ color: colour, transparent: true, opacity: 0.92 }); this.mat = mat;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; m.userData.noShadow = true; g.add(m); this.all.push({ m, t: 9, life: 1 }); }
  }
  /** from (x, y) at (vx, vy); `pull` is gravity, `r0`→`r1` how big */
  one(x, y, z, vx, vy, pull, r0, r1, life) { const o = this.all.reduce((a, b) => (b.t / b.life > a.t / a.life ? b : a)); Object.assign(o, { x, y, vx, vy, pull, r0, r1, life, t: 0 }); o.m.position.z = z; o.m.visible = true; }
  update(dt, low = -99) {
    for (const o of this.all) {
      if (!o.m.visible) continue; o.t += dt; const k = o.t / o.life; if (k >= 1 || o.y < low) { o.m.visible = false; o.t = o.life; continue; }
      o.vy -= o.pull * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.m.position.x = o.x; o.m.position.y = o.y; o.m.scale.setScalar((o.r0 + (o.r1 - o.r0) * sqrt(k)) * min(1, (1 - k) * 3.5));
    }
  }
}
/** where a thing touches the table it is dark, whatever the sun is doing: a soft strip along its foot */
let touch = null;
function contact(wide) {
  touch ??= (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const k = c.getContext('2d'), im = k.createImageData(128, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) { const u = abs(x / 63.5 - 1), v = abs(y / 15.5 - 1), d = clamp(1 - Math.hypot(max(0, (u - 0.8) / 0.2), v)); im.data[(y * 128 + x) * 4 + 3] = 255 * d * d; } k.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); })();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, 0.5), new THREE.MeshBasicMaterial({ map: touch, color: '#1b1626', transparent: true, opacity: 0.5, depthWrite: false })); m.position.set(0.06, 0.03, 0.03); m.userData.noShadow = true; m.renderOrder = 1; return m;
}
const WHITE = '#fbf6ea', WATER = '#8fd6e6', DUST = '#e0cfae', AT_NIGHT = '#8d97bd';

// ---- the things themselves. Each answers `run(dt, near, going, dx)`: how near he is (0…1), how worked up it is (0…1), and where he is
const MAKE = {
  pump({ paints, g, night }) {
    const W = 4.7, k = W / 896, H = 923 * k, X = (px) => (px - 63) * k - W / 2, Y = (py) => H - (py - 51) * k, C = (n, w, x, y, z) => { const o = paints.card('clockwork', n, w); o.position.set(X(x), Y(y), z); body.add(o); return o; };
    const body = new THREE.Group(); g.add(body); body.add(paints.card('clockwork', 'pump', W, 0.5, 1));
    const big = C('gearBig', 224 * k * 0.92, 317, 590, 0.06), small = C('gearSmall', 164 * k * 0.86, 433, 684, 0.08), wheel = C('valve', 188 * k, 717, 716, 0.09), steam = new Bits(g, 9, night ? AT_NIGHT : WHITE); let t = 0, a = 0, w = 0, wv = 0, next = 2;
    return { run(dt, near, going) {
      const v = 0.7 + near * 1.3 + going * 5; t += dt * (1 + going * 1.6); a += v * dt; big.rotation.z = -a; small.rotation.z = a * 10 / 7 + 0.2;
      wv += (near * 2.4 + going * 7 - wv) * min(1, dt * 2); w -= wv * dt; wheel.rotation.z = w;
      const beat = abs(sin(t * 2.6)); body.scale.set(1 + 0.006 * beat, 1 - 0.008 * beat - going * 0.012 * abs(sin(t * 9)), 1);
      if ((next -= dt * (1 + near + going * 7)) < 0) { next = 1.7; for (const s of [-0.06, 0.06]) steam.one(X(782) + s, Y(300) + 0.55, 0.1, 0.35 + s * 4, 1.2 + going, -0.3, 0.12, 0.5, 1.5); }
      steam.update(dt);
    }, big, wheel };
  },
  tower({ paints, g }) {
    const H = 6.1, k = H / 1433, W = 753 * k, X = (px) => (px - 135) * k - W / 2, Y = (py) => H - (py - 51) * k; g.add(paints.card('clockwork', 'tower', W, 0.5, 1));
    const n = paints.card('clockwork', 'needle', 252 * k); n.position.set(X(490), Y(628), 0.06); g.add(n); const wet = new Bits(g, 14, WATER); let p = 0.2, pour = 0, drop = 0;
    return { run(dt, near, going) {
      if (pour > 0) { pour -= dt; p = max(0.02, p - dt * 0.5); if ((drop -= dt) < 0) { drop = 0.055; wet.one(X(782), Y(1092), 0.05, 0.25 - 0.5 * ((pour * 37) % 1) - 0.25, -0.6, 9, 0.24, 0.13, 1.1); if (pour < 1.2) wet.one(X(782), 0.1, 0.06, 2 * (((pour * 53) % 1) - 0.5), 1.6, 7, 0.1, 0.2, 0.5); } }
      else { p = min(1, p + dt * (0.1 + near * 0.12 + going * 0.8)); if (p >= 1) pour = 1.7; }
      const shake = p > 0.8 ? sin(p * 400) * 0.05 * (p - 0.8) * 5 : 0; n.rotation.z = 0.12 + PI * 1.22 - p * PI * 1.42 + shake; wet.update(dt, 0.02);
    }, needle: n, get pour() { return pour; } };
  },
  tank({ paints, g }) {
    const W = 4.5, k = W / 926, H = 605 * k, up = 0.95, X = (px) => (px - 49) * k - W / 2, Y = (py) => up + H - (py - 209) * k;
    for (const s of [-1, 1]) { const l = paints.card('clockwork', 'trestle', 0.95, 0.5, 1); l.position.set(s * 1.45, 0, -0.06); g.add(l); }
    const t0 = paints.card('clockwork', 'tank', W, 0.5, 1); t0.position.y = up; g.add(t0); const air = new Bits(g, 8, '#e4f7f9');
    const fish = [['fishA', 162, 327, 465, 1], ['fishB', 156, 495, 570, 1], ['fishC', 164, 683, 410, -1]].map(([n, w, x, y, face], i) => { const o = paints.card('clockwork', n, w * k, 0.5, 0.5, 0, false); o.position.z = 0.05 + i * 0.01; g.add(o); return { o, x: X(x), y: Y(y), vx: 0, vy: 0, art: face, face, t: i * 2.3, to: 0 }; }); let bub = 1;
    const x0 = X(235), x1 = X(800), y0 = Y(600), y1 = Y(385);
    return { run(dt, near, going, dx) {
      fish.forEach((f, i) => {
        f.t += dt * (1 + going * 2.5); const tx = near > 0.3 ? clamp(dx + (i - 1) * 0.55, x0, x1) : (x0 + x1) / 2 + sin(f.t * (0.42 + i * 0.09)) * (x1 - x0) * 0.46, ty = (y0 + y1) / 2 + sin(f.t * (0.9 + i * 0.2) + i * 2) * (y1 - y0) * 0.34 + (i - 1) * 0.16, was = f.x;
        f.vx = ease(f.vx, clamp((tx - f.x) * 2, -1.1 - going * 3, 1.1 + going * 3), dt * 3); f.x += f.vx * dt; f.y = ease(f.y, ty, dt * 1.5); if (abs(f.vx) > 0.12) f.face = sign(f.x - was);
        f.o.position.x = f.x; f.o.position.y = f.y; f.turn = ease(f.turn ?? 1, f.face * f.art, dt * 9); f.o.scale.set(f.turn, 1, 1); f.o.rotation.z = sin(f.t * 7) * 0.07 + f.vx * 0.05;
      });
      if ((bub -= dt * (1 + near + going * 5)) < 0) { bub = 0.9; const f = fish[floor(fish[0].t * 3) % 3]; air.one(f.x + f.face * 0.4, f.y, 0.08, 0.05, 0.55, -0.35, 0.05, 0.13, max(0.2, min(1.4, (Y(340) - f.y) / 0.75))); }
      air.update(dt);
    }, fish };
  },
  crane({ paints, g, night }) {
    const W = 6.6, k = W / 896, H = 926 * k, X = (px) => (px - 48) * k - W / 2, Y = (py) => H - (py - 305) * k; g.add(paints.card('clockwork', 'crane', W, 0.5, 1)); const w = 308 * k;
    const hook = new THREE.Group(); hook.position.set(X(822), Y(436), -0.09); g.add(hook); const box = paints.card('clockwork', 'container', w, 0.5, 0.06); hook.add(box);
    const chains = [-0.262, 0.262].map((s) => { const c = new Chain(paints, 3, 32 * k); c.mesh.position.set(s * w, 0, 0.02); hook.add(c.mesh); return c; }), wheel = paints.card('clockwork', 'sheave', 104 * k, 0.5, 0.5, 0, false); wheel.position.set(X(887), Y(361), 0.05); g.add(wheel);
    if (night) { const m = new THREE.Mesh(new THREE.PlaneGeometry(110 * k, 100 * k), new THREE.MeshBasicMaterial({ color: '#ffcf5e', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(X(266), Y(498), 0.03); m.userData.noShadow = true; g.add(m); }
    const lo = Y(436) - 208 * k * 1.02, hi = 1.15, smoke = new Bits(g, 5, night ? AT_NIGHT : WHITE); let t = 1.5, L = 2, a = 0, v = 0, was = L, puff = 1;
    return { run(dt, near, going, dx, air) {
      // down, a moment on the ground, up again, and a think at the top
      t += dt * (1 + near * 0.4 + going * 2); const c = t % 13, h = c < 4 ? 1 - smooth(c / 4) : c < 6 ? 0 : c < 10 ? smooth((c - 6) / 4) : 1; L = hi + (lo - hi) * (1 - h);
      const onGround = h < 0.01; v += (-a * 9 / max(1, L) - v * (onGround ? 9 : 0.35) + (onGround ? 0 : air * 0.22 + going * 1.4 * sin(t * 2.2))) * dt; a += v * dt; if (onGround) a = ease(a, 0, dt * 8);
      hook.rotation.z = a; box.position.y = -L; box.rotation.z = -a * 0.25; box.scale.y = onGround ? 1 - 0.05 * max(0, 1 - (c - 4) * 3) * (c > 4 ? 1 : 0) : 1; chains.forEach((q) => q.set(L)); wheel.rotation.z -= (L - was) * 3; 
      if (abs(L - was) > dt * 0.2 && (puff -= dt) < 0) { puff = 0.5; smoke.one(X(178), Y(300), -0.02, -0.2, 0.9, -0.2, 0.14, 0.5, 1.4); } was = L; smoke.update(dt);
    }, hook, box, get swing() { return a; } };
  },
  plant({ paints, g, night }) {
    const H = 5.1, sx = 2.6, silo = paints.card('clockwork', 'silo', wideOf('clockwork', 'silo', H), 0.38, 1); silo.position.set(sx, 0, 0); g.add(silo);
    const A = [-3.6, 1.15], B = [1.5, H + 0.45], L = Math.hypot(B[0] - A[0], B[1] - A[1]), dir = Math.atan2(B[1] - A[1], B[0] - A[0]), arm = new THREE.Group(); arm.position.set(A[0], A[1], 0.12); arm.rotation.z = dir; g.add(arm);
    for (let i = 0; i < 2; i++) { const b = paints.card('clockwork', 'belt', L / 2 + 0.02, 0, 0.5, 0.62); b.position.set(i * L / 2, 0, i * 0.002); arm.add(b); }
    const roll = [0, L].map((x) => { const r = paints.card('clockwork', 'roller', 0.78); r.position.set(x, 0, 0.06); arm.add(r); return r; });
    for (const [q, h] of [[0.02, 1.2], [0.52, 1.7]]) { const x = A[0] + (B[0] - A[0]) * q, top = A[1] + (B[1] - A[1]) * q - 0.15, w = q < 0.1 ? 1.05 : 1.2; for (let y = top; y > 0.02; y -= h) { const l = paints.card('clockwork', 'trestle', w, 0.5, 0, min(h, y)); l.position.set(x, y, -0.02); g.add(l); } }
    const N = 5, rocks = Array.from({ length: N }, (_, i) => { const o = paints.card('clockwork', 'rock', 0.5 + (i * 7 % 3) * 0.06, 0.5, 0.5, 0, false); g.add(o); return { o, s: i / N, i }; }), dust = new Bits(g, 8, night ? AT_NIGHT : DUST); let gulp = 0, t = 0;
    return { run(dt, near, going) {
      const v = (0.085 + near * 0.05 + going * 0.28); t += dt; roll.forEach((r) => { r.rotation.z -= v * L * dt / 0.39; });
      for (const r of rocks) {
        const was = r.s; r.s += v * dt; if (r.s >= 1.12) { r.s -= 1.12; gulp = 1; dust.one(sx - 0.3, H + 0.15, 0.1, -0.5, 1, 0.6, 0.2, 0.6, 0.8); dust.one(sx + 0.25, H + 0.15, 0.1, 0.55, 0.9, 0.6, 0.15, 0.5, 0.7); }
        const k = min(1, r.s), f = max(0, r.s - 1) / 0.12, n = 0.52, bump = abs(sin(t * 9 + r.i * 2)) * 0.03 * (1 + going * 3); r.o.position.set(A[0] + (B[0] - A[0]) * k - sin(dir) * (n + bump) + f * 1.2, A[1] + (B[1] - A[1]) * k + cos(dir) * (n + bump) + f * (0.5 - f * 1.35), f > 0.45 ? -0.08 : 0.14); r.o.rotation.z = -r.i - f * 2.4; r.o.scale.setScalar(clamp(r.s * 14)); if (was > r.s) r.o.position.z = 0.14;
      }
      gulp = max(0, gulp - dt * 3); silo.scale.set(1 + 0.03 * sin(gulp * PI), 1 - 0.03 * sin(gulp * PI), 1); dust.update(dt);
    }, rocks, silo };
  },
  cabin({ paints, g, night, world }) {
    const W = 5.3, k = W / 883, H = 831 * k, X = (px) => (px - 62) * k - W / 2, Y = (py) => H - (py - 95) * k; g.add(paints.card('clockwork', 'cabin', W, 0.5, 1));
    const panes = [[285, 208, 476, 312], [380, 621, 519, 716]].map(([a, b, c, d]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry((c - a) * k, (d - b) * k), new THREE.MeshBasicMaterial({ color: night ? '#ffcf6a' : '#21395f' })); m.position.set(X((a + c) / 2), Y((b + d) / 2), -0.2); m.userData.noShadow = true; g.add(m); return { x: X((a + c) / 2), y: Y(d), w: (c - a) * k, h: (d - b) * k }; });
    const who = INSIDE[world] || INSIDE.groundworks, all = panes.map((p, i) => { const h = p.h * 1.55, o = paints.card('residents', who[i], wideOf('residents', who[i], h), 0.5, 0, h, false); o.position.set(p.x, p.y - 0.4, -0.12); g.add(o); return { o, p, k: 0, v: 0, t: i * 3.1, face: 1 }; });
    return { run(dt, near, going, dx) {
      for (const q of all) {
        q.t += dt; const c = q.t % 9, want = going > 0.4 ? (sin(q.t * 9) > 0 ? 1 : 0.55) : near > 0.15 ? 1 : c > 6.4 && c < 8.2 ? 0.8 : 0; q.v += ((want - q.k) * 90 - q.v * 11) * dt; q.k += q.v * dt;
        const d = dx - q.p.x; q.face = ease(q.face, d < 0 ? -1 : 1, dt * 8); q.o.visible = q.k > 0.02; q.o.position.y = q.p.y - 0.1 + q.p.h * 0.98 * q.k; q.o.position.x = q.p.x + clamp(d * 0.05, -0.12, 0.12) * near; q.o.scale.x = q.face; q.o.rotation.z = sin(q.t * 7) * 0.09 * near;
      }
    }, all };
  },
  cock({ paints, g }) {
    const pole = paints.card('clockwork', 'pole', 0, 0.42, 1, 3.7); g.add(pole); const head = new THREE.Group(); head.position.set(0, 3.55, 0.08); g.add(head);
    head.add(paints.card('clockwork', 'arrow', 2.7)); const bird = paints.card('clockwork', 'rooster', 1.85, 0.45, 0.92); bird.position.y = 0.1; head.add(bird);
    const rail = craftBox(2.3, 0.09, 0.09, craftMat('#c89a4c', 'balsa')); rail.position.set(0, 2.85, 0); g.add(rail); const cord = craftMat('#efe3c4', 'hemp');
    const bells = [0, 1, 2, 3].map((i) => { const o = new THREE.Group(), L = 0.42 + (i % 2) * 0.2; o.position.set(-0.93 + i * 0.62, 2.83, 0.1); const c = craftBox(0.035, L, 0.035, cord); c.position.y = -L / 2; c.userData.noShadow = true; o.add(c); const p = paints.card('clockwork', `plate${i}`, 0.58, 0.5, 0); p.position.y = -L; o.add(p); g.add(o); return { o, a: 0, v: 0, L }; });
    let a = 0.3, v = 0, hop = 0;
    return { run(dt, near, going, dx, air) {
      // it points where the wind is going, too far, and back; a good knock sends it round and round
      v += (-sin(a - 0.35 * sign(a || 1) * (1 - min(1, abs(air)))) * 3 * (1 - going) + air * 2.6 + going * 22 - v * 0.9) * dt; a += v * dt; head.rotation.y = a; hop = ease(hop, near, dt * 4); bird.position.y = 0.1 + abs(sin(a * 2)) * 0.04;
      for (const [i, b] of bells.entries()) { const n = bells[i + 1]; b.v += (-b.a * 11 / b.L * 0.6 - b.v * 0.9 + air * 3.2 + near * sin(i * 1.7 + a * 3) * 1.4 + going * 6 * sin(a * 2 + i)) * dt; b.a += b.v * dt; if (n && b.a - n.a > 0.5) { const s = (b.v - n.v) * 0.5; b.v -= s; n.v += s; } b.a = clamp(b.a, -1, 1); b.o.rotation.z = b.a; }
    }, head, bells };
  },
  lift({ paints, g, world, n }) {
    const wood = craftMat('#b98652', 'balsa'), hemp = craftMat('#e8d8b0', 'hemp'), H = 5; const post = craftBox(0.36, H, 0.26, wood); post.position.set(0, H / 2, -0.14); g.add(post); for (const s of [-1, 1]) { const b = craftBox(0.16, 1.3, 0.16, wood); b.position.set(s * 0.52, H - 0.55, -0.16); b.rotation.z = -s * 0.8; g.add(b); const f = craftBox(0.16, 1.0, 0.16, wood); f.position.set(s * 0.42, 0.36, -0.16); f.rotation.z = s * 0.8; g.add(f); } const beam = craftBox(3.1, 0.24, 0.24, wood); beam.position.set(0, H, -0.1); g.add(beam);
    const who = (world === 'farm' ? [['frog', 'mole'], ['hedgehog', 'frog']] : [['hedgehog', 'owl'], ['mole', 'moth'], ['owl', 'hedgehog']])[n % 2];
    const side = [-1, 1].map((s, i) => {
      const x = s * 1.12, wheel = paints.card('treetop', 'wheel', 0.62, 0.5, 0.7); wheel.position.set(x, H - 0.35, 0.06); g.add(wheel); const rope = craftBox(0.07, 1, 0.07, hemp); rope.userData.noShadow = true; g.add(rope);
      const b = new THREE.Group(); g.add(b); const h = 1.25, o = paints.card('residents', who[i], wideOf('residents', who[i], h), 0.5, 1, h, false); o.position.set(0, 0.5, -0.06); b.add(o); const c = paints.card('treetop', 'bucket', 1.25, 0.5, 0); b.add(c); c.position.y = 1.62; return { s, x, wheel, rope, b, o, a: 0, v: 0, dip: 0 };
    }); let t = n * 1.7, was = 0;
    return { run(dt, near, going, dx, air) {
      t += dt * (0.55 + near * 0.35 + going * 1.6); const c = t % 6.4, k = c < 2.4 ? smooth(c / 2.4) : c < 3.2 ? 1 : c < 5.6 ? 1 - smooth((c - 3.2) / 2.4) : 0, turn = (k - was) * 5; was = k;
      side.forEach((q, i) => {
        const up = i ? k : 1 - k, y = 0.12 + up * 2.35; q.v += (-q.a * 9 - q.v * 0.8 + air * 0.8 + going * sin(t * 6) * 2) * dt; q.a += q.v * dt; const top = H - 0.35, px = q.x + sin(q.a) * (top - y) * 0.35; q.b.position.set(px, y, 0.02); q.b.rotation.z = q.a * 0.5;
        const L = top - (y + 1.6); q.rope.scale.y = max(0.1, L); q.rope.position.set((q.x + px) / 2, top - L / 2, -0.04); q.rope.rotation.z = Math.atan2(px - q.x, L); q.wheel.children.forEach((m) => { m.rotation.z = 0; }); q.wheel.rotation.z = sin(turn * 3) * 0.05;
        const look = dx - q.x; q.o.scale.x = ease(q.o.scale.x, look < 0 ? -1 : 1, dt * 7); q.dip = ease(q.dip, near * 0.16 + going * 0.2 * abs(sin(t * 8)), dt * 6); q.o.position.y = 0.5 + q.dip + sin(t * 3 + i) * 0.02; q.o.rotation.z = sin(t * 5 + i * 2) * 0.05 * (0.4 + near);
      });
    }, side };
  },
};

export class Clockwork {
  constructor(scene, reduced = false) { this.g = new THREE.Group(); this.g.name = 'clockwork'; scene.add(this.g); this.reduced = reduced; this.all = []; this.sound = null; }

  /**
   * Find the plots and build on them. `busy` is what is in front ([{ x, r, hard }]); `land` where nothing may stand.
   * Returns the plots, so the painted street can be laid round them: [{ x, half, kind }]
   */
  setLevel(world, n, level, busy, land, flag = level.w, front = null) {
    this.g.traverse((o) => { if (o.isMesh) o.geometry.dispose?.(); }); this.g.clear(); this.paints?.dispose(); this.all = [];
    const plan = PLAN[world] || PLAN.groundworks, paints = this.paints = new Paints(world), count = clamp(floor((flag - 10) / 42), 1, 5), out = [];
    const flat = (x, h) => { for (let q = x - h; q <= x + h; q += 0.2) if (abs((level.groundTop(q, 9) ?? 0) - G) > 0.3) return false; return true; };
    // what the level itself has standing there, tall enough to hide something: asked of the pieces, half a tile at a time
    const wall = new Float32Array(ceil(level.w * 2) + 8), box = new THREE.Box3();
    front?.traverseVisible((o) => {
      if (!o.isMesh || o.isInstancedMesh) return; box.setFromObject(o); const { min: a, max: b } = box;
      if (b.x - a.x > 30 || b.z < -2.4 || a.z > 1.6 || b.y < 6 || a.y > 9) return;
      const tall = (min(b.y, 9) - max(a.y, 4)) / 5; for (let i = max(0, floor(a.x * 2)); i <= min(wall.length - 1, floor(b.x * 2)); i++) wall[i] = min(1.4, wall[i] + tall * min(1, b.x - a.x));
    });
    const behind = (x, h) => { let s = 0; for (let q = floor((x - h) * 2); q <= (x + h) * 2; q++) s += wall[q] || 0; return s / (h * 4); };
    const bad = (x, h) => 7 * behind(x, h) + busy.reduce((s, b) => s + (b && b.x != null && abs(b.x - x) < h + (b.r > 8 ? b.r : min(b.r, 4) * 0.7) ? (b.r > 8 ? 12 : b.hard ? 3 : 1) * (1 - 0.6 * abs(b.x - x) / (h + 4)) : 0), 0);
    for (let i = 0; i < count; i++) {
      const kind = plan[(i + n) % plan.length], h = HALF[kind], mid = 14 + (flag - 22) * (i + 0.5) / count; let best = null;
      for (let x = mid - 17; x <= mid + 17; x += 0.5) {
        if (x < 9 + h || x > flag - 7 - h || !flat(x, h * 0.92) || land.some(([a, b]) => x - h < b + 0.6 && x + h > a - 0.6) || out.some((o) => abs(o.x - x) < o.half + h + 9) || busy.some((b) => b.box && abs(b.x - x) < h + 0.5)) continue;
        const s = bad(x, h) + abs(x - mid) * 0.03; if (!best || s < best.s) best = { x, s };
      }
      if (!best || best.s > 4.5) continue;
      out.push({ x: best.x, half: h, kind });
    }
    for (const [i, o] of out.entries()) {
      const g = new THREE.Group(); g.name = `clockwork:${o.kind}`; g.position.set(o.x, G - 0.04, Z); this.g.add(g);
      const it = MAKE[o.kind]({ paints, g, world, night: world === 'nightshift', n: i + n }); g.add(contact(FEET[o.kind])); this.all.push({ ...o, g, it, near: 0, going: 0, said: 0 }); it.run(0.016, 0, 0, 0, 0);
    }
    return out;
  }

  /** something hit it, or made a noise near it */
  knock(x, y = 5, reach = 0) {
    for (const o of this.all) if (abs(o.x - x) < o.half * 0.86 + reach && y < G + 7 && o.going < 0.35) { o.going = 1; o.hits = (o.hits || 0) + 1; this.sound?.(o.kind); return o; }
    return null;
  }

  /** a horn: everything that hears it, one after another */
  horn(x, reach) { let n = 0; for (const o of this.all) if (abs(o.x - x) < reach + o.half) { o.going = 1; if (!n++) this.sound?.(o.kind); } return n; }

  update(dt, who, camX, breeze) {
    for (const o of this.all) {
      const seen = abs(o.x - camX) < SEEN; o.g.visible = seen; if (!seen || this.reduced) continue;
      const d = who.x - o.x; o.near = ease(o.near, abs(d) < o.half + 1.6 ? 1 : 0, dt * 3); o.going = max(0, o.going - dt / 2.6);
      o.it.run(dt, o.near, smooth(o.going * 1.6), d, breeze ? breeze.at(o.x, 8) : 0);
    }
  }
}
