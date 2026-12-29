// EERI: what the crane truck lays, and what it is like to be on it. One kind for every level it comes
// to: a girder (js/cranetruck.js has that one), a raft, logs, piano keys, a trampoline.
// Every piece is `long` wide with the middle of its top at 0, and no thicker than a girder: it is
// carried on the truck's back. None of it can hurt him, and the ground under him is always solid.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=119';
import { Fluff, bit } from './farm-events.js?v=119';
import { BRIDGE } from './site-parts.js?v=119';
import { GROUND } from './parts.js?v=119';

const { sin, abs, max, min, floor, exp, PI } = Math, L = BRIDGE.long, them = (w) => [w.player, w.other].filter(Boolean);
const M = (c, m = 'card') => craftMat(c, m);
const block = (g, w, h, d, m, x, y, z = 0, r = 0) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); o.rotation.z = r; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const lying = (g, r, d, m, x, y, z = 0, seg = 22) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, seg), m); o.rotation.x = PI / 2; o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

/** a raft: planks on two fat striped floats */
function raft() {
  const g = new THREE.Group(), wood = M('#e0b374', 'balsa'), pale = M('#efcd96', 'balsa'), red = M('#f0603c'), white = M('#fff6e2'), rope = M('#c99a55', 'felt');
  for (let k = 0; k < 8; k++) block(g, 0.55, 0.16, 1.66, k % 2 ? wood : pale, -L / 2 + 0.38 + k * 0.606, -0.08);
  for (const z of [-0.45, 0.62]) for (let k = 0; k < 6; k++) { const o = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 6, 14), k % 2 ? white : red); o.rotation.z = PI / 2; o.position.set(-L / 2 + 0.48 + k * 0.81, -0.35, z); o.castShadow = true; g.add(o); }
  for (const x of [-L / 2 + 0.12, L / 2 - 0.12]) lying(g, 0.09, 1.74, rope, x, -0.05);
  return g;
}
/** logs in a row, end on */
const LOGS = 9;
function logs() {
  const g = new THREE.Group(), bark = M('#8a5a34', 'felt'), dark = M('#6f4526', 'felt'), end = M('#f0cf96', 'balsa'), ring = M('#b9803f', 'balsa'), moss = M('#7fae4e', 'felt'); g.userData.logs = [];
  for (let k = 0; k < LOGS; k++) {
    const o = new THREE.Group(); o.position.set(-L / 2 + (k + 0.5) * L / LOGS, -0.28, 0); g.add(o); g.userData.logs.push(o); const s = L / LOGS / 0.56 * 0.98;
    const c = new THREE.Group(); c.scale.set(s, 1, 1); o.add(c); const turn = new THREE.Group(); c.add(turn); o.userData.turn = turn;
    lying(turn, 0.28, 1.6, k % 2 ? bark : dark, 0, 0); lying(turn, 0.225, 0.05, end, 0, 0, 0.81); for (const r of [0.17, 0.09]) { const q = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 6, 22), ring); q.position.z = 0.84; turn.add(q); }
    block(turn, 0.05, 0.2, 0.03, ring, 0, 0.11, 0.835); block(turn, 0.16, 0.06, 0.9, moss, 0.05, 0.27, -0.1);
  }
  return g;
}
/** five keys of a big piano, a lamp in every one */
const KEYS = 5, LIT = ['#ff6f61', '#ffa53c', '#ffe04a', '#6fe07a', '#4fc3ff', '#a78bff'], NOTE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
function keys(n = 0) {
  const g = new THREE.Group(), body = M('#3a3568'), rim = M('#f6c445'); g.userData.keys = [];
  block(g, L - 0.06, 0.26, 1.5, body, 0, -0.42); block(g, L - 0.06, 0.1, 0.1, rim, 0, -0.33, 0.78);
  for (let k = 0; k < KEYS; k++) {
    const o = new THREE.Group(); o.position.x = -L / 2 + (k + 0.5) * L / KEYS; g.add(o); const c = LIT[(n * KEYS + k) % LIT.length], m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, emissive: c, emissiveIntensity: 0.1 });
    const q = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.3, 1.62), m); q.position.y = -0.15; q.castShadow = q.receiveShadow = true; o.add(q);
    block(o, 0.62, 0.05, 1.2, M('#fff6e2'), 0, 0.005, 0.12); g.userData.keys.push({ o, m, k: 0 });
  }
  return g;
}
/** a frame with a net in it */
function net() {
  const g = new THREE.Group(), blue = M('#3f82b8'), gold = M('#ffd23c'), red = M('#e8553f', 'felt'), white = M('#fff6e2', 'felt'), steel = M('#c9d2da');
  for (const z of [-0.72, 0.72]) block(g, L - 0.06, 0.3, 0.16, blue, 0, -0.2, z); for (const x of [-L / 2 + 0.16, L / 2 - 0.16]) block(g, 0.26, 0.56, 1.6, gold, x, -0.28);
  const bed = g.userData.bed = new THREE.Group(); g.add(bed); g.userData.cards = Array.from({ length: 9 }, (_, k) => { const x = -2 + k * 0.5, o = block(bed, 0.51, 0.08, 1.24, k % 2 ? white : red, x, -0.05); o.userData.x = x; return o; });
  for (let k = 0; k < 10; k++) for (const z of [0.82]) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 6, 14), steel); o.position.set(-2.1 + k * 0.467, -0.1, z); g.add(o); }
  return g;
}
export const PIECE = { float: raft, logs, keys, spring: net };

const SEA = [['#eafaff', -0.36, -1.02], ['#58c4ea', -0.44, -0.92], ['#8fdcf2', -0.52, 0.86], ['#46b3d8', -0.66, 0.92], ['#2f97c4', -1.35, 0.98], ['#1f7cab', -2.1, 1.04], ['#18628c', -2.9, 1.1]];
/** what is under it all, before there is anything to walk on: water for the rafts, and nothing to stand them on */
export function under(g, def) {
  if (def.how !== 'float') return null;
  const w = def.c1 - def.c0 + 1, s = new THREE.Shape(), n = w * 2; s.moveTo(0, 0); for (let k = 0; k < n; k++) s.quadraticCurveTo((k + 0.5) * w / n, k % 2 ? -0.13 : 0.13, (k + 1) * w / n, 0); s.lineTo(w, -3.3); s.lineTo(0, -3.3); s.closePath();
  // sheets of card, one before the other, the light ones on top
  return SEA.map(([c, y, z]) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), M(c)); o.position.set(def.c0, GROUND + y, z); o.receiveShadow = true; o.userData.noShadow = true; g.add(o); return o; });
}

/** somebody on it. `B` is the bridge, `B.laid` the pieces that lie there */
export class Feel {
  constructor(scene, B) {
    this.B = B; this.t = 0; this.rung = 0; this.hops = 0; this.last = new Map(); this.dip = []; this.how = B.def.how;
    this.wet = new Fluff(scene, bit(new THREE.CircleGeometry(0.12, 10), ['#eafaff', '#8fd8f0', '#46b3d8']), 60);
  }
  update(dt, w) {
    const { B, how } = this, d = B.def; if (!how || how === 'flat' || how === 'crooked') return; this.t += dt; this.wet.update(dt); const h = min(dt, 0.03), still = w.reduced;
    (B.sea || []).forEach((o, k) => { o.position.x = d.c0; o.position.y = GROUND + SEA[k][1] + (still ? 0 : sin(this.t * 1.6 + k * 1.9) * 0.05); });
    if (w.mode === 'foot') for (const p of them(w)) {
      const was = this.last.get(p) || { air: true, key: -1, vy: 0 }, x = p.x - d.c0, k = floor(x / L), on = p.grounded && abs(p.y - GROUND) < 0.12 && !!B.laid[k] && x >= 0, now = { air: !p.grounded, vy: p.vy, key: -1 };
      if (on) {
        const D = this.dip[k] ??= { y: 0, v: 0 }, came = was.air && was.vy < -3;
        if (how === 'float') { if (came) { D.v -= 4.5; w.audio.splat(); for (const s of [-1, 1]) this.wet.puff(d.c0 + (k + 0.5) * L + s * L / 2, GROUND, still ? 3 : 9, 1.5); this.hops++; } else D.v -= abs(p.vx) * dt * 1.6; if (p.kid?.group) p.kid.group.position.y = p.y + D.y; }
        else if (how === 'logs') { const i = floor((x - k * L) / L * LOGS), o = B.laid[k].userData.logs[i]; if (abs(p.vx) > 1) { const s = Math.sign(p.vx), nx = p.x + s * dt * 3.4; if (!B.level.solidCell(floor(nx + s * 0.4), GROUND)) { p.x = nx; if (p.kid?.group) p.kid.group.position.x = p.x; } if (o) o.userData.v = -s * 16; } now.key = k * LOGS + i; if (now.key !== was.key) { this.rung++; w.audio._blip(150 + (now.key % 9) * 14, 0.07, 'triangle', 0.12, 0.8); } }
        else if (how === 'keys') { now.key = k * KEYS + min(KEYS - 1, floor((x - k * L) / L * KEYS)); if (now.key !== was.key || came) { this.rung++; const q = B.laid[k].userData.keys[now.key % KEYS]; q.k = 1; w.audio._blip(NOTE[now.key % NOTE.length], 0.5, 'triangle', 0.2, 1); w.audio._blip(NOTE[now.key % NOTE.length] * 2, 0.25, 'sine', 0.06, 1); } }
        else if (how === 'spring' && came) { p.vy = 21; p.grounded = false; p.cutJump = false; p.justBounced = true; p.falls = 0; p.kid?.actor?.flung?.(); D.v = -9; this.hops++; w.audio.boing(); now.air = true; now.vy = 21; }
      }
      this.last.set(p, now);
    }
    B.laid.forEach((g, k) => {
      const D = this.dip[k] ??= { y: 0, v: 0 }, u = g.userData; D.v += (-D.y * (how === 'spring' ? 240 : 70) - D.v * (how === 'spring' ? 7 : 3.2)) * h; D.y = max(-0.42, min(0.2, D.y + D.v * h));
      if (how === 'float') { g.position.y = GROUND + D.y + (still ? 0 : sin(this.t * 1.7 + k * 1.3) * 0.03); g.rotation.z = still ? 0 : sin(this.t * 1.3 + k * 2) * 0.012 + D.v * 0.006; }
      if (how === 'spring') for (const o of u.cards) o.position.y = -0.05 + D.y * (1 - (o.userData.x / 2.3) ** 2);
      if (how === 'logs') for (const o of u.logs) { o.userData.v = (o.userData.v || 0) * exp(-dt * 2.4); o.userData.turn.rotation.z += o.userData.v * dt; }
      if (how === 'keys') for (const q of u.keys) { q.k = max(0, q.k - dt * 1.1); q.m.emissiveIntensity = 0.1 + q.k * 0.9; q.o.position.y = -0.09 * min(1, q.k * 2); }
    });
  }
}
