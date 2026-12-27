// EERI — Worlds 3 and 4 greybox rooms.
//
// These six rooms deliberately spend ONLY mechanics already proved by Worlds
// 1-2 and the Gizmo Lab. The eventual World-3 cherry-picker / World-4 light
// rig can replace the familiar machine proxies later without holding up the
// thing we need now: six addressable, finishable layouts to playtest.
//
// World 3 = FOREST CLEARING AND DIGS: vertical, springy, timber/root rhythm.
// World 4 = EVENING SITE UNDER LIGHTS: belts, work decks and a final full-kit
// exam. Visual identity is a separate, non-collision dressing layer.
//
// THE RIDES ARE THESE WORLDS' OWN NOW (v15.28). They were excavator proxies
// — the note above said "the eventual cherry-picker / light rig can replace
// the familiar machine proxies later", and later is here. World 3 rides the
// SKIDDER (tracked, a grapple, a stack that clears the canopy) and World 4
// the LOADER (wheeled, a wide blade, work lamps on a mast). Both keep the
// excavator's verbs and its node contract, so nothing about these rooms'
// beats or budgets moved: what changed is that a forest clearing is no
// longer being worked by a yellow digger borrowed from level 1.

import { hill, boltHill, indoors } from './land-parts.js?v=79';
import {
  ground, mound, ledge, girderBeam, pit, bank, brickWall, chasm,
  machine, robot, hopper, roller, swingBall, hazard, startAt, exitAt, shot,
  girderStack, scaffold, checkpoint, flagAt, golden, blueprint, belt, tarp, hoist,
  boltRun, boltArc, boltCol, boltsAt, shallow, crates, ladder, loose, GROUND,
} from './parts.js?v=79';
import { timber, topple, catapult, cliff, crown, stand, chips, lorry } from './world3-parts.js?v=79';
import { lights, button, bulbs, sign, garden } from './world4-parts.js?v=79';

// THE TRAIL IS THE LEVEL TALKING, so it cannot be the same trail in six
// levels. What was here was four quiet 25-bolt blocks — 100 exactly, laid at
// columns 6-79 in every room whatever stood there. It was honest greybox
// scaffolding and it did the job it was for (route and beat shape first), but
// it left the bolts saying nothing: hanging over pits, ignoring every shelf
// the level wants you standing on, and stopping dead at column 79 so the
// whole ride beat was bare.
//
// Each room now lays its own, to the rules Level 1 set:
//
//   * a RUN out of the gate — the level saying which way it goes before it
//     asks you for anything;
//   * an ARC over each hazard, because following the bolts IS the jump's
//     timing (boltArc rises and comes back down; it teaches, it does not
//     announce);
//   * a COLUMN wherever the answer is up — over a tarp, beside a hoist
//     shaft — since a stack of bolts is the only shape that says "the floor
//     throws you here";
//   * a RUN along every deck the level built, at feet and head height, so
//     climbing is paid for rather than merely permitted; and
//   * bolts PAST the thing the machine clears — you cannot reach those until
//     the bank is dug or the girder is seated, which is the ride's receipt.
//
// Still exactly 100 a room (`check()` refuses ninety-nine under a HUD that
// says a hundred) and still three golden ones off the walking line.

const WOODS = [[94, 0], [99, 3.4], [102, 3.4], [105, 1.4], [109, 4.4], [112, 4.4], [118, 0]];
const DOWN = [[121, 6], [123, 6], [132, 0]];
const RAMP = [[116, 5], [118, 5], [126.5, 0]];
const DARK_A = [[95, 0], [99, 3], [100, 3], [104, 0]];
const PARADE = [[107, 4], [109, 4], [118.5, 0]];
const DARK_B = [[109, 0], [115, 4.4], [117, 4.4], [124, 0]];

export const WORLD34_ROOMS = [
  // ── LEVEL 7 / WORLD 3-1 — THE CUT BANK ──────────────────────────────
  // One idea: THE TREE IS THE BRIDGE. A yellow tree with a wedge cut out of it
  // stands by a hole. First a small hole anybody could jump, then one nobody
  // could, then the biggest of all, behind the bank the skidder digs: that one gets
  // stuck half way, and comes down when he walks up to it.
  {
    name: 'LEVEL 7 — THE CUT BANK',
    idea: 'the tree is the bridge',
    w: 127,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 13), boltRun(6, 8, 13),

      // 1 · THE FIRST ONE ── small, and in plain sight from the start
      timber(15, 17, 7),
      boltRun(5, 14, 19),

      // the springy forest floor, and the shelf it throws him at
      tarp(22, 25, GROUND - 1),
      boltCol(23, 5, 9),
      golden(10, [24]),
      ledge(27, 32, 7),
      boltRun(9, 27, 32),
      robot(28, 31, 'skitter', 8),
      hopper(28, 32),
      boltRun(5, 27, 32),

      // 2 · THE BIG ONE ── eight wide. No jump clears that.
      timber(40, 47, 7.5),
      boltRun(5, 36, 50), boltRun(6, 38, 48),
      golden(7, [44]),
      checkpoint(51),
      hopper(53, 56),

      // 3 · THE FELLER ── boxes to drive through, and then trees to cut
      machine('skidder', 61, [58, 80]),
      crates(65.5, 3),
      boltRun(5, 55, 62), boltRun(6, 60, 66),
      stand(70, 74, 78),
      boltRun(5, 71, 73), boltRun(5, 75, 75),

      // 4 · THE GIANT ── nine wide, three bites, and it is the bridge
      timber(82, 90, 9, 'saw'),
      boltRun(5, 81, 91), boltRun(6, 83, 89),

      // 5 · OVER THE HILLS ── through the wood, and nothing falls
      hill(...WOODS), boltHill(WOODS, 95, 114),
      golden(11, [110]),
      crates(120, 3),
      flagAt(123.5),

      shot(4, 21, { z: 38, y: 3.4, lead: 3 }),
      shot(21, 34, { z: 38, y: 3.4 }),
      shot(30, 52, { z: 44, y: 4.6, lead: 4.6, minW: 13 }),
      shot(52, 74, { z: 40, y: 3.6, lead: 3 }),
      shot(74, 96, { z: 45, y: 4.8, lead: 4.6, minW: 14 }),
      shot(92, 127, { z: 40, y: 3.4, lead: 4, minW: 13 }),
    ],
  },

  // ── LEVEL 8 / WORLD 3-2 — THE TIMBER LIFT ───────────────────────────
  // One idea: THEY COME AFTER YOU. A row of thin yellow trees, and they fall at
  // his heels, one after another, for as long as he runs. Up on the lift to
  // see it from, then a short row, the log across the gap, and the long one.
  {
    name: 'LEVEL 8 — THE TIMBER LIFT',
    idea: 'the trees at your heels',
    w: 139,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12),

      // 1 · THE LIFT ── one obvious shelf, and the row standing past the end
      hoist(14, 15, GROUND, 9, 4),
      boltCol(13, 6, 10),
      ledge(16, 22, 9),
      boltRun(11, 16, 22),
      golden(12, [18]),
      blueprint(12, 21),
      hopper(17, 21),

      // 2 · A SHORT ROW ── run, and over the hole at the end of it
      topple(25, 5, 2.2),
      boltRun(5, 25, 38), boltRun(6, 29, 34),
      pit(41, 43),
      boltArc(5, 40, 44, 2),
      golden(7, [42]),
      checkpoint(46),
      hopper(48, 51),
      boltRun(6, 47, 51), boltRun(5, 45, 46),

      // 3 · UP THROUGH THE TREES ── he stands in the basket, and it goes up
      machine('cherrypicker', 53.5, [51, 60]),
      crown(56.5, 9, 2),
      boltCol(56, 7, 11), boltCol(57, 8, 10),
      crown(60, 12, 2),
      boltCol(59, 11, 13), boltCol(60, 11, 13),
      cliff(62, 69, 6),
      boltRun(11, 63, 69),

      // 4 · THE LONG ROW ── eight of them, all the way to the flag
      topple(72, 8, 2.1),
      boltRun(5, 72, 90), boltRun(6, 76, 84),

      // 5 · THE GIANT TREE ── in between the roots. There is a way up inside it,
      // and a door at the top, out on to a branch
      indoors('tree', 98, 113, 15, { way: [GROUND, 11] }),
      tarp(101, 102, GROUND - 1), boltCol(101, 6, 8),
      ledge(104, 112, 7), robot(105, 108, 'hopper', 8), boltRun(9, 104, 108),
      ladder(109, 8, 10), ledge(110, 112, 10), boltRun(12, 110, 112),
      golden(13, [108]),
      ledge(114, 120, 10), boltRun(12, 114, 119),
      hill(...DOWN), boltHill(DOWN, 124, 126),
      flagAt(135),

      shot(10, 24, { z: 40, y: 3.5 }),
      shot(23, 46, { z: 40, y: 3.6, lead: 1.2, minW: 12 }),
      shot(46, 70, { z: 42, y: 3.7, lead: 2 }),
      shot(70, 96, { z: 41, y: 3.6, lead: 1.2, minW: 12 }),
      shot(94, 114, { z: 42, y: 4.4, lead: 1.6, minW: 12 }),
      shot(114, 139, { z: 43, y: 4.2, lead: 4, minW: 13 }),
    ],
  },

  // ── LEVEL 9 / WORLD 3-3 — ROOT WORKS ─────────────────────────────────
  // THE BIG ONE. A tree lands on the other end of his board and he goes up to
  // the treetops; twice, because once is not enough. Then up in a basket, and then
  // everything at once: the row behind him, a hole in front that nobody can
  // jump, and the giant beside it.
  {
    name: 'LEVEL 9 — ROOT WORKS',
    idea: 'up with the trees, and everything down',
    w: 165,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12),

      // 1 · UP ── the red end of the board is the end to stand on
      catapult(13, 21.5, 10, 3.7),
      boltsAt(6, [14]), boltsAt(8, [15]), boltsAt(10, [16]), boltsAt(11, [17]), boltsAt(12, [18, 19]),
      ledge(19, 30, 9),
      boltRun(11, 20, 28),
      robot(27, 30, 'skitter', 10),
      golden(12, [30]),
      hopper(25, 30),
      boltRun(5, 23, 31), boltRun(6, 24, 30),

      // 2 · HIGHER ── the same again, to the top of the wood
      catapult(34, 42.5, 12, 5.4),
      boltsAt(8, [35]), boltsAt(11, [36]), boltsAt(13, [37]), boltsAt(14, [38, 39]),
      ledge(40, 44, 11), ledge(47, 50, 11),
      boltRun(13, 41, 47),
      golden(14, [49]),
      boltRun(5, 41, 46),
      checkpoint(50),

      // 3 · MIND YOUR HEAD ── a deck over him, so along first and then up. And
      // whoever drives back again up there finds what is lying on top of it
      machine('cherrypicker', 53.5, [51, 64]),
      ledge(55, 59, 9),
      boltRun(11, 55, 58),
      crown(62.5, 10.5, 2),
      boltCol(62, 8, 11), boltCol(63, 9, 11),
      cliff(66, 70, 7),

      // 4 · EVERYTHING ── trees behind, a hole ahead, and the giant over it
      topple(72, 4, 1.9, 3.6),
      boltRun(5, 72, 88), boltRun(6, 72, 81),
      timber(82, 88, 5.6),
      boltRun(6, 82, 87),

      // 5 · THE LOG LORRY ── the trees that came down go on it, somebody drives,
      // and he rides the logs to the mill (owner, 2026-12-27: "the truck should be
      // bringing logs to the saw mill")
      crates(92, 4),
      lorry(103, 122), boltRun(7, 108, 119),
      golden(8, [113]),

      // 6 · THE SAWMILL ── the belt goes to the saw, so mind it; the chipper blows
      // him up to the loft
      indoors('mill', 131, 153, 13, { way: [GROUND, 9] }),
      belt(134, 140, GROUND - 1, 1), hazard(138, 'saw'), boltRun(5, 133, 135),
      chips(144.5, 9), girderBeam(146, 152, 8), boltRun(10, 147, 151),
      robot(147, 151, 'hopper', 9),
      flagAt(158, true),
      exitAt(161.5),

      shot(4, 32, { z: 44, y: 5.2, lead: 3.4, minW: 13 }),
      shot(30, 50, { z: 46, y: 6, lead: 3.4, minW: 13 }),
      shot(50, 71, { z: 43, y: 3.9, lead: 2 }),
      shot(71, 96, { z: 44, y: 4.4, lead: 3.4, minW: 13 }),
      shot(92, 129, { z: 42, y: 3.6, lead: 3.4, minW: 13 }),
      shot(129, 165, { z: 41, y: 3.8, lead: 2.4, minW: 12 }),
    ],
  },

  // ── LEVEL 10 / WORLD 4-1 — THE NIGHT SHIFT ───────────────────────────
  // THE LIGHTS GO OUT (js/world4-events.js). A belt carries him into the boxes,
  // all lit; then a clunk, and lamp after lamp goes off over his head. Belts
  // stop. What looks at him in the dark is a traffic cone. And then there is a
  // big red button in the way.
  {
    name: 'LEVEL 10 — THE NIGHT SHIFT',
    idea: 'the lights go out',
    w: 133,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 11), boltRun(6, 6, 11),

      // 1 · LIT ── the belt throws him through the boxes
      belt(12, 18, GROUND - 1, 1),
      boltRun(5, 12, 18),
      golden(7, [16]),
      crates(21.2, 3),
      boltRun(5, 23, 27), boltRun(6, 23, 27),

      // 2 · CLUNK ── the belt that would have pushed back is standing still
      lights({ cut: 25.7, eyes: [39.5, 49] }),
      belt(29, 34, GROUND - 1, -1),
      boltRun(5, 29, 34), boltRun(6, 29, 34),
      hopper(33, 37),
      pit(42, 44),
      boltArc(5, 41, 45, 2),
      golden(7, [43]),
      checkpoint(47),
      boltRun(5, 46, 50), boltRun(6, 47, 50),

      // 3 · THE BUTTON ── and the belt behind it starts with the lamps
      button(51),
      boltCol(52, 6, 7),
      belt(55, 62, GROUND - 1, 1),
      boltRun(5, 54, 62), boltRun(6, 55, 62),
      crates(65.4, 4),
      roller(67, 70),

      // 4 · THE RIDE ── NOTHING stands between the machine and the bank
      machine('loader', 74, [66, 92]),
      boltRun(5, 66, 75), boltRun(6, 66, 73),
      bank(84, 88, 3),
      boltRun(5, 89, 92), boltRun(6, 89, 92),   // only once it is dug

      // 5 · THE DEPOT ── in under the shelves, up in the goods lift, along the
      // belt, and out over the roof of the loading bay
      indoors('shed', 97, 115, 13, { way: [GROUND, 9] }),
      roller(104, 112), boltRun(5, 104, 110),
      hoist(100, 101, GROUND, 8, 4), ledge(102, 104, 8), belt(105, 110, 8, 1), ledge(111, 114, 8), boltRun(10, 103, 110),
      golden(11, [112]),
      hill(...RAMP), boltHill(RAMP, 118, 122),
      flagAt(129),

      shot(10, 26, { z: 36, y: 3.2, lead: 2.6 }),
      shot(26, 50, { z: 34, y: 3.2, lead: 2.8 }),
      shot(50, 66, { z: 38, y: 3.4, lead: 3 }),
      shot(66, 96, { z: 42, y: 3.6, lead: 2.6 }),
      shot(93, 116, { z: 40, y: 3.8, lead: 2.4, minW: 12 }),
      shot(116, 133, { z: 40, y: 3.4, lead: 4, minW: 13 }),
    ],
  },

  // ── LEVEL 11 / WORLD 4-2 — THE LIT SCAFFOLD ──────────────────────────
  // HE LIGHTS THEM HIMSELF. It starts dark. Bulbs on a string come on one by
  // one as he goes under them, along the ground, up a deck that will not stay
  // up, and down again; with the last one the big lamps follow. The far end is
  // still dark, and there is somebody asleep in it: he gets the big lamp.
  {
    name: 'LEVEL 11 — THE LIT SCAFFOLD',
    idea: 'he paints the way with lamps',
    w: 131,
    parts: [
      ground(), startAt(4.5),
      lights({ dark: true, eyes: [34.6, 86] }),

      // 1 · THE FIRST STRING
      bulbs(7, 16.6, 7.8),
      boltRun(5, 6, 16), boltRun(6, 6, 10),
      hopper(11, 15),

      // 2 · UP ── a string over boards that drop behind him
      // the block is in the way, and the only way off it is up
      mound(17, 20, 2),
      boltCol(20, 7, 10),
      ledge(21, 21, 7),
      loose(22, 30, 7),
      bulbs(21.5, 31.1, 10.9, null, 7),
      boltRun(9, 21, 30), boltRun(10, 22, 30),
      golden(9, [32]),
      crates(26, 3),

      // 3 · ALONG ── and the big lamps come on. A lift, for whoever wants it.
      bulbs(33.5, 43.1, 7.8, [0, 72]),
      boltRun(5, 32, 44), boltRun(6, 33, 37),
      roller(36, 41),
      hoist(45, 46, GROUND, 9, 4.4),
      ledge(39, 44, 9),
      boltRun(11, 39, 43),
      golden(12, [41]),
      blueprint(11, 38),                  // world 4's, off the end of the high deck

      checkpoint(48),

      // the one hanging load, where it is lit. The row runs straight under it.
      girderBeam(49, 55, 7),
      swingBall(52, 8),
      boltRun(5, 49, 55),
      roller(57, 60),
      boltRun(5, 57, 60),

      // 4 · SHINE ── what is asleep in the hole wakes up, and is the way over it
      machine('floodlight', 65, [61, 71]),
      boltRun(5, 62, 67),
      garden(72, 79, [[73, 4], [77, 4]]),
      boltRun(5, 73, 79),
      bulbs(81.5, 91.1, 7.8, [0, 1e3]),
      boltRun(5, 82, 90), boltRun(6, 84, 88),

      // 5 · THE DARK HILLS ── a hill, a hole, and the highest hill there is
      hill(...DARK_A), boltHill(DARK_A, 96, 103),
      pit(105, 107), boltArc(5, 104, 108, 2),
      hill(...DARK_B), boltHill(DARK_B, 111, 117),
      golden(11, [115]),
      flagAt(127.5),

      shot(6, 20, { z: 33, y: 3.0, lead: 2.4 }),
      shot(20, 34, { z: 39, y: 4.2, lead: 2.6 }),
      shot(34, 56, { z: 42, y: 4.0, lead: 2.2 }),
      shot(56, 63, { z: 43, y: 3.8, lead: 2.4 }),
      shot(63, 80, { z: 41, y: 3.4, lead: 3.4, minW: 14 }),
      shot(80, 96, { z: 43, y: 3.8, lead: 2.4 }),
      shot(92, 131, { z: 41, y: 3.6, lead: 4, minW: 13 }),
    ],
  },

  // ── LEVEL 12 / WORLD 4-3 — LAST LIGHTS ───────────────────────────────
  // ALL OF IT. The tarp throws him up and the power goes while he is in the
  // air. One button gives him half the belt line; the next one sets the dark
  // running after him, lamp by lamp, over a hole and past a roller, to the
  // third. Then the floodlight, a stair of flowers, and the biggest light there is.
  {
    name: 'LEVEL 12 — LAST LIGHTS',
    idea: 'the dark runs after him',
    w: 130,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 9), boltRun(6, 6, 9),
      belt(9, 14, GROUND - 1, 1),
      boltRun(5, 10, 14), boltRun(6, 10, 14),
      tarp(15, 17, GROUND - 1),
      boltCol(16, 6, 9),
      golden(8, [17]),

      // 1 · THE BIG CLUNK
      lights({ cut: 15.6, eyes: [27.3] }),
      boltRun(5, 19, 28), boltRun(6, 19, 22),
      hopper(23, 26),
      button(29, [0, 40]),
      belt(32, 37, GROUND - 1, 1),
      boltRun(5, 32, 37), boltRun(6, 32, 37),
      crates(40.4, 3),

      // 2 · RUN ── up on the block is the one that starts it
      mound(44, 47, 2),
      button(45, [40, 62], { cy: 6, chase: true }),
      checkpoint(49.5),
      boltCol(46, 8, 8),
      boltRun(5, 48, 51), boltRun(6, 48, 51),
      pit(53, 55),
      boltArc(5, 52, 56, 2),
      golden(7, [54]),
      crates(58.6, 3),                          // a roller stood here and stopped him, with the dark at his heels
      boltRun(5, 57, 61), boltRun(6, 57, 61),
      button(65, [0, 74]),

      // 3 · THE CLIMB ── three of them asleep, each higher than the last, and at
      // the top the last lamp of all, which brings back every other
      machine('floodlight', 70, [67, 72]),
      boltRun(5, 66, 72), boltRun(6, 66, 72),
      garden(80, 82, [[74, 6], [76, 8], [78, 10]], 8),
      boltsAt(7, [74, 75]), boltsAt(9, [76, 77]), boltsAt(11, [78, 79]), boltRun(13, 80, 82),
      boltRun(5, 86, 90),
      golden(15, [81]),
      sign(87.5, 11.6, 2.4, 79.6, [0, 1e3]),

      crates(90, 3),

      // 4 · THE PARADE ── every light is on, and all of it is his
      tarp(94, 96, GROUND - 1), boltCol(95, 6, 8),
      girderBeam(98, 106, 7), hopper(99, 105, 8), boltRun(9, 99, 105),
      bulbs(96.5, 121.5, 13.6, [0, 1e3]),
      hill(...PARADE), boltHill(PARADE, 108, 117),
      flagAt(122.5, true),
      exitAt(126),

      shot(8, 28, { z: 38, y: 3.4, lead: 2.6 }),
      shot(28, 46, { z: 38, y: 3.6, lead: 2.8 }),
      shot(46, 64, { z: 38, y: 3.4, lead: 1.4 }),
      shot(64, 80, { z: 45, y: 4.2, lead: 4, minW: 14 }),
      shot(80, 96, { z: 45, y: 4.2, lead: 2.6 }),
      shot(92, 130, { z: 43, y: 4.2, lead: 3.4, minW: 13 }),
    ],
  },
];
