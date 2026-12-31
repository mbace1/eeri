// EERI: WORLD 6, THE CONSTRUCTION YARD. Girders and construction equipment (owner,
// 2026-12-27: "the yard is just girders and construction equipment"). A bright morning,
// light grey concrete, blue steel, yellow machines. World 1 goes down, this one goes up.
// It is the last stop on the line, and the game ends on its roof.
import { marble } from './marble-parts.js?v=134';
import { GROUND, ground, startAt, boltRun, boltCol, boltArc, crates, dominoes, flagAt, exitAt, shot, golden, checkpoint, machine, blueprint, ledge, ladder, loose, robot, belt, pit, hoist, tarp, turn, bank, brickWall, hopper, girderBeam } from './parts.js?v=134';
import { hill, boltHill } from './land-parts.js?v=134';
import { pile, snapper, puffer, thrower } from './foe-parts.js?v=134';
import { blast } from './blast-parts.js?v=134';
import { rest, again } from './rest-parts.js?v=134';
import { cart } from './cart-parts.js?v=134';
import { zip, boltZip } from './zip-parts.js?v=134';
import { road, bridge, house } from './site-parts.js?v=134';

const SAND = [[6.5, 0], [9.5, 1.9], [12.8, 0]];
const HEAP = [[14, 0], [20, 3.2], [24, 1.6], [29, 3.6], [35, 0]];
const DUNES = [[196, 0], [201, 3], [205, 1.4], [210, 3.6], [216, 0]];
export const WORLD6_ROOMS = [
  {
    name: 'LEVEL 16 — THE YARD',
    idea: 'pour the road, and leave your footprints in it',
    w: 392,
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
      ladder(130, 4, 9), ledge(131, 135, 9), belt(136, 141, 9, 1), ledge(142, 146, 9), boltCol(130, 5, 8), boltRun(11, 131, 145), pile(133, 136), blueprint(14, 149), 
      ledge(148, 150, 11), 
      zip(150.4, 12, 175, GROUND), boltZip(150.4, 12, 175, GROUND, 155, 171, 2),
      dominoes(158, 7, 'steel'), boltRun(5, 152, 170), boltRun(6, 161, 164),

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      ...marble(182, 'paint', 'steel'),

      // ═══ THE SECOND HALF ═══ (v22.9)
      checkpoint(209), pile(211, 213.5), turn(217),

      // ── 4 · THE OLD BLOCK ── three jumps on the plunger, and it comes down. What is left is a stair (js/blast-parts.js)
      blast(220.5, 226), golden(10, [235]), crates(241, 5), boltRun(5, 217, 219), boltRun(5, 243, 247), boltRun(6, 243, 248), snapper(246.6),

      // ── 5 · THE RAVINE ── the crane truck lays the way over it
      checkpoint(250), machine('cranetruck', 257, [252.5, 267]), bridge(269, 'crooked'), boltRun(5, 260, 266), boltRun(5, 270, 282), hopper(287, 291), boltRun(5, 286, 292),

      // ── A BREATH ──
      ...again(293, 'forklift', 0, 'tyres', 'spin'),

      // ── 6 · THE TOP DECK ── up in the lift, along the belt, and home by the wire
      hoist(332, 333, GROUND, 9, 4), ledge(334, 339, 9), belt(340, 346, 9, 1), ledge(347, 350, 9), boltRun(11, 334, 350), golden(12, [349]), boltRun(5, 335, 349), thrower(353, 350, 356),
      zip(350.6, 10, 372, GROUND), boltZip(350.6, 10, 372, GROUND, 355, 368, 2), crates(362, 4), crates(376.4, 3),
      flagAt(381),

      shot(4, 46, { z: 40, y: 3.8, lead: 3 }),
      shot(46, 63, { z: 40, y: 4.4, lead: 3 }),
      shot(63, 103, { z: 41, y: 3.8, lead: 4, minW: 14 }),
      shot(128, 178, { z: 41, y: 4.6, lead: 3, minW: 13 }),
      shot(216, 242, { z: 46, y: 6, lead: 4, minW: 14 }),
      shot(248, 293, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(329, 376, { z: 41, y: 4.6, lead: 3, minW: 13 }),
    ],
  },
  {
    name: 'LEVEL 17 — THE STEEL FRAME',
    idea: 'lay the way in front of you, and drive out on it',
    w: 396,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE FIRST FLOORS ── up the steel and down again
      hill(...SAND), boltHill(SAND, 7, 11), ledge(13, 16, 5), boltRun(7, 13, 16), ledge(19, 22, 7), boltRun(9, 19, 22), ledge(24, 29, 9), boltRun(11, 24, 29), pile(23, 25), golden(13, [27]),
      ledge(31, 34, 7), boltRun(9, 31, 34), boltRun(5, 31, 36), crates(38, 4),
      loose(45, 48, 6), ledge(50, 53, 8), loose(55, 58, 6), boltRun(8, 45, 48), boltRun(10, 50, 53), boltRun(8, 55, 58), robot(46, 56, 'hopper'),

      // ── 2 · THE RAVINE ── three girders, and he is over
      checkpoint(62.5),
      machine('cranetruck', 68, [63.5, 78]),
      bridge(80, 'spring'), boltRun(5, 71, 77), ...[[81, 8], [82, 8], [86, 9], [87, 9], [91, 8], [92, 8]].map(([c, top]) => boltCol(c, 5, top)), boltRun(5, 97, 100), thrower(99.5, 96, 102),

      // ── A BREATH ──
      ...rest(103, 'forklift', 0),

      // ── 3 · THE TALL FRAME ── a lift, a walk in the air, and a bounce
      hoist(142, 143, GROUND, 10, 4), ledge(144, 149, 10), boltRun(12, 144, 149), loose(151, 154, 10), ledge(156, 159, 10), boltRun(12, 156, 159), 
      robot(146, 156, 'roller'), boltRun(5, 145, 155), dominoes(162, 6, 'doors'), boltRun(5, 157, 171), boltRun(5, 46, 51), golden(10, [172]), tarp(171, 173, 4),

      // ═══ THE SECOND HALF ═══
      checkpoint(177), turn(181), snapper(184.5), boltCol(184, 7, 10),

      // ── 4 · OVER THE HEAPS ── in the yard's own car
      cart(189, 219, { how: 'stomp' }), puffer(222), hill(...DUNES), boltHill(DUNES, 198, 214),

      // ── 5 · THE ROAD ── fill it, pour it, and run through it
      checkpoint(224), machine('mixer', 230, [226, 250.5], 'gravel'), road(240, 252, 258, 'gravel'), boltRun(5, 232, 239), boltRun(5, 252, 258), pile(262, 265),

      // ── A BREATH ──
      ...again(268, 'mole', 1, 'tyres', 'lift'),

      // ── 6 · THE OLD BLOCK ── a higher one was never knocked down
      blast(309, 315, 'chimney'), golden(10, [324]), crates(330, 4), boltRun(5, 306, 308),

      // ── 7 · THE LAST STEEL ──
      checkpoint(333), puffer(336), ledge(338, 341, 6), ledge(343, 346, 8), loose(348, 352, 8), ledge(354, 357, 8), boltRun(8, 338, 341), boltRun(10, 343, 357), boltCol(336, 5, 9), robot(339, 353, 'skitter'), boltRun(5, 338, 354),

      // ── THE MARBLE RUN ──
      ...marble(360, 'him', 'ride'),
      flagAt(388),

      shot(4, 38, { z: 41, y: 4.6, lead: 3, minW: 13 }),
      shot(38, 62, { z: 40, y: 4.4, lead: 3 }),
      shot(62, 103, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(139, 176, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(176, 188, { z: 40, y: 3.8, lead: 3 }),
      shot(188, 223, { z: 41, y: 3.6, lead: 4, minW: 13 }),
      shot(223, 268, { z: 41, y: 3.8, lead: 4, minW: 14 }),
      shot(304, 331, { z: 46, y: 6, lead: 4, minW: 14 }),
      shot(331, 359, { z: 41, y: 4.6, lead: 3, minW: 13 }),
    ],
  },
  {
    name: 'LEVEL 18 — THE TOP',
    idea: 'up the mast in the crane, and build the stair to the roof',
    w: 402,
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
      hoist(149, 150, GROUND, 10, 4), ledge(151, 155, 10), boltRun(12, 151, 155), zip(156.4, 12, 178, GROUND), boltZip(156.4, 12, 178, GROUND, 160, 174, 2), dominoes(164, 6, 'stairs'), boltRun(5, 161, 176),

      // ═══ THE SECOND HALF ═══
      puffer(179.6), checkpoint(182.4), turn(185), snapper(188.6), crates(192, 4), 

      // ── 4 · UP THE STEEL AGAIN ── thrown up on it, and a belt that goes the other way
      tarp(197, 199, GROUND - 1), boltCol(198, 6, 8), girderBeam(201, 206, 7), belt(207, 212, 7, -1), ledge(214, 219, 8), boltRun(9, 203, 212), boltRun(10, 214, 219), robot(203, 216, 'roller'), boltRun(5, 211, 216), snapper(221),

      // ── 5 · THE BALL ── a wall in the way, and the machine for it
      checkpoint(224), machine('crane', 230, [225, 246], 'pins'), boltRun(5, 225, 236), brickWall(238, 241, 4), boltRun(5, 242, 246), pile(249, 252),

      // ── A BREATH ──
      ...again(255, 'paint', 1, 'tyres', 'beat'),

      // ── 6 · THE LAST OLD BLOCK ──
      blast(296, 302, 'castle'), golden(10, [311]), crates(317, 5), boltRun(5, 292, 294),

      // ── 7 · THE TOP ── the lift, the longest boards of all, and the last wire home
      checkpoint(321), hoist(325, 326, GROUND, 10, 4), ledge(327, 331, 10), loose(333, 338, 10), ledge(340, 345, 10), boltRun(12, 327, 345), boltRun(5, 340, 345), hopper(347, 351),
      zip(346, 11, 372, GROUND), boltZip(346, 11, 372, GROUND, 350, 368, 2), crates(363, 5), crates(377, 4),
      flagAt(386, true), exitAt(392, 7.2),

      shot(4, 38, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(38, 60, { z: 40, y: 4.4, lead: 3 }),
      shot(60, 93, { z: 45, y: 6.9, lead: 5, minW: 14 }),
      shot(93, 111, { z: 46, y: 6.5, lead: 3, minW: 14 }),
      shot(147, 172, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(172, 196, { z: 40, y: 3.8, lead: 3 }),
      shot(196, 222, { z: 41, y: 4.6, lead: 3, minW: 13 }),
      shot(222, 255, { z: 42, y: 4, lead: 3, minW: 13 }),
      shot(291, 319, { z: 46, y: 6, lead: 4, minW: 14 }),
      shot(319, 374, { z: 41, y: 4.8, lead: 3, minW: 13 }),
      shot(374, 402, { z: 40, y: 3.8, lead: 3 }),
    ],
  },
];
void [cart, pit, boltArc];
