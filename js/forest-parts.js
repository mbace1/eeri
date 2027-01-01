// EERI: the animals of the forest (World 4 on the map). Data only: node imports this to
// prove the rooms (see js/world2-parts.js for what an `event` may carry). What they look
// like and do is js/forest-events.js. None of them can hurt him.
import { GROUND } from './parts.js?v=141';
import { cart } from './cart-parts.js?v=141';

const flat = (what, a, b, solidAt, note) => { for (let c = Math.floor(a); c <= b; c++) if (!solidAt(c, GROUND - 1)) { note(`${what} has no floor at x=${c}`); return; } };

// THE MOOSE. Walk up to it and he is on its back, and away over the hills; at the
// blueberries it stops, and he does not.
export const moose = (x, end, how) => { const c = cart(x, end); return { ...c, kind: 'moose', event: { ...c.event, type: 'Moose', ...(how && { how }) } }; };

// THE BEAR is asleep, and its tummy throws him as high as a tarp would.
export const bear = (x, how) => ({
  kind: 'bear', x,
  event: { type: 'Bear', x, how, asks: [x], busy: { x, r: 3 }, reaches: (cy, c) => c >= x - 4 && c <= x + 4 && cy >= GROUND && cy <= GROUND + 7, check: (r, solidAt, note) => flat(`the bear at x=${x}`, x - 2, x + 2, solidAt, note) },
});

// THE HARE runs on ahead, and waits for him, all the way to `end`.
export const hare = (x, end) => ({
  kind: 'hare', x, end,
  event: { type: 'Hare', x, end, asks: [], busy: { x: end, r: 1.5 }, check: (r, solidAt, note) => { flat(`the hare at x=${x}`, x - 1, end + 1, solidAt, note); if (end - x < 14) note(`the hare at x=${x} has nowhere to run`); } },
});

// THE FOX hides behind one bush after another, and its tail sticks out.
export const fox = (...xs) => ({
  kind: 'fox', xs,
  event: { type: 'Fox', xs, asks: [], busy: null, check: (r, solidAt, note) => { flat('the fox', xs[0] - 1, xs[xs.length - 1] + 1, solidAt, note); if (xs.length < 2) note('the fox has only one place to hide'); } },
});

// THE SQUIRREL has more cones than it can hold. It sits at `x`, on whatever is `y` high, and
// goes to `to` when he has had them all over him.
export const squirrel = (x, to, y) => ({ kind: 'squirrel', x, event: { type: 'Squirrel', x, to, y, asks: [], busy: null, check: (r, solidAt, note) => { for (const c of [x, to]) if (!solidAt(Math.floor(c), y - 1)) note(`the squirrel at x=${c} sits on nothing`); } } });

// THE BADGER is digging, and it never looks where the earth goes.
export const badger = (x, how) => ({ kind: 'badger', x, event: { type: 'Badger', x, how, asks: [], busy: { x, r: 1.6 }, check: (r, solidAt, note) => flat(`the badger at x=${x}`, x - 2, x + 2, solidAt, note) } });
