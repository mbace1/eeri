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
import {
  ground, mound, pit, bank, brickWall, flooded, machine, hopper, roller, hazard, swingBall,
  startAt, shot, scaffold, checkpoint, flagAt, golden, belt, tarp, shallow, girderBeam,
  boltRun, boltArc, boltCol, crates, lid, tunnel, dominoes,
} from './parts.js?v=74';
import { fills, spout } from './world2-parts.js?v=74';
import { timber, topple } from './world3-parts.js?v=74';
import { lights, button, bulbs } from './world4-parts.js?v=74';

export const BAYS = 10, BAY = 8, FIRST = 8;
export const EMPTY = 'o';
export const WORLD_KEYS = ['groundworks', 'pipeworks', 'grove', 'nightshift'];
/** the left edge of bay k, and its middle */
export const bayX = (k) => FIRST + k * BAY;
export const bayMid = (k) => bayX(k) + BAY / 2;
export const bayAt = (x) => Math.max(0, Math.min(BAYS - 1, Math.floor((x - FIRST) / BAY)));

const wide = (s) => shot(s - 5, s + 9, { z: 40, y: 3.2, lead: 2, minW: 14 });
// each world digs with its own machine
const DIGGER = ['excavator', 'excavator', 'skidder', 'loader'];

// `one` marks what a level can only hold one of: one thing to ride, one ball,
// one power cut.
// The letters are in links people have been sent. Never reuse one.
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
  r: { id: 'boards', make: (s) => [dominoes(s + 1.4, 4, 1.5), boltRun(5, s + 1, s + 6)] },
  s: { id: 'geyser', make: (s) => [spout(s + 2.5, 10), girderBeam(s + 4, s + 6, 9), boltCol(s + 2, 6, 7), boltRun(11, s + 4, s + 6)] },
  t: { id: 'raft', make: (s) => [fills(s + 1, s + 6), boltRun(5, s + 1, s + 6)] },
  u: { id: 'timber', make: (s) => [timber(s + 3, s + 6, 3), boltArc(5, s + 2, s + 7, 1)] },
  v: { id: 'trees', make: (s) => [topple(s + 1, 4, 1.8), boltRun(5, s + 1, s + 6)] },
  w: { id: 'dark', one: 'dark', make: (s) => [lights({ cut: s + 0.6, eyes: [s + 2.6] }), button(s + 5), boltRun(6, s + 1, s + 4)] },
  x: { id: 'bulbs', make: (s) => [bulbs(s + 0.6, s + 7.4, 7.6), boltRun(5, s + 1, s + 6)] },
  [EMPTY]: { id: 'floor', make: () => [] },
};
// the order they lie on the table: the surprises first
export const ORDER = [...'pqstuvwxrlmnabcdefghijk', EMPTY];

// ---- the code: a world and ten letters. It IS the save and it IS the link. --
export const BLANK = '1' + EMPTY.repeat(BAYS);
export const SAMPLE = '1pqsotvulxr';
export function clean(code) {
  const m = /^([1-4])([a-z]{10})$/.exec(String(code || '').trim().toLowerCase());
  if (!m) return null;
  let out = m[1] + EMPTY.repeat(BAYS);
  [...m[2]].forEach((ch, k) => { out = put(out, k, PIECES[ch] ? ch : EMPTY); });
  return out;
}
export const worldIn = (code) => Number(code[0]) - 1;
export const setWorld = (code, w) => `${w + 1}${code.slice(1)}`;
export const pieceIn = (code, k) => code[k + 1];

/** Put a piece in a bay. A second ride MOVES the first rather than refusing. */
export function put(code, k, ch) {
  const one = PIECES[ch].one, row = [...code.slice(1)];
  if (one) row.forEach((c, j) => { if (PIECES[c].one === one) row[j] = EMPTY; });
  row[k] = ch;
  return code[0] + row.join('');
}

/** The address of a level he made, and back again. */
export const ownSlug = (code) => `oma-${code}`;
export const parseOwn = (hash) => {
  const m = /^#?oma-(\w+)$/i.exec(String(hash || '').trim());
  return m ? clean(m[1]) : null;
};

export function ownRoom(code) {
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
