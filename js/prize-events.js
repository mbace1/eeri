// EERI: THE PRIZE MACHINE. Bolts are money here. He jumps on the big button, fifty of them go in, it
// rattles, and a capsule comes out with something to wear in it (js/costumes.js). The data and the
// price are js/costume-parts.js; what he has is kept in js/save.js.
import { written } from './back.js?v=114';
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=114';
import { arrowCard } from './gizmos.js?v=114';
import { GROUND } from './parts.js?v=114';
import { PAL } from './palette.js?v=114';
import { Fluff, bit } from './farm-events.js?v=114';
import { bubble } from './rest-events.js?v=114';
import { costumeName } from './lang.js?v=114';
import { save } from './save.js?v=114';
import { getTexture } from './assets.js?v=114';
import { PRICE, COSTUMES, BUTTON, next } from './costume-parts.js?v=114';

const { sin, cos, PI, max, min, abs, floor } = Math, clamp = (v, a, b) => max(a, min(b, v)), them = (w) => [w.player, w.other].filter(Boolean);
const quiet = (o) => { o.userData.noShadow = true; return o; };
const TINT = ['#ef6b57', '#f6c445', '#58b7a8', '#7a9fd6', '#f29ac0', '#9ac75c'], Z = -1.3, BOX = { w: 1.7, h: 1.3, d: 1 }, BALL = 0.86;

/** a capsule: a coloured half and a white one */
const half = new THREE.SphereGeometry(1, 18, 9, 0, PI * 2, 0, PI / 2);
const capsule = (r, c, d = '#fff8ea') => { const g = new THREE.Group(), a = quiet(new THREE.Mesh(half, craftMat(c))), b = quiet(new THREE.Mesh(half, craftMat(d))); b.rotation.x = PI; g.add(a, b); g.scale.setScalar(r); return { g, a, b }; };

export class Prize {
  constructor(scene, level, def) {
    Object.assign(this, { def, x: def.x, bx: def.x + BUTTON.dx, y: GROUND + def.up, t: 0, down: 0, busy: null, no: 0, given: 0, shown: null }); const g = this.group = new THREE.Group(); g.name = 'prize'; g.position.set(def.x, this.y, 0); scene.add(g);
    const night = level.world === 'nightshift', red = craftMat(PAL.HAZARD), cream = craftMat('#fff3dc'), gold = craftMat('#f6c445'), dark = craftMat('#4a3a34'), it = this.it = new THREE.Group(); it.position.z = Z; g.add(it);
    const box = (w, h, d, x, y, z, m) => { const o = craftBox(w, h, d, m); o.position.set(x, y, z); it.add(o); return o; }, tube = (a, b, h, x, y, z, m, n = 28) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m); o.position.set(x, y, z); it.add(o); return o; };
    box(BOX.w + 0.24, 0.24, BOX.d + 0.2, 0, 0.02, 0, gold); box(BOX.w, BOX.h, BOX.d, 0, 0.12 + BOX.h / 2, 0, red); const F = BOX.d / 2;
    // its front: a window with how many he has, the hole they come out of, and a handle
    box(1.42, 0.5, 0.06, 0, 1.08, F, cream); box(0.66, 0.56, 0.08, -0.36, 0.48, F, cream); box(0.5, 0.42, 0.1, -0.36, 0.46, F, dark); this.flap = box(0.5, 0.2, 0.04, -0.36, 0.58, F + 0.07, gold);
    const knob = this.knob = new THREE.Group(); knob.position.set(0.42, 0.5, F + 0.06); it.add(knob); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 26), gold); disc.rotation.x = PI / 2; knob.add(disc); const bar = craftBox(0.46, 0.13, 0.1, cream); bar.position.z = 0.08; knob.add(bar);
    // the glass, with everything he could get in it
    tube(0.8, 0.86, 0.14, 0, 0.12 + BOX.h + 0.06, 0, gold); const cy = this.cy = 0.12 + BOX.h + 0.1 + BALL * 0.9, glass = quiet(new THREE.Mesh(new THREE.SphereGeometry(BALL, 30, 20), new THREE.MeshLambertMaterial({ color: '#e6f7ff', transparent: true, opacity: 0.24, depthWrite: false }))); glass.position.y = cy; glass.renderOrder = 3; it.add(glass);
    const back = quiet(new THREE.Mesh(new THREE.SphereGeometry(BALL * 0.985, 30, 20), new THREE.MeshLambertMaterial({ color: '#bfe3ee', side: THREE.BackSide }))); back.position.y = cy; it.add(back);
    const shine = quiet(new THREE.Mesh(new THREE.TorusGeometry(BALL * 0.74, 0.045, 8, 20, 0.9), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false }))); shine.position.set(0, cy, BALL * 0.62); shine.rotation.z = 2.05; shine.renderOrder = 4; it.add(shine);
    this.balls = []; const R = 0.21; for (let k = 0; k < 19; k++) { const row = k < 7 ? 0 : k < 14 ? 1 : 2, n = [7, 7, 5][row], q = k - [0, 7, 14][row], r = [0.4, 0.55, 0.42][row], a = q / n * PI * 2 + row * 0.45, c = capsule(R, TINT[(k * 5 + row) % 6], TINT[(k * 5 + row) % 6]); c.g.position.set(cos(a) * r, cy - 0.52 + row * 0.27 + (q % 2) * 0.03, sin(a) * r); c.g.rotation.set(k * 1.3, k * 2.1, k); it.add(c.g); this.balls.push({ o: c.g, x: c.g.position.x, y: c.g.position.y, k }); }
    tube(0.34, 0.6, 0.26, 0, cy + BALL * 0.93, 0, red); tube(0.13, 0.13, 0.16, 0, cy + BALL * 0.93 + 0.2, 0, gold);
    // little lights round the collar
    this.bulbs = Array.from({ length: 7 }, (_, k) => { const m = new THREE.MeshLambertMaterial({ color: '#ffe9a8', emissive: '#ffcf5a', emissiveIntensity: 0.2 }), o = quiet(new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), m)); const a = (k / 6 - 0.5) * 2.4; o.position.set(sin(a) * 0.86, 0.12 + BOX.h + 0.07, cos(a) * 0.86); it.add(o); return m; });
    if (night) { red.emissive = new THREE.Color(PAL.HAZARD); red.emissiveIntensity = 0.12; }
    // the button: on the ground, right on his way, and it asks to be jumped on
    const b = new THREE.Group(); b.position.set(BUTTON.dx, 0, -0.72); g.add(b); const ring = new THREE.Mesh(new THREE.CylinderGeometry(BUTTON.r + 0.16, BUTTON.r + 0.2, 0.16, 30), cream); ring.position.y = 0.05; b.add(ring); this.cap = new THREE.Group(); b.add(this.cap);
    this.capM = craftMat(PAL.HAZARD); const top = new THREE.Mesh(new THREE.SphereGeometry(BUTTON.r, 28, 10, 0, PI * 2, 0, PI / 2), this.capM); top.scale.y = 0.34; const side = new THREE.Mesh(new THREE.CylinderGeometry(BUTTON.r, BUTTON.r, 0.24, 28), this.capM); side.position.y = -0.11; this.cap.add(top, side);
    const cable = craftMat('#6b5a50'); for (const [w, h, x, y, z] of [[0.09, 0.09, 0.9, 0.05, -0.5]]) { const o = craftBox(w, h, 0.9, cable); o.position.set(x + 0.3, y, z); o.rotation.y = 0.7; g.add(o); }
    this.arrow = arrowCard(0.9, '#ffffff', PAL.HAZARD); this.arrow.rotation.z = PI; this.arrow.position.set(BUTTON.dx, 1.7, 0.1); g.add(this.arrow);
    this.face(); getTexture('costumes');                                               // …so that it is there when the capsule opens
     this.scene = scene; this.confetti = new Fluff(scene, bit(new THREE.PlaneGeometry(0.2, 0.14), TINT), 34);
  }

  // ---- the window: a bolt, how many, and a bar that fills up to the price
  face() {
    const c = document.createElement('canvas'); c.width = 352; c.height = 120; this.ctx = c.getContext('2d'); this.tex = written(new THREE.CanvasTexture(c)); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const m = quiet(new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.45), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true }))); m.position.set(0, 1.08, BOX.d / 2 + 0.045); this.it.add(m); this.panel = m; this.write();
  }
  write() {
    const n = save.purse(), all = !next(save.dress()), key = all ? 'all' : `${n}`; if (key === this.shown) return; this.shown = key; const g = this.ctx, ok = all || n >= PRICE, k = min(1, n / PRICE); g.clearRect(0, 0, 352, 120);
    g.fillStyle = '#f0a81c'; g.strokeStyle = '#7a4a10'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(62 + cos(i * PI / 3) * 36, 44 + sin(i * PI / 3) * 36); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7a4a10'; g.beginPath(); g.arc(62, 44, 14, 0, 7); g.fill();
    g.fillStyle = ok ? '#2f8a35' : '#2b2622'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 78px system-ui, sans-serif'; if (all) { g.fillText('★ ★', 220, 48); } else g.fillText(`${n}`, 220, 48);
    g.fillStyle = '#e2d3b4'; g.beginPath(); g.roundRect(18, 92, 316, 20, 10); g.fill(); if (all || k > 0) { g.fillStyle = ok ? '#58b84a' : '#f0a81c'; g.beginPath(); g.roundRect(18, 92, max(20, 316 * (all ? 1 : k)), 20, 10); g.fill(); } this.tex.needsUpdate = true; this.capM.color.set(ok ? PAL.HAZARD : '#b8a98f'); this.ready = ok;
  }

  press(p, w) {
    this.down = 1; if (this.busy) return; const own = save.dress(), n = next(own); w.audio.thunk?.();
    if (n && !save.spend(PRICE)) { this.no = 0.7; w.audio._blip(196, 0.16, 'triangle', 0.14, 1); w.audio._blip(147, 0.3, 'triangle', 0.14, 1); return; }
    // he has them all: another one of his own, whichever comes after what he has on
    const has = p.kid.wear?.name, name = n || COSTUMES[(COSTUMES.indexOf(has) + 1 + COSTUMES.length) % COSTUMES.length];
    if (n) save.gotDress(n); this.write(); this.busy = { t: 0, p, name, c: null, fresh: !!n }; for (let k = 0; k < 4; k++) setTimeout(() => w.audio._blip(520 + k * 90, 0.07, 'square', 0.035, 1), k * 90);
  }

  update(dt, w) {
    const X = w.riding && w.exc ? w.exc.x : w.x; if (!this.busy && abs(X - this.x) > 26 && !(w.other && abs(w.other.x - this.x) < 26)) return;
    this.t += dt; const T = this.t, still = w.reduced; this.write();
    // jumped on, not walked over
    for (const p of them(w)) {
      const over = abs(p.x - this.bx) < BUTTON.r + 0.22 && !(p === w.player && w.riding) && !p.cart, h = p.y - this.y; p.pz ??= {}; const was = p.pz.h ?? h, vy = p.pz.vy ?? 0; p.pz.h = h; p.pz.vy = p.vy; if ((p.grounded && was <= h + 0.01) || h > 3) p.pz.armed = true;        // …once he has stood somewhere: one jump is one prize
      if (this.ready && !this.busy && p.pz.armed && p.vy < 0 && !p.grounded && !p.cart && h > 0.2 && h < 2.6 && abs(p.x - this.bx) < 1.15 && !(p === w.player && w.riding)) p.vx += (clamp((this.bx - p.x) * 7, -4, 4) - p.vx) * min(1, dt * 9);        // nearly is close enough
      if (over && vy < -4 && h < 0.55 && was >= 0.02 && p.pz.armed) { p.pz.armed = false; Object.assign(p, { y: this.y + 0.5, vy: 6.4, vx: clamp(p.vx, -1.6, 1.6), cutJump: false, justBounced: true, grounded: false, falls: 0 }); p.kid?.actor?.thump(-0.3); this.press(p, w); }
    }
    this.down = max(0, this.down - dt * 5); this.cap.position.y = 0.32 - this.down * 0.2; this.no = max(0, this.no - dt);
    const B = this.busy, rattle = B && B.t < 0.75 ? 1 : 0; this.it.rotation.z = still ? 0 : (this.no ? sin(this.no * 26) * 0.05 : rattle * sin(T * 44) * 0.018); this.panel.scale.setScalar(this.no && !still ? 1 + sin(this.no * 30) * 0.05 : 1);
    this.knob.rotation.z = B ? -min(1, B.t / 0.7) * PI * 2 : 0; this.flap.rotation.x = B && B.t > 0.62 && B.t < 1 ? -1 : 0;
    for (const q of this.balls) { const a = rattle && !still ? 1 : 0; q.o.position.set(q.x + sin(T * 31 + q.k) * 0.03 * a, q.y + abs(sin(T * 19 + q.k * 1.7)) * 0.2 * a, q.o.position.z); if (a) q.o.rotation.z += dt * 9; }
    this.bulbs.forEach((m, k) => { m.emissiveIntensity = still ? 0.6 : (B ? floor(T * 12 + k) % 2 : this.ready ? (floor(T * 4) + k) % 3 === 0 : 0) ? 1 : 0.15; });
    this.arrow.visible = this.ready && !B; this.arrow.position.y = 1.72 + (still ? 0 : abs(sin(T * 3.4)) * 0.22);
    if (B) this.deliver(dt, w, B, still);
    if (this.say) { const q = this.say; q.t += dt; const s = min(1, q.t * 7, (2.4 - q.t) * 6); q.o.visible = s > 0.02; q.o.scale.setScalar(max(0.02, s)); q.o.position.set(q.p.x + 0.2, q.p.y + 2 + (still ? 0 : sin(T * 3) * 0.03), 0.9); if (q.t > 2.4) { q.o.visible = false; this.say = null; } }
    this.confetti.update(dt);
  }

  // out of the hole, over to whoever pressed, and open
  deliver(dt, w, B, still) {
    B.t += dt; if (B.t < 0.66) return; const u = min(1, (B.t - 0.66) / 0.6), from = [this.x - 0.36, this.y + 0.5, Z + 0.8];
    if (!B.c) { B.c = capsule(0.3, TINT[COSTUMES.indexOf(B.name) % 6]); this.scene.add(B.c.g); w.audio._blip(660, 0.12, 'sine', 0.12, 1); }
    const e = u * u * (3 - 2 * u), to = [B.p.x, B.p.y + 1.9, 0.5], o = B.c.g; o.position.set(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + sin(u * PI) * 0.9, from[2] + (to[2] - from[2]) * e); o.rotation.z = still ? 0 : -u * 9;
    if (u < 1) return;
    if (!B.open) {
      B.open = 1e-3; this.given++; const k = B.p.kid, who = B.p === w.other ? 1 : 0; o.rotation.z = 0; k.wear?.put(B.name); save.wear(who === 1 || k.isAde ? 1 : 0, B.name); k.actor?.play('treasure');
      for (const [i, n] of [523, 659, 784, 1047].entries()) setTimeout(() => w.audio._blip(n, 0.3, 'triangle', 0.13, 1), i * 85); this.confetti.puff(B.p.x, B.p.y + 1.7, still ? 6 : 26, 1); w.shake?.(0.25);
      const word = bubble(costumeName(B.name)); this.scene.add(word); this.say = { o: word, t: 0, p: B.p };
    }
    B.open += dt; const v = B.open / 0.5; B.c.a.position.set(-v * 1.4, 1.6 * v - 1.2 * v * v * 2, 0); B.c.b.position.set(v * 1.4, 1.6 * v - 1.2 * v * v * 2, 0); B.c.a.rotation.z = v * 3; B.c.b.rotation.z = -v * 3; o.scale.setScalar(0.3 * max(0.01, 1 - v * v));
    if (v >= 1) { this.scene.remove(o); this.busy = null; }
  }
  debug() { return { type: 'Prize', x: this.x, button: this.bx, y: this.y, ready: !!this.ready, busy: !!this.busy, given: this.given, no: this.no > 0, says: !!this.say }; }
}
export const PRIZES = { Prize };
