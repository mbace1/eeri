// EERI: things to throw at, in any world. Data only: node imports this to prove
// the rooms (see js/world2-parts.js for what an `event` may carry).
import { GROUND } from './parts.js?v=119';

// A SAUCEPAN LID on a string at (gx, gy), and a net full of bolts over the way
// on. The ball is in his pocket and finds the lid by itself (js/ball.js). `c0…c1`
// are the columns whose bolts wait in the net. Nothing is ever behind it but bolts.
export const toss = (gx, gy, c0, c1) => ({
  kind: 'toss', x: gx,
  event: {
    type: 'Toss', x: gx, gong: { x: gx, y: gy }, net: { c0, c1 }, asks: [gx], busy: { x: gx, r: Math.max(3, (c1 - c0) / 2 + 2) },
    check: (r, solidAt, note) => {
      if (gy < GROUND + 1.6 || gy > GROUND + 5) note(`the lid at x=${gx} hangs at ${gy}, where a throw does not go`);
      for (let c = Math.floor(gx) - 4; c <= gx; c++) for (let cy = GROUND + 1; cy <= gy; cy++) if (solidAt(c, cy)) return note(`something at (${c}, ${cy}) is in the way of the lid at x=${gx}`);
    },
  },
});
