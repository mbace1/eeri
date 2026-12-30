// EERI: THE CALM STRETCH. Every level has one, between its own idea and its big
// finish (owner, 2026-12-27: "levels don't seem much longer or have any down time").
// Nothing here can hurt him. Low hills with bolts on them, flowers that open as he
// goes by, somebody who says hello, a prize machine, and a second flag to start again from.
//
// Data only: node imports this to prove the rooms. What it looks like is js/rest-events.js.
import { hill, boltHill } from './land-parts.js?v=132';
import { row } from './row-parts.js?v=132';
import { starrun } from './star-parts.js?v=132';
import { prize } from './costume-parts.js?v=132';
import { GROUND, boltRun, checkpoint, shot } from './parts.js?v=132';

// [the hills, the columns with bolts over them, where somebody stands], from the start of the stretch
const LIES = [
  { n: 36, hills: [[[1, 0], [6, 2.4], [9, 2.4], [14, 0]], [[21, 0], [26, 3.2], [28.5, 3.2], [34.5, 0]]], bolts: [[3, 12], [23, 32]], at: 18, prize: [6.75, 2.4] },
  { n: 36, hills: [[[1, 0], [7, 3.2], [9.5, 3.2], [15, 0]], [[21, 0], [24.5, 1.8], [27, 1.2], [30.5, 2.8], [34.5, 0]]], bolts: [[3, 12], [23, 32]], at: 18.4, prize: [7.3, 3.2] },
  { n: 36, hills: [[[1, 0], [6, 2.8], [10, 1.6], [14.6, 3.4], [17.6, 3.4], [22.5, 0]], [[28.5, 0], [31.5, 1.5], [35, 0]]], bolts: [[2, 18], [30, 32]], at: 26, prize: [15.4, 3.4] },
  { n: 24, hills: [[[1, 0], [4, 1.6], [6, 1], [9.2, 2.6], [12.1, 2.6], [16, 0]]], bolts: [[2, 15]], flat: [17, 22], at: 19.6, prize: [9.9, 2.6] },
];
export const REST_BOLTS = 20;

/** `x` is its first column, `who` lives there (js/rest-events.js CAST), `lie` is which of the shapes above.
 *  The first one in a level has the prize machine on its hill, and the second (`again`) the row (js/row-parts.js)
 *  and the star run (js/star-parts.js), whose steps are made of `look` and go about it like `move` */
export const rest = (x, who, lie = 0) => stretch(x, who, lie, false);
export const again = (x, who, lie = 0, look, move) => stretch(x, who, lie, true, look && starrun(...(lie === 3 ? [x + 22.2, look, move, 'left'] : [x + 20.2, look, move, 'right'])));
const stretch = (x, who, lie, play, star) => {
  const L = LIES[lie], hills = L.hills.map((h) => h.map(([a, y]) => [x + a, y])), at = x + L.at, top = x + L.prize[0], h = hills.find((q) => top > q[0][0] && top < q[q.length - 1][0]);
  return [
    ...hills.map((h) => hill(...h)),
    ...L.bolts.map(([a, b], k) => boltHill(hills[k], x + a, x + b)),
    ...(L.flat ? [boltRun(GROUND + 1, x + L.flat[0], x + L.flat[1])] : []),
    checkpoint(at - 2.7), play ? row(h) : prize(top, L.prize[1]), ...(star ? [star] : []),
    shot(x + 1, x + L.n - 1, { z: 40, y: 3.6, lead: 3, minW: 13 }),
    { kind: 'rest', x, event: { type: 'Rest', x0: x + 0.5, x1: x + L.n - 0.5, hills, who, at, ...(play ? { row: [h[0][0], h[h.length - 1][0]] } : { clear: top + 0.7 }), asks: [at], busy: { x: at, r: 4 } } },
  ];
};

/** …or just somebody at home: whoever it is, standing at `x`, with a word for him */
export const athome = (x, who) => ({ kind: 'rest', x, event: { type: 'Rest', x0: x - 0.4, x1: x + 0.4, hills: [], who, at: x, asks: [], busy: null } });
