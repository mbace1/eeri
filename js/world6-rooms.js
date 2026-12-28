// EERI: WORLD 6, THE CONSTRUCTION YARD. Girders and construction equipment (owner,
// 2026-12-27: "the yard is just girders and construction equipment"). A bright morning,
// light grey concrete, blue steel, yellow machines. World 1 goes down, this one goes up.
// Not on the line yet (js/levelid.js SOON).
import { GROUND, ground, startAt, boltRun, boltCol, boltArc, crates, dominoes, flagAt, shot, golden, checkpoint, machine, blueprint, ledge, ladder, loose, robot, belt, pit } from './parts.js?v=89';
import { hill, boltHill } from './land-parts.js?v=89';
import { rest } from './rest-parts.js?v=89';
import { cart } from './cart-parts.js?v=89';
import { zip, boltZip } from './zip-parts.js?v=89';
import { road } from './site-parts.js?v=89';

const HEAP = [[14, 0], [20, 3.2], [24, 1.6], [29, 3.6], [35, 0]];
export const WORLD6_ROOMS = [
  {
    name: 'LEVEL 16 — THE YARD',
    idea: 'pour the road, and leave your footprints in it',
    w: 190,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE HEAPS ── a run, and something to knock over
      boltRun(5, 7, 12), hill(...HEAP), boltHill(HEAP, 16, 33), golden(10, [29]), crates(40, 4), boltRun(5, 38, 44),
      // …the first steel: up a step at a time, over a walker underneath
      ledge(47, 50, 5), ledge(52, 55, 7), loose(57, 60, 7), boltRun(7, 47, 50), boltRun(9, 52, 60), robot(49, 58, 'skitter'),

      // ── 2 · THE ROAD ── fill it at the silo, pour it in the hole, and run through it
      checkpoint(63.5),
      machine('mixer', 68.5, [64.5, 89]),
      road(79, 91, 97), boltRun(5, 70, 77), boltRun(5, 91, 97), boltRun(6, 91, 97), boltRun(5, 99, 101),

      // ── A BREATH ──
      ...rest(103, 'mixer', 3),

      // ── 3 · THE STEEL ── up the ladder, along the belt, and down the wire
      ladder(130, 4, 9), ledge(131, 135, 9), belt(136, 141, 9, 1), ledge(142, 146, 9), boltCol(130, 5, 8), boltRun(11, 131, 145), robot(133, 142, 'hopper'), blueprint(14, 149), golden(12, [139]),
      ledge(148, 150, 11), golden(8, [164]),
      zip(150.4, 12, 175, GROUND), boltZip(150.4, 12, 175, GROUND, 155, 171, 2),
      dominoes(158, 7), boltRun(5, 152, 170), boltRun(6, 161, 164),
      flagAt(180),

      shot(4, 46, { z: 40, y: 3.8, lead: 3 }),
      shot(46, 63, { z: 40, y: 4.4, lead: 3 }),
      shot(63, 103, { z: 41, y: 3.8, lead: 4, minW: 14 }),
      shot(128, 178, { z: 41, y: 4.6, lead: 3, minW: 13 }),
      shot(178, 190, { z: 40, y: 3.8, lead: 3 }),
    ],
  },
];
void [cart, pit, boltArc];
