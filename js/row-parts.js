// EERI: THE ROW. On the second hill of a long level stands something to run past: eight of
// a thing, from low to high, and each one answers him with a note of its own. There and back
// again is a tune. All eight in one go, and whoever lives there is delighted.
//
// Nobody has to, nothing can go wrong, and it is a different thing in every world.
// Data only: node imports this to prove the rooms. What it looks like is js/row-events.js.
import { rise } from './land-parts.js?v=118';
import { GROUND } from './parts.js?v=118';

export const ROW = { n: 8, near: 0.75, high: 3.4 };
/** where they stand: `n` of them along the hill `h`, [x, y] */
export const row = (h) => {
  const a = h[0][0] + 1.2, b = h[h.length - 1][0] - 1.2, at = Array.from({ length: ROW.n }, (_, k) => { const x = a + (b - a) * k / (ROW.n - 1); return [x, GROUND + rise(h, x)]; });
  return { kind: 'row', x: (a + b) / 2, event: { type: 'Row', x: (a + b) / 2, at, asks: [(a + b) / 2], busy: { x: (a + b) / 2, r: (b - a) / 2 + 0.6 } } };
};
