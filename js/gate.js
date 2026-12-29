// EERI: THE GATE AT THE END OF A WORLD. Every world has its own: a scaffold, a bent pipe, two
// trees, two lamp posts, a barn's beam. The star in the sign is glad when the job is done.
import * as THREE from 'three';
import { cutMat } from './craft.js?v=120';
import { goldStar } from './gizmos.js?v=120';

// painted, each out of what its world is made of, with an empty round sign for the star
// (art-src/tools/build-folk2.py prints these; `sign` is how far up the sign is)
const DRAWN = {
  yard: { art: 'gate_yard', w: 6.4, share: 736 / 1056, sign: 0.836 },
  groundworks: { art: 'gate_groundworks', w: 5.8, share: 960 / 1075, sign: 0.801 },
  pipeworks: { art: 'gate_pipeworks', w: 4.93, share: 960 / 915, sign: 0.799 },
  grove: { art: 'gate_grove', w: 5.42, share: 960 / 1005, sign: 0.818 },
  nightshift: { art: 'gate_nightshift', w: 5.21, share: 960 / 966, sign: 0.723 },
  farm: { art: 'gate_farm', w: 5.43, share: 960 / 1006, sign: 0.779 },
};

export const buildGate = (parent, x, y, world) => drawn(parent, x, y, DRAWN[world] || DRAWN.groundworks);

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
