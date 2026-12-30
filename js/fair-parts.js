// EERI: the village fair, at the end of the harvest: a seesaw, and a hot-air balloon home. Data only: node imports this to
// prove the rooms (see js/world2-parts.js for what an `event` may carry). What stands in the set
// is js/fair-events.js. None of it can hurt him.
import { GROUND, H } from './parts.js?v=132';
import { catapult } from './world3-parts.js?v=132';

// THE BOARD THAT THROWS HIM, on the farm: a plank on a barrel, and flour sacks on a rope over
// the far end. The same rules as the one in the wood, so the same proof.
export const seesaw = (x, to, top, how) => { const p = catapult(x, to, top); return { ...p, kind: 'seesaw', event: { ...p.event, type: 'Seesaw', how } }; };

// THE BALLOON. He steps into the basket and it goes, by itself and slowly, from x0 to x1. Hold
// jump and there is a flame, and it climbs; let go and it sinks, never further than the grass. At
// x1 it sets him down. Walking under it is a way on as well.
export const BALLOON = { speed: 3.8, up: 3.6, down: 1.9, top: 12.4, floor: 0.2, clear: 0.5 };
export const balloon = (x0, x1) => ({
  kind: 'balloon', x0, x1,
  event: {
    type: 'Balloon', x0, x1, asks: [x0], busy: { x: x0, r: 2.4 },
    reaches: (cy, c) => c >= x0 + 3 && c <= x1 - 4 && cy >= GROUND && cy <= BALLOON.top + 1,
    check: (r, solidAt, note) => {
      if (x1 - x0 < 14) note(`the balloon at x=${x0} is down again before it is up`);
      for (const x of [x0, x1]) for (let c = Math.floor(x) - 1; c <= x + 1; c++) if (!solidAt(c, GROUND - 1)) return note(`the balloon has no grass to stand on at x=${c}`);
      for (let c = Math.floor(x0) - 1; c <= x1 + 1; c++) for (let cy = GROUND; cy < H; cy++) if (solidAt(c, cy)) return note(`the balloon at x=${x0} runs into something at (${c}, ${cy})`);
    },
  },
});

/** Bolts in the sky, up and down like a hill that is not there: from c0 to c1, `mid` high, `sway` either way, `long` from top to top */
export const boltSky = (c0, c1, mid, sway, long) => {
  const list = []; for (let c = c0; c <= c1; c++) list.push([H - 1 - Math.round(mid + Math.sin((c - c0) / long * Math.PI * 2) * sway), c]);
  return { kind: 'bolts', list, bolts: list };
};
