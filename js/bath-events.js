// EERI: bath time in the Pipes, off the wash sheet (art PR #39). The data is js/bath-parts.js.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=134';
import { piece } from './farm-cast.js?v=134';
import { Drops } from './world2-events.js?v=134';
import { GROUND } from './parts.js?v=134';
import { WASH, BUBBLE } from './bath-parts.js?v=134';
import { PAL } from './palette.js?v=134';
import { POOLS, SPRAY, MILLS, LIFTS } from './bath-kinds.js?v=134';

const { sin, cos, PI, max, min, abs, random } = Math, clamp = (v, a, b) => max(a, min(b, v)), rnd = (a, b) => a + random() * (b - a);
const put = (g, n, w, x, y, z, px = 0.5, py = 0.5, h = 0, sheet = 'bath') => { const o = piece(sheet, n, w, px, py, h); o.position.set(x, y, z); g.add(o); return o; };
const them = (w) => [w.player, w.other].filter(Boolean);

// ---- soap: a bubble is a picture made once, foam is felt --------------------------------
let soap = null;
function soapMat() {
  if (soap) return soap; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = 122;
  const r = g.createRadialGradient(128, 128, R * 0.35, 128, 128, R);
  for (const [k, q] of [[0, 'rgba(255,255,255,0.05)'], [0.5, 'rgba(190,232,255,0.12)'], [0.72, 'rgba(255,190,226,0.26)'], [0.86, 'rgba(150,226,255,0.46)'], [0.95, 'rgba(196,255,226,0.72)'], [1, 'rgba(255,255,255,0.95)']]) r.addColorStop(k, q);
  g.fillStyle = r; g.beginPath(); g.arc(128, 128, R, 0, 7); g.fill();
  // cut paper on it: a white window, and a small one opposite
  g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(128, 128, R * 0.82, PI * 1.08, PI * 1.42); g.arc(128, 128, R * 0.66, PI * 1.42, PI * 1.08, true); g.fill();
  g.beginPath(); g.arc(128, 128, R * 0.8, PI * 0.16, PI * 0.3); g.arc(128, 128, R * 0.69, PI * 0.3, PI * 0.16, true); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (soap = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
}
const round = (g, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), soapMat()); m.renderOrder = 4; m.userData.noShadow = true; g.add(m); return m; };
let lather = null; const foamMat = () => (lather ??= new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#d6e8f2', emissiveIntensity: 0.42 }));
/** what falls here is spray, not rain: small */
const fine = (d, r = 0.075) => { const geo = new THREE.CircleGeometry(r, 9); for (const q of d.list) q.m.geometry = geo; return d; };
const foam = (g, list) => { const m = foamMat(), geo = new THREE.SphereGeometry(1, 14, 10); return list.map(([x, y, z, r]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.setScalar(r); g.add(o); return o; }); };

/** Small bubbles that drift up and go */
class Suds {
  constructor(scene, n) { this.k = 0; this.list = Array.from({ length: n }, () => { const m = round(scene, 1); m.visible = false; return { m, t: 9, life: 1, r: 0.2, vx: 0, vy: 1, s: 0 }; }); }
  blow(x, y, r = 0.2, vx = 0) { const b = this.list[this.k++ % this.list.length]; Object.assign(b, { t: 0, life: rnd(1.3, 2.6), r: r * rnd(0.6, 1.3), vx: vx + rnd(-0.5, 0.5), vy: rnd(0.8, 1.7), s: rnd(0, 6) }); b.m.position.set(x, y, rnd(0.5, 1)); b.m.visible = true; }
  update(dt) { for (const b of this.list) { if (!b.m.visible) continue; b.t += dt; b.m.position.x += (b.vx + sin(b.t * 3 + b.s) * 0.4) * dt; b.m.position.y += b.vy * dt; b.m.scale.setScalar(b.r * min(1, b.t * 5) * (b.t > b.life - 0.08 ? 1.35 : 1)); if (b.t > b.life) b.m.visible = false; } }
}

// ---- the mud --------------------------------------------------------------------------
const MUD = ['#5a3820', '#6e4627', '#8a5c36'];
export class Mud {
  constructor(scene, level, def) {
    const K = this.kind = def.how ? POOLS[def.how] : null, BROWN = K?.brown || MUD;      // js/bath-kinds.js
    this.def = def; this.level = level; this.x0 = def.c0; this.x1 = def.c1 + 1; this.x = (def.c0 + def.c1 + 1) / 2; this.falls = 0; this.t = 0; this.last = new Map(); const g = this.group = new THREE.Group(); scene.add(g);
    // a pool cut into the ground, as the ponds are: three layers of felt in front, each a little shallower, and a top to walk on
    const a0 = this.x0 - 0.15, b0 = this.x1 + 0.15, bowl = (inn, deep, y, z, c, seed) => {
      const s = new THREE.Shape(), a = a0 + inn, b = b0 - inn, N = 40; s.moveTo(a, y); for (let k = 0; k <= N; k++) { const u = k / N; s.lineTo(a + (b - a) * u, y - deep * sin(PI * u) ** 0.42 * (1 + 0.12 * sin(u * 19 + seed))); } s.lineTo(b, y);
      for (let k = N; k >= 0; k--) s.lineTo(a + (b - a) * k / N, y + 0.05 + 0.035 * sin(k * 0.9 + seed));
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2 }), craftMat(c, 'felt')); m.position.set(0, GROUND, z); g.add(m); return m;
    };
    bowl(0, 0.92, 0.06, 1.04, K?.rim || '#c08f5e', 0); bowl(0.1, 0.8, 0.07, 1.08, BROWN[0], 0.4); bowl(0.75, 0.42, 0.075, 1.13, BROWN[1], 2);
    const top = craftBox(b0 - a0 - 0.5, 0.13, 2.1, craftMat(BROWN[0], 'felt')); top.position.set((a0 + b0) / 2, GROUND + 0.045, 0.06); g.add(top);
    for (const [u, q, y] of [[0.17, 0.62, -0.02], [0.36, 0.3, -0.09], [0.6, 0.8, -0.03], [0.83, 0.36, -0.08]]) { const o = craftBox(q, 0.055, 0.03, craftMat(K?.spot || '#d8b48a', 'felt')); o.position.set(this.x0 + u * (this.x1 - this.x0), GROUND + y, 1.2); o.userData.noShadow = true; g.add(o); }
    // and it blinks: two bubbles that rise in it and go flat
    this.pops = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, PI * 2, 0, PI / 2), craftMat(BROWN[2], 'felt')); m.position.set(this.x0 + 1 + k * (this.x1 - this.x0 - 2) / 2, GROUND + 0.14, 0.3 + (k % 2) * 0.4); g.add(m); return m; });
    this.bits = new Drops(scene, GROUND, 26); const mats = BROWN.map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25, side: THREE.DoubleSide })); this.bits.list.forEach((d, i) => { d.m.material = mats[i % 3]; });
    // paint: his boots leave some of it behind him
    if (K?.prints) { const geo = new THREE.CircleGeometry(0.17, 14).scale(1.25, 0.62, 1).rotateX(-PI / 2); this.prints = Array.from({ length: 26 }, (_, k) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: BROWN[k % 3], transparent: true })); m.visible = false; m.userData.noShadow = true; scene.add(m); return { m, t: 99 }; }); this.pk = 0; }
  }

  update(dt, w) {
    this.t += dt; if (w.reduced) this.t = 1;
    for (const p of them(w)) {
      const L = this.last.get(p) || { x: p.x, air: false, vy: 0 }, inn = p.x > this.x0 - 0.1 && p.x < this.x1 + 0.1 && p.y < GROUND + 0.3 && !p.cart && p.grounded && !(w.mode !== 'foot' && p === w.player);
      if (inn) {
        if (this.kind || !(p.mud > 0)) p.kid?.mud?.tint?.(...(this.kind?.tint || [])); L.wet = 9;
        const fell = L.air && L.vy < -4, went = abs(p.x - L.x); L.d = (L.d || 0) + went;
        if (fell) { p.mud = min(1, (p.mud || 0) + 0.5); p.dried = 0; this.falls++; this.bits.throw(p.x, GROUND + 0.1, 11, 0, 7.5); if (this.kind) { w.audio._noise(0.3, 0.2, this.kind.hiss, 0.8); w.audio._blip(this.kind.pitch, 0.2, 'sine', 0.18, 0.6); } else w.audio.splat(); w.shake?.(0.12); }
        else if (L.d > 0.75) { L.d = 0; p.mud = clamp((p.mud || 0) + 0.14, 0, max(0.6, p.mud || 0)); p.dried = 0; this.bits.throw(p.x, GROUND + 0.08, 3, -Math.sign(p.vx) * 1.4, 3.6); w.audio._noise(0.08, 0.1, 300 + random() * 120, 2.5); }
      }
      else if (this.prints && L.wet > 0 && p.grounded && !p.cart) { L.wet -= abs(p.x - L.x); if ((L.w2 = (L.w2 || 0) + abs(p.x - L.x)) > 0.62) { L.w2 = 0; const q = this.prints[this.pk++ % 26]; q.t = 0; q.m.position.set(p.x, p.y + 0.015, this.pk % 2 ? 0.16 : -0.14); q.m.visible = true; } }
      L.x = p.x; L.air = !p.grounded; L.vy = p.grounded ? 0 : p.vy; this.last.set(p, L);
    }
    this.pops.forEach((m, k) => { const q = (this.t * 0.5 + k * 0.37) % 1; m.scale.setScalar(q < 0.7 ? 0.2 + q * 1.1 : max(0.01, 1 - (q - 0.7) * 8)); }); this.bits.update(dt);
    if (this.prints) for (const q of this.prints) { q.t += dt; q.m.visible = q.t < 9; q.m.material.opacity = min(1, (9 - q.t) / 2); }
  }

  debug() { return { type: 'Mud', prints: this.prints?.filter((q) => q.m.visible).length, x: this.x, falls: this.falls }; }
}

// ---- the car wash ---------------------------------------------------------------------
const HAT = [[0, 0.03, 0.02, 0.17], [-0.2, -0.05, 0.05, 0.13], [0.2, -0.05, 0.05, 0.13], [-0.1, 0.1, 0.06, 0.13], [0.12, 0.12, 0.05, 0.12], [0.02, 0.24, 0.03, 0.12], [-0.04, -0.03, 0.18, 0.13], [0.1, -0.04, 0.17, 0.11]];
export class CarWash {
  constructor(scene, level, def) {
    Object.assign(this, { def, level, x: def.x, t: 0, go: 0, washed: 0, tick: 0, flip: 0, drop: 0 }); const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND, 0); scene.add(g);
    const blue = craftMat('#2a63b8', 'card'), W = WASH.half * 2 + 0.6;
    this.back = put(g, 'frame', W, 0, -0.05, -1.05, 0.5, 1); this.front = put(g, 'frame', W, 0, -0.05, 1.02, 0.5, 1);
    const roof = craftBox(W - 1, 0.2, 1.9, blue); roof.position.set(0, W * 339 / 407 - 0.42, -0.02); g.add(roof);
    this.curtain = [-1, 1].map((s) => { const c = put(g, 'curtain', 2.5, s * 1.35, 4.35, -0.85, 0.5, 0); return c; });
    // one brush behind him and one in front, and the roller over his head
    this.brush = [[-1.5, -0.5], [1.75, 0.8]].map(([x, z]) => put(g, 'brush', 1.05, x, 0.12, z, 0.5, 1)); this.roll = new THREE.Group(); g.add(this.roll); put(this.roll, 'roller', 2.5, 0, 0, 0.05, 0.5, 0.5);
    for (const s of [-1, 1]) { const a = craftBox(0.09, 3, 0.09, craftMat(PAL.STEEL[1])); a.position.set(s * 1.24, 1.5, 0); this.roll.add(a); }
    put(g, 'grate', 4.4, 0, 0.1, 1.09, 0.5, 0, 0.5).userData.noShadow = true; put(g, 'buckets', 1.05, -WASH.half - 1.15, 0, -0.8, 0.5, 1);
    this.pile = put(g, 'foam', 5.5, 0, -0.2, 1.16, 0.5, 1); this.pile.visible = false;
    this.hats = [0, 1].map(() => { const h = new THREE.Group(); h.visible = false; foam(h, HAT); scene.add(h); return h; });
    this.water = fine(new Drops(scene, GROUND, 34), 0.055); this.suds = new Suds(scene, 16);
  }

  update(dt, w) {
    const inside = (p) => abs(p.x - this.x) < WASH.half && p.y < GROUND + 3.4 && !(w.mode !== 'foot' && p === w.player), ps = them(w), on = ps.filter(inside), near = ps.some((p) => abs(p.x - this.x) < 9), still = w.reduced;
    this.t += dt; this.go += ((on.length ? 1 : near ? 0.16 : 0) - this.go) * min(1, dt * 5);
    for (const p of on) {
      if (!p.washing) { p.washing = { by: this, from: Math.sign(p.x - this.x) || -1, was: p.mud || 0 }; w.audio.splat(); }
      // the further through, the cleaner: so that at the far side there is none, however fast he runs
      const k = clamp((1 + p.washing.from * -1 * (p.x - this.x) / WASH.half) / 1.7, 0, 1); p.mud = min(p.mud || 0, p.washing.was * (1 - k)); p.suds = 4.5;
    }
    for (const p of ps) if (p.washing?.by === this && !inside(p)) {
      const through = Math.sign(p.x - this.x) !== p.washing.from; if (through) { p.mud = 0; this.washed++; w.audio.found(2); w.magic.burst(p.x, p.y + 1.1, p.washing.was > 0.2 ? 30 : 16, 0.8); for (let k = 0; k < 6; k++) this.suds.blow(p.x, p.y + rnd(0.5, 1.8), 0.22, p.vx * 0.2); }
      p.washing = null;
    }
    // brushes turn the way cut paper does: the same picture, over and back, ten times a second
    this.flip += dt * (2 + this.go * 14) * (this.go > 0.05 ? 1 : 0); const f = still ? 1 : Math.floor(this.flip) % 2 ? 1 : -1, buzz = still ? 0 : sin(this.t * 47) * 0.03 * this.go;
    this.brush.forEach((b, k) => { b.scale.set(k ? -f : f, 1, 1); b.position.x = [-1.5, 1.75][k] + buzz; });
    const p0 = on[0], rx = p0 ? clamp(p0.x - this.x, -1.6, 1.6) : 0, ry = p0 ? max(2.55, p0.y - GROUND + 2.45) : 3.5; this.roll.position.x += (rx - this.roll.position.x) * min(1, dt * 7); this.roll.position.y += (ry - this.roll.position.y) * min(1, dt * 6); this.roll.children[0].scale.y = f;
    this.curtain.forEach((c, k) => { const q = ps.reduce((a, p) => max(a, 1 - abs(p.x - this.x - (k ? 1.35 : -1.35)) / 2), 0); c.rotation.z = (sin(this.t * 2 + k) * 0.015 + sin(this.t * 11 + k) * 0.05 * max(0, q)) * (still ? 0 : 1); });
    this.pile.visible = this.go > 0.2; this.pile.scale.set(1 + (still ? 0 : sin(this.t * 2.6) * 0.02), clamp((this.go - 0.2) * 1.4, 0.01, 1) * (1 + (still ? 0 : sin(this.t * 5) * 0.06)), 1);
    this.drop -= dt; if (on.length && this.drop < 0) {
      this.drop = 0.05; this.tick++; const x = this.x + ((this.tick * 1.37) % 5) - 2.5; this.water.throw(x, GROUND + 3.4, 1, 0, -2); if (this.tick % 3 === 0) { this.suds.blow(this.x + rnd(-2.4, 2.4), GROUND + rnd(0.3, 2.4), 0.24); w.audio._noise(0.12, 0.07, 1300 + random() * 700, 1.5); }
    }
    this.water.update(dt); this.suds.update(dt);
    // and a hat of foam, for as long as it lasts
    this.hats.forEach((h, k) => {
      const p = ps[k], a = p?.kid?.actor; h.visible = !!(p && p.suds > 0 && a && p.kid.group.visible && abs(p.x - this.x) < 60); if (!h.visible) return; p.suds -= on.includes(p) ? 0 : dt;
      a.pos('Head', h.position); h.position.y += 0.52 * (p.size || 1); h.scale.setScalar((p.size || 1) * min(1, p.suds * 1.6) * (1 + sin(this.t * 6) * 0.03));
    });
  }

  debug() { return { type: 'CarWash', x: this.x, washed: this.washed, go: +this.go.toFixed(2), hats: this.hats.map((h) => h.visible) }; }
}

// ---- the bubble -----------------------------------------------------------------------
export class Bubble {
  constructor(scene, level, def) {
    this.cy = def.cy ?? GROUND; Object.assign(this, { def, level, x: def.x, y: this.cy + 1.15, vx: 0, vy: 0, t: 0, state: 'grow', k: 0.1, rides: 0, pops: 0, cue: 'bubble', pose: 'air' });
    const g = this.group = new THREE.Group(); scene.add(g); const K = this.kind = def.how ? LIFTS[def.how](g, def.x, this.cy) : null; if (!K) put(g, 'buckets', 1.5, def.x, this.cy, -0.35, 0.5, 1).scale.y = 0.62; if (!K) foam(g, [[-0.5, 0.98, 0.17], [-0.3, 1.08, 0.21], [-0.1, 1.02, 0.2], [0.02, 1.2, 0.19], [0.14, 1.04, 0.21], [0.34, 1.09, 0.2], [0.52, 0.98, 0.16], [-0.2, 1.22, 0.14]].map(([x, y, q], k) => [def.x + x, this.cy + y, -0.1 + (k % 3) * 0.08, q]));
    this.ball = K ? K.ball : round(scene, BUBBLE.size); this.ball.position.z = K ? 0 : 0.75; this.suds = new Suds(scene, 12);
  }

  drive(p, dt, input) {
    if (this.state !== 'ride') { p.cart = null; return false; }
    this.rt += dt; const d = this.def, dir = Math.sign(input.axis()), k = p.kid;
    this.vx += (dir * BUBBLE.side - this.vx) * min(1, dt * 3.2); this.vy += (BUBBLE.up - this.vy) * min(1, dt * 1.8);
    this.x += this.vx * dt; const a = d.x - d.r, b = d.x + d.r; if (this.x < a || this.x > b) { this.x = clamp(this.x, a, b); this.vx *= -0.3; } this.y += this.vy * dt;
    const off = (input.take('jump') || input.take('up')) && this.rt > 0.2, high = this.y >= d.top;
    Object.assign(p, { justLanded: false, x: this.x, y: this.y, vx: this.vx, vy: 0, grounded: false, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    if (off || high) { this.lit = this.lit || off; Object.assign(p, { cart: null, vx: dir * 5, vy: off ? BUBBLE.hop : BUBBLE.pop, cutJump: false }); k.group.rotation.z = 0; if (off) p.justJumped = true; k.actor?.flung(); this.burst = true; return true; }
    if (dir) k.setFace(dir); Object.assign(k.at || (k.at = {}), { x: p.x, y: p.y, z: 0, vx: 0, vy: 0, ax: 0, blocked: false, duck: false, wade: false, edge: false, scare: false, look: null });
    k.pose('air', p.t); const e = max(0, 1 - this.rt / 0.25) ** 2; k.group.position.set(this.x + this.from[0] * e, p.y + this.from[1] * e - 0.75 * (1 - e) + sin(this.t * 2.4) * 0.05, 0.02); k.group.rotation.z = sin(this.t * 1.7) * 0.1 - this.vx * 0.03; k.group.visible = true; k.group.scale.setScalar(p.size || 1); k.shadow.visible = false;
    return true;
  }

  update(dt, w) {
    const p = w.player, d = this.def, s = w.reduced ? 0 : 1; this.t += dt;
    if (this.burst) { this.burst = false; this.pops++; this.state = 'grow'; this.k = 0; this.wait = 0.8; if (this.kind) { this.kind.off(this.x, this.y); w.audio.boing(); w.audio._blip(420, 0.35, 'sine', 0.16, 1.9); } else { w.audio._blip(620, 0.09, 'sine', 0.22, 2.4); w.audio._noise(0.05, 0.12, 2600, 2); } for (let i = 0; i < 9; i++) this.suds.blow(this.x + rnd(-1, 1), this.y + rnd(-0.6, 1.2), 0.24, rnd(-1.4, 1.4)); }
    if (this.state === 'ride' && p.cart !== this && w.other?.cart !== this) { this.burst = true; return; }
    if (this.state === 'grow') { this.x = d.x; this.y = this.cy + 1.6; this.wait = (this.wait || 0) - dt; if (this.wait <= 0) this.k = min(1, this.k + dt * 1.1); if (this.k >= 1) this.state = 'ready'; }
    else if (this.state === 'ready') {
      if (w.mode === 'foot' && !p.cart && !p.climbing && p.mercyT <= 0 && abs(p.x - d.x) < 0.75 && p.y < this.cy + 3.2 && p.y > this.cy - 0.3) {
        Object.assign(this, { state: 'ride', rt: 0, vx: p.vx * 0.3, vy: 0, y: this.cy + 1, from: [p.x - this.x, p.y - this.cy - 1] }); p.cart = this; this.rides++; w.audio._blip(300, 0.3, 'sine', 0.2, 2.2);
      } else if (s && random() < dt * 1.2) this.suds.blow(d.x + rnd(-0.5, 0.5), this.cy + 1.4, 0.14);
    }
    const ride = this.state === 'ride', wob = sin(this.t * (ride ? 5 : 3)) * (ride ? 0.05 : 0.035) * s, k = ride ? 1 : this.k * (2 - this.k) * 0.86; this.ball.visible = this.k > 0.02 || ride;
    this.ball.position.x = this.x; this.ball.position.y = ride ? this.y + 0.25 : this.cy + 1.15 + BUBBLE.size * k * 0.93; this.ball.scale.set(k * (1 + wob), k * (1 - wob), 1); this.ball.rotation.z = sin(this.t * 0.8) * 0.12 * s; if (this.kind) { this.ball.scale.z = k; if (!ride) this.ball.position.y = this.cy + 0.55 + k * 1.1 + sin(this.t * 1.6) * 0.1 * s; this.kind.step(dt, this.t, s, k); } this.suds.update(dt);
  }

  debug() { return { type: 'Bubble', x: +this.x.toFixed(2), y: +this.y.toFixed(2), state: this.state, rides: this.rides, pops: this.pops }; }
}

// ---- the sprinkler --------------------------------------------------------------------
export class Sprinkler {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.t = 0; this.go = 0; this.drop = 0; this.wet = 0; const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND, -0.75); scene.add(g);
    const K = this.kind = def.how ? SPRAY[def.how](g) : null; put(g, 'coil', 1.05, K ? -2.0 : -1.25, 0, -0.1, 0.5, 1); if (K) { this.me = K.me; this.fans = []; this.beds = K.beds.map((f) => ({ f, k: 0, v: 0 })); this.water = fine(new Drops(scene, GROUND, 30), 0.07); return; } this.me = new THREE.Group(); g.add(this.me); put(this.me, 'friend', 1.6, 0, 0, 0, 0.5, 1); this.spin = put(this.me, 'spin', 1.5, 0, 1.62, 0.05, 0.5, 0.5);
    this.fans = [-1, 1].map((s) => { const f = put(this.me, 'fan', 1.7, 0, 1.75, -0.05, 0.5, 1); f.rotation.z = -s * 0.75; return f; });
    // what grows where it waters: felt flowers, in the bank behind the path
    this.beds = [-3.4, -2.2, 2.2, 3.5].map((x, k) => { const f = put(g, 'flowers', 1.35 + (k % 2) * 0.3, x, -0.05, 0.05 * k, 0.5, 1, 0, 'farm_kit'); f.scale.setScalar(0.001); return { f, k: 0, v: 0 }; }); this.water = fine(new Drops(scene, GROUND, 22), 0.055);
  }
  update(dt, w) {
    const ps = them(w), near = ps.some((p) => abs(p.x - this.x) < 6), s = w.reduced ? 0 : 1; this.t += dt; this.go += ((near ? 1 : 0) - this.go) * min(1, dt * 3); if (near) this.wet = min(1, this.wet + dt * 0.45);
    if (this.kind) this.kind.step(this.t, this.go, s, dt); else this.spin.scale.x = s ? cos(this.t * (1 + this.go * 9)) : 1; this.me.scale.set(1 + sin(this.t * 9) * 0.02 * this.go * s, 1 - sin(this.t * 9) * 0.025 * this.go * s, 1);
    this.fans.forEach((f, k) => { const q = max(0, sin(this.t * 5 + k * PI)) * this.go; f.scale.set(0.5 + q * 0.6, max(0.01, s ? q * 1.1 : this.go * 0.7), 1); });
    this.beds.forEach((b, k) => { const to = this.wet > (k + 1) / 5 ? 1 : 0.001; b.v += (to - b.k) * dt * 90 - b.v * dt * 9; b.k += b.v * dt; b.f.scale.setScalar(max(0.001, b.k)); });
    this.drop -= dt; if (near && s && this.drop < 0) { this.drop = 0.09; const side = sin(this.t * 5) > 0 ? -1 : 1, K = this.kind; if (K) this.water.throw(this.x + K.mouth[0], GROUND + K.mouth[1], 2, side < 0 ? rnd(-7, -3) : rnd(0, 3), 7); else this.water.throw(this.x + side * 0.5, GROUND + 1.9, 1, side * rnd(2.5, 5), 6); if (random() < 0.3) w.audio._noise(0.07, 0.04, 2400, 2); }
    for (const p of ps) if (p.mud > 0.3 && abs(p.x - this.x) < 3 && p.y < GROUND + 2.5) p.mud = max(0.3, p.mud - dt * 0.35);          // it rinses, a little
    this.water.update(dt);
  }
  debug() { return { type: 'Sprinkler', x: this.x, wet: +this.wet.toFixed(2), flowers: this.beds.filter((b) => b.k > 0.7).length }; }
}

// ---- the waterwheel -------------------------------------------------------------------
export class Millwheel {
  constructor(scene, level, def) {
    this.def = def; this.x = def.x; this.t = 0; this.a = 0; this.v = 0.5; const g = this.group = new THREE.Group(); g.position.set(def.x, GROUND, -1.9); scene.add(g); if (def.how) { this.kind = MILLS[def.how](g); return; }
    const HUB = 2.75; this.wheel = new THREE.Group(); this.wheel.position.set(0, HUB, 0); g.add(this.wheel); put(this.wheel, 'wheel', 4.9, 0, 0, 0); put(g, 'stand', 4.6, 0, -0.1, 0.35, 0.5, 1, HUB + 0.42);
    put(g, 'chute', 5.2, -2.9, HUB + 2.55, 0.15, 0.5, 0.5);
    // water: strips of card that fall from the end of the chute on to the paddles, one behind another
    const blue = ['#3f9fe0', '#6fbfee', '#a9dcf7'].map((c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })); this.fall = Array.from({ length: 9 }, (_, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.15), blue[k % 3]); g.add(m); return m; });
    this.splash = [-1, 1].map((s) => put(g, 'splash', 2.1, s * 1.1 + 0.2, -0.1, 0.55, 0.5, 1));
  }
  update(dt, w) {
    const near = abs(w.player.x - this.x) < 7, s = w.reduced ? 0 : 1; this.t += dt; this.v += ((near ? 1.3 : 0.6) - this.v) * dt; if (w.toy?.flying && Math.hypot(w.toy.x - this.x, w.toy.y - GROUND - 2.7) < 2.6) this.v = 5;
    if (this.kind) { this.kind.step(dt, this.t, this.v, s, w, near); return; }
    this.a -= this.v * dt * s; this.wheel.rotation.z = this.a;
    this.fall.forEach((m, k) => { const q = s ? (this.t * 1.6 + k / 9) % 1 : k / 9; m.position.set(-0.2 + (k % 3) * 0.26 + q * 0.9, 4.6 - q * q * 2.4, 0.28 + (k % 3) * 0.02); m.rotation.z = 0.5 - q * 0.45; m.scale.y = 0.5 + q * 0.6; });
    this.splash.forEach((o, k) => { const q = 0.82 + 0.16 * sin(this.t * (6 + this.v) + k * 2) * s; o.scale.set(1 + (1 - q) * 0.4, q, 1); });
  }
  debug() { if (this.kind) return { type: 'Millwheel', x: this.x, ...this.kind.debug() }; return { type: 'Millwheel', x: this.x, turned: +(-this.a).toFixed(2) }; }
}
export const BATH = { Mud, CarWash, Bubble, Sprinkler, Millwheel };
