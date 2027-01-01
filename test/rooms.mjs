// EERI — prove every room can be finished, before it ships.
//
// Mario Maker will not let you upload a level you have not beaten. This is
// that rule as a build step, and it is the piece flashprince never had: its
// editor lets you paint a room and nothing stops you painting an unbeatable
// one — you find out by playing. Here a room that cannot be walked from
// spawn to exit fails the build.
//
// Pure Node, no browser, no deps — the same shape as gameoflife's
// check_levels.mjs. It imports js/parts.js and js/rooms.js directly, which
// is why parts.js touches neither three.js nor the DOM.
//
// Run: node test/rooms.mjs

// WORLDS 3 AND 4 WERE NEVER PROVED, ONCE. `js/world34-register.js` pushes
// them onto `rooms.js`'s own exported array in place — it is "the same
// live array that level.js re-exports" (its own words) — as a side effect
// of importing `levelid.js`. This file used to import that array under its
// OWN cache-busting token (`rooms.js?v=3`) while `levelid.js` was pulled in
// at a DIFFERENT one (`?v=15`): two tokens are two separate module
// instances, so the registration landed on an array this file never saw,
// and a second, EXPLICIT `[...W12, ...WORLD34_ROOMS]` concat was standing
// in for it — invisibly correct only because the untouched `?v=3` copy of
// `ROOMS` still held exactly six. `js/scenery.js` hit the identical trap
// in `report.mjs` a day earlier (v15.38): a token a module behind is a
// second module, and the two disagreeing is not always loud.
//
// One token, and `levelid.js` imported before `ROOMS` is read — the
// registration is a side effect of the import itself, so nothing here
// spreads WORLD34_ROOMS in a second time; `ROOMS` already holds all twelve.
import { slugOf, builtSlugOf, labelOf, parseSlug, playOrder, BUILT, LINE, SOON, PER_WORLD } from '../js/levelid.js?v=135';
import { ROOMS, LAB } from '../js/rooms.js?v=135';
import {
  check, estimate, REACH, LEVEL, boltsIn, TELL, CLOCK, SOLID_CHARS, H, GROUND,
  ground, mound, pit, bank, chasm, machine, robot, startAt, exitAt,
  ladder, ledge, checkpoint, flagAt, golden, boltRun, belt, tarp, TARP_RISE,
  swingBall, hazard, shallow, deep, pipe, flooded, machine as mach, hoist,
  deadAir, DEAD_AIR, compile, landsOn,
} from '../js/parts.js?v=135';

// a hundred bolts is the level's completion figure, so most of the BAD rooms
// below would fail on the count alone and say nothing about what they are
// FOR. This is the filler that lets each one break exactly one rule.
const hundred = [boltRun(GROUND + 1, 0, 49), boltRun(GROUND + 2, 0, 49)];
const furniture = (flagX = 90) => [checkpoint(48), flagAt(flagX), golden(GROUND + 3, [10, 20, 30]), ...hundred];

let pass = 0, fail = 0;
const ok = (n, c, d) => { c ? (pass++, console.log('  ok   ' + n)) : (fail++, console.log('  FAIL ' + n + (d ? '\n         → ' + d : ''))); };

console.log(`the kid's budget: step ${REACH.step} tiles (jump reaches ${REACH.jumpUp.toFixed(2)}), `
  + `gap ${REACH.gap} tiles (a run carries ${REACH.jumpAcross.toFixed(2)})\n`);

// ---- the telegraph floor -------------------------------------------------
// DESIGN §4.1, and it is about a six-year-old: "telegraph ≥ 1.0 s before
// anything can touch you." All three of these clocks were under it — 0.80,
// 0.55 and 0.85 — because the rule lived in a document and the numbers lived
// in three different modules.
console.log(`the telegraph floor: ${TELL.toFixed(1)}s before anything can touch you\n`);
{
  const warn = CLOCK.skitter.notice + CLOCK.skitter.wind;
  ok(`the skitter warns for ${warn.toFixed(2)}s before it lunges`, warn >= TELL);
  ok(`the vent lights its collar for ${CLOCK.vent.warn.toFixed(2)}s before it blows`,
    CLOCK.vent.warn >= TELL);
  ok(`the ball winds back for ${CLOCK.ball.wind.toFixed(2)}s before it swings`,
    CLOCK.ball.wind >= TELL);
  // A hopper never BECOMES dangerous — it is dangerous continuously and
  // identically — so what it owes is a rhythm slow enough to read rather
  // than a warning.
  ok(`the hopper's rhythm is readable (${CLOCK.hopper.cycle.toFixed(2)}s a cycle)`,
    CLOCK.hopper.cycle >= 1.2);
}
console.log('');

for (const room of ROOMS) {
  const r = check(room);
  ok(`${room.name}: can be finished`, r.ok, r.problems.join('\n         → '));

  const c = r.compiled;

  // AN UPRIGHT PHONE SHOWS `minW` TILES ACROSS, so a wide shot makes him small.
  // World 3 asked for 21 and he was a third of his size there for half the
  // world, which nobody saw on a wide screen. Fourteen holds any machine.
  const small = c.shots.filter((q) => (q.minW || 10) > 14);
  ok(`${room.name}: he is big enough on an upright phone`, !small.length, small.map((q) => `${q.x0}-${q.x1} shows ${q.minW}`).join(', '));

  // the room has a way in and a way out, and they are not the same place
  ok(`${room.name}: has a start and an exit, in that order`,
    c.spawn.kid.x < c.exit.x, `start ${c.spawn.kid.x}, exit ${c.exit.x}`);

  // the ground the kid spawns on is solid
  const solidAt = (col, cy) => SOLID_CHARS.includes(c.grid[H - 1 - cy][col]);
  ok(`${room.name}: the kid spawns on solid ground`,
    solidAt(Math.floor(c.spawn.kid.x), GROUND - 1));

  // every machine spawns on solid ground, inside the room
  for (const m of c.machines) {
    ok(`${room.name}: the ${m.type} spawns on solid ground`,
      m.x > 0 && m.x < c.w && solidAt(Math.floor(m.x), GROUND - 1), 'x=' + m.x);
  }

  // every bolt is inside the room and not buried in rock
  const buried = c.bolts.filter(([row, col]) => SOLID_CHARS.includes(c.grid[row][col]));
  ok(`${room.name}: no bolt is buried in solid tile`, buried.length === 0,
    buried.map(([r2, c2]) => `row ${r2} col ${c2}`).join(', '));

  // the exit is standable
  ok(`${room.name}: you can stand at the exit`,
    solidAt(Math.floor(c.exit.x), GROUND - 1), 'x=' + c.exit.x);

  // and every obstacle is either kid-sized, has a ladder on its face, or has
  // a machine that clears it
  const ladderFor = (at, size) => c.ladders.some((l) =>
    l.c >= at - 2 && l.c <= at + size + 1 && l.cy1 >= GROUND + size - 1);
  const orphan = c.obstacles.filter((o) => {
    const passable = o.kind === 'step'
      ? (o.size <= REACH.step || ladderFor(o.at, o.size))
      : o.size <= REACH.gap;
    const plankHere = c.planks.some((p) => p.c0 <= o.at && p.c1 >= o.at + (o.size ?? 1) - 1);
    return !passable && !o.clears && !plankHere && !c.events.some((e) => e.crosses?.(o));
  });
  ok(`${room.name}: nothing blocks the way with no answer`, orphan.length === 0,
    orphan.map((o) => `${o.kind} ${o.size} at x=${o.at}`).join(', '));

  // ---- the shape of a level (DESIGN §4) ---------------------------------
  ok(`${room.name}: is about ONE thing, and says which`, typeof c.idea === 'string' && c.idea.length > 0);

  ok(`${room.name}: carries the level's ${boltsIn(c.w)} bolts and ${LEVEL.golden} golden ones`,
    c.bolts.length === boltsIn(c.w) && c.golden.length === LEVEL.golden,
    `${c.bolts.length} bolts, ${c.golden.length} golden`);

  // …midway through what he can FALL in. A `coda` is a toy at the end on flat ground (js/marble-parts.js): nobody is sent back out of it
  const run = c.w - (c.events || []).reduce((n, e) => n + (e.coda || 0), 0);
  // a long level (v22.4) is two halves: five flags or so, a machine in each, and something golden in each
  const long = c.w >= LEVEL.long;
  if (long) {
    const flags = c.checkpoints.map((q) => q.x), sorted = flags.every((x, k) => !k || x > flags[k - 1]);
    ok(`${room.name}: has a checkpoint all the way along (${flags.map(Math.round)})`, flags.length >= 4 && sorted);
    ok(`${room.name}: has a machine in each half`, c.machines.length === 2 && c.machines[0].x < c.turn && c.machines[1].x > c.turn);
    ok(`${room.name}: hides something golden in each half`, [0, 1].every((k) => c.golden.some(([, x]) => (x > c.turn) === !!k)));
  } else ok(`${room.name}: has a midway checkpoint`, !!c.checkpoint
    && c.checkpoint.x > run * 0.24 && c.checkpoint.x < run * 0.7 && c.checkpoints.length === 2 && c.checkpoints[1].x > run * 0.5 && c.checkpoints[1].x < run * 0.75,
    c.checkpoint ? `x=${c.checkpoint.x} (${Math.round((c.checkpoint.x / c.w) * 100)}%)` : 'none');

  ok(`${room.name}: ends in a ${c.finish.kind} past everything in it`,
    c.finish.x > c.checkpoint?.x && c.finish.x < c.w,
    `${c.finish.kind} at x=${c.finish.x}`);

  // the ride is the peak, not the way in
  for (const o of c.obstacles.filter((q) => q.clears)) {
    ok(`${room.name}: the ride's payoff sits in the back half (${o.kind} at x=${o.at})`,
      o.at >= 96 * 0.45, `${Math.round((o.at / c.w) * 100)}% through the room`);
  }

  // ---- how long it takes, and how much of it is on foot ----------------
  // DESIGN §4: "60–90 seconds first time through, ~40 once learned", and §1:
  // the platforming "is 80% of playtime". This is the LEARNED run, so it is
  // the floor the 60–90 sits above.
  const e = estimate(room);
  console.log(`       ${e.total.toFixed(0)}s learned · ${Math.round(e.onFoot * 100)}% on foot · `
    + `ride ${e.parts.ride.toFixed(0)}s · run ${e.parts.run.toFixed(0)}s`);
  // …and it has to keep ASKING. The longest stretch with nothing to do is the
  // one number that separates a level from a corridor, and every other rule
  // in the suite was blind to it.
  {
    const d = deadAir(room);
    ok(`${room.name}: never goes ${DEAD_AIR}+ tiles without asking anything `
      + `(worst ${d.worst} at x=${d.where}, ${d.asks} asks)`, d.worst < DEAD_AIR);
  }
  ok(`${room.name}: is a level, not a landscape (${e.total.toFixed(0)}s learned)`,
    e.total > 20 && e.total < (long ? 190 : 120));
  ok(`${room.name}: the platformer is the spine (${Math.round(e.onFoot * 100)}% on foot)`,
    e.onFoot >= 0.6);

  // both ends of every ladder
  for (const l of c.ladders) {
    const landed = landsOn(c, l);
    ok(`${room.name}: the ladder at x=${l.c} has a deck to step off onto`, landed,
      `tops out at cy=${l.cy1}`);
  }
}

// ---- water, and the budget it quietly changes ---------------------------
// The rule that is easy to get wrong by omission rather than by error: a
// jump taken out of shallow water carries roughly half what a dry one does,
// and the two are indistinguishable in a room listing.
{
  console.log('\nwater:');
  ok('shallow water is a floor — it is in SOLID_CHARS', SOLID_CHARS.includes('~'));
  ok(`a dry running jump carries ${REACH.jumpAcross} tiles`, REACH.jumpAcross > 4.8);
  ok(`…and one out of water carries ${REACH.jumpAcrossWading.toFixed(2)}`,
    REACH.jumpAcrossWading < REACH.jumpAcross * 0.6);
  ok(`so the gap budget drops from ${REACH.gap} to ${REACH.gapWading} in water`,
    REACH.gapWading < REACH.gap);
  // the budget must keep the same slack rule the dry one is held to
  ok('and the waded budget still leaves a real margin',
    REACH.jumpAcrossWading - REACH.gapWading >= 0.6,
    `${(REACH.jumpAcrossWading - REACH.gapWading).toFixed(2)} tiles`);
  console.log('');
}

// ---- the address (js/levelid.js) ----------------------------------------
// A world is a NAMING layer over the flat site list, so the thing to prove is
// that the two never disagree: every level has exactly one address, and every
// address round-trips back to the level it names. The mapping is arithmetic
// and covers the whole planned twelve, so it is proved PAST the rooms that
// exist — the address space is complete before the rooms are, which is what
// makes #eeri-2-1 a link somebody can hold today.
{
  console.log('\nthe address:');
  // ONE BLUEPRINT PER WORLD (DESIGN §4.2). Not per level — the count is the
  // whole point of it, and a second one in a world would make "one per world"
  // a sentence in a document rather than a fact about the game.
  {
    const per = {};
    ROOMS.forEach((room, i) => {
      const w = Math.floor(i / 3);
      if (compile(room).blueprint) per[w] = (per[w] || 0) + 1;
    });
    const worlds = Math.ceil(ROOMS.length / 3);
    const wrong = [];
    for (let w = 0; w < worlds; w++) if ((per[w] || 0) !== 1) wrong.push(`world ${w + 1} has ${per[w] || 0}`);
    ok(`every world hides exactly one blueprint${wrong.length ? ' — ' + wrong.join(', ') : ''}`,
      wrong.length === 0);
  }

  ok('EERI 1-1 is the first level', slugOf(0, ROOMS.length) === 'eeri-1-1');
  ok('EERI 1-2 is the second level of world one', slugOf(1, ROOMS.length) === 'eeri-1-2');
  ok('EERI 2-1 is the first level of world two', slugOf(3, 12) === 'eeri-2-1');
  ok('an old link still opens the level it was made for', ['eeri-3-1', 'eeri-4-3', 'eeri-5-2'].map((q) => parseSlug(q).index).join() === '6,11,13');
  ok('a world that moved is written by its name', slugOf(12) === 'eeri-farm-1' && slugOf(6) === 'eeri-forest-1' && parseSlug('#eeri-night-3')?.index === 11);
  // THE LINE: the order he meets them in, and the numbers on the screen
  ok('every world that is built has one place on the line', [...BUILT].sort().join() === [...LINE, ...SOON].sort().join());
  ok('the last level of every world has the big flag and the gate, and no other has', BUILT.every((w, k) => [0, 1, 2].every((n) => { const r = ROOMS[k * 3 + n] && compile(ROOMS[k * 3 + n]); return !r || (!!r.gate === (n === 2) && !!r.flag?.big === (n === 2)); })));
  ok('a world that is not finished is not on the line', !playOrder(99).some((i) => SOON.includes(BUILT[Math.floor(i / 3)])));
  ok('the yard is the sixth, by its number and by its name', parseSlug('#eeri-yard-1')?.index === 15 && parseSlug('#6-3')?.index === 17 && labelOf(15) === '6-1');
  ok('every level comes up once, and the farm is the third world', playOrder(14).join() === '0,1,2,3,4,5,12,13,6,7,8,9,10,11' && labelOf(12) === '3-1' && labelOf(6) === '4-1' && labelOf(11) === '5-3');
  ok('what the screen says can be typed', playOrder(14).every((i) => parseSlug(labelOf(i)).index === i));
  ok('the Godot files keep their names', builtSlugOf(11) === 'eeri-4-3');

  let round = true;
  for (let i = 0; i < 12; i++) {
    const q = parseSlug('#' + slugOf(i, 12));
    if (!q || q.index !== i) { round = false; break; }
  }
  ok('every address round-trips back to its own level', round);

  ok('a world is three levels, as DESIGN §4.1 fixes it', PER_WORLD === 3);
  ok('the gizmo lab is addressed, and is not a level',
    slugOf(ROOMS.length, ROOMS.length) === 'lab' && parseSlug('#lab')?.lab === true);

  // forgiving on the way in, because a child or a parent types these
  ok('the bare form works too', parseSlug('1-2')?.index === 1);
  ok('case does not matter', parseSlug('#EERI-1-2')?.index === 1);
  ok('a missing hash does not matter', parseSlug('eeri-1-2')?.index === 1);

  // …and strict about nonsense, so the caller can fall back rather than
  // build a room that is not there
  ok('nonsense addresses are refused rather than guessed at',
    ['', '#', '#eeri', '#1-0', '#0-1', '#1-4', '#eeri-1', 'x', '#1-2-3', null]
      .every((b) => parseSlug(b) === null));
  console.log('');
}

// ---- the gizmo lab -------------------------------------------------------
// NOT a level — it is the standalone reference for the kit, the way
// toko-drop keeps enemy-lab.html — so it is held to every STRUCTURAL rule a
// level is, and to none of the shape rules (its length is whatever proving
// the kit takes). A gizmo that cannot be placed legally fails here, before
// anybody spends it on level 4.
{
  const r = check(LAB);
  ok('the gizmo lab is a legal room', r.ok, r.problems.join('\n         → '));
  const c = r.compiled;
  ok(`the lab exercises both gizmos (${c.belts.length} belts, ${c.tarps.length} tarps)`,
    c.belts.length >= 2 && c.tarps.length >= 2);
  ok('the lab runs a belt each way, since a belt IS its direction',
    new Set(c.belts.map((b) => b.dir)).size === 2);
  console.log(`       a tarp throws you ${TARP_RISE.toFixed(1)} tiles — `
    + `about twice the jump's ${REACH.jumpUp.toFixed(2)}\n`);
}

// ---- and the check has to BITE ------------------------------------------
// A prover that cannot fail proves nothing. These rooms are broken on
// purpose, one way each, and every one of them must be caught. Each is a
// real mistake this project has already made or nearly made.
console.log('\nthe check bites:');
const bites = (name, room, expect) => {
  const r = check(room);
  const hit = !r.ok && r.problems.some((p) => p.toLowerCase().includes(expect));
  ok(`refuses ${name}`, hit, r.ok ? 'it PASSED, and should not have' : r.problems.join(' | '));
};

bites('a step taller than the kid can jump, with no machine', {
  name: 'BAD/step', parts: [ground(), startAt(4), mound(40, 44, 4), exitAt(90)],
}, 'stuck');

bites('a gap wider than a running jump, with no span', {
  name: 'BAD/gap', parts: [ground(), startAt(4), pit(40, 47), exitAt(90)],
}, 'stuck');

bites('a bank with no machine in the room to dig it', {
  name: 'BAD/no-machine', parts: [ground(), startAt(4), bank(40, 44, 3), exitAt(90)],
}, 'no machine in the room provides it');

bites('a machine penned away from its own job by a hole', {
  name: 'BAD/penned',
  parts: [ground(), startAt(4), machine('excavator', 20, [10, 60]),
    pit(30, 33), bank(50, 54, 3), exitAt(90)],
}, 'cut by a hole');

bites('a bank outside the machine\'s track', {
  name: 'BAD/out-of-reach',
  parts: [ground(), startAt(4), machine('excavator', 20, [10, 30]),
    bank(70, 74, 3), exitAt(90)],
}, 'out of the excavator\'s reach');

bites('a machine that spawns off its own track', {
  name: 'BAD/off-track',
  parts: [ground(), startAt(4), machine('excavator', 80, [10, 40]),
    bank(20, 24, 3), exitAt(90)],
}, 'outside its own track');

bites('a robot patrolling across a hole', {
  name: 'BAD/robot',
  parts: [ground(), startAt(4), pit(30, 33), robot(28, 40), exitAt(90)],
}, 'crosses the hole');

bites('a chasm whose machine cannot reach the lip', {
  name: 'BAD/chasm',
  parts: [ground(), startAt(4), machine('excavator', 12, [8, 20]),
    chasm(60, 67), exitAt(90)],
}, 'out of the excavator\'s reach');

// ---- and the same for the level SHAPE ------------------------------------
// The rules above keep a room walkable. These keep it a LEVEL: the four
// beats, the midway gate, the hundred bolts, the three secrets. Every one of
// them is a rule the owner set that used to live only in a document.

bites('a ladder that tops out in mid-air', {
  name: 'BAD/ladder-top',
  parts: [ground(), startAt(4), ladder(30, GROUND, 9), ...furniture()],
}, 'nothing to step off onto');

bites('a ladder standing on nothing', {
  name: 'BAD/ladder-foot',
  parts: [ground(), startAt(4), pit(28, 32), ladder(30, GROUND, 8),
    ledge(31, 36, 8), ...furniture()],
}, 'nothing to stand on under it');

bites('a level with no checkpoint', {
  name: 'BAD/no-checkpoint',
  parts: [ground(), startAt(4), flagAt(90), golden(GROUND + 3, [10, 20, 30]), ...hundred],
}, 'no checkpoint');

bites('a level whose ride opens it instead of crowning it', {
  name: 'BAD/early-ride',
  parts: [ground(), startAt(4), machine('excavator', 8, [4, 30]),
    bank(14, 18, 3), ...furniture()],
}, 'a ride is beat 3–4');

bites('a flag planted before the last thing in the level', {
  name: 'BAD/early-flag',
  parts: [ground(), startAt(4), flagAt(40), pit(60, 63), checkpoint(48),
    golden(GROUND + 3, [10, 20, 30]), ...hundred],
}, 'goes past everything in it');

bites('ninety-nine bolts under a HUD that says a hundred', {
  name: 'BAD/count',
  parts: [ground(), startAt(4), checkpoint(48), flagAt(90),
    golden(GROUND + 3, [10, 20, 30]), boltRun(GROUND + 1, 0, 49), boltRun(GROUND + 2, 0, 48)],
}, 'and the hud says');

bites('a golden bolt you would collect by walking', {
  name: 'BAD/not-hidden',
  parts: [ground(), startAt(4), checkpoint(48), flagAt(90),
    golden(GROUND, [10, 20, 30]), ...hundred],
}, 'not a secret');

bites('a bolt hung where nothing can reach it', {
  name: 'BAD/unreachable',
  parts: [ground(), startAt(4), checkpoint(48), flagAt(90),
    golden(GROUND + 3, [10, 20, 30]),
    boltRun(GROUND + 1, 0, 49), boltRun(GROUND + 2, 0, 48), boltRun(H - 2, 60, 60)],
}, 'out of reach');

// The slack rule cannot fire on a room that is otherwise legal — sizes are
// whole tiles, so the widest legal gap already leaves 0.85 and the tallest
// legal step 0.65. Its real job is the other direction: to catch the KID
// changing under levels that were proved against the old numbers. So that is
// what the bite does — weakens the jump and checks the levels notice.
{
  const jump = REACH.jumpUp;
  REACH.jumpUp = 2.2;
  bites('a step the budget no longer covers, after the kid\'s jump changed', {
    name: 'BAD/slack',
    parts: [ground(), startAt(4), mound(40, 44, 2), ...furniture()],
  }, 'slack');
  REACH.jumpUp = jump;
}

// From the other design instance's playtest — somebody played it and got
// stuck, which is the best provenance a rule can have. The ball hung across
// the excavator's only run to the bank it was meant to dig, and a hit takes
// the RIDE, so the ride kept ending on its way to its own job.
bites('a swinging ball parked in the machine\'s only run to its job', {
  name: 'BAD/ride-blocked',
  parts: [ground(), startAt(4), machine('excavator', 50, [44, 92]),
    swingBall(70, 8), bank(84, 88, 3), ...furniture()],
}, 'stands in the excavator\'s only run');

bites('a steam vent parked in the same place', {
  name: 'BAD/ride-vented',
  parts: [ground(), startAt(4), machine('excavator', 50, [44, 92]),
    hazard(70, 'steam'), bank(84, 88, 3), ...furniture()],
}, 'stands in the excavator\'s only run');

bites('a hoist that tops out with nowhere to step off', {
  // it boards fine from the ground; it is the FAR end that is wrong, which
  // is the half of the cycle nobody looks at
  name: 'BAD/lift-to-nowhere',
  parts: [ground(), startAt(4), hoist(40, 41, GROUND, 10), ...furniture()],
}, 'nothing to step off onto');

bites('a hoist whose shaft runs through solid tile', {
  name: 'BAD/lift-through-the-floor',
  parts: [ground(), startAt(4), hoist(40, 41, GROUND, 10),
          ledge(38, 43, 7), ...furniture()],
}, 'runs through solid tile');

bites('a hoist that carries you into a ceiling', {
  name: 'BAD/lift-into-the-lid',
  parts: [ground(), startAt(4), hoist(40, 41, GROUND, 8),
          ledge(42, 45, 8), ledge(38, 43, 9), ...furniture()],
}, 'into a ceiling');

bites('a hoist that goes nowhere', {
  name: 'BAD/lift-that-sits-still',
  parts: [ground(), startAt(4), hoist(40, 41, GROUND, GROUND), ...furniture()],
}, 'goes nowhere');

bites('a pipe whose far mouth opens into mid-air', {
  name: 'BAD/pipe-to-nowhere',
  parts: [ground(), startAt(4), pit(40, 44),
          pipe({ c: 20, cy: GROUND }, { c: 42, cy: GROUND }), ...furniture()],
}, 'nothing to stand on under it');

bites('a pipe whose mouth is buried in solid tile', {
  name: 'BAD/pipe-in-a-wall',
  parts: [ground(), startAt(4), mound(30, 34, 2),
          pipe({ c: 20, cy: GROUND }, { c: 32, cy: GROUND }), ...furniture()],
}, 'buried in');

bites('a pipe that goes nowhere', {
  name: 'BAD/pipe-loop',
  parts: [ground(), startAt(4),
          pipe({ c: 20, cy: GROUND }, { c: 20, cy: GROUND }), ...furniture()],
}, 'goes nowhere');

bites('shallow water hanging over a hole', {
  name: 'BAD/puddle-in-the-air',
  parts: [ground(), startAt(4), pit(30, 32), shallow(30, 32), ...furniture()],
}, 'puddle in mid-air');

bites('deep water with no dry lip to hand you back to', {
  // two stretches with only water between them: fallRespawn walks back three
  // tiles and lands in the second one, so the level eats you
  name: 'BAD/nowhere-to-return',
  parts: [ground(), startAt(4), deep(24, 26), deep(28, 30), ...furniture()],
}, 'no dry lip');

bites('a gap you have to jump straight out of the water', {
  // 3 wide is well inside the DRY budget of 4 — this fails only because the
  // takeoff lip is a puddle, which is the whole point of the rule
  name: 'BAD/jump-from-water',
  parts: [ground(), startAt(4), shallow(26, 29), pit(30, 32), ...furniture()],
}, 'shallow water');

bites('a belt that walks you off an edge you did not choose', {
  name: 'BAD/belt',
  parts: [ground(), startAt(4), pit(41, 43), belt(36, 40, GROUND - 1, 1), ...furniture()],
}, 'may not walk you off an edge');

bites('a tarp that throws you into a ceiling', {
  name: 'BAD/tarp',
  parts: [ground(), startAt(4), tarp(40, 43, GROUND - 1), ledge(40, 43, GROUND + 2), ...furniture()],
}, 'into a ceiling');

bites('a robot patrolling a deck that is not there', {
  name: 'BAD/deck-robot',
  parts: [ground(), startAt(4), ledge(30, 34, 8), robot(30, 40, 'hopper', 9), ...furniture()],
}, 'no deck under');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
