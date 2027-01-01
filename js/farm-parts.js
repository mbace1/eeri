// EERI: World 5's own parts (the farm). Data only: node imports this to prove the
// rooms (see js/world2-parts.js for what an `event` may carry). What stands in the
// set is js/farm-events.js, and the animals are js/farm-cast.js.
import { GROUND, H } from './parts.js?v=135';

const flat = (what, a, b, solidAt, note) => { for (let c = Math.floor(a); c <= b; c++) if (!solidAt(c, GROUND - 1)) { note(`${what} has no floor at x=${c}`); return; } };

// A SHEEP IS A TRAMPOLINE. It walks up and down between c0 and c1, and whoever lands
// on its back goes up as far as a tarp would throw him. It never minds.
export const sheep = (x, c0, c1, how) => ({
  kind: 'sheep', x, c0, c1,
  event: {
    type: 'Sheep', x, c0, c1, how, asks: [x], busy: { x: (c0 + c1) / 2, r: (c1 - c0) / 2 + 2 },
    reaches: (cy, c) => c >= c0 - 3 && c <= c1 + 4 && cy >= GROUND && cy <= GROUND + 7,
    check: (r, solidAt, note) => flat(`the sheep at x=${x}`, c0, c1, solidAt, note),
  },
});

// Hens. They run from him, all feathers, and one of them leaves an egg.
// The last word may be another kind: hens(13, 16, 'ducks')
export const hens = (...all) => { const how = typeof all.at(-1) === 'string' ? all.at(-1) : undefined, xs = how ? all.slice(0, -1) : all; return {
  kind: 'hens', xs,
  event: { type: 'Hens', xs, how, asks: [xs[0]], busy: { x: (xs[0] + xs[xs.length - 1]) / 2, r: (xs[xs.length - 1] - xs[0]) / 2 + 2 }, check: (r, solidAt, note) => { for (const x of xs) flat(`the hen at x=${x}`, x, x, solidAt, note); } },
}; };

// THREE LOST PIGLETS. Touch one and it trots after him, wherever he goes; at the sty
// it goes home. All of them home is a party. Nobody has to.
export const piglets = (xs, sty) => ({
  kind: 'piglets', xs, sty,
  event: { type: 'Piglets', xs, sty, asks: [...xs, sty], busy: { x: sty, r: 5 }, check: (r, solidAt, note) => { flat('the sty', sty - 3, sty + 3, solidAt, note); if (xs.some((x) => x > sty)) note('a piglet is lost past its own sty'); } },
});

// TWO GREAT BALES AND A HOLE. One push: the first rolls into the second, the second
// into the hole, the first in after it, and that is the bridge. `c0…c1` is seven wide,
// so nobody jumps it, and the bales are twice his height, so nobody misses them.
export const bales = (x1, x2, c0, c1, how) => ({
  kind: 'bales', c0, c1,
  stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  pit: { c0, c1, backX: c0 - 2 }, blocksMachine: true,
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: null, tree: true },
  event: {
    type: 'Bales', how, x1, x2, c0, c1, asks: [x1 - 2, c0], busy: { x: (x1 + c1) / 2, r: (c1 - x1) / 2 + 3 },
    finished: (g) => { for (let c = c0; c <= c1; c++) g[H - 1 - (GROUND - 1)][c] = 'G'; },
    crosses: (o) => !!o.tree && o.at === c0,
    check: (r, solidAt, note) => {
      flat('the road of the bales', x1 - 2, c0 - 1, solidAt, note); flat('the far side of the bales', c1 + 1, c1 + 3, solidAt, note);
      if (c1 - c0 !== 6) note(`the hole for the bales is ${c1 - c0 + 1} wide, and two of them fill seven`);
      if (x2 - x1 < 4 || c0 - x2 < 3) note(`the bales at x=${x1} and x=${x2} stand too close`);
    },
  },
});

// THE HARVEST. A field of wheat taller than he is, `w0` to `w1`, and past the end of it an
// empty bin, `c0` to `c1`: seven wide, so nobody jumps it. The combine (js/combine.js) eats
// the one and pours it into the other, and then the bin is full and it is the road.
export const harvest = (w0, w1, c0, c1) => ({
  kind: 'harvest', w0, w1, c0, c1,
  stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  pit: { c0, c1, backX: c0 - 2 }, blocksMachine: true,
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: 'reap' },
  event: {
    type: 'Harvest', w0, w1, c0, c1, asks: [c0], busy: { x: (w0 + c1) / 2, r: (c1 - w0) / 2 + 2 },
    finished: (g) => { for (let c = c0; c <= c1; c++) for (let cy = 0; cy < GROUND; cy++) g[H - 1 - cy][c] = 'G'; },
    check: (r, solidAt, note) => {
      flat('the wheat', w0, c0 - 1, solidAt, note); flat('the far side of the bin', c1 + 1, c1 + 3, solidAt, note);
      if (c1 - c0 !== 6) note(`the grain bin is ${c1 - c0 + 1} wide: seven, so that nobody jumps it`);
      if (w1 > c0 - 5) note(`the wheat comes too close to the bin at x=${c0}: the combine has to stand there`);
    },
  },
});

// WHEAT on its own, with nothing to do in it but run through and be hidden.
export const wheat = (w0, w1, how) => ({ kind: 'wheat', w0, w1, event: { type: 'Harvest', w0, w1, how, asks: [], busy: null, check: (r, solidAt, note) => flat('the wheat', w0, w1, solidAt, note) } });
