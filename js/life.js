// EERI: THE SMALL ANIMALS. Nobody asks anything of them and they ask nothing of him: a
// sparrow pecks behind the path and goes up when he comes, a mouse runs, a snail pulls its
// head in, a butterfly minds its own business. They are what makes a flat bit of a level
// somewhere (owner, 2026-12-27: calm stretches should have something in them), and they
// stand BEHIND the lane, are no bigger than his boots, and never touch it.
//
// Cut from the painted sheets (art PR #39) by art-src/tools/build-folk2.py.
import * as THREE from 'three';
import { cutMat } from './craft.js?v=115';

export const BOX = { ball: [1106, 532, 162, 158], beeA: [321, 319, 188, 202], beeB: [1504, 319, 188, 173], bumble: [1154, 8, 234, 255], cloud: [1700, 319, 240, 172], clover: [665, 8, 223, 271], creepA: [1746, 709, 215, 105], creepB: [1551, 709, 187, 116], dove: [1276, 532, 182, 151], dragonA: [517, 319, 204, 195], dragonB: [1203, 709, 208, 127], fishA: [1636, 532, 194, 147], fishB: [625, 709, 190, 141], flower: [417, 709, 200, 142], flutterA: [8, 319, 155, 205], flutterB: [8, 532, 102, 169], frog: [729, 532, 161, 163], frogA: [1267, 319, 229, 174], hedgehog: [524, 532, 197, 164], kite: [201, 8, 185, 299], ladyA: [118, 532, 191, 169], ladyB: [1466, 532, 162, 149], lily: [222, 860, 223, 37], magpie: [8, 709, 213, 143], magpieA: [1720, 8, 210, 219], martin: [896, 8, 250, 265], mouse: [921, 319, 156, 193], mouseA: [317, 532, 199, 166], puff: [8, 8, 185, 303], rain: [394, 8, 263, 292], rainbow: [1396, 8, 316, 238], reed: [171, 319, 142, 205], shell: [1419, 709, 124, 123], snail: [229, 709, 180, 143], sparrow: [1028, 709, 167, 131], sparrowA: [1085, 319, 174, 192], swallow: [823, 709, 197, 132], swallowA: [729, 319, 184, 193], swallowB: [898, 532, 200, 158], tadpole: [8, 860, 206, 76] };
export const SHEET = [2048, 1024];
const { sin, cos, PI, min, max, abs, sign } = Math, Z = -0.95;

// [how it lives, how wide in tiles, its pictures: at rest, then what it does]
const KIND = {
  sparrow: ['bird', 0.86, 'sparrow', 'sparrowA'], swallow: ['bird', 0.95, 'swallow', 'swallowA', 'swallowB'], magpie: ['bird', 1.12, 'magpie', 'magpieA'], dove: ['hopper', 0.95, 'dove'],
  hedgehog: ['curler', 0.8, 'hedgehog', 'ball'], snail: ['curler', 0.72, 'snail', 'shell'], mouse: ['runner', 0.6, 'mouse', 'mouseA'], creep: ['crawler', 0.85, 'creepA', 'creepB'],
  flutter: ['flier', 0.52, 'flutterA', 'flutterB', 7], bee: ['flier', 0.58, 'beeA', 'beeB', 17], lady: ['flier', 0.5, 'ladyA', 'ladyA', 1], dragon: ['flier', 0.85, 'dragonA', 'dragonB', 19],
};
// who lives where. No hedgehog in the forest and no frog by the pipes: there they are somebody (js/folk.js)
const HOME = {
  groundworks: ['sparrow', 'flutter', 'mouse', 'dove', 'bee', 'snail'],
  pipeworks: ['dragon', 'snail', 'dove', 'flutter', 'dragon', 'mouse'],
  farm: ['swallow', 'flutter', 'hedgehog', 'bee', 'mouse', 'dove', 'lady', 'creep'],
  grove: ['magpie', 'flutter', 'creep', 'lady', 'snail', 'bee', 'sparrow'],
  nightshift: ['mouse', 'hedgehog', 'snail'],
  yard: ['sparrow', 'dove', 'lady', 'mouse'],
};
const NEED = { bird: 0, flier: 0.8, curler: 1.4, runner: 2.4, hopper: 1.6, crawler: 1.2 }, SEEN = 24;          // how much ground each of them wants

export class Life {
  constructor(scene, reduced = false) { this.g = new THREE.Group(); this.g.name = 'life'; scene.add(this.g); this.all = []; this.reduced = reduced; this.geo = {}; }

  quad(name, k) {
    return this.geo[name] ??= (() => {
      const [x, y, a, b] = BOX[name], g = new THREE.PlaneGeometry(a * k, b * k).translate(0, b * k / 2, 0), u = g.attributes.uv;
      for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * a) / SHEET[0], 1 - (y + (1 - u.getY(i)) * b) / SHEET[1]);
      return g;
    })();
  }

  /** `busy`: what stands somewhere already, [{ x, r }]. Everybody keeps out of its way. */
  setLevel(world, n, level, busy) {
    this.g.clear(); this.all = [];
    const names = HOME[world] || HOME.groundworks, rnd = (k) => { const s = sin((k + 1) * 71.3 + n * 37.7 + world.length * 9.1) * 43758.5; return s - Math.floor(s); };
    const night = world === 'nightshift'; this.mat ??= {}; const mat = this.mat[night] ??= cutMat('life', night ? { color: '#aeb8dc' } : {});
    const top = this.top = (x) => level.groundTop(x, 8), free = (x, y) => abs(top(x) - y) < 0.36 && !level.solidCell?.(Math.floor(x), Math.floor(y + 0.4)) && !busy.some((b) => abs(b.x - x) < (b.hard ? b.r : max(0.9, b.r - 2.6)));
    for (let x = 11 + rnd(0) * 4, i = 0; x < level.w - 6; i++) {
      const name = names[i % names.length], [how, wide, rest, act, other] = KIND[name], y = top(x); let a = x, b = x;
      if (y > 1 && free(x, y)) { while (x - a < 4 && free(a - 0.4, top(a))) a -= 0.4; while (b - x < 4 && free(b + 0.4, top(b))) b += 0.4; }
      if (!(y > 1) || !free(x, y) || b - a < NEED[how]) { x += 0.9; i--; continue; }
      const k = wide / BOX[rest][2], one = new THREE.Group(), pics = [rest, act, typeof other === 'string' ? other : null].filter(Boolean).map((p) => { const m = new THREE.Mesh(this.quad(p, k), mat); m.userData.noShadow = true; one.add(m); return m; });
      one.position.set(x, y, Z - rnd(i + 90) * 0.2); this.g.add(one);
      this.all.push({ name, how, one, pics, x, y, a: min(x, a + 0.3), b: max(x, b - 0.3), home: x, top: y, t: rnd(i + 7) * 9, face: rnd(i + 3) > 0.5 ? 1 : -1, beat: typeof other === 'number' ? other : 9, up: 0, busy: 0, vx: 0, vy: 0 });
      x += 7 + rnd(i + 20) * 6;
    }
  }

  update(dt, p, camX) {
    const still = this.reduced;
    for (const o of this.all) {
      const seen = abs(o.x - camX) < SEEN; o.one.visible = seen && !o.gone;
      if (!seen && !o.up && !o.gone) continue;
      o.t += dt; const dx = p.x - o.x, near = abs(dx) < 2.4 && abs(p.y - o.top) < 3, away = -sign(dx) || 1; let pic = 0, lift = 0, tilt = 0, squash = 1;
      if (o.how === 'bird') {
        if (o.gone) { if (abs(camX - o.home) > SEEN) { o.gone = false; o.up = 0; o.x = o.home; o.y = o.top; } else continue; }
        if (!o.up && near) { o.up = 1; o.face = away; o.vx = away * 2.6; o.vy = 2.2; }
        if (o.up) {
          o.vy += dt * 3; o.vx += o.face * dt * 2; o.x += o.vx * dt; o.y += o.vy * dt; const f = sin(o.t * 26);
          if (o.pics.length > 2) pic = f > 0 ? 1 : 2; else { pic = 1; squash = 0.78 + f * 0.24; } tilt = 0.25 * o.face; if (o.y > o.top + 11) o.gone = true;
        } else { const c = o.t % 3.4; tilt = !still && c < 0.7 ? -abs(sin(c / 0.35 * PI)) * 0.5 * o.face : 0; if (c > 3.3 && !still) { o.t += 0.1; o.face *= -1; } }
      } else if (o.how === 'flier') {
        const T = o.t * (still ? 0.15 : 1), wide = min(1.6, (o.b - o.a) / 2), mid = (o.a + o.b) / 2; o.busy += ((near ? 1 : 0) - o.busy) * min(1, dt * 3);
        const nx = mid + sin(T * 0.7) * wide, was = o.x; o.x = nx; o.y = o.top + 1.1 + sin(T * 1.9) * 0.35 + sin(T * 0.43) * 0.3 + o.busy * 1.1; if (abs(nx - was) > dt * 0.25) o.face = sign(nx - was);
        pic = !still && sin(o.t * o.beat * 2) > 0 ? 1 : 0; tilt = cos(T * 1.9) * 0.16 * o.face; if (o.name === 'lady') lift = sin(o.t * 21) * 0.02;
      } else {
        const speed = o.how === 'runner' ? (near || o.busy > 0 ? 4.4 : 0) : o.how === 'hopper' ? (near || o.busy > 0 ? 1.7 : 0) : o.how === 'curler' && near ? 0 : o.name === 'snail' ? 0.12 : 0.3;
        if (near && !o.busy && (o.how === 'runner' || o.how === 'hopper')) { o.busy = 0.9; o.face = away; if ((o.face > 0 ? o.b - o.x : o.x - o.a) < 0.8) o.face *= -1; }
        o.busy = max(0, o.busy - dt); const go = still ? 0 : speed; o.x += o.face * go * dt;
        if (go) o.y = o.top = this.top(o.x);
        if (o.x > o.b) { o.x = o.b; o.face = -1; } if (o.x < o.a) { o.x = o.a; o.face = 1; }
        if (o.how === 'curler') { pic = near ? 1 : 0; if (o.name === 'hedgehog' && !near) lift = abs(sin(o.t * 7)) * 0.03; if (near && !still) tilt = sin(o.t * 24) * 0.05; }
        else if (o.how === 'runner') { pic = go ? 1 : 0; lift = go ? abs(sin(o.t * 22)) * 0.07 : 0; if (!go) squash = 1 + sin(o.t * 5) * 0.02; }
        else if (o.how === 'crawler') pic = sin(o.t * 4) > 0 && !still ? 1 : 0;
        else { lift = go ? abs(sin(o.t * 9)) * 0.22 : 0; const c = o.t % 2.6; if (!go && !still && c < 0.5) tilt = -abs(sin(c / 0.25 * PI)) * 0.35 * o.face; }
      }
      o.pics.forEach((m, k) => { m.visible = k === pic; }); o.one.position.x = o.x; o.one.position.y = o.y + lift; o.one.rotation.z = tilt; o.one.scale.set(o.face, squash, 1);
    }
  }

  debug() { return this.all.map((o) => ({ name: o.name, x: +o.x.toFixed(2), y: +o.y.toFixed(2), a: +o.a.toFixed(1), b: +o.b.toFixed(1), top: o.top, up: !!o.up, gone: !!o.gone })); }
}
