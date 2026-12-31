// EERI: bath time in the Pipes. A puddle of mud, a car wash for children, soap bubbles that carry
// you, a sprinkler and a waterwheel. Data only: node imports this to prove the rooms (see
// js/world2-parts.js for what an `event` may carry). What stands in the set is js/bath-events.js.
// None of it can hurt him.
import { GROUND, H } from './parts.js?v=134';

const flat = (what, a, b, solidAt, note) => { for (let c = Math.floor(a); c <= b; c++) if (!solidAt(c, GROUND - 1)) { note(`${what} has no floor at x=${c}`); return false; } return true; };

// MUD. It only makes him muddy: legs first, all of him if he jumps in it. It dries off by itself in the end.
export const mud = (c0, c1, how) => ({
  kind: 'mud', c0, c1,
  event: { type: 'Mud', c0, c1, how, asks: [(c0 + c1) / 2], busy: { x: (c0 + c1 + 1) / 2, r: (c1 - c0) / 2 + 1, clear: true }, check: (r, solidAt, note) => { flat(`the mud at x=${c0}`, c0 - 1, c1 + 1, solidAt, note); if (c1 - c0 < 2) note(`the mud at x=${c0} is a spot, not a puddle`); } },
});

// THE CAR WASH. In at one side, out at the other, clean, with a hat of foam.
export const WASH = { half: 3.3 };
export const carwash = (x) => ({
  kind: 'carwash', x,
  event: { type: 'CarWash', x, asks: [x], busy: { x, r: WASH.half + 1.4, clear: true },
    check: (r, solidAt, note) => { if (flat(`the car wash at x=${x}`, x - WASH.half - 1, x + WASH.half + 1, solidAt, note)) for (let c = Math.floor(x - WASH.half); c <= x + WASH.half; c++) for (let cy = GROUND; cy < GROUND + 5; cy++) if (solidAt(c, cy)) return note(`the car wash at x=${x} has something in it at (${c}, ${cy})`); } },
});

// A SOAP BUBBLE, on a bucket of suds. He steps into it and it goes up with him; left and right
// steer it, `r` either way; a jump pops it, and at `top` it pops by itself. `cy` is what the bucket stands on.
export const BUBBLE = { up: 2.7, side: 3.6, size: 1.5, hop: 13, pop: 9 };
export const bubble = (x, top, r = 2, cy = GROUND, how) => ({
  kind: 'bubble', x, top, r, cy,
  event: {
    type: 'Bubble', x, top, r, cy, how, asks: [x], busy: { x, r: 2 },
    reaches: (y, c) => Math.abs(c + 0.5 - x) <= r + 4 && y >= cy && y <= top + 3,
    check: (q, solidAt, note) => {
      for (const c of [Math.floor(x - 0.6), Math.floor(x + 0.6)]) if (!solidAt(c, cy - 1)) note(`the bubble at x=${x} has no floor at x=${c}`); if (top + 4 > H - 1) note(`the bubble at x=${x} goes out of the picture`); if (top < cy + 4) note(`the bubble at x=${x} is popped before it is up`);
      for (let c = Math.floor(x - r - 0.9); c <= x + r + 0.9; c++) for (let y = cy; y <= top + 2; y++) if (solidAt(c, y)) return note(`the bubble at x=${x} would pop on something at (${c}, ${y})`);
    },
  },
});

// THE LITTLE YELLOW ONE, who waters whatever is near, and THE WHEEL behind the path
const by = (type, half) => (x, how) => ({ kind: type.toLowerCase(), x, event: { type, x, how, asks: [], busy: { x, r: half, clear: true }, check: (r, solidAt, note) => flat(`the ${type.toLowerCase()} at x=${x}`, x - half + 0.5, x + half - 0.5, solidAt, note) } });
export const sprinkler = by('Sprinkler', 1.6), millwheel = by('Millwheel', 3);
