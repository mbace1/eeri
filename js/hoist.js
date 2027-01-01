// EERI — the hoist: the first solid thing in this game that is not a tile.
//
// WHY THAT SENTENCE IS THE WHOLE DESIGN. Every other floor here is a
// character in the grid. Collision is a lookup (`level.solidCell`), the
// meshes are built once per room and never touched again, and nothing in
// `Player` has any concept of standing ON something — entity contact is only
// ever a one-frame impulse (`bounce`, `struck`) after which you are airborne.
// A floor that MOVES can be none of those things, which is why the gizmo kit
// stopped at the tile line on purpose (VERSIONS v14) and why this is the
// expensive item of world 2.
//
// So: an entity, shaped exactly like `robots.js`'s — it takes the room's
// group, adds its own meshes to it, and answers `update(dt)`. Everything it
// makes lives inside that group, or it leaks when the level changes.
//
// The carry itself is NOT here. It is one pass in `Player.update`, after the
// tile pass, reading `level.platforms` — because the player is the only
// thing that can decide it is being carried, and putting that decision in
// two places is how it starts disagreeing with itself.
//
// It moves VERTICALLY ONLY. A lift is what level 6 asks for, and a hoist
// that also slid sideways would have its carry fighting the player's own
// run — a much larger argument, and one nothing needs yet.

import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=140';
import { craftMat, craftBox } from './craft.js?v=140';
import { hayLift } from './fair-events.js?v=140';

const REST = 0.8;            // seconds it stands at the top, and at the bottom

export class Hoist {
  // `def` is the part's own record: { c0, c1, cy0, cy1, period }
  constructor(scene, level, def) {
    this.level = level;
    this.c0 = def.c0; this.c1 = def.c1;
    // `cy1` is the ROW of the deck he steps on to, so the floor of the lift has to
    // come up to the TOP of that row. It stopped one short, everywhere, and every
    // lift in the game ended in a jump.
    this.cy0 = def.cy0; this.cy1 = def.cy1 + 1;
    this.period = def.period || 4;

    // the platform's own frame: x is its centre, y is the TOP surface —
    // the thing the player stands on — so nothing downstream has to add
    // half a thickness to work out where the floor is
    this.hw = (def.c1 - def.c0 + 1) / 2;
    this.x = (def.c0 + def.c1 + 1) / 2;
    this.y = def.cy0;
    this.vy = 0;
    this.t = 0;
    this.scoops = true;            // it comes up under his feet (js/kid.js)

    this.group = new THREE.Group();
    const M = (c) => craftMat(c, 'balsa');
    const w = def.c1 - def.c0 + 1;

    // A LIFT THAT LOOKS LIKE ONE (owner, 2026-12-27: "elevator in tree level doesn't
    // look right"): two posts, a beam across the top with a wheel on it, ropes, and a
    // wooden cage that rides between them. The wheel turns when it moves, and a
    // stone goes down the back as he comes up.
    const top = this.cy1 - def.cy0 + 3.3, shaft = this.shaft = new THREE.Group(); this.cableH = top - 0.42; shaft.position.set(this.x, def.cy0, 0); scene.add(shaft, this.group);
    if (level.world === 'farm') { hayLift(this, w, top); return; }              // the same lift, dressed for the farm (js/fair-events.js)
    const wood = M(mix(PAL.EARTH[3], PAL.CLOUD, 0.35)), dark = M(PAL.EARTH[1]), yel = M(PAL.MACHINE), red = M(PAL.HAZARD);
    const box = (g, a, b, c, m, x, y, z = 0, r = 0) => { const o = craftBox(a, b, c, m); o.position.set(x, y, z); o.rotation.z = r; g.add(o); return o; };
    const rod = (g, r, len, m, x, y, z, ax = 'z') => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), m); o.position.set(x, y, z); if (ax === 'z') o.rotation.x = Math.PI / 2; g.add(o); return o; };
    const px = w / 2 + 0.26;
    for (const s of [-1, 1]) {
      box(shaft, 0.26, top, 0.26, wood, s * px, top / 2, -0.95); box(shaft, 0.62, 0.3, 0.62, dark, s * px, 0.1, -0.95);
      box(shaft, 0.16, 1.05, 0.16, wood, s * (px - 0.34), top - 0.5, -0.93, s * 0.75);
      for (let y = 1.2; y < top - 1; y += 1.6) box(shaft, 0.34, 0.12, 0.3, yel, s * px, y, -0.94);
    }
    box(shaft, w + 1.3, 0.3, 0.34, dark, 0, top, -0.95); box(shaft, w * 0.4, 0.16, 1.1, dark, 0, top + 0.12, -0.5);
    const wheel = this.wheel = new THREE.Group(); wheel.position.set(0, top - 0.42, -0.3); shaft.add(wheel);
    rod(wheel, 0.46, 0.16, red, 0, 0, 0); rod(wheel, 0.34, 0.2, M(PAL.CLOUD), 0, 0, 0); rod(wheel, 0.12, 0.3, yel, 0, 0, 0);
    for (let k = 0; k < 4; k++) box(wheel, 0.09, 0.62, 0.22, red, 0, 0, 0, k * Math.PI / 4);
    // the cage: planks to stand on, a striped edge, low rails with a gap each side
    for (let k = 0, q = Math.round(w / 0.5); k < q; k++) box(this.group, w / q - 0.03, 0.2, 1.5, k % 2 ? wood : M(PAL.EARTH[3]), -w / 2 + (k + 0.5) * w / q, -0.1, 0);
    for (let k = 0, q = Math.round(w / 0.32); k < q; k++) box(this.group, w / q, 0.2, 0.08, k % 2 ? M(PAL.CLOUD) : red, -w / 2 + (k + 0.5) * w / q, -0.12, 0.79);
    box(this.group, w + 0.1, 0.14, 1.3, dark, 0, -0.26, 0);
    for (const s of [-1, 1]) { box(this.group, 0.1, 2.15, 0.1, yel, s * (w / 2 - 0.08), 1.05, -0.62); box(this.group, 0.3, 0.3, 0.4, yel, s * (w / 2 + 0.12), 0.25, -0.75); }
    box(this.group, w, 0.12, 0.12, yel, 0, 2.12, -0.62); box(this.group, w, 0.08, 0.08, yel, 0, 0.85, -0.62);
    this.cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), M(PAL.CLOUD)); this.group.add(this.cable);
    this.stone = new THREE.Group(); shaft.add(this.stone); box(this.stone, 0.5, 0.62, 0.3, M(PAL.STEEL[1]), 0, 0, 0); box(this.stone, 0.54, 0.1, 0.34, yel, 0, 0.14, 0);
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8), M(PAL.CLOUD)); shaft.add(this.rope);

  }

  // where the shaft's head sits, in world y
  get headY() { return this.cy1 + 1.3; }

  update(dt, reduced = false) {
    // A TRIANGLE, not a sine. The hoist has to be READ — you wait for it,
    // and waiting is only fair if the arrival is predictable — and a sine
    // spends most of its time near the ends, which reads as a lift that
    // hesitates. Constant speed with a hard turn is what a real one does.
    //
    // …AND IT WAITS AT BOTH ENDS, like a real one. Level with the floor for one
    // frame is not a door: he could only walk off it by luck.
    const go = this.period / 2, loop = this.period + REST * 2;
    this.t = (this.t + dt) % loop;
    const q = this.t, k = q < REST ? 0 : q < REST + go ? (q - REST) / go : q < REST * 2 + go ? 1 : 1 - (q - REST * 2 - go) / go;
    const wasY = this.y;
    this.y = this.cy0 + (this.cy1 - this.cy0) * k;
    this.vy = dt > 0 ? (this.y - wasY) / dt : 0;

    // reduced motion: park it at the bottom rather than freeze it mid-shaft,
    // where it would be a floor nobody could reach and a level nobody could
    // finish. The game must still be completable with the animation off.
    if (reduced) { this.y = this.cy0; this.vy = 0; }

    this.group.position.set(this.x, this.y, 0);
    const up = this.y - this.cy0, span = Math.max(0.1, this.cableH - up - 2.1), low = this.cableH - 0.7 - up;
    this.cable.scale.y = span; this.cable.position.set(-0.42, 2.12 + span / 2, -0.3);
    this.stone.position.set(0.42, low, -0.3); this.rope.scale.y = Math.max(0.05, this.cableH - low); this.rope.position.set(0.42, (this.cableH + low) / 2, -0.3);
    this.wheel.rotation.z = -up / 0.46;
  }

  // what `Player`'s platform pass reads. `top(x)` takes a column because
  // `js/plank.js` shares this contract and a tipped plank's surface height
  // genuinely depends on where you are standing on it — a hoist's deck does
  // not, so it ignores the argument. Deliberately loose scalars otherwise,
  // the same shape `Robot.landedOn` uses, so the player never learns what
  // kind of thing is carrying it.
  top() { return this.y; }
  overlaps(x, hw) { return Math.abs(x - this.x) < this.hw + hw; }
}
