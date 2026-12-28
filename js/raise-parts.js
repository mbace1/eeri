// EERI: SOMETHING TO BUILD, on the building site. Data only: node imports this to prove the rooms
// (see js/world2-parts.js for what an `event` may carry). What stands in the set is js/raise-events.js.
// None of it can hurt him, and none of it is a lock: the ground goes on under all of it.
import { GROUND, H } from './parts.js?v=103';

const row = (g, cy, c0, c1) => { for (let c = Math.floor(c0); c <= c1; c++) if (g[H - 1 - cy]?.[c] === ' ') g[H - 1 - cy][c] = 'L'; };
const air = (what, c0, c1, cy0, cy1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) for (let cy = Math.floor(cy0); cy <= cy1; cy++) if (solidAt(c, cy)) return note(`${what} runs into something at (${c}, ${cy})`); };
const flat = (what, c0, c1, solidAt, note) => { for (let c = Math.floor(c0); c <= c1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`${what} needs flat ground, and x=${c} is not`); };

// HALF A HOUSE, and three big nails before it. He jumps on a nail and it goes bang, bang, bang into the
// plank under it, and for every nail that is in the crane lets the next piece down: the wall, the roof,
// the chimney. Then somebody moves in. `x` is the middle of the house, and of the nails.
export const RAISE = { w: 8.6, gap: 4.6, high: 1.7, head: 0.74, hits: 3, up: 9.4 };
export const nails = (x) => [-1, 0, 1].map((k) => x + k * RAISE.gap);
export const raise = (x) => ({
  kind: 'raise', x,
  event: {
    type: 'Raise', x, sky: [x - 6, x + 6], asks: nails(x), busy: { x, r: 6.4, clear: true },
    reaches: (cy, c) => cy >= GROUND && cy <= GROUND + 5 && nails(x).some((n) => Math.abs(c + 0.5 - n) < 1.6),
    check: (r, solidAt, note) => { flat(`the house he builds at x=${x}`, x - 6, x + 6, solidAt, note); air(`the house he builds at x=${x}`, x - 6, x + 6, GROUND, GROUND + 6, solidAt, note); },
  },
});

// A GIRDER ON THE CRANE'S CHAIN. It hangs by its middle, so it tips under whoever stands on the end of it.
// `y` is how high its top is. With `to: [x, y]` the crane takes him there, over the top and down, and comes
// back for it when he has got off.
export const BEAM = { hw: 2.35, h: 1.3, rise: 2.6, speed: 3.4, wait: 0.55 };
export const beamAt = (d, u) => { const s = u * u * (3 - 2 * u); return d.to ? [d.x + (d.to[0] - d.x) * s, d.y + (d.to[1] - d.y) * s + Math.sin(u * Math.PI) * BEAM.rise] : [d.x, d.y]; };
export const beam = (x, y, to = null) => {
  const d = { x, y, to }, under = to ? Math.min(y, to[1]) : y;
  return {
    kind: 'beam', x,
    event: {
      type: 'Beam', ...d, sky: to ? [Math.min(x, to[0]) - 2, Math.max(x, to[0]) + 2] : [x - 2, x + 2], asks: to ? [x, (x + to[0]) / 2, to[0]] : [x], busy: { x, r: BEAM.hw, clear: true },
      finished: (g) => row(g, Math.floor(y) - 1, x - BEAM.hw + 0.4, x + BEAM.hw - 0.4),
      reaches: (cy, c) => { for (let u = 0; u <= 1; u += 0.02) { const [a, b] = beamAt(d, u); if (Math.abs(c + 0.5 - a) < BEAM.hw + 0.6 && cy + 0.5 > b && cy < b + 3) return true; if (!to) break; } return false; },
      check: (r, solidAt, note) => {
        if (under < GROUND + 1.4) note(`the girder at x=${x} hangs on his head`);
        for (let u = 0; u <= 1; u += 0.05) { const [a, b] = beamAt(d, u); air(`the girder at x=${x}`, a - BEAM.hw, a + BEAM.hw, b - BEAM.h, b + 2, solidAt, note); if (!to) break; }
      },
    },
  };
};

/** `n` bolts along the way the crane takes him, where his chest is */
export const boltBeam = (x, y, to, n) => {
  const list = [], seen = new Set(); for (let k = 0; k < 400; k++) { const [a, b] = beamAt({ x, y, to }, 0.12 + 0.8 * k / 400), c = Math.floor(a), cy = Math.floor(b + 0.9); if (!seen.has(c)) { seen.add(c); list.push([H - 1 - cy, c]); } }
  const pick = list.filter((_, k) => Math.floor(k * n / list.length) !== Math.floor((k - 1) * n / list.length)); return { kind: 'bolts', list: pick, bolts: pick };
};
