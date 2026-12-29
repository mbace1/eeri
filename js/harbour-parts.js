// EERI: the harbour at the end of the pipes. Data only: node imports this to prove the rooms
// (see js/world2-parts.js for what an `event` may carry). What stands in the set is
// js/harbour-events.js. Nobody can sink: the water lifts whoever is in it, and the boat comes.
import { GROUND, H } from './parts.js?v=110';

// A LAKE FROM c0 TO c1, AND A BOAT ON IT. He walks aboard and it goes the way he faces, slowly.
// Every jump on deck toots the horn, and the horn is what opens the lock at `lock` (somebody with
// eight arms sits on its wheel). At `fall` a waterfall made of felt parts for them like a curtain.
export const BOAT = { half: 2.9, speed: 3.7, water: 2.95, lock: 4.8, wait: 7 };
export const harbour = (c0, c1, lock, fall) => ({
  kind: 'harbour', c0, c1, lock, fall, tunnel: { c0, c1, h: 3 },
  stamp: (g) => { for (let cy = 1; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  event: {
    type: 'Harbour', c0, c1, lock, fall, sky: [fall - 3, fall + 2], busy: { x: (c0 + c1 + 1) / 2, r: (c1 - c0) / 2 + 2 },
    asks: [c0 + 1, ...Array.from({ length: Math.ceil((c1 - c0) / 7) }, (_, k) => Math.min(c1, c0 + 5 + k * 7)), lock - BOAT.lock, fall].sort((a, b) => a - b),
    // for the prover it is a deck, level with the lips, all the way over
    finished: (g) => { for (let c = c0; c <= c1; c++) g[H - 1 - (GROUND - 1)][c] = 'L'; },
    check: (r, solidAt, note) => {
      for (let c = c0; c <= c1; c++) if (!solidAt(c, 0)) return note(`the lake at ${c0}…${c1} has no bed at x=${c}`);
      if (!solidAt(c0 - 1, GROUND - 1) || !solidAt(c1 + 1, GROUND - 1)) note(`the lake at ${c0}…${c1} needs a quay on both sides`);
      if (lock - BOAT.lock < c0 + BOAT.half + 1) note(`the lock at x=${lock} is too near the quay: the boat is in it before it has gone`);
      if (fall - lock < 7 || c1 + 1 - fall < 5) note(`the waterfall at x=${fall} has no room`);
      for (let c = c0; c <= c1; c++) for (let cy = GROUND; cy < GROUND + 3; cy++) if (solidAt(c, cy)) return note(`the boat on ${c0}…${c1} runs into something at (${c}, ${cy})`);
      if (r.machines.some((m) => m.track[0] <= c1 && m.track[1] >= c0)) note(`a machine's track runs over the lake at ${c0}…${c1}`);
    },
  },
});
