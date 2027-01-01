// EERI: THE LOG RIDE. Data only: node imports this to prove the rooms (see js/world2-parts.js for what an
// `event` may carry). What stands in the set is js/flume-events.js, and it drives as the car does.
import { GROUND, H } from './parts.js?v=142';

// A HOLLOW LOG IN A WOODEN CHANNEL FULL OF WATER. He walks into it at `x`: up the chain, `high` above the
// ground, along the top with a dip in it, and down, and the splash is at the bottom. He gets out at `end`.
const { min, max, sin, PI } = Math, ease = (u) => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); };
export const FLUME = { up: 1.5, down: 1.15, pool: 6.5, low: 0.16 };
export const flumeAt = (d, x) => {
  const a = d.x + 1.6, b = a + d.high * FLUME.up, e = d.end - FLUME.pool, c = e - d.high * FLUME.down;
  const up = ease((x - a) / (b - a)), down = ease((x - c) / (e - c)), u = (x - b) / (c - b), dip = u > 0 && u < 1 ? sin(u * PI * 2 - PI / 2) * 0.5 + 0.5 : 0;
  return GROUND + FLUME.low + d.high * (up - down) - dip * min(2.2, d.high * 0.3);
};
export const flume = (x, end, high = 7, how) => ({
  kind: 'flume', x, end,
  event: {
    type: 'Flume', how, x, end, high, sky: [x - 1, end], busy: { x: (x + end) / 2, r: (end - x) / 2 + 2, clear: true },
    asks: Array.from({ length: Math.ceil((end - x) / 9) }, (_, k) => x + k * 9),
    reaches: (cy, c) => c >= x && c <= end && Math.abs(cy + 0.5 - flumeAt({ x, end, high }, c + 0.5) - 1.2) < 2.2,
    check: (r, solidAt, note) => {
      if (end - x < high * (FLUME.up + FLUME.down) + FLUME.pool + 6) note(`the log ride at x=${x} has no room to go up ${high} and come down again`);
      if (GROUND + high + 3 > H) note(`the log ride at x=${x} goes up into the lights`);
      for (let c = Math.floor(x) - 2; c <= end + 3; c++) {
        if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`the log ride at x=${x} needs flat ground, and x=${c} is not`);
        for (let cy = GROUND; cy < GROUND + high + 3; cy++) if (solidAt(c, cy)) return note(`the log ride at x=${x} runs into something at (${c}, ${cy})`);
      }
      for (const q of r.robots) if (q.c0 < end && q.c1 > x) note(`a robot patrols ${q.c0}…${q.c1}, under the log ride at x=${x}`);
    },
  },
});

/** Bolts over the water, where his hands are. */
export const boltFlume = (x, end, high, c0, c1, step = 1) => {
  const list = []; for (let c = c0; c <= c1; c += step) list.push([H - 1 - Math.floor(flumeAt({ x, end, high }, c + 0.5) + 1.3), c]);
  return { kind: 'bolts', list, bolts: list };
};
