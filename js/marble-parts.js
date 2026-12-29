// EERI: THE MARBLE RUN, one long toy at the end of a level in every world. Data only: node imports this to
// prove the rooms (see js/world2-parts.js for what an `event` may carry). What stands in the set is
// js/marble-events.js.
//
// He jumps on a button and a marble comes down the stairs, playing them. It stops in the spoon of a
// seesaw. He jumps on the other end and it flies up, round the loop, and down the horn of a music box.
// He jumps on the last button, three times, and the box plays, and plays, and somebody comes out.
// The marble waits for him every time. Nothing can go wrong, and he may walk past the lot.
//
// That is the first one he meets. Every other level has another kind of it (ROLL below, `how`): something
// else rolls, he does something else to it, and it ends another way (js/roll-events.js).
import { GROUND, shot } from './parts.js?v=121';

// where things are, from the first button on: the buttons, the spoon, the box
export const RUN = { go: 0, spoon: 9.4, pivot: 11.7, pad: 14, wind: 18.4, box: 22.4, w: 25.2, high: 9.2 };
// what he does, and where: `hop` on a button, `stand` on a pump, `run` on a belt, `bump` a drum from below, get `in`
export const ROLL = {
  duck: [['hop', 0], ['stand', 12.8], ['hop', 18.2]],            // a rubber duck, down a slide and up a tank of water
  egg: [['hop', 0], ['run', 11.6], ['hop', 18.2]],               // an egg, up on the belt he runs on, and a cock to wake it
  nut: [['bump', 1.4], ['bump', 8], ['bump', 14.6]],             // an acorn, from drum to drum
  glow: [['hop', 0], ['hop', 7.2], ['hop', 14.4]],               // pinball: a lamp among lamps
  steel: [['hop', 0], ['stand', 11.4], ['hop', 15.6]],           // steel balls that click, a magnet, and girders that fall
  ride: [['in', 0.6]],                                           // he is the marble
};
export const marble = (x, who, how) => how ? roll(x, who, how) : [{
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

const roll = (x, who, how) => { const first = marble(x, who), at = ROLL[how].map(([, q]) => q); Object.assign(first[0].event, { type: 'Roller', how, asks: (how === 'ride' ? [0.6, 8, 15, 21] : at).map((q) => x + q), reaches: (cy, c) => cy >= GROUND && cy <= GROUND + 4 && at.some((q) => Math.abs(c + 0.5 - x - q) < 1.6) }); return first; };
