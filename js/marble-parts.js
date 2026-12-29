// EERI: THE MARBLE RUN, one long toy at the end of a level in every world. Data only: node imports this to
// prove the rooms (see js/world2-parts.js for what an `event` may carry). What stands in the set is
// js/marble-events.js.
//
// He jumps on a button and a marble comes down the stairs, playing them. It stops in the spoon of a
// seesaw. He jumps on the other end and it flies up, round the loop, and down the horn of a music box.
// He jumps on the last button, three times, and the box plays, and plays, and somebody comes out.
// The marble waits for him every time. Nothing can go wrong, and he may walk past the lot.
import { GROUND, shot } from './parts.js?v=114';

// where things are, from the first button on: the buttons, the spoon, the box
export const RUN = { go: 0, spoon: 9.4, pivot: 11.7, pad: 14, wind: 18.4, box: 22.4, w: 25.2, high: 9.2 };
export const marble = (x, who) => [{
  kind: 'marble', x,
  event: {
    type: 'Marble', x, who, coda: RUN.w + 5, sky: [x - 1, x + RUN.w], asks: [x, x + RUN.pad, x + RUN.wind], busy: { x: x + RUN.w / 2 - 0.5, r: RUN.w / 2 + 0.6, clear: true },
    reaches: (cy, c) => cy >= GROUND && cy <= GROUND + 4 && [RUN.go, RUN.pad, RUN.wind].some((q) => Math.abs(c + 0.5 - x - q) < 1.6),
    check: (r, solidAt, note) => {
      for (let c = Math.floor(x - 1); c <= x + RUN.w; c++) {
        if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) return note(`the marble run at x=${x} needs flat ground, and x=${c} is not`);
        for (let cy = GROUND; cy < GROUND + 9; cy++) if (solidAt(c, cy)) return note(`the marble run at x=${x} runs into something at (${c}, ${cy})`);
      }
    },
  },
}, shot(x - 5, x + RUN.w + 2, { z: 42, y: 4.6, lead: 4, minW: 14 })];
