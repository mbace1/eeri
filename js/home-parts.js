// EERI: HOME (data; node reads this too, for the tests). Somewhere for all of it to be: who he brought home, what he
// built and what he can wear. One plot for each world in the order he plays them, then the prize machine and a clothes
// line. Nothing in here is a task and nothing can go wrong.
import { ground, startAt, checkpoint, flagAt, GROUND } from './parts.js?v=141';
import { indoors } from './land-parts.js?v=141';
import { athome } from './rest-parts.js?v=141';
import { prize, COSTUMES } from './costume-parts.js?v=141';

const flat = (what, a, b, solidAt, note) => { for (let c = Math.floor(a); c <= b; c++) if (!solidAt(c, GROUND - 1)) { note(`${what} has no floor at x=${c}`); return; } };

export const HOME_AT = 40;                                            // the slot it is played from (js/main.js, own.slot)
/** who comes to live here, for the one big thing of each level (js/goals.js): three to a world */
export const LIVES = {
  groundworks: ['dog', 'hare', 'badger'], pipeworks: ['duck', 'frog', 'crab'], farm: ['pig', 'goat', 'cow'],
  grove: ['bear', 'moose', 'fox'], nightshift: ['squirrel', 'owl', 'hen'], yard: ['horse', 'rooster', 'sheep'],
};
export const PLOTS = ['groundworks', 'pipeworks', 'farm', 'grove', 'nightshift', 'yard'], PLOT = 14, FIRST = 29, PEG = 2.1, SPARE = 4;
export const plotX = (k) => FIRST + k * PLOT;
const SHOP = FIRST + PLOTS.length * PLOT + 1, ROPE = SHOP + 7;
/** the code says how many costumes he had as he came in, so the line is as long as what hangs on it */
export const homeCode = (n) => `5~${n}`, isHome = (code) => code?.[1] === '~';
export const pegs = (n) => Math.min(COSTUMES.length, n + SPARE) + 1;    // …and one bare hanger, to take it off again
const plot = (k) => ({ kind: 'plot', x: plotX(k), event: { type: 'Plot', x: plotX(k), world: PLOTS[k], who: LIVES[PLOTS[k]], asks: [], busy: { x: plotX(k) + PLOT / 2, r: PLOT / 2, clear: true }, check: (r, solidAt, note) => flat(`plot ${k}`, plotX(k), plotX(k) + PLOT, solidAt, note) } });
const line = (n) => ({ kind: 'line', x: ROPE, event: { type: 'Line', x: ROPE, n: pegs(n), asks: [], busy: null, check: (r, solidAt, note) => flat('the clothes line', ROPE, ROPE + pegs(n) * PEG, solidAt, note) } });
export const homeRoom = (code) => {
  const n = Math.max(0, Math.min(COSTUMES.length, Number(code.slice(2)) || 0)), end = Math.ceil(ROPE + pegs(n) * PEG) + 5;
  return { name: 'HOME', idea: 'all of his', w: end + 12, parts: [ground(), startAt(4), indoors('farmhouse', 9, 25, 13, { way: [GROUND, 9], up: 11.4 }), athome(20.6, 'grandma'), ...PLOTS.map((_, k) => plot(k)), prize(SHOP), line(n), checkpoint(SHOP - 3), flagAt(end)] };
};
