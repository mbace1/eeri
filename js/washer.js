// EERI: THE PRESSURE WASHER, World 2's own ride. The verb is to HOSE THINGS DOWN.
//
// He stands on the water tank behind the cannon. ▲ ▼ tip it, ◀ ▶ drive the
// truck, and the water is always on: a hose with nothing coming out of it is a
// waste of a hose. What it is for is mud (Ducks, below). It comes off lump by
// lump, wherever the water really lands, so he can see himself doing it.
//
// Same rule as the floodlight: close to a lump, the cannon leans toward it by
// itself, a little. A child who is roughly right is right.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=82';
import { craftMat, craftBox } from './craft.js?v=82';
import { bareModel } from './assets.js?v=82';
import { Truck } from './picker.js?v=82';
import { Drops } from './world2-events.js?v=82';

export const HOSE = { up: 0.85, down: -0.8, speed: 0.95, long: 15.5, fall: 0.022 };
const S = 1.2, PIV = [0.3, 2.86], NOSE = 1.15, STEPS = 20, WIDE = 0.34;
const BLUE = '#2f8fc4', DEEP = '#21567f', FOAM = '#e6f8fd', LIGHT = '#7fd0ee';
const M = (c, k = 'balsa') => craftMat(c, k);

// a block with its corners rubbed round, as on the painted machines
function block(g, w, h, d, m, x, y, z = 0, r = 0.06) {
  r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelThickness: r, bevelSize: r, bevelSegments: 3 }); geo.translate(0, 0, -d / 2 + r);
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o;
}
// a round thing lying along x
const drum = (g, r0, r1, len, m, x, y, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 28), m); o.rotation.z = -Math.PI / 2; o.position.set(x, y, z); g.add(o); return o; };

/** The painted cab off the dump truck, and on the back of it a tank, a reel and
 *  a cannon. All in world units: only the borrowed truck is scaled. */
export async function buildWasherModel() {
  const root = new THREE.Group(), nodes = {};
  const joint = (name, x, y, to = root) => { const g = nodes[name] = new THREE.Group(); g.name = name; g.position.set(x, y, 0); to.add(g); return g; };
  const body = joint('body', 0, 0), wheels = joint('wheels', 0, 0);
  joint('beacon', 1.15, 2.1);
  const yel = M(PAL.MACHINE), blue = M(BLUE), deep = M(DEEP), pale = M(PAL.CLOUD), st = M(PAL.STEEL[1]), ink = M(PAL.INK), red = M(PAL.HAZARD);

  const toy = await bareModel('pump');
  if (toy) {
    const part = {}; toy.traverse((o) => { part[o.name] ??= o; });
    part.tipper?.removeFromParent(); toy.scale.setScalar(S); body.add(toy); toy.updateWorldMatrix(true, true);
    for (const k of ['wheelF', 'wheelM', 'wheelR']) if (part[k]) wheels.attach(part[k]);
    if (part.beacon) { nodes.beacon.position.set(0, 0, 0); part.beacon.getWorldPosition(nodes.beacon.position); nodes.beacon.updateWorldMatrix(true, true); nodes.beacon.attach(part.beacon); }
  } else {
    const box = (w, h, d, c, x, y) => { const b = craftBox(w, h, d, M(c)); b.position.set(x, y, 0); body.add(b); };
    box(3.6, 0.5, 1.5, PAL.MACHINE, 0, 0.7); box(1.3, 1.4, 1.7, PAL.HAZARD, 1.25, 1.5);
    for (const x of [-1.1, -0.3, 1.2]) { const w = new THREE.Group(); w.position.set(x, 0.38, 0); wheels.add(w); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.9, 16), ink); t.rotation.x = Math.PI / 2; w.add(t); }
  }

  // THE TANK, lying in two cradles, with a window to see the water through
  const T = [-0.78, 1.42], R = 0.62;
  drum(body, R, R, 2.0, blue, T[0], T[1]);
  for (const s of [-1, 1]) { drum(body, R, R - 0.12, 0.12, deep, T[0] + 1.06, T[1]).scale.y = s; drum(body, R - 0.12, R, 0.12, deep, T[0] - 1.06, T[1]); }
  for (const x of [-0.72, 0.72]) { drum(body, R + 0.05, R + 0.05, 0.16, yel, T[0] + x, T[1]); block(body, 0.28, 0.34, 1.3, deep, T[0] + x, 0.85); }
  block(body, 0.86, 0.44, 0.1, pale, T[0], T[1] + 0.02, R - 0.02, 0.05);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.28), new THREE.MeshBasicMaterial({ color: DEEP })); pane.position.set(T[0], T[1] + 0.02, R + 0.045); body.add(pane);
  const level = nodes.level = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.2).translate(0, 0.1, 0), new THREE.MeshBasicMaterial({ color: LIGHT })); level.position.set(T[0], T[1] - 0.12, R + 0.05); body.add(level);
  // the deck he stands on, and a rail behind him
  block(body, 1.5, 0.1, 1.0, yel, T[0] - 0.25, T[1] + R + 0.05, 0, 0.04);
  for (const z of [-0.42]) { for (const x of [-1.68, -0.4]) block(body, 0.08, 0.75, 0.08, yel, x, T[1] + R + 0.42, z, 0.03); block(body, 1.36, 0.08, 0.08, yel, -1.04, T[1] + R + 0.8, z, 0.03); }

  // THE CANNON: a post, a fork, and a brass-nosed barrel that tips in it
  block(body, 0.3, 1.55, 0.34, deep, PIV[0], PIV[1] - 0.86, 0.1); block(body, 0.55, 0.2, 0.6, yel, PIV[0], PIV[1] - 1.5, 0.1);
  for (const z of [-0.2, 0.4]) block(body, 0.22, 0.5, 0.1, yel, PIV[0], PIV[1] - 0.12, z, 0.04);
  const gun = joint('mast', PIV[0], PIV[1], body), brass = M('#e0a12b', 'card');
  drum(gun, 0.17, 0.15, 1.15, st, 0.14, 0, 0.1); drum(gun, 0.21, 0.21, 0.36, blue, -0.16, 0, 0.1); drum(gun, 0.15, 0.2, 0.2, brass, 0.76, 0, 0.1); drum(gun, 0.21, 0.24, 0.24, brass, 0.96, 0, 0.1); drum(gun, 0.18, 0.18, 0.02, ink, 1.085, 0, 0.1);
  drum(gun, 0.05, 0.05, 0.7, ink, -0.62, 0.02, 0.1); block(gun, 0.09, 0.09, 0.62, red, -0.94, 0.02, 0.1, 0.04);       // the handle he holds
  // the hose: out of the tank, once round the reel, and up into the cannon
  const reel = new THREE.Group(); reel.position.set(0.28, 1.32, 0.66); body.add(reel);
  for (const [r, w, m, z] of [[0.46, 0.06, yel, -0.12], [0.15, 0.36, red, 0.03]]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 26), m); o.rotation.x = Math.PI / 2; o.position.z = z; reel.add(o); }
  const rope = M('#2f9e6b', 'card');
  for (const [r, z] of [[0.3, -0.03], [0.33, 0.06]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 10, 30), rope); o.position.z = z; reel.add(o); }
  const bend = new THREE.CatmullRomCurve3([[0.28, 1.63, 0.7], [-0.12, 1.78, 0.74], [-0.42, 2.25, 0.62], [-0.3, 2.72, 0.42], [0.06, PIV[1], 0.32]].map((p) => new THREE.Vector3(...p)));
  body.add(new THREE.Mesh(new THREE.TubeGeometry(bend, 26, 0.075, 10), rope));
  return { root, nodes };
}

export class Washer extends Truck {
  constructor(level, x, y, asset) {
    super(level, x, y, asset);
    this.hw = 2.0; this.h = 3.9; this.aim = 0.3; this.aimV = 0; this.on = 0; this.want = null; this.wet = true;
    this.mud = [];                       // what there is to wash, nearest first (Ducks keeps it up to date)
    this.hit = null; this.far = 0; this.tick = 0;
    const n = this.n; n.boom = n.mast; this.turn = -0.16;
    n.seat = new THREE.Group(); n.seat.position.set(-1.0, 2.14, 0.05); this.group.add(n.seat); n.step = n.seat;
    this.shadow.scale.set(2.2, 1, 0.8);
    // THE WATER: one ribbon, laid along the arc every frame
    const v = (STEPS + 1) * 2, geo = this.geo = new THREE.BufferGeometry(), uv = new Float32Array(v * 2), ix = [];
    for (let k = 0; k <= STEPS; k++) { uv.set([k / STEPS, 1, k / STEPS, -1], k * 4); if (k < STEPS) { const q = k * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix);
    this.jet = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uL: { value: 1 }, uA: { value: new THREE.Color(FOAM) }, uB: { value: new THREE.Color(LIGHT) }, uC: { value: new THREE.Color('#3ea4d8') } }, side: THREE.DoubleSide, transparent: true, toneMapped: false,
      vertexShader: 'varying vec2 vP; void main() { vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
      // three flat colours with torn edges, like everything else that is cut out here
      fragmentShader: `uniform float uT, uL; uniform vec3 uA, uB, uC; varying vec2 vP; void main() {
        float u = vP.x * uL, w = sin( u * 3.1 - uT * 31.0 ) * 0.09 + sin( u * 7.7 - uT * 53.0 + vP.y * 2.0 ) * 0.07, e = abs( vP.y ) + w;
        if ( e > 0.86 ) discard;
        float s = sin( u * 5.0 - uT * 44.0 + vP.y * 3.0 + sin( u * 1.7 ) * 2.0 );
        gl_FragColor = vec4( e > 0.62 ? uA : s > 0.45 ? uA : e + s * 0.12 > 0.3 ? uB : uC, 1.0 );
        #include <colorspace_fragment>
      }`,
    }));
    this.jet.frustumCulled = false; this.jet.renderOrder = 2.7; this.jet.visible = false; this.jet.userData.noShadow = this.jet.userData.staged = true;
  }

  get perch() { return { x: this.x - 1.0, y: this.y + 2.1 }; }
  /** Where the cannon turns, in the world. */
  lamp() { return { x: this.x + PIV[0], y: this.y + PIV[1] * this.group.scale.y }; }
  get reach() { return HOSE.long - 0.6; }
  /** The water at `u` tiles out. */
  arc(u) { const l = this.lamp(); return { x: l.x + u, y: l.y + Math.tan(this.aim) * u - HOSE.fall * u * u }; }
  /** Is the water going to land on this? `want` is already held up for the fall. */
  lights(px, py, r = 0.45) {
    if (this.on < 0.5) return 0;
    const l = this.lamp(), dx = px - l.x;
    return dx < 0.5 || dx > HOSE.long ? 0 : Math.max(0, 1 - Math.abs(l.y + Math.tan(this.aim) * dx - py) / (r + 0.2));
  }

  doze() {}
  update(dt, controls) {
    this.t += dt; this.manned = !!controls && 'boomUp' in controls;
    this.roll(dt, controls ? controls.drive : 0);
    const l = this.lamp(), tip = this.manned ? (controls.boomUp ? 1 : 0) - (controls.boomDown ? 1 : 0) : 0;
    // the lump that is easiest to get at from how he is holding it now
    let best = 9; this.want = null;
    for (const m of this.mud) {
      const u = m.x - l.x; if (u < 1 || u > HOSE.long) continue;
      const y = m.y + HOSE.fall * u * u, off = Math.abs(Math.atan2(y - l.y, u) - this.aim) + (m.after || 0) * 0.6;
      if (off < best) { best = off; this.want = { x: m.x, y }; }
    }
    if (!this.want && this.mud.length) { const m = this.mud[0], u = Math.max(1, m.x - l.x); this.want = { x: m.x, y: m.y + HOSE.fall * u * u }; }
    this.aimV += (tip * HOSE.speed - this.aimV) * Math.min(1, 10 * dt);
    this.aim += this.aimV * dt;
    // it helps him the last of the way, once he has shown it which way: a nudge and it goes
    this.asked = tip ? 1.1 : Math.max(0, (this.asked || 0) - dt);
    if (this.want && this.manned && !tip) { const d = Math.atan2(this.want.y - l.y, this.want.x - l.x) - this.aim; if (Math.abs(d) < (this.asked ? 0.45 : 0.11)) this.aim += d * Math.min(1, (Math.abs(d) < 0.11 ? 5 : 2.6) * dt); }
    this.aim = Math.max(HOSE.down, Math.min(HOSE.up, this.aim));
    this.on += ((this.manned ? 1 : 0) - this.on) * Math.min(1, 7 * dt);
    this.n.mast.rotation.z = this.aim + (this.manned ? Math.sin(this.t * 47) * 0.008 : 0);
    this.n.level.scale.y = 1 + Math.sin(this.t * 3 + this.x * 2) * 0.12;
    this.animate(dt, this.vx, 0.38, 1.9);
    this.spray(dt);
  }

  // as far as the first thing in the way of it
  spray(dt) {
    const L = this.level, home = this.group.parent, c = Math.cos(this.aim);
    if (home && !this.jet.parent) { home.add(this.jet); this.drops = new Drops(home, 3.2, 46); }
    this.far += ((this.manned ? HOSE.long : 0) - this.far) * Math.min(1, (this.manned ? 5 : 9) * dt);
    const u0 = NOSE * c; let end = Math.max(u0 + 0.2, this.far), what = null;
    for (const m of this.mud) {
      const u = m.x - this.lamp().x; if (u < u0 || u > end + 0.3) continue;
      if (Math.abs(this.arc(u).y - m.y) < m.r + 0.16) { end = u - m.r * 0.3; what = m; }
    }
    for (let u = u0; u < end; u += 0.25) { const p = this.arc(u); if (L.solidCell(Math.floor(p.x), Math.floor(p.y))) { end = u; what = null; break; } if (p.y < 1) { end = u; break; } }
    this.jet.visible = this.on > 0.35 && end > u0 + 0.3;
    this.hit = this.jet.visible && this.manned ? what : null;
    // for this long it has water on it, and so has whatever is beside it: a hose
    // is not a pencil (owner, 2026-12-27: "2nd duck is hard to clean")
    if (this.hit) for (const m of this.mud) if (m === this.hit || Math.hypot(m.x - this.hit.x, m.y - this.hit.y) < 0.95) m.wash = 0.05;
    const at = this.geo.attributes.position;
    for (let k = 0; k <= STEPS; k++) {
      const u = u0 + (end - u0) * k / STEPS, p = this.arc(u), sl = Math.tan(this.aim) - 2 * HOSE.fall * u, q = Math.hypot(1, sl), w = WIDE * (0.45 + 0.75 * Math.min(1, u / 7)) * this.on;
      at.setXYZ(k * 2, p.x - sl / q * w, p.y + w / q, 0.98); at.setXYZ(k * 2 + 1, p.x + sl / q * w, p.y - w / q, 0.98);
    }
    at.needsUpdate = true; const v = this.jet.material.uniforms; v.uT.value = this.t % 60; v.uL.value = end - u0;
    if (this.jet.visible && (this.tick -= dt) < 0) { this.tick = 0.03; const p = this.arc(end - 0.1); this.drops.throw(p.x, p.y, 1, -3.4 * c, 4.5); }
    this.drops?.update(dt);
  }
}

// ---- who is under all that mud ---------------------------------------------------------
// Bath ducks, as big as a car, and nobody can tell. A lump comes off for every
// quarter of a second the water is really on it. When the last one goes the duck
// opens its eyes, shakes itself, comes up, and its back is somewhere to stand.
const LUMPS = [[-0.95, 0.95, 0.5], [-0.62, 1.42, 0.42], [-1.18, 0.42, 0.42], [-0.7, 0.28, 0.56], [0.0, 0.2, 0.58], [0.66, 0.22, 0.56], [0.25, -0.35, 0.6], [1.12, 0.12, 0.42]];
const DIRT = ['#94704a', '#7f5c3a', '#a88258'], NEED = 0.24;

// one splash of mud: a blot with fingers, a smaller paler one on it, and drips
function splat(g, r, m, m2, seed) {
  const blot = (q, h, mat, z, a0) => {
    const s = new THREE.Shape(), N = 40, at = (k) => { const a = k / N * Math.PI * 2, w = 1 + 0.16 * Math.sin(a * 5 + a0) + 0.1 * Math.sin(a * 3 - a0 * 2), low = Math.max(0, -Math.sin(a)) * 0.22 * (Math.sin(a * 9 + a0) > 0 ? 1 : 0); return [Math.cos(a) * q * w * 1.18, Math.sin(a) * q * (w + low)]; };
    s.moveTo(...at(0)); for (let k = 1; k < N; k++) s.lineTo(...at(k)); s.closePath();
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3 }), mat); o.position.z = z; g.add(o);
  };
  blot(r * 0.98, 0.12, m, 0, seed); blot(r * 0.5, 0.05, m2, 0.17, seed + 1);
}

export class Ducks {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.t = 0; this.clean = 0; this.fly = [];
    this.drops = new Drops(scene, 3.2, 40);
    this.list = def.backs.map(([c, top], i) => {
      const x = c + 1, g = new THREE.Group(), it = new THREE.Group(); g.position.set(x, top, -0.42); scene.add(g); g.add(it);
      const parts = this.make(it, i);
      // and the mud, thrown over the lot. Placed by hand: every lump has water it can be reached by
      const mud = this.spots.map(([mx, my, r], k) => {
        const o = new THREE.Group(), m = M(DIRT[(k + i) % 3], 'felt'); o.position.set(mx, my, my > 0.8 ? 0.15 : 0.62);
        splat(o, r, m, M(DIRT[(k + i + 1) % 3], 'felt'), k * 2.3 + i);
        it.add(o); return { o, r, x: x + mx, y: top + my - 0.45, k: 0, off: false, home: o.position.clone() };
      });
      return { c, top, x, g, it, head: parts, mud, up: 0, v: 0, awake: false, wag: 0, seed: i * 1.7 };
    });
    // the pool: thick and brown until the last of them is washed, and then it is a pond
    this.pool = [[0.9, 3.5, '#8d6a48', FOAM], [0.94, 3.4, '#6b4a2f', LIGHT], [1.0, 2.8, '#5c3e27', BLUE], [1.04, 1.9, '#4b3220', DEEP]].map(([z, y, a, b], n) => {
      const s = new THREE.Shape(), x0 = def.c0, x1 = def.c1 + 1, N = Math.round((x1 - x0) / 1.05), w = (x1 - x0) / N;
      s.moveTo(x0, -1); s.lineTo(x0, y); for (let q = 0; q < N; q++) s.quadraticCurveTo(x0 + (q + 0.5) * w, y + (n % 2 ? -0.2 : 0.2), x0 + (q + 1) * w, y); s.lineTo(x1, -1); s.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 5), new THREE.MeshLambertMaterial({ color: a, emissive: a, emissiveIntensity: 0.15, side: THREE.DoubleSide })); m.position.z = z - 0.06; scene.add(m);
      const back = n ? null : m.clone(); if (back) { back.position.set(0, 0.12, -1.3); scene.add(back); }
      return { m, a: new THREE.Color(a), b: new THREE.Color(b) };
    });
  }

  // who is under it all. js/farm-events.js has sheep
  get spots() { return LUMPS; }
  make(it, i) {
    const suit = ['#ffc928', '#ff9ab0', '#8fd3f0'], ink = new THREE.MeshBasicMaterial({ color: PAL.INK }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), bill = M('#f2762a', 'felt');
    const ball = (g, r, sx, sy, sz, m, x, y, z = 0) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); g.add(o); return o; };
    const c0 = suit[i % 3], coat = M(c0, 'felt'), wing = M(mix(c0, PAL.HAZARD, 0.28), 'felt');
    // body, breast, tail, and a flat striped mat across the back: that is the bit to stand on
    ball(it, 1, 1.18, 0.82, 0.86, coat, 0, -0.62); ball(it, 0.72, 1, 0.95, 1, coat, -0.52, -0.5);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.8, 18), coat); tail.position.set(1.1, -0.22, 0); tail.rotation.z = -0.85; it.add(tail);
    const flap = ball(it, 0.56, 1.05, 0.62, 0.3, wing, 0.22, -0.58, 0.72); flap.rotation.z = 0.2;
    for (let k = 0; k < 6; k++) block(it, 0.34, 0.14, 1.2, M(k % 2 ? PAL.CLOUD : '#e2523d', 'felt'), -0.85 + k * 0.34, -0.07, 0.1, 0.04);
    // the head, behind where he walks, looking at whoever is holding the hose
    const head = new THREE.Group(); head.position.set(-0.86, 0.3, -0.5); it.add(head);
    ball(head, 0.6, 1, 1, 0.96, coat, 0, 0.32); ball(head, 0.42, 1, 0.8, 0.9, coat, 0.12, -0.12);
    const beak = new THREE.Group(); beak.position.set(-0.5, 0.26, 0.22); head.add(beak);
    const up = ball(beak, 0.26, 1.35, 0.42, 1, bill, -0.12, 0.05), low = ball(beak, 0.22, 1.2, 0.36, 0.95, bill, -0.08, -0.06);
    const eye = new THREE.Group(); eye.position.set(-0.18, 0.5, 0.5); head.add(eye); ball(eye, 0.13, 1, 1.15, 0.5, ink, 0, 0); ball(eye, 0.045, 1, 1, 0.5, white, -0.035, 0.06, 0.06);
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 10), coat); tuft.position.set(0.1, 0.98, 0); tuft.rotation.z = -0.5; head.add(tuft);
    return { head, low, eye, flap };
  }

  left() { return this.list.find((d) => !d.awake); }

  update(dt, w) {
    this.t += dt; const truck = w.exc?.wet ? w.exc : null;
    if (truck) { truck.mud = []; let n = 0; for (const d of this.list) if (!d.awake) { for (const m of d.mud) if (!m.off) { m.after = n; truck.mud.push(m); } n++; } }
    let todo = 0, all = 0;
    for (const d of this.list) {
      for (const m of d.mud) {
        all++; if (m.off) continue; todo++;
        const wet = m.wash > 0 && w.riding; m.wash = Math.max(0, (m.wash || 0) - dt);
        m.k = wet ? m.k + dt / NEED : m.k;
        m.o.position.copy(m.home); if (wet) { m.o.position.x += Math.sin(this.t * 60) * 0.03; m.o.position.y -= m.k * 0.12; }
        if (m.k < 1) continue;
        // off it comes, and into the pool
        m.off = true; this.level.group?.attach?.(m.o); const p = m.o.getWorldPosition(new THREE.Vector3());
        this.fly.push({ o: m.o, vx: 1.6 + Math.random() * 2, vy: 4 + Math.random() * 2, spin: 3 + Math.random() * 4 });
        w.audio.splat(); this.drops.throw(p.x, p.y, 5, 1, 5); d.wag = 1; d.v -= 0.5;
        if (d.mud.every((q) => q.off)) this.wake(d, w);
      }
      this.lay(d, dt, w);
    }
    for (const f of this.fly) {
      if (!f.o.visible) continue; f.vy -= 20 * dt; f.o.position.x += f.vx * dt; f.o.position.y += f.vy * dt; f.o.rotation.z -= f.spin * dt; f.o.scale.multiplyScalar(Math.exp(-dt * 0.9));
      if (f.o.getWorldPosition(new THREE.Vector3()).y < 3) f.o.visible = false;
    }
    const goal = 1 - todo / all; this.clean += (goal * goal - this.clean) * Math.min(1, dt * 1.6);
    for (const q of this.pool) { q.m.material.color.copy(q.a).lerp(q.b, this.clean); q.m.material.emissive.copy(q.m.material.color); q.m.position.x = Math.sin(this.t * 1.1 + q.m.position.z * 9) * 0.04; }
    this.drops.update(dt);
  }

  wake(d, w) {
    d.awake = true; d.v = w.reduced ? 0 : 3.2; d.wag = 2;
    this.level.fillRow(d.c, d.c + 1, d.top - 1, 'G');
    this.voice(w); w.shake(0.4); w.paper(d.x, d.top + 1, 60, 1); this.drops.throw(d.x, 3.6, 14, 0, 9);
  }

  lay(d, dt, w) {
    const goal = d.awake ? 1 : 0; d.wag = Math.max(0, d.wag - dt * 1.6);
    if (w.reduced) { d.up = goal; d.v = 0; } else { d.v += ((goal - d.up) * 110 - d.v * 11) * dt; d.up += d.v * dt; }
    const on = d.awake && !w.riding && w.grounded && Math.abs(w.x - d.x) < 1.3 && Math.abs(w.y - d.top) < 0.15;
    if (on && !d.on) { d.v = w.reduced ? 0 : -1.4; d.wag = 0.6; this.voice(w, 0.6); } d.on = on;
    const t = this.t + d.seed, still = w.reduced ? 0 : 1;
    d.g.position.y = d.top - 0.45 * (1 - Math.min(1.1, d.up)) + (d.awake && !on ? Math.sin(t * 1.7) * 0.035 * still : 0);
    d.it.rotation.z = (Math.sin(t * 34) * 0.05 * Math.min(1, d.wag) + (d.awake ? 0 : -0.06)) * still;
    this.pose(d, dt, w, on, t, still);
  }

  voice(w, k = 1) { w.audio.squeak(k); }
  pose(d, dt, w, on, t, still) {
    const { head, low, eye, flap } = d.head;
    head.rotation.z = d.awake ? Math.sin(t * 1.3) * 0.05 * still : 0.16; head.position.y = 0.3 + (d.awake ? 0 : -0.12);
    eye.scale.y = d.awake ? ((t * 0.31) % 1 > 0.965 ? 0.12 : 1) : 0.12;
    low.rotation.z = d.awake && d.wag > 0.8 ? 0.35 : 0; flap.rotation.z = 0.2 + (d.awake ? Math.max(0, Math.sin(t * 22)) * 0.5 * Math.min(1, d.wag) : 0);
  }

  debug() { return { type: 'Ducks', awake: this.list.filter((d) => d.awake).length, of: this.list.length, mud: this.list.reduce((n, d) => n + d.mud.filter((m) => !m.off).length, 0) }; }
}
export const WASH = { Ducks };
