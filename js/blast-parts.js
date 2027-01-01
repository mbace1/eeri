// EERI: THE OLD BLOCK, in the yard. Data only: node imports this to prove the rooms (see js/world2-parts.js
// for what an `event` may carry). What stands in the set is js/blast-events.js.
import { GROUND, H } from './parts.js?v=144';

// A TOWER BLOCK OUT OF CARDBOARD at `x0`, and a plunger at `x`. Three jumps on the plunger, three, two, one, and
// it comes down floor by floor behind him. What is left is a stair, and it goes up to whatever hangs over it.
export const BLAST = { jumps: 3, floors: 5, tall: 2.2, wide: 8.4, step: 0.8, tread: 1.6, slab: 4.6, cap: 1.25 };
/** the slabs that are left, [from, to, how high] */
export const rubble = (x0) => Array.from({ length: BLAST.floors }, (_, k) => [x0 + k * BLAST.tread, x0 + k * BLAST.tread + BLAST.slab, GROUND + (k + 1) * BLAST.step]);
export const blast = (x, x0, how) => ({
  kind: 'blast', x, x0,
  event: {
    type: 'Blast', x, x0, how, sky: [x0 - 1, x0 + 11], asks: [x, x0 + 2, x0 + 8], busy: { x: (x + x0 + 11) / 2, r: (x0 + 11 - x) / 2 + 1, clear: true },
    finished: (g) => { for (const [a, b, y] of rubble(x0)) for (let c = Math.ceil(a); c < Math.floor(b); c++) { const r = g[H - Math.floor(y)]; if (r?.[c] === ' ') r[c] = 'L'; } },
    reaches: (cy, c) => c >= x0 && c <= x0 + 12 && cy >= GROUND && cy <= GROUND + 7,
    check: (r, solidAt, note) => {
      if (x0 - x < 4) note(`the plunger at x=${x} stands too close to the block it blows up`);
      for (let c = Math.floor(x) - 2; c <= x0 + 12; c++) {
        if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`the old block at x=${x0} needs flat ground, and x=${c} is not`);
        for (let cy = GROUND; cy < GROUND + 8; cy++) if (solidAt(c, cy)) return note(`the old block at x=${x0} comes down on something at (${c}, ${cy})`);
      }
    },
  },
});
