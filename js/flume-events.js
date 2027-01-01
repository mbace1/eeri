// EERI: the log ride (js/flume-parts.js has the way it goes). It drives as the cardboard car does (js/cart-events.js):
// right is faster, left is slower, jump is a hop. What is its own is the channel, the log and the splash.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=144';
import { arrowCard } from './gizmos.js?v=144';
import { Cart } from './cart-events.js?v=144';
import { Drops, FOAM, BLUE, cut } from './world2-events.js?v=144';
import { GROUND } from './parts.js?v=144';
import { flumeAt } from './flume-parts.js?v=144';
import { BOATS } from './wood-kinds.js?v=144';

const { sin, cos, abs, min, max, PI, atan2, hypot, round } = Math, G = GROUND, M = (c, k = 'card') => craftMat(c, k);
const wet = (c) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.22, side: THREE.DoubleSide });

export class Flume extends Cart {
  ground(x) { return flumeAt(this.def, x); }
  hole() { return false; }
  get seatY() { return 0.42; }

  // the log: half a tree, hollow, with its rings showing at both ends and a leaf for a flag
  car(level, g, body) {
    const def = this.def, K = this.look = BOATS[def.how]; if (K) { K.car(this, body); this.wheels = []; this.build(this.group.parent, level); return; } const bark = M('#b8743e', 'balsa'), dark = M('#7a4a2a', 'balsa'), rope = M('#e8432f', 'felt'), wood = M('#e8c08a', 'balsa'), ring = M('#c98a4b', 'balsa'), leaf = M('#6fb84a', 'felt');
    const half = (r, len, m, side) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 28, 1, true, PI, PI), new THREE.MeshLambertMaterial({ color: m, side })); o.rotation.z = PI / 2; o.position.y = 0.66; o.castShadow = true; return o; };
    const shell = half(0.62, 2.7, '#c07c44', THREE.DoubleSide), lining = half(0.5, 2.66, '#f0c890', THREE.DoubleSide); body.add(shell, lining); shell.rotation.x = lining.rotation.x = 0;
    for (const s of [-1, 1]) for (const [r, m, k] of [[0.62, bark, 0], [0.54, wood, 0.012], [0.4, ring, 0.024], [0.33, wood, 0.036], [0.19, ring, 0.048], [0.12, wood, 0.06]]) { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 28, PI, PI), m); o.rotation.y = s * PI / 2; o.position.set(s * (1.35 + k), 0.66, 0); body.add(o); }
    for (const z of [-0.56, 0.56]) { const o = craftBox(2.74, 0.1, 0.14, dark); o.position.set(0, 0.68, z); o.castShadow = true; body.add(o); }
    for (let k = 0; k < 7; k++) { const o = craftBox(0.34 + (k * 0.13) % 0.3, 0.045, 0.03, dark); o.position.set(-1 + k * 0.34, 0.28 + (k * 0.17) % 0.26, 0.58); body.add(o); }
    for (const x of [-0.95, 0.35]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.645, 0.645, 0.2, 28, 1, true, PI, PI), rope); b.rotation.z = PI / 2; b.position.set(x, 0.66, 0); body.add(b); }      // two red bands
    const knot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.3, 18), bark); knot.position.set(0.85, 0.42, 0.62); knot.rotation.x = 1.2; body.add(knot); const eye = new THREE.Mesh(new THREE.CircleGeometry(0.11, 18), wood); eye.position.set(0.85, 0.48, 0.78); body.add(eye);
    const twig = craftBox(0.06, 1.15, 0.06, dark); twig.position.set(-1.18, 1.2, -0.4); twig.rotation.z = 0.1; body.add(twig); this.flag = new THREE.Group(); this.flag.position.set(-1.24, 1.74, -0.4); body.add(this.flag);
    { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.34, 0.38, -0.85, 0.02); s.quadraticCurveTo(-0.4, -0.28, 0, 0); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), leaf); this.flag.add(o); }
    this.wheels = []; this.build(this.group.parent, level);
  }

  build(scene, level) {
    const d = this.def, x0 = d.x - 1.9, x1 = d.end + 0.9, n = round((x1 - x0) * 3), pts = Array.from({ length: n + 1 }, (_, k) => { const x = x0 + (x1 - x0) * k / n; return [x, flumeAt(d, x)]; }), set = this.set = new THREE.Group(); scene.add(set);
    const K = this.look, plank = (K?.plank || ['#d9a866', '#cf9a58']).map((c) => M(c, 'balsa')), beam = M(K?.beam || '#a9713f', 'balsa'), rail = M(K?.rail || '#e2683f'), pale = M('#fff3da');
    // the two sides: boards, one after another, along the way it goes
    for (let k = 0; k < n; k += 3) { const [a, ya] = pts[k], [b, yb] = pts[min(n, k + 3)], L = hypot(b - a, yb - ya) + 0.05, r = atan2(yb - ya, b - a); for (const z of [-0.95, 0.95]) {
      const o = craftBox(L, 0.42, 0.12, plank[(k / 3) % 2]); o.position.set((a + b) / 2 + sin(r) * 0.02, (ya + yb) / 2 - 0.06, z); o.rotation.z = r; o.castShadow = o.receiveShadow = true; set.add(o);
      const t = craftBox(L, 0.09, 0.2, rail); t.position.set((a + b) / 2 - sin(r) * 0.25, (ya + yb) / 2 - 0.06 + cos(r) * 0.25, z); t.rotation.z = r; set.add(t); }
      const f = craftBox(L, 0.08, 1.9, beam); f.position.set((a + b) / 2, (ya + yb) / 2 - 0.2, 0); f.rotation.z = r; f.castShadow = true; set.add(f); }
    // what holds it up: two legs and a cross, behind him and in front of him
    let last = null; for (let x = d.x + 4; x < d.end - 4; x += 3.1) { const y = flumeAt(d, x) - 0.25, h = y - G; if (h < 0.9) { last = null; continue; }
      for (const z of [-0.95, 0.95]) { const o = craftBox(z < 0 ? 0.3 : 0.2, h, 0.2, beam); o.position.set(x, G + h / 2, z); o.castShadow = true; set.add(o); }
      const foot = craftBox(0.5, 0.2, 0.4, pale); foot.position.set(x, G + 0.1, -0.95); set.add(foot);
      if (last) { const [u, v] = last, L = hypot(x - u, h - 0.5), r = atan2(h - 0.5, x - u); for (const s of [1, -1]) { const hh = s > 0 ? h : v, o = craftBox(hypot(x - u, hh - 0.6), 0.13, 0.08, beam); o.position.set((x + u) / 2, G + 0.3 + (hh - 0.6) / 2, -1.02 - (s > 0 ? 0 : 0.05)); o.rotation.z = s * atan2(hh - 0.6, x - u); set.add(o); } void L; void r; } last = [x, h]; }
    // the water in it
    const P = [], I = []; pts.forEach(([x, y], k) => { P.push(x, y + 0.13, -0.88, x, y + 0.13, 0.88); if (k) { const q = k * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); const top = new THREE.Mesh(geo, wet(K?.top || '#6fcbea')); top.receiveShadow = true; set.add(top);
    this.foam = Array.from({ length: round((x1 - x0) / 1.7) }, (_, k) => { const m = new THREE.Mesh(K ? new THREE.SphereGeometry(0.2, 8, 4).scale(1.5, 0.22, 0.8) : new THREE.CapsuleGeometry(0.045, 0.5, 4, 8), wet(K ? K.foam[k % 3] : '#ffffff')); m.userData = { at: k * 1.7, x0, len: x1 - x0 }; m.position.z = [0.3, 0.7, -0.3][k % 3]; set.add(m); return m; });
    this.drops = new Drops(scene, G, 46); if (K) this.drops.list.forEach((d, k) => { d.m.material = wet(K.foam[k % 3]); d.m.geometry = this.leaf ||= new THREE.CircleGeometry(0.17, 6).scale(1, 0.55, 1); });
    // the chain he is pulled up by: links that go round
    this.links = Array.from({ length: 12 }, (_, k) => { const o = craftBox(0.34, 0.1, 0.3, k % 2 ? M('#59636e') : M('#8a96a2')); o.position.z = 0; set.add(o); return o; }); this.chain = 0;
    // the splash at the bottom, two wings of it
    this.wings = [-1, 1].map((s) => { const g = new THREE.Group(); g.visible = false; scene.add(g); [[1, K ? K.wing[0] : FOAM, 0], [0.8, K ? K.wing[1] : BLUE[0], 0.05], [0.55, K ? K.wing[2] : BLUE[1], 0.1]].forEach(([k, c, z]) => { for (const [q, r, u] of [[3.5, 3.5, 0.34], [2.2, 3.4, 0.26], [3.7, 2.6, 0.22]]) if (k === 1) { const o = new THREE.Mesh(new THREE.CircleGeometry(u, 20), M(K ? K.wing[0] : FOAM)); o.position.set(s * q, r, 1.04); g.add(o); } const a = new THREE.Shape(); a.moveTo(0, 0); a.bezierCurveTo(s * 0.6 * k, 2.4 * k, s * 1.7 * k, 3.9 * k, s * 3.5 * k, 3.5 * k); a.bezierCurveTo(s * 2.9 * k, 2.9 * k, s * 2.7 * k, 1.5 * k, s * 2.3 * k, 0); a.closePath(); cut(g, a, c, 1.05 + z); }); return g; }); this.big = 9;
    this.arrow = arrowCard(1.0, '#ff8a1c', '#7a3a0c'); this.arrow.rotation.z = PI; scene.add(this.arrow); void level;
  }

  // a landing stage to get out at
  stop(scene) {
    const g = new THREE.Group(), wood = M('#c98a4b', 'balsa'), red = M('#e2683f'); g.position.set(this.def.end + 1.5, G, 0); scene.add(g); this.tyres = g;
    for (const z of [-0.8, 0.8]) { const p = craftBox(0.26, 0.95, 0.26, wood); p.position.set(0, 0.47, z); p.castShadow = true; g.add(p); const c = craftBox(0.34, 0.16, 0.34, red); c.position.set(0, 0.98, z); g.add(c); }
    const b = craftBox(0.2, 0.3, 1.6, red); b.position.y = 0.5; b.castShadow = true; g.add(b);
  }

  roll(w) { if (this.x < this.top && this.slope(this.x) > 0.2) w.audio.clank(0.4); else w.audio._noise(0.35, 0.07, this.look ? 2400 : 900, 0.6); }
  get top() { return this.def.x + 2 + this.def.high * 1.5; }

  update(dt, w) {
    const d = this.def, p = w.player, was = this.x; if (this.state !== 'ride' && (p.x < d.x - 40 || p.x > d.end + 40)) return;
    super.update(dt, w); const riding = this.state === 'ride', foot = d.end - 6.5, still = w.reduced;
    if (riding && was < foot && this.x >= foot - 0.6 && this.big > 2) {        // down it comes
      this.big = 0; this.splashes = (this.splashes || 0) + 1; if (this.look) { w.audio._noise(0.9, 0.24, 2600, 0.5); w.audio.boing(); } else { w.audio.splash?.(1); w.audio._noise(0.8, 0.26, 700, 0.6); } w.shake(1); this.sv -= 5;
      for (let k = 0; k < (still ? 1 : 3); k++) this.drops.throw(this.x + k - 1, G + 0.6, 14, this.v * 0.35, 11 + k); if (p.mud && !this.look) p.mud = 0;
    }
    this.big += dt; const u = this.big / 0.75, s = u < 1 ? sin(min(1, u * 1.7) * PI / 2) : 0; this.wings.forEach((g, k) => { g.visible = u < 1; if (u < 1) { g.position.set(this.x + (k ? 0.6 : -0.6), G + 0.1 - max(0, u - 0.45) * 5, 0); g.scale.set(0.5 + s * 0.6, max(0.05, s), 1); } });
    // the chain runs while somebody is on it
    if (riding && this.x < this.top || !still) this.chain += dt * (riding ? 2.6 : 0.9); const a = d.x + 2.2, L = d.high * 1.5 - 1.4;
    this.links.forEach((o, k) => { const x = a + ((k / 12 * L + this.chain) % L); o.position.x = x; o.position.y = flumeAt(d, x) + 0.17; o.rotation.z = Math.atan(this.slope(x)); });
    const r = this.arrow; r.visible = this.state === 'wait' && !this.rides && w.mode === 'foot' && abs(p.x - this.x) < 12; r.position.set(this.x, this.y + 2.7 + (still ? 0 : abs(sin(this.t * 3.4)) * 0.3), 0.5);
  }

  debug() { return { ...super.debug(), type: 'Flume', splashes: this.splashes || 0 }; }
}
export const FLUMES = { Flume };
