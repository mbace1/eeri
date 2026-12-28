// EERI: THE GATE AT THE END OF A WORLD. It was two bare posts and a bar, which read as a
// doorframe somebody had forgotten. So it is a fair's gate: striped posts, a card arch with
// a star in it, and flags on a string, and it is glad when the job is done.
import * as THREE from 'three';
import { PAL } from './palette.js?v=92';
import { craftMat, craftBox, cutMat } from './craft.js?v=92';
import { goldStar } from './gizmos.js?v=92';

// the yard has a painted one: girders, two hooks, and an empty round sign for the star
const DRAWN = { yard: { art: 'gate_yard', w: 6.4, share: 736 / 1056, sign: 0.836 } };

export function buildGate(parent, x, y, world) {
  if (DRAWN[world]) return drawn(parent, x, y, DRAWN[world]);
  const g = new THREE.Group(); g.position.set(x, y, 0); g.name = 'gate'; parent.add(g);
  const red = craftMat(PAL.HAZARD, 'balsa'), white = craftMat(PAL.CLOUD, 'balsa'), W = 1.25, T = 3.3;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 8; k++) { const b = craftBox(0.26, T / 8, 0.26, k % 2 ? white : red); b.position.set(s * W, (k + 0.5) * T / 8, -0.5); g.add(b); }
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), craftMat(PAL.MACHINE, 'felt')); knob.position.set(s * W, T + 0.14, -0.5); g.add(knob);
  }
  const arc = (r0, r1, d, m, z) => {
    const s = new THREE.Shape(), a = 0.16; s.absarc(0, 0, r1, a, Math.PI - a, false); s.absarc(0, 0, r0, Math.PI - a, a, true); s.closePath();
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 28 }), m); o.position.set(0, T - 0.42, z); g.add(o);
  };
  arc(0.86, 1.66, 0.14, craftMat(PAL.MACHINE, 'card'), -0.6); arc(0.96, 1.56, 0.06, craftMat('#fff6e0', 'card'), -0.45);
  const star = goldStar(); star.position.set(0, T + 0.86, -0.24); star.scale.setScalar(1.15); g.add(star);
  // five flags on a string between the posts
  const flags = [], hue = [PAL.HAZARD, PAL.MACHINE, '#3f8fc9', PAL.GREEN, PAL.HAZARD], tri = new THREE.Shape(); tri.moveTo(-0.17, 0); tri.lineTo(0.17, 0); tri.lineTo(0, -0.38); tri.closePath();
  for (let k = 0; k < 5; k++) {
    const u = (k + 0.5) / 5 * 2 - 1, f = new THREE.Mesh(new THREE.ShapeGeometry(tri), craftMat(hue[k], 'felt').clone()); f.material.side = THREE.DoubleSide;
    f.position.set(u * W * 0.94, T - 0.3 - (1 - u * u) * 0.24, -0.4); f.rotation.z = u * 0.2; g.add(f); flags.push(f);
  }
  let t = 0, glad = 0;
  return { update(dt, up) {
    t += dt; glad += ((up ? 1 : 0) - glad) * Math.min(1, dt * 4);
    star.rotation.y = Math.sin(t * 1.3) * 0.35 + glad * t * 2.2; star.position.y = T + 0.86 + Math.abs(Math.sin(t * 5)) * 0.22 * glad;
    flags.forEach((f, k) => { f.rotation.x = Math.sin(t * (2 + glad * 6) + k * 1.3) * (0.12 + glad * 0.35); });
  } };
}

function drawn(parent, x, y, { art, w, share, sign }) {
  const g = new THREE.Group(), h = w * share; g.position.set(x, y, 0); g.name = 'gate'; parent.add(g);
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), cutMat(art, { alphaTest: 0.3 })); o.position.z = -0.75; o.castShadow = true; g.add(o);
  const star = goldStar(), at = h * sign; star.position.set(0, at, -0.5); star.scale.setScalar(0.85); g.add(star);
  let t = 0, glad = 0;
  return { update(dt, up) {
    t += dt; glad += ((up ? 1 : 0) - glad) * Math.min(1, dt * 4);
    star.rotation.y = Math.sin(t * 1.3) * 0.35 + glad * t * 2.2; star.scale.setScalar(0.85 + Math.abs(Math.sin(t * 5)) * 0.2 * glad); g.scale.y = 1 + Math.sin(t * 10) * 0.012 * glad;
  } };
}
