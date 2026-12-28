// EERI: WHAT THE CONSTRUCTION YARD IS MADE OF. Data only: node imports this to prove the
// rooms. What it looks like, and what it does, is js/mixer.js.
import { H, GROUND } from './parts.js?v=89';

const flat = (what, c0, c1, solidAt, note) => { for (let c = c0; c <= c1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`${what} wants flat ground under it, and x=${c} is not`); };

// THE ROAD THAT IS NOT THERE. A silo at `silo`, and a hole from `c0` to `c1`: seven wide, so
// nobody jumps it. The mixer truck stands under the silo and is filled, drives to the hole,
// and pours, a row at a time. What it pours stays soft for a while, and he can leave his
// footprints in it.
export const road = (silo, c0, c1) => ({
  kind: 'road', silo, c0, c1,
  stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  pit: { c0, c1, backX: c0 - 2 }, blocksMachine: true,
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: 'pour' },
  event: {
    type: 'Road', silo, c0, c1, asks: [silo, c0], busy: { x: (silo + c1) / 2, r: (c1 - silo) / 2 + 3 },
    finished: (g) => { for (let c = c0; c <= c1; c++) for (let cy = 0; cy < GROUND; cy++) g[H - 1 - cy][c] = 'G'; },
    check: (r, solidAt, note) => {
      flat('the silo', silo - 4, c0 - 1, solidAt, note); flat('the far side of the road', c1 + 1, c1 + 3, solidAt, note);
      if (c1 - c0 !== 6) note(`the hole in the road is ${c1 - c0 + 1} wide: seven, so that nobody jumps it`);
      if (c0 - silo < 8) note(`the silo at x=${silo} is too close to the hole: the truck has to get out from under it`);
    },
  },
});
