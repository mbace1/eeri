// EERI: HOME (js/home-parts.js says what stands where). He comes by and they are glad: each of them hops and says hello,
// each does its one trick when he stops beside it, and whoever is nearest fetches the ball.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=140';
import { GROUND } from './parts.js?v=140';
import { Puppet } from './farm-cast.js?v=140';
import { FolkPuppet } from './folk-cast.js?v=140';
import { Fluff, bit } from './farm-events.js?v=140';
import { picture as costume } from './costumes.js?v=140';
import { goalSign } from './goals.js?v=140';
import { getTexture } from './assets.js?v=140';
import { bubble } from './rest-events.js?v=140';
import { costumeName } from './lang.js?v=140';
import { BUILT } from './levelid.js?v=140';
import { save } from './save.js?v=140';
import { PLOT, PEG } from './home-parts.js?v=140';

const { sin, cos, PI, max, min, abs, sign, floor, round } = Math, them = (w) => [w.player, w.other].filter(Boolean);
const FOLK = { frog: 1.15, crab: 1.1, owl: 1.15 }, TALL = { bear: 1, moose: 1, cow: 1, horse: 1, sheep: 0.95, goat: 1.05, pig: 1.15, dog: 1.15, hare: 1.25, squirrel: 1.45, badger: 1.15, duck: 1.25, rooster: 1.3, hen: 1.35, fox: 1.1 };
const SAYS = { dog: 'bark', duck: 'quack', pig: 'oink', goat: 'bleat', cow: 'moo', horse: 'neigh', rooster: 'crow', sheep: 'baa', hen: 'cluck', moose: 'moose' };
const TRICK = { dog: 'flip', hare: 'flip', fox: 'flip', frog: 'high', squirrel: 'flip', duck: 'spin', rooster: 'spin', owl: 'high', hen: 'spin', crab: 'dance', badger: 'dance', pig: 'spin', goat: 'high', cow: 'dance', bear: 'dance', moose: 'dance', horse: 'high', sheep: 'spin' };
const SPOT = [3.1, 6.9, 10.9], SCARF = ['#ef5b6b', '#3f8fd0', '#ffc22e'];

/** one of them, whichever box it comes out of */
class Friend {
  constructor(scene, kind, x, z = -0.5, size = TALL[kind] || 1) {
    Object.assign(this, { kind, x, home: x, y: 0, vy: 0, dir: -1, t: x * 1.7, trick: 0, said: 0, met: false, near: 0, go: null, s: 1, v: 0, walk: 0 });
    this.folk = FOLK[kind] ? new FolkPuppet(kind, FOLK[kind]) : null; this.p = this.folk || new Puppet(kind, size); this.p.g.position.set(x, GROUND, z); scene.add(this.p.g); this.z = z;
  }
  hop(v = 5.5) { if (this.y <= 0) this.vy = v; }
  speak(w) { if (this.said > 0) return; this.said = 1.6; const f = SAYS[this.kind]; if (f) w.audio[f]?.(); else w.audio._blip(this.kind === 'bear' ? 150 : 480, 0.14, 'triangle', 0.1, 1.2); if (!this.folk) this.p.talk = 0.8; }
  update(dt, w, still, want) {
    this.t += dt; this.said -= dt; const d = (want ?? this.home) - this.x, far = abs(d) > 0.15; this.walk = far ? min(6, 1.6 + abs(d) * 2) : 0; if (far) { this.x += sign(d) * min(abs(d), this.walk * dt); this.dir = sign(d); } else if (want == null) this.dir = w.x > this.x ? 1 : -1;
    const was = this.y; this.vy -= 26 * dt; this.y = max(0, this.y + this.vy * dt); if (!this.y) { if (was > 0.05) this.v -= 2.4; this.vy = 0; }
    let turn = 0, face = this.dir; if (this.trick > 0) { this.trick = max(0, this.trick - dt / 0.9); const u = 1 - this.trick, k = TRICK[this.kind]; if (!still) { if (k === 'flip') turn = -this.dir * u * PI * 2; else if (k === 'spin') face = this.dir * cos(u * PI * 4); else if (k === 'dance') turn = sin(u * PI * 6) * 0.2; } }
    const g = this.p.g; g.position.set(this.x, GROUND + this.y, this.z); g.rotation.z = turn; g.scale.x = abs(face) < 0.08 ? 0.08 : face; if (turn && TRICK[this.kind] === 'flip') { const m = this.folk ? this.folk.h / 2 : this.p.y0; g.position.x += sin(turn) * m; g.position.y += m - cos(turn) * m; }
    if (this.folk) { this.v += ((1 - this.s) * 260 - this.v * 13) * min(dt, 0.03); this.s = max(0.6, min(1.3, this.s + this.v * min(dt, 0.03))); const k = still ? 1 : this.s + sin(this.t * 2.2) * 0.015; this.p.it.scale.set(1 + (1 - k) * 0.5, k, 1); this.p.it.position.y = this.p.foot * k + (still ? 0 : abs(sin(this.t * 9)) * 0.1 * min(1, this.walk)); }
    else { if (this.v) { this.p.squash(-this.v); this.v = 0; } this.p.update(dt, { walk: this.walk * 0.45, still, nod: this.near ? -0.12 : 0.05 }); }
  }
}

// WHAT HE BUILT. One golden bolt is one room: painted front, window, a light in it. What is not there yet is a dashed
// outline on the plan, so it can be seen what is missing. Bolt number nine puts the roof on.
const HOUSE = {
  groundworks: [['#f2a13c', '#ffc76b'], '#c9503f', 'pitch', '#fff3d6'], pipeworks: [['#3f9fc0', '#7fcbd8'], '#2b6a88', 'flat', '#fff3d6'], farm: [['#d8452f', '#e8674a'], '#8a3326', 'pitch', '#fff3d6'],
  grove: [['#b97a45', '#d39a5c'], '#4f8f4a', 'pitch', '#ffe9c0'], nightshift: [['#5a62b4', '#7d86d4'], '#343a78', 'flat', '#ffe9a8'], yard: [['#f4c63a', '#ffdd78'], '#3c7f86', 'flat', '#fff6e2'],
};
const RW = 2.35, RH = 1.55;
function built(world, gold) {
  const [walls, roof, top, trim] = HOUSE[world], g = new THREE.Group(), T = craftMat(trim), dark = craftMat('#3a4560'), lit = new THREE.MeshBasicMaterial({ color: '#ffe08a' }), all = gold >= 9, R = craftMat(roof);
  const box = (m, w, h, d, x, y, z = 0) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; }, flatOn = (o) => { o.userData.noShadow = true; return o; };
  box(craftMat('#a9a196'), RW * 3 + 0.7, 0.22, 1.9, 0, 0.11); const dash = craftMat('#fff6e2');
  for (let i = 0; i < 9; i++) {
    const b = i % 3, s = floor(i / 3), x = (b - 1) * RW, y = 0.22 + s * RH + RH / 2;
    if (i < gold) {
      box(craftMat(walls[(b + s) % 2], world === 'grove' ? 'balsa' : 'card'), RW, RH, 1.5, x, y); box(T, RW + 0.04, 0.12, 1.58, x, y + RH / 2 - 0.02);
      if (s === 0 && b === 1) { box(T, 1.04, 1.26, 0.1, x, y - 0.1, 0.77); box(R, 0.8, 1.14, 0.1, x, y - 0.15, 0.82); flatOn(box(T, 0.12, 0.12, 0.1, x + 0.24, y - 0.18, 0.88)); }
      else { box(T, 1.12, 0.94, 0.1, x, y, 0.77); const w = flatOn(new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.7), all || i % 2 ? lit : dark)); w.position.set(x, y, 0.83); g.add(w); flatOn(box(T, 0.07, 0.72, 0.03, x, y, 0.85)); flatOn(box(T, 0.9, 0.07, 0.03, x, y, 0.85)); box(R, 1.16, 0.16, 0.22, x, y - 0.5, 0.86); for (const q of [-0.36, -0.12, 0.12, 0.36]) { const f = flatOn(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), craftMat(['#ff7a8a', '#ffd23c'][(i + round(q * 8)) & 1]))); f.position.set(x + q, y - 0.37, 0.9); g.add(f); } }
    } else for (const [w, h, dx, dy, n] of [[0.26, 0.07, 0, 1, 4], [0.07, 0.24, 1, 0, 3]]) for (const q of [-1, 1]) for (let k = 0; k < n; k++) { const e = (k + 0.5) / n - 0.5; flatOn(box(dash, w, h, 0.05, x + (dx ? q * (RW / 2 - 0.05) : e * RW), y + (dy ? q * (RH / 2 - 0.05) : e * RH), -0.3)); }
  }
  if (all) {
    const y = 0.22 + 3 * RH, W = RW * 3 + 0.7; if (top === 'pitch') { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W * 0.3, 1.7); s.lineTo(-W * 0.3, 1.7); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: false }), R); o.position.set(0, y, -0.95); g.add(o); for (const k of [0.45, 0.95]) flatOn(box(T, W * (1 - 0.235 * k / 0.85) - 0.1, 0.06, 0.03, 0, y + k, 0.97)); box(craftMat('#c96a4a'), 0.6, 1, 0.6, W * 0.2, y + 1.9); }
    else { box(R, W, 0.3, 1.9, 0, y + 0.15); for (const q of [-1, 0, 1]) box(T, 0.5, 0.34, 1.7, q * RW, y + 0.44); }
    const pole = y + (top === 'pitch' ? 1.7 : 0.3); box(craftMat('#7a5a3c'), 0.1, 1.5, 0.1, -W * 0.2, pole + 0.75); const f = new THREE.Shape(); f.moveTo(0, 0); f.lineTo(1.1, 0.32); f.lineTo(0, 0.66); g.flag = flatOn(new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshLambertMaterial({ color: '#ffb01f', side: THREE.DoubleSide }))); g.flag.position.set(-W * 0.2 + 0.05, pole + 0.8, 0); g.add(g.flag);
  }
  return g;
}

export class Plot {
  constructor(scene, level, def) {
    this.def = def; this.w0 = BUILT.indexOf(def.world); this.mid = def.x + PLOT / 2; this.t = 0; const g = this.group = new THREE.Group(); g.name = 'plot'; scene.add(g);
    // what he built there, and how far he got with it
    const gold = this.gold = save.worldGold(this.w0), B = this.house = built(def.world, gold); B.position.set(this.mid, GROUND, -2.5); g.add(B);
    const wood = craftMat('#b98a55', 'balsa'), white = craftMat('#fff6e2'); for (const q of [0.5, PLOT - 0.5]) for (let k = 0; k < 2; k++) { const o = craftBox(0.16, 1, 0.16, white); o.position.set(def.x + q + (k ? 0.5 : 0) * (q < 2 ? 1 : -1), GROUND + 0.5, -1.35); g.add(o); if (!k) for (const y of [0.35, 0.72]) { const r = craftBox(0.95, 0.12, 0.08, white); r.position.set(def.x + q + (q < 2 ? 0.25 : -0.25), GROUND + y, -1.27); g.add(r); } }
    this.list = []; this.wait = [];
    def.who.forEach((kind, k) => {
      const i = this.w0 * 3 + k, had = save.level(i), x = def.x + SPOT[k];
      if (had.goal || had.done) { const f = new Friend(g, kind, x); f.i = i; this.list.push(f); return; }
      // not here yet: a post, and on it a picture of what there is to do about it
      const post = craftBox(0.14, 1.5, 0.14, wood); post.position.set(x, GROUND + 0.75, -0.9); g.add(post); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), goalSign(i)); s.position.set(x, GROUND + 2.1, -0.78); s.userData.noShadow = true; g.add(s); this.wait.push({ i, x, s, k: 0 });
    });
    let pups = 0; for (let k = 0; k < 3; k++) pups += save.level(this.w0 * 3 + k).pups.length; this.pups = [];
    for (let k = 0; k < (pups > 8 ? 2 : pups ? 1 : 0); k++) { const f = new Friend(g, 'dog', def.x + 5 + k * 3.7, 0.5, 0.66); f.run = k; const s = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 18), craftMat(SCARF[(k + this.w0) % 3])); s.scale.y = 1.2; s.position.set(0, -0.1, 0.05); f.p.head.add(s); this.pups.push(f); }
    const h = new THREE.Shape(); h.moveTo(0, -0.12); h.bezierCurveTo(-0.24, 0.06, -0.12, 0.2, 0, 0.08); h.bezierCurveTo(0.12, 0.2, 0.24, 0.06, 0, -0.12); this.hearts = new Fluff(g, bit(new THREE.ShapeGeometry(h), ['#ef5b6b', '#ff9bb0']), 16); this.got = 0;
  }
  update(dt, w) {
    const X = w.x, near = abs(X - this.mid) < 24; this.group.visible = near; if (!near) return; this.t += dt; const still = w.reduced, all = [...this.list, ...this.pups], ball = w.toy;
    // the ball: whoever is nearest goes for it
    const on = ball?.flying && !ball.at && ball.x > this.def.x - 1 && ball.x < this.def.x + PLOT + 1; if (on && !this.go && all.length) this.go = all.reduce((a, b) => (abs(b.x - ball.x) < abs(a.x - ball.x) ? b : a)); if (!on) this.go = null;
    for (const f of all) {
      const d = abs(X - f.x), by = d < 2.2 && abs(w.y - GROUND) < 3; f.near = d < 5 ? 1 : 0;
      if (d < 3.4 && !f.met) { f.met = true; f.hop(); f.speak(w); } else if (d > 9) f.met = false;
      f.stay = by && abs(w.player.vx) < 0.4 ? (f.stay || 0) + dt : 0; if (f.stay > 0.5 && !f.trick && !(f.rest > 0)) { f.trick = 1; f.rest = 2.6; f.hop(TRICK[f.kind] === 'high' ? 10 : 7.5); f.speak(w); this.hearts.puff(f.x, GROUND + 1.8, still ? 2 : 6, 0.6); this.tricks = (this.tricks || 0) + 1; } f.rest = (f.rest || 0) - dt;
      let want = null; if (this.go === f) { want = ball.x; if (abs(ball.x - f.x) < 1 && ball.y - GROUND - f.y < 2.2) { ball.t = 9; this.go = null; this.got++; f.speak(w); f.hop(7); this.hearts.puff(f.x, GROUND + 1.8, 6, 0.6); w.audio.friend(); } else if (ball.y - GROUND > 1.5 && abs(ball.x - f.x) < 2.4) f.hop(8); }
      else if (f.run != null) want = this.def.x + 2 + (sin(this.t * 0.42 + f.run * 2.1 + this.w0) * 0.5 + 0.5) * (PLOT - 4);
      f.update(dt, w, still, want);
    }
    if (this.house.flag && !still) this.house.flag.rotation.y = sin(this.t * 2.6) * 0.45;
    for (const q of this.wait) { const k = abs(X - q.x) < 3 ? 1 : 0; q.k += (k - q.k) * min(1, dt * 8); q.s.scale.setScalar(1 + q.k * 0.35); q.s.position.y = GROUND + 2.1 + q.k * 0.35 + (still ? 0 : sin(this.t * 2 + q.x) * 0.05); }
    this.hearts.update(dt);
  }
  debug() { return { type: 'Plot', x: this.def.x, world: this.def.world, here: this.list.map((f) => f.kind), spots: this.list.map((f) => f.x), wait: this.wait.map((q) => q.i), pups: this.pups.length, gold: this.gold, tricks: this.tricks || 0, got: this.got }; }
}

const HIGH = 3.5;                                                     // the middle of what hangs there: a jump, and his head is in it
export class Line {
  constructor(scene, level, def) {
    this.def = def; this.t = 0; this.list = []; this.end = def.x + def.n * PEG; this.mid = (def.x + this.end) / 2; const g = this.group = new THREE.Group(); g.name = 'line'; scene.add(g); this.say = null;
    const wood = craftMat('#b98a55', 'balsa'), rope = craftMat('#fff3dc'), cross = (x) => { const a = craftBox(0.22, 5.4, 0.22, wood), b = craftBox(1.3, 0.18, 0.18, wood); a.position.set(x, GROUND + 2.7, -1.1); b.position.set(x, GROUND + 5.1, -1.1); g.add(a, b); };
    for (let k = 0; k <= def.n; k += 6) cross(min(def.x + k * PEG, this.end) - PEG * 0.1); cross(this.end);
    const r = craftBox(def.n * PEG + 0.4, 0.06, 0.06, rope); r.position.set(this.mid, GROUND + 5.05, -1); g.add(r);
    this.peg(null); this.fill(); getTexture('costumes').then((t) => { this.img = t?.image; for (const q of this.list) this.paint(q); });
  }
  fill() { const own = save.dress(); while (this.list.length - 1 < min(own.length, this.def.n - 1)) this.peg(own[this.list.length - 1]); this.had = own.length; }
  peg(name) {
    const x = this.def.x + (this.list.length + 0.5) * PEG, o = new THREE.Group(); o.position.set(x, GROUND + 5.05, -0.95); this.group.add(o); const c = document.createElement('canvas'); c.width = c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, toneMapped: false })); m.position.y = HIGH - 5.05; m.userData.noShadow = true; o.add(m);
    for (const s of name ? [-0.45, 0.45] : [0]) { const q = craftBox(0.1, 0.34, 0.1, craftMat('#ef6b57')); q.position.set(s, 0, 0.05); o.add(q); const l = craftBox(0.035, 0.95, 0.03, craftMat('#fff3dc')); l.position.set(s, -0.5, 0); o.add(l); }
    const q = { name, x, o, c, t, a: 0, v: 0, off: 0 }; this.list.push(q); this.paint(q);
  }
  paint(q) {
    const g = q.c.getContext('2d'); g.clearRect(0, 0, 192, 192);
    if (q.name) { if (!this.img) return; costume(g, this.img, q.name, 192); } else { g.strokeStyle = '#2a2018'; g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[22, '#2a2018'], [12, '#ffd64a']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(96, 44, 17, PI, PI * 2.3); g.lineTo(96, 84); g.lineTo(26, 132); g.lineTo(166, 132); g.lineTo(96, 84); g.stroke(); } }
    q.t.needsUpdate = true;
  }
  update(dt, w) {
    const near = w.x > this.def.x - 24 && w.x < this.end + 24; this.group.visible = near; if (!near) return; this.t += dt; if (save.dress().length !== this.had) this.fill();
    for (const q of this.list) {
      q.off -= dt; for (const p of them(w)) {
        if (q.off > 0 || p.grounded || abs(p.x - q.x) > 0.95 || p.y + 1.75 < GROUND + HIGH - 0.75 || p.y > GROUND + HIGH + 0.6) continue; q.off = 1.1; q.v += (p.vx >= 0 ? 1 : -1) * 5; const kid = p.kid, k = kid?.isAde || p === w.other ? 1 : 0; if (!kid?.wear || (kid.wear.name || null) === q.name) continue;
        kid.wear.put(q.name); save.wear(k, q.name); w.audio._blip(q.name ? 660 : 440, 0.16, 'triangle', 0.13, 1.2); w.magic?.burst(p.x, p.y + 1.2, 14, 0.6); this.tried = (this.tried || 0) + 1;
        if (q.name) { const o = bubble(costumeName(q.name)); this.group.add(o); this.say?.o.removeFromParent(); this.say = { o, p, t: 0 }; }
      }
      q.v += (-q.a * 46 - q.v * 2.6) * min(dt, 0.03); q.a += q.v * min(dt, 0.03); q.o.rotation.z = q.a * 0.3 + (w.reduced ? 0 : sin(this.t * 1.3 + q.x) * 0.025);
    }
    if (this.say) { const s = this.say; s.t += dt; s.o.visible = s.t < 2.2; s.o.position.set(s.p.x, s.p.y + 2.2, 0.8); if (s.t > 2.2) { s.o.removeFromParent(); this.say = null; } }
  }
  debug() { return { type: 'Line', x: this.def.x, n: this.def.n, pegs: this.list.map((q) => [q.name, +q.x.toFixed(2)]), tried: this.tried || 0 }; }
}
export const HOMES = { Plot, Line };
