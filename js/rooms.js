// EERI — the levels.
//
// Every room is a list of known-good pieces from js/parts.js, and nothing
// here restates a rule: a pit knows it is a hole and that a machine will not
// drive into one, a ladder knows it needs a foot and a landing, a bank knows
// it needs a bucket. `check()` walks each of these against the kid's real
// reach budget, so a room that cannot be finished — or a bolt that cannot be
// had — fails `test/rooms.mjs` rather than stranding somebody halfway.
//
// THE SHAPE OF A LEVEL (DESIGN §4, the owner's Mario/Yoshi direction), and
// it is why these rooms are laid out the way they are:
//
//   ONE IDEA PER LEVEL, IN FOUR BEATS. Introduce it alone and safe · vary
//   it · combine it with something already known · test it once, at the
//   peak. A level that introduces two ideas is two levels.
//
// The beats are marked below because the marks are the only thing that
// stops beat 2 quietly becoming another beat 1. The RIDE sits at beat 3–4,
// in the back half — `check()` enforces that much, since a ride that opens
// a level is a level whose peak is its first minute.
//
// What each level teaches:
//   1 — THE STOMP. Small things you land on. Nothing else is new.
//   2 — THE CLIMB. Ladders and decks; the room stops being a corridor.
//   3 — BOTH, and the crane. The big one, and the world's own ending.
//   4 / WORLD 2-1 — THE WATER COMES UP. The hole you fall in is the way out.
//   5 / WORLD 2-2 — THE PIPES BURST. Up, and up again, on what comes out.
//   6 / WORLD 2-3 — THE RIVER. All of it, and then the wall goes.

import { marble } from './marble-parts.js?v=126';
import { hill, boltHill, indoors } from './land-parts.js?v=126';
import { cart } from './cart-parts.js?v=126';
import { zip, boltZip } from './zip-parts.js?v=126';
import { rest, again } from './rest-parts.js?v=126';
import {
  ground, mound, ledge, girderBeam, pit, bank, brickWall, chasm, sheet, flooded,
  machine, robot, hopper, roller, hazard, swingBall, startAt, exitAt, shot,
  girderStack, scaffold, checkpoint, flagAt, golden, blueprint, belt, tarp, shallow, deep, pipe,
  bucketBot, hoist, plank, crates, tunnel, lid, tower, ladder, loose, dominoes, runaway,
  boltRun, boltArc, boltCol, turn, GROUND,
} from './parts.js?v=126';
import { fills, spout, wave, pond, ducks } from './world2-parts.js?v=126';
import { mud, carwash, bubble, sprinkler, millwheel } from './bath-parts.js?v=126';
import { raise, beam, boltBeam } from './raise-parts.js?v=126';
import { harbour } from './harbour-parts.js?v=126';
import { whale } from './whale-parts.js?v=126';
import { cliff } from './world3-parts.js?v=126';
import { bridge } from './site-parts.js?v=126';
import { pile, snapper, puffer, thrower } from './foe-parts.js?v=126';

// THE LIE OF THE LAND, for the last stretch of each level (js/land-parts.js):
// [x, height] over the ground, joined up with soft curves.
const HILLS_1 = [[128, 0], [133, 3], [136, 3], [139.5, 1], [144, 4], [146, 4], [153, 0]];
const GARDEN = [[150, 5], [153, 5], [160, 0]];
const MOUNTAIN = [[151, 8], [153, 8], [164.5, 0]];
const POND_A = [[130, 0], [134, 2.6], [137, 2.6], [141, 0]];
const POND_B = [[146, 0], [151, 3.6], [153, 3.6], [158, 0]];
const OUTFALL = [[151, 7], [153, 7], [163, 0.4], [166, 0.4], [170, 2.6], [172, 2.6], [177.5, 0]];
const SAND_A = [[127, 0], [132.5, 4], [134.5, 4], [140, 0]];
const SAND_B = [[154, 0], [158, 2.8], [159, 2.8], [163, 0]];
const DOWN_6 = [[371, 8], [373, 8], [384.5, 0]];

// …and of the second halves (v22.4)
const DOWN_2 = [[260, 6], [262, 6], [271, 0]];
const DOWN_3 = [[342, 8], [344, 8], [355.5, 0]];

export const ROOMS = [
  // ── LEVEL 1 — GROUNDWORKS ───────────────────────────────────────────
  // THINGS HAPPEN. It taught the stomp and the digger, correctly, and the kid
  // it was made for said it was boring: run, jump, machine, up, down, done.
  // Same lessons, but now the set starts it (js/events.js).
  {
    name: 'LEVEL 1 — GROUNDWORKS',
    idea: 'things happen',
    w: 371,
    parts: [
      ground(),
      startAt(4.5),

      // ── 1 · HELLO ── boxes to run through before anything asks anything,
      // then one hopper on open floor with the jump drawn over it.
      boltRun(5, 7, 9),
      crates(11, 3),
      boltRun(5, 13, 14),
      hopper(16, 21),
      boltArc(5, 15, 21, 2),

      // ── 2 · THE FLOOR GOES ── planks over a hole, six wide, which no jump
      // clears. Down he goes, and something comes down after him. Run right,
      // and the tarp at the end throws him back out into the daylight.
      // The first golden bolt is the other way: left, where nobody runs.
      tunnel(21, 41),
      lid(25, 30, true),
      golden(1, [22]),
      boltRun(1, 28, 40),
      boltRun(2, 34, 40),
      tunnel(42, 45, 3),
      tarp(42, 45, 0),
      boltCol(43, 2, 5),
      boltCol(44, 2, 4),
      boltRun(6, 24, 24),
      golden(7, [41]),
      boltArc(5, 44, 48, 2),
      // …and what he ran underneath is a place too, for whoever goes back
      boltRun(5, 32, 37),
      blueprint(7, 34),

      // ── 3 · A CHAIN ── three a bounce apart, and the one in the middle is a pile of three (js/foe-parts.js)
      checkpoint(49),
      hopper(51, 53),
      pile(54, 57),
      hopper(59, 61),
      boltRun(6, 51, 60),

      // ── 4 · THE DIGGER ── asleep, in sight. Whistle and it comes, through
      // the boxes. Then drive it back through the rest of them, dig the bank
      // that is holding the tower up, and walk out over what falls down.
      machine('excavator', 73, [62, 84]),
      crates(68, 4),
      crates(76.6, 3),
      boltRun(5, 65, 78),
      boltRun(6, 72, 78),
      bank(80, 83, 3),
      tower(86, 90),
      boltRun(6, 85, 91),
      boltRun(5, 92, 93),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(94, 'mole', 0),

      // ── 5 · THE HILLS ── nothing in the way but the ground itself: up, over,
      // down into the dip, and up the big one
      cart(114, 156.4),
      hill(...HILLS_1), boltHill(HILLS_1, 130, 149),
      crates(155, 3),

      // ═══ THE SECOND HALF ═══ twice as long as it was (v22.4), with a machine of its own
      checkpoint(160), turn(164),

      // ── 6 · BOARDS ── as tall as a door, all in a row, and one push does it
      dominoes(164, 7), boltRun(5, 164, 173),
      hopper(177, 181), boltArc(5, 176, 182, 2),

      // ── 7 · THE ROLLER ── over the tin, flat, and into the next row with all of it
      machine('flattener', 188, [184, 208]),
      sheet(195, 200, 3), boltRun(5, 201, 216),
      dominoes(206, 9, 'grow'), crates(221, 5),

      // ── 8 · BOUNCE ── one, two, three, and steel to land on in between
      tarp(226, 227, GROUND - 1), girderBeam(229, 230, 7), tarp(231, 232, GROUND - 1), girderBeam(234, 235, 7), tarp(236, 237, GROUND - 1),
      boltCol(226, 6, 8), boltRun(9, 229, 230), boltCol(232, 6, 8), boltRun(9, 234, 235), boltCol(237, 6, 8),
      golden(10, [235]),
      checkpoint(241),

      // ── 9 · HERE IT COMES ── walk under the big drum, and run
      ladder(245, 4, 6), ledge(246, 250, 6), boltCol(245, 5, 7), boltRun(8, 246, 250),
      runaway(250.4, 6, 264), crates(256, 4), boltRun(5, 253, 261),
      pit(264, 266), boltArc(5, 263, 267, 2),

      // ── A BREATH ──
      ...again(272, 'paint', 3, 'planks', 'still'),

      // ── 10 · THE FLOOR GOES, AGAIN ── he knows this one, and it is longer
      tunnel(300, 318), lid(303, 307, true), boltRun(1, 306, 317), tunnel(319, 322, 3), tarp(319, 322, 0),
      hopper(326, 328), pile(330, 333), hopper(335, 337), crates(341, 5),

      // ── 11 · BUILD IT ── half a house, and three big nails. Bang one in, and the
      // crane lets the next piece down. Then somebody moves in (js/raise-parts.js)
      raise(353.5), boltCol(348, 7, 9), boltCol(353, 7, 9), boltCol(358, 7, 9),
      flagAt(366.5),

      shot(24, 41, { z: 28, y: 2.2, floor: 4.2, lead: 2.6 }),
      shot(47, 62, { z: 34, y: 2.8 }),
      shot(62, 74, { z: 38, y: 3.2, lead: 4.6, minW: 13 }),
      shot(74, 96, { z: 38, y: 3.4, lead: 4.6, minW: 13 }),
      shot(126, 160, { z: 38, y: 3.2, lead: 4, minW: 13 }),
      shot(160, 224, { z: 41, y: 3.6, lead: 4.6, minW: 13 }),
      shot(224, 241, { z: 39, y: 4, lead: 2.6, minW: 12 }),
      shot(243, 268, { z: 37, y: 3, lead: 2.4 }),
      shot(299, 319, { z: 28, y: 2.2, floor: 4.2, lead: 2.6 }),
      shot(324, 343, { z: 35, y: 2.9 }),
      shot(343, 365, { z: 41, y: 6.2, lead: 1.5, minW: 14 }),
    ],
  },

  // ── LEVEL 2 — THE SCAFFOLD ──────────────────────────────────────────
  // THE CLIMB. Every ladder here goes up and comes back down, because a
  // level that ends higher than it started is a level whose camera never
  // gets home (DESIGN §4.2). The stomp is not re-taught — it is simply
  // there, underneath, as the thing you already know.
  {
    name: 'LEVEL 2 — THE SCAFFOLD',
    idea: 'nothing stays up',
    w: 393,
    parts: [
      ground(),
      startAt(4.5),
      boltRun(5, 7, 10),

      // ── 1 · THE DECK GOES ── one ladder, and the boards at the top of it
      // drop one by one behind his feet. Run, and there is a golden bolt off
      // the end. Stop, and he lands in the boxes that are stacked under it.
      ladder(12, 4, 7),
      ledge(13, 13, 7),
      loose(14, 19, 7),
      crates(16.6, 3),
      boltCol(12, 5, 8),
      boltRun(9, 13, 18),
      golden(9, [20]),
      hazard(23, 'steam'),

      // ── 2 · THE LONG ONE ── higher and twice as far, with the small stuff
      // going about its business underneath. Falling is only going back down.
      ladder(26, 4, 9),
      ledge(27, 27, 9),
      loose(28, 38, 9),
      boltCol(26, 5, 10),
      boltRun(11, 28, 38),
      pile(30, 33),
      roller(35, 41),
      boltRun(5, 28, 38),

      // ── 3 · A BREATHER WITH BOXES ── run through them
      crates(44.5, 4),
      checkpoint(50),
      boltRun(5, 43, 50),
      boltRun(6, 45, 50),

      // ── 4 · ONE PUSH ── the flattener (DESIGN §8.4), and what is stood up
      // on the far side of the sheet: a dozen big boards on their ends. Drive
      // through, touch the first one, and watch it go all the way.
      machine('flattener', 53, [44, 69], 'pin'),
      sheet(58, 63, 3),
      dominoes(67, 11, 'back'),
      boltRun(5, 64, 76),                 // only once the sheet is flat
      boltRun(6, 69, 76),
      // …and a head wind: a cloud that puffs, with a very soft back
      puffer(89),
      boltRun(5, 81, 85),
      boltRun(9, 88, 90), boltRun(10, 89, 89),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(94, 'paint', 1),

      // ── 5 · THE HOUSE ── in at the front door, up the ladder, and out of the
      // window at the top, down the garden
      indoors('house', 133, 149, 13, { way: [GROUND, 9], up: 135.6 }),
      hopper(139, 146), boltCol(137, 5, 8), boltRun(5, 139, 142),
      ladder(137, 4, 8), ledge(138, 148, 8),
      robot(141, 147, 'skitter', 9), boltRun(10, 140, 145),
      golden(11, [135]),
      hill(...GARDEN), boltHill(GARDEN, 153, 158), crates(161, 3),

      // ── 6 · GIRDERS ── they hang by the middle, so they tip. Up three of them, and
      // the crane takes him down on the last (js/raise-parts.js). There is floor all the way under
      mound(166, 168, 1), beam(171.8, 7.1), beam(177.2, 8.6), beam(182.6, 10.1, [195, 6.3]),
      boltRun(8, 171, 173), boltRun(10, 176, 178), hopper(172, 181), boltBeam(182.6, 10.1, [195, 6.3], 8),

      // ═══ THE SECOND HALF ═══ higher than the first, and it does not stay up either
      checkpoint(200), turn(205),

      // ── 7 · THE LIFT ── up on the hoist, along, and the boards go
      hoist(207, 208, GROUND, 9, 4), boltCol(206, 6, 10), ledge(209, 215, 9), boltRun(11, 209, 215),
      loose(216, 221, 9), boltRun(11, 217, 221), crates(219, 4),

      // ── 8 · THE LIFT TRUCK ── stand in the basket, and it goes up the wall
      machine('cherrypicker', 230, [227, 236]), boltCol(233, 7, 10),
      cliff(238, 246, 6), boltRun(11, 239, 246),
      loose(248, 254, 9), boltRun(11, 248, 254), crates(251.5, 3), ledge(256, 259, 9), golden(12, [258]),
      hill(...DOWN_2), boltHill(DOWN_2, 263, 269),
      checkpoint(274), hopper(275, 278),

      // ── 9 · MIND OUT ── somebody is throwing things away up there
      thrower(283.5, 279, 287), boltRun(5, 279, 289), crates(290, 3),

      // ── 10 · THE TALL ONE ── deck, ladder, deck, and home by the wire
      ladder(294, 4, 6), ledge(295, 300, 6), robot(296, 299, 'hopper', 7), boltRun(8, 295, 300),
      ladder(301, 4, 10), boltCol(301, 5, 10), ledge(302, 307, 10), boltRun(12, 302, 307),
      zip(307, 11, 329.5, GROUND), boltZip(307, 11, 329.5, GROUND, 312, 326, 2),
      hopper(314, 318), crates(322, 3),

      // ── A BREATH ──
      ...again(333, 'mixer', 3, 'planks', 'drop'),

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      ...marble(360, 'mole'),
      flagAt(389),

      shot(10, 24, { z: 34, y: 3.2, lead: 2.4 }),
      shot(24, 42, { z: 38, y: 4.0, lead: 2.8 }),
      shot(48, 66, { z: 44, y: 3.8, lead: 4.6, minW: 13 }),
      shot(66, 86, { z: 42, y: 3.6, lead: 5.5, minW: 13 }),
      shot(86, 114, { z: 39, y: 3.8, lead: 2.6, minW: 12 }),
      shot(150, 165, { z: 40, y: 3.4, lead: 4, minW: 13 }),
      shot(165, 198, { z: 40, y: 3.6, lead: 3, minW: 14 }),
      shot(204, 224, { z: 41, y: 4.4, lead: 2.6, minW: 12 }),
      shot(224, 247, { z: 42, y: 3.8, lead: 2 }),
      shot(247, 274, { z: 41, y: 4.2, lead: 3, minW: 13 }),
      shot(276, 291, { z: 38, y: 3.4, lead: 3, minW: 12 }),
      shot(292, 331, { z: 42, y: 4.4, lead: 3, minW: 13 }),
    ],
  },

  // ── LEVEL 3 — THE HIGH WALL ─────────────────────────────────────────
  // THE BIG ONE (DESIGN §4.2): no new verb, both of the old ones, and the
  // crane. Its flag is the big one, and past it is the gate — the world's
  // curtain, not the level's, so this is the only room that ends with Eeri
  // clocking out and walking through.
  {
    name: 'LEVEL 3 — THE HIGH WALL',
    idea: 'both verbs, and the crane',
    w: 381,
    parts: [
      ground(),
      startAt(4.5),
      boltRun(5, 7, 12),

      // ── 1 · THE PAIRING ── a hopper on a deck: the climb takes you to it
      // and the stomp takes it off. On the end of the deck, in plain sight,
      // something large is being held by something small.
      ...scaffold(15, 22, 6),
      boltCol(15, 5, 7),
      robot(16, 18, 'hopper', 7),
      boltRun(5, 16, 21),
      boltRun(8, 16, 19),
      golden(9, [18]),

      // ── 2 · RUN ── and here it comes. Through the boxes, over the hole,
      // and the hole is what stops it.
      runaway(21.4, 6, 36, 'tyre'),
      crates(29, 3),
      boltRun(5, 24, 34),
      boltRun(6, 24, 34),
      pit(36, 38),
      boltArc(5, 35, 39, 2),
      // a toolbox with teeth. Shut, it is the way up to four bolts
      snapper(44.5),
      boltRun(5, 41, 42), boltCol(44, 7, 10),

      // ── 3 · THE DECK GOES, AGAIN ── with somebody waiting under it
      ladder(48, 4, 6),
      ledge(49, 49, 6),
      loose(50, 56, 6),
      hopper(50, 55),
      boltRun(5, 50, 55),
      boltRun(8, 49, 56),
      checkpoint(59),
      hazard(63, 'steam'),

      // ── 4 · THE RIDE ── the crane, and the wall. The ball that swings at
      // you unmanned is the ball you swing at the wall once the cab is
      // yours: the room's one new object is a whole verb.
      // (73, not 66: near enough that the wall is in the picture too)
      machine('crane', 73, [40, 92]),
      crates(68.5, 3),
      boltRun(5, 64, 75),
      boltRun(6, 69, 75),

      brickWall(80, 84, 4),               // four tiles of brick
      thrower(89, 86, 92),
      boltRun(5, 86, 91),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(93, 'mixer', 2),

      // ── 5 · THE TOP OF IT ── thrown up on to the steel, up again, along the
      // very top, and all the way down the mountain to the flag
      tarp(131, 133, GROUND - 1), boltCol(132, 6, 8),
      girderBeam(135, 140, 7), boltRun(9, 135, 140),
      ladder(141, 4, 12), boltCol(141, 5, 13), girderBeam(142, 150, 12),
      robot(143, 149, 'hopper', 13), boltRun(14, 143, 149),
      golden(15, [146]),
      hill(...MOUNTAIN),
      // …or take hold of the handle, and go over all of it (js/zip-parts.js)
      zip(152.4, 12, 176, GROUND), boltZip(152.4, 12, 176, GROUND, 158, 173, 5),
      hopper(165, 169), crates(171.6, 3),            // under it, for whoever runs down instead (and his boots reach the top one)

      // ═══ THE SECOND HALF ═══
      checkpoint(180), hopper(181, 184), turn(184),

      // ── 6 · ALL OF IT ── teeth, a hole, a climb, and boards that go
      snapper(187), boltCol(186, 7, 10),
      pit(190, 192), boltArc(5, 189, 193, 2),
      ladder(195, 4, 7), ledge(196, 203, 7), robot(198, 202, 'hopper', 8), boltRun(9, 196, 203),
      loose(205, 210, 7), boltRun(9, 205, 210), roller(197, 203), crates(207.5, 4),

      // ── 7 · THE CRANE TRUCK ── there is no road, so it lays one, and drives out on it
      checkpoint(214.5),
      machine('cranetruck', 222, [217.5, 232]),
      bridge(234), boltRun(5, 235, 247), boltRun(5, 251, 254), thrower(253.5, 250, 256),
      dominoes(260, 9, 'flip'), boltRun(5, 260, 272), pile(275, 278),

      // ── A BREATH ──
      ...again(282, 'paint', 0, 'planks', 'lift'),

      // ── 8 · THE TOP, THE OTHER ONE ── up on the steel, up again, and down the last mountain
      tarp(322, 324, GROUND - 1), boltCol(323, 6, 8),
      girderBeam(326, 331, 7), boltRun(9, 326, 331),
      ladder(332, 4, 11), boltCol(332, 5, 10), girderBeam(333, 341, 11),
      robot(334, 340, 'hopper', 12), boltRun(13, 334, 339), golden(14, [337]),
      hill(...DOWN_3), boltHill(DOWN_3, 346, 351), crates(358, 5),
      flagAt(366, true),
      exitAt(370.6, 7),

      shot(20, 40, { z: 36, y: 2.8, lead: 2.4 }),
      shot(46, 60, { z: 37, y: 3.2, lead: 2.2 }),
      shot(60, 96, { z: 43, y: 3.6, lead: 2.0 }),
      shot(66, 86, { z: 43, y: 3.6, lead: 5.8, minW: 13 }),
      shot(126, 152, { z: 42, y: 4.4, lead: 2.6, minW: 12 }),
      shot(152, 178, { z: 44, y: 4.2, lead: 4.6, minW: 13 }),
      shot(178, 214, { z: 40, y: 3.6, lead: 3, minW: 12 }),
      shot(214, 258, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(258, 281, { z: 41, y: 3.6, lead: 4.6, minW: 13 }),
      shot(318, 342, { z: 42, y: 4.4, lead: 2.6, minW: 12 }),
      shot(342, 373, { z: 44, y: 4.2, lead: 4.6, minW: 13 }),
    ],
  },

  // ── LEVEL 4 / WORLD 2-1 — THE WET TRENCH ────────────────────────────
  // THE WATER COMES UP. A dry hole too wide to jump is where you have to go,
  // and going down there is what fills it (js/world2-events.js). Once short,
  // once long enough to be a boat trip, and then the world's own machine: a
  // trench that is full already, which the pump empties.
  {
    name: 'LEVEL 4 — THE WET TRENCH',
    idea: 'the water comes up',
    w: 408,
    parts: [
      ground(),
      startAt(4.5),
      boltRun(5, 6, 10),
      shallow(11, 14),
      boltRun(5, 11, 14),

      // ── 1 · IT FILLS ── the bolts go down the hole, so he does. The pipe
      // in the wall bursts, and up he comes on a raft.
      fills(18, 25),
      boltRun(5, 16, 18),
      boltRun(3, 19, 21),
      boltCol(24, 4, 7),                  // he comes up through these
      boltCol(25, 4, 7),
      golden(7, [22]),

      // ── 2 · IT IS THERE ALREADY ── wading, with a hopper in it, and one
      // short jump over the deep blue
      shallow(28, 33),
      pile(29, 32),
      boltRun(5, 28, 33),
      pond(37, 38),
      boltArc(5, 36, 39, 2),

      // ── 3 · THE BOAT TRIP ── the same hole, twice as long: the raft comes
      // for him and takes him down it. The bolts overhead are the jumps.
      fills(44, 59),
      boltRun(5, 42, 44),
      boltRun(3, 45, 47),
      boltRun(6, 48, 59),
      boltRun(7, 50, 51),
      boltRun(7, 55, 56),
      checkpoint(61),

      // ── 4 · THE PUMP ── and this one is full: too wide, and no raft. The
      // pump's range stops at the near lip, since its job is the water.
      machine('pump', 67, [62, 79]),
      crates(74, 4),
      boltRun(5, 62, 76),
      flooded(81, 85),
      boltRun(5, 81, 90),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(92, 'frog', 1),

      // ── 5 · TWO HILLS AND A POND ── down one with a run at it, and over
      cart(112.6, 157.2, { how: 'tub' }),                       // …or drive it, pond and all
      hill(...POND_A), boltHill(POND_A, 131, 139),
      pond(142, 144), boltArc(5, 141, 145, 2),
      hill(...POND_B), boltHill(POND_B, 148, 153),

      // ── 6 · BATH TIME ── a puddle nobody walks round, and a wash to run through after it. Then a
      // bubble that takes him up to where the good things are, or the path underneath
      checkpoint(159), mud(160, 164), boltRun(5, 160, 164), sprinkler(167.4),
      carwash(174), boltRun(5, 171, 177),
      bubble(183, 11.5), boltCol(183, 7, 8), golden(13, [183]), ledge(187, 192, 8), boltRun(10, 187, 192), thrower(189.5, 186, 193),
      millwheel(198.4),

      // ═══ THE SECOND HALF ═══ twice as long as it was (v22.6), with a machine of its own
      checkpoint(204), turn(206),

      // ── 7 · THE RAFT AGAIN ── he knows this one. Then two ponds, a hop each
      hopper(202, 206), fills(210, 217), boltRun(3, 211, 214), boltCol(216, 4, 6), boltCol(217, 4, 6),
      hopper(221, 224), boltRun(5, 221, 221),
      pond(227, 228), pond(233, 235), boltArc(5, 226, 229, 2), boltArc(5, 232, 236, 2),

      // ── 8 · THE DIGGER ── a bank is holding the old water tower up
      machine('excavator', 249, [240, 260], 'magnet'), crates(244, 4), crates(252.6, 3), boltRun(6, 247, 253),
      bank(256, 259, 3), tower(262, 266), boltRun(6, 261, 267),

      // ── A BREATH ──
      ...again(271, 'drip', 3, 'rings', 'slide'),

      // ── 9 · THE WHALE ── on to her back, and over the lake. Every hop on it, and she blows (js/whale-parts.js)
      whale(299, 320), boltRun(5, 303, 309), boltRun(8, 304, 316), boltRun(5, 311, 317), golden(10, [310]),
      checkpoint(324),

      // ── 10 · MUD, AND A WASH ── and somebody who huffs and puffs
      mud(328, 332, 'foam'), boltRun(5, 328, 332), carwash(339.5), puffer(350), boltRun(5, 346, 348),

      // ── 11 · UP THE SPOUT ──
      spout(357, 8), boltCol(357, 6, 9), ledge(359, 365, 7), robot(360, 364, 'hopper', 8), boltRun(9, 359, 365), crates(366.5, 3),

      // ── THE MARBLE RUN ── he sets it off, and somebody comes out of the box (js/marble-parts.js)
      ...marble(373, 'crab', 'duck'),
      flagAt(402),

      shot(8, 28, { z: 34, y: 2.6, lead: 2.4 }),
      shot(28, 42, { z: 37, y: 3.0 }),
      shot(42, 62, { z: 38, y: 2.6, lead: 3.2 }),
      shot(62, 96, { z: 42, y: 3.5, lead: 2.0 }),
      shot(126, 158, { z: 39, y: 3.2, lead: 4, minW: 13 }),
      shot(158, 179, { z: 37, y: 3.2, lead: 3.4, minW: 12 }),
      shot(179, 200, { z: 41, y: 4.2, lead: 3, minW: 13 }),
      shot(206, 239, { z: 38, y: 3, lead: 3, minW: 12 }),
      shot(239, 270, { z: 38, y: 3.4, lead: 4.6, minW: 13 }),
      shot(297, 322, { z: 42, y: 4.8, lead: 3, minW: 13 }),
      shot(326, 353, { z: 38, y: 3.2, lead: 3.4, minW: 12 }),
      shot(353, 367, { z: 40, y: 4, lead: 2.6, minW: 12 }),
    ],
  },

  // ── LEVEL 5 / WORLD 2-2 — THE PIPE RUN ──────────────────────────────
  // THE PIPES BURST. A lid that will not stay on throws you up a storey; the
  // next one, up there, throws you two; and a pipe is the way back down. The
  // far end of the level is the first time the water comes along the floor.
  {
    name: 'LEVEL 5 — THE PIPE RUN',
    idea: 'the pipes burst',
    w: 392,
    parts: [
      ground(),
      startAt(4.5),
      boltRun(5, 6, 13),

      // ── 1 · ONE LID ── and a deck to be thrown on to
      spout(15.5, 8),
      boltCol(15, 5, 10),
      ledge(17, 23, 7),
      boltRun(9, 17, 22),
      boltRun(10, 18, 21),
      hopper(18, 22),

      // ── 2 · AND AGAIN, HIGHER ── the second one is up on the deck
      ledge(24, 27, 7),
      spout(25.5, 12, 8),
      boltCol(25, 9, 14),
      ledge(27, 35, 11),
      loose(36, 39, 11),
      boltRun(13, 27, 39),
      golden(15, [31]),
      blueprint(14, 34),                  // world 2's, up where only water goes
      roller(29, 36),
      crates(38, 3),

      // ── 3 · THROUGH IT ── the pipe under the deep water, or the jump over
      pipe({ c: 46, cy: GROUND }, { c: 54, cy: GROUND }),
      pond(49, 52),
      boltRun(5, 43, 47),
      boltArc(5, 48, 53, 2),
      snapper(57.5),
      boltRun(5, 54, 60),
      boltCol(57, 7, 9), boltRun(10, 56, 59),

      checkpoint(60.6),

      // ── 4 · BATH TIME ── there is somebody under all that mud. Hose them
      // off, hop across, and what was in the big pipe comes too
      machine('washer', 65.5, [62, 69]),
      boltRun(5, 62, 65),
      ducks(71, 77, [[72, 5], [75, 5]]),
      wave(79.5, 81.5, 91),
      boltRun(5, 79, 83),
      boltRun(6, 86, 89),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(93, 'crab', 0),

      // ── 5 · THE PUMPING STATION ── indoors, and up through it on what bursts
      indoors('pump', 132, 150, 15, { way: [GROUND, 11], up: 134.6 }),
      spout(136.5, 8), boltCol(136, 6, 7),
      girderBeam(138, 141, 7), boltRun(9, 138, 139),
      spout(140.5, 11, 8), boltCol(140, 10, 10),
      girderBeam(142, 149, 10), robot(144, 148, 'hopper', 11), boltRun(12, 143, 149),
      // …and out of the window at the top: a swim ring, and the whole of the overflow to ride it down
      hill(...OUTFALL), boltHill(OUTFALL, 155, 176, 1.3, 3), cart(152.6, 178.4, { ring: true }), checkpoint(180.4),

      // ── 6 · THE HARBOUR ── slowly, over the lake: a boat that toots when he jumps, a lock that opens
      // for it, and a waterfall that opens like a curtain
      harbour(184, 209, 194, 203), boltArc(5, 184, 190, 2), boltArc(6, 196, 201, 1), boltArc(5, 205, 208, 1), boltRun(5, 210, 211),
      golden(7, [203]),                   // …and what is behind it: hop as you go under

      // ═══ THE SECOND HALF ═══
      checkpoint(214), turn(218),

      // ── 7 · THE PIPE UP ── over the water by the pipe, or under it by the jump
      pipe({ c: 222, cy: GROUND }, { c: 230, cy: 8 }, 'glass'), pond(225, 228), boltArc(5, 224, 229, 2),
      ledge(230, 236, 7), robot(232, 235, 'hopper', 8), loose(237, 241, 7), ledge(242, 244, 7), boltRun(9, 230, 244), boltRun(5, 231, 236), crates(240, 3),

      // ── 8 · THE CRANE TRUCK ── the river has taken the road, so it lays another
      checkpoint(247.5),
      machine('cranetruck', 255, [250.5, 265]),
      bridge(267, 'float'), boltRun(5, 268, 280), pile(284, 287), boltRun(5, 284, 285),

      // ── 9 · HERE IT COMES ── along the floor, and he goes with it
      wave(291.5, 293.5, 306, false, 'duck'), boltRun(5, 291, 295), boltRun(6, 297, 305), crates(300, 4),

      // ── A BREATH ──
      ...again(309, 'frog', 3, 'rings', 'beat'),

      // ── 10 · TWO LIDS UP, AND THE WIRE DOWN ── over all the ponds at once
      spout(338.5, 8), boltCol(338, 6, 9), ledge(340, 346, 7), robot(341, 343, 'hopper', 8), spout(344.5, 12, 8), boltCol(344, 10, 13),
      ledge(346, 353, 11), boltRun(13, 346, 352), golden(14, [350]),
      zip(353, 12, 377, GROUND), boltZip(353, 12, 377, GROUND, 358, 374, 2),
      pond(356, 358), pond(362, 364), hopper(367, 371), crates(373, 3),
      flagAt(385),

      shot(10, 26, { z: 38, y: 4.0, lead: 2.2 }),
      shot(26, 44, { z: 43, y: 5.4, lead: 2.2 }),
      shot(44, 58, { z: 40, y: 3.4, lead: 1.8 }),
      shot(56, 62, { z: 40, y: 3.7, lead: 3 }),
      shot(62, 70.5, { z: 40, y: 3.7, lead: 5, minW: 13.5 }),
      shot(70.5, 78, { z: 40, y: 3.7, lead: 2.6 }),
      shot(78, 96, { z: 38, y: 3.2, lead: 2.6 }),
      shot(130, 151, { z: 41, y: 4.2, lead: 2.2, minW: 12 }),
      shot(151, 182, { z: 41, y: 3.8, lead: 4, minW: 13 }),
      shot(182, 209, { z: 45, y: 5, lead: 3, minW: 13 }),
      shot(209, 246, { z: 40, y: 3.8, lead: 3, minW: 13 }),
      shot(246, 290, { z: 42, y: 3.6, lead: 4, minW: 14 }),
      shot(290, 308, { z: 39, y: 3.4, lead: 3.4, minW: 12 }),
      shot(336, 380, { z: 43, y: 4.8, lead: 3, minW: 13 }),
    ],
  },

  // ── LEVEL 6 / WORLD 2-3 — THE PUMPHOUSE ─────────────────────────────
  // THE BIG ONE. A pipe up, a trench, a lid: everything the water has done so
  // far. Then the crane knocks the pumphouse wall down, and behind the wall is
  // the tower with all of it in: the wave takes him home, thirty tiles, through
  // everything somebody had stood in the way.
  {
    name: 'LEVEL 6 — THE PUMPHOUSE',
    idea: 'the whole river',
    w: 402,
    parts: [
      ground(),
      startAt(4.5),
      boltRun(5, 6, 13),

      // ── 1 · OVER ── a pipe to a deck, or the jump underneath it
      pipe({ c: 14, cy: GROUND }, { c: 22, cy: 8 }, 'snake'),
      pond(17, 20),
      boltArc(5, 16, 21, 2),
      ledge(22, 26, 7),
      boltRun(9, 22, 26),
      boltRun(10, 22, 24),
      golden(10, [25]),

      // ── 2 · UP ── out of the trench on the raft, straight on to the lid
      fills(31, 38),
      boltRun(3, 32, 34),
      boltCol(37, 4, 6),
      boltCol(38, 4, 5),
      spout(41.5, 9),
      boltCol(41, 5, 7),
      boltCol(41, 9, 11),
      ledge(43, 47, 8),
      boltRun(10, 43, 47),
      pile(43, 46),
      boltRun(5, 43, 46),
      checkpoint(48.5),

      // ── 3 · THE WALL ── the crane, and what the wall was holding back
      machine('crane', 52, [49, 61], 'duck'),
      boltRun(5, 47, 54),
      boltRun(6, 47, 54),
      brickWall(56, 59, 4),

      // ── 4 · THE RIVER ── hold on
      wave(62, 64.5, 86, true, 'tub'),
      boltRun(5, 61, 65),
      boltRun(6, 66, 86),
      hopper(67, 70),
      crates(72.5, 4),
      pond(75, 78),
      boltRun(7, 70, 71),
      boltRun(7, 76, 77),
      crates(82.5, 4),
      boltRun(5, 87, 87),

      // ── A BREATH ── nothing to do here but look about (js/rest-parts.js)
      ...rest(90, 'drip', 2),

      // ── 5 · WHAT THE RIVER LEFT ── a bank of sand, a sail to bounce off, a
      // deck up in the pipes, and one more bank
      hill(...SAND_A), boltHill(SAND_A, 129, 136),
      tarp(141, 143, GROUND - 1), boltCol(142, 6, 8),
      girderBeam(145, 152, 8), boltRun(10, 146, 151),
      bucketBot(148, 151), crates(146.2, 4),
      hill(...SAND_B), boltHill(SAND_B, 156, 158),

      // ── 6 · TWO BUBBLES ── one takes him up to where the next one is, and that one to the star.
      // Underneath, the plain way: a puddle, and somebody yellow who hoses him down after it
      bubble(168, 10.4, 1.4, GROUND, 'jelly'), boltCol(168, 7, 9), ledge(172, 178, 7), boltRun(9, 172, 173),
      bubble(175.5, 13, 1.2, 8, 'jelly'), ledge(180, 184, 10), boltRun(12, 181, 183), golden(14, [184]),
      mud(173, 178, 'paint'), snapper(181.5), sprinkler(185.5, 'elephant'),
      millwheel(191.2, 'buckets'),

      // ═══ THE SECOND HALF ═══
      crates(195.6, 4), checkpoint(198), turn(202), hopper(200, 204),

      // ── 7 · UP, AND UP ── the raft, the lid, and along the top of the pipes
      fills(207, 216), boltRun(3, 208, 211), boltCol(215, 4, 6), boltCol(216, 4, 5),
      spout(219.5, 9), boltCol(219, 5, 7), ledge(221, 227, 8), robot(222, 226, 'hopper', 9), boltRun(10, 221, 227),
      loose(228, 232, 8), boltRun(10, 228, 232), pile(224, 227),

      // ── 8 · THE PUMP ── full again, and bigger. He knows who to ask
      checkpoint(237), machine('pump', 243, [239, 255], 'fish'), crates(249.5, 4), boltRun(5, 240, 246),
      flooded(257, 262), boltRun(5, 257, 262), thrower(269.5, 266, 272),

      // ── A BREATH ──
      ...again(275, 'mixer', 3, 'rings', 'spin'),

      // ── 9 · THE WHALE KNOWS THE WAY ── a longer swim (js/whale-parts.js)
      whale(303, 328, 'sub'), boltRun(8, 308, 324),
      checkpoint(332), snapper(337),

      // (a third spout right at the wall: he who missed the first two is standing there)
      // ── 10 · THE TOP OF THE WORKS ── up on the water, up again on more of it, and then the
      // whole of the big slide, in a swim ring
      spout(350.5, 8), boltCol(350, 6, 8), ledge(352, 358, 7), boltRun(9, 352, 357), spout(357.5, 12, 8),
      boltCol(357, 10, 15), girderBeam(359, 367, 11), spout(369.9, 12), robot(361, 366, 'hopper', 12), golden(14, [364]), boltRun(13, 361, 363),
      hill(...DOWN_6), boltHill(DOWN_6, 375, 382), crates(387.4, 4),
      flagAt(396, true),
      exitAt(400.6, 7),

      shot(10, 28, { z: 39, y: 3.4 }),
      shot(28, 46, { z: 39, y: 4.0, lead: 2.2 }),
      shot(46, 62, { z: 43, y: 3.8, lead: 3.4 }),
      shot(62, 96, { z: 40, y: 3.4, lead: 3.4 }),
      shot(126, 154, { z: 41, y: 3.8, lead: 3, minW: 12 }),
      shot(154, 165, { z: 39, y: 3.4, lead: 4, minW: 13 }),
      shot(165, 186, { z: 43, y: 5.2, lead: 2.6, minW: 13 }),
      shot(186, 206, { z: 40, y: 3.6, lead: 3, minW: 13 }),
      shot(206, 236, { z: 40, y: 4.2, lead: 2.6, minW: 12 }),
      shot(236, 274, { z: 42, y: 3.6, lead: 2.6, minW: 13 }),
      shot(301, 330, { z: 42, y: 4.8, lead: 3, minW: 13 }),
      shot(332, 345, { z: 38, y: 3.2, lead: 3, minW: 12 }),
      shot(345, 372, { z: 42, y: 4.4, lead: 2.6, minW: 12 }),
      shot(372, 404, { z: 44, y: 4.2, lead: 4.6, minW: 13 }),
    ],
  },
];

// ── THE GIZMO LAB ───────────────────────────────────────────────────────
// NOT a level and deliberately not in ROOMS: it is the standalone reference
// for the gizmo kit, the way toko-drop keeps `enemy-lab.html` — "when a
// written brief and the lab disagree, the lab wins".
//
// It exists because of the rule that makes the kit necessary in the first
// place: ONE IDEA PER LEVEL means a new gizmo cannot be dropped into levels
// 1–3 without making each of them two levels. So the kit is proved here and
// spent on levels 4–6, which are due a world-2 backdrop anyway.
//
// It is held to every rule a level is, so a gizmo that cannot be placed
// legally fails the build before it is ever authored into a level.
export const LAB = {
  name: 'GIZMO LAB',
  idea: 'the kit, proved before it is spent',
  parts: [
    ground(),
    startAt(4.5),
    boltRun(5, 6, 11),

    // a belt WITH you, then a belt AGAINST you: the same object, and the
    // whole of its design is which way the chevrons point
    belt(14, 20, 3, 1),
    boltRun(5, 14, 20),
    belt(26, 32, 3, -1),
    boltRun(5, 26, 32),

    // a tarp under a deck it can actually reach, which is the point of the
    // headroom rule — 5.1 tiles of throw wants somewhere to go
    tarp(38, 41, 3),
    boltRun(9, 38, 41),
    ledge(44, 50, 9),
    boltRun(11, 44, 50),
    golden(12, [47]),

    checkpoint(52),

    // WATER, both kinds, proved in the lab before a level spends them.
    // Shallow first and alone — you walk in and you are slow, which is the
    // whole of it. Then deep, which is a hole wearing different paint, with
    // a DRY lip on the near side to be handed back to.
    shallow(54, 58),
    boltRun(5, 54, 58),
    deep(61, 62),
    boltArc(5, 60, 63, 2),

    // …and a PIPE, which is the other way across a thing you would rather
    // not cross: in at 66, out at 75, both mouths on the flat and both
    // visible at once, because a first pipe you cannot see the end of is a
    // trap rather than an invitation.
    pipe({ c: 66, cy: GROUND }, { c: 75, cy: GROUND }),

    // THE BUCKET, asleep beside the pipe's far mouth — which is exactly
    // the beat WORLD2.md §3 level 5 asks for, proved here first. Walk past
    // it and nothing happens; come OUT of the pipe onto the floor beside
    // it and it wakes. That is the lesson in one object: the pipe is the
    // way across, and the way across has a price at the other end.
    bucketBot(77),

    // …and the HOIST, the one gizmo that is not a tile. Two tiles wide, from
    // the floor up to the deck at cy=10, with a clear shaft and somewhere to
    // step off at the top — both ends, which is the contract it inherits
    // from the ladder.
    hoist(86, 87, GROUND, 10, 4),
    ledge(88, 91, 10),
    boltCol(85, 5, 10),

    // …and the two together: a belt that feeds a tarp
    belt(64, 69, 3, 1),
    tarp(70, 72, 3),
    boltRun(8, 70, 73),
    boltRun(5, 64, 69),
    golden(10, [71]),
    ...scaffold(78, 84, 6),
    boltCol(78, 5, 7),
    boltRun(8, 79, 84),
    golden(9, [82]),
    boltRun(6, 86, 91),
    boltRun(6, 54, 62),
    boltRun(4, 6, 11),
    boltRun(6, 14, 20),
    boltRun(7, 26, 32),
    boltRun(6, 6, 13), boltRun(6, 21, 32),
    boltRun(7, 6, 13), boltRun(7, 14, 25),
    flagAt(93),

    shot(0, 40, { z: 38, y: 3.0 }),
    shot(40, 96, { z: 41, y: 3.4 }),
  ],
};