// EERI: THE CRAFT BOX GANG, as data. Node imports this to prove the rooms (see js/world2-parts.js for what an
// `event` may carry). What they are made of is js/foe-cast.js, what they do is js/foe-events.js.
//
// Four new things to read, and not one of them comes after him (owner: "Robots should not follow"):
//   pile     HOW MANY: land on it and the top one hops off. Three landings, or three throws
//   snapper  WHEN: it opens and it shuts. Shut, its lid is a floor, and a good way up
//   puffer   LEAN: a cloud that blows him back. It cannot hurt him, and its top is a bouncy bed
//   thrower  WHERE: somebody pops up behind and throws, and a paper ring shows where it will land
import { GROUND, H, TELL } from './parts.js?v=120';

const flat = (what, c0, c1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`${what} needs flat ground, and x=${c} is not`); };
const air = (what, c0, c1, cy0, cy1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) for (let cy = Math.floor(cy0); cy <= cy1; cy++) if (solidAt(c, cy)) return note(`${what} runs into something at (${c}, ${cy})`); };
const hills = (what, r, c0, c1, note) => { for (const e of r.events) if (e.type === 'Hill' && e.x0 < c1 && e.x1 > c0) note(`${what} is inside the hill at x=${e.x0}`); };

// where he stands to climb into a machine nobody bothers him
const cab = (what, r, x0, x1, note) => { for (const m of r.machines || []) if (x1 > m.x - 3.4 && x0 < m.x + 3.4) note(`${what} is where he climbs into the ${m.type} at x=${m.x}`); };

/** `r`: how near is touching, `hw`: how wide the top is to land on */
export const PILE = { n: 3, hw: 0.56, r: 0.42, walk: 0.75, back: 15 };
/** A pile of three with faces, shuffling between c0 and c1. */
export const pile = (c0, c1, n = PILE.n) => ({
  kind: 'pile', c0, c1,
  event: {
    type: 'Pile', x: (c0 + c1 + 1) / 2, c0, c1, n, asks: [(c0 + c1) / 2], busy: { x: (c0 + c1 + 1) / 2, r: (c1 - c0) / 2 + 1.2 },
    check: (r, solidAt, note) => { flat(`the pile at x=${c0}`, c0, c1, solidAt, note); air(`the pile at x=${c0}`, c0, c1, GROUND, GROUND + 3, solidAt, note); hills(`the pile at x=${c0}`, r, c0, c1 + 1, note); cab(`the pile at x=${c0}`, r, c0, c1 + 1, note); if (c1 - c0 < 1) note(`the pile at x=${c0} has nowhere to shuffle to`); },
  },
});

/** `tell`: it rattles this long before it opens. `up`: how hard the lid throws him */
export const SNAP = { near: 4.4, tell: TELL + 0.05, open: 0.95, shut: 1.7, hw: 0.86, high: 0.95, up: 15.2, wait: 0.42 };
/** A box that snaps, its middle at x. Shut, he can stand on it, and up he goes: `high` is a row of bolts worth it. */
export const snapper = (x) => ({
  kind: 'snapper', x,
  event: {
    type: 'Snapper', x, asks: [x], busy: { x, r: 1.8 },
    reaches: (cy, c) => Math.abs(c + 0.5 - x) < 3.2 && cy >= GROUND && cy <= GROUND + SNAP.high + SNAP.up * SNAP.up / 52 + 1.4,
    check: (r, solidAt, note) => { flat(`the snapper at x=${x}`, x - 1, x + 1, solidAt, note); air(`the snapper at x=${x}`, x - 1, x + 1, GROUND, GROUND + 5, solidAt, note); hills(`the snapper at x=${x}`, r, x - 1, x + 1, note); cab(`the snapper at x=${x}`, r, x - 1.3, x + 0.7, note); if (SNAP.tell < TELL) note('a snapper gives too little warning'); },
  },
});

/** one breath: it looks about, breathes in (that is the warning), blows, and gets its breath back */
export const PUFF = { look: 1.1, tell: TELL + 0.1, blow: 1.5, pant: 0.8, len: 6.4, push: 4.1, at: 1.8, hw: 1.0, top: 0.68, up: 13.4 };
/** A cloud on a string at x, blowing to the left over six tiles. */
export const puffer = (x, up = PUFF.at) => ({
  kind: 'puffer', x,
  event: {
    type: 'Puffer', x, up, asks: [x - 2], busy: { x: x - 2, r: 4 },
    reaches: (cy, c) => Math.abs(c + 0.5 - x) < 3 && cy >= GROUND && cy <= GROUND + up + PUFF.top + PUFF.up * PUFF.up / 52 + 1.2,
    // nobody is blown into a hole
    check: (r, solidAt, note) => { flat(`the cloud at x=${x}`, x - PUFF.len - 1.5, x + 1, solidAt, note); air(`the cloud at x=${x}`, x - 1.4, x + 1.4, GROUND, GROUND + up + 1.5, solidAt, note); if (PUFF.tell < TELL) note('a cloud gives too little warning'); },
  },
});

/** `ring`: the paper ring is down this long before what he threw is */
export const THROW = { hide: 1.5, peek: 0.55, wind: 0.5, fly: 1.0, r: 0.8, z: -1.95, hits: 2, far: 10 };
/** Somebody behind the lane at x, throwing at what is between c0 and c1. */
export const thrower = (x, c0 = x - 5, c1 = x + 4) => ({
  kind: 'thrower', x,
  event: {
    type: 'Thrower', x, c0, c1, asks: [x], busy: { x, r: 2.2, clear: true },
    check: (r, solidAt, note) => { flat(`what is thrown at x=${x}`, c0, c1, solidAt, note); cab(`what is thrown at x=${x}`, r, c0 - 0.4, c1 + 1.4, note); if (THROW.wind + THROW.fly < TELL) note('a thrower gives too little warning'); },
  },
});
