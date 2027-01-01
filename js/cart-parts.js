// EERI: THE CARDBOARD CAR. The long run home over the hills was the dullest part of a
// level: up, down, up, down, with nothing to do. So somebody has left a car there.
// Data only: node imports this to prove the rooms. What it looks like is js/cart-events.js.
import { GROUND } from './parts.js?v=142';

/** It stands at `x`, takes whoever walks into it over the hills, and stops at the tyres at `end`. */
/** `how`: another kind of it (js/cart-kinds.js), one for every level after the first. */
/** `ring`: World 2's own, a swim ring down a water slide instead of a car. */
export const cart = (x, end, { ring = false, how } = {}) => ({
  kind: 'cart', x, end,
  event: {
    type: 'Cart', x, end, ring, ...(how && { how }), asks: ring ? [x, (x + end) / 2] : [x], busy: { x, r: 3 },
    check: (r, solidAt, note) => {
      if (end - x < 16) note(`the car at x=${x} goes ${end - x} tiles, which is no ride at all`);
      let gap = 0;                                                  // a hole up to three wide it takes in its stride
      for (let c = Math.floor(x) - 1; c <= end + 2; c++) {
        if (!solidAt(c, GROUND - 1)) { if (++gap > 3) return note(`the car at x=${x} cannot jump the hole at x=${c}`); } else gap = 0;
        if (!ring && (solidAt(c, GROUND) || solidAt(c, GROUND + 1))) return note(`the car at x=${x} drives into a wall at x=${c}`);
      }
      for (const q of r.robots) if (q.cy == null && q.c0 < end && q.c1 > x) note(`a robot patrols ${q.c0}…${q.c1}, on the road of the car at x=${x}`);
    },
  },
});
