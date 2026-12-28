// EERI — World 5, the farm (owner, 2026-12-27: "We need a farm world. Farm needs animals").
//
// One idea: THE ANIMALS ARE THE LEVEL. A sheep throws you into the hayloft, two bales
// fill a hole, three piglets follow you home, and the last crossing is over the backs
// of sheep nobody could see for mud.
import { catapult } from './world3-parts.js?v=86';
import { hill, boltHill, indoors } from './land-parts.js?v=86';
import { cart } from './cart-parts.js?v=86';
import { rest, athome } from './rest-parts.js?v=86';
import { ground, ledge, machine, bank, robot, roller, hopper, startAt, exitAt, shot, checkpoint, flagAt, golden, blueprint, boltRun, boltArc, boltCol, ladder, GROUND, dominoes, crates } from './parts.js?v=86';
import { sheep, hens, piglets, bales, harvest, wheat } from './farm-parts.js?v=86';

const GARDEN = [[80, 5], [82, 5], [90, 0]];
const RISE = [[41, 0], [46, 2.6], [49, 1.6], [53, 3.2], [58, 0]];
const MEADOW = [[157, 0], [162, 3.2], [164, 3.2], [168.5, 0]];

export const WORLD5_ROOMS = [
  {
    name: 'LEVEL 13 — THE FARM',
    idea: 'the animals are the level',
    w: 188,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE YARD ── hens, everywhere
      boltRun(5, 7, 17), hens(10, 13, 15.5),

      // ── 2 · THE BARN ── a sheep to bounce on, and a hayloft to bounce to
      indoors('barn', 21, 38, 14),
      sheep(26.5, 25, 28.5), boltCol(27, 7, 11),
      ledge(30, 36, 9), boltRun(10, 30, 36), golden(12, [35]),
      boltRun(5, 30, 36), hens(33, 35),

      // ── 3 · THE BALES ── one push
      bales(45, 50, 54, 60),
      roller(40, 43), boltRun(5, 40, 43), boltRun(5, 53, 61), boltRun(6, 53, 61),

      // ── 4 · THE FARMHOUSE ── in at the door, up the ladder, out of the window
      checkpoint(62),
      indoors('farmhouse', 64, 80, 13, { way: [GROUND, 9], up: 66.4 }), athome(75.6, 'grandma'),
      boltRun(5, 65, 67), boltRun(5, 70, 73), boltRun(6, 70, 73), boltRun(7, 70, 73), boltRun(5, 77, 78), boltRun(6, 77, 78),
      ladder(68, 4, 8), ledge(69, 79, 8),
      robot(72, 78, 'skitter', 9), boltRun(10, 70, 77), golden(11, [66]), blueprint(12, 74),
      hill(...GARDEN), boltHill(GARDEN, 83, 89),

      // ── 5 · THREE PIGLETS ── and this is where they live
      piglets([19, 40, 76], 94.5),
      boltRun(5, 91, 97), boltRun(6, 93, 95),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(98, 'family', 0),

      // ── 6 · THE HAYSTACK ── across the lane, and the farm has a loader
      machine('loader', 138.5, [135, 151]),
      bank(144, 147, 3),

      // ── 7 · THE MEADOW ── one more bounce, and home over the hills
      sheep(154, 153, 155.5), boltCol(154, 7, 9), golden(11, [154]),
      hill(...MEADOW), boltHill(MEADOW, 158, 168), hens(170, 172), crates(175, 4), boltRun(5, 170, 177), boltRun(6, 174, 175),
      flagAt(181.5),

      shot(4, 20, { z: 39, y: 3.6, lead: 3 }),
      shot(20, 40, { z: 41, y: 5, lead: 2, minW: 12 }),
      shot(40, 63, { z: 42, y: 3.6, lead: 4, minW: 13 }),
      shot(63, 82, { z: 39, y: 3.8, lead: 2.6, minW: 12 }),
      shot(82, 99, { z: 40, y: 3.4, lead: 3 }),
      shot(135, 151, { z: 40, y: 3.7, lead: 4, minW: 13.5 }),
      shot(151, 188, { z: 40, y: 3.8, lead: 4, minW: 13 }),
    ],
  },
  {
    name: 'LEVEL 14 — THE HARVEST',
    idea: 'eat the field, and pour the road',
    w: 186,
    parts: [
      ground(), startAt(4.5),

      // ── 1 · THE WHEAT ── taller than he is, and somebody is in there
      wheat(8, 19), boltRun(5, 9, 18), boltRun(6, 9, 18), hens(13, 16, 18),

      // ── 2 · THE BOARD ── the favourite thing in the wood, on the farm
      catapult(24, 32.5, 10, 3.7),
      ledge(31, 38, 9), boltRun(10, 32, 38), golden(12, [37]),
      boltRun(5, 29, 39),
      hill(...RISE), boltHill(RISE, 42, 57),

      // ── 3 · THE HARVEST ── the reel eats the field, and the field is the road
      checkpoint(60),
      machine('combine', 63.5, [60.5, 97]),
      harvest(68, 92, 99, 105), hens(73, 79, 87),
      boltRun(5, 70, 77), golden(6, [84]), boltRun(5, 86, 92),
      boltRun(5, 99, 105), boltRun(6, 100, 104),

      // ── A BREATH ──
      ...rest(110, 'grandma', 1),

      // ── 4 · THE FENCE ── one push, all the way home
      cart(130.6, 162), dominoes(149, 9), boltRun(5, 149, 162), boltRun(6, 152, 160),
      sheep(167, 166, 168.5), boltCol(167, 7, 9), golden(11, [167]),
      crates(173, 4), boltRun(5, 170, 176), boltRun(6, 171, 176),
      flagAt(179, true),
      exitAt(182.5),

      shot(4, 23, { z: 39, y: 3.6, lead: 3 }),
      shot(23, 41, { z: 41, y: 5, lead: 2, minW: 12 }),
      shot(41, 60, { z: 40, y: 3.8, lead: 3 }),
      shot(60, 98, { z: 41, y: 3.8, lead: 5, minW: 14 }),
      shot(98, 111, { z: 40, y: 3.4, lead: 3 }),
      shot(146, 186, { z: 40, y: 3.8, lead: 4, minW: 13 }),
    ],
  },
];
void boltArc; void blueprint;
