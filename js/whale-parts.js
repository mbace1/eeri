// EERI: THE WHALE. Data only: node imports this to prove the rooms (see js/world2-parts.js for what an
// `event` may carry). What stands in the set is js/whale-events.js. Nobody can sink: the water lifts
// whoever is in it, and she comes.
import { GROUND, H } from './parts.js?v=141';

// A LAKE FROM c0 TO c1, AND SOMEBODY BIG IN IT. He walks on to her back and she swims the way he faces.
// Whenever he comes down on it from a hop she blows, and up he goes, to where the good things are.
export const WHALE = { half: 2.45, speed: 3.5, water: 2.95, up: 17.5, tell: 0.16 };
export const whale = (c0, c1, how) => ({
  kind: 'whale', c0, c1, tunnel: { c0, c1, h: 3 },
  stamp: (g) => { for (let cy = 1; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  event: {
    type: 'Whale', c0, c1, how, sky: [c0, c1], busy: { x: (c0 + c1 + 1) / 2, r: (c1 - c0) / 2 + 2 },
    asks: Array.from({ length: Math.ceil((c1 - c0) / 6) }, (_, k) => Math.min(c1, c0 + 2 + k * 6)),
    // for the prover it is a deck, level with the lips, all the way over, and it throws him
    finished: (g) => { for (let c = c0; c <= c1; c++) g[H - 1 - (GROUND - 1)][c] = 'L'; },
    reaches: (cy, c) => c >= c0 + 2 && c <= c1 - 2 && cy >= GROUND && cy <= GROUND + 6,
    check: (r, solidAt, note) => {
      if (c1 - c0 < 13) note(`the whale at ${c0}…${c1} has no room to swim`);
      for (let c = c0; c <= c1; c++) if (!solidAt(c, 0)) return note(`the lake at ${c0}…${c1} has no bed at x=${c}`);
      if (!solidAt(c0 - 1, GROUND - 1) || !solidAt(c1 + 1, GROUND - 1)) note(`the lake at ${c0}…${c1} needs a bank on both sides`);
      for (let c = c0; c <= c1; c++) for (let cy = GROUND; cy < GROUND + 8; cy++) if (solidAt(c, cy)) return note(`the whale at ${c0}…${c1} throws him into something at (${c}, ${cy})`);
      if (r.machines.some((m) => m.track[0] <= c1 && m.track[1] >= c0)) note(`a machine's track runs over the lake at ${c0}…${c1}`);
    },
  },
});
