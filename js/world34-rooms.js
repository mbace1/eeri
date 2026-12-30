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

import { marble } from './marble-parts.js?v=126';
import { hill, boltHill, indoors } from './land-parts.js?v=126';
import { cart } from './cart-parts.js?v=126';
import { bridge as road } from './site-parts.js?v=126';
import { flume, boltFlume } from './flume-parts.js?v=126';
import { fireworks, boltWork } from './firework-parts.js?v=126';
import { zip, boltZip } from './zip-parts.js?v=126';
import { moose, bear, hare, fox, squirrel, badger } from './forest-parts.js?v=126';
import { rest, again } from './rest-parts.js?v=126';
import { lanterns, clock, moon, kiosk } from './night-parts.js?v=126';
import { pile, snapper, puffer, thrower } from './foe-parts.js?v=126';
import { mushrooms, pail, treehouse, bridge, lookout, seed, hut } from './treetop-parts.js?v=126';
import {
  ground, turn, tower, mound, ledge, girderBeam, pit, bank, brickWall, chasm,
  machine, robot, hopper, roller, swingBall, hazard, startAt, exitAt, shot,
  girderStack, scaffold, checkpoint, flagAt, golden, blueprint, belt, tarp, hoist,
  boltRun, boltArc, boltCol, boltsAt, shallow, crates, dominoes, ladder, loose, GROUND,
} from './parts.js?v=126';
import { sawbench, bandsaw, shredder, chuteAt } from './works-parts.js?v=126';
import { timber, topple, catapult, cliff, crown, stand, chips, lorry } from './world3-parts.js?v=126';
import { lights, button, bulbs, sign, garden } from './world4-parts.js?v=126';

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

const WOODS = [[130, 0], [135, 3.4], [138, 3.4], [141, 1.4], [145, 4.4], [148, 4.4], [154, 0]];
const DOWN = [[157, 6], [159, 6], [168, 0]];
const KNOLL = [[296, 0], [301, 3], [304, 1.4], [308, 3.4], [314, 0]];
const RAMP = [[152, 5], [154, 5], [162.5, 0]];
const NIGHT_A = [[358, 0], [362, 3], [366, 1.2], [371, 3.6], [377, 0]];
const DARK_A = [[131, 0], [135, 3], [136, 3], [140, 0]];
const PARADE = [[143, 4], [145, 4], [154.5, 0]];
const DARK_B = [[145, 0], [151, 4.4], [153, 4.4], [160, 0]];

export const WORLD34_ROOMS = [
  // ── LEVEL 7 / WORLD 3-1 — THE CUT BANK ──────────────────────────────
  // One idea: THE TREE IS THE BRIDGE. A yellow tree with a wedge cut out of it
  // stands by a hole. First a small hole anybody could jump, then one nobody
  // could, then the biggest of all, behind the bank the skidder digs: that one gets
  // stuck half way, and comes down when he walks up to it.
  {
    name: 'LEVEL 7 — THE CUT BANK',
    idea: 'the tree is the bridge',
    w: 378,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 13),

      // 1 · THE FIRST ONE ── small, and in plain sight from the start
      timber(15, 17, 7),
      boltRun(5, 14, 19),

      // the bear is asleep: up off its tummy, on to the shelf
      bear(23.6),
      boltCol(23, 5, 9),
      golden(10, [24]),
      ledge(27, 32, 7),
      boltRun(9, 27, 32),
      robot(28, 31, 'skitter', 8),
      hopper(28, 32),
      boltRun(5, 27, 32),

      // 2 · THE BIG ONE ── eight wide. No jump clears that.
      timber(40, 47, 7.5),
      boltRun(5, 36, 47),
      checkpoint(55),
      snapper(52.5), boltCol(52, 8, 10),        // that is not a stump

      // 3 · THE FELLER ── boxes to drive through, and then trees to cut
      machine('skidder', 61, [58, 80]),
      crates(67.5, 3),
      boltRun(5, 55, 62),
      stand(70, 74, 78),
      boltRun(5, 71, 73), boltRun(5, 75, 75),

      // 4 · THE GIANT ── nine wide, three bites, and it is the bridge
      timber(82, 90, 9, 'saw'),
      boltRun(5, 81, 91), boltRun(6, 83, 89),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(93, 'owl', 0),

      // 5 · OVER THE HILLS ── through the wood on a moose, and nothing falls
      moose(113.4, 154.6),
      hill(...WOODS), boltHill(WOODS, 131, 150),

      // 6 · A VILLAGE UP IN THE TREES ── a mushroom tree to bounce up, a bucket that lifts him to
      // the treehouse, a rope bridge to the lookout, and a maple seed to come down on (js/treetop-parts.js)
      checkpoint(156.9), mushrooms(160.5, 3),
      boltCol(158, 7, 9), boltCol(162, 10, 12),
      golden(14, [158]),
      pail(166, 10),
      ...treehouse(166.1),
      boltRun(11, 168, 171),
      bridge(173.5, 10, 181.2, 11),
      boltRun(11, 175, 180),
      ...lookout(179.8),
      boltRun(12, 182, 184),
      seed(186.7, 11, 203.5),
      hut(207.5),
      boltRun(5, 205, 209),

      // ═══ THE SECOND HALF ═══ (v22.8)
      checkpoint(212.6), turn(217), badger(220.5),

      // 7 · ANOTHER ONE TO CLIMB ── mushrooms, and along the shelf
      mushrooms(226, 2), boltCol(224, 7, 9), ledge(230, 238, 8), boltRun(10, 230, 238), robot(231, 237, 'skitter', 9), hopper(232, 236), boltRun(5, 230, 238),

      // 8 · THE DIGGER ── the bank is in the way, and there is an old tower on it
      checkpoint(243), machine('excavator', 252, [246, 264], 'leaves'), crates(247.5, 3), boltRun(5, 246, 256), boltRun(6, 249, 255),
      bank(260, 263, 3), tower(265, 267), boltRun(5, 264, 268),

      // ── A BREATH ──
      ...again(270, 'hedgehog', 3, 'leaves', 'still'),

      // 9 · THE LOG RIDE ── up the chain, over the top, and down (js/flume-parts.js)
      checkpoint(296), flume(300, 338, 7), boltFlume(300, 338, 7, 304, 311), boltFlume(300, 338, 7, 314, 322, 2), golden(12, [316]),

      // 10 · THE LAST TREE ── it is the bridge
      snapper(345), timber(352, 359, 7.5), boltRun(5, 348, 360), boltRun(6, 352, 359), crates(364, 4), boltsAt(5, [345, 346]),
      flagAt(371),

      shot(4, 21, { z: 38, y: 3.4, lead: 3 }),
      shot(21, 34, { z: 38, y: 3.4 }),
      shot(30, 52, { z: 44, y: 4.6, lead: 4.6, minW: 13 }),
      shot(52, 74, { z: 40, y: 3.6, lead: 3 }),
      shot(74, 96, { z: 45, y: 4.8, lead: 4.6, minW: 14 }),
      shot(128, 156, { z: 40, y: 3.4, lead: 4, minW: 13 }),
      shot(156, 204, { z: 45, y: 5, lead: 4, minW: 14 }),
      shot(217, 241, { z: 40, y: 4, lead: 3, minW: 12 }),
      shot(241, 270, { z: 41, y: 3.6, lead: 4, minW: 13 }),
      shot(294, 342, { z: 44, y: 5, lead: 4, minW: 14 }),
      shot(342, 368, { z: 43, y: 4.4, lead: 4.4, minW: 13 }),
    ],
  },

  // ── LEVEL 8 / WORLD 3-2 — THE TIMBER LIFT ───────────────────────────
  // One idea: THEY COME AFTER YOU. A row of thin yellow trees, and they fall at
  // his heels, one after another, for as long as he runs. Up on the lift to
  // see it from, then a short row, the log across the gap, and the long one.
  {
    name: 'LEVEL 8 — THE TIMBER LIFT',
    idea: 'the trees at your heels',
    w: 390,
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
      pile(17, 20),

      // 2 · A SHORT ROW ── run, and over the hole at the end of it
      topple(25, 5, 2.2),
      boltRun(5, 25, 38), boltRun(6, 29, 34),
      pit(41, 43),
      boltArc(5, 40, 44, 2),
      checkpoint(46),
      roller(47, 51),
      boltRun(6, 47, 51), boltRun(5, 45, 46),

      // 3 · UP THROUGH THE TREES ── he stands in the basket, and it goes up
      machine('cherrypicker', 53.5, [51, 60], 'fruit'),
      crown(56.5, 9, 2),
      boltCol(56, 7, 11), boltCol(57, 8, 10),
      crown(60, 12, 2),
      boltCol(59, 11, 13), boltCol(60, 11, 13),
      cliff(62, 69, 6),
      boltRun(11, 63, 69),

      // 4 · THE LONG ROW ── eight of them, all the way to the flag
      topple(72, 8, 2.1),
      boltRun(5, 72, 90), boltRun(6, 76, 84),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(93, 'beaver', 2), hare(96, 127),

      // 5 · THE GIANT TREE ── in between the roots. There is a way up inside it,
      // and a door at the top, out on to a branch
      indoors('tree', 134, 149, 15, { way: [GROUND, 11], up: 135.4 }),
      tarp(137, 138, GROUND - 1), boltCol(137, 6, 8),
      ledge(140, 148, 7), robot(141, 144, 'roller', 8), boltRun(9, 140, 144),
      ladder(145, 8, 10), ledge(146, 148, 10), boltRun(12, 146, 148),
      golden(13, [144]),
      ledge(150, 156, 10), boltRun(12, 150, 155), squirrel(152.6, 154.8, 11),
      hill(...DOWN), zip(156, 11, 179.5, GROUND), boltZip(156, 11, 179.5, GROUND, 164, 176, 6),
      thrower(171.5, 168.4, 174.6),

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      // ═══ THE SECOND HALF ═══
      crates(181.5, 3), checkpoint(184), turn(187.4),

      // 6 · THEY COME AFTER HIM AGAIN ── over a hole at the end of it
      topple(190, 6, 2.1), boltRun(5, 190, 203), pit(206, 208), boltArc(5, 205, 209, 2),

      // 7 · THE FELLER ── trees to cut, and the giant
      checkpoint(212), machine('skidder', 218, [214, 238], 'scissors'), crates(222.5, 3), boltRun(5, 214, 220),
      stand(227, 231, 235, 'tulip'), boltRun(5, 228, 230), timber(240, 248, 9, 'saw'), boltRun(5, 239, 249),

      // ── A BREATH ──
      ...again(251, 'owl', 1, 'leaves', 'spin'), hare(254, 284),

      // 8 · THROUGH THE WOOD ── on the moose
      moose(290, 323, 'caterpillar'), hill(...KNOLL), boltHill(KNOLL, 298, 311), pit(317, 318), boltArc(6, 316, 319, 1),

      // 9 · UP WITH THE TREES ── stand on the red end
      checkpoint(325.6), catapult(329, 337.5, 10, 3.7), boltsAt(8, [331]), boltsAt(11, [333]), ledge(335, 346, 9), boltRun(11, 336, 344), golden(12, [345]), pile(341, 344), boltRun(5, 340, 346),
      bear(351, 'frog'), boltCol(351, 6, 9),

      // ── THE MARBLE RUN ──
      ...marble(357, 'owl', 'nut'),
      flagAt(385),

      shot(10, 24, { z: 40, y: 3.5 }),
      shot(23, 46, { z: 40, y: 3.6, lead: 1.2, minW: 12 }),
      shot(46, 70, { z: 42, y: 3.7, lead: 2 }),
      shot(70, 96, { z: 41, y: 3.6, lead: 1.2, minW: 12 }),
      shot(130, 150, { z: 42, y: 4.4, lead: 1.6, minW: 12 }),
      shot(150, 181, { z: 43, y: 4.2, lead: 4, minW: 13 }),
      shot(187, 211, { z: 41, y: 3.6, lead: 1.6, minW: 12 }),
      shot(211, 251, { z: 44, y: 4.6, lead: 4, minW: 14 }),
      shot(288, 324, { z: 41, y: 3.6, lead: 4, minW: 13 }),
      shot(324, 353, { z: 44, y: 5, lead: 3, minW: 13 }),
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
    w: 410,
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12),

      badger(8.6, 'mole'),
      // 1 · UP ── the red end of the board is the end to stand on
      catapult(13, 21.5, 10, 3.7, 'mallet'),
      boltsAt(6, [14]), boltsAt(8, [15]), boltsAt(10, [16]), boltsAt(11, [17]), boltsAt(12, [18, 19]),
      ledge(19, 30, 9),
      boltRun(11, 20, 28),
      robot(27, 30, 'skitter', 10),
      pile(25, 28),
      boltRun(5, 23, 31), boltRun(6, 24, 30),

      // 2 · HIGHER ── the same again, to the top of the wood
      catapult(34, 42.5, 12, 5.4, 'mallet'),
      boltsAt(8, [35]), boltsAt(11, [36]), boltsAt(13, [37]), boltsAt(14, [38, 39]),
      ledge(40, 44, 11), ledge(47, 50, 11),
      boltRun(13, 41, 47),
      golden(14, [49]),
      boltRun(5, 41, 46),

      // 3 · MIND YOUR HEAD ── a deck over him, so along first and then up. And
      // whoever drives back again up there finds what is lying on top of it
      machine('cherrypicker', 53.5, [51, 64], 'squeeze'),
      ledge(55, 59, 9),
      boltRun(11, 55, 58),
      crown(62.5, 10.5, 2, 'blossom'),
      boltCol(62, 8, 11), boltCol(63, 9, 11),
      cliff(66, 70, 7),

      // 4 · EVERYTHING ── trees behind, a hole ahead, and the giant over it
      topple(72, 4, 1.9, 3.6, 'toadstool'),
      boltRun(6, 72, 81),
      timber(82, 88, 5.6),
      boltRun(6, 82, 87),

      // 5 · THE LOG LORRY ── the trees that came down go on it, somebody drives,
      // and he rides the logs to the mill (owner, 2026-12-27: "the truck should be
      // bringing logs to the saw mill")
      crates(92, 3), checkpoint(97),
      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(98, 'hedgehog', 3), fox(100.5, 109.6, 121),

      lorry(127, 146), boltRun(7, 132, 143), crown(133.5, 8.6, 1.9, 'blossom'), crown(141, 8.6, 1.9, 'blossom'),
      golden(8, [137]),

      // 6 · THE SAWMILL ── the belt goes to the saw, so mind it; the chipper blows
      // him up to the loft
      indoors('mill', 155, 177, 13, { way: [GROUND, 9], up: 166.8 }),
      belt(158, 164, GROUND - 1, 1), hazard(162, 'saw'), boltRun(5, 157, 159),
      chips(168.5, 9), girderBeam(170, 176, 8), boltRun(10, 171, 175),
      robot(171, 175, 'hopper', 9),

      // 7 · THE YARD BEHIND IT ── everything the mill has, at work (js/works-parts.js). The shredder's
      // chips come down on a lid, and up he goes
      checkpoint(180), sawbench(183), robot(187, 189, 'skitter'),
      bandsaw(192.4), robot(196, 197.5, 'hopper'),
      shredder(201), chips(chuteAt(201), 9), girderBeam(208, 214, 8), boltRun(10, 208, 213), boltRun(11, 209, 213), boltRun(5, 209, 214),

      // ═══ THE SECOND HALF ═══
      crates(217, 3), boltsAt(5, [218, 219]), checkpoint(219.8), turn(222),

      // 8 · AT HIS HEELS
      topple(225, 6, 2, 3.6, 'toadstool'), boltRun(5, 225, 236), snapper(241.5), boltCol(241, 7, 10),

      // 9 · THE BIG LOG RIDE ── what the mill has the water for
      checkpoint(244.6), flume(249, 292, 9, 'acorn'), boltFlume(249, 292, 9, 253, 263), boltFlume(249, 292, 9, 264, 278),

      // ── A BREATH ──
      ...again(296, 'beaver', 3, 'leaves', 'lift'),

      // 10 · THE CRANE TRUCK ── the road has gone, and it lays another
      checkpoint(322), machine('cranetruck', 329, [325, 339]), road(341, 'logs'), boltRun(5, 342, 354), boltRun(6, 345, 349),

      // 11 · THE TOP OF THE WOOD ── the big tree on the board, along the top, and home by the wire
      catapult(361, 369.5, 12, 5.4, 'mallet'), boltsAt(9, [362]), boltsAt(12, [364]), ledge(367, 376, 11), boltRun(13, 367, 375), golden(14, [374]),
      zip(376.6, 12, 396, GROUND), boltZip(376.6, 12, 396, GROUND, 380, 393, 2), hopper(381, 385), pile(388, 391),
      flagAt(400, true),
      exitAt(404.6, 7),

      shot(4, 32, { z: 44, y: 5.2, lead: 3.4, minW: 13 }),
      shot(30, 50, { z: 46, y: 6, lead: 3.4, minW: 13 }),
      shot(50, 71, { z: 43, y: 3.9, lead: 2 }),
      shot(71, 96, { z: 44, y: 4.4, lead: 3.4, minW: 13 }),
      shot(116, 153, { z: 42, y: 3.6, lead: 3.4, minW: 13 }),
      shot(153, 179, { z: 41, y: 3.8, lead: 2.4, minW: 12 }),
      shot(179, 218, { z: 42, y: 4.4, lead: 3, minW: 13 }),
      shot(218, 245, { z: 41, y: 3.8, lead: 2, minW: 13 }),
      shot(245, 295, { z: 46, y: 5.6, lead: 4, minW: 14 }),
      shot(322, 358, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(358, 408, { z: 45, y: 5, lead: 3.4, minW: 13 }),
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
    w: 396,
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
      pile(35, 38),
      pit(42, 44),
      boltArc(5, 41, 45, 2),
      boltRun(5, 46, 50), boltRun(6, 47, 50),

      // 3 · THE BUTTON ── and the belt behind it starts with the lamps
      button(51, [0, 260]),
      boltCol(52, 6, 7),
      belt(55, 62, GROUND - 1, 1),
      boltRun(5, 54, 62), boltRun(6, 55, 62),
      checkpoint(63.4),
      crates(65.4, 4),
      snapper(69.5),

      // 4 · THE RIDE ── NOTHING stands between the machine and the bank
      machine('loader', 74, [66, 92]),
      boltRun(5, 66, 75), boltRun(6, 66, 66), boltRun(6, 71, 73), boltCol(69, 7, 10),
      bank(84, 88, 3),
      boltRun(5, 89, 92), boltRun(6, 89, 92),   // only once it is dug

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(94, 'moth', 1),

      // 5 · THE DEPOT ── in under the shelves, up in the goods lift, along the
      // belt, and out over the roof of the loading bay
      indoors('shed', 133, 151, 13, { way: [GROUND, 9], up: 134.9 }),
      roller(140, 148), boltCol(136, 5, 8), boltCol(137, 6, 8),
      hoist(136, 137, GROUND, 8, 4), ledge(138, 140, 8), belt(141, 146, 8, 1), ledge(147, 150, 8), boltRun(10, 139, 146),
      golden(11, [148]),
      hill(...RAMP), boltHill(RAMP, 154, 158), 

      // 6 · THE LANTERNS ── each of them sings when he lands on it, and all of them are one song. Then buns
      checkpoint(163.2), crates(165.4, 3),
      lanterns([[171, 6], [173.2, 6.5], [175.4, 7], [177.6, 6.5], [179.8, 7], [182, 7.5], [184.2, 7]]),
      lanterns([[187.5, 6], [189.7, 6.5], [191.9, 7], [194.1, 7.5], [196.3, 7], [198.5, 6.5], [200.7, 6]], 7),
      kiosk(207.5),

      // ═══ THE SECOND HALF ═══ (v22.8)
      checkpoint(211.4), turn(216),
      hopper(219, 223), belt(225, 231, GROUND - 1, 1), boltRun(5, 225, 231), boltRun(6, 225, 231), crates(233.6, 4),

      // 7 · FIREWORKS ── from one tube to the next, and the whole sky at the end (js/firework-parts.js)
      fireworks(239, 5, 5), boltWork(239, 5, 5, 3),

      // 8 · THE FAR END IS DARK ── and somebody is asleep in the hole
      checkpoint(264), machine('floodlight', 270, [266, 276]), boltRun(5, 267, 273),
      garden(277, 284, [[278, 4], [282, 4]]), boltRun(5, 278, 284), bulbs(286.5, 296.1, 7.8, [0, 1e3]), boltRun(5, 287, 295), boltRun(6, 288, 292),

      // ── A BREATH ──
      ...again(298, 'owl', 1, 'clouds', 'beat'),

      // 9 · UP THE CLOCK ── and off along the shelf
      clock(340), ledge(344, 351, 9), boltRun(11, 344, 350), golden(12, [351]), pile(346, 350),

      // 10 · THE NIGHT CAR ── over the last of the hills
      cart(355, 383.4, { how: 'rocket' }), hill(...NIGHT_A), boltHill(NIGHT_A, 360, 374), pit(379, 380), boltArc(5, 378, 381, 1), crates(387, 3),
      flagAt(390),

      shot(10, 26, { z: 36, y: 3.2, lead: 2.6 }),
      shot(26, 50, { z: 34, y: 3.2, lead: 2.8 }),
      shot(50, 66, { z: 38, y: 3.4, lead: 3 }),
      shot(66, 96, { z: 42, y: 3.6, lead: 2.6 }),
      shot(129, 152, { z: 40, y: 3.8, lead: 2.4, minW: 12 }),
      shot(152, 166, { z: 40, y: 3.4, lead: 4, minW: 13 }),
      shot(166, 205, { z: 36, y: 3, lead: 3, minW: 13 }),
      shot(205, 214, { z: 38, y: 3.4, lead: 2, minW: 13 }),
      shot(216, 236, { z: 38, y: 3.4, lead: 2.6, minW: 13 }),
      shot(236, 263, { z: 44, y: 5.4, lead: 2.6, minW: 13 }),
      shot(263, 298, { z: 41, y: 3.4, lead: 3.4, minW: 14 }),
      shot(335, 353, { z: 46, y: 6.4, lead: 2.4, minW: 13 }),
      shot(353, 385, { z: 40, y: 3.4, lead: 4, minW: 13 }),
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
    w: 388,
    parts: [
      ground(), startAt(4.5),
      lights({ dark: true, eyes: [34.6, 86] }),

      // 1 · THE FIRST STRING
      bulbs(7, 16.6, 7.8, null, 0, 'neon'),
      boltRun(5, 6, 16), boltRun(6, 6, 10),
      pile(11, 14),

      // 2 · UP ── a string over boards that drop behind him
      // the block is in the way, and the only way off it is up
      mound(17, 20, 2),
      boltCol(20, 7, 10),
      ledge(21, 21, 7),
      loose(22, 30, 7),
      bulbs(21.5, 31.1, 10.9, null, 7, 'neon'),
      boltRun(9, 21, 30), boltRun(10, 22, 30),
      crates(26, 3),

      // 3 · ALONG ── and the big lamps come on. A lift, for whoever wants it.
      bulbs(33.5, 43.1, 7.8, [0, 72], 0, 'neon'),
      boltRun(5, 32, 44),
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
      snapper(58.5),
      boltCol(58, 7, 10),

      // 4 · SHINE ── what is asleep in the hole wakes up, and is the way over it
      machine('floodlight', 65, [61, 71], 'fireflies'),
      boltRun(5, 62, 67),
      garden(72, 79, [[73, 4], [77, 4]], 0, 'mushrooms'),
      boltRun(5, 73, 79),
      bulbs(81.5, 91.1, 7.8, [0, 1e3], 0, 'neon'),
      boltRun(5, 82, 90), boltRun(6, 84, 84),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(93, 'bat', 0),

      // 5 · THE DARK HILLS ── a hill, a hole, and the highest hill there is
      cart(113.4, 160, { how: 'ghosts' }),
      hill(...DARK_A), boltHill(DARK_A, 132, 139),
      pit(141, 143), boltArc(5, 140, 144, 2),
      hill(...DARK_B), boltHill(DARK_B, 147, 153),
      golden(11, [151]),

      // 6 · THE CLOCK ── up on one of its hands, a bell at the top, and off over the shelf
      checkpoint(163.4), clock(169.5, 'wheel'),
      ledge(174, 180, 9), boltRun(11, 174, 179), ledge(182, 184, 6), boltRun(8, 182, 184), roller(176, 181),

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      ...marble(192, 'bat', 'glow'),

      // ═══ THE SECOND HALF ═══
      crates(219, 3), checkpoint(221.4), turn(224.8), snapper(228), boltCol(228, 7, 10), pile(231, 234), boltRun(5, 230, 238),

      // 7 · THE LANTERN SONG AGAIN ── higher
      lanterns([[237, 6], [239.2, 6.5], [241.4, 7], [243.6, 7.5], [245.8, 8], [248, 7.5], [250.2, 7]], 0, 'umbrellas'),

      // 8 · THE LOADER ── the bank is in the way
      checkpoint(254), machine('loader', 261, [256, 278], 'stars'), boltRun(5, 256, 268), boltRun(6, 256, 264), crates(265.6, 3), bank(270, 274, 3), boltRun(5, 275, 279), boltRun(6, 275, 279),

      // ── A BREATH ──
      ...again(281, 'moth', 0, 'clouds', 'slide'),

      // 9 · THE BELTS ── one with him, one against him, and up over the top in the lift
      belt(319, 324, GROUND - 1, 1), boltRun(5, 319, 324), boltRun(6, 319, 324), crates(327, 3), belt(329, 333, GROUND - 1, -1), boltRun(5, 329, 333), boltRun(6, 329, 333),
      hoist(318, 319, GROUND, 9, 4.4), ledge(320, 326, 9), loose(327, 333, 9), boltRun(11, 321, 333), ledge(334, 338, 9), golden(12, [338]), robot(335, 337, 'hopper', 10),

      // 10 · HOME ON THE MOON
      hopper(334, 336), moon(344, 376), dominoes(352, 9, 'float'), crates(371, 4),
      flagAt(381.5),

      shot(6, 20, { z: 33, y: 3.0, lead: 2.4 }),
      shot(20, 34, { z: 39, y: 4.2, lead: 2.6 }),
      shot(34, 56, { z: 42, y: 4.0, lead: 2.2 }),
      shot(56, 63, { z: 43, y: 3.8, lead: 2.4 }),
      shot(63, 80, { z: 41, y: 3.4, lead: 3.4, minW: 14 }),
      shot(80, 96, { z: 43, y: 3.8, lead: 2.4 }),
      shot(128, 163, { z: 41, y: 3.6, lead: 4, minW: 13 }),
      shot(163, 183, { z: 46, y: 6.4, lead: 2.4, minW: 13 }),
      shot(183, 186, { z: 40, y: 3.6, lead: 2, minW: 13 }),
      shot(224, 253, { z: 40, y: 4, lead: 3, minW: 13 }),
      shot(253, 281, { z: 42, y: 3.6, lead: 2.6 }),
      shot(316, 341, { z: 42, y: 4.4, lead: 2.6, minW: 13 }),
      shot(341, 379, { z: 41, y: 5.6, lead: 3, minW: 13 }),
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
    w: 404,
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
      pile(23, 26),
      button(29, [0, 40], { how: 'bell' }),
      belt(32, 37, GROUND - 1, 1),
      boltRun(5, 32, 37), boltRun(6, 32, 37),
      crates(40.4, 3),

      // 2 · RUN ── up on the block is the one that starts it
      mound(44, 47, 2),
      button(45, [40, 62], { cy: 6, chase: true, how: 'bell' }),
      checkpoint(51.6),
      boltCol(46, 8, 8),
      boltRun(5, 48, 51), boltRun(6, 48, 51),
      pit(53, 55),
      boltArc(5, 52, 56, 2),
      crates(58.6, 3),                          // a roller stood here and stopped him, with the dark at his heels
      boltRun(5, 57, 61), boltRun(6, 57, 61),
      button(65, [0, 74], { how: 'bell' }),

      // 3 · THE CLIMB ── three of them asleep, each higher than the last, and at
      // the top the last lamp of all, which brings back every other
      machine('floodlight', 70, [67, 72], 'stars'),
      boltRun(5, 66, 72), boltRun(6, 66, 72),
      garden(80, 82, [[74, 6], [76, 8], [78, 10]], 8, 'zodiac'),
      boltsAt(7, [74, 75]), boltsAt(9, [76, 77]), boltsAt(11, [78, 79]), boltRun(13, 80, 82),
      boltRun(5, 86, 90),
      golden(15, [81]),
      sign(87.5, 11.6, 2.4, 79.6, [0, 1e3]),

      crates(90, 3),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(93, 'forklift', 2),

      // 4 · THE PARADE ── every light is on, and all of it is his
      tarp(130, 132, GROUND - 1), boltCol(131, 6, 8),
      girderBeam(134, 142, 7), robot(136, 140, 'skitter', 8), boltRun(9, 135, 141),
      bulbs(132.5, 157.5, 13.6, [0, 1e3], 0, 'floats'),
      hill(...PARADE), boltHill(PARADE, 144, 153),

      // 5 · THE MOON ── the last ride home, slowly, over all the roofs, and stars to touch on the way
      moon(163, 194, 'bed'),

      // ═══ THE SECOND HALF ═══
      checkpoint(196.8), crates(199, 3), turn(202.4), snapper(205.6), crates(208.6, 4), boltsAt(5, [204, 205, 206]),

      // 6 · UP AND OVER ── thrown up on to the pipes, and two boxes with eyes on them
      tarp(212, 214, GROUND - 1), boltCol(213, 6, 8), girderBeam(216, 224, 7), robot(218, 222, 'skitter', 8), boltRun(9, 217, 223), hopper(218, 222), boltRun(5, 216, 224), boltRun(6, 217, 224),

      // 7 · THE CRANE TRUCK ── there is a hole in the road, and it lays another
      checkpoint(228), machine('cranetruck', 234, [230, 245]), road(247, 'keys'), boltRun(5, 248, 260), boltRun(6, 251, 255), hopper(264, 268),

      // ── A BREATH ──
      ...again(270, 'mole', 1, 'clouds', 'drop'),

      // 8 · THE BUNS, AND A SONG
      kiosk(312, 'icecream'), boltRun(5, 308, 316), boltsAt(6, [311, 312]), lanterns([[318, 6], [320.2, 6.5], [322.4, 7], [324.6, 6.5], [326.8, 7], [329, 7.5], [331.2, 7]], 0, 'bells'), crates(335, 3),

      // 9 · THE BIGGEST FIREWORKS OF ALL
      checkpoint(338.6), fireworks(343, 8, 5, 'presents'), boltWork(343, 8, 5, 3), golden(10, [370]),
      flagAt(390, true),
      exitAt(394.6, 7),

      shot(8, 28, { z: 38, y: 3.4, lead: 2.6 }),
      shot(28, 46, { z: 38, y: 3.6, lead: 2.8 }),
      shot(46, 64, { z: 38, y: 3.4, lead: 1.4 }),
      shot(64, 80, { z: 45, y: 4.2, lead: 4, minW: 14 }),
      shot(80, 96, { z: 45, y: 4.2, lead: 2.6 }),
      shot(128, 159, { z: 43, y: 4.2, lead: 3.4, minW: 13 }),
      shot(159, 195, { z: 41, y: 5.6, lead: 3, minW: 13 }),
      shot(195, 210, { z: 43, y: 4.2, lead: 3, minW: 13 }),
      shot(210, 229, { z: 41, y: 4, lead: 2.6, minW: 13 }),
      shot(229, 268, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(308, 338, { z: 40, y: 3.8, lead: 3, minW: 13 }),
      shot(338, 383, { z: 44, y: 5.4, lead: 2.6, minW: 13 }),
      shot(383, 404, { z: 43, y: 4.2, lead: 3, minW: 13 }),
    ],
  },
];
