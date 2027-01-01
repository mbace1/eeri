// EERI — HIS OWN SITE: what a level is when a six-year-old builds it.
//
// Not tiles. A tile editor asks him to know that a gap of five is one too many,
// and the answer arrives as a level that cannot be finished. So a level is TEN
// BAYS in a row, and he drops one PIECE in each: a hole, a ladder, a digger
// with its own heap to dig. Every piece starts and ends on plain floor, so any
// piece may stand next to any other, and whatever he makes can be finished.
// `test/maker.mjs` proves that against the kid's real jump (parts.js check())
// rather than trusting it.
//
// This file is data and arithmetic only: no three.js, no DOM.
import { isHome, homeRoom } from './home-parts.js?v=144';
import { isSecret, secretRoom } from './secret-parts.js?v=144';
import {
  ground, mound, pit, bank, brickWall, flooded, machine, hopper, roller, hazard, swingBall,
  startAt, shot, scaffold, checkpoint, flagAt, golden, belt, tarp, shallow, girderBeam,
  GROUND, boltRun, boltArc, boltCol, crates, lid, tunnel, dominoes, hoist, loose, pipe, robot, bucketBot, sheet, ladder, ledge,
} from './parts.js?v=144';
import { fills, spout, pond, ducks } from './world2-parts.js?v=144';
import { timber, topple, cliff, stand, chips } from './world3-parts.js?v=144';
import { hill, boltHill, indoors } from './land-parts.js?v=144';
import { lights, button, bulbs, garden } from './world4-parts.js?v=144';
import { toss } from './play-parts.js?v=144';
import { zip, boltZip } from './zip-parts.js?v=144';
import { bear, fox, badger } from './forest-parts.js?v=144';
import { sheep, hens, wheat } from './farm-parts.js?v=144';
import { dog } from './yard-parts.js?v=144';
import { hay, swing, well } from './works-parts.js?v=144';
import { mud, carwash, bubble, sprinkler } from './bath-parts.js?v=144';
import { lanterns, clock, kiosk } from './night-parts.js?v=144';

export const BAYS = 10, BAY = 8, FIRST = 8;
export const EMPTY = 'o';
export const WORLD_KEYS = ['groundworks', 'pipeworks', 'grove', 'nightshift', 'farm', 'yard'];
/** the left edge of bay k, and its middle */
export const bayX = (k) => FIRST + k * BAY;
export const bayMid = (k) => bayX(k) + BAY / 2;
export const bayAt = (x) => Math.max(0, Math.min(BAYS - 1, Math.floor((x - FIRST) / BAY)));

const wide = (s) => shot(s - 5, s + 9, { z: 40, y: 3.2, lead: 2, minW: 14 });
// a house is tall, and he should see the roof of it
const tall = (s, z = 46) => shot(s - 4, s + 9, { z, y: 5.8, lead: 2.4, minW: 13 });
// each world digs with its own machine
const DIGGER = ['excavator', 'excavator', 'skidder', 'loader', 'loader', 'excavator'];

// `one` marks what a level can only hold one of: one thing to ride, one ball,
// one power cut.
// The letters are in links people have been sent. Never reuse one.
const stone = (c, back) => { const p = pond(c, c + 1); return { ...p, pit: { ...p.pit, backX: back } }; };
export const PIECES = {
  a: { id: 'bolts', make: (s) => [boltRun(5, s + 1, s + 6), boltRun(6, s + 2, s + 5)] },
  b: { id: 'steps', make: (s) => [mound(s + 1, s + 6, 1), mound(s + 2, s + 5, 2), boltRun(7, s + 2, s + 5)] },
  // two wide, and he is put back two from the lip: ANY jump clears it, standing
  // or running. At three he landed short from where a fall had left him, and
  // fell again, and again (found by test/maker.cjs)
  c: { id: 'hole', make: (s) => [{ ...pit(s + 3, s + 4), pit: { c0: s + 3, c1: s + 4, backX: s + 1 } }, boltArc(5, s + 2, s + 5, 2)] },
  d: { id: 'ladder', make: (s) => [...scaffold(s + 1, s + 6, 7), boltRun(8, s + 2, s + 6), golden(10, [s + 5])] },
  e: { id: 'tarp', make: (s) => [tarp(s + 3, s + 5, 3), boltCol(s + 4, 6, 8), golden(10, [s + 4])] },
  f: { id: 'water', make: (s) => [shallow(s + 1, s + 6), boltRun(5, s + 1, s + 6)] },
  g: { id: 'belt', make: (s) => [belt(s + 1, s + 6, 3, 1), boltRun(6, s + 1, s + 6)] },
  h: { id: 'hopper', make: (s) => [hopper(s + 1, s + 6), boltArc(5, s + 1, s + 6, 2)] },
  i: { id: 'roller', make: (s) => [roller(s + 1, s + 6), boltArc(5, s + 2, s + 5, 2)] },
  j: { id: 'steam', make: (s) => [hazard(s + 4, 'steam'), boltArc(5, s + 2, s + 6, 2)] },
  k: { id: 'ball', one: 'ball', make: (s) => [girderBeam(s + 2, s + 6, 7), swingBall(s + 4, 8), boltRun(5, s + 1, s + 6)] },
  l: { id: 'digger', one: 'ride', make: (s, w) => [machine(DIGGER[w], s + 1.5, [s, s + 7]), bank(s + 5, s + 6, 3), wide(s)] },
  m: { id: 'crane', one: 'ride', make: (s) => [machine('crane', s + 1.5, [s, s + 7]), brickWall(s + 5, s + 6, 4), wide(s)] },
  n: { id: 'pump', one: 'ride', make: (s) => [machine('pump', s + 1, [s - 1, s + 2]), flooded(s + 3, s + 6), wide(s)] },
  // the surprises, out of all four worlds (js/events.js, js/world?-events.js)
  p: { id: 'boxes', make: (s) => [crates(s + 4, 4), boltRun(5, s + 1, s + 6), boltRun(6, s + 2, s + 5)] },
  q: { id: 'trap', make: (s) => [lid(s + 1, s + 3), tunnel(s + 4, s + 6, 3), tarp(s + 4, s + 6, 0), boltRun(1, s + 2, s + 3), boltCol(s + 5, 2, 6)] },
  r: { id: 'boards', make: (s) => [dominoes(s + 1.4, 4, undefined, 1.5), boltRun(5, s + 1, s + 6)] },
  s: { id: 'geyser', make: (s) => [spout(s + 2.5, 10), girderBeam(s + 4, s + 6, 9), boltCol(s + 2, 6, 7), boltRun(11, s + 4, s + 6)] },
  t: { id: 'raft', make: (s) => [fills(s + 1, s + 6), boltRun(5, s + 1, s + 6)] },
  u: { id: 'timber', make: (s) => [timber(s + 3, s + 6, 3), boltArc(5, s + 2, s + 7, 1)] },
  v: { id: 'trees', make: (s) => [topple(s + 1, 4, 1.8), boltRun(5, s + 1, s + 6)] },
  w: { id: 'dark', one: 'dark', make: (s) => [lights({ cut: s + 0.6, eyes: [s + 2.6] }), button(s + 5), boltRun(6, s + 1, s + 4)] },
  x: { id: 'bulbs', make: (s) => [bulbs(s + 0.6, s + 7.4, 7.6), boltRun(5, s + 1, s + 6)] },
  // …and the second dozen (v18.1). The letters ran out, so these are figures
  y: { id: 'throw', make: (s) => [toss(s + 5, 6.4, s + 3, s + 6), boltRun(5, s + 3, s + 6), boltRun(6, s + 4, s + 5)] },
  8: { id: 'bowl', make: (s) => [crates(s + 2.4, 2), crates(s + 5.4, 3), boltRun(5, s + 1, s + 6)] },
  4: { id: 'drum', make: (s) => [lid(s + 1, s + 2, true), tunnel(s + 3, s + 6, 3), tarp(s + 5, s + 6, 0), boltRun(1, s + 2, s + 4), boltCol(s + 6, 2, 6)] },
  z: { id: 'lifttruck', one: 'ride', make: (s) => [machine('cherrypicker', s + 1.5, [s, s + 2]), cliff(s + 4, s + 6, 5), boltRun(10, s + 4, s + 6), wide(s)] },
  0: { id: 'lamp', one: 'ride', make: (s) => [machine('floodlight', s + 0.8, [s - 1, s + 1]), garden(s + 5, s + 6, [[s + 3, 6]], 4), boltRun(9, s + 5, s + 6), wide(s)] },
  7: { id: 'flattener', one: 'ride', make: (s) => [machine('flattener', s + 1.5, [s, s + 7]), sheet(s + 5, s + 6, 3), wide(s)] },
  5: { id: 'bucket', make: (s) => [bucketBot(s + 3, s + 5), boltArc(5, s + 1, s + 6, 2)] },
  6: { id: 'crab', make: (s) => [robot(s + 1, s + 6, 'skitter'), boltArc(5, s + 1, s + 6, 2)] },
  1: { id: 'hoist', make: (s) => [hoist(s + 1, s + 2, GROUND, 9, 4), girderBeam(s + 3, s + 6, 9), boltRun(11, s + 3, s + 5), golden(12, [s + 6])] },
  2: { id: 'loose', make: (s) => [mound(s + 1, s + 1, 1), loose(s + 2, s + 6, 6), boltRun(8, s + 2, s + 6)] },
  3: { id: 'pipe', make: (s) => [pipe({ c: s + 1, cy: GROUND }, { c: s + 6, cy: 9 }, 'fish'), girderBeam(s + 3, s + 6, 8), boltRun(10, s + 3, s + 5), golden(11, [s + 3])] },
  9: { id: 'stones', make: (s) => [stone(s + 2, s + 1), stone(s + 5, s + 4), boltArc(5, s + 1, s + 4, 2), boltArc(5, s + 5, s + 7, 1)] },
  // UP, DOWN AND INSIDE (v18.2). A level does not have to be flat, and a house is
  // somewhere to go. The figures ran out too, so these are capitals
  A: { id: 'hill', make: (s) => { const p = [[s, 0], [s + 3.6, 2.6], [s + 4.4, 2.6], [s + 8, 0]]; return [hill(...p), boltHill(p, s + 1, s + 6)]; } },
  B: { id: 'leap', make: (s) => { const p = [[s, 0], [s + 6, 4]]; return [hill(...p), boltHill(p, s + 1, s + 4), boltCol(s + 7, 5, 8)]; } },
  C: { id: 'slope', make: (s) => { const p = [[s + 1, 4], [s + 8, 0]]; return [ladder(s, GROUND, GROUND + 3), hill(...p), boltHill(p, s + 2, s + 7)]; } },
  D: { id: 'house', make: (s) => [indoors('house', s, s + 6, 12, { way: [GROUND, 9] }), ladder(s + 2, GROUND, 8), ledge(s + 3, s + 5, 8), boltRun(5, s + 3, s + 5), boltRun(10, s + 3, s + 4), golden(11, [s + 5]), tall(s)] },
  E: { id: 'oak', make: (s) => [indoors('tree', s, s + 6, 12, { way: [GROUND, 9] }), tarp(s + 2, s + 3, GROUND - 1), boltCol(s + 2, 6, 8), ledge(s + 4, s + 5, 8), boltRun(10, s + 5, s + 5), golden(11, [s + 4]), tall(s)] },
  F: { id: 'mill', make: (s) => [indoors('mill', s, s + 6, 12, { way: [GROUND, 9] }), chips(s + 2.5, 9), girderBeam(s + 4, s + 5, 8), boltRun(5, s + 4, s + 5), boltRun(10, s + 4, s + 5), tall(s)] },
  G: { id: 'shed', make: (s) => [indoors('shed', s, s + 6, 10), roller(s + 1, s + 5), boltArc(5, s + 1, s + 5, 2), tall(s, 42)] },
  H: { id: 'feller', one: 'ride', make: (s) => [machine('skidder', s + 1.5, [s, s + 7]), stand(s + 4, s + 6), wide(s)] },
  I: { id: 'washer', one: 'ride', make: (s) => [machine('washer', s + 0.4, [s - 1, s + 0.8]), ducks(s + 3, s + 6, [[s + 4, 5]]), boltRun(8, s + 4, s + 5), wide(s)] },
  // …and the three that came with 19.7: a tummy to bounce on, a wire to ride, a fox to find
  J: { id: 'bear', make: (s) => [bear(s + 4), boltCol(s + 4, 7, 9), golden(11, [s + 4]), wide(s)] },
  K: { id: 'wire', make: (s) => [ladder(s, GROUND, 8), ledge(s + 1, s + 2, 8), zip(s + 2, 9, s + 6.8, GROUND), boltZip(s + 2, 9, s + 6.8, GROUND, s + 3, s + 5), boltRun(5, s + 1, s + 2), tall(s)] },
  L: { id: 'fox', make: (s) => [fox(s + 1.2, s + 4, s + 6.6), boltRun(5, s + 1, s + 6)] },
  // THE FARM (v20.8): what there is to play with there, and who lives there
  M: { id: 'hay', make: (s) => [hay(s + 4), boltCol(s + 4, 6, 10), golden(12, [s + 4]), tall(s, 42)] },
  N: { id: 'swing', make: (s) => [swing(s + 2, 4), boltArc(6, s + 2, s + 5, 1), wide(s)] },
  O: { id: 'well', make: (s) => [well(s + 1, s + 6), hay(s + 5.5, 1, true), boltRun(1, s + 3, s + 4), boltRun(2, s + 3, s + 4), boltCol(s + 5, 5, 7), wide(s)] },
  P: { id: 'sheep', make: (s) => [sheep(s + 4, s + 3, s + 5.5), boltCol(s + 4, 7, 9), golden(11, [s + 4]), wide(s)] },
  Q: { id: 'hens', make: (s) => [hens(s + 2.5, s + 4.2, s + 6), boltRun(5, s + 1, s + 6)] },
  R: { id: 'dog', make: (s) => [dog(s + 4), boltRun(5, s + 1, s + 6)] },
  S: { id: 'wheat', make: (s) => [wheat(s + 1, s + 6), boltRun(5, s + 1, s + 6), boltRun(6, s + 2, s + 5)] },
  T: { id: 'badger', make: (s) => [badger(s + 4), boltArc(5, s + 1, s + 6, 1)] },
  // BATH TIME (v21.0): get dirty, get clean, and go up in a bubble
  U: { id: 'mud', make: (s) => [mud(s + 1, s + 4), sprinkler(s + 6.4), boltRun(5, s + 1, s + 6)] },
  V: { id: 'wash', make: (s) => [carwash(s + 4), boltRun(5, s + 2, s + 5), wide(s)] },
  W: { id: 'bubble', make: (s) => [bubble(s + 2.6, 10, 1.6), ledge(s + 6, s + 7, 8), boltCol(s + 2, 7, 9), golden(11, [s + 6]), tall(s)] },
  X: { id: 'bubbles', make: (s) => [bubble(s + 2, 9.4, 1), ledge(s + 4, s + 7, 7), bubble(s + 5.9, 12.4, 1, 8), boltCol(s + 2, 7, 8), boltCol(s + 5, 11, 12), golden(14, [s + 5]), tall(s, 48)] },
  // A NIGHT OUT (v21.2): paper lanterns that sing, a clock to ride round, a kiosk with buns.
  // Y and Z are the last of the letters; `_` is a letter to an address too
  Y: { id: 'lanterns', make: (s) => [lanterns([[s + 1, 6], [s + 3.2, 6.5], [s + 5.4, 7]]), boltCol(s + 7, 7, 9), boltArc(8, s + 1, s + 5, 1)] },
  Z: { id: 'clock', make: (s) => [clock(s + 4), boltCol(s + 7, 9, 11), golden(12, [s + 7]), tall(s, 48)] },
  _: { id: 'kiosk', make: (s) => [kiosk(s + 4), boltCol(s + 1, 5, 7), boltCol(s + 6, 5, 7)] },
  [EMPTY]: { id: 'floor', make: () => [] },
};
// six shelves on the table: what happens, who is there, up and down and inside,
// where he goes, the farm, and everything wet
export const SHELVES = [[...'y8pq4ruvwxY_'], [...'lm7z0hi65jk'], [...'ABCDEFGHJKL'], [...'bcd1e32gaZ', EMPTY], [...'MNOPQRST'], [...'UVWXstf9nI']];
export const ORDER = SHELVES.flat();

// ---- the code: a world and ten letters. It IS the save and it IS the link. --
export const BLANK = '1' + EMPTY.repeat(BAYS);
export const SAMPLE = '1pqsotvulxr';
// THE MAGIC. One rule for the whole site, as a letter after the ten: he jumps
// like on the moon, or it has snowed, or he is as small as a mouse.
export const RULES = { m: 'moon', s: 'snow', t: 'tiny' };
export const ruleIn = (code) => code[BAYS + 1] || '';
export const setRule = (code, r) => code.slice(0, BAYS + 1) + (RULES[r] ? r : '');
export function clean(code) {
  const m = /^([1-6])([a-z0-9_]{10})([mst]?)$/i.exec(String(code || '').trim());
  if (!m) return null;
  let out = m[1] + EMPTY.repeat(BAYS);
  [...m[2]].forEach((ch, k) => { const low = ch.toLowerCase(); out = put(out, k, PIECES[ch] ? ch : PIECES[low] ? low : EMPTY); });
  return setRule(out, m[3].toLowerCase());
}
export const worldIn = (code) => Number(code[0]) - 1;
export const setWorld = (code, w) => `${w + 1}${code.slice(1)}`;
export const pieceIn = (code, k) => code[k + 1];

/** Put a piece in a bay. A second ride MOVES the first rather than refusing. */
export function put(code, k, ch) {
  const one = PIECES[ch].one, row = [...code.slice(1, BAYS + 1)];
  if (one) row.forEach((c, j) => { if (PIECES[c].one === one) row[j] = EMPTY; });
  row[k] = ch;
  return code[0] + row.join('') + ruleIn(code);
}

/** The dice: a whole site at once. One thing to ride, never the same twice
 *  running, more surprises than floor. `rnd` is Math.random, or a test's own. */
export function dice(world, rnd = Math.random) {
  const pick = (a) => a[Math.floor(rnd() * a.length)], [events, cast, land, ways, farm, water] = SHELVES;
  const plain = cast.filter((c) => PIECES[c].one !== 'ride'), wet = water.filter((c) => !PIECES[c].one), rides = [...cast, ...land, ...water].filter((c) => PIECES[c].one === 'ride'), high = land.filter((c) => !PIECES[c].one);
  let code = `${world + 1}${EMPTY.repeat(BAYS)}`, last = '';
  for (let k = 0; k < BAYS; k++) {
    const shelf = [events, ways, plain, events, ways, high, high, farm, wet][Math.floor(rnd() * 9)];
    let ch; do ch = pick(shelf); while (ch === last || ch === EMPTY);
    code = put(code, k, last = ch);
  }
  code = put(code, 2 + Math.floor(rnd() * 7), pick(rides));
  return setRule(code, rnd() < 0.3 ? pick(Object.keys(RULES)) : '');
}

// ---- THE EXTRA SITES -------------------------------------------------------
// Eight that were made at this same table, one idea each. They are played from
// the map, and every one of them has the hammer on it: he can open it up, see
// how it was done, and change it. Slots 10 and up in the save.
export const EXTRA_AT = 10;
export const EXTRAS = [
  '18y8phy6b8c',      // the ball: throw at everything
  '11ed3e2s1dam',     // up, up, up, on the moon
  '2t9fscn9st4',      // water
  '3vuv9u6zvu8s',     // snow in the wood
  '1pr4kmp5r8qt',     // very small, in a big mess
  '4w0x3q5yx1h',      // the night
  '2g2gi7jg4gy',      // the factory
  '3yuqsz4tvp8m',     // everything at once
];

/** The address of a level he made, and back again. */
export const ownSlug = (code) => `oma-${code}`;
export const parseOwn = (hash) => {
  const m = /^#?oma-(\w+)$/i.exec(String(hash || '').trim());
  return m ? clean(m[1]) : null;
};

export function ownRoom(code) {
  if (isHome(code)) return homeRoom(code);
  if (isSecret(code)) return secretRoom(worldIn(code), +code[2] || 0);
  const w = worldIn(code);
  return {
    name: 'OWN SITE', idea: 'his',
    parts: [
      ground(), startAt(3.5), boltRun(5, 5, 7),
      checkpoint(48.5),
      ...Array.from({ length: BAYS }, (_, k) => PIECES[pieceIn(code, k)].make(bayX(k), w)).flat(),
      boltRun(5, 88, 90), flagAt(92),
    ],
  };
}
