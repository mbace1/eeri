// EERI: WHAT THE CONSTRUCTION YARD IS MADE OF. Data only: node imports this to prove the
// rooms. What it looks like, and what it does, is js/mixer.js.
import { H, GROUND } from './parts.js?v=125';

const flat = (what, c0, c1, solidAt, note) => { for (let c = c0; c <= c1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`${what} wants flat ground under it, and x=${c} is not`); };

// THE ROAD THAT IS NOT THERE. A silo at `silo`, and a hole from `c0` to `c1`: seven wide, so
// nobody jumps it. The mixer truck stands under the silo and is filled, drives to the hole,
// and pours, a row at a time. What it pours stays soft for a while, and he can leave his
// footprints in it.
export const road = (silo, c0, c1, how) => ({
  kind: 'road', silo, c0, c1,
  stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  pit: { c0, c1, backX: c0 - 2 }, blocksMachine: true,
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: 'pour' },
  event: {
    type: 'Road', how, silo, c0, c1, asks: [silo, c0], busy: { x: (silo + c1) / 2, r: (c1 - silo) / 2 + 3 },
    finished: (g) => { for (let c = c0; c <= c1; c++) for (let cy = 0; cy < GROUND; cy++) g[H - 1 - cy][c] = 'G'; },
    check: (r, solidAt, note) => {
      flat('the silo', silo - 4, c0 - 1, solidAt, note); flat('the far side of the road', c1 + 1, c1 + 3, solidAt, note);
      if (c1 - c0 !== 6) note(`the hole in the road is ${c1 - c0 + 1} wide: seven, so that nobody jumps it`);
      if (c0 - silo < 8) note(`the silo at x=${silo} is too close to the hole: the truck has to get out from under it`);
    },
  },
});

// THE BRIDGE IT BUILDS UNDER ITSELF. A ravine from `c0`, `BRIDGE.n` girders long. The crane
// truck has the girders on its own back: a press lays one, it drives out on to it, and a
// press lays the next.
export const BRIDGE = { n: 3, long: 5 };
// `how`: what it lays, and what it is like to be on it (js/spans.js). No kind twice in the game:
// flat (a girder), float (rafts), logs, keys (a piano), crooked (it wants a bang), spring.
export const bridge = (c0, how = 'flat') => {
  const c1 = c0 + BRIDGE.n * BRIDGE.long - 1;
  return {
    kind: 'bridge', c0, c1,
    stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
    pit: { c0, c1, backX: c0 - 2 }, blocksMachine: true,
    obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: 'bridge' },
    event: {
      type: 'Bridge', c0, c1, how, asks: [c0, c0 + BRIDGE.long, c0 + BRIDGE.long * 2], busy: { x: (c0 + c1) / 2, r: (c1 - c0) / 2 + 3 },
      finished: (g) => { for (let c = c0; c <= c1; c++) g[H - GROUND][c] = 'G'; },
      reaches: how === 'spring' ? (cy, c) => c >= c0 && c <= c1 && cy >= GROUND && cy <= GROUND + 5 : undefined,
      check: (r, solidAt, note) => { flat('the crane truck', c0 - 8, c0 - 1, solidAt, note); flat('the far side of the ravine', c1 + 1, c1 + 8, solidAt, note); },
    },
  };
};

// THE HOUSE THAT WANTS THREE ROOMS. They lie in a pile at `px`; the tower crane sets them
// into the frame from `c0`, each one higher than the last, and that is the stair up on to
// the roof of the tall block behind it, `long` tiles of it.
export const HOUSE = { n: 3, wide: 3, tall: 2, high: 8, back: 9 };
export const house = (px, c0, long = 14) => {
  const w0 = c0 + HOUSE.n * HOUSE.wide, w1 = w0 + long - 1;
  return {
    kind: 'house', c0, c1: w1,
    stamp: (g) => { for (let cy = GROUND; cy < GROUND + HOUSE.high; cy++) for (let c = w0; c <= w1; c++) g[H - 1 - cy][c] = '#'; },
    obstacle: { at: w0, kind: 'step', size: HOUSE.high, clears: 'house' },
    event: {
      type: 'House', px, c0, w0, w1, asks: [px, c0 + 1, c0 + 4, c0 + 7], busy: { x: (px + w1) / 2, r: (w1 - px) / 2 + 4 },
      finished: (g) => { for (let k = 0; k < HOUSE.n; k++) for (let c = 0; c < HOUSE.wide; c++) for (let y = 0; y < HOUSE.tall; y++) g[H - 1 - (GROUND + k * HOUSE.tall + y)][c0 + k * HOUSE.wide + c] = 'G'; },
      check: (r, solidAt, note) => { flat('the yard of the tower crane', px - 10, w0 - 1, solidAt, note); if (px > c0 - 6 || px < c0 - 14) note(`the rooms at x=${px} lie wrong for a house at x=${c0}`); },
    },
  };
};
