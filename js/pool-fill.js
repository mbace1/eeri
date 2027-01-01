// EERI: THE POOL HE FILLS (2-3). The owner, 2027-01-01: 2-1 already has the pool that is pumped empty, "let's find something else for 2-3".
// The same pump the other way round. The pool is DRY, and too deep to get out of on the far side: a tiled floor, a step and a bath ladder on
// the near side (so falling in costs a hop and nothing else), and a big swim ring asleep on the bottom. Three pulls of the pump: the water goes
// IN, the fish go with it out of their glass tank (js/work-kinds.js), and the ring comes up. It is never away from under his feet: it runs along
// below whoever is over the pool, so he only has to walk.
// It answers to the same calls as js/pieces.js `Flood`: done, passes, remaining, cleared, drain(), water, rect.
import * as THREE from 'three';
import { GROUND, CLIMB_CHAR } from './parts.js?v=144';
import { craftBox, craftMat } from './craft.js?v=144';
const { PI, abs, sin, min, max } = Math, BED = 1, FULL = GROUND - 0.2, HW = 1.35;
const clamp = (v, a, b) => max(a, min(b, v));

export class FillPool {
  constructor(scene, level, rect, passes = 3) {
    this.level = level; this.rect = rect; this.passes = passes; this.done = 0; this.fill = true; this.t = 0; this.v = 0; this.dip = 0; this.dv = 0; this.jet = 0;
    const g = this.group = new THREE.Group(), { c0, c1 } = rect, w = c1 - c0 + 1, cx = (c0 + c1 + 1) / 2; this.cx = cx; this.w = w; scene.add(g);
    const box = (bw, h, dp, m, x, y, z) => { const o = craftBox(bw, h, dp, m); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; };
    // the bath: a tiled floor and a tiled back, with a dark blue line all round where the water will come to
    const tile = craftMat('#bfe6ee', 'card'), line = craftMat('#86c3d6', 'card'), kerb = craftMat('#fff6e0', 'card'), blue = craftMat('#2f7fb8', 'card');
    box(w, GROUND - BED, 0.2, tile, cx, (GROUND + BED) / 2, -0.85); box(w, BED + 0.6, 1.5, tile, cx, (BED - 0.6) / 2, -0.1); box(w, 0.1, 1.54, kerb, cx, BED - 0.045, -0.1);
    for (let y = BED + 0.6; y < GROUND - 0.6; y += 0.6) box(w, 0.045, 0.02, line, cx, y, -0.735); for (let c = c0 + 1; c <= c1; c++) box(0.045, GROUND - BED, 0.02, line, c, (GROUND + BED) / 2, -0.735);
    box(w, 0.2, 0.03, blue, cx, FULL, -0.73); box(w - 0.02, 0.045, 1.52, line, cx, BED - 0.62, -0.1);
    // a step on the near side: one hop on to it, and one out (the far side stays too high from there)
    box(1, 1, 1.5, tile, c0 + 0.5, BED + 0.5, -0.1); box(1, 0.1, 1.54, kerb, c0 + 0.5, BED + 0.955, -0.1);
    // the ladder out: two bent rails and four rungs
    const steel = craftMat('#e9eef2', 'balsa'), lx = c0 + 0.5; for (const s of [-0.3, 0.3]) { box(0.09, GROUND - BED + 0.75, 0.09, steel, lx + s, (GROUND + BED + 0.75) / 2, -0.55); box(0.09, 0.09, 0.3, steel, lx + s, GROUND + 0.72, -0.66); } for (let k = 0; k < 5; k++) box(0.6, 0.1, 0.16, steel, lx, BED + 0.35 + k * 0.6, -0.52);
    // the water, as in `Flood`: sheets of card with waves cut along the top
    this.water = new THREE.Group(); this.sheets = []; g.add(this.water); this.water.position.set(cx, BED, 0); this.water.visible = false;
    for (const [c, z, dy, step, high] of [['#d8f4fa', 0.66, 0.17, 0.84, 0.15], ['#45b4dc', 0.7, 0.05, 0.84, 0.15], ['#d8f4fa', 0.74, -0.38, 1, 0.13], ['#2f8fc4', 0.78, -0.47, 1, 0.13], ['#2272a8', 0.82, -1.05, 1.25, 0.12]]) {
      const s = new THREE.Shape(), n = Math.round(w / step), k = w / n, low = -(FULL - BED) + 0.02; s.moveTo(-w / 2, low); s.lineTo(-w / 2, 0); for (let q = 0; q < n; q++) s.quadraticCurveTo(-w / 2 + (q + 0.5) * k, high * 2, -w / 2 + (q + 1) * k, 0); s.lineTo(w / 2, low); s.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.22 })); m.position.set(0, dy, z); this.water.add(m); this.sheets.push([m, dy]);
    }
    // the ring, and a mat across it to stand on
    const it = this.ring = new THREE.Group(), red = craftMat('#e8432f', 'felt'), white = craftMat('#fff6e4', 'felt'); scene.add(it);
    for (let k = 0; k < 10; k++) { const o = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.29, 14, 9, PI / 5 + 0.01), k % 2 ? white : red); o.rotation.x = PI / 2; o.rotation.z = k * PI / 5; o.scale.y = 1; o.castShadow = o.receiveShadow = true; it.add(o); }
    const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.16, 32), craftMat('#ffd23c', 'felt')); mat.position.y = 0.18; mat.castShadow = mat.receiveShadow = true; it.add(mat); it.scale.z = 0.72;
    this.x = cx; this.y = BED; this.a = c0 + HW; this.b = c1 + 1 - HW; this.place(); const me = this;
    this.deck = { vx: 0, get vy() { return me.v; }, get x() { return me.x; }, get y() { return me.y + 0.3; }, scoops: true, overlaps: (px, hw) => me.done > 0 && abs(px - me.x) < HW + hw, top: () => me.y + 0.3 };      // (main.js puts it with the other floors that are not tiles)
    // what water comes out of the hose
    this.drops = Array.from({ length: 16 }, (_, k) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.15 + (k % 3) * 0.035, 10, 8), craftMat(k % 4 ? '#45b4dc' : '#d8f4fa', 'felt')); o.visible = false; scene.add(o); return o; });
    // …and in the map: a floor, and rungs up the near side
    level.fillRow(c0, c1, 0); level.fillRow(c0, c0, BED); for (let y = BED + 1; y < GROUND; y++) level.fillRow(c0, c0, y, CLIMB_CHAR); level.def.ladders.push(this.lad = { c: c0, cy0: BED + 1, cy1: GROUND - 1 });
  }

  get remaining() { return this.passes - this.done; }
  get cleared() { return this.remaining <= 0; }
  place() { this.ring.position.set(this.x, this.y + this.dip, 0.02); }

  /** one pull of the pump: a third of the water. With the last of it the floor is out of reach, and so is the ladder */
  drain() {
    if (this.cleared) return false; this.done++;
    if (this.cleared) { const { c0, c1 } = this.rect; for (let y = 0; y < GROUND; y++) this.level.clearRow(c0, c1, y); const L = this.level.def.ladders; L.splice(L.indexOf(this.lad), 1); }
    return true;
  }

  /** `w`: player, also (the second one, or null), exc, pumping, audio, reduced */
  step(dt, w) {
    const h = min(dt, 0.04); this.t += h; const to = BED + (FULL - BED) * this.done / this.passes, lvl = this.water.position.y, up = Math.sign(to - lvl) * min(abs(to - lvl), 1.5 * h);
    const s = lvl + up; this.water.position.y = s; this.water.visible = this.done > 0; const k = clamp((s - BED) / (FULL - BED), 0.02, 1); this.water.scale.y = k;
    for (let i = 0; i < this.sheets.length; i++) this.sheets[i][0].position.x = w.reduced ? 0 : sin(this.t * 1.3 + (i >> 1) * 2.1) * 0.07;
    // the ring lies on the bottom till there is water enough, and then it floats; full, its mat is level with the grass
    const y = this.cleared && s >= FULL - 1e-6 ? GROUND - 0.3 : max(BED + 0.29, s - 0.1), was = this.y; this.y += clamp(y - this.y, -2 * h, 2 * h); this.v = h ? (this.y - was) / h : 0;
    const on = (p) => p && p.x > this.rect.c0 - 3 && p.x < this.rect.c1 + 4, who = on(w.player) ? w.player : on(w.also) ? w.also : null, go = this.done ? clamp(who ? who.x : this.a, this.a + (this.y < BED + 1.5 ? 1 : 0), this.b) : this.cx, dx = go - this.x;
    this.x += clamp(dx * min(1, 9 * h), -9 * h, 9 * h);
    const here = [w.player, w.also].some((p) => p && p.carrier === this.deck); if (here && !this.here) { this.dv = -1.6; w.audio.splash?.(0.3); } this.here = here;
    this.dv += (-this.dip * 90 - this.dv * 7) * h; this.dip += this.dv * h; this.ring.rotation.z = w.reduced ? 0 : clamp(-dx * 0.12, -0.12, 0.12) + (this.done ? sin(this.t * 1.7) * 0.025 : 0); this.place();
    // the jet
    this.jet += ((w.pumping ? 1 : 0) - this.jet) * min(1, 8 * h); const on2 = this.jet > 0.15; if (on2) { const T = w.exc.bucketWorld(V), ex = this.rect.c0 + 1.5, n = this.drops.length; this.drops.forEach((o, i) => { const u = (i / n + this.t * 1.7) % 1; o.visible = true; o.position.set(T.x + (ex - T.x) * u, T.y + (s - T.y) * u + sin(u * PI) * 0.9, T.z + (0.3 - T.z) * u); o.scale.setScalar(this.jet * (0.7 + u * 0.5)); }); } else if (this.was2) for (const o of this.drops) o.visible = false; this.was2 = on2;
  }
  update() {}
}
const V = new THREE.Vector3();
