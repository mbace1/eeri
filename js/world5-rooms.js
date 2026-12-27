// EERI — World 5, the farm (owner, 2026-12-27: "We need a farm world. Farm needs animals").
//
// One idea: THE ANIMALS ARE THE LEVEL. A sheep throws you into the hayloft, two bales
// fill a hole, three piglets follow you home, and the last crossing is over the backs
// of sheep nobody could see for mud.
import { hill, boltHill, indoors } from './land-parts.js?v=79';
import { ground, ledge, machine, bank, robot, hopper, startAt, exitAt, shot, checkpoint, flagAt, golden, blueprint, boltRun, boltArc, boltCol, ladder, GROUND } from './parts.js?v=79';
import { sheep, hens, piglets, bales } from './farm-parts.js?v=79';

const GARDEN = [[80, 5], [82, 5], [90, 0]];
const MEADOW = [[121, 0], [126, 3.2], [128, 3.2], [131.5, 1.6], [135.5, 4], [137, 4], [143, 0]];

export const WORLD5_ROOMS = [
  {
    name: 'LEVEL 13 — THE FARM',
    idea: 'the animals are the level',
    w: 152,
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
      boltRun(5, 40, 43), boltRun(5, 53, 61), boltRun(6, 53, 61),

      // ── 4 · THE FARMHOUSE ── in at the door, up the ladder, out of the window
      checkpoint(62),
      indoors('farmhouse', 64, 80, 13, { way: [GROUND, 9] }),
      boltRun(5, 65, 67), boltRun(6, 71, 77), boltRun(5, 70, 78),
      ladder(68, 4, 8), ledge(69, 79, 8),
      robot(72, 78, 'skitter', 9), boltRun(10, 70, 77), golden(11, [66]), blueprint(12, 74),
      hill(...GARDEN), boltHill(GARDEN, 83, 89),

      // ── 5 · THREE PIGLETS ── and this is where they live
      piglets([19, 40, 76], 94.5),
      boltRun(5, 91, 97), boltRun(6, 93, 95),

      // ── 6 · THE HAYSTACK ── across the lane, and the farm has a loader
      machine('loader', 102.5, [99, 115]),
      bank(108, 111, 3),

      // ── 7 · THE MEADOW ── one more bounce, and home over the hills
      sheep(118, 117, 119.5), boltCol(118, 7, 9), golden(11, [118]),
      hill(...MEADOW), boltHill(MEADOW, 122, 142),
      flagAt(145.5, true),
      exitAt(149),

      shot(4, 20, { z: 39, y: 3.6, lead: 3 }),
      shot(20, 40, { z: 41, y: 5, lead: 2, minW: 12 }),
      shot(40, 63, { z: 42, y: 3.6, lead: 4, minW: 13 }),
      shot(63, 82, { z: 39, y: 3.8, lead: 2.6, minW: 12 }),
      shot(82, 99, { z: 40, y: 3.4, lead: 3 }),
      shot(99, 115, { z: 40, y: 3.7, lead: 4, minW: 13.5 }),
      shot(115, 152, { z: 40, y: 3.8, lead: 4, minW: 13 }),
    ],
  },
];
void boltArc; void blueprint;
