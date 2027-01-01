// EERI: the farm's third level, its own parts. Data only: node imports this to prove the
// room. What stands in the set is js/yard-events.js, and the machine is js/baler.js.
import { GROUND, H } from './parts.js?v=138';
import { cart } from './cart-parts.js?v=138';

const flat = (what, a, b, solidAt, note) => { for (let c = Math.floor(a); c <= b; c++) if (!solidAt(c, GROUND - 1)) { note(`${what} has no floor at x=${c}`); return; } };

// THE HORSE carries him, as the moose does in the wood, and it jumps the fences by itself.
export const horse = (x, end, ...at) => { const fences = at.filter((f) => typeof f === 'number'), how = at.find((f) => typeof f === 'string'), c = cart(x, end); return { ...c, kind: 'horse', fences, event: { ...c.event, type: 'Horse', fences, ...(how && { how }) } }; };

// THE DOG goes where he goes, and it fetches the ball.
export const dog = (x, how, home) => ({ kind: 'dog', x, event: { type: 'Dog', x, how, home, asks: [x], busy: { x, r: 2 }, check: (r, solidAt, note) => flat(`the dog at x=${x}`, x - 1, x + 1, solidAt, note) } });

// …AND WHERE IT LIVES, further along (js/homes.js): `dog(x, how, home)` and `kennel(home)`, the same number. The dog builds it; this keeps the place free.
export const kennel = (x, how) => ({ kind: 'kennel', x, event: { type: 'Kennel', x, how, asks: [x], busy: { x, r: 3.4, clear: true }, check: (r, solidAt, note) => flat(`the kennel at x=${x}`, x - 2, x + 2, solidAt, note) } });

// THE ROOSTER stands on something high, `y`, and everybody hears of it.
export const rooster = (x, y = GROUND) => ({ kind: 'rooster', x, event: { type: 'Rooster', x, y, asks: [], busy: { x, r: 1.4 }, check: () => {} } });

// THE HERD. As the piglets: say hello and it comes along, and at the new barn it is home.
export const herd = (who, barn) => ({
  kind: 'herd', xs: who.map((q) => q[1]), sty: barn,
  event: { type: 'Herd', who, xs: who.map((q) => q[1]), sty: barn, asks: [...who.map((q) => q[1]), barn], busy: { x: barn, r: 6.5 }, check: (r, solidAt, note) => { flat('the new barn', barn - 5, barn + 5, solidAt, note); if (who.some((q) => q[1] > barn)) note('somebody waits past their own barn'); } },
});

// THREE BALES AND A WALL. The wall is `H6` high, far too high to climb. The loader picks up
// the bales lying at `xs` and stacks them against it: one, and two on top of each other, and
// that is a staircase. `c0` is where the first step goes; the wall starts four further on.
export const STACK = { high: 6, wide: 4 };
export const stack = (xs, c0) => {
  const w0 = c0 + STACK.wide, w1 = w0 + 4;
  return {
    kind: 'stack', c0, c1: w1,
    stamp: (g) => { for (let cy = GROUND; cy < GROUND + STACK.high; cy++) for (let c = w0; c <= w1; c++) g[H - 1 - cy][c] = '#'; },
    obstacle: { at: w0, kind: 'step', size: STACK.high, clears: 'stack' },
    event: {
      type: 'Stack', xs, c0, asks: [xs[0], xs[1], xs[2], c0], busy: { x: (xs[0] + w1) / 2, r: (w1 - xs[0]) / 2 + 3 },
      finished: (g) => { for (let cy = GROUND; cy < GROUND + 4; cy++) for (let c = c0; c < w0; c++) if (cy < GROUND + 2 || c >= c0 + 2) g[H - 1 - cy][c] = 'G'; },
      check: (r, solidAt, note) => {
        flat('the yard of the bales', xs[0] - 6, w0, solidAt, note);
        if (xs.length !== 3) note('it takes three bales to get up a wall');
        if (xs.some((x) => x > c0 - 3)) note(`a bale lies too close to the wall at x=${w0}`);
      },
    },
  };
};

// THE WINDMILL. Its sails turn about (x, y), and a basket hangs on the end of each.
export const MILL = { r: 3, turn: 15 };
export const mill = (x, y) => ({
  kind: 'mill', x,
  event: {
    type: 'Mill', x, y, asks: [x], busy: { x, r: MILL.r + 1 },
    reaches: (cy, col) => Math.abs(col - x) <= MILL.r + 1 && cy >= GROUND && cy <= y + MILL.r + 0.5,
    check: (r, solidAt, note) => { if (y + MILL.r > H - 0.5) note(`the windmill at x=${x} sticks out of the top of the level`); },
  },
});
