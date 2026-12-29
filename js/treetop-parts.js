// EERI: a village up in the trees, in the forest. Data only: node imports this to prove the rooms
// (see js/world2-parts.js for what an `event` may carry). What stands in the set is js/treetop-events.js.
// None of it can hurt him. There is a floor under all of it, and every bit of it has a way round below.
import { GROUND, H, ladder } from './parts.js?v=121';

const row = (g, cy, c0, c1) => { for (let c = Math.floor(c0); c <= c1; c++) if (g[H - 1 - cy]?.[c] === ' ') g[H - 1 - cy][c] = 'L'; };
const air = (what, c0, c1, cy0, cy1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) for (let cy = Math.floor(cy0); cy <= cy1; cy++) if (solidAt(c, cy)) return note(`${what} runs into something at (${c}, ${cy})`); };
const flat = (what, c0, c1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`${what} needs flat ground, and x=${c} is not`); };

// A MUSHROOM TREE. Orange shelves grow out of the trunk, left and right by turns, and each one throws him
// up to the next. What is at the top is his own business: nobody has to go up there.
export const SHROOM = { up: 14.2, hw: 1.12, side: 1.72, first: 2, step: 2.4 };
export const shrooms = (x, n) => Array.from({ length: n }, (_, k) => [x + (k % 2 ? 1 : -1) * SHROOM.side, GROUND + SHROOM.first + k * SHROOM.step]);
export const mushrooms = (x, n = 3) => ({
  kind: 'mushrooms', x,
  event: {
    type: 'Mushrooms', x, n, sky: [x - 2, x + 2], asks: [x], busy: { x, r: 3.4, clear: true },
    reaches: (cy, c) => Math.abs(c + 0.5 - x) < 3.6 && cy >= GROUND && cy <= GROUND + SHROOM.first + (n - 1) * SHROOM.step + 4,
    finished: (g) => { for (const [cx, y] of shrooms(x, n)) row(g, Math.floor(y) - 1, cx - 0.6, cx + 0.6); },
    check: (r, solidAt, note) => { flat(`the mushroom tree at x=${x}`, x - 1, x + 1, solidAt, note); air(`the mushroom tree at x=${x}`, x - 3, x + 3, GROUND, GROUND + SHROOM.first + (n - 1) * SHROOM.step + 2, solidAt, note); },
  },
});

// A BUCKET ON A ROPE. He steps in and it goes up, creaking. Every pull on the rope (a jump) takes it up
// faster. At the top it tips him out to the right, on to whatever is `top` high there.
export const PAIL = { slow: 1.5, pull: 5.4, floor: 0.55, hw: 0.95 };
export const pail = (x, top) => ({
  kind: 'pail', x,
  event: {
    type: 'Pail', x, top, sky: [x - 1, x + 1], asks: [x], busy: { x, r: 2.6, clear: true },
    reaches: (cy, c) => Math.abs(c + 0.5 - x) < 1.6 && cy >= GROUND && cy <= top + 2,
    check: (r, solidAt, note) => {
      flat(`the bucket at x=${x}`, x - 1.2, x + 1.2, solidAt, note); air(`the bucket at x=${x}`, x - 1, x + 1, GROUND, top + 2, solidAt, note);
    },
  },
});

/** a ladder that is in the picture already: js/level.js builds none there, js/treetop-events.js paints over the one there is */
const own = (c, cy0, cy1) => { const l = ladder(c, cy0, cy1); return { ...l, ladder: { ...l.ladder, own: true } }; };

// THE TREEHOUSE, `x` is its left edge. A deck to stand on, six up, and a rope ladder at its right end.
export const HOUSE = { h: 12.45, w: 9.1, deck: 6, d0: 1.35, d1: 7.4, rungs: 5.84 };
export const houseDeck = (x) => [x + HOUSE.d0, x + HOUSE.d1, GROUND + HOUSE.deck];
export const treehouse = (x) => [own(Math.round(x + HOUSE.rungs), GROUND, GROUND + HOUSE.deck - 1), {
  kind: 'treehouse', x,
  event: {
    type: 'Treehouse', x, sky: [x, x + HOUSE.w], asks: [x + 4.4], busy: { x: x + HOUSE.w / 2, r: HOUSE.w / 2 + 0.4, clear: true },
    finished: (g) => { const [a, b, y] = houseDeck(x); row(g, y - 1, a + 0.2, b - 0.2); },
    check: (r, solidAt, note) => { flat(`the treehouse at x=${x}`, x + 1, x + HOUSE.w - 1, solidAt, note); air(`the treehouse at x=${x}`, x + 1, x + HOUSE.w - 1, GROUND + HOUSE.deck, GROUND + HOUSE.deck + 3, solidAt, note); },
  },
}];

// THE LOOKOUT, `x` is its left edge: seven up, a ladder in the middle, and birds on the roof.
export const TOWER = { h: 11.6, w: 7.1, deck: 7, d0: 1.42, d1: 6.03, rungs: 3.22 };
export const towerDeck = (x) => [x + TOWER.d0, x + TOWER.d1, GROUND + TOWER.deck];
export const lookout = (x) => [own(Math.round(x + TOWER.rungs), GROUND, GROUND + TOWER.deck - 1), {
  kind: 'lookout', x,
  event: {
    type: 'Lookout', x, sky: [x, x + TOWER.w], asks: [x + TOWER.w / 2], busy: { x: x + TOWER.w / 2, r: TOWER.w / 2 + 0.4, clear: true },
    finished: (g) => { const [a, b, y] = towerDeck(x); row(g, y - 1, a + 0.2, b - 0.2); },
    check: (r, solidAt, note) => { flat(`the lookout at x=${x}`, x + 1, x + TOWER.w - 1, solidAt, note); air(`the lookout at x=${x}`, x + 1, x + TOWER.w - 1, GROUND + TOWER.deck, GROUND + TOWER.deck + 3, solidAt, note); },
  },
}];

// A ROPE BRIDGE from one deck to the next: it hangs, and it gives where somebody walks.
export const sag = (d, x) => { const u = Math.max(0, Math.min(1, (x - d.x0) / (d.x1 - d.x0))); return d.y0 + (d.y1 - d.y0) * u - Math.sin(u * Math.PI) * d.slack; };
export const bridge = (x0, y0, x1, y1) => {
  const d = { x0, y0, x1, y1, slack: (x1 - x0) * 0.09 };
  return {
    kind: 'bridge', x0, x1,
    event: {
      type: 'RopeBridge', ...d, sky: [x0, x1], asks: [(x0 + x1) / 2], busy: null,
      reaches: (cy, c) => c + 0.5 >= x0 && c + 0.5 <= x1 && cy >= sag(d, c + 0.5) - 1 && cy <= sag(d, c + 0.5) + 3,
      check: (r, solidAt, note) => { for (let c = Math.ceil(x0); c < x1; c++) if (solidAt(c, Math.floor(sag(d, c + 0.5) - 0.6))) return note(`the bridge at x=${x0} lies on something at x=${c}`); if (Math.abs(y1 - y0) > (x1 - x0) * 0.3) note(`the bridge at x=${x0} is too steep`); },
    },
  };
};

// A MAPLE SEED, as big as an umbrella. He takes hold of it and it carries him down, spinning, as far as
// x1 at most. The leaves he touches on the way come along behind, and where he lands a little tree grows.
export const SEED = { fall: 1.25, speed: 2.8, puff: 3.6, hang: 1.98, leaves: 9, high: 3 };
export const seedPath = (d, x) => Math.max(GROUND, d.y - (x - d.x) * SEED.fall / SEED.speed);
// nine he meets whatever he does, and three up high, which are what the flutter is for
export const seedLeaves = (d) => Array.from({ length: SEED.leaves + SEED.high }, (_, k) => { const up = k - SEED.leaves, x = d.x + (up < 0 ? 2 + k * 1.35 : 4.2 + up * 4); return [x, seedPath(d, x) + (up < 0 ? 1.6 + [0.2, 1.2, 0.4][k % 3] : 6)]; });
export const seed = (x, y, x1) => ({
  kind: 'seed', x, x1,
  event: {
    type: 'Seed', x, y, x1, sky: [x, x1], asks: [x, x + 6, x1 - 4], busy: { x, r: 1.6 },
    reaches: (cy, c) => c >= x && c <= x1 && cy >= GROUND && cy <= seedPath({ x, y }, c) + 2.4,
    check: (r, solidAt, note) => {
      if (x1 - x < 10) note(`the maple seed at x=${x} has nowhere to go`);
      flat(`the maple seed at x=${x}`, x + 1, x1 + 1, solidAt, note); air(`the maple seed at x=${x}`, x, x1, GROUND, y + 3, solidAt, note);
    },
  },
});

// THE HUT with flowers on its roof, where somebody is at home. A calm bit: a lamp, and whoever looks out
// over the roof when he hops.
export const hut = (x) => ({ kind: 'hut', x, event: { type: 'Hut', x, asks: [], busy: { x, r: 3.2, clear: true }, check: (r, solidAt, note) => flat(`the hut at x=${x}`, x - 2.4, x + 2.4, solidAt, note) } });
