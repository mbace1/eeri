// EERI: WORLD 6, THE CONSTRUCTION YARD. Girders and construction equipment (owner,
// 2026-12-27: "the yard is just girders and construction equipment"). A bright morning,
// light grey concrete, blue steel, yellow machines. World 1 goes down, this one goes up.
// It is the last stop on the line, and the game ends on its roof.
import { marble } from './marble-parts.js?v=110';
import { GROUND, ground, startAt, boltRun, boltCol, boltArc, crates, dominoes, flagAt, exitAt, shot, golden, checkpoint, machine, blueprint, ledge, ladder, loose, robot, belt, pit, hoist, tarp } from './parts.js?v=110';
import { hill, boltHill } from './land-parts.js?v=110';
import { pile, snapper, puffer, thrower } from './foe-parts.js?v=110';
import { rest } from './rest-parts.js?v=110';
import { cart } from './cart-parts.js?v=110';
import { zip, boltZip } from './zip-parts.js?v=110';
import { road, bridge, house } from './site-parts.js?v=110';

const SAND = [[6.5, 0], [9.5, 1.9], [12.8, 0]];
const HEAP = [[14, 0], [20, 3.2], [24, 1.6], [29, 3.6], [35, 0]];
export const WORLD6_ROOMS = [
  {
    name: 'LEVEL 16 — THE YARD',
    idea: 'pour the road, and leave your footprints in it',
    w: 222,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE HEAPS ── a run, and something to knock over
      boltRun(5, 7, 12), hill(...HEAP), boltHill(HEAP, 16, 33), golden(10, [29]), crates(40, 4), boltRun(5, 38, 44),
      // …the first steel: up a step at a time, over a walker underneath
      ledge(47, 50, 5), ledge(52, 55, 7), loose(57, 60, 7), boltRun(7, 47, 50), boltRun(9, 52, 60), robot(49, 58, 'skitter'),

      // ── 2 · THE ROAD ── fill it at the silo, pour it in the hole, and run through it
      checkpoint(63.5),
      machine('mixer', 68.5, [64.5, 89]),
      road(79, 91, 97), boltRun(5, 70, 77), boltRun(5, 91, 97), boltRun(6, 91, 97), snapper(100.5), boltCol(100, 8, 10),

      // ── A BREATH ──
      ...rest(103, 'mixer', 3),

      // ── 3 · THE STEEL ── up the ladder, along the belt, and down the wire
      ladder(130, 4, 9), ledge(131, 135, 9), belt(136, 141, 9, 1), ledge(142, 146, 9), boltCol(130, 5, 8), boltRun(11, 131, 145), pile(133, 136), blueprint(14, 149), golden(12, [139]),
      ledge(148, 150, 11), golden(8, [164]),
      zip(150.4, 12, 175, GROUND), boltZip(150.4, 12, 175, GROUND, 155, 171, 2),
      dominoes(158, 7), boltRun(5, 152, 170), boltRun(6, 161, 164),

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      ...marble(182, 'paint'),
      flagAt(211),

      shot(4, 46, { z: 40, y: 3.8, lead: 3 }),
      shot(46, 63, { z: 40, y: 4.4, lead: 3 }),
      shot(63, 103, { z: 41, y: 3.8, lead: 4, minW: 14 }),
      shot(128, 178, { z: 41, y: 4.6, lead: 3, minW: 13 }),
    ],
  },
  {
    name: 'LEVEL 17 — THE STEEL FRAME',
    idea: 'lay the way in front of you, and drive out on it',
    w: 190,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE FIRST FLOORS ── up the steel and down again
      hill(...SAND), boltHill(SAND, 7, 11), ledge(13, 16, 5), boltRun(7, 13, 16), ledge(19, 22, 7), boltRun(9, 19, 22), ledge(24, 29, 9), boltRun(11, 24, 29), pile(23, 25), golden(13, [27]),
      ledge(31, 34, 7), boltRun(9, 31, 34), boltRun(5, 31, 36), crates(38, 4),
      loose(45, 48, 6), ledge(50, 53, 8), loose(55, 58, 6), boltRun(8, 45, 48), boltRun(10, 50, 53), boltRun(8, 55, 58), robot(46, 56, 'hopper'),

      // ── 2 · THE RAVINE ── three girders, and he is over
      checkpoint(62.5),
      machine('cranetruck', 68, [63.5, 78]),
      bridge(80), boltRun(5, 71, 77), boltRun(5, 81, 93), boltRun(5, 97, 100), thrower(99.5, 96, 102),

      // ── A BREATH ──
      ...rest(103, 'forklift', 0),

      // ── 3 · THE TALL FRAME ── a lift, a walk in the air, and a bounce
      hoist(142, 143, GROUND, 10, 4), ledge(144, 149, 10), boltRun(12, 144, 149), loose(151, 154, 10), ledge(156, 159, 10), boltRun(12, 156, 159), golden(14, [152]),
      robot(146, 156, 'roller'), boltRun(5, 145, 155), dominoes(162, 6), boltRun(5, 157, 171), boltRun(6, 81, 93), boltRun(5, 46, 51), golden(10, [172]), tarp(171, 173, 4),
      flagAt(180),

      shot(4, 38, { z: 41, y: 4.6, lead: 3, minW: 13 }),
      shot(38, 62, { z: 40, y: 4.4, lead: 3 }),
      shot(62, 103, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(139, 176, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(176, 190, { z: 40, y: 3.8, lead: 3 }),
    ],
  },
  {
    name: 'LEVEL 18 — THE TOP',
    idea: 'up the mast in the crane, and build the stair to the roof',
    w: 198,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · UP AND ALONG ── steel, a moving belt, boards that give
      boltRun(5, 6, 9), ledge(9, 12, 6), boltRun(8, 9, 12), belt(14, 20, 8, 1), ledge(21, 23, 8), boltRun(10, 14, 23), ledge(25, 28, 10), boltRun(12, 25, 28), golden(14, [27]), loose(30, 34, 8), boltRun(10, 30, 34),
      puffer(29.4), boltRun(5, 17, 24), pit(36, 38), crates(41, 4), ledge(45, 48, 6), boltRun(8, 45, 48), ledge(50, 55, 8), boltRun(10, 50, 55), robot(47, 56, 'roller'), loose(57, 59, 6), boltRun(8, 57, 59),

      // ── 2 · THE HOUSE ── three rooms, and he can run up on to the roof
      checkpoint(61.5),
      machine('towercrane', 67, [64.5, 82.3]),
      house(75, 84, 14), boltRun(5, 66, 81), boltRun(6, 85, 91), boltRun(13, 93, 106), boltRun(14, 96, 98), boltRun(14, 102, 104), robot(97, 104, 'skitter'), golden(15, [100]),

      // ── A BREATH ──
      ...rest(111, 'mixer', 1),

      // ── 3 · DOWN TO THE FLAG ── a lift, the last wire, and everything falls over
      hoist(149, 150, GROUND, 10, 4), ledge(151, 155, 10), boltRun(12, 151, 155), zip(156.4, 12, 178, GROUND), boltZip(156.4, 12, 178, GROUND, 160, 174, 2), golden(7, [159]), dominoes(164, 6), boltRun(5, 161, 176),
      flagAt(182, true), exitAt(188, 7.2),

      shot(4, 38, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(38, 60, { z: 40, y: 4.4, lead: 3 }),
      shot(60, 93, { z: 45, y: 6.9, lead: 5, minW: 14 }),
      shot(93, 111, { z: 46, y: 6.5, lead: 3, minW: 14 }),
      shot(147, 172, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(172, 190, { z: 40, y: 3.8, lead: 3 }),
    ],
  },
];
void [cart, pit, boltArc];
