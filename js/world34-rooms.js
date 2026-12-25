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

import {
  ground, mound, ledge, girderBeam, pit, bank, brickWall, chasm,
  machine, robot, hopper, roller, swingBall, hazard, startAt, exitAt, shot,
  girderStack, scaffold, checkpoint, flagAt, golden, blueprint, belt, tarp, hoist,
  boltRun, boltArc, boltCol, boltsAt, shallow, crates, GROUND,
} from './parts.js?v=71';
import { timber, topple, catapult } from './world3-parts.js?v=71';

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

export const WORLD34_ROOMS = [
  // ── LEVEL 7 / WORLD 3-1 — THE CUT BANK ──────────────────────────────
  // One idea: THE TREE IS THE BRIDGE. A yellow tree with a wedge cut out of it
  // stands by a hole. First a small hole anybody could jump, then one nobody
  // could, then the biggest of all, behind the bank the skidder digs: that one gets
  // stuck half way, and comes down when he walks up to it.
  {
    name: 'LEVEL 7 — THE CUT BANK',
    idea: 'the tree is the bridge',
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

      // 3 · THE BANK ── boxes to drive through, then dig
      machine('skidder', 61, [58, 75]),
      crates(65.5, 3),
      boltRun(5, 55, 62), boltRun(6, 60, 66),
      bank(70, 73, 3),
      boltRun(5, 74, 77),

      // 4 · THE GIANT ── nine wide, and the sun comes in where it stood
      timber(81, 89, 9, true),
      boltRun(5, 80, 90), boltRun(6, 82, 88),
      golden(7, [85]),
      flagAt(93.5),

      shot(4, 21, { z: 38, y: 3.4, lead: 3 }),
      shot(21, 34, { z: 38, y: 3.4 }),
      shot(30, 52, { z: 44, y: 4.6, lead: 4.6, minW: 21 }),
      shot(52, 74, { z: 40, y: 3.6, lead: 3 }),
      shot(74, 96, { z: 45, y: 4.8, lead: 4.6, minW: 21 }),
    ],
  },

  // ── LEVEL 8 / WORLD 3-2 — THE TIMBER LIFT ───────────────────────────
  // One idea: THEY COME AFTER YOU. A row of thin yellow trees, and they fall at
  // his heels, one after another, for as long as he runs. Up on the lift to
  // see it from, then a short row, the log across the gap, and the long one.
  {
    name: 'LEVEL 8 — THE TIMBER LIFT',
    idea: 'the trees at your heels',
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
      boltRun(5, 25, 38), boltRun(6, 27, 36),
      pit(41, 43),
      boltArc(5, 40, 44, 2),
      golden(7, [42]),
      checkpoint(46),
      hopper(48, 51),
      boltRun(6, 47, 51), boltRun(5, 45, 46),

      // 3 · A LOG ACROSS ── the skidder carries this one itself
      machine('skidder', 56, [52, 60]),
      girderStack(58),
      boltRun(5, 53, 57),
      chasm(62, 69),
      boltRun(5, 62, 69),

      // 4 · THE LONG ROW ── eight of them, all the way to the flag
      topple(72, 8, 2.1),
      boltRun(5, 72, 90), boltRun(6, 72, 84),
      golden(7, [87]),
      flagAt(94),

      shot(10, 24, { z: 40, y: 3.5 }),
      shot(23, 46, { z: 40, y: 3.6, lead: 1.2, minW: 16 }),
      shot(46, 70, { z: 42, y: 3.7, lead: 2 }),
      shot(70, 96, { z: 41, y: 3.6, lead: 1.2, minW: 16 }),
    ],
  },

  // ── LEVEL 9 / WORLD 3-3 — ROOT WORKS ─────────────────────────────────
  // THE BIG ONE. A tree lands on the other end of his board and he goes up to
  // the treetops; twice, because once is not enough. Then the crane, and then
  // everything at once: the row behind him, a hole in front that nobody can
  // jump, and the giant beside it.
  {
    name: 'LEVEL 9 — ROOT WORKS',
    idea: 'up with the trees, and everything down',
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

      // 3 · THE CRANE ── one wall in the way of the last of it
      machine('crane', 56, [54, 66]),
      brickWall(67, 70, 4),
      boltRun(5, 51, 57), boltRun(6, 53, 56),

      // 4 · EVERYTHING ── trees behind, a hole ahead, and the giant over it
      topple(72, 4, 1.9, 3.6),
      boltRun(5, 72, 88), boltRun(6, 72, 81),
      timber(82, 88, 5.6),
      boltRun(6, 82, 87),
      golden(7, [85]),
      flagAt(91, true),
      exitAt(94),

      shot(4, 32, { z: 44, y: 5.2, lead: 3.4, minW: 20 }),
      shot(30, 50, { z: 46, y: 6, lead: 3.4, minW: 20 }),
      shot(50, 71, { z: 43, y: 3.9, lead: 2 }),
      shot(71, 96, { z: 44, y: 4.4, lead: 3.4, minW: 16 }),
    ],
  },

  // ── LEVEL 10 / WORLD 4-1 — THE NIGHT SHIFT ───────────────────────────
  // One idea: THE BELT. It has lived in the lab but not the campaign: first
  // it helps, then resists, then sits under a familiar enemy rhythm.
  {
    name: 'LEVEL 10 — THE NIGHT SHIFT',
    idea: 'the conveyor belt',
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12), boltRun(6, 6, 12),

      // 1 · INTRODUCE — carried toward the level, no threat. Seven bolts
      // laid along the belt cost you nothing: it is doing the walking.
      belt(14, 20, GROUND - 1, 1),
      boltRun(5, 14, 20), boltRun(6, 14, 16),
      golden(7, [18]),

      boltRun(5, 22, 26), boltRun(6, 22, 26),

      // A NIGHT SKITTER between the first belt and the second. World 4 had
      // four words in this level and no enemy but one hopper: the level was
      // a corridor with a floor that moved.
      robot(21, 25, 'skitter'),

      // 2 · VARY — the same floor now pushes against the player, and it is
      // the SAME seven bolts on the same row. Twice the work for the same
      // pay is the whole lesson of a belt, said without a word.
      belt(28, 34, GROUND - 1, -1),
      boltRun(5, 28, 34),
      golden(7, [33]),

      // …and the belt's lesson said twice: a hopper standing ON the floor
      // that pushes back is the same read as always, arriving slower.
      robot(29, 33, 'hopper'),
      hazard(35, 'steam'),

      // A THIRD BELT, and it helps rather than resists: the level had 20
      // tiles of plain floor here, and its whole idea is what the floor does.
      belt(36, 42, GROUND - 1, 1),

      checkpoint(46),
      boltRun(5, 37, 45), boltRun(6, 37, 45),

      // 3 · COMBINE — helpful belt into a known hopper spacing read.
      belt(48, 54, GROUND - 1, 1),
      boltRun(5, 48, 54), boltRun(6, 48, 54),
      roller(49, 53),
      hopper(56, 60),
      boltArc(5, 56, 60, 2),

      // 4 · RIDE — familiar dig in a new night-shift context. NOTHING stands
      // between x=68 and the bank at 84: that is the machine's run to its own
      // job, and a hopper placed there took the ride away on the way to the
      // thing the ride exists for.
      hazard(62, 'steam'),
      machine('loader', 68, [64, 92]),
      boltRun(5, 63, 69), boltRun(6, 63, 69),
      bank(84, 88, 3),
      boltRun(5, 89, 92), boltRun(6, 89, 92),   // only once it is dug
      golden(7, [90]),
      flagAt(93),

      shot(10, 34, { z: 39, y: 3.1 }),
      shot(32, 62, { z: 41, y: 3.5, lead: 1.8 }),
      shot(60, 96, { z: 43, y: 3.6, lead: 2.0 }),
    ],
  },

  // ── LEVEL 11 / WORLD 4-2 — THE LIT SCAFFOLD ──────────────────────────
  // One idea: work-height rhythm under lights. Hoists are now familiar, so
  // this level varies them with a scaffold and one swinging-load read.
  {
    name: 'LEVEL 11 — THE LIT SCAFFOLD',
    idea: 'work decks under the lights',
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12), boltRun(6, 6, 12),

      // 1 · INTRODUCE — short lift to a low service deck.
      hoist(14, 15, GROUND, 8, 4),
      boltCol(13, 5, 9),
      ledge(16, 22, 8),
      boltRun(10, 16, 22), boltRun(11, 20, 22),
      golden(11, [19]),

      boltRun(5, 24, 29), boltRun(6, 24, 29),

      // A STEP BETWEEN THE TWO LIFTS. Sixteen tiles of flat floor separated
      // them, which on a level about work heights is the one thing it should
      // not have.
      mound(20, 23, 2),
      tarp(24, 27, GROUND - 1),

      // 2 · VARY — taller work deck, then a familiar ladder back into flow.
      hoist(30, 31, GROUND, 10, 4.5),
      boltCol(29, 7, 11),
      ledge(32, 38, 10),
      boltRun(12, 32, 38), boltRun(13, 36, 38),
      golden(13, [35]),
      robot(33, 37, 'skitter', 11),
      ...scaffold(40, 44, 7),
      boltRun(8, 40, 44),
      blueprint(13, 37),                  // world 4's, over the high work deck

      hazard(45, 'steam'),

      checkpoint(46),
      boltRun(5, 46, 48),

      // 3 · COMBINE — one hanging-load read, placed well before the ride.
      // The row runs straight under the load, so the bolts are taken on the
      // ball's clock rather than yours.
      // LOW ENOUGH TO MEET HIM. It hung off row 10, four tiles over his head:
      // it wound up, warned him, and swung through nothing.
      girderBeam(49, 55, 7),
      swingBall(52, 8),
      boltRun(5, 49, 55),
      roller(56, 60),
      boltRun(5, 56, 60),

      // 4 · RIDE — bridge a dark work gap. Later this can become a light-rig
      // traversal without changing the level's first three beats.
      machine('loader', 64, [61, 70]),
      girderStack(68),
      boltRun(5, 62, 67),
      chasm(72, 79),
      boltRun(5, 73, 79),
      boltRun(5, 82, 88), boltRun(6, 85, 88),
      // the walk home was 21 tiles of nothing; one roller at a spacing this
      // world has already taught
      roller(83, 87),
      golden(7, [90]),
      flagAt(93),

      shot(10, 30, { z: 41, y: 3.6 }),
      shot(28, 56, { z: 45, y: 4.3, lead: 1.7 }),
      shot(54, 96, { z: 44, y: 3.8, lead: 2.0 }),
    ],
  },

  // ── LEVEL 12 / WORLD 4-3 — LAST LIGHTS ───────────────────────────────
  // The final greybox exam. No new mechanic: belt → tarp, climb/stomp,
  // hoist, then the known crane. It is deliberately broad rather than hard.
  {
    name: 'LEVEL 12 — LAST LIGHTS',
    idea: 'the full worksite kit together',
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12), boltRun(6, 6, 12),

      // 1 · PAIR — belt hands directly into the springy floor, and the trail
      // does the same: a flat run that turns into a column at the tarp.
      belt(14, 19, GROUND - 1, 1),
      boltRun(5, 14, 19),
      tarp(20, 22, GROUND - 1),
      boltCol(22, 6, 10),
      golden(8, [21]),

      boltRun(5, 24, 27), boltRun(6, 24, 27),

      // 2 · VARY — familiar climb with a hopper on the upper work deck.
      ...scaffold(28, 34, 7),
      boltRun(8, 28, 34), boltRun(9, 33, 34),
      robot(30, 33, 'hopper', 8),
      golden(10, [32]),

      // …and the hanging load, back for the exam. The row runs straight
      // under it, so the last bolts before the checkpoint are taken on the
      // ball's clock rather than yours.
      girderBeam(41, 47, 10),
      swingBall(44, 11),

      checkpoint(46),
      boltRun(5, 37, 45), boltRun(6, 37, 45),

      // 3 · COMBINE — last vertical lift, then a spacing enemy on the floor.
      // The bounce before it fills the eighteen quiet tiles this level had
      // before its checkpoint, which is the worst place for a final exam to
      // go silent.
      tarp(37, 40, GROUND - 1),
      hoist(50, 51, GROUND, 10, 4.3),
      boltCol(49, 5, 11),
      ledge(52, 58, 10),
      boltRun(12, 52, 58),
      robot(54, 58, 'skitter'),
      roller(60, 64),
      boltRun(5, 60, 64), boltRun(6, 61, 64),

      // 4 · FINAL RIDE — one readable smash, then the final big flag/gate.
      machine('crane', 68, [66, 79]),
      boltRun(5, 65, 69),
      brickWall(80, 84, 4),
      boltRun(5, 85, 90), boltRun(6, 85, 90),   // only once the wall is down
      golden(7, [86]),
      flagAt(88, true),
      exitAt(92.5),

      shot(10, 30, { z: 40, y: 3.4 }),
      shot(28, 56, { z: 45, y: 4.2, lead: 1.7 }),
      shot(54, 96, { z: 44, y: 3.8, lead: 2.0 }),
    ],
  },
];
