// EERI: THE JOB BOARD.
//
// In World 1 a machine and its job stand in one picture. From World 2 on they
// are up to nineteen tiles apart, which on an upright phone is another screen:
// a machine with no reason, and then a wall with no answer. A real site has a
// thing for this. Beside the machine stands a board with a PHOTOGRAPH of the
// job on it and an arrow the way it is. No words, and the photograph is of the
// very wall he is about to meet, so he knows it when he sees it.
//
// When the job is done the board gets a green tick, because he will walk past.
import * as THREE from 'three';
import { PAL } from './palette.js?v=135';
import { craftBox, craftMat } from './craft.js?v=135';
import { pinned } from './work-kinds.js?v=135';

// which picture in the strip: by the level's place in the run, and by the machine where a level has two such jobs
const PHOTO = { 3: 0, 5: 0, 6: 1, 7: 2, 8: 3, 9: 4, scissors: 5, '15mixer': 6, '16cranetruck': 7 };
const STRIP = new URL('../assets/2d/job_photos_v4.webp', import.meta.url).href;
let strip = null;
const H = 6.9;       // how high the picture hangs, in tiles over the floor

// `side`: how far along from the machine it stands, toward the job
export function buildBoard(group, i, machineX, jobX, side = 1.5, how = null, kind = '') {
  const pic = PHOTO[how] ?? PHOTO[how ? i : i + kind] ?? PHOTO[i]; if (pic === undefined) return null;
  const g = new THREE.Group();
  g.name = 'job-board';
  const dir = Math.sign(jobX - machineX) || 1;
  // over the machine and ABOVE its prompt, so neither hides the other and all
  // of it is on an upright phone while he stands at the cab
  g.position.set(machineX + dir * side, 4, -0.62);

  for (const x of [-0.95, 0.95]) {
    const post = craftBox(0.2, H, 0.14, craftMat(PAL.MACHINE_DK, 'balsa'));
    post.position.set(x, H / 2, -0.08); g.add(post);
  }
  const card = craftBox(2.7, 2.1, 0.1, craftMat('#fff6e2', 'card'));
  card.position.set(0, H, 0);
  const flat = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  g.add(card);

  strip ||= new THREE.TextureLoader().load(STRIP, (t) => { t.colorSpace = THREE.SRGBColorSpace; });
  const geo = new THREE.PlaneGeometry(2.44, 1.83), uv = geo.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setX(k, (pic + uv.getX(k)) / 8);
  // …and what another kind of machine works on is not in the strip: a small one is pinned up instead
  const own = how && pinned(how); if (own) { own.position.set(0, H, 0.09); own.traverse((o) => { o.castShadow = false; }); g.add(own); flat(geo, new THREE.MeshBasicMaterial({ color: '#bfe3f2' }), 0, H, 0.06); }
  else flat(geo, new THREE.MeshBasicMaterial({ map: strip }), 0, H, 0.06);

  // the arrow is its own piece of card, pinned over the corner
  const arrow = (k) => {
    const s = new THREE.Shape();
    for (const [n, [x, y]] of [[-0.62, 0.2], [0.08, 0.2], [0.08, 0.5], [0.74, 0], [0.08, -0.5], [0.08, -0.2], [-0.62, -0.2]].entries()) {
      s[n ? 'lineTo' : 'moveTo'](x * k * dir, y * k);
    }
    return new THREE.ShapeGeometry(s);
  };
  const lit = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
  const a = [flat(arrow(1.28), lit(PAL.INK), dir * 1.3, H - 0.85, 0.1), flat(arrow(1), lit(PAL.MACHINE), dir * 1.3, H - 0.85, 0.12)];

  const tick = new THREE.Group();
  const t = new THREE.Shape();
  for (const [n, [x, y]] of [[-0.5, 0.02], [-0.3, 0.22], [-0.1, 0], [0.38, 0.52], [0.58, 0.32], [-0.1, -0.4]].entries()) t[n ? 'lineTo' : 'moveTo'](x, y);
  tick.add(new THREE.Mesh(new THREE.CircleGeometry(0.72, 28), lit('#fff6e2')), new THREE.Mesh(new THREE.CircleGeometry(0.63, 28), lit(PAL.GREEN_DK)), new THREE.Mesh(new THREE.ShapeGeometry(t), lit('#fff6e2')));
  tick.children[1].position.z = 0.01; tick.children[2].position.z = 0.02;
  tick.position.set(0, H, 0.14); tick.visible = false;
  g.add(tick);

  group.add(g);
  return { group: g, x: g.position.x, y: 4 + H, done(yes) { tick.visible = yes; for (const m of a) m.visible = !yes; } };
}
