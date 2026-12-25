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
  boltRun, boltArc, boltCol, shallow, crates, ladder, loose, GROUND,
} from './parts.js?v=71';
import { lights, button, bulbs, sign } from './world4-parts.js?v=71';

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
  // One idea: THE TARP finally becomes a campaign verb. In the forest it
  // reads naturally as a springy sheet/root crossing: safe first, then a
  // higher reward, then paired with familiar enemies and a small pit.
  {
    name: 'LEVEL 7 — THE CUT BANK',
    idea: 'the springy forest floor',
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 13), boltRun(6, 6, 13),

      // 1 · INTRODUCE — one low tarp on empty floor. The bolts stand UP over
      // it: a column is the only shape that says the floor throws you.
      tarp(14, 17, GROUND - 1),
      boltCol(15, 6, 10),
      golden(8, [16]),

      boltRun(5, 19, 27), boltRun(6, 19, 27),

      // THE VENT. Worlds 1 and 2 carry one telegraphed hazard each and worlds
      // 3 and 4 had none — so the back half of the game had no beat you have
      // to WAIT for, only beats you run at. It stands in the fifteen quiet
      // tiles between the first bounce and the second.
      hazard(23, 'steam'),

      // …and a SKITTER before it. World 1's first enemy has not been seen
      // since level 1: the back half of the game was quieter than the front
      // (0.8–1.0 asks per ten tiles against 1.3–1.9) and it was quiet by
      // FORGETTING rather than by design. Bringing the skitter back is
      // density and a returning face at once.
      robot(19, 22, 'skitter'),

      // 2 · VARY — a second bounce opens a clearly higher timber/root shelf,
      // and the shelf is paid for at feet and head height once you are on it.
      tarp(29, 32, GROUND - 1),
      boltCol(31, 6, 10),
      ledge(34, 40, 9),
      boltRun(11, 34, 40), boltRun(12, 39, 40),
      golden(12, [36]),

      // …and something ON the shelf, so the shelf is a place rather than a
      // detour. A skitter up here is read from the tarp below, before you
      // commit to the bounce.
      robot(35, 39, 'skitter', 10),

      // A THIRD BOUNCE, because the stretch between the shelf and the
      // checkpoint asked nothing for 20 tiles. Tarps are this level's one
      // idea, so the hole is filled with more of it rather than with a new
      // verb — and a tarp is something to PLAY with, not something that
      // hurts, which is the right kind of density at age six.
      tarp(42, 45, GROUND - 1),

      checkpoint(46),
      boltRun(5, 42, 47), boltRun(6, 42, 47),

      // 3 · COMBINE — old stomp timing, then one generous three-tile cut.
      // Each arc IS the jump it wants.
      hopper(48, 53),
      boltArc(5, 48, 53, 2),
      pit(56, 58),
      boltArc(5, 55, 59, 2),
      tarp(61, 64, GROUND - 1),
      boltCol(63, 6, 9),
      hazard(59, 'steam'),

      // 4 · RIDE — excavator + earth bank is the greybox proxy for the
      // forest-clearing/dig machine payoff.
      machine('skidder', 68, [60, 92]),
      boltRun(5, 66, 72), boltRun(6, 68, 72),
      bank(84, 88, 3),
      boltRun(5, 89, 92), boltRun(6, 89, 92),   // only once it is dug
      golden(7, [90]),
      flagAt(93),

      shot(10, 34, { z: 39, y: 3.2 }),
      shot(30, 62, { z: 42, y: 3.8, lead: 1.7 }),
      shot(60, 96, { z: 43, y: 3.6, lead: 2.0 }),
    ],
  },

  // ── LEVEL 8 / WORLD 3-2 — THE TIMBER LIFT ───────────────────────────
  // One idea: THE HOIST as the main route instead of an optional secret.
  // The forest art can later turn these into timber-working lifts / braces;
  // the collision contract stays the already-proved moving platform.
  {
    name: 'LEVEL 8 — THE TIMBER LIFT',
    idea: 'the hoist as a vertical route',
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12), boltRun(6, 6, 12),

      // 1 · INTRODUCE — board on flat floor, step onto one obvious shelf.
      // The column beside the shaft is the instruction: this one goes up.
      hoist(14, 15, GROUND, 9, 4),
      boltCol(13, 5, 10),
      ledge(16, 22, 9),
      boltRun(11, 16, 22), boltRun(12, 20, 22),
      golden(12, [19]),

      boltRun(5, 24, 29), boltRun(6, 24, 29),

      // A STREAM. World 2 taught water and worlds 3 and 4 never asked for it
      // again — twelve levels of game using six of its own words in the back
      // half. Shallow, so it is a wade and a slowdown rather than a death,
      // which is what water is for at six.
      shallow(24, 29),

      // …and its twin here, in the sixteen tiles between the two lifts. Never
      // in the shaft: a hazard you meet while committed to a machine is the
      // rule this game does not break.
      hazard(22, 'steam'),

      // 2 · VARY — taller lift and longer shelf; still no hazard in the shaft.
      hoist(30, 31, GROUND, 10, 4.4),
      boltCol(29, 7, 11),
      ledge(32, 38, 10),
      boltRun(12, 32, 38), boltRun(13, 36, 38),
      golden(13, [35]),
      blueprint(12, 31),                  // world 3's, at the lip of the lift

      // …and a bounce under the high shelf: the twelve tiles between the
      // second lift and the walk to the checkpoint were the emptiest stretch
      // in the world.
      tarp(34, 37, GROUND - 1),

      checkpoint(46),
      boltRun(5, 41, 47), boltRun(6, 41, 47),

      // …and one on the way to it: the stretch from the second hoist to the
      // pit ran twenty tiles with nothing in it.
      hopper(40, 44),

      // 3 · COMBINE — known gap + hopper after coming back to ground.
      pit(50, 52),
      boltArc(5, 49, 53, 2),
      hopper(55, 59),
      boltArc(5, 55, 59, 2),
      pit(60, 61),

      // 4 · RIDE — the existing span is an honest proxy for moving/placing
      // a felled log across a clearing. The row over the chasm is the
      // receipt: it is not collectable until the girder is seated.
      // two clear tiles between the hole and the cab: it stood at 64, and the
      // only place to climb in from was the lip (test/readable.cjs)
      machine('skidder', 66, [62, 70]),
      girderStack(68),
      boltRun(5, 62, 66),
      chasm(72, 79),
      boltRun(5, 73, 79),
      boltRun(5, 82, 88),
      // …and one hopper on the walk home: 21 tiles of nothing stood between
      // the span and the flag.
      hopper(84, 88),
      golden(7, [90]),
      flagAt(93),

      shot(10, 30, { z: 40, y: 3.5 }),
      shot(28, 54, { z: 44, y: 4.2, lead: 1.7 }),
      shot(54, 96, { z: 43, y: 3.7, lead: 2.0 }),
    ],
  },

  // ── LEVEL 9 / WORLD 3-3 — ROOT WORKS ─────────────────────────────────
  // No new verb: tarp + hoist + old enemies, then a heavy clearing climax.
  // The crane/wall is a proxy for the eventual second World-3 ride.
  {
    name: 'LEVEL 9 — ROOT WORKS',
    idea: 'forest verticality together',
    parts: [
      ground(), startAt(4.5),
      boltRun(5, 6, 12), boltRun(6, 6, 12),

      // 1 · PAIR — bounce through a low root pocket, and the shelf it opens
      // is worth standing on rather than merely reachable.
      tarp(14, 17, GROUND - 1),
      boltCol(15, 6, 10),
      ledge(19, 25, 9),
      boltRun(11, 19, 25), boltRun(12, 22, 25),
      golden(8, [16]),

      boltRun(5, 27, 29), boltRun(6, 27, 29),

      // The world's quietest fourteen tiles, filled with the two things this
      // level already owns: a vent to wait out and a skitter to read.
      hazard(22, 'steam'),
      robot(26, 29, 'skitter'),

      // 2 · VARY — hoist to the highest work shelf of the world.
      hoist(30, 31, GROUND, 10, 4.2),
      boltCol(29, 7, 11),
      ledge(32, 39, 10),
      boltRun(12, 32, 39), boltRun(13, 37, 39),
      golden(13, [36]),
      robot(33, 38, 'skitter', 11),

      // the same 20-tile hole this world kept leaving between its second
      // beat and the checkpoint, filled with the verb the level opened on
      tarp(35, 38, GROUND - 1),

      tarp(42, 45, GROUND - 1),

      checkpoint(46),
      boltRun(5, 41, 47), boltRun(6, 41, 47),

      // 3 · COMBINE — a generous cut and familiar spacing enemy. The run
      // under the roller is deliberately flat: the bolts do not dodge for
      // you, the spacing does.
      pit(50, 52),
      boltArc(5, 49, 53, 2),
      roller(55, 60),
      boltRun(5, 55, 60),

      // 4 · WORLD PEAK — familiar crane smash, big flag, clock-out gate.
      machine('crane', 68, [66, 79]),
      boltRun(5, 62, 67), boltRun(6, 63, 67),
      brickWall(80, 84, 4),
      boltRun(5, 85, 90), boltRun(6, 85, 90),   // only once the wall is down
      golden(7, [86]),
      flagAt(88, true),
      exitAt(92.5),

      shot(10, 30, { z: 40, y: 3.5 }),
      shot(28, 56, { z: 44, y: 4.1, lead: 1.8 }),
      shot(54, 96, { z: 43, y: 3.7, lead: 2.0 }),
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
      golden(7, [90]),
      flagAt(93),

      shot(10, 26, { z: 36, y: 3.2, lead: 2.6 }),
      shot(26, 50, { z: 34, y: 3.2, lead: 2.8 }),
      shot(50, 66, { z: 38, y: 3.4, lead: 3 }),
      shot(66, 96, { z: 42, y: 3.6, lead: 2.6 }),
    ],
  },

  // ── LEVEL 11 / WORLD 4-2 — THE LIT SCAFFOLD ──────────────────────────
  // HE LIGHTS THEM HIMSELF. It starts dark. Bulbs on a string come on one by
  // one as he goes under them, along the ground, up a deck that will not stay
  // up, and down again; with the last one the big lamps follow. The far end is
  // still dark: the loader has lamps of its own, and he drives into it.
  {
    name: 'LEVEL 11 — THE LIT SCAFFOLD',
    idea: 'he paints the way with lamps',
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

      // 4 · RIDE ── into the dark with the loader's own lamps
      machine('loader', 64, [61, 70]),
      girderStack(68),
      boltRun(5, 62, 67),
      chasm(72, 79),
      boltRun(5, 73, 79),
      bulbs(81.5, 91.1, 7.8, [0, 96]),
      boltRun(5, 82, 90), boltRun(6, 84, 88),
      golden(7, [90]),
      flagAt(93),

      shot(6, 20, { z: 33, y: 3.0, lead: 2.4 }),
      shot(20, 34, { z: 39, y: 4.2, lead: 2.6 }),
      shot(34, 56, { z: 42, y: 4.0, lead: 2.2 }),
      shot(56, 96, { z: 43, y: 3.8, lead: 2.4 }),
    ],
  },

  // ── LEVEL 12 / WORLD 4-3 — LAST LIGHTS ───────────────────────────────
  // ALL OF IT. The tarp throws him up and the power goes while he is in the
  // air. One button gives him half the belt line; the next one sets the dark
  // running after him, lamp by lamp, over a hole and past a roller, to the
  // third. Then the crane, the wall, and the biggest light there is.
  {
    name: 'LEVEL 12 — LAST LIGHTS',
    idea: 'the dark runs after him',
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
      roller(57, 60),
      boltRun(5, 57, 61), boltRun(6, 57, 61),
      button(65),

      // 3 · THE CRANE ── and behind the wall, the last lamp of all
      machine('crane', 69, [67, 79]),
      boltRun(5, 66, 72), boltRun(6, 66, 72),
      brickWall(80, 84, 4),
      boltRun(5, 85, 91), boltRun(6, 85, 91),   // only once the wall is down
      golden(7, [86]),
      sign(80, 11.2, 2.6, 85.2),
      flagAt(88, true),
      exitAt(92.5),

      shot(8, 28, { z: 38, y: 3.4, lead: 2.6 }),
      shot(28, 46, { z: 38, y: 3.6, lead: 2.8 }),
      shot(46, 64, { z: 38, y: 3.4, lead: 1.4 }),
      shot(64, 96, { z: 45, y: 4.2, lead: 2.6 }),
    ],
  },
];
