// EERI: THE OTHER SIDE OF THE SET. When he has been to the end of a level, there is a turntable at
// the start of it. He jumps on it, and the whole picture turns over like a card: now he runs the
// other way, behind the scenery, where it is all bare cardboard. Three puppies are lost there, each
// under a bucket that wags its tail. Their mother waits by the flag.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=141';
import { arrowCard } from './gizmos.js?v=141';
import { PAL } from './palette.js?v=141';
import { Fluff, bit } from './farm-events.js?v=141';
import { Puppet, piece } from './farm-cast.js?v=141';
import { bubble } from './rest-events.js?v=141';
import { t as tr } from './lang.js?v=141';
import { BACK, turnOver } from './back.js?v=141';

const { sin, cos, PI, max, min, abs, floor, sign, hypot } = Math, clamp = (v, a, b) => max(a, min(b, v));
export const PUPS = 3; const TURN = 0.95, FLOOR = 4, PRESENT = 20;
// In the new barn she lives in the barn, and has no house of her own.
const NO_KENNEL = 14;
const SCARF = ['#e2503f', '#3f8fd6', '#f4b52e'], PAIL = ['#e2503f', '#2f9e8f', '#f4b52e', '#5a86d8', '#e98bb4', '#8fbf4d'], shut = (o) => { o.userData.noShadow = true; return o; };

/** an upturned bucket, its rim on the ground */
function bucket(c) {
  const g = new THREE.Group(), m = craftMat(c), light = craftMat('#fff3dc'), grey = craftMat('#9aa3a6'), add = (o, y) => { o.position.y = y; g.add(o); return o; };
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.84, 26), m), 0.44); add(new THREE.Mesh(new THREE.CylinderGeometry(0.585, 0.6, 0.12, 26), m), 0.07); add(new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.505, 0.24, 26), light), 0.5); add(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 22), grey), 0.87);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.028, 8, 26, PI), grey); h.position.set(0, 0.14, 0.1); h.rotation.x = 1.15; g.add(h); return g;
}
const heart = () => { const s = new THREE.Shape(); s.moveTo(0, -0.15); s.bezierCurveTo(-0.26, 0.03, -0.14, 0.22, 0, 0.08); s.bezierCurveTo(0.14, 0.22, 0.26, 0.03, 0, -0.15); return new THREE.ShapeGeometry(s, 10); };

export class Flip {
  constructor(scene, canvas, still) {
    Object.assign(this, { scene, canvas, still, t: 0, at: null, pups: [], pails: [], path: [], found: 0, plate: null, home: null, level: null }); this.hearts = new Fluff(scene, bit(heart(), ['#ef5b6b', '#ff9bb0']), 26); this.paint = new Fluff(scene, bit(new THREE.PlaneGeometry(0.2, 0.14), PAIL), 30);
  }

  /** `open`: he has been to the end of this level, so it can be turned. `free(x, r)`: is there room for something there? */
  setLevel({ level, open, met, flag, spawn, free, seed = 0 }) {
    this.show(false, true); for (const o of [this.group]) o?.removeFromParent(); Object.assign(this, { group: null, plate: null, pups: [], pails: [], home: null, met: new Set(met), level, t: 0, say: null, done: false, path: [] }); if (!open) return;
    const g = this.group = new THREE.Group(); g.name = 'flip'; this.scene.add(g); const back = this.behind = new THREE.Group(); back.visible = false; g.add(back);
    this.table(g, clamp(spawn.x - 2.5, 1.6, 99));
    // six buckets, and which three of them it is depends on the level
    // her house: on the flat, near the flag, with room round it. As near as there is, and less room before further off.
    const start = (level.def.events || []).filter((e) => e.type === 'Marble').map((e) => e.x), flat = (q) => start.every((x) => abs(q + 0.6 - x) > 4) && [-0.8, 0, 0.8, 1.6, 2.2].every((o) => abs((level.groundTop(q + o, 9) ?? -9) - FLOOR) < 0.05); let hx = seed === NO_KENNEL ? flag - 6.8 : null;
    for (const far of [10, 24, 40]) for (const r of [2.6, 1.8, 1.1]) for (let d = 0; d < far && hx === null; d += 0.5) if (flat(flag - 5 - d) && free(flag - 5 - d, r)) hx = flag - 5 - d; hx ??= flag - 5;
    const w = min(flag - 9, hx - 5), spots = []; for (let k = 0; k < PUPS * 2; k++) { const want = 13 + (w - 13) * (k + 0.5) / (PUPS * 2); let x = null; for (const r of [2.2, 1.4, 0.8, 0.3]) for (let d = 0; d < 13 && x === null; d += 0.5) for (const q of [want + d, want - d]) if (x === null && q > 11 && q < w && free(q, r) && spots.every((o) => abs(o - q) > 5)) x = q; if (x !== null) spots.push(x); }
    spots.sort((a, b) => a - b); const n = spots.length, pick = [0, 1, 2].map((k) => min(n - 1, k * 2 + ((seed * 5 + k * 3) >> k & 1)));
    spots.forEach((x, k) => { const pup = pick.indexOf(k), y = level.groundTop(x, 9); if (y == null) return; const o = { x, y, pup, up: 0, o: bucket(PAIL[(k + seed) % 6]), v: 0, w: 0, s: 1, sv: 0, next: 1 + k * 0.7 }; o.o.position.set(x, y, -0.78); back.add(o.o); if (pup >= 0) { o.tail = piece('farm_cast2', 'dogTail', 0.34, 0.2, 0.8); o.tail.position.set(-0.52, 0.14, 0.12); o.o.add(o.tail); } this.pails.push(o); });
    for (const q of this.pups) q.wish?.m.removeFromParent();
    for (let k = 0; k < PUPS; k++) { const p = new Puppet('dog', 0.78), s = shut(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 18), craftMat(SCARF[k]))); s.scale.y = 1.25; s.position.set(0, -0.12, 0.05); p.head.add(s); p.g.visible = false; back.add(p.g); this.pups.push({ k, p, state: 'lost', x: 0, y: 0, vy: 0, dir: 1, t: 0 }); }
    // …and where she lives
    this.kennel(back, hx, level.groundTop(hx, 5) ?? FLOOR, seed === NO_KENNEL);
  }

  // ---- the turntable: two arrows chasing each other on a plate, and a card on a stick that shows both sides
  table(g, x) {
    const y = this.level.groundTop(x, 9) ?? FLOOR, p = this.plate = { x, y, r: 0.78, down: 0, g: new THREE.Group() }; p.g.position.set(x, y, -0.5); g.add(p.g); const cream = craftMat('#fff3dc'), teal = craftMat('#2f9e8f'), wood = craftMat('#a9783f', 'balsa'), kraft = craftMat('#cf9f63');
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(p.r + 0.14, p.r + 0.2, 0.14, 34), cream); ring.position.y = 0.05; p.g.add(ring); p.top = new THREE.Group(); p.top.position.y = 0.2; p.g.add(p.top); p.top.add(new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, 0.2, 34), teal));
    for (const a of [0, PI]) { const arc = shut(new THREE.Mesh(new THREE.RingGeometry(0.36, 0.52, 24, 1, 0, 2.2), craftMat('#fff3dc'))), tip = shut(new THREE.Mesh(new THREE.CircleGeometry(0.2, 3), craftMat('#fff3dc'))); arc.rotation.set(-PI / 2, 0, a); arc.position.y = 0.108; tip.rotation.set(-PI / 2, 0, a + 2.2 + PI / 2); tip.position.set(cos(a + 2.3) * 0.44, 0.109, -sin(a + 2.3) * 0.44); p.top.add(arc, tip); }
    const post = craftBox(0.1, 1.5, 0.1, wood); post.position.set(0, 0.75, -0.62); p.g.add(post); p.card = new THREE.Group(); p.card.position.set(0, 1.72, -0.55); p.g.add(p.card);
    const c = craftBox(0.94, 0.7, 0.05, kraft); p.card.add(c); const f = craftBox(0.84, 0.6, 0.03, craftMat('#7cc6ee')), hill = shut(new THREE.Mesh(new THREE.CircleGeometry(0.3, 24, 0, PI), craftMat('#58b84a'))), sun = shut(new THREE.Mesh(new THREE.CircleGeometry(0.1, 18), craftMat('#f6c445'))); f.position.z = 0.03; hill.position.set(-0.1, -0.3, 0.052); hill.scale.y = 0.75; sun.position.set(0.24, 0.13, 0.052); p.card.add(f, hill, sun);
    for (const s of [-1, 1]) { const o = craftBox(0.3, 0.08, 0.02, craftMat('#f3e2b8')); o.position.set(s * 0.26, 0.2, -0.035); o.rotation.z = s * 0.6; p.card.add(o); }
    p.arrow = arrowCard(0.9, '#ffffff', PAL.HAZARD); p.arrow.rotation.z = PI; p.arrow.position.set(0, 1.55, 0.6); p.g.add(p.arrow);
  }

  kennel(g, x, y, none) {
    const h = this.home = { x, y, g: new THREE.Group(), mum: new Puppet('dog', 1.12), in: 0 }; h.g.position.set(x + 1.2, y, -1.35); h.g.visible = !none; g.add(h.g); const wall = craftMat('#fff0d2', 'balsa'), red = craftMat('#d9503f'), dark = craftMat('#4a372b'), b = craftBox(1.5, 1.1, 1, wall); b.position.y = 0.55; h.g.add(b);
    for (const s of [-1, 1]) { const o = craftBox(1.12, 0.12, 1.24, red); o.position.set(s * 0.42, 1.34, 0); o.rotation.z = -s * 0.7; h.g.add(o); } const tri = new THREE.Shape(); tri.moveTo(-0.75, 0); tri.lineTo(0.75, 0); tri.lineTo(0, 0.62); const end = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.9, bevelEnabled: false }), wall); end.position.set(0, 1.08, -0.42); h.g.add(end);
    const door = shut(new THREE.Mesh(new THREE.CircleGeometry(0.34, 26), dark)), sill = craftBox(0.68, 0.46, 0.02, dark); door.position.set(0, 0.52, 0.515); sill.position.set(0, 0.28, 0.505); h.g.add(door, sill);
    const bone = new THREE.Group(), white = craftMat('#fffaf0'); bone.add(craftBox(0.34, 0.1, 0.05, white)); for (const [a, c] of [[-1, 1], [-1, -1], [1, 1], [1, -1]]) { const k = shut(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14), white)); k.rotation.x = PI / 2; k.position.set(a * 0.18, c * 0.05, 0); bone.add(k); } bone.position.set(0, 1.27, 0.52); h.g.add(bone);
    h.mum.g.position.set(x - 0.5, y, -0.55); h.mum.g.scale.x = 1; g.add(h.mum.g);
  }

  // ---- turning it over ----------------------------------------------------------------
  get turning() { return this.at !== null; }
  /** which side; `now` without the show */
  show(on, now) {
    if (now || this.still) { this.at = null; turnOver(on); this.canvas.style.transform = on ? 'scaleX(-1)' : ''; if (this.behind) this.behind.visible = on; if (now) this.path = []; return; }
    this.at = 0; this.to = on;
  }
  flip(w) { if (this.turning) return; w?.audio.toss?.(); this.show(!BACK.on); if (this.still) w?.turned?.(); }

  step(dt, w) {
    if (this.at === null) return; const was = this.at; this.at = min(1, this.at + dt / TURN); const u = this.at, e = u * u * (3 - 2 * u), from = BACK.on === this.to ? !this.to : BACK.on;
    if (was < 0.5 && u >= 0.5) { turnOver(this.to); if (this.behind) this.behind.visible = this.to; w.audio.thunk?.(); w.turned?.(); }
    if (u >= 1) { this.at = null; this.canvas.style.transform = this.to ? 'scaleX(-1)' : ''; return; }
    const a = (from ? 180 : 0) + e * 180; this.canvas.style.transform = `perspective(1500px) scale(${(1 - sin(e * PI) * 0.16).toFixed(4)}) rotateY(${a.toFixed(2)}deg)`;
  }

  /** `w`: who is where, as every event gets it (js/main.js) */
  update(dt, w) {
    this.step(dt, w); this.hearts.update(dt); this.paint.update(dt); if (!this.plate) return; this.t += dt; const T = this.t, still = this.still, P = this.plate, who = [w.player, w.other].filter(Boolean);
    // on it goes
    for (const p of who) { const q = p.fz ??= {}, h = p.y - P.y, was = q.h ?? h, vy = q.vy ?? 0; q.h = h; q.vy = p.vy; if (p.grounded && was <= h + 0.01) q.armed = true; if (!this.turning && q.armed && p.vy < 0 && !p.grounded && h > 0.2 && h < 2.6 && abs(p.x - P.x) < 1.3 && !p.cart && !(p === w.player && w.riding)) p.vx += (clamp((P.x - p.x) * 7, -4, 4) - p.vx) * min(1, dt * 9); if (abs(p.x - P.x) < P.r + 0.2 && !(p === w.player && w.riding) && vy < -4 && h < 0.5 && q.armed && !this.turning) { q.armed = false; Object.assign(p, { y: P.y + 0.45, vy: 6, vx: 0, cutJump: false, justBounced: true, grounded: false, falls: 0 }); P.down = 1; w.audio.boing?.(); this.flip(w); } }
    P.down = max(0, P.down - dt * 3); P.top.position.y = 0.2 - P.down * 0.1; P.top.rotation.y = still ? 0 : T * 0.5 + (this.turning ? this.at * PI * 2 : 0); P.card.rotation.y = still ? 0.5 : T * 1.3; P.arrow.visible = !this.turning && !BACK.on && abs(w.x - P.x) < 12; P.arrow.position.y = 1.55 + (still ? 0 : abs(sin(T * 3.4)) * 0.2); P.arrow.position.x = 0;
    if (!BACK.on) return; const X = w.riding && w.exc ? w.exc.x : w.x, lead = w.player;
    // the buckets: the ones with somebody in them hop about and wag
    for (const o of this.pails) {
      if (o.up) { if (o.up < 1.4) { o.up += dt; const u = o.up; o.o.position.set(o.x + o.d * u * 2.2, o.y + 5.4 * u - 7 * u * u + 0.2, -0.78 - u * 0.6); o.o.rotation.z = -o.d * u * 7; o.o.scale.setScalar(max(0.01, 1 - max(0, u - 0.9) * 2)); if (u >= 1.4) o.o.visible = false; } continue; }
      const near = abs(X - o.x) < 11, live = o.pup >= 0; o.next -= dt; if (near && o.next < 0) { o.next = 1.5 + (o.x * 7 % 5) * 0.3; if (live) { o.sv -= 3.2; if (abs(X - o.x) < 7) w.audio.yip?.(o.pup); } }
      o.sv += ((1 - o.s) * 240 - o.sv * 11) * min(dt, 0.03); o.s = clamp(o.s + o.sv * min(dt, 0.03), 0.6, 1.35); const s = still ? 1 : o.s; o.o.scale.set(1 + (1 - s) * 0.4, s, 1 + (1 - s) * 0.4); o.o.position.y = o.y + (still || !live ? 0 : max(0, s - 1) * 0.9); if (o.tail) o.tail.rotation.z = still ? 0.3 : 0.3 + sin(T * (near ? 15 : 6)) * 0.42;
      for (const p of who) { const h = p.y - o.y, q = p.fz; if (abs(p.x - o.x) < 0.95 && !(p === w.player && w.riding) && p.vy < -1 && h < 1.15 && h > 0.1 && !p.grounded) { Object.assign(p, { y: o.y + 1.15, vy: 8.5, cutJump: false, justBounced: true, falls: 0 }); q.h = 9; this.open(o, p, w); break; } }
    }
    // who is behind him: they run where he ran
    const him = { x: X, y: w.riding && w.exc ? this.level.groundTop(X, 9) ?? lead.y : lead.y }, last = this.path[this.path.length - 1]; if (!last || hypot(him.x - last.x, him.y - last.y) > 0.12) { this.path.push(him); if (this.path.length > 90) this.path.shift(); }
    let place = 0; for (const q of this.pups) this.run(q, q.state === 'with' ? place++ : 0, dt, w, him);
    this.mother(dt, w, X);
    if (this.say) { const q = this.say; q.t += dt; const s = min(1, q.t * 7, (1.9 - q.t) * 6); q.o.visible = s > 0.02; q.o.scale.setScalar(max(0.02, s)); q.o.position.set(q.p.x, q.p.y + q.h, 0.9); if (q.t > 1.9) { q.o.removeFromParent(); this.say = null; } }
  }
  word(text, p, h) { this.say?.o.removeFromParent(); const o = bubble(text); this.scene.add(o); this.say = { o, t: 0, p, h }; }

  open(o, p, w) {
    o.up = 1e-3; o.d = p.x <= o.x ? 1 : -1; w.audio.thunk?.(); w.audio.boing?.(); this.paint.puff(o.x, o.y + 0.7, this.still ? 4 : 10, 0.7);
    if (o.pup < 0) { for (let k = 0; k < 5; k++) setTimeout(() => w.audio.bolt?.(k), k * 60); w.gift?.(5); w.shake?.(0.1); return; }      // nobody there: small change
    const q = this.pups[o.pup]; Object.assign(q, { state: 'out', x: o.x, y: o.y, vy: 7, t: 0, dir: o.d }); q.p.g.visible = true; q.p.talk = 0.8; w.audio.bark?.(); this.hearts.puff(o.x, o.y + 0.9, this.still ? 3 : 8, 0.6); this.found++; const fresh = !this.met.has(o.pup); this.met.add(o.pup); this.word(tr('woof'), q, 1); w.pup?.(o.pup, fresh); p.kid?.actor?.play?.('fist');
  }

  run(q, place, dt, w, him) {
    if (q.state === 'lost') return; const p = q.p, still = this.still; q.t += dt; let speed = 0;
    if (q.state === 'out') { q.vy -= 26 * dt; q.y += q.vy * dt; const g = this.level.groundTop(q.x, q.y + 1) ?? him.y; if (q.y <= g && q.vy < 0) { q.y = g; q.state = 'with'; } }
    else if (q.state === 'with') {
      // so many steps back along his path; on a jump they jump too, a moment later
      let far = 1.05 + place * 0.92, at = this.path[0] || him; for (let k = this.path.length - 1, a = him; k >= 0 && far > 0; k--) { const b = this.path[k], d = hypot(a.x - b.x, a.y - b.y); far -= d; at = b; a = b; }
      const dx = at.x - q.x, go = clamp(dx * 9, -11, 11); if (abs(dx) > 22) { q.x = at.x; q.y = at.y; } else if (abs(dx) > 0.06) q.x += go * dt; speed = abs(dx) > 0.12 ? min(8, abs(go)) : 0; if (abs(dx) > 0.12) q.dir = sign(dx); q.y += (at.y - q.y) * min(1, dt * 12);
    } else if (q.state === 'home') { const h = this.home, tx = h.x - 1.9 - q.k * 0.8 + (q.k === 1 ? 3.4 : 0), dx = clamp(tx - q.x, -14, 14); q.x = tx - dx; if (abs(dx) > 0.08) { q.x += clamp(dx * 6, -7, 7) * dt; q.dir = sign(dx); speed = 5; } else q.dir = sign(h.x - q.x) || 1; q.y += (h.y - q.y) * min(1, dt * 10); if (!speed && (T_(q.t + q.k * 0.7) < 0.1)) p.squash(1.6); }
    p.g.position.set(q.x, q.y + (speed && !still ? abs(sin(this.t * 13 + q.k)) * 0.1 : 0), -0.42 - q.k * 0.05); p.g.scale.x = q.dir; p.update(dt, { walk: speed ? 2.2 : 0, still });
  }

  mother(dt, w, X) {
    const h = this.home, near = abs(X - h.x) < 7, here = this.pups.filter((q) => q.state === 'with'); h.mum.update(dt, { still: this.still, nod: near ? 0 : 0.12 }); h.mum.g.scale.x = X < h.x ? -1 : 1; if (h.in) h.in += dt;
    if (abs(X - h.x) < 3.4 && here.length) {
      for (const q of here) { q.state = 'home'; q.t = 0; } h.mum.talk = 1.2; h.mum.squash(3); h.in = 1e-3; w.audio.bark?.(); w.audio.friend?.(); w.gift?.(here.length * PRESENT); const n = this.pups.filter((q) => q.state === 'home').length; this.word(n === PUPS ? tr('thanks') : `${n}/${PUPS}`, { x: h.x - 0.5, y: h.y }, 1.75); for (let k = 0; k < (this.still ? 1 : 4); k++) setTimeout(() => this.hearts.puff(h.x - 1 + k * 0.6, h.y + 1.1, 6, 0.7), k * 220); w.player.kid?.actor?.play?.('treasure'); if (n === PUPS) this.done = true;
    }
  }
  debug() { return { on: BACK.on, turning: this.turning, plate: this.plate && { x: this.plate.x, y: this.plate.y }, pails: this.pails.map((o) => ({ x: o.x, y: o.y, pup: o.pup, open: o.up > 0 })), pups: this.pups.map((q) => [q.state, +q.x.toFixed(2), +q.y.toFixed(2)]), home: this.home && { x: this.home.x, y: this.home.y }, done: !!this.done }; }
}
const T_ = (t) => (t * 0.8) % 1;
