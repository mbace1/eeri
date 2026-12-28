// EERI: THE WIRE. From the top of a level to the end of it, hanging from a handle.
// Data only: node imports this to prove the rooms. What it looks like is js/zip-events.js.
import { H } from './parts.js?v=103';

export const HANG = 1.98;                       // from the wire down to his boots
/** how high the wire is at `x`: a straight line, and a little slack in it */
export const wireAt = (d, x) => { const u = Math.max(0, Math.min(1, (x - d.x0) / (d.x1 - d.x0))); return d.y0 + (d.y1 - d.y0) * u - Math.sin(u * Math.PI) * d.sag; };

/** From (x0, y0) down to (x1, y1): `y0` is the floor he takes hold from, `y1` the one he is let down on. */
export const zip = (x0, y0, x1, y1) => {
  const d = { x0, y0: y0 + HANG + 0.5, x1, y1: y1 + HANG + 0.7, sag: (x1 - x0) * 0.018 };
  return {
    kind: 'zip', x0, x1,
    event: {
      type: 'Zip', ...d, asks: [x0], busy: { x: x0, r: 2 },
      reaches: (cy, c) => c >= x0 && c <= x1 && Math.abs(cy + 0.5 - (wireAt(d, c + 0.5) - HANG + 0.8)) < 1.5,
      check: (r, solidAt, note) => {
        if (d.y0 - d.y1 < 2.5) note(`the wire at x=${x0} drops ${(d.y0 - d.y1).toFixed(1)}, and he would stop half way`);
        if (d.y0 > H + 1) note(`the wire at x=${x0} is up in the lights`);
        for (let c = Math.ceil(x0); c < x1; c++) { const y = wireAt(d, c + 0.5); for (let cy = Math.floor(y - HANG + 0.15); cy <= y; cy++) if (solidAt(c, cy)) return note(`the wire at x=${x0} runs him into something at (${c}, ${cy})`); }
      },
    },
  };
};

/** Bolts along the wire, where his other hand is. */
export const boltZip = (x0, y0, x1, y1, c0, c1, step = 1) => {
  const d = zip(x0, y0, x1, y1).event, list = [];
  for (let c = c0; c <= c1; c += step) list.push([H - 1 - Math.floor(wireAt(d, c + 0.5) - HANG + 0.8), c]);
  return { kind: 'bolts', list, bolts: list };
};
