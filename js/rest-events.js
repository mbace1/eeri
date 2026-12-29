// EERI: the calm stretch, as it looks. The data is js/rest-parts.js.
// Flowers that open as he passes, each with a note of its own, so that a run through
// them is a tune; butterflies that go up and settle further on; and somebody at home.
import { written } from './back.js?v=116';
import * as THREE from 'three';
import { mix, PAL } from './palette.js?v=116';
import { craftMat, craftBox } from './craft.js?v=116';
import { piece } from './farm-cast.js?v=116';
import { Person, isFamily } from './family.js?v=116';
import { rise } from './land-parts.js?v=116';
import { GROUND } from './parts.js?v=116';
import { t as tr } from './lang.js?v=116';

const M = (c, k = 'felt', o) => craftMat(c, k, o);
const petals = (r, n, deep = 0.55) => {
  const s = new THREE.Shape(), at = (k, q) => [Math.cos(k / n * Math.PI * 2) * q, Math.sin(k / n * Math.PI * 2) * q];
  s.moveTo(...at(0, r * deep)); for (let k = 0; k < n; k++) s.bezierCurveTo(...at(k + 0.12, r * 1.25), ...at(k + 0.88, r * 1.25), ...at(k + 1, r * deep));
  return new THREE.ShapeGeometry(s, 8);
};
// each world's flowers: [petals, how many, the ones on top, the middle, how tall, how wide]
const FLOWERS = {
  groundworks: [['#ff6b4a', 6, '#ffa27a', '#ffd23c', 0.75, 0.42], ['#ffd23c', 8, '#fff0a0', '#e0762e', 0.95, 0.4], ['#fff6e4', 9, '#ffffff', '#ffc22e', 0.6, 0.36]],
  pipeworks: [['#ff8fb8', 8, '#ffd0e2', '#ffd23c', 0.6, 0.46], ['#7ee0e8', 5, '#d8fbff', '#ffb03c', 0.9, 0.38], ['#ffffff', 7, '#ffe1ee', '#ffc22e', 0.7, 0.4]],
  grove: [['#ff9a3c', 6, '#ffd08a', '#8a4a2a', 0.8, 0.42], ['#7a8cff', 5, '#c3ccff', '#ffe27a', 0.95, 0.36], ['#fff6e4', 6, '#ffe9c0', '#ff8a5a', 0.6, 0.4]],
  nightshift: [['#6fd8ff', 6, '#d6f6ff', '#fff3b0', 0.8, 0.42], ['#b58cff', 5, '#e6d6ff', '#fff3b0', 0.95, 0.4], ['#ffe27a', 8, '#fff6cf', '#ff9a4a', 0.65, 0.36]],
  farm: [['#e8432f', 5, '#ff8a6a', '#33231c', 0.75, 0.42], ['#ffc61e', 12, '#ffe27a', '#7a4320', 1.35, 0.5], ['#5a8cff', 9, '#b8ccff', '#ffd23c', 0.6, 0.36]],
  yard: [['#ffd23c', 8, '#fff0a0', '#e0762e', 0.7, 0.4], ['#ff8a4a', 6, '#ffc49a', '#ffd23c', 0.85, 0.4], ['#ffffff', 9, '#ffffff', '#ffc22e', 0.6, 0.36]],
};
const TUNE = [523, 587, 659, 784, 880, 1047, 880, 784, 659, 587];
const CAST = {
  mole: [1.75, 0], paint: [1.7, 0], mixer: [2, 0], frog: [1.4, 0], crab: [1.45, 0], drip: [1.55, 0], owl: [1.85, 0], beaver: [2, 0], hedgehog: [1.4, 0], moth: [1.8, 0.9], bat: [1.6, 1], forklift: [2.05, 0],
  grandma: [2.75, 0], grandpa: [2.8, 0], farmgirl: [2.15, 0],
};
const HOME = { family: ['grandpa', 'farmgirl'], field: ['grandma', 'farmgirl'] };

let bubbles = {};
export function bubble(word) {                                                  // a word on a card. He can almost read
  if (!bubbles[word]) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 176; const g = c.getContext('2d');
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#2b2622'; g.lineWidth = 9; g.beginPath(); g.roundRect(10, 10, 300, 122, 40); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(132, 130); g.lineTo(150, 168); g.lineTo(178, 130); g.fill(); g.beginPath(); g.moveTo(132, 131); g.lineTo(150, 166); g.lineTo(178, 131); g.stroke();
    g.fillStyle = '#2b2622'; g.font = '900 84px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 160, 74, 270);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; bubbles[word] = written(t);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.935).translate(0, 0.46, 0), new THREE.MeshBasicMaterial({ map: bubbles[word], transparent: true, depthWrite: false }));
  m.renderOrder = 4; m.userData.noShadow = true; m.visible = false; return m;
}

export class Rest {
  constructor(scene, level, def) {
    this.def = def; this.t = 0; this.met = 0; this.opened = 0; const night = level.world === 'nightshift', g = this.group = new THREE.Group(); g.name = 'rest'; scene.add(g);
    this.floor = (x) => GROUND + def.hills.reduce((y, h) => (x >= h[0][0] && x <= h[h.length - 1][0] ? rise(h, x) : y), 0);
    const kinds = (FLOWERS[level.world] || FLOWERS.groundworks).map(([a, n, b, c, h, r]) => {
      const lit = (q) => (night ? new THREE.MeshLambertMaterial({ color: q, emissive: q, emissiveIntensity: 0.55 }) : M(q));
      return { h, r, a: [petals(r, n), lit(a)], shade: M(mix(a, PAL.INK, 0.35)), b: [petals(r * 0.6, n), lit(b)], c: [new THREE.CircleGeometry(r * 0.26, 18), lit(c)] };
    });
    const green = M(night ? '#2f6a62' : '#3f8a3c'), leaf = petals(0.2, 2, 0.05), bud = new THREE.SphereGeometry(0.13, 10, 8);
    this.flowers = [];
    for (let x = def.x0 + 1, k = 0; x < def.x1; x += 1.55 + ((k * 7) % 5) * 0.16, k++) {
      if ((def.row && x > def.row[0] && x < def.row[1]) || (x > def.at - 1.5 && x < def.at + 3.6) || Math.abs(x - def.at + 2.7) < 0.8 || Math.abs(x - (def.clear ?? -99)) < 2) continue;       // not on anybody's toes, nor on the flag, nor in front of the machine
      const q = kinds[(k * 2 + (k >> 2)) % 3], f = new THREE.Group(), back = true, head = new THREE.Group();
      const s = craftBox(0.055, q.h, 0.04, green); s.position.y = q.h / 2; f.add(s);
      for (const m of [-1, 1]) { const l = new THREE.Mesh(leaf, green); l.position.set(m * 0.13, q.h * 0.36 + m * 0.05, 0.01); l.rotation.z = m * 0.5; f.add(l); }
      const add = ([geo, m], z, turn = 0) => { const o = new THREE.Mesh(geo, m); o.position.z = z; o.rotation.z = turn; head.add(o); return o; };
      const edge = add([q.a[0], q.shade], 0.03); edge.position.set(0.02, -0.03, 0.03); add(q.a, 0.05); add(q.b, 0.08, 0.3); add(q.c, 0.11);
      head.position.y = q.h; head.rotation.x = -0.12; f.add(head); const cup = new THREE.Mesh(bud, green); cup.position.y = q.h; f.add(cup);
      f.position.set(x, this.floor(x) - 0.03, back ? -0.55 - (k % 2) * 0.2 : 0.72); g.add(f); f.traverse((o) => { if (o.isMesh) o.userData.noShadow = !back; });
      this.flowers.push({ f, head, cup, x, y: f.position.y + q.h, h: q.h, a: 0, v: 0, open: false, z: f.position.z });
    }
    // butterflies, sitting on every fourth flower until he comes
    const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(0.05, 0.34, 0.36, 0.36, 0.34, 0.12); wing.bezierCurveTo(0.32, 0, 0.16, 0, 0.12, -0.02); wing.bezierCurveTo(0.3, -0.06, 0.24, -0.28, 0.12, -0.24); wing.bezierCurveTo(0.03, -0.2, 0, -0.1, 0, 0);
    const wg = new THREE.ShapeGeometry(wing, 6), tints = (night ? ['#ffe27a', '#8fe8ff'] : ['#ff8fb8', '#ffb53c', '#7ec8ff', '#fff6e4']).map((c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, ...(night ? { emissive: c, emissiveIntensity: 0.8 } : {}) }));
    this.wings = this.flowers.filter((_, k) => k % 4 === 1).map((q, k) => {
      const b = new THREE.Group(), pair = [1, -1].map((s) => { const w = new THREE.Group(), m = new THREE.Mesh(wg, tints[k % tints.length]); m.scale.x = s; w.add(m); b.add(w); return { w, s }; }), body = craftBox(0.045, 0.34, 0.05, M('#3a2a22')); b.add(body); b.scale.setScalar(1.15);
      b.position.set(q.x, q.y + 0.16, q.z + 0.16); g.add(b); return { b, pair, on: q, t: k * 1.7, fly: -1 };
    });
    // and whoever lives here
    const names = HOME[def.who] || [def.who], n = names.length;
    this.who = names.map((name, k) => {
      const [h, up] = CAST[name], it = new THREE.Group(), one = isFamily(name) ? new Person(name, h) : null, p = one ? one.g : piece('residents', name, 0, 0.5, 1, h), x = def.at + (k - (n - 1) / 2) * 1.75, y = this.floor(x);
      it.add(p); it.position.set(x, y + up, -0.62 - (k % 2) * 0.1); g.add(it);
      const say = bubble(tr('hello')); say.position.set(x + 0.35, y + up + h + 0.12, 0.4); g.add(say);
      return { it, p, one, say, x, y: y + up, up, h, dir: -1, face: -1, hop: 9 + k * 0.18, k };
    });
  }

  update(dt, w) {
    if (w.x < this.def.x0 - 24 || w.x > this.def.x1 + 24) return;
    this.t += dt; const T = this.t, still = w.reduced, X = w.riding && w.exc ? w.exc.x : w.x;
    for (const q of this.flowers) {
      if (!q.open && Math.abs(X - q.x) < 1.1 && w.y < q.y + 2.6) { q.open = true; const n = TUNE[this.opened++ % TUNE.length]; w.audio._blip(n, 0.5, 'sine', 0.09, 1); w.audio._blip(n * 2, 0.22, 'triangle', 0.03, 1); }
      const to = q.open ? 1 : 0; if (still) q.a = to; else { q.v += ((to - q.a) * 90 - q.v * 9) * dt; q.a += q.v * dt; }
      const s = 0.2 + 0.8 * q.a; q.head.scale.set(s, s, 1); q.head.rotation.z = (1 - q.a) * -1.6; q.cup.scale.setScalar(Math.max(0.02, 1.05 - q.a)); q.f.rotation.z = still ? 0 : Math.sin(T * 1.6 + q.x) * 0.05;
    }
    for (const b of this.wings) {
      b.t += dt; const beat = b.fly >= 0 ? 17 : 2.2;
      for (const { w: g, s } of b.pair) g.rotation.y = still ? s * 0.5 : s * (0.65 + Math.sin(b.t * beat) * 0.6);
      if (b.fly < 0) { if (!still && Math.abs(X - b.b.position.x) < 1.5) { const k = this.flowers.indexOf(b.on), next = this.flowers[Math.min(this.flowers.length - 1, k + 3 + (k % 3))]; if (next !== b.on) { b.from = b.b.position.clone(); b.on = next; b.fly = 0; } } continue; }
      b.fly += dt / 2.6; const u = Math.min(1, b.fly), e = u * u * (3 - 2 * u), up = Math.sin(u * Math.PI);
      b.b.position.set(b.from.x + (b.on.x - b.from.x) * e + Math.sin(b.t * 5) * 0.35 * up, b.from.y + (b.on.y + 0.16 - b.from.y) * e + up * (2 + Math.sin(b.t * 7) * 0.25), b.from.z + (b.on.z + 0.16 - b.from.z) * e + up * 0.5); b.b.rotation.z = Math.sin(b.t * 4) * 0.4 * up;
      if (u === 1) { b.fly = -1; b.b.rotation.z = 0; }
    }
    const near = Math.abs(X - this.def.at) < 4.2 && Math.abs((w.riding && w.exc ? w.exc.y : w.y) - this.who[0].y) < 3.4;
    if (near && !this.near && T - (this.last ?? -9) > 4) { this.last = T; this.met++; for (const q of this.who) q.hop = -q.k * 0.16; w.audio.friend(); }
    this.near = near;
    for (const q of this.who) {
      q.hop += dt; const u = q.hop, on = u >= 0 && u < 1.1; q.dir = X < q.x ? -1 : 1; q.face += (q.dir - q.face) * Math.min(1, dt * 10);
      const jump = still || !on ? 0 : Math.abs(Math.sin(u / 0.55 * Math.PI)), breath = still ? 0 : Math.sin(T * 2.1 + q.k) * 0.018, squash = on && !still ? Math.cos(u / 0.55 * Math.PI * 2) * -0.07 : 0;
      if (q.one) q.one.update(dt, { hello: u >= 0 && u < 2.6, air: jump * q.one.hop, still });
      q.it.position.y = q.y + jump * 0.55 * (q.one ? q.one.hop : 1) + (q.up && !still ? Math.sin(T * 2.4) * 0.16 : 0); q.it.scale.set((1 - breath - squash) * (Math.abs(q.face) < 0.12 ? 0.12 : q.face), 1 + breath + squash, 1); q.p.rotation.z = on && !still && !q.one ? Math.sin(u * 11) * 0.09 : 0;
      const s = u < 0 || u > 2.6 ? 0 : Math.min(1, u * 6, (2.6 - u) * 6); q.say.visible = s > 0.02 && q.k === 0; q.say.scale.setScalar(Math.max(0.02, s));
    }
  }
  debug() { return { type: 'Rest', at: this.def.at, met: this.met, open: this.opened, of: this.flowers.length }; }
}
export const REST = { Rest };
