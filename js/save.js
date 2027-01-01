// EERI — THE SAVE. For fifteen versions the game remembered a language and
// nothing else: close the phone and he was back on level 1 with every golden
// bolt gone. A six-year-old plays in ten-minute pieces, so that was not a
// missing nicety, it was the game not being finishable by the person it is for.
//
// What is kept is what was FOUND, as sets rather than counts: golden bolt 2 of
// level 5 is the same bolt however many times he goes back for it, so a
// replay can never build a tenth storey (js/clockout.js).
//
// Every write is one small JSON in localStorage, on the spot. Private mode or
// a full disk costs the save and never the game.
import { GIFT, COSTUMES } from './costume-parts.js?v=140';
import { BLANK, EXTRAS, EXTRA_AT, SAMPLE, clean } from './ownroom.js?v=140';

const KEY = 'eeriSave';
const PER_WORLD = 3;

let s = { v: 1, at: 0, seen: false, ended: false, lv: {}, plans: [] };
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && old.v === 1 && old.lv && typeof old.lv === 'object') s = { ...s, ...old };
} catch { /* nothing kept, or nothing readable: a new game */ }

const write = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };
const list = (v) => (Array.isArray(v) ? v : []);
const room = (i) => (s.lv[i] = s.lv[i] || { b: 0, g: [], f: [], done: false });
const add = (i, k, n) => { const r = room(i); r[k] = list(r[k]); if (!r[k].includes(n)) { r[k].push(n); write(); } };

export const save = {
  /** the level he was last on, and whether there is anything to go back to */
  at: () => (Number.isInteger(s.at) ? s.at : 0),
  started: () => !!s.seen,
  ended: () => !!s.ended,
  visit(i) { if (s.at !== i || !s.seen) { s.at = i; s.seen = s.seen || i > 0; room(i); write(); } },
  touch() { if (!s.seen) { s.seen = true; write(); } },
  bolts(i, n) { const r = room(i); if (n > (r.b || 0)) { r.b = n; write(); } },
  gold: (i, n) => add(i, 'g', n),
  friend: (i, n) => add(i, 'f', n),
  pup: (i, n) => add(i, 'p', n),
  star(i) { const r = room(i); if (!r.star) { r.star = true; write(); } },
  /** how many of a world's three stars he has: three open its hidden room */
  stars(w) { let n = 0; for (let i = w * PER_WORLD; i < (w + 1) * PER_WORLD; i++) n += this.level(i).star ? 1 : 0; return n; },
  done(i) { const r = room(i); if (!r.done) { r.done = true; write(); } },
  /** the one big thing of a level (js/goals.js), done once and for good */
  goal(i) { const r = room(i); if (!r.goal) { r.goal = true; write(); } },
  finish() { s.ended = true; s.at = 0; write(); },
  plan(w) { s.plans = list(s.plans); if (!s.plans.includes(w)) { s.plans.push(w); write(); } },
  plans: () => list(s.plans).length,
  /** the sites he made: three of his own, and a fourth somebody sent him. The
   *  first one starts as an example, so the table is never bare. */
  own: (k) => clean(list(s.own)[k]) || (k >= EXTRA_AT ? EXTRAS[k - EXTRA_AT] : [SAMPLE, BLANK, BLANK, null][k]),
  /** the extra sites he has been to the end of */
  won(k) { s.extra = list(s.extra); if (!s.extra.includes(k)) { s.extra.push(k); write(); } },
  /** which pair of pictures hangs in a world's hidden room this time: another one at every visit */
  peek(w, n) { s.peek = list(s.peek); const k = Number.isInteger(s.peek[w]) ? s.peek[w] : this.extra(30 - EXTRA_AT + w) ? 1 : 0; s.peek[w] = (k + 1) % n; write(); return k % n; },
  extra: (k) => list(s.extra).includes(k),
  keep(k, code) { s.own = list(s.own); s.own[k] = code; write(); },
  level(i) { const r = s.lv[i] || {}; return { bolts: r.b || 0, gold: list(r.g), friends: list(r.f), done: !!r.done, pups: list(r.p), star: !!r.star, goal: !!r.goal, seen: !!s.lv[i] }; },
  /** golden bolts found across one world: what its building is made of */
  worldGold(w) { let n = 0; for (let i = w * PER_WORLD; i < (w + 1) * PER_WORLD; i++) n += this.level(i).gold.length; return n; },
  /** the two switches in the menu, on until he says otherwise */
  pref(k, v) { if (v !== undefined) { s.off = { ...(s.off || {}), [k]: !v }; write(); } return !s.off?.[k]; },
  // ---- the prize machine (js/prize-events.js). Every bolt he picks up is money as well, on a
  // second visit too; what he has found in a level is a different number and never goes down.
  purse() { return Number.isInteger(s.purse) ? s.purse : (s.purse = Math.min(GIFT, this.total('bolts'))); },
  earn(n = 1) { s.purse = this.purse() + n; write(); },
  spend(n) { if (this.purse() < n) return false; s.purse -= n; write(); return true; },
  /** what he has won, in the order he won it */
  dress: () => list(s.dress).filter((n) => COSTUMES.includes(n)),
  gotDress(n) { s.dress = list(s.dress); if (!s.dress.includes(n)) { s.dress.push(n); write(); } },
  /** what they have on: 0 is Eeri, 1 is Ade */
  worn(k) { const n = list(s.worn)[k]; return this.dress().includes(n) ? n : null; },
  wear(k, n) { s.worn = [this.worn(0), this.worn(1)]; s.worn[k] = n; write(); },
  total(k) { return Object.keys(s.lv).reduce((n, i) => n + (k === 'bolts' ? this.level(i).bolts : this.level(i)[k].length), 0); },
};
