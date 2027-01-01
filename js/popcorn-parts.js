// EERI: THE POPCORN MACHINE. Data only: node imports this to prove the rooms (see js/world2-parts.js for what an
// `event` may carry). What stands in the set is js/popcorn-events.js.
import { GROUND, H } from './parts.js?v=142';

// A BIG RED BUTTON AT x, AND A HOLE FROM c0 TO c1. Three jumps on the button and the hole is full of
// popcorn, up to the brim, and popcorn throws whoever jumps on it. He who falls in first need do nothing:
// it goes on popping, and up he comes on top of it.
export const CORN = { jumps: 3, bed: 1, up: [14.5, 9.5] };
export const popcorn = (x, c0, c1, how) => ({
  kind: 'popcorn', x, c0, c1, tunnel: { c0, c1, h: 3 },
  stamp: (g) => { for (let cy = 1; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  event: {
    type: 'Popcorn', how, x, c0, c1, sky: [x - 3, c1], busy: { x: (x - 3 + c1) / 2, r: (c1 - x + 3) / 2 + 1.5, clear: true },
    asks: [x, ...Array.from({ length: Math.ceil((c1 - c0) / 6) }, (_, k) => Math.min(c1, c0 + 2 + k * 6))],
    finished: (g) => { for (let c = c0; c <= c1; c++) g[H - 1 - (GROUND - 1)][c] = 'L'; },
    reaches: (cy, c) => c >= c0 && c <= c1 && cy >= GROUND && cy <= GROUND + 5,
    check: (r, solidAt, note) => {
      if (c0 - x < 3 || c0 - x > 5) note(`the popcorn button at x=${x} belongs three to five tiles before its hole at ${c0}`);
      if (c1 - c0 < 6) note(`the popcorn hole at ${c0}…${c1} is so narrow that he jumps it`);
      for (let c = c0; c <= c1; c++) if (!solidAt(c, 0)) return note(`the popcorn hole at ${c0}…${c1} has no floor at x=${c}`);
      for (let c = Math.floor(x - 3); c < c0; c++) if (!solidAt(c, GROUND - 1)) return note(`the popcorn machine at x=${x} has no floor at x=${c}`);
      if (!solidAt(c1 + 1, GROUND - 1)) note(`the popcorn hole at ${c0}…${c1} has no far side`);
      for (let c = Math.floor(x - 2); c <= c1; c++) for (let cy = GROUND; cy < GROUND + 7; cy++) if (solidAt(c, cy)) return note(`the popcorn at ${c0}…${c1} throws him into something at (${c}, ${cy})`);
      if (r.machines.some((m) => m.track[0] <= c1 && m.track[1] >= x)) note(`a machine's track runs over the popcorn at ${c0}…${c1}`);
    },
  },
});
