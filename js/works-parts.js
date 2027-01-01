// EERI: what there is to play with on the farm, and what works at the sawmill. Data only: node imports this to prove the
// rooms (see js/world2-parts.js for what an `event` may carry). What stands in the set is
// js/works-events.js. None of it can hurt him.
import { GROUND, H } from './parts.js?v=142';

const flat = (what, a, b, y, solidAt, note) => { for (let c = Math.floor(a); c <= b; c++) if (!solidAt(c, y - 1)) { note(`${what} has no floor at x=${c}`); return; } };
const dig = (g, cy0, cy1, c0, c1, ch = ' ') => { for (let cy = cy0; cy <= cy1; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ch; };

// HAY WITH A TABLECLOTH ON IT. It throws him, and three times running it throws him higher
// each time: 4 tiles, then 6, then 8. Off it, and it starts again. `cy` is its floor. One that
// `springs` throws whoever walks into it too: it is the way out of a hole.
export const HAY = { top: 1.2, up: [14.5, 17.5, 20.5], hw: 1.4 };
export const hay = (x, cy = GROUND, springs = false, how) => ({
  kind: 'hay', x, cy,
  event: {
    type: 'Hay', x, cy, springs, how, asks: [x], busy: { x, r: 2.6 },
    reaches: (y, c) => Math.abs(c + 0.5 - x) <= 4 && y >= cy && y <= cy + 9,
    check: (r, solidAt, note) => {
      flat(`the hay at x=${x}`, x - 1, x + 1, cy, solidAt, note);
      for (let y = cy; y < Math.min(H, cy + 8); y++) if (solidAt(Math.floor(x), y)) return note(`the hay at x=${x} throws him into something at cy=${y}`);
    },
  },
});

// A TRACTOR TYRE ON TWO ROPES, over a hole nobody can jump. It waits at each side for a
// moment, low enough to hop into, and it keeps him till he hops out. Missing it costs nothing:
// he is put back on the lip.
export const SWING = { r: 4.3, turn: 4.6, low: 0.1 };
export const swing = (c0, wide = 6, how) => {
  const c1 = c0 + wide - 1, x = c0 + wide / 2, a = Math.asin((wide / 2 + 0.08) / SWING.r);      // it hangs over either lip
  return {
    kind: 'swing', c0, c1,
    stamp: (g) => dig(g, 0, GROUND - 1, c0, c1),
    pit: { c0, c1, backX: c0 - 2 },
    obstacle: { at: c0, kind: 'gap', size: wide, clears: null },
    blocksMachine: true,
    event: {
      type: 'Swing', how, c0, c1, x, a, asks: [x], busy: { x, r: wide / 2 + 3 },
      finished: (g) => dig(g, GROUND - 1, GROUND - 1, c0, c1, 'G'),
      crosses: (o) => o.at === c0,
      reaches: (y, c) => c >= c0 - 1 && c <= c1 + 1 && y >= GROUND && y <= GROUND + 4,
      check: (r, solidAt, note) => {
        for (const c of [c0 - 2, c0 - 1, c1 + 1, c1 + 2]) if (!solidAt(c, GROUND - 1)) return note(`the tyre at x=${x} needs a lip at x=${c}`);
        for (let y = GROUND; y < GROUND + 9; y++) for (let c = c0 - 1; c <= c1 + 1; c++) if (solidAt(c, y)) return note(`the tyre at x=${x} would swing into something at (${c}, ${y})`);
      },
    },
  };
};

// THE WELL. Stand still in the bucket and it winds him down into the cellar, where somebody
// keeps the good things; hay at the far end throws him out again. Run over it and it is a floor.
export const WELL = { deep: 3, wide: 2 };
export const well = (c0, c1, how) => ({
  kind: 'well', c0, c1,
  stamp: (g) => { dig(g, 1, 2, c0, c1); dig(g, 3, 3, c0, c0 + WELL.wide - 1); dig(g, 3, 3, c1 - 2, c1); },
  tunnel: { c0, c1, h: 2 },
  blocksMachine: true,
  event: {
    type: 'Well', how, c0, c1, x: c0 + WELL.wide / 2, asks: [c0 + 1], busy: { x: (c0 + c1 + 1) / 2, r: (c1 - c0) / 2 + 2 },
    finished: (g) => dig(g, 3, 3, c0, c0 + WELL.wide - 1, 'L'),
    reaches: (y, c) => c >= c0 && c <= c1 && y >= 1 && y <= GROUND + 2,
    check: (r, solidAt, note) => {
      for (let c = c0; c <= c1; c++) if (!solidAt(c, 0)) return note(`the cellar at x=${c0} has no floor at x=${c}`);
      if (c1 - c0 < 5) note(`the cellar at x=${c0} is too short to be a cellar`);
      if (!solidAt(c0 - 1, GROUND - 1) || !solidAt(c1 + 1, GROUND - 1)) note(`the well at x=${c0} needs ground on both sides`);
    },
  },
});

// THE SAWMILL AT WORK. Behind the path, all three, and running for as long as somebody is
// there to see it: a bench that makes two halves of every log, a band saw in its own shed,
// and the shredder, whose chips come down at `chuteAt(x)`. Nobody can get at the blades.
const works = (what, half) => (x) => ({
  kind: what, x,
  event: { type: 'Works', what, x, asks: [], busy: { x, r: half, clear: true }, check: (r, solidAt, note) => flat(`the ${what} at x=${x}`, x - half + 0.5, x + half - 0.5, GROUND, solidAt, note) },
});
export const sawbench = works('sawbench', 4.6), bandsaw = works('bandsaw', 3.4), shredder = works('shredder', 3.2);
export const chuteAt = (x) => x + 5;

// A board on a stick, or a crate: `name` is its picture on the works sheet, `tall` how tall. It rocks when he runs by.
export const prop = (x, name, tall = 1.5) => ({ kind: 'prop', x, event: { type: 'Prop', x, name, tall, asks: [], busy: null, check: (r, solidAt, note) => flat(`the ${name} at x=${x}`, x, x, GROUND, solidAt, note) } });
