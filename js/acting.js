// ACTING — how Eeri moves. Every pose here is made by hand for this game, on the
// model he has always had.
//
// He used to play clips out of a motion library: grown-ups walking, filmed for
// something else, small and even. Playtest: "animations in general very minute".
// A clip also cannot know anything. So this is the other way round:
//
//   · a POSE is a short list of numbers a person can read ("both arms up, knees
//     bent"), written below in degrees and tiles
//   · the game picks the pose from what is really happening to him: how fast he
//     goes, which way he is pushing, how hard he landed, what is near him
//   · every number then chases its pose on a SPRING. That one rule is where the
//     life comes from: arms arrive after the body, a stop rocks, a landing sinks
//     and comes back, and there is no cut between any two moves
//
// Feet are placed on the floor and the legs bend to reach them, so he neither
// slides nor sinks. On a ladder his hands hold the real rungs.
import * as THREE from 'three';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const a = V(), b = V(), c = V(), d = V(), e = V(), q = Q(), pq = Q(), wq = Q();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const RAD = Math.PI / 180, { sin, cos, max, min, abs, PI } = Math;
const clamp = (v, lo = 0, hi = 1) => max(lo, min(hi, v)), smooth = (k) => k * k * (3 - 2 * k);
const mix = (x, y, k) => x + (y - x) * k;

// ---- the numbers in a pose ------------------------------------------------
// Everything is NEAR (toward whoever is watching) or FAR, never left or right,
// so a move looks the same whichever way he faces.
//
//   drop   hips lower than standing (tiles)     shift  hips forward
//   lean   chest forward    twist  near shoulder forward
//   nod    chin down        turn   face to us          tilt  ear to near shoulder
//   pitch  whole body over  yaw    whole body to us    roll  whole body leaning to us
//   a. b.  near and far arm: s swing (0 down, 90 forward, 180 up), o out from the
//          side, e elbow, i hand turned in across the body
//   f. g.  near and far foot on the floor: x forward, y up (tiles), t toe up
//   l. m.  near and far leg in the air: t thigh (90 = forward), k knee
//   air    0 the feet are placed, 1 the legs hang      wide  feet apart
const NAMES = ['drop', 'shift', 'wide', 'lean', 'twist', 'pitch', 'yaw', 'roll', 'nod', 'turn', 'tilt',
  'as', 'ao', 'ae', 'ai', 'bs', 'bo', 'be', 'bi', 'fx', 'fy', 'ft', 'gx', 'gy', 'gt', 'lt', 'lk', 'mt', 'mk', 'air'];
const N = NAMES.length, AT = Object.fromEntries(NAMES.map((n, i) => [n, i]));
const STAND = { drop: 0.03, wide: 0.03, turn: 20, nod: -4, as: -2, ao: 24, ae: 20, ai: 8, bs: 4, bo: 24, be: 20, bi: 8, fx: 0.04, gx: -0.05, lt: 10, lk: 15, mt: -5, mk: 15 };
const P = (o) => ({ ...STAND, ...o });
// how quickly each part answers: feet at once, hips soon, arms after, head last
const PART = [['drop shift wide', 30, 0.5], ['lean twist pitch yaw roll', 24, 0.62], ['nod turn tilt', 19, 0.6],
  ['as ao ae ai bs bo be bi', 25, 0.55], ['fx fy ft gx gy gt', 60, 1], ['lt lk mt mk', 28, 0.7], ['air', 45, 1]];
const W = new Float32Array(N), D = new Float32Array(N);
for (const [names, w, z] of PART) for (const n of names.split(' ')) { W[AT[n]] = w; D[AT[n]] = z; }

// ---- the poses ------------------------------------------------------------
// In the air: going up, hanging, coming down. He is somewhere between two of
// them by how fast he is rising, so the shape always belongs to the moment.
const AIR = {
  // running: a leap. Knee up, one fist up
  leap: [P({ air: 1, lean: 14, twist: -14, nod: -10, as: -62, ao: 30, ae: 20, bs: 158, bo: 12, be: 12, lt: 78, lk: 78, mt: -48, mk: 34 }),
    P({ air: 1, lean: 10, nod: -4, as: -20, ao: 72, ae: 12, bs: 100, bo: 50, be: 18, lt: 72, lk: 58, mt: -52, mk: 62 }),
    P({ air: 1, lean: 4, yaw: 14, nod: 12, as: -84, ao: 40, ae: 10, bs: 96, bo: 40, be: 14, lt: 46, lk: 20, mt: 2, mk: 34 })],
  // …the next one off the other foot
  other: [P({ air: 1, lean: 14, twist: 14, nod: -10, as: 158, ao: 12, ae: 12, bs: -62, bo: 30, be: 20, lt: -48, lk: 34, mt: 78, mk: 78 }),
    P({ air: 1, lean: 10, nod: -4, as: 100, ao: 50, ae: 18, bs: -20, bo: 72, be: 12, lt: -52, lk: 62, mt: 72, mk: 58 }),
    P({ air: 1, lean: 4, yaw: 14, nod: 12, as: 88, ao: 40, ae: 10, bs: -84, bo: 50, be: 10, lt: 2, lk: 34, mt: 46, mk: 20 })],
  // from standing: straight up, both arms, heels to his bottom at the top
  hop: [P({ air: 1, lean: -4, yaw: 44, nod: -14, turn: 10, as: 40, ao: 128, ae: 6, bs: 40, bo: 128, be: 6, lt: 2, lk: 6, mt: -10, mk: 10 }),
    P({ air: 1, lean: 4, yaw: 44, nod: -4, turn: 10, as: 20, ao: 98, ae: 10, bs: 20, bo: 98, be: 10, lt: 46, lk: 92, mt: 30, mk: 84, wide: 0.06 }),
    P({ air: 1, lean: 6, yaw: 36, nod: 16, turn: 6, as: 20, ao: 118, ae: 14, bs: 20, bo: 118, be: 14, lt: 26, lk: 22, mt: 10, mk: 22, wide: 0.05 })],
  // thrown high: a star, all of him
  star: [P({ air: 1, lean: -8, yaw: 54, nod: -18, turn: 6, as: 40, ao: 146, ae: 2, bs: 40, bo: 146, be: 2, lt: -6, lk: 4, mt: -12, mk: 6 }),
    P({ air: 1, lean: -6, yaw: 60, nod: -6, turn: 6, as: 10, ao: 104, ae: 2, bs: 10, bo: 104, be: 2, lt: 4, lk: 4, mt: -4, mk: 4, wide: 0.24 }),
    P({ air: 1, lean: 6, yaw: 36, nod: 16, turn: 6, as: 20, ao: 118, ae: 14, bs: 20, bo: 118, be: 14, lt: 26, lk: 22, mt: 10, mk: 22, wide: 0.05 })],
};
const TUCK = P({ air: 1, lean: 34, nod: 26, as: 62, ao: 16, ae: 62, ai: 20, bs: 62, bo: 16, be: 62, bi: 20, lt: 104, lk: 112, mt: 96, mk: 108 });
const OUCH = P({ air: 1, lean: -26, pitch: -24, nod: 26, as: 74, ao: 46, ae: 12, bs: 92, bo: 40, be: 10, lt: 72, lk: 18, mt: 52, mk: 26 });
const DUCK = P({ drop: 0.27, wide: 0.07, shift: -0.05, lean: 44, nod: -22, turn: 16, as: 128, ao: 40, ae: 96, ai: 74, bs: 128, bo: 40, be: 96, bi: 74, fx: 0.08, gx: -0.08 });
const PUSH = P({ drop: 0.05, shift: 0.02, lean: 34, nod: -6, turn: 4, as: 98, ao: 6, ae: 8, bs: 90, bo: 6, be: 8, fx: 0.02, gx: -0.2, gt: -30 });
const CRASH = P({ drop: 0.16, wide: 0.07, lean: 44, nod: -20, as: 40, ao: 62, ae: 6, bs: 30, bo: 62, be: 6, fx: 0.12, gx: -0.1 });
const SAFE = P({ drop: 0.08, wide: 0.05, lean: 14, nod: -4, as: 62, ao: 58, ae: 24, bs: 62, bo: 58, be: 24, fx: 0.1, gx: -0.09 });
const SCARED = P({ yaw: 20, drop: 0.16, shift: -0.05, lean: -14, nod: 10, turn: 0, as: 100, ao: 14, ae: 74, ai: 30, bs: 92, bo: 14, be: 84, bi: 30, fx: 0.06, gx: -0.12 });
const SEAT = P({ air: 1, drop: 0, lean: 6, nod: 0, turn: 10, as: 52, ao: 14, ae: 42, bs: 58, bo: 14, be: 42, lt: 84, lk: 62, mt: 76, mk: 66 });
// on the seat of his trousers: leaning back, boots up in front, arms out
const SLIDING = P({ air: 1, drop: 0.36, lean: -20, nod: 8, turn: 26, yaw: 10, as: 34, ao: 78, ae: 14, bs: 24, bo: 84, be: 14, lt: 96, lk: 18, mt: 82, mk: 26 });
const REACH = P({ air: 1, lean: 12, nod: -18, as: 156, ao: 12, ae: 6, bs: 146, bo: 12, be: 10, lt: 92, lk: 84, mt: 10, mk: 46 });

// ---- the acts -------------------------------------------------------------
// Moments with a beginning and an end: [seconds, what changes]. `top` ones use
// his arms and head only, so he can do them running or in the air.
const FIST = { yaw: 40, nod: -14, turn: 14, tilt: -8, as: 30, ao: 146, ae: 2, ai: 0 }, WIND = { lean: 14, nod: 10, as: 40, ao: 14, ae: 120, bs: 30, be: 100 };
const HOLD_UP = { yaw: 52, nod: -18, turn: 10, lean: -10, as: 24, ao: 148, ae: 2, ai: -14, bs: 24, bo: 148, be: 2, bi: -14 };
const ACTS = {
  // two fingers in his mouth: a big breath, and out
  // found one of the three: both hands over his head, look what I've got
  treasure: { top: true, run: true, k: [[0, { lean: 20, nod: 16, as: 40, ao: 10, ae: 60, bs: 40, bo: 10, be: 60 }], [0.12, HOLD_UP], [1.05, null]] },
  // a ball, overarm
  toss: { top: true, k: [[0, { lean: -20, twist: -24, nod: -8, as: 60, ao: 40, ae: 10, bs: 200, bo: 14, be: 70 }], [0.07, { lean: 26, twist: 26, nod: 4, as: -50, ao: 34, ae: 30, bs: 78, bo: 4, be: 2 }], [0.34, null]] },
  fist: { top: true, run: true, k: [[0, WIND], [0.12, FIST], [0.3, { ...FIST, ao: 104, ae: 70, ai: -40 }], [0.4, FIST], [0.68, null]] },
  // Ⓐ in the cab: he pulls the cord, twice
  horn: { top: true, k: [[0, { bs: 164, bo: 8, be: 4, nod: -16 }], [0.12, { bs: 140, bo: 8, be: 60, nod: 8, lean: 14 }], [0.24, { bs: 164, bo: 8, be: 4, nod: -16 }], [0.36, { bs: 140, bo: 8, be: 60, nod: 8, lean: 14 }], [0.56, null]] },
  // "hello!", to us
  wave: { k: [[0, { yaw: 50, turn: 10, tilt: 8, lean: -4, as: 20, ao: 120, ae: 6, ai: 0, bs: -6, bo: 26 }],
    ...[0, 1, 2, 3, 4].map((i) => [0.2 + i * 0.19, { yaw: 50, turn: 10, tilt: i % 2 ? 12 : -6, lean: -4, drop: i % 2 ? 0.05 : 0, as: 16, ao: i % 2 ? 112 : 142, ae: 6, ai: i % 2 ? -4 : -30, bs: -6, bo: 26 }]), [1.25, null]] },
  // standing about: things a boy does with a minute to himself
  stretch: { k: [[0, { drop: 0.08, lean: 14, nod: 16, as: 30, ae: 80, bs: 30, be: 80 }], [0.3, { drop: -0.03, lean: -16, nod: -26, tilt: 10, roll: 6, yaw: 40, as: 30, ao: 150, ae: 4, bs: 30, bo: 150, be: 4, ft: -20, gt: -20, fy: 0.03, gy: 0.03 }], [1.1, { drop: 0.07, lean: 12, nod: 14, as: 30, ao: 40, bs: 30, bo: 40 }], [1.4, null]] },
  // a hand over his eyes, one way and then the other
  peek: { k: [[0, { lean: 16, drop: 0.05, nod: -6, turn: -6, as: 140, ao: 38, ae: 76, ai: 62, bs: -14, bo: 30, fx: 0.1, gx: -0.1 }], [0.9, { lean: 6, drop: 0.03, nod: -8, turn: 78, twist: -20, yaw: 24, as: 140, ao: 38, ae: 76, ai: 62, bs: -14, bo: 30 }], [1.8, null]] },
  // a pebble: back swing, kick, watch it go
  kick: { k: [[0, { drop: 0.05, lean: 14, nod: 24, as: 34, ao: 34, bs: -34, bo: 34, fx: -0.18, fy: 0.1, ft: -40, gx: 0 }], [0.3, { drop: 0.02, lean: -18, nod: 2, as: -44, ao: 40, bs: 60, bo: 40, fx: 0.32, fy: 0.16, ft: 20, gx: 0 }], [0.48, { lean: 4, nod: -4, as: 10, bs: 12, gx: 0 }], [1.2, null]] },
  // cannot wait: two hops on the spot
  hops: { k: [0, 1, 2].flatMap((i) => [[i * 0.34, { drop: 0.13, lean: 14, yaw: 20, as: -30, ao: 30, ae: 40, bs: -30, bo: 30, be: 40 }], [i * 0.34 + 0.1, { drop: -0.16, fy: 0.16, gy: 0.16, ft: -30, gt: -30, lean: -4, yaw: 44, nod: -10, turn: 10, as: 20, ao: 132, ae: 8, bs: 20, bo: 132, be: 8 }], [i * 0.34 + 0.24, { drop: 0.03, yaw: 44, as: 20, ao: 100, bs: 20, bo: 100 }]]).concat([[1.05, null]]) },
  // pokes at something on the ground
  poke: { k: [[0, { drop: 0.17, wide: 0.05, shift: -0.02, lean: 50, nod: 16, turn: 10, as: 60, ao: 6, ae: 10, bs: 30, bo: 20, be: 80, fx: 0.08, gx: -0.08 }], ...[0, 1, 2, 3].map((i) => [0.35 + i * 0.16, { drop: 0.17, wide: 0.05, shift: -0.02, lean: i % 2 ? 50 : 58, nod: 16, turn: 10, tilt: i > 1 ? 14 : 0, as: i % 2 ? 66 : 46, ao: 6, ae: 6, bs: 30, bo: 20, be: 80, fx: 0.08, gx: -0.08 }]), [1.1, { drop: 0.17, wide: 0.05, lean: 34, nod: -16, turn: 40, tilt: -10, as: 40, ae: 70, bs: 40, be: 70, fx: 0.08, gx: -0.08 }], [1.6, null]] },
  // his cap, back on straight
  cap: { top: true, k: [[0, { yaw: 44, nod: 12, as: 30, ao: 116, ae: 30, ai: -40, bs: 30, bo: 116, be: 30, bi: -40 }], ...[0, 1, 2].map((i) => [0.3 + i * 0.13, { yaw: 44, nod: i % 2 ? 10 : -8, tilt: i % 2 ? -11 : 11, as: 30, ao: 122, ae: 30, ai: -42, bs: 30, bo: 122, be: 30, bi: -42 }]), [0.85, null]] },
  // shakes the stars out of his head
  shake: { top: true, k: [0, 1, 2, 3].map((i) => [i * 0.1, { nod: 12, turn: i % 2 ? 40 : -30, as: 20, ao: 40, bs: 20, bo: 40 }]).concat([[0.42, null]]) },
  // a digger, done with one arm: out, down, a good big scoop, up, round and tip it
  scoop: { k: [[0, { yaw: 30, drop: 0.04, lean: -8, as: 104, ao: 14, ae: 4, bs: 30, bo: 30, be: 90, nod: 0 }], [0.45, { yaw: 24, drop: 0.13, lean: 34, nod: 10, as: 72, ao: 10, ae: 2, bs: -30, bo: 30, be: 60, fx: 0.1, gx: -0.1 }], [0.85, { yaw: 24, drop: 0.17, lean: 40, nod: 14, as: 20, ao: 10, ae: 80, bs: -40, bo: 30, be: 60, fx: 0.1, gx: -0.1 }],
    [1.25, { yaw: 34, drop: 0.02, lean: -14, nod: -10, as: 96, ao: 14, ae: 70, bs: 20, bo: 34, be: 80 }], [1.75, { yaw: 74, drop: 0.02, lean: -6, nod: 2, as: 96, ao: 60, ae: 60, bs: 20, bo: 34, be: 80 }], [2.1, { yaw: 74, drop: 0.05, lean: 10, nod: 12, as: 100, ao: 64, ae: 0, bs: 20, bo: 34, be: 80 }], [2.6, null]] },
  // side to side, and the arms go with it
  dance: { k: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const u = i % 2, up = i > 3; return [i * 0.26, { yaw: 52, turn: 10, drop: u ? 0.09 : 0.03, roll: u ? 9 : -9, tilt: u ? -12 : 12, lean: -2, nod: -8, wide: 0.05, as: 20, ao: up ? (u ? 150 : 100) : u ? 84 : 30, ae: up ? 20 : 70, ai: u ? -50 : 20, bs: 20, bo: up ? (u ? 100 : 150) : u ? 30 : 84, be: up ? 20 : 70, bi: u ? 20 : -50, fy: u ? 0.05 : 0, gy: u ? 0 : 0.05 }]; }).concat([[2.1, { yaw: 56, turn: 8, nod: -14, drop: 0.02, as: 24, ao: 140, ae: 4, bs: 24, bo: 60, be: 90, bi: 60 }], [2.7, null]]) },
  // hands up, on what the two of them have done: back, up… smack
  five: { k: [[0, { yaw: 0, drop: 0.07, lean: -14, twist: -18, nod: -4, turn: 8, as: -40, ao: 24, ae: 50, bs: 20, bo: 24, be: 60 }], [0.26, { yaw: 4, drop: -0.03, lean: 14, twist: 22, nod: -14, turn: 8, as: 142, ao: 6, ae: 2, ai: 0, bs: -30, bo: 30, be: 40, ft: -14, gt: -22 }], [0.56, { yaw: 20, drop: 0.06, lean: -8, twist: -6, nod: -8, turn: 20, as: 120, ao: 40, ae: 60, bs: 30, bo: 40, be: 80 }], [0.72, { yaw: 40, drop: -0.02, lean: -6, nod: -12, turn: 14, as: 30, ao: 140, ae: 10, bs: 30, bo: 60, be: 90 }], [1.05, null]] },
  // hooray, whoever did it. He can do it running
  cheer: { top: true, run: true, k: [0, 1, 2, 3].map((i) => [i * 0.16, { yaw: 36, turn: 12, nod: i % 2 ? -4 : -16, tilt: i % 2 ? 8 : -8, as: 30, ao: i % 2 ? 118 : 156, ae: i % 2 ? 50 : 2, ai: 0, bs: 30, bo: i % 2 ? 118 : 156, be: i % 2 ? 50 : 2, bi: 0 }]).concat([[0.7, null]]) },
  // oh no: both hands to his face
  gasp: { top: true, k: [[0, { lean: -10, nod: -6, as: 96, ao: 22, ae: 112, ai: 34, bs: 96, bo: 22, be: 112, bi: 34 }], [0.85, null]] },
  // he has woken with a jump
  start: { k: [[0, { drop: -0.12, fy: 0.12, gy: 0.12, lean: -18, nod: -18, as: 110, ao: 70, ae: 10, bs: 110, bo: 70, be: 10 }], [0.16, { drop: 0.08, lean: 6 }], [0.34, null]] },
};
// each of them has their own ways of standing about: he is a digger, she dances
export const IDLES = { eeri: ['stretch', 'peek', 'kick', 'hops', 'poke', 'cap', 'wave', 'scoop', 'scoop'], ade: ['stretch', 'peek', 'hops', 'poke', 'cap', 'wave', 'dance', 'dance'] };

// ---- the rungs level.js draws: two to a tile, at .2 and .7 ------------------
export const RUNG = { step: 0.5, at: 0.2, z: 0.45 };
const HOLD = 0.6;                       // how much of a reach is spent holding on
/** Height above his feet of a hand or foot that holds rungs, `top` at its highest. */
export function grip(y, off, top, lag = 0) {
  const u = y + off - lag, n = Math.floor(u), f = u - n;
  const go = f > HOLD ? smooth((f - HOLD) / (1 - HOLD)) : 0;
  return { rel: n + go - off + top - y, lift: go * (1 - go) * 4 };
}

const BONES = ['Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head',
  ...['Left', 'Right'].flatMap((s) => ['Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map((n) => s + n))];
const BIG = 1.08;                       // the size he always is (the clips had two)

export class Actor {
  /** Can this model be acted with? Anything without his bones keeps its own clips. */
  static fits(root) { const has = new Set(); root.traverse((o) => o.isBone && has.add(o.name)); return BONES.every((n) => has.has(n)); }

  constructor(root, still = false) {
    this.root = root; this.still = still; this.b = {}; this.base = root.scale.x || 1;
    root.traverse((o) => { if (o.isBone) this.b[o.name] = o; });
    // the pose he was modelled in, straight and even: every move starts from it
    root.updateWorldMatrix(true, true);
    const M4 = () => new THREE.Matrix4(), inRoot = M4().copy(root.matrixWorld).invert();
    root.traverse((o) => { if (o.isSkinnedMesh) this.skel = this.skel || o.skeleton; });
    const thigh = () => { root.updateWorldMatrix(true, true); return this.pos('LeftUpLeg', a).distanceTo(this.pos('LeftLeg', b)); }, was = thigh();
    const at = new Map(this.skel.bones.map((o, i) => [o, M4().copy(this.skel.boneInverses[i]).invert()]));
    for (const [o, m] of at) {
      const up = at.get(o.parent) || inRoot.clone().multiply(o.parent.matrixWorld);
      up.clone().invert().multiply(m).decompose(o.position, o.quaternion, o.scale);
    }
    this.b.Hips.scale.multiplyScalar(was / thigh());     // …at the size he is worn
    this.list = Object.values(this.b);
    this.bind = this.list.map((o) => ({ q: o.quaternion.clone(), p: o.position.clone() }));
    root.scale.setScalar(this.base * BIG);
    root.updateWorldMatrix(true, true);
    const o = root.getWorldPosition(V()), p = (n) => this.pos(n, V()).sub(o);
    // his own measurements, off the model, so another model needs none of this edited
    // the sole of his boot, off the mesh: the toe bone is well inside it
    let low = 1e9; root.traverse((n) => { if (n.isSkinnedMesh) { n.geometry.computeBoundingBox(); low = min(low, n.geometry.boundingBox.min.y); } });
    const at0 = (n) => V().setFromMatrixPosition(at.get(this.b[n])), unit = thigh() / at0('LeftUpLeg').distanceTo(at0('LeftLeg'));
    const floor = p('LeftToeBase').y - (at0('LeftToeBase').y - low) * unit - 0.02;          // …and the ink under it
    this.m = { hip: p('Hips').y - floor, hipX: abs(p('LeftUpLeg').x - p('RightUpLeg').x) / 2, ankle: p('LeftFoot').y - floor,
      toe: Math.atan2(p('LeftToeBase').y - p('LeftFoot').y, p('LeftToeBase').z - p('LeftFoot').z) };
    this.x = new Float32Array(N); this.v = new Float32Array(N); this.to = new Float32Array(N);
    this.aim_(STAND); this.x.set(this.to);
    this.last = 0; this.now = 0; this.phase = 0; this.mode = 'idle'; this.since = 0; this.full = 0;
    this.act = null; this.flip = null; this.sq = 0; this.sqv = 0; this.air = AIR.hop; this.jumps = 0; this.climbW = 0;
    this.still4 = 0; this.nextIdle = 4; this.lastIdle = ''; this.name = 'idle';
  }

  /** Do a moment. It wins over whatever he is doing until it is over. */
  play(name) { const k = ACTS[name]; if (k) { this.act = { name, k: k.k, top: k.top, run: k.run, at: this.now }; if (name !== 'cap') this.still4 = 0; } }
  /** Over he goes. turns < 0 is backwards. */
  roll(turns, dur) { if (!this.still) this.flip = { t: 0, dur, turns }; }
  /** Push him with a number: + is squashed, − is stretched. */
  thump(k) { this.sqv -= k * 7; this.v[AT.drop] += k * 5; }

  // ---- what the game tells him -------------------------------------------
  jumped(run, spin) {
    this.thump(-0.32);
    this.jumps = run && this.now - (this.landedAt ?? -9) < 0.3 ? this.jumps + 1 : 0;
    this.air = run ? (this.jumps % 2 ? AIR.other : AIR.leap) : AIR.hop;
    // three in a row at a run and the third goes over: nothing asks for it
    if (run && this.jumps % 3 === 2) { this.air = AIR.leap; this.roll(1, 0.5); }
    if (spin) this.roll(1, 0.45);
  }
  bounced() { this.thump(-0.4); this.air = AIR.hop; this.roll(1, 0.46); }
  flung() { this.thump(-0.55); this.air = AIR.star; this.roll(2, 0.85); }
  landed(vy) { this.landedAt = this.now; this.flip = null; this.air = AIR.leap; this.thump(clamp((vy - 3) / 14) * 0.62); this.hard = vy; }
  hurt() { this.hurtT = 0.62; this.act = null; this.flip = null; this.thump(0.3); }

  aim_(p, w = 1, keys = NAMES) { for (const n of keys) { if (p[n] === undefined && w < 1) continue; const i = AT[n], v = p[n] ?? 0; this.to[i] = w === 1 ? v : mix(this.to[i], v, w); } }

  // ---- which pose ----------------------------------------------------------
  choose(state, t, speed, at, dt) {
    const s = (at.vx ?? speed) * (at.face ?? 1), ax = (at.ax ?? 0) * (at.face ?? 1);
    let snap = 1, pose = null;
    this.hurtT = max(0, (this.hurtT || 0) - dt);
    const since = this.since;
    if (state === 'climb') pose = P({ air: 0, lean: 4, nod: -20 + 8 * sin(at.y * 6.28), turn: 0, roll: 5 * cos((at.y ?? 0) * 6.28) });
    else if (state === 'mount') pose = REACH;
    else if (state === 'hang') {                                 // both hands on the bar, boots kicking (js/zip-events.js)
      const z = t * 5, k = this.still ? 0 : 1;
      pose = P({ air: 1, lean: 4, nod: -14, turn: 8, as: 172, ao: 10, ae: 6, bs: 168, bo: 10, be: 8, lt: 34 + 16 * k * sin(z), lk: 30 + 10 * k * cos(z), mt: 12 - 16 * k * sin(z), mk: 38 - 12 * k * cos(z), yaw: 18 });
    } else if (state === 'ride') {
      // hands on the levers, and the levers are what the machine is really doing
      const lv = at.lever ?? 0, go = at.drive ?? 0, buzz = this.still ? 0 : sin(t * 34) * 0.006;
      pose = { ...SEAT, drop: buzz * 2, lean: SEAT.lean + go * 9 - lv * 5, as: SEAT.as + go * 22, ae: SEAT.ae - go * 14, bs: SEAT.bs - lv * 24, be: SEAT.be + lv * 26,
        nod: lv < 0 ? 12 : lv > 0 ? -16 : 2 * sin(t * 1.3), turn: 10 + 14 * sin(t * 0.7), roll: go * 2 * sin(t * 9), lk: SEAT.lk + 10 * sin(t * 3), mk: SEAT.mk - 10 * sin(t * 3) };
    } else if (state === 'slide') {
      const z = t * 17, k = this.still ? 0 : clamp(speed / 9); pose = { ...SLIDING, ao: 78 + 14 * k * sin(z * 0.6), bo: 84 - 14 * k * sin(z * 0.6), lt: 96 + 7 * k * sin(z), mt: 82 - 7 * k * sin(z), lean: -20 - 8 * k };
    } else if (this.hurtT > 0) { pose = { ...OUCH }; pose.lt += 22 * sin(t * 26); pose.mt -= 22 * sin(t * 26); }
    else if (state === 'air' || state === 'dismount') {
      const u = clamp((at.vy ?? 0) / 6.5, -1, 1), [up, mid, down] = this.air, k = abs(u), o = u > 0 ? up : down;
      pose = {}; for (const n of NAMES) pose[n] = mix(mid[n] ?? 0, o[n] ?? 0, k);
      const f = this.flip, tuck = f ? sin(clamp(f.t / f.dur) * PI) ** 0.6 : 0;
      if (tuck) for (const n of NAMES) pose[n] = mix(pose[n], (this.air === AIR.star ? AIR.star[1] : TUCK)[n] ?? 0, tuck);
      // a long way down: he runs, and flaps, and it does not help
      this.fallT = (at.vy ?? 0) < -7 ? (this.fallT || 0) + dt : 0;
      const w = clamp((this.fallT - 0.12) * 5);
      if (w) { const z = t * 22; pose.as += w * 52 * sin(z); pose.bs += w * 52 * cos(z); pose.lt += w * 40 * sin(z * 0.8); pose.mt -= w * 40 * sin(z * 0.8); pose.lk += w * 26; pose.mk += w * 26; pose.nod += w * 10; snap = 1.6; }
    } else if (at.duck) {
      pose = { ...DUCK };
      if (speed > 0.4) { this.phase += speed * dt / 0.7; const z = this.phase * 2 * PI; pose.fx = 0.1 * cos(z); pose.gx = -0.1 * cos(z); pose.fy = max(0, -sin(z)) * 0.06; pose.gy = max(0, sin(z)) * 0.06; pose.roll = 6 * sin(z); }
    } else if (at.blocked) {
      // his whole weight on it, and his boots going round
      const z = t * 13; pose = { ...PUSH, gx: -0.2 + 0.1 * cos(z), gy: max(0, sin(z)) * 0.08, fx: -0.06 - 0.12 * cos(z), fy: max(0, -sin(z)) * 0.08, ft: -10, drop: 0.06 + 0.012 * sin(z * 2) };
    } else if (state === 'run') [pose, snap] = this.run(t, speed, s, ax, at, dt);
    else pose = this.stand(t, at, since, dt);

    this.name = state; this.aim_(pose);
    // something over his head: both arms belong to it
    // where he is looking: at whatever matters most near him
    if (at.look && state !== 'climb' && this.full < 0.5) {
      const dx = (at.look.x - at.x) * (at.face ?? 1), dy = at.look.y - (at.y + 1.1), back = clamp((0.4 - dx) / 1.5), w = state === 'idle' ? 1 : state === 'run' ? 0.5 : 0.3;
      this.to[AT.nod] = mix(this.to[AT.nod], clamp(-Math.atan2(dy, max(0.8, abs(dx))) / RAD * 0.75, -38, 30), w);
      this.to[AT.turn] = mix(this.to[AT.turn], back ? 84 * back : 10, w); this.to[AT.twist] -= 16 * back * w; this.to[AT.yaw] += 26 * back * (state === 'idle' ? 1 : 0);
    }
    // …and the moment, on top
    const A = this.act; this.full = 0;
    if (A) {
      const u = this.now - A.at; let i = 0; while (i < A.k.length - 1 && u >= A.k[i + 1][0]) i++;
      const o = A.k[i][1], busy = !A.top && state !== 'idle';
      if (!o || busy || (state === 'climb')) { this.act = null; if (!busy && A.name === 'start') this.nextIdle = 5; }
      else if (A.top) { this.aim_(state === 'run' && A.run ? { nod: -12, lean: 16, bs: 40 + (o.ao ?? 0) * 0.8, bo: 14, be: o.ae, as: -58, ao: 26 } : state === 'ride' ? { ...o, yaw: undefined } : o, 0.999); snap = max(snap, 1.25); } else { this.aim_(P(o)); this.full = 1; }
    }
    return snap;
  }

  run(t, speed, s, ax, at, dt) {
    const wet = at.wade ? 1 : 0, r = clamp(speed / 5.8), stride = mix(0.62, 1.75, r) * (wet ? 0.8 : 1), duty = mix(0.6, 0.27, r);
    // going one way and pushing the other: heels in, arms round
    if (s * ax < 0 || s < -0.5) {
      const z = t * 26;
      return [P({ drop: 0.09, wide: 0.05, shift: 0.08, lean: 26, nod: -4, turn: 14, as: 70 + 50 * sin(z), ao: 60, ae: 10, bs: 70 - 50 * sin(z), bo: 60, be: 10, fx: 0.02, gx: -0.26, ft: 0, gt: 24, twist: 10 * sin(z) }), 1.5];
    }
    // letting go at speed: he leans back on his heels until he has stopped
    if (!ax && speed > 1.6) return [P({ drop: 0.08, wide: 0.04, shift: -0.06, lean: -18, nod: 10, as: 58, ao: 56, ae: 14, bs: 40, bo: 56, be: 14, fx: 0.22, ft: 26, gx: 0.02 }), 1.2];
    this.phase += speed * dt / stride;
    const reach = min(0.21, stride * duty / 2), high = mix(0.1, 0.24, r) + wet * 0.12;
    const foot = (p) => {
      p -= Math.floor(p);
      if (p < duty) { const u = p / duty; return [reach * (1 - 2 * u), 0.05 * u * u * u, mix(18, -34, u * u)]; }
      const u = (p - duty) / (1 - duty), k = smooth(u);
      return [mix(-reach, reach, k) - 0.12 * r * sin(u * PI) * (1 - u) * 2, high * sin(PI * u ** 0.75), mix(-62, 20, k)];
    };
    const [fx, fy, ft] = foot(this.phase), [gx, gy, gt] = foot(this.phase + 0.5);
    const z = this.phase * 2 * PI, sw = -cos(z - 0.35), amp = mix(24, 62, r), up = cos(2 * (z - duty * PI));
    this.joy = ax && r > 0.93 ? (this.joy || 0) + dt : 0;
    const pose = P({ drop: 0.035 + r * 0.02 + mix(0.012, 0.05, r) * up, lean: mix(4, 17, r) + clamp(1 - s / 5.8) * 12 * (ax ? 1 : 0), twist: sw * mix(6, 17, r), roll: 3 * sin(z), nod: -5 - 5 * r * up, turn: 22, tilt: 4 * sin(z),
      as: 6 + amp * sw, ao: 16, ae: mix(30, 84, r) + 18 * sw * r, ai: 20, bs: 6 - amp * sw, bo: 16, be: mix(30, 84, r) - 18 * sw * r, bi: 20, fx, fy, ft, gx, gy, gt });
    // running for the joy of it: after a while the arms stream out behind
    const w = this.still ? 0 : clamp((this.joy - 1.5) * 3), bank = 7 * sin(t * 2.6);
    if (w) for (const [n, v] of Object.entries({ as: -78 + 7 * sin(t * 31), ao: 26, ae: 2, ai: 0, bs: -70 - 7 * sin(t * 31), bo: 38, be: 2, bi: 0, roll: bank, tilt: -bank * 0.6, twist: 0, lean: 32, nod: -12 })) pose[n] = mix(pose[n], v, w);
    if (wet) { for (const n of ['a', 'b']) { pose[`${n}s`] = 74 + (n === 'a' ? 1 : -1) * 16 * sw; pose[`${n}o`] = 70; pose[`${n}e`] = 30; } pose.lean = 6; pose.roll = 8 * sin(z); }
    return [pose, mix(1.5, 2.6, r)];
  }

  stand(t, at, since, dt) {
    if (at.party) { const z = t * 7.2, h = max(0, sin(z)), w = sin(z / 2) > 0 ? 1 : 0;   // he has built the whole thing
      return P({ drop: 0.09 - h * 0.24, fy: h * 0.17, gy: h * 0.17, ft: -30 * h, gt: -30 * h, yaw: 56, turn: 8, nod: -10, tilt: 10 * sin(z / 2), as: 20, ao: mix(70, 150, w), ae: mix(70, 4, w), ai: mix(-60, 0, w), bs: 20, bo: mix(150, 70, w), be: mix(4, 70, w), bi: mix(0, -60, w) }); }
    if (since < (this.hard > 15 ? 0.3 : 0.13) && this.now - (this.landedAt ?? -9) < 0.35 && this.hard > 6) return this.hard > 15 ? CRASH : SAFE;
    if (at.edge) {
      // toes over nothing: round go the arms, and then he has a look down
      const u = since % 4.2, z = t * 15;
      if (u < 1.5 && !this.still) return P({ yaw: 26, drop: 0.06, lean: 14 + 18 * sin(z * 0.45), roll: 7 * sin(z * 0.45), nod: 8, as: 30 * cos(z), ao: 92 + 40 * sin(z), ae: 6, bs: -30 * cos(z), bo: 92 - 40 * sin(z), be: 6, fx: 0.06, gx: -0.1 - 0.05 * sin(z * 0.45), gy: 0.07 + 0.06 * sin(z * 0.45), gt: -20, shift: 0.03 * sin(z * 0.45) });
      return P({ drop: 0.09, shift: -0.05, lean: 26, nod: 26, turn: 6, as: -24, ao: 40, bs: -24, bo: 40 });
    }
    if (at.scare) return { ...SCARED, drop: 0.12 + (this.still ? 0 : 0.008 * sin(t * 40)) };
    this.still4 += dt;
    // nobody has touched him for a long while: he sits down, and then he is asleep
    if (this.still4 > 16) {
      const z = this.still4 > 24, br = sin(t * 1.6);
      this.asleep = z;
      return P({ air: 1, drop: 0.36, shift: -0.05, lean: z ? 20 + 3 * br : -8, nod: z ? 34 + 4 * br : 0, turn: z ? 0 : 30 * sin(t * 0.6), tilt: z ? 14 : 8 * sin(t * 0.9), yaw: 24, as: z ? 28 : -34, ao: 24, ae: z ? 24 : 4, bs: z ? 28 : -34, bo: 24, be: z ? 24 : 4, lt: 84, lk: 6 + (z ? 0 : 12 * max(0, sin(t * 2.4))), mt: 82, mk: 10 + (z ? 0 : 12 * max(0, -sin(t * 2.4))) });
    }
    if (!this.act && this.still4 > this.nextIdle && this.now - (this.landedAt ?? -9) > 1) {
      let k; const own = IDLES[this.who] || IDLES.eeri; do k = own[Math.floor(Math.random() * own.length)]; while (k === this.lastIdle);
      const keep = this.still4; this.lastIdle = k; this.play(k); this.still4 = keep; this.nextIdle = keep + 3.5 + Math.random() * 2.5;
    }
    // breathing, and his weight going from one foot to the other
    const br = sin(t * 2.3), w = smooth(clamp(sin(t * 0.8) * 1.5 + 0.5));
    return P({ yaw: 26, drop: 0.035 + 0.016 * br, lean: 2 - 3 * br, roll: mix(-3, 3, w), tilt: mix(4, -4, w), nod: -4 + 2 * br, as: -2 + 3 * br, ao: 24 + 5 * br, bs: 4 - 3 * br, bo: 24 + 5 * br, fy: w > 0.98 ? 0.012 * max(0, sin(t * 9)) : 0, ft: w > 0.98 ? 16 * max(0, sin(t * 9)) : 0 });
  }

  // ---- a frame ---------------------------------------------------------------
  update(state, t, speed = 0, at = {}) {
    // main.js keeps two clocks, one for him and one for the room. He keeps his own
    const dt = clamp(t - this.last, 0, 0.1); this.last = t; t = this.now += dt;
    if (state !== this.mode) {
      if (this.mode === 'idle' && this.asleep && state !== 'idle') this.thump(-0.3);
      this.mode = state; this.since = 0; if (state !== 'idle') { this.still4 = 0; this.nextIdle = 3.5; this.asleep = false; }
    } else this.since += dt;
    if (at.edge !== this.wasEdge) { this.wasEdge = at.edge; if (state === 'idle') this.since = 0; }
    const snap = this.choose(state, t, speed, at, dt);
    if (this.holds && !this.act && this.hurtT <= 0 && (state === 'idle' || state === 'run' || state === 'air')) this.aim_({ as: 14, ao: 5, ae: 44, ai: 16, bs: 18, bo: 5, be: 44, bi: 16, yaw: 8, twist: 0 }, state === 'air' ? 0.8 : 0.9);      // in a box: hands on the sides of it
    // the springs: small steps, so a slow phone gets the same boy as a fast one
    for (let left = dt; left > 1e-5; left -= 1 / 120) {
      const h = min(left, 1 / 120);
      for (let i = 0; i < N; i++) { const w = W[i] * snap; this.v[i] = (this.v[i] + w * w * (this.to[i] - this.x[i]) * h) / (1 + 2 * D[i] * w * h + w * w * h * h); this.x[i] += this.v[i] * h; }
      this.sqv += (-520 * this.sq - 17 * this.sqv) * h; this.sq = clamp(this.sq + this.sqv * h, -0.26, 0.2);
    }
    let over = 0;
    if (this.flip) { const f = this.flip; f.t += dt; const k = clamp(f.t / f.dur); over = 360 * f.turns * smooth(k); if (k >= 1) this.flip = null; }
    this.climbW = clamp(this.climbW + (state === 'climb' ? 10 : -8) * dt);
    this.draw(at, over);
  }

  g(n) { return this.x[AT[n]]; }
  pos(n, v) { return v.setFromMatrixPosition(this.b[n].matrixWorld); }
  turn(bone, quat) {                    // a world rotation on top of where it is
    bone.getWorldQuaternion(wq).premultiply(quat);
    bone.parent.getWorldQuaternion(pq).invert();
    bone.quaternion.copy(pq.multiply(wq)); bone.updateWorldMatrix(false, true);
  }
  about(n, axis, deg, frame) { if (abs(deg) > 0.01) this.turn(this.b[n], q.setFromAxisAngle(c.copy(axis).applyQuaternion(frame), deg * RAD)); }
  aim(n, tip, dir) { this.turn(this.b[n], q.setFromUnitVectors(this.pos(tip, a).sub(this.pos(n, b)).normalize(), dir)); }
  /** Two bones to a place in the world, the joint between them pushed toward `pole`. */
  reach(up, lo, end, target, pole, w = 1) {
    const S = this.pos(up, V()), A = this.pos(lo, a).distanceTo(S), B = this.pos(end, b).distanceTo(this.pos(lo, a));
    const dir = target.clone().sub(S), len = min(max(dir.length(), abs(A - B) + 0.01), (A + B) * 0.998); dir.normalize();
    const side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const k = clamp((A * A + len * len - B * B) / (2 * A * len), -1, 1);
    const U = dir.clone().multiplyScalar(k).addScaledVector(side, Math.sqrt(1 - k * k)), T = S.clone().addScaledVector(dir, len);
    const L = T.sub(S.clone().addScaledVector(U, A)).normalize();
    return [U, L, w];
  }

  draw(at, over) {
    const m = this.m, G = (n) => this.x[AT[n]], M = (at.face ?? 1) > 0 ? 1 : -1, r = this.root;
    this.list.forEach((o, i) => { o.quaternion.copy(this.bind[i].q); o.position.copy(this.bind[i].p); });
    r.scale.setScalar(this.base * BIG);
    r.updateWorldMatrix(true, true);
    const o = r.getWorldPosition(V()), yaw = r.getWorldQuaternion(Q()), inv = yaw.clone().invert();
    const face = yaw.clone().multiply(q.setFromAxisAngle(Y, -M * G('yaw') * RAD)).clone();
    const body = face.clone().multiply(q.setFromAxisAngle(Z, M * G('roll') * RAD)).multiply(q.setFromAxisAngle(X, (G('pitch') + over) * RAD));
    const mid = over ? 0.34 : 0, oz = over * RAD;            // …about the middle of him, big head and all
    this.wearAt = { hip: m.hip, y: m.hip - G('drop') + mid * (1 - cos(oz)), z: G('shift') - mid * sin(oz), yaw: -M * G('yaw') * 0.22, roll: M * G('roll') * 0.6, tip: G('pitch') + over + clamp(G('lean'), -30, 40) * 0.35 };      // js/costumes.js
    const hips = this.b.Hips, w = (x, y, z, f = face) => V().set(x, y, z).applyQuaternion(f);
    // hips: where they are, and the whole of him turned about them
    const h = o.clone().add(w(0, m.hip - G('drop') + mid * (1 - cos(oz)), G('shift') - mid * sin(oz)));
    hips.position.copy(hips.parent.worldToLocal(h.clone())); hips.updateWorldMatrix(false, true);
    this.turn(hips, body.clone().multiply(inv));
    const lean = G('lean'), tw = M * G('twist');
    this.about('Hips', X, lean * 0.3, body); this.about('Spine02', X, lean * 0.25, body); this.about('Spine01', X, lean * 0.25, body); this.about('Spine', X, lean * 0.2, body);
    for (const n of ['Spine02', 'Spine01', 'Spine']) this.about(n, Y, tw / 3, body);
    const chest = body.clone().multiply(q.setFromAxisAngle(X, lean * RAD)).multiply(q.setFromAxisAngle(Y, tw * RAD));
    // the head keeps its eyes level while the chest leans, as heads do
    for (const [n, k] of [['neck', 0.35], ['Head', 0.65]]) {
      this.about(n, X, (G('nod') - lean * 0.7) * k, body); this.about(n, Y, (-M * G('turn') - tw * 0.6) * k, body); this.about(n, Z, M * G('tilt') * k, body);
    }
    const climb = smooth(this.climbW);
    for (const near of [true, false]) {
      const s = near === (M > 0) ? 'Right' : 'Left', sx = s === 'Left' ? 1 : -1, k = near ? 'a' : 'b';
      // ---- arm
      const S = G(`${k}s`) * RAD, O = G(`${k}o`) * RAD, E = S + G(`${k}e`) * RAD, I = O - G(`${k}i`) * RAD * 1.4;
      let U = w(sx * sin(O), -cos(S) * cos(O), sin(S) * cos(O), chest), L = w(sx * sin(I), -cos(E) * cos(I), sin(E) * cos(I), chest);
      if (climb > 0.01) {
        const left = s === 'Left', g = grip(at.y ?? 0, left ? 0 : 0.5, 1 + RUNG.at);
        const T = V().set((at.x ?? 0) + (left ? -1 : 1) * 0.24, (at.y ?? 0) + g.rel, RUNG.z + 0.06 + g.lift * 0.14);
        const [cu, cl] = this.reach(`${s}Arm`, `${s}ForeArm`, `${s}Hand`, T, w(sx, -1, -0.2, yaw));
        U.lerp(cu, climb).normalize(); L.lerp(cl, climb).normalize();
      }
      // by way of straight ahead when it has to go up, so a shoulder never turns itself inside out
      if (U.dot(w(0, 1, 0, chest)) > 0.2) this.aim(`${s}Arm`, `${s}ForeArm`, w(sx * 0.35, -0.1, 0.94, chest).normalize());
      this.aim(`${s}Arm`, `${s}ForeArm`, U); this.aim(`${s}ForeArm`, `${s}Hand`, L);
      // ---- leg
      const f = near ? 'f' : 'g', l = near ? 'l' : 'm', air = clamp(G('air')), sideX = sx * (m.hipX + G('wide') + 0.02);
      const pt = G(`${f}t`) * RAD, T = o.clone().add(w(sideX, m.ankle + max(0, G(`${f}y`)), G(`${f}x`)));
      let [TU, TL] = this.reach(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, T, w(sx * 0.25, 0, 1)), F = w(sx * 0.12, sin(m.toe + pt), cos(m.toe + pt)).normalize();
      if (air > 0.001) {
        const th = G(`${l}t`) * RAD, kn = th - G(`${l}k`) * RAD, out = G('wide') * 3 + 0.06;
        TU.lerp(w(sx * out, -cos(th), sin(th), body).normalize(), air).normalize(); TL.lerp(w(sx * out * 0.6, -cos(kn), sin(kn), body).normalize(), air).normalize();
        F.lerp(w(sx * 0.1, sin(kn) * 0.9 - cos(kn) * 0.5, cos(kn) * 0.9 + sin(kn) * 0.5, body).normalize(), air).normalize();
      }
      if (climb > 0.01) {
        const left = s === 'Left', g = grip(at.y ?? 0, left ? 0.5 : 0, 0.5 + RUNG.at, 0.2);
        const [cu, cl] = this.reach(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, V().set((at.x ?? 0) + (left ? -1 : 1) * 0.15, (at.y ?? 0) + max(0, g.rel) + 0.1, RUNG.z + 0.2 + g.lift * 0.1), w(sx * 0.9, 0.2, 1, yaw));
        TU.lerp(cu, climb).normalize(); TL.lerp(cl, climb).normalize(); F.lerp(w(0, -0.1, 1, yaw), climb).normalize();
      }
      this.aim(`${s}UpLeg`, `${s}Leg`, TU); this.aim(`${s}Leg`, `${s}Foot`, TL); this.aim(`${s}Foot`, `${s}ToeBase`, F);
    }
  }
}
