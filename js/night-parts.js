// EERI: a night out, in the night shift. Data only: node imports this to prove the rooms (see
// js/world2-parts.js for what an `event` may carry). What stands in the set is js/night-events.js.
// None of it can hurt him, and there is ground under all of it.
import { GROUND, H } from './parts.js?v=142';

const row = (g, cy, c0, c1) => { for (let c = c0; c <= c1; c++) if (g[H - 1 - cy]?.[c] === ' ') g[H - 1 - cy][c] = 'L'; };
const air = (what, c0, c1, cy0, cy1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) for (let cy = cy0; cy <= cy1; cy++) if (solidAt(c, cy)) return note(`${what} runs into something at (${c}, ${cy})`); };
const flat = (what, c0, c1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`${what} needs flat ground, and x=${c} is not`); };

// PAPER LANTERNS ON STRINGS, [x, how high its lid is] each. Each one he lands on lights up and sings
// the next note of the oldest tune about a star there is, from note `from` on.
export const LANTERN = { hw: 0.82, tall: 1.5 };
export const lanterns = (list, from = 0, how) => ({
  kind: 'lanterns', list,
  event: {
    type: 'Lanterns', list, from, how, sky: [list[0][0], list.at(-1)[0]], asks: list.filter((q, k) => k % 3 === 0).map(([x]) => x), busy: { x: (list[0][0] + list.at(-1)[0]) / 2, r: (list.at(-1)[0] - list[0][0]) / 2 + 1 },
    finished: (g) => { for (const [x, cy] of list) row(g, Math.floor(cy) - 1, Math.floor(x - 0.45), Math.floor(x + 0.45)); },
    check: (r, solidAt, note) => { for (const [x, cy] of list) air(`the lantern at x=${x}`, x - LANTERN.hw, x + LANTERN.hw, Math.floor(cy) - 2, Math.ceil(cy) + 1, solidAt, note); },
  },
});

// A CLOCK TOWER. It has three hands, and each of them carries a little balcony. Once a tick they all
// go one hour on: he gets on at the bottom, and at the top hangs the bell.
export const CLOCK = { r: 2.55, at: 8.65, hw: 0.88, rest: 0.8, step: 0.35 };
export const clock = (x, how) => ({
  kind: 'clock', x,
  event: {
    type: 'Clock', x, how, sky: [x - 4, x + 4], asks: [x - 2.5, x], busy: { x, r: 4, clear: true },
    finished: (g) => { row(g, 5, Math.floor(x) - 1, Math.floor(x)); row(g, 7, Math.floor(x) - 3, Math.floor(x) - 2); row(g, 10, Math.floor(x) - 1, Math.floor(x)); row(g, 8, Math.floor(x) + 1, Math.floor(x) + 2); },
    check: (r, solidAt, note) => { flat(`the clock at x=${x}`, x - 3.5, x + 3.5, solidAt, note); air(`the clock at x=${x}`, x - 3.5, x + 3.5, GROUND + 1, 13, solidAt, note); },
  },
});

// THE PAPER MOON, asleep on its string. He climbs into it and it takes him over the roofs, slowly,
// from x0 to x1. A jump is a hop in the air, moon and all, and there are stars to touch up there.
export const MOON = { speed: 3.5, high: 4.6, seat: 0.95, hop: 8.6, fall: 21 };
export const MANY = 14;
/** how high the seat is over the ground at x, if nobody hops */
export const moonPath = (x0, x1, x) => {
  const up = Math.max(0, Math.min(1, (x - x0) / 6)), down = Math.max(0, Math.min(1, (x1 - x) / 6)), e = (u) => u * u * (3 - 2 * u), k = Math.min(e(up), e(down));
  return MOON.seat + (MOON.high + Math.sin((x - x0) / 15 * Math.PI * 2) * 0.9) * k;
};
export const moonStars = (x0, x1) => Array.from({ length: MANY }, (_, k) => { const x = x0 + 5 + k * (x1 - x0 - 10) / (MANY - 1); return [x, GROUND + moonPath(x0, x1, x) + (k % 3 === 2 ? 3 : 1.5)]; });
export const moon = (x0, x1, how) => ({
  kind: 'moon', x0, x1,
  event: {
    type: 'Moon', x0, x1, how, sky: [x0, x1], asks: [x0, x0 + 9, x1 - 9], busy: { x: x0, r: 2.6 },
    reaches: (cy, c) => c >= x0 + 3 && c <= x1 - 4 && cy >= GROUND && cy <= GROUND + 9,
    check: (r, solidAt, note) => {
      if (x1 - x0 < 26) note(`the moon at x=${x0} is down again before it is up`);
      for (const x of [x0, x1]) flat(`the moon at x=${x}`, x - 1.5, x + 1.5, solidAt, note);
      air(`the moon at x=${x0}`, x0 - 1, x1 + 1, GROUND, GROUND + 9, solidAt, note);
    },
  },
});

// THE KIOSK that is open at night: buns, for whoever comes by. One each time he hops.
export const kiosk = (x, how) => ({ kind: 'kiosk', x, event: { type: 'Kiosk', x, how, asks: [x], busy: { x, r: 3, clear: true }, check: (r, solidAt, note) => flat(`the kiosk at x=${x}`, x - 2, x + 2, solidAt, note) } });
