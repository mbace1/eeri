// EERI: THE MARBLE RUN, ANOTHER KIND EVERY TIME (js/marble-parts.js `ROLL` has the places). The first one he
// meets is js/marble-events.js. In each of these something else rolls, he does something else to it, and it
// ends another way. It always waits for him, nothing can go wrong, and he may walk past the lot.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=141';
import { arrowCard } from './gizmos.js?v=141';
import { piece } from './farm-cast.js?v=141';
import { Fluff, bit } from './farm-events.js?v=141';
import { GROUND as G } from './parts.js?v=141';
import { ROLL, RUN } from './marble-parts.js?v=141';

const { sin, cos, PI, max, min, abs, hypot, atan2, exp, floor } = Math, clamp = (v, a, b) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, them = (w) => [w.player, w.other].filter(Boolean);
const Z = -1.35, BOX = RUN.box, HEAD = 1.5, DRUM = 3.05, PAINT = ['#ef6b57', '#f29a3f', '#f6c445', '#7dbb62', '#4aa7c9', '#8f7cc8'], NOTE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const M = (c, m = 'card') => craftMat(c, m), glow = (c, k = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: c, emissiveIntensity: k });
const put = (o, m, x, y, z = 0) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; o.add(m); return m; };
const block = (o, w, h, d, x, y, z, m, r = 0) => { const q = put(o, craftBox(w, h, d, m), x, y, z); q.rotation.z = r; return q; };
const stick = (o, x0, y0, x1, y1, t, d, z, m) => block(o, hypot(x1 - x0, y1 - y0) + t * 0.5, t, d, (x0 + x1) / 2, (y0 + y1) / 2, z, m, atan2(y1 - y0, x1 - x0));
const cyl = (o, r0, r1, h, x, y, z, m, seg = 26) => put(o, new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m), x, y, z);
const disc = (o, r, d, x, y, z, m, seg) => { const q = cyl(o, r, r, d, x, y, z, m, seg); q.rotation.x = PI / 2; return q; };
const ball = (o, r, x, y, z, m) => put(o, new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), m), x, y, z);
const ring = (o, r, t, x, y, z, m) => put(o, new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 48), m), x, y, z);
const group = (o, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); o.add(g); return g; };
const steel = () => M('#9aa6b2'), wood = () => M('#d9a866', 'balsa'), white = () => M('#fff6e2'), red = () => M('#e2503f');
/** a card with a wavy top, w wide and 1 tall, hanging from y = 0 */
const wave = (w, c, high = 0.1) => { const s = new THREE.Shape(), n = max(2, Math.round(w / 0.7)), k = w / n; s.moveTo(-w / 2, -1); s.lineTo(-w / 2, 0); for (let q = 0; q < n; q++) s.quadraticCurveTo(-w / 2 + (q + 0.5) * k, high * 2, -w / 2 + (q + 1) * k, 0); s.lineTo(w / 2, -1); s.closePath(); return new THREE.Mesh(new THREE.ShapeGeometry(s, 5), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.2 })); };

// ---- somebody who comes up out of something ------------------------------------------------
class Friend {
  constructor(o, x, y, who, wide, high = 1.9, on = 'spring') {
    Object.assign(this, { x, y, high, on, t: 0, up: 0, v: 0 }); this.g = group(o, x, y, Z - 0.2); this.g.visible = false; this.him = typeof who === 'string' ? piece('residents', who, wide, 0.5, 1) : who; this.g.add(this.him);
    this.legs = on === 'spring' ? Array.from({ length: 9 }, () => { const q = ring(o, 0.62, 0.09, x, y, Z - 0.35, M('#c9d2da')); q.rotation.x = PI / 2; q.visible = false; return q; }) : [];
  }
  out(v = 13) { this.t = 0.001; this.v = v; this.g.visible = true; }
  step(dt, still) {
    if (!this.t) return; const h = min(dt, 0.03); this.t += dt; this.v += ((1 - this.up) * 70 - this.v * 4.6) * h; this.up = clamp(this.up + this.v * h, 0.05, 1.7);
    const y = this.y + this.up * this.high, a = still ? 0 : sin(this.t * 1.9) * 0.05, s = clamp(1 + this.v * 0.02, 0.8, 1.2), k = min(1, this.t / 0.16); this.g.position.y = y; this.g.rotation.z = a; this.g.scale.set(k * (2 - s), k * s, 1);
    this.legs.forEach((q, i) => { q.visible = true; q.position.y = this.y - 0.4 + (y - this.y + 0.5) * i / 8; });
  }
}

// ---- the six of them ---------------------------------------------------------------------
// Each builds its set and says what every step of his does: `at(k)` where the thing is while he stands or
// runs (k 0..1), `go` the way it takes after that. A way is legs: [to, seconds, how high it hops, what happens there].
const KIND = {
  duck(e, g) {
    const blue = M('#58c4ea'), deep = M('#2f97c4'), gold = M('#f6c445'), W = wood(), S = steel(), TOP = [2, G + 6.3], IN = 9.3, LOW = G + 1.05, FULL = G + 6.6;
    // a tap over a slide, on legs
    const way = [[2, 6.3], [3.6, 5.1], [5.2, 4.5], [6.8, 3.0], [8.1, 2.45]].map(([x, y]) => [x, G + y]);
    for (let k = 0; k < 4; k++) { const [a, b] = [way[k], way[k + 1]], drop = 0.62; stick(g, a[0] - 0.1, a[1] - drop, b[0] + 0.1, b[1] - drop, 0.16, 1.5, Z, k % 2 ? M('#f29a3f') : gold); stick(g, a[0], a[1] - drop + 0.12, b[0], b[1] - drop + 0.12, 0.1, 1.1, Z, blue); stick(g, a[0], a[1] - drop + 0.2, b[0], b[1] - drop + 0.2, 0.34, 0.1, Z - 0.72, M('#f29a3f')); }
    for (const [x, y] of [way[0], way[2], way[4]]) stick(g, x, G, x, y - 0.7, 0.2, 0.2, Z - 0.3, W); stick(g, 0.9, G, 0.9, G + 8.1, 0.36, 0.36, Z - 0.4, S); stick(g, 0.9, G + 8.0, 2.0, G + 8.0, 0.36, 0.36, Z - 0.4, S); cyl(g, 0.24, 0.3, 0.6, 2.0, G + 7.75, Z - 0.4, S); const tap = group(g, 1.4, G + 8.4, Z - 0.4); for (const r of [0, PI / 2]) { const q = block(tap, 0.9, 0.16, 0.16, 0, 0, 0, red()); q.rotation.y = r; }
    const jet = block(g, 0.34, 1.9, 0.3, 2.0, G + 6.6, Z - 0.4, blue); jet.visible = false;
    // the tank
    for (const x of [IN - 1.25, IN + 1.25]) block(g, 0.2, 7.6, 0.24, x, G + 3.8, Z + 0.3, white()); block(g, 2.9, 0.5, 1.6, IN, G + 0.25, Z, gold); block(g, 2.5, 7.2, 0.08, IN, G + 3.9, Z - 0.7, M('#bfe6f2')); for (let k = 1; k < 7; k++) block(g, 0.5, 0.07, 0.06, IN - 0.9, G + 0.4 + k, Z - 0.63, deep);
    const sea = [['#8fdcf2', Z - 0.5, 0.12], ['#58c4ea', Z + 0.5, 0]].map(([c, z, up]) => { const o = group(g, IN, G + 1, z), m = wave(2.36, c), low = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 1), m.material); low.position.y = -0.5; m.scale.y = 0.45; o.add(m); const deepen = group(o, 0, -0.3); deepen.add(low); o.userData = { up, deepen }; return o; });
    // the pump he stands on, and its hose
    const bag = group(g, 12.8, G, Z + 0.1); for (let k = 0; k < 4; k++) disc(bag, 0.01, 0.01, 0, 0, 0, blue); const folds = Array.from({ length: 5 }, (_, k) => cyl(bag, 1.05 - (k % 2) * 0.14, 1.05 - (k % 2) * 0.14, 0.3, 0, 0.2 + k * 0.3, 0, k % 2 ? white() : red())); stick(g, IN + 1.2, G + 0.35, 11.9, G + 0.35, 0.3, 0.3, Z, M('#7dbb62'));
    // the gutter on, and the tub
    const run = [[10.7, 6.5], [13.4, 6.0], [13.4, 5.2], [16.4, 4.7], [16.4, 3.9], [19.4, 3.5]].map(([x, y]) => [x, G + y]); for (const k of [0, 2, 4]) { const [a, b] = [run[k], run[k + 1]]; stick(g, a[0] - 0.2, a[1] - 0.6, b[0] + 0.1, b[1] - 0.6, 0.18, 1.4, Z, M(PAINT[k])); stick(g, a[0], a[1] - 0.47, b[0], b[1] - 0.47, 0.1, 1.1, Z, blue); stick(g, b[0] - 0.7, G, b[0] - 0.7, b[1] - 0.6, 0.2, 0.2, Z - 0.5, W); }
    const tub = group(g, BOX, G, Z); cyl(tub, 2.35, 2.0, 1.9, 0, 0.98, 0, gold, 34).scale.z = 0.5; for (const y of [0.45, 1.5]) { const q = cyl(tub, 2.35 - (1.7 - y) * 0.18, 2.31 - (1.7 - y) * 0.18, 0.2, 0, y, 0, S, 34); q.scale.z = 0.52; } const pond = wave(4.3, '#58c4ea'); pond.position.set(BOX, G + 2.05, Z + 0.1); pond.scale.y = 0.4; g.add(pond); const pond2 = wave(4.3, '#c9f2ea'); pond2.position.set(BOX + 0.2, G + 2.22, Z - 0.3); pond2.scale.y = 0.4; g.add(pond2);
    const spray = group(g, BOX, G + 1.9, Z - 0.5); for (const [c, w, z] of [['#c9f2ea', 1.5, 0], ['#58c4ea', 1.05, 0.05], ['#2f97c4', 0.5, 0.1]]) { const m = wave(w, c, 0.14); m.scale.y = -1; m.rotation.z = PI; m.position.z = z; const o = group(spray); o.add(m); m.scale.set(1, 1, 1); m.rotation.z = 0; m.position.y = 1; } spray.scale.y = 0.01; spray.visible = false;
    // the crab sits in the tub and looks over the edge. Up on a jet of water it seemed to float in the air (the owner)
    const crab = e.friend = new Friend(g, BOX, G + 1.35, 'crab', 3.5, 0.75, 'water');
    // the duck
    const d = group(e.ball), y = M('#ffd23c', 'felt'); const body = ball(d, 0.62, 0, -0.08, 0, y); body.scale.set(1.15, 0.78, 0.85); const tail = ball(d, 0.26, -0.66, 0.2, 0, y); tail.scale.set(1, 0.8, 0.8); ball(d, 0.42, 0.34, 0.58, 0, y); const beak = ball(d, 0.2, 0.78, 0.52, 0, M('#f2803a', 'felt')); beak.scale.set(1.2, 0.5, 0.9); for (const s of [1]) { ball(d, 0.07, 0.5, 0.7, 0.36 * s, M('#2b2b33')); const wing = ball(d, 0.32, -0.1, 0.02, 0.44 * s, M('#f6b92c', 'felt')); wing.scale.set(1.15, 0.7, 0.4); }
    const splash = (x, yy, w, k = 1) => { e.drops.puff(e.x + x, yy, 14 * k, 1); w.audio.splash(k); };
    e.rolls = false; e.home = [TOP[0], TOP[1] - 0.05]; e.live = (dt, t, still) => { const b = still ? 0 : sin(t * 2.6) * 0.06; d.rotation.z = e.legs ? sin(t * 9) * 0.12 : b; jet.visible = e.i === 1 && e.k < 1 ? !!e.legs : e.i === 0 ? false : jet.visible && !!e.legs; tap.rotation.y = e.i ? min(PI, tap.rotation.y + dt * 5) : 0; const lvl = e.i === 0 ? G + 1 : e.i === 1 ? mix(G + 1, FULL, e.k) : FULL; for (const m of sea) { m.position.y = lvl + m.userData.up + b * 0.6; m.userData.deepen.scale.y = max(0.05, lvl - G - 0.7); } folds.forEach((f, k) => { const s = 1 - e.sink * 0.72; f.position.y = 0.2 + k * 0.3 * s; f.scale.y = max(0.3, s); }); pond.position.x = BOX + sin(t * 1.6) * 0.1 * !still; spray.visible = !!crab.t; if (crab.t) { const k = max(0, 1 - crab.t / 1.6); spray.visible = k > 0; spray.scale.y = 0.05 + 3 * k * min(1, crab.t * 6); } };
    return [
      { go: [...way.slice(1).map((p, k) => [p, 0.34 - k * 0.02, k % 2 ? 0 : 0.25, (w) => w.audio._blip(NOTE[k + 1], 0.12, 'sine', 0.12, 1.3)]), [[IN, LOW], 0.4, 0.5, (w) => splash(IN, G + 1.6, w)]] },
      { at: (k) => [IN, mix(LOW, FULL, k) + 0.28], hum: (w, k) => { w.audio._blip(180 + k * 420, 0.1, 'sine', 0.12, 1.4); e.drops.puff(e.x + IN, mix(G + 1.2, FULL, k), 1, 0.5); }, go: [[run[0], 0.4, 0.5], ...run.slice(1).map((p, k) => [p, k % 2 ? 0.3 : 0.55, 0, (w) => (k % 2 ? splash(p[0], p[1], w, 0.5) : 0)]), [[BOX, G + 2.3], 0.6, 1.4, (w) => splash(BOX, G + 2.4, w)]] },
      { need: 2, tick: (w) => { splash(BOX, G + 2.4, w); e.ball.position.y += 0.5; }, end: (w) => { crab.out(9); splash(BOX, G + 3, w); w.audio.splat(); } },
    ];
  },

  egg(e, g) {
    const straw = M('#eebf4a', 'felt'), dark = M('#cf9a34', 'felt'), W = wood(), barn = M('#c8483c'), S = steel(), cream = white(), FOOT = [8.1, G + 1.15], TOP = [15.2, G + 6.9], NEST = [BOX, G + 2.95];
    const nest = (x, y, r) => { const o = group(g, x, y, Z); for (const [k, t, m] of [[1, 0.24, dark], [0.94, 0.26, straw], [0.8, 0.22, dark]]) { const q = ring(o, r * k, t, 0, (1 - k) * -1.1, 0, m); q.rotation.x = PI / 2; q.scale.y = 0.72; } for (let k = 0; k < 14; k++) { const a = k * 2.4; const q = block(o, 0.75, 0.05, 0.05, cos(a) * r, 0.05 + (k % 3) * 0.08, 0.5 + sin(a) * 0.3, k % 2 ? straw : dark, sin(k * 7) * 0.6); q.userData.noShadow = true; } return o; };
    // her nest at the top, on a tower of bales, and two chutes down
    for (const [x, y, w] of [[1.9, 0.75, 3.0], [2.0, 2.2, 2.5], [1.9, 3.65, 2.7]]) { block(g, w, 1.4, 1.6, x, G + y, Z - 0.35, straw); for (const s of [-0.55, 0.55]) block(g, 0.1, 1.44, 1.64, x + s, G + y, Z - 0.35, barn); } nest(1.9, G + 4.75, 0.95);
    const way = [[3.0, 5.35], [6.4, 4.2], [6.9, 3.55], [4.3, 2.75], [4.0, 2.1], [8.1, 1.15]].map(([x, y]) => [x, G + y]); for (const [a, b, c] of [[0, 1, barn], [2, 3, M('#4aa7c9')], [4, 5, barn]]) { const [p, q] = [way[a], way[b]]; stick(g, p[0], p[1] - 0.6, q[0], q[1] - 0.6, 0.15, 1.3, Z + 0.1, c); stick(g, p[0], p[1] - 0.42, q[0], q[1] - 0.42, 0.24, 0.08, Z - 0.5, cream); } stick(g, 6.0, G, 6.0, G + 3.5, 0.18, 0.18, Z - 0.6, W); block(g, 0.16, 0.9, 1.2, 7.35, G + 3.6, Z, W);
    // the lift: cups on a chain, up behind the belt he runs on
    const L = hypot(TOP[0] - FOOT[0], TOP[1] - FOOT[1]), a = atan2(TOP[1] - FOOT[1], TOP[0] - FOOT[0]), lift = group(g, FOOT[0], FOOT[1] - 0.62, Z); lift.rotation.z = a; block(lift, L + 1.0, 0.2, 1.3, L / 2, 0, 0, M('#4f6f8f')); for (const z of [-0.7, 0.7]) block(lift, L + 1.1, 0.42, 0.1, L / 2, 0.02, z, M('#f6c445')); const cups = Array.from({ length: 9 }, () => block(lift, 0.13, 0.6, 1.1, 0, 0.3, 0, barn)); const wheels = [0, L].map((x) => disc(lift, 0.36, 1.5, x, 0, 0, S));
    for (const [x, y] of [[13.6, 4.7], [16.0, 5.6]]) stick(g, x, G, x, G + y, 0.22, 0.22, Z - 0.6, W);
    // the belt on the ground
    const bed = group(g, 11.6, G, 0); block(bed, 3.7, 0.14, 1.7, 0, -0.02, 0, M('#3f4652')); const marks = Array.from({ length: 6 }, () => { const s = new THREE.Shape(); [[0.26, 0], [-0.08, 0.5], [-0.3, 0.5], [0.04, 0], [-0.3, -0.5], [-0.08, -0.5]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), M('#ffd23c')); m.rotation.x = -PI / 2; m.position.y = 0.062; bed.add(m); return m; }); for (const x of [-1.9, 1.9]) disc(bed, 0.17, 1.76, x, 0, 0, M('#f6c445')); stick(g, 9.7, G + 0.1, FOOT[0] + 0.2, FOOT[1] - 0.7, 0.12, 0.12, Z + 0.9, S);
    // the far chute, and the nest on a post, under a little roof
    const down = [[TOP[0] + 0.7, TOP[1] + 0.1], [18.2, G + 5.4], [20.4, G + 4.9]]; stick(g, down[0][0], down[0][1] - 0.6, down[1][0], down[1][1] - 0.6, 0.15, 1.3, Z, barn); stick(g, down[1][0], down[1][1] - 0.6, down[2][0], down[2][1] - 0.6, 0.15, 1.3, Z, cream); stick(g, 19.2, G, 19.2, G + 4.6, 0.2, 0.2, Z - 0.6, W);
    const cock = piece('clockwork', 'rooster', 2.0, 0.5, 0); cock.position.set(25.0, G + 3.0, Z - 0.1); g.add(cock); block(g, 0.3, 3.1, 0.3, 25.0, G + 1.5, Z - 0.2, W); block(g, 1.3, 0.2, 0.9, 25.0, G + 3.05, Z - 0.2, barn); block(g, 0.7, 2.1, 0.7, BOX, G + 1.05, Z, W); block(g, 3.2, 0.22, 1.7, BOX, G + 2.15, Z, barn); const n = nest(BOX, G + 2.5, 1.25);
    // the egg, in two halves, and who is in it
    const shell = () => new THREE.MeshLambertMaterial({ color: '#fff3dc', side: THREE.DoubleSide }), spot = M('#e9b98a'), E = group(e.ball), half = (top) => { const o = group(E), m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 26, 12, 0, PI * 2, top ? 0 : PI / 2, PI / 2), shell()); m.scale.y = top ? 1.35 : 1; m.castShadow = true; o.add(m); for (const [x, y] of top ? [[-0.2, 0.32], [0.22, 0.5]] : [[0.1, -0.28], [-0.32, -0.2]]) { const q = disc(o, 0.09, 0.02, x, y, 0.5, spot); q.userData.noShadow = true; } return o; }, cap = half(true); half(false);
    const crack = group(E, 0, 0, 0.61), ink = M('#8a6440'); for (let k = 0; k < 6; k++) stick(crack, -0.48 + k * 0.16, k % 2 ? 0.1 : -0.05, -0.32 + k * 0.16, k % 2 ? -0.05 : 0.1, 0.045, 0.03, -abs(k - 2.5) * 0.08, ink); crack.visible = false;
    const chick = new THREE.Group(), y = M('#ffd84a', 'felt'); ball(chick, 0.85, 0, 0.62, 0, y); ball(chick, 0.6, 0, 1.6, 0, y); const bk = put(chick, new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 4), M('#f2803a', 'felt')), 0, 1.55, 0.68); bk.rotation.x = PI / 2; for (const s of [-1, 1]) { ball(chick, 0.085, s * 0.24, 1.74, 0.53, M('#2b2b33')); ball(chick, 0.09, s * 0.4, 1.52, 0.42, M('#f59a86', 'felt')); const wg = ball(chick, 0.4, s * 0.86, 0.72, 0.1, M('#f6c02c', 'felt')); wg.scale.set(0.45, 0.9, 0.7); wg.name = 'wing'; } for (const k of [-1, 0, 1]) block(chick, 0.07, 0.32, 0.05, k * 0.12, 2.24, 0, M('#f2803a', 'felt'), -k * 0.5);
    e.friend = new Friend(g, BOX, G + 2.2, chick, 0, 0.75, 'none'); const wings = chick.children.filter((c) => c.name === 'wing');
    e.home = [1.9, G + 5.35]; let turn = 0;
    e.live = (dt, t, still) => { turn += dt * (e.busyRun ? 2.6 : e.legs || still ? 0 : 0.0); cups.forEach((c, k) => { c.position.x = ((k / 9 + turn / L) % 1) * L; }); wheels.forEach((q) => { q.rotation.y = -turn * 2; }); marks.forEach((m, k) => { m.position.x = 1.55 - (((k / 6) + turn * 0.75 / 3.4) % 1) * 3.3; }); if (e.crow) { e.crow = max(0, e.crow - dt); cock.rotation.z = still ? 0 : sin(e.crow * 30) * 0.14; cock.scale.setScalar(1 + sin(e.crow * PI) * 0.25); } const h = e.hatch; if (h !== undefined) { E.rotation.z = still ? 0 : sin(h * 26) * 0.2 * max(0, 1 - abs((h % 0.7) - 0.2) * 4) * (h < 1.9); n.rotation.z = E.rotation.z * 0.3; crack.visible = h > 0.7; crack.scale.x = h > 1.4 ? 1 : 0.55; if (e.friend.t) { crack.visible = false; const u = min(1, e.friend.t / 0.5); cap.position.set(-1.7 * u, 1.9 * u - 3.4 * u * u + (still ? 0 : 0), 0.3 * u); cap.rotation.z = u * 2.4; E.children[1].visible = true; } } wings.forEach((q, k) => { q.rotation.z = (k ? 1 : -1) * (0.3 + (still ? 0 : abs(sin(t * 9)) * 0.7 * (sin(t * 1.3) > 0))); }); };
    const tick = (n0) => (w) => w.audio._blip(NOTE[n0], 0.12, 'triangle', 0.14, 0.98);
    return [
      { go: [[way[0], 0.4, 0.3, tick(6)], [way[1], 0.65, 0], [way[2], 0.22, 0.1, (w) => w.audio.thunk()], [way[3], 0.55, 0, tick(4)], [way[4], 0.24, 0.1, tick(3)], [way[5], 0.75, 0, (w) => w.audio.land()]] },
      { at: (k) => [mix(FOOT[0], TOP[0], k), mix(FOOT[1], TOP[1], k)], hum: (w, k) => w.audio._blip(200 + k * 300, 0.06, 'square', 0.05, 1.1), go: [[down[0], 0.25, 0.15], [down[1], 0.6, 0, tick(5)], [down[2], 0.4, 0, tick(3)], [NEST, 0.5, 0.7, (w) => w.audio.land()]] },
      { press: (w) => { w.audio.crow(); e.crow = 1; e.hatch = 0; }, after: 2.1, end: (w) => { e.friend.out(9); w.audio.cluck(); w.audio.yip(1); } },
    ];
  },

  nut(e, g) {
    const bark = M('#7a5233', 'felt'), pale = M('#e8c48c', 'balsa'), skin = M('#fff1d6'), rope = M('#c99a55', 'felt'), D = ROLL.nut.map(([, x]) => x), REST = DRUM + 1.45, leaf = [M('#5f9e4a', 'felt'), M('#e08a3a', 'felt'), M('#e3b23c', 'felt')];
    // three drums, hung from a bough on two posts
    const drums = D.map((x, k) => { const o = group(g, x, G + DRUM, -0.35), c = M(PAINT[[0, 4, 5][k]]); cyl(o, 1.12, 1.12, 0.72, 0, 0.42, 0, c, 32); cyl(o, 1.17, 1.17, 0.14, 0, 0.8, 0, skin, 32); cyl(o, 1.17, 1.17, 0.14, 0, 0.06, 0, skin, 32); for (let q = 0; q < 8; q++) { const a = PI * (0.08 + q * 0.12); stick(o, cos(a) * 1.14, 0.12, cos(a + 0.2) * 1.14, 0.74, 0.05, 0.05, sin(a) * 1.14, rope); } for (const s of [-1, 1]) stick(g, x + s * 1.05, G + DRUM + 0.8, x + s * 0.75, G + 8.1, 0.07, 0.07, -0.9, rope); stick(g, x - 2.0, G + 8.0, x + 2.0, G + 8.25, 0.5, 0.5, Z, bark); stick(g, x - 1.7, G, x - 1.75, G + 8.1, 0.55, 0.5, Z - 0.5, bark); for (let q = 0; q < 7; q++) { const l = piece('bigtree', q % 2 ? 'leaves' : 'hang', 1.5, 0.5, 0.5); l.position.set(x - 2 + q * 0.62, G + 8.35 + sin(q * 3) * 0.25, Z + 0.35 + (q % 3) * 0.06); g.add(l); } return { o, y: 0, v: 0 }; });
    // toadstools between them, that play
    const caps = [4.7, 11.3, 17.9].map((x, k) => { const o = group(g, x, G, Z + 0.2); cyl(o, 0.3, 0.42, 1.5, 0, 0.75, 0, pale); const c = ball(o, 1.05, 0, 1.45, 0, [red(), M('#f29a3f'), M('#8f7cc8')][k]); c.scale.y = 0.62; for (const [dx, dy] of [[-0.5, 0.42], [0.1, 0.55], [0.55, 0.3]]) { const q = disc(o, 0.14, 0.04, dx, 1.45 + dy * 0.72, 0.84 - abs(dx) * 0.25, white()); q.rotation.x = PI / 2 - 0.5; } return { o, x, y: 0, v: 0 }; });
    // an old stump, hollow, with a door in it
    const T = group(g, BOX, G, Z - 0.5); cyl(T, 1.75, 2.15, 4.3, 0, 2.15, 0, bark, 30); for (let k = 0; k < 7; k++) stick(T, -1.6 + k * 0.53, 0.1, -1.4 + k * 0.47, 4.2, 0.1, 0.1, 1.75 - abs(k - 3) * 0.33, M('#5f3e26', 'felt')); const lip = cyl(T, 1.82, 1.76, 0.24, 0, 4.36, 0, pale, 30); void lip; cyl(T, 1.3, 1.3, 0.1, 0, 4.47, 0, M('#3a2517'), 28); for (const [x, y] of [[-1.9, 0.5], [1.9, 0.4]]) { const q = ball(T, 0.7, x, y, 0.9, leaf[0]); q.scale.y = 0.6; }
    const hole = disc(T, 0.78, 0.1, 0, 2.3, 1.98, M('#3a2517')); void hole; const door = group(T, -0.86, 2.3, 2.1); disc(door, 0.86, 0.12, 0.86, 0, 0, pale); block(door, 0.12, 1.4, 0.05, 0.55, 0, 0.09, bark); block(door, 0.12, 1.4, 0.05, 1.17, 0, 0.09, bark); ball(door, 0.1, 1.5, 0, 0.12, M('#f6c445'));
    e.friend = new Friend(g, BOX, G + 3.9, 'owl', 3.2, 0.55, 'none'); e.friend.g.position.z = Z - 0.6;
    // the acorn
    const a = group(e.ball); const n = ball(a, 0.48, 0, -0.1, 0, M('#d08a3e', 'felt')); n.scale.y = 1.2; const c = put(a, new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 10, 0, PI * 2, 0, PI / 2), M('#6f4a2c', 'felt')), 0, 0.12, 0); c.scale.y = 0.72; cyl(a, 0.06, 0.08, 0.28, 0, 0.62, 0, bark);
    let shut = 0; e.home = [D[0], G + REST]; e.front = -0.35;
    e.hitDrum = (k) => { drums[k].v = 7; }; e.live = (dt, t) => { const h = min(dt, 0.03); for (const q of drums) { q.v += (-q.y * 260 - q.v * 11) * h; q.y = clamp(q.y + q.v * h, -0.2, 0.4); q.o.position.y = G + DRUM + q.y; } for (const q of caps) { q.v += (-q.y * 300 - q.v * 11) * h; q.y += q.v * h; q.o.scale.set(1 - q.y * 0.3, 1 + q.y, 1); } shut += ((e.friend.t || e.knock ? 1 : 0) - shut) * min(1, dt * 9); door.rotation.y = -shut * 2.2; if (e.knock) e.knock = max(0, e.knock - dt); void t; };
    const cap = (k, note) => [[caps[k].x, G + 2.7], 0.62, 1.9, (w) => { caps[k].v = -5; w.audio.boing(); w.audio._blip(NOTE[note], 0.3, 'triangle', 0.2, 0.99); }], on = (k) => [[D[k], G + REST], 0.62, 1.6, (w) => { drums[k].v = -2.5; w.audio.thunk(); }];
    return [
      { go: [cap(0, 0), on(1)] }, { go: [cap(1, 2), on(2)] },
      { go: [cap(2, 4), [[BOX, G + 4.7], 0.7, 2.4, (w) => { w.audio.clank(); e.hide = true; }], ...[7, 5, 3].map((q) => [[BOX, G + 3], 0.22, 0, (w) => { w.audio._blip(NOTE[q], 0.12, 'square', 0.12, 0.9); w.audio.thunk(); }])], after: 0.35, end: (w) => { e.friend.out(12); w.audio.hoot(); } },
    ];
  },

  glow(e, g) {
    const S = M('#5a55a8'), dark = M('#3a3568'), gold = M('#f6c445'), COL = ['#ff6f61', '#ffa53c', '#ffe04a', '#6fe07a', '#4fc3ff', '#a78bff', '#ff8ad0', '#ffe04a', '#4fc3ff'], F = [2.4, 9.6, 16.8];
    // nine round lamps on posts, three to a flipper
    const lamps = [[3.6, 4.2], [6.3, 6.3], [3.9, 7.9], [11.0, 4.6], [13.6, 6.9], [10.6, 8.3], [18.0, 4.4], [20.2, 6.6], [17.4, 8.2]].map(([x, y], k) => { const m = glow(COL[k], 0.06); stick(g, x, G, x, G + y - 0.5, 0.16, 0.16, Z - 0.6, S); const o = group(g, x, G + y, Z); disc(o, 0.86, 0.34, 0, 0, -0.06, dark); disc(o, 0.7, 0.5, 0, 0, 0.02, m); ring(o, 0.82, 0.09, 0, 0, 0.14, gold); const s = new THREE.Shape(); for (let q = 0; q < 10; q++) { const a = PI / 2 + q * PI / 5, r = q % 2 ? 0.17 : 0.4; s[q ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } const st = new THREE.Mesh(new THREE.ShapeGeometry(s), glow('#fff6e2', 0.6)); st.position.z = 0.3; o.add(st); return { o, m, x, y: G + y, on: 0, k: 0 }; });
    // the flippers
    const flips = F.map((x, i) => { const o = group(g, x - 1.1, G + 1.15, Z), b = group(o); block(b, 2.1, 0.34, 0.9, 1.0, 0, 0, M(PAINT[[0, 2, 4][i]])); disc(b, 0.32, 1.0, 0, 0, 0, gold); disc(b, 0.17, 0.92, 2.05, 0, 0, M(PAINT[[0, 2, 4][i]])); block(g, 0.5, 1.0, 0.8, x - 1.1, G + 0.5, Z, dark); return { b, a: -0.1, v: 0 }; });
    // the moon at the end, dark till they are all lit
    const mm = glow('#ffe9a0', 0.04), C = group(g, BOX, G, Z - 0.5); block(C, 0.4, 2.2, 0.4, 0, 1.1, 0, S); block(C, 3.2, 0.36, 1.4, 0, 0.18, 0.2, dark); disc(C, 2.15, 0.4, 0, 4.2, 0, dark); disc(C, 1.95, 0.5, 0, 4.2, 0.03, mm); for (const [x, y, r] of [[-0.8, 0.7, 0.36], [0.9, -0.5, 0.45], [-0.3, -1.0, 0.25], [0.7, 1.0, 0.2]]) disc(C, r, 0.03, x, 4.2 + y, 0.3, M('#e6c878')); const bulbs = Array.from({ length: 9 }, (_, k) => { const a = PI / 2 - (k + 0.5) / 9 * PI * 2, m = glow('#fff6e2', 0.05); ball(C, 0.17, cos(a) * 2.32, 4.2 + sin(a) * 2.32, 0.15, m); return m; });
    e.friend = new Friend(g, BOX, G + 2.6, 'bat', 5.0, 2.2, 'none'); e.friend.g.position.z = Z + 0.1; ball(e.ball, 0.5, 0, 0, 0, glow('#fff3b0', 0.9)); ring(e.ball, 0.5, 0.07, 0, 0, 0, gold);
    const REST = 1.95; e.home = [F[0], G + REST]; let lit = 0; e.lit = () => lamps.filter((q) => q.on).length;
    e.live = (dt, t, still) => { const h = min(dt, 0.03); lit += ((e.friend.t ? 1 : 0) - lit) * min(1, dt * 4); lamps.forEach((q, i) => { q.k *= exp(-dt * 4); q.o.scale.setScalar(1 + q.k * 0.3); q.m.emissiveIntensity = q.on ? 0.75 + q.k + (still || !e.friend.t ? 0 : max(0, sin(t * 5 - i)) * 0.5) : 0.06; bulbs[i].emissiveIntensity = i < e.lit() ? 1 : 0.05; }); mm.emissiveIntensity = 0.04 + lit * 0.75; for (const f of flips) { f.v += ((-0.1 - f.a) * 150 - f.v * 11) * h; f.a = clamp(f.a + f.v * h, -0.25, 0.75); f.b.rotation.z = f.a; } };
    const hit = (k) => (w) => { const q = lamps[k]; q.on = 1; q.k = 1; w.audio._blip(NOTE[k], 0.34, 'triangle', 0.24, 0.995); w.audio._blip(NOTE[k] * 2, 0.18, 'sine', 0.08); e.paper.puff(e.x + q.x, q.y + 0.4, 3, 0.7); }, near = (k, dx, dy) => [lamps[k].x + dx, lamps[k].y + dy];
    const shot = (i) => ({ press: (w) => { flips[i].v = 13; w.audio.toss(); w.audio.boing(); }, go: [[near(i * 3, -0.95, -0.95), 0.24, 0.3, hit(i * 3)], [near(i * 3 + 1, -1.2, -0.6), 0.36, 0.6, hit(i * 3 + 1)], [near(i * 3 + 2, 1.2, -0.5), 0.36, 0.7, hit(i * 3 + 2)], [near(i * 3 + 1, -0.9, -1.0), 0.34, 0.2, hit(i * 3 + 1)]] });
    return [0, 1, 2].map((i) => { const s = shot(i); if (i < 2) s.go.push([[F[i + 1], G + REST], 0.7, 1.2, (w) => { flips[i + 1].v = -3; w.audio.land(); }]); else { s.go.push([[BOX, G + 4.2], 0.6, 1.8, (w) => { w.audio.gong(); e.hide = true; }]); s.after = 0.3; s.end = (w) => { e.friend.out(11); w.audio.gold(); }; } return s; });
  },

  steel(e, g) {
    const Y = M('#f0b429'), navy = M('#3f6f95'), S = M('#b6c0ca'), dark = M('#59636e'), X0 = 2.4, GAP = 1.16, N = 5, HANG = 5.4, LONG = 4.3, UP = [11.4, G + 6.6], MX = 8.95;
    // five steel balls on wires
    for (const x of [X0 - 1.2, X0 + GAP * 4 + 1.2]) { stick(g, x, G, x, G + HANG + 0.2, 0.3, 0.3, Z - 0.5, Y); block(g, 1.1, 0.2, 1.4, x, G + 0.1, Z - 0.3, navy); } block(g, GAP * 4 + 3, 0.36, 0.5, X0 + GAP * 2, G + HANG + 0.2, Z - 0.3, Y); for (let k = 0; k < 6; k++) block(g, 0.36, 0.38, 0.52, X0 - 0.7 + k * 1.2, G + HANG + 0.2, Z - 0.29, dark, 0);
    const bob = Array.from({ length: N }, (_, k) => { const o = group(g, X0 + k * GAP, G + HANG, Z); stick(o, 0, 0, 0, -LONG, 0.06, 0.06, 0, dark); const b = group(o, 0, -LONG); ball(b, 0.57, 0, 0, 0, S); ring(b, 0.55, 0.05, 0, 0, 0, M(PAINT[k])); return { o, b, a: 0 }; });
    // the magnet, on an arm, and the plate that works it
    stick(g, 13.3, G, 13.3, G + 9.2, 0.42, 0.42, Z - 0.7, Y); for (let k = 0; k < 5; k++) stick(g, 13.1, G + 0.8 + k * 1.6, 13.5, G + 2.0 + k * 1.6, 0.1, 0.46, Z - 0.68, navy); stick(g, 7.9, G + 9.1, 14.6, G + 9.1, 0.4, 0.4, Z - 0.7, Y); block(g, 1.1, 1.0, 0.8, 14.4, G + 8.7, Z - 0.7, dark);
    const trolley = group(g, MX, G + 8.9, Z - 0.3); block(trolley, 0.9, 0.3, 0.7, 0, 0, 0, navy); const cable = block(trolley, 0.07, 1, 0.07, 0, 0, 0, dark), mag = group(trolley); const U = cyl(mag, 0.78, 0.78, 0.42, 0, 0.2, 0.3, red()); void U; cyl(mag, 0.8, 0.8, 0.16, 0, -0.08, 0.3, S); cyl(mag, 0.2, 0.26, 0.3, 0, 0.54, 0.3, dark);
    // a ramp, five girders on end, and the tin
    const ramp = [[14.0, G + 4.6], [15.5, G + 3.2]]; stick(g, 13.6, G + 4.35, 15.6, G + 2.5, 0.18, 1.3, Z, navy); stick(g, 14.3, G, 14.3, G + 3.6, 0.2, 0.2, Z - 0.5, Y); const bar = block(g, 0.14, 0.9, 1.3, ramp[0][0] + 0.72, ramp[0][1] - 0.7, Z, red()); const cards = Array.from({ length: 5 }, (_, k) => { const o = group(g, 16.3 + k * 0.92, G, Z), h = 2.6 + k * 0.12; block(o, 0.2, h, 1.2, 0.1, h / 2, 0, M(PAINT[k])); for (const y of [0.1, h - 0.1]) block(o, 0.44, 0.18, 1.24, 0.1, y, 0, M(PAINT[k])); return { o, a: 0, v: 0, on: false }; });
    const tin = group(g, BOX + 0.4, G, Z - 0.1); cyl(tin, 1.5, 1.5, 3.0, 0, 1.5, 0, S, 34); cyl(tin, 1.52, 1.52, 1.7, 0, 1.45, 0, M('#4aa7c9'), 34); for (const y of [0.08, 2.95]) cyl(tin, 1.6, 1.6, 0.16, 0, y, 0, dark, 34); const lid = group(g, BOX + 0.4, G + 3.1, Z - 0.1); cyl(lid, 1.5, 1.5, 0.2, 0, 0.05, 0, S, 34); cyl(lid, 0.4, 0.4, 0.14, 0, 0.2, 0, dark);
    e.friend = new Friend(g, BOX + 0.4, G + 2.6, 'paint', 3.6, 1.8); ball(e.ball, 0.57, 0, 0, 0, S); ring(e.ball, 0.55, 0.05, 0, 0, 0, M(PAINT[4])); const LOW = G + HANG - LONG; e.home = [X0 + GAP * 4, LOW]; let off = 0, swing = -1, clicks = 0, w0 = null;
    e.topple = () => { cards[0].on = true; cards[0].v = 1.4; };
    e.live = (dt, t, still) => {
      e.hide = e.i === 0 && !(e.legs && !e.legs.wait);      // the last ball hangs with the others till it lets go
      const h = min(dt, 0.03); if (swing >= 0) { swing += dt; const P = 0.62, n = floor(swing / P), f = (swing / P) % 1, amp = 0.62; if (n >= 5) { swing = -1; bob.forEach((b) => { b.a = 0; }); } else { const left = n % 2 === 0, s = n === 0 ? cos(f * PI / 2) : sin(f * PI); bob[0].a = left ? -amp * s : 0; bob[4].a = left ? 0 : amp * s; if (n > clicks) { clicks = n; w0?.audio._blip(1400, 0.05, 'square', 0.12, 0.9); w0?.audio.clank(); } } }
      bob.forEach((b, k) => { b.o.rotation.z = b.a; if (k === 4) b.o.visible = e.hide; });
      const carry = e.i === 1 && !e.legs, holding = carry && e.k > 0; off += (((carry ? 0 : 1)) - off) * min(1, dt * 3); const by = e.ball.position.y, down = e.i >= 1 && carry ? by + 0.66 : e.magOff ? G + 7.4 : G + 7.2; mag.y = mag.y === undefined ? down : mag.y + (down - mag.y) * min(1, dt * (holding ? 30 : 4)); trolley.position.x = carry ? e.ball.position.x : mix(trolley.position.x, e.i > 1 || e.legs ? trolley.position.x : MX, min(1, dt * 3)); mag.position.y = mag.y - (G + 8.9); cable.scale.y = max(0.2, -mag.position.y - 0.7); cable.position.set(0, mag.position.y / 2 + 0.3, 0.1); void t;
      bar.position.y += ((e.gate ? G + 2.4 : ramp[0][1] - 0.7) - bar.position.y) * min(1, dt * 12); cards.forEach((c, k) => { if (c.on && c.a < 1.13) { c.v += (1 + sin(c.a) * 16) * h; c.a = min(1.13 + k * 0.02, c.a + c.v * h); const n = cards[k + 1]; if (n && !n.on && c.a > 0.36) { n.on = true; n.v = c.v * 0.55; w0?.audio.thunk(); w0?.audio._blip(NOTE[k], 0.2, 'triangle', 0.16, 0.98); } if (!n && c.a > 0.55 && !e.tipped) { e.tipped = true; w0?.audio.gong(); } } c.o.rotation.z = -c.a; });
      const u = e.friend.t; lid.position.set(BOX + 0.4 + min(1.4, u * 2.4), max(G + 0.1, G + 3.1 + u * 11 - u * u * 15), Z - 0.1 - min(0.9, u * 1.5)); lid.rotation.z = u ? -min(PI * 2, u * 5) : e.tipped && !still ? sin(t * 40) * 0.04 : 0;
    };
    const rolls = [[MX, LOW - 0.52], 0.9, 0, (w) => w.audio.land()];
    return [
      { press: (w) => { swing = 0; clicks = 0; w0 = w; w.audio.clank(); }, wait: 3.1, go: [[[X0 + GAP * 4 + 0.9, LOW - 0.52], 0.4, 0.15, (w) => w.audio.thunk()], rolls] },
      { at: (k) => (k < 0.7 ? [MX, mix(LOW - 0.52, UP[1], k / 0.7)] : [mix(MX, 13.4, (k - 0.7) / 0.3), UP[1]]), hum: (w, k) => w.audio._blip(120 + k * 120, 0.09, 'sawtooth', 0.05, 1.05), go: [[ramp[0], 0.35, 0, (w) => w.audio.clank()]] },
      { press: () => { e.gate = 1; }, go: [[ramp[1], 0.4, 0, (w) => { w0 = w; e.topple(); w.audio.thunk(); w.shake?.(0.5); }], [[15.3, G + 0.57], 0.35, 0.3, (w) => w.audio.land()]], after: 1.7, end: (w) => { e.friend.out(13); w.audio.splat(); w.audio.stomp(); } },
    ];
  },

  ride(e, g) {
    const P = M('#e0643f'), E = M('#f6c445'), S = steel(), W = wood(), R = e.R = 1.12, F = G + R, blue = M('#4aa7c9'), LX = 10.9, LR = 2.15;
    // the road he rolls: a run-up, a loop, a jump, and a box
    e.way = [[[2.4, F], 0.5], [[LX, F], 1.15, 0, 'fast'], { loop: [LX, F, LR], T: 1.25 }, [[14.4, F], 0.4], [[17.2, G + 3.1 + R], 0.45, 0, 'up'], [[BOX, G + 4.6 + R], 0.75, 1.9, 'air'], [[BOX, G + 1.9], 0.3, 0, 'in']];
    for (const z of [-1.42, -0.2]) { const q = ring(g, LR + R + 0.08, 0.1, LX, F + LR, z, z < -1 ? S : P); void q; } for (let k = 0; k < 18; k++) { const a = k / 18 * PI * 2; block(g, 0.12, 0.12, 1.24, LX + sin(a) * (LR + R + 0.08), F + LR - cos(a) * (LR + R + 0.08), -0.8, k % 2 ? E : blue, a); } for (const x of [LX - 3.5, LX + 3.5]) { stick(g, x, G, x, G + 5, 0.22, 0.22, -1.7, W); stick(g, x, G + 3.6, x + (x < LX ? 0.6 : -0.6), G + 3.6, 0.16, 0.16, -1.6, W); }
    stick(g, 14.6, G + 0.05, 17.3, G + 3.0, 0.2, 1.5, -1.0, P); for (let k = 0; k < 4; k++) stick(g, 14.9 + k * 0.62, G + 0.5 + k * 0.68, 15.1 + k * 0.62, G + 0.72 + k * 0.68, 0.1, 1.52, -0.99, E); stick(g, 17.1, G, 17.1, G + 2.9, 0.26, 0.26, -1.3, W); stick(g, 15.9, G, 15.9, G + 1.4, 0.2, 0.2, -1.4, W);
    const bx = e.box = group(g, BOX, G, Z - 0.35); const wide = 4.4, high = 3.7; block(bx, wide, high, 1.9, 0, high / 2, 0, blue); for (const s of [-1, 1]) block(bx, 0.3, high + 0.04, 2.0, s * (wide / 2 - 0.12), high / 2, 0, E); for (const y of [0.16, high - 0.2]) block(bx, wide + 0.06, 0.34, 2.04, 0, y, 0, E); const sm = arrowCard(1.7, '#fff6e2', '#e2503f'); sm.position.set(0, high / 2, 1.0); bx.add(sm); const lids = [-1, 1].map((s) => { const o = group(bx, s * wide / 2, high, 0); block(o, wide / 2 + 0.06, 0.24, 2.1, -s * wide / 4, 0.12, 0, P); return o; });
    // the ball: hoops, and a skin he can be seen through
    const b = group(e.ball); for (const [rx, ry, c] of [[0, 0, P], [PI / 2, 0, E], [0, PI / 2, blue]]) { const q = ring(b, R, 0.075, 0, 0, 0, c); q.rotation.set(rx, ry, 0); } const skin = new THREE.Mesh(new THREE.SphereGeometry(R - 0.03, 26, 18), new THREE.MeshLambertMaterial({ color: '#dff3ff', transparent: true, opacity: 0.22, depthWrite: false })); skin.userData.noShadow = true; b.add(skin);
    for (const x of [-0.5, 1.7]) block(g, 0.3, 0.34, 1.3, x, G + 0.17, -0.1, E); e.home = [0.6, F]; e.front = 0; let open = 0; e.lids = 0;
    e.live = (dt, t, still) => { open += (e.lids - open) * min(1, dt * 12); lids.forEach((l, k) => { l.rotation.z = (k ? -1 : 1) * open * 1.9; }); const j = still ? 0 : e.rattle || 0; bx.rotation.z = sin(t * 31) * 0.05 * j; bx.scale.y = 1 + sin(t * 24) * 0.04 * j; sm.rotation.z = 0; };
    return [{}];
  },
};
const MAT = { duck: '#58c4ea', steel: '#e2503f' };

export class Roller {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, how: def.how, t: 0, i: 0, n: 0, k: 0, sink: 0, legs: null, pause: 0, done: 0, hops: 0, rides: 0, hide: false, rolls: true, front: Z, R: 0.55, was: new Map() });
    const g = this.group = new THREE.Group(); g.position.x = def.x; scene.add(g); this.ball = group(g); this.drops = new Fluff(scene, bit(new THREE.CircleGeometry(0.13, 10), ['#58c4ea', '#c9f2ea', '#2f97c4']), 60); this.paper = new Fluff(scene, bit(new THREE.PlaneGeometry(0.24, 0.16), PAINT), 60);
    this.steps = KIND[def.how](this, g).map((s, k) => ({ ...s, verb: ROLL[def.how][k][0], x: ROLL[def.how][k][1] })); this.at = [...this.home];
    for (const s of this.steps) {
      if (s.verb === 'hop') { const o = group(g, s.x, G, -0.85); cyl(o, 0.98, 1.08, 0.24, 0, 0.12, 0, white(), 32); s.cap = cyl(o, 0.78, 0.78, 0.5, 0, 0.42, 0, red(), 32); s.y = s.v = 0; }
      if (s.verb === 'stand') { const o = group(g, s.x, G, 0); block(o, 2.5, 0.1, 1.5, 0, 0.0, 0, white()); s.cap = block(o, 2.1, 0.16, 1.2, 0, 0.03, 0, M(MAT[def.how])); }
    }
    this.arrow = arrowCard(0.95, '#ffffff', '#e2503f'); g.add(this.arrow); this.show();
  }

  get step() { return this.steps[this.i]; }
  get state() { return this.done ? 'done' : this.legs || this.pause ? 'roll' : 'wait'; }
  /** what he should do now, and where */
  goal() { return this.state === 'wait' ? this.step.x : null; }
  get aim() { const q = this.goal(); return q === null || this.step.verb === 'in' ? null : { x: this.x + q, y: G + (this.step.verb === 'bump' ? DRUM : 0.8), quiet: true }; }
  /** in a cart: js/kid.js, js/mate.js */
  get heavy() { return true; }
  get pose() { return 'jump'; }

  hit(w, p, k = this.i) {       // the button or the drum of step k
    const s = this.steps[k]; if (s.verb === 'hop') s.v = -7; else this.hitDrum?.(k); const live = this.state === 'wait' && k === this.i;
    if (p) { if (s.verb === 'bump') p.vy = min(p.vy, -1.5); else if (live) Object.assign(p, { vy: 9.5, grounded: false, cutJump: false, justBounced: true, falls: 0 }), p.kid?.actor?.flung?.(); }
    if (!live) { w.audio[s.verb === 'bump' ? 'thunk' : 'land'](); if (this.friend?.t && k === this.steps.length - 1) { this.friend.v += 7; this.hops++; w.audio._blip(420, 0.18, 'triangle', 0.16, 1.8); } return; }
    w.audio[s.verb === 'bump' ? 'gong' : 'clank'](); s.press?.(w); this.n++; if (this.n < (s.need || 1)) { s.tick?.(w); return; } this.finish(w);
  }
  finish(w) { const s = this.step; this.n = 0; this.leg = 0; this.u = 0; this.from = [...this.at]; this.hold = s.wait || 0; this.legs = s.go || []; void w; }

  update(dt, w) {
    this.paper.update(dt); this.drops.update(dt); if (abs(w.x - this.x - 12) > 44) return; this.t += dt; const still = this.still = w.reduced, h = min(dt, 0.03), foot = w.mode === 'foot', B = this.ball, [ox] = this.at; this.busyRun = false; let on = false;
    this.w = w; if (this.cool > 0) this.cool -= dt;
    if (foot) for (const p of them(w)) {
      const was = this.was.get(p) || { y: 99, vy: 0 }; this.was.set(p, { y: p.y, vy: p.vy }); if (p.cart) continue; const x = p.x - this.x;
      this.steps.forEach((s, k) => {
        const live = this.state === 'wait' && k === this.i, d = x - s.x;
        if (s.verb === 'hop' && p.vy <= 0) { const top = G + 0.68; if (live && !p.grounded && abs(d) < 1.7 && p.y > top && p.y < top + 2.8) { p.x += (this.x + s.x - p.x) * min(1, dt * 7); p.vx *= exp(-dt * 5); } if (abs(d) < 0.98 && was.y >= top - 0.05 && was.y < top + 1.4 && p.y <= top + 0.04 && was.y > p.y + 0.001) { if (live) p.y = top; this.hit(w, p, k); } }
        if (s.verb === 'bump') { const under = G + DRUM; if (abs(d) < 1.25 && (p.vy > 0 || was.vy > 0) && was.y + HEAD < under + 0.02 && p.y + HEAD >= under) { p.y = under - HEAD - 0.02; this.hit(w, p, k); } else if (live && abs(d) < 1.6 && !p.grounded && p.vy > 0) p.x += (this.x + s.x - p.x) * min(1, dt * 4); }
        if (!live) return;
        if (s.verb === 'stand' && p.grounded && p.y < G + 0.2 && abs(d) < 1.3) on = true;
        // he runs on the spot, till it is up there. A jump takes him off it
        if (s.verb === 'run' && p.grounded && p.y < G + 0.2 && abs(d) < 1.75 && p.vx > 1.2) { on = this.busyRun = true; if (d > 0) p.x = w.level.moveX(p.box(), -min(d, p.vx * dt * 1.15)).x; }
        if (s.verb === 'in' && !(this.cool > 0) && abs(d) < 0.95 && !p.grounded && p.y < G + 2.3) this.board(p, w);
      });
    }
    for (const b of w.movers || []) if (!b.kid && !b.heavy && b.y !== undefined && (this.quiet = (this.quiet || 0) - dt) < 0 && this.state === 'wait' && this.step.verb !== 'in') { const s = this.step, y = G + (s.verb === 'bump' ? DRUM + 0.3 : 0.5); if (abs(b.x - this.x - s.x) < 1 && abs(b.y - y) < 1) { this.quiet = 0.9; b.knock?.(); if (s.verb === 'hop' || s.verb === 'bump') this.hit(w); else this.k = min(1, this.k + 0.34); } }

    // while he stands or runs it goes up. When he leaves it waits where it is
    if (this.state === 'wait' && this.step.at) { if (on) { this.k = min(1, this.k + dt / 2.4); if ((this.tick = (this.tick || 0) - dt) < 0) { this.tick = 0.13; this.step.hum?.(w, this.k); } } this.at = this.step.at(this.k); if (this.k >= 1) { w.audio.bolt(6); this.finish(w); } }
    this.sink += ((on && !this.busyRun ? 0.55 + (still ? 0 : sin(this.t * 11) * 0.35) : 0) - this.sink) * min(1, dt * 14);
    if (this.legs) this.along(dt, w);
    if (this.pause) { this.pause -= dt; if (this.hatch !== undefined) { const k = floor(this.hatch / 0.7); this.hatch += dt; if (floor(this.hatch / 0.7) > k) { w.audio._blip(900 + k * 200, 0.06, 'square', 0.14, 0.8); w.audio.land(); } } if (this.pause <= 0) { this.pause = 0; this.end(w); } }
    if (this.rider && this.rider.cart !== this) this.free();
    if (this.how === 'ride' && !this.rider && this.gone && (this.gone -= dt) <= 0) { this.gone = 0; this.hide = false; this.at = [...this.home]; this.lids = 0; w.dust?.('dust', this.x + 0.6, G + 0.5, 0.4); }
    if (this.done) this.done += dt; this.friend?.step(dt, still); const near = foot && this.friend?.t > 1 && abs(w.x - this.x - BOX) < 8; if (near && w.player.justJumped) this.friend.v += 3.4;
    if (this.rolls) this.ball.rotation.z -= clamp(this.at[0] - ox, -1, 1) / this.R; this.live(dt, this.t, still);
    for (const s of this.steps) if (s.verb === 'hop') { s.v += (-s.y * 260 - s.v * 15) * h; s.y = clamp(s.y + s.v * h, -0.3, 0.08); s.cap.position.y = 0.42 + s.y; } else if (s.verb === 'stand') s.cap.position.y = 0.04 - (s === this.step && on ? 0.05 : 0);
    this.show(foot);
  }

  along(dt, w) {
    if (this.hold > 0) { this.hold -= dt; this.legs.wait = true; return; } this.legs.wait = false;
    const L = this.legs[this.leg]; if (!L) { const s = this.step; this.legs = null; this.k = 0; if (s.after) this.pause = s.after; else this.end(w); return; }
    const [to, T, hop = 0, then] = L; this.u = min(1, this.u + dt / T); const f = this.u; this.at = [mix(this.from[0], to[0], f), mix(this.from[1], to[1], f) + 4 * hop * f * (1 - f)];
    if (f >= 1) { this.from = [...to]; this.leg++; this.u = 0; then?.(w); }
  }

  end(w) {
    const s = this.step; if (this.i < this.steps.length - 1 && !s.end) { this.i++; return; }
    if (!s.end) return; s.end(w); this.done = 0.001; w.audio.friend(); w.shake?.(1); w.gift?.(10); for (const dx of [-1.4, 0, 1.4]) this.paper.puff(this.x + BOX + dx, G + 4.6, 14, 1.5); w.paper?.(this.x + BOX, G + 6.4, 90, 1.2);
  }

  // ---- he is the marble ----
  board(p, w) { if (this.rider || this.gone) return; this.rider = p; p.cart = this; this.leg = 0; this.u = 0; this.from = [...this.home]; this.jump = 0; this.jv = 0; this.off = [p.x - this.x - this.home[0], p.y + 0.62 - this.home[1]]; this.rt = 0; this.spin = 0; w.audio.clank(); w.audio.boing(); }
  free() { this.rider = null; this.gone = 1.6; this.hide = true; }
  drive(p, dt, input) {
    if (this.rider !== p) { p.cart = null; return false; } const w = this.w, L = this.way[this.leg], k = p.kid; this.rt += dt; let x, y;
    if (input.take('jump') && this.leg < 4 && !this.jump) { this.jv = 7; w.audio.jump(); } this.jv -= 26 * dt; this.jump = max(0, this.jump + this.jv * dt); if (!this.jump) this.jv = max(0, this.jv);
    const T = L.T || L[1]; this.u = min(1, this.u + dt / T); const f = this.u, [ox, oy] = this.at;
    if (L.loop) { const [cx, cy, r] = L.loop, a = f * PI * 2; x = cx + sin(a) * r; y = cy + r - cos(a) * r; } else { const [to, , hop = 0, kind] = L, g = kind === 'fast' ? f * (0.55 + 0.45 * f) : f; x = mix(this.from[0], to[0], g); y = mix(this.from[1], to[1], g) + 4 * hop * f * (1 - f); }
    y += L.loop ? 0 : this.jump; this.at = [x, y]; this.spin -= L.loop ? 0 : (x - ox) / this.R; if ((this.tick = (this.tick || 0) - dt) < 0) { this.tick = 0.1; w.audio._blip(150 + this.rt * 60, 0.05, 'triangle', 0.06, 1.1); }
    const vx = (x - ox) / max(dt, 0.001), vy = (y - oy) / max(dt, 0.001);
    if (f >= 1) { const kind = L[3]; this.from = L.loop ? [L.loop[0], L.loop[1]] : [...L[0]]; this.leg++; this.u = 0; if (L.loop) w.audio.toss(); if (kind === 'up') { w.audio.toss(); w.audio.boing(); } if (kind === 'air') { this.lids = 1; w.audio.thunk(); } if (kind === 'in') { this.lids = 0; this.shut = 1.0; w.audio.gong(); this.hide = true; } }
    const inside = this.leg >= this.way.length; if (inside) { this.leg = this.way.length - 1; this.u = 0; this.from = [...this.way[this.leg][0]]; }
    if (this.shut > 0) { this.shut -= dt; this.rattle = 1; this.at = [BOX, G + 1.9]; this.u = 0; if ((this.kn = (this.kn || 0) - dt) < 0) { this.kn = 0.24; w.audio.thunk(); } if (this.shut <= 0) { this.shut = 0; this.rattle = 0; this.lids = 1; this.rides++; Object.assign(p, { cart: null, x: this.x + BOX + 0.6, y: G + 4.2, vx: 5.5, vy: 17, cutJump: false, grounded: false, justLanded: false, falls: 0 }); const o = k.group; o.rotation.z = 0; o.visible = true; k.actor?.flung?.(); this.free(); w.audio.stomp(); w.audio.friend(); w.shake?.(1); if (this.rides === 1) w.gift?.(10); for (const dx of [-1.2, 0, 1.2]) this.paper.puff(this.x + BOX + dx, G + 4.4, 14, 1.6); w.paper?.(this.x + BOX, G + 6, 90, 1.2); return true; } }
    const hid = this.shut > 0 || this.hide, e = max(0, 1 - this.rt / 0.22) ** 2, a = L.loop ? f * PI * 2 : this.still ? 0 : this.spin * 0.0;
    Object.assign(p, { justLanded: false, x: this.x + this.at[0], y: this.at[1] - 0.72, vx: clamp(vx, -12, 12), vy: clamp(vy, -12, 12), grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    k.setFace(1); Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx: 9, vy: 0, ax: 0, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null }); k.pose('run', p.t);
    const lx = sin(a) * -0.72 * -1, ly = cos(a) * -0.72; k.group.position.set(p.x + lx * 1 + this.off[0] * e, this.at[1] + ly + this.off[1] * e, 0.02); k.group.rotation.z = a; k.group.visible = !hid; k.group.scale.setScalar((p.size || 1) * 0.94); k.shadow.visible = false;
    if (this.how === 'ride') this.ball.rotation.z = this.spin; return true;
  }

  show(foot) {
    const B = this.ball, q = this.goal(), s = this.step; B.visible = !this.hide; B.position.set(this.at[0], this.at[1], this.front); const near = foot && q !== null && !this.rider && !this.gone && abs(this.w.x - this.x - q) < 11; this.arrow.visible = !!near; if (!near) return;
    const b = this.still ? 0 : sin(this.t * 3.4) * 0.16, r = s.verb === 'bump' ? 0 : s.verb === 'run' ? -PI / 2 : PI; this.arrow.rotation.z = r; if (s.verb === 'bump') this.arrow.position.set(q, G + 1.95 + b, 0.5); else if (s.verb === 'run') this.arrow.position.set(q + b, G + 2.5, 0.3); else this.arrow.position.set(q, G + (s.verb === 'in' ? 3.1 : s.verb === 'stand' ? 2.7 : 2.45) + b, 0.3);
  }

  debug() { return { type: 'Roller', how: this.how, x: this.x, state: this.state, i: this.i, k: +this.k.toFixed(2), done: this.done > 0, rides: this.rides, hops: this.hops }; }
}

export const ROLLERS = { Roller };
