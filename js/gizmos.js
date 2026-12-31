// GIZMOS — how the things he can USE look.
//
// Playtest: "some unclear things and obstacles." Every one of these worked and
// not one of them said what it was: the trampoline was a white tile with a slit
// in it, shallow water was a teal stripe, a belt was a plate with square crumbs
// on it, and the golden bolt sat in a brown box with its flaps up and looked
// like a bat. The player is six and cannot read yet, so each says it in shape
// and movement, and always in the same colours:
//
//   YELLOW ladder ....... climb it (and nothing else in the set is a yellow ladder)
//   RED sheet + arrow ... it throws you up
//   a black BELT with yellow chevrons ... it carries you that way
//   waves ............... wet: teal you wade, blue you do not
//   the ✦ from the counter, in gold: that is one of the three
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=134';
import { craftMat, craftBox } from './craft.js?v=134';

export const LADDER = '#ffd23c', LADDER_RUNG = '#fff3d0';

const flat = (color, glow = 0.25) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow });
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const card = (shape, depth, mat) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return new THREE.Mesh(g, mat); };

/** a cut-out arrow with a paper edge round it, pointing +y */
export function arrowCard(size = 1, color = '#ffffff', edge = PAL.INK) {
  const at = (k) => poly([[0, .5 + k * .75], [.46 + k * 1.1, .02 - k * .5], [.17 + k * .5, .02 - k * .5], [.17 + k * .5, -.5 - k * .5],
    [-.17 - k * .5, -.5 - k * .5], [-.17 - k * .5, .02 - k * .5], [-.46 - k * 1.1, .02 - k * .5]]);
  const g = new THREE.Group(), back = card(at(0.1), 0.04, flat(edge, 0.1)), front = card(at(0), 0.05, flat(color, 0.35));
  front.position.z = 0.04; g.add(back, front); g.scale.setScalar(size);
  return g;
}

/** A PUDDLE to splash through. It was a strip of waves from edge to edge, and nobody who saw it thought he could walk on it
 *  (the owner): now the ground goes on underneath, and the water lies ON it, with a rim, rings, and a few stones that stick up. */
export function shallow(w) {
  const g = new THREE.Group(), rings = [], TAU = Math.PI * 2;
  const pool = (color, k, y, z0, z1) => {
    const s = new THREE.Shape(), a = w / 2 - 0.3 - k, d = (z1 - z0) / 2 - k, n = 36;
    for (let q = 0; q <= n; q++) { const u = q / n * TAU, e = 1 + 0.05 * Math.sin(u * 5 + 1) + 0.035 * Math.sin(u * 3); s[q ? 'lineTo' : 'moveTo'](Math.sign(Math.cos(u)) * Math.abs(Math.cos(u)) ** 0.6 * a * e, Math.sign(Math.sin(u)) * Math.abs(Math.sin(u)) ** 0.7 * d * e); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), flat(color)); m.rotation.x = -Math.PI / 2; m.position.set(0, y, (z0 + z1) / 2); g.add(m); return m;
  };
  pool('#f3fbfd', 0, 0.045, -2.5, 0.86); pool('#4fbdf0', 0.1, 0.06, -2.5, 0.86); pool('#86dafa', 0.42, 0.075, -2.5, 0.86);
  for (let k = 0; k < Math.max(2, Math.round(w / 2)); k++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 30), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(-w / 2 + 1.2 + k * (w - 2.4) / Math.max(1, Math.round(w / 2) - 1), 0.09, -0.5 - (k % 2) * 0.7); g.add(m); rings.push(m); }
  const stone = craftMat('#b9c4c8', 'card'); for (const [u, z, r] of [[0.16, 0.5, 0.15], [0.34, -1.5, 0.22], [0.63, 0.55, 0.12], [0.86, -1.1, 0.2]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 9), stone); o.scale.set(1.3, 0.75, 1); o.position.set((u - 0.5) * (w - 1), 0.07, z); o.castShadow = true; g.add(o); }
  return { g, live: (t) => rings.forEach((m, i) => { const u = (t * 0.45 + i * 0.37) % 1, r = 0.1 + u * 0.42; m.scale.set(r * 1.5, r, 1); m.material.opacity = 0.85 * (1 - u); }) };
}

/** The trampoline: a red and white sheet on springs, and an arrow saying up. */
export function bouncer(w) {
  const g = new THREE.Group(), n = Math.max(4, Math.round(w * 2)), k = w / n;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * 2 - 1, sag = (1 - u * u) * 0.12, m = craftMat(i % 2 ? '#fff6e8' : PAL.HAZARD, 'felt');
    const top = craftBox(k + 0.01, 0.12, 1.5, m); top.position.set(u * w / 2, -0.06 - sag, 0); g.add(top);
    const lip = new THREE.Mesh(new THREE.CircleGeometry(k / 2, 10, Math.PI, Math.PI), flat(i % 2 ? '#fff6e8' : PAL.HAZARD, 0.2));
    lip.position.set(u * w / 2, -0.10 - sag, 0.78); lip.scale.y = 1.5; g.add(lip);
  }
  const steel = craftMat(PAL.STEEL[3], 'balsa');
  for (let i = 0; i < w; i++) for (let r = 0; r < 4; r++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 5, 12), steel);
    coil.rotation.x = Math.PI / 2 - 0.25; coil.position.set(-w / 2 + i + 0.5, -0.42 - r * 0.13, 0.5); g.add(coil);
  }
  for (const s of [-1, 1]) { const leg = craftBox(0.16, 0.95, 1.5, craftMat(PAL.MACHINE, 'balsa')); leg.position.set(s * (w / 2 - 0.08), -0.5, 0); g.add(leg); }
  const up = arrowCard(1.15, '#ffffff', PAL.HAZARD); up.position.set(0, 1.55, -0.55); g.add(up);
  return { g, live: (t) => { up.position.y = 1.55 + Math.abs(Math.sin(t * 2.6)) * 0.35; } };
}

/** A conveyor belt, let into the ground: a rubber loop round two big yellow drums,
 *  and what is painted on it goes the way you are about to. It was a grey plate with
 *  arrows floating behind it, and the arrows were read as signs, not as a belt. */
export function conveyor(w, dir) {
  const g = new THREE.Group(), R = 0.4, cy = -0.44, half = w / 2 - R - 0.04, D = 1.96, L = half * 4 + Math.PI * 2 * R;
  const rubber = craftMat('#3a3d49', 'felt'), steel = craftMat(PAL.STEEL[1], 'balsa');
  const back = craftBox(w, 0.98, 1.1, craftMat('#241d1a', 'card')); back.position.set(0, -0.53, 0.3); g.add(back);
  // the loop, as one ring of rubber
  const at = (r) => { const s = new THREE.Shape(); s.moveTo(-half, cy - r); s.lineTo(half, cy - r); s.absarc(half, cy, r, -Math.PI / 2, Math.PI / 2); s.lineTo(-half, cy + r); s.absarc(-half, cy, r, Math.PI / 2, Math.PI * 1.5); return s; };
  const ring = at(R); ring.holes.push(at(R - 0.1));
  const loop = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: D, bevelEnabled: false, curveSegments: 14 }), rubber); loop.position.z = -D / 2; g.add(loop);
  // the drums it goes round, and the rollers it runs on
  const spin = [], n = Math.max(0, Math.round(half * 2 / 0.9) - 1);
  const wheel = (x, r, c, z) => {
    const q = new THREE.Group(); q.position.set(x, cy, 0); g.add(q); spin.push([q, r]);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z, 24), craftMat(c, 'balsa')); m.rotation.x = Math.PI / 2; q.add(m);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(r * 1.5, r * 0.26, 0.04), flat(PAL.INK, 0)); b.position.z = z / 2 + 0.01; b.rotation.z = i * Math.PI / 3; q.add(b); }
    const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.3, r * 0.3, z + 0.1, 14), steel); h.rotation.x = Math.PI / 2; q.add(h);
  };
  for (const s of [-1, 1]) wheel(s * half, R - 0.11, LADDER, D - 0.06);
  for (let i = 0; i < n; i++) wheel(-half + (i + 1) * half * 2 / (n + 1), 0.17, PAL.STEEL[3], D - 0.2);
  // the chevrons: painted right across the belt, so they show on its edge and its top
  const count = Math.max(4, Math.round(L / 0.8)), marks = [];
  const vee = poly([[-0.2, 0.78], [0.02, 0.78], [0.26, 0], [0.02, -0.78], [-0.2, -0.78], [0.04, 0]]);
  for (let i = 0; i < count; i++) {
    const q = new THREE.Group(), top = new THREE.Mesh(new THREE.ShapeGeometry(vee), flat(LADDER, 0.45)); top.rotation.x = -Math.PI / 2; top.scale.x = dir; top.position.y = 0.012; q.add(top);
    const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.05), flat(LADDER, 0.45)); cleat.position.set(0, -0.035, D / 2 + 0.01); q.add(cleat);
    g.add(q); marks.push(q);
  }
  const live = (t, speed = 1) => {
    const run = t * 2.6 * speed;
    for (const [q, r] of spin) q.rotation.z = -dir * run / r;
    marks.forEach((q, i) => {
      let s = ((i * L / count + dir * run) % L + L) % L;
      const a = half * 2, b = Math.PI * R;
      if (s < a) { q.position.set(-half + s, cy + R, 0); q.rotation.z = 0; }
      else if (s < a + b) { const u = (s - a) / R; q.position.set(half + Math.sin(u) * R, cy + Math.cos(u) * R, 0); q.rotation.z = -u; }
      else if (s < a * 2 + b) { q.position.set(half - (s - a - b), cy - R, 0); q.rotation.z = Math.PI; }
      else { const u = (s - a * 2 - b) / R; q.position.set(-half - Math.sin(u) * R, cy - Math.cos(u) * R, 0); q.rotation.z = Math.PI - u; }
    });
  };
  live(0);
  return { g, live };
}

/** ✦ — the golden bolt, the same shape the counter shows. */
export function goldStar() {
  const at = (r, q) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? q : r; p.push([Math.sin(a) * d, Math.cos(a) * d]); } return poly(p); };
  const g = new THREE.Group();
  g.add(card(at(0.66, 0.29), 0.1, flat('#fffbe8', 0.5)), card(at(0.54, 0.21), 0.2, flat('#ffc21a', 0.45)));
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 6), flat('#fff0a8', 0.5));
  nut.rotation.x = Math.PI / 2; g.add(nut);
  return g;
}
