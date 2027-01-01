// EERI: FIREWORKS, in the night shift. Data only: node imports this to prove the rooms (see
// js/world2-parts.js for what an `event` may carry). What stands in the set is js/firework-events.js.
import { GROUND, H } from './parts.js?v=141';

// A ROW OF BIG CARDBOARD TUBES from `x` on, `n` of them, `gap` apart. He lands on one and it goes off: up he
// goes, a paper flower opens in the sky, and the next tube is where he comes down. All of them: all at once.
// He can walk past in front of every one of them.
export const TUBE = { h: 1.5, hw: 0.78, up: 14.6 };
export const tubes = ({ x, n, gap }) => Array.from({ length: n }, (_, k) => x + k * gap);
/** how high he is, `u` of the way (0 to 1) from one tube to the next */
export const flightAt = (u) => { const t = u * 1.02, v = TUBE.up; return GROUND + TUBE.h + (t < v / 26 ? v * t - 13 * t * t : v * v / 52 - 19.5 * (t - v / 26) ** 2); };
export const fireworks = (x, n = 5, gap = 5, how) => ({
  kind: 'fireworks', x, n,
  event: {
    type: 'Fireworks', x, n, gap, how, sky: [x - 2, x + (n - 1) * gap + 2], asks: tubes({ x, n, gap }), busy: { x: x + (n - 1) * gap / 2, r: (n - 1) * gap / 2 + 1.5 },
    finished: (g) => { for (const t of tubes({ x, n, gap })) if (g[H - 2 - GROUND]?.[Math.floor(t)] === ' ') g[H - 2 - GROUND][Math.floor(t)] = 'L'; },
    reaches: (cy, c) => c >= x - 2 && c <= x + (n - 1) * gap + 4 && cy >= GROUND && cy <= GROUND + TUBE.h + 5,
    check: (r, solidAt, note) => {
      for (let c = Math.floor(x) - 2; c <= x + (n - 1) * gap + 4; c++) {
        if (!solidAt(c, GROUND - 1)) return note(`the fireworks at x=${x} need ground to stand on, and x=${c} has none`);
        for (let cy = GROUND; cy < GROUND + 8; cy++) if (solidAt(c, cy)) return note(`the fireworks at x=${x} throw him into something at (${c}, ${cy})`);
      }
    },
  },
});

/** Bolts along the way through the air, `m` of them between one tube and the next. */
export const boltWork = (x, n = 5, gap = 5, m = 3) => {
  const list = []; for (let k = 0; k < n - 1; k++) for (let q = 1; q <= m; q++) { const u = q / (m + 1); list.push([H - 1 - Math.floor(flightAt(u) + 0.8), Math.floor(x + (k + u) * gap)]); }
  return { kind: 'bolts', list, bolts: list };
};
