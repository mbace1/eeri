// HIS OWN SITES CAN ALWAYS BE FINISHED. Every piece in every bay, every pair
// of neighbours in both orders, and two thousand whole levels at random, each
// walked by the same check() the campaign is held to.
// Run: node test/maker.mjs
import { readFileSync } from 'node:fs';
import { check, compile } from '../js/parts.js?v=131';
import { ORDER, SHELVES, RULES, EXTRAS, dice, setRule, BAYS, BLANK, EMPTY, SAMPLE, PIECES, put, clean, ownRoom, parseOwn, ownSlug, setWorld } from '../js/ownroom.js?v=131';

// the campaign's rules about COMPOSITION are not his: a level of his may have
// eleven bolts, or open on a ride
const TASTE = [/bolts, and the HUD says/, /golden bolts — a level hides/, /in the first \d+% of the room/, /DEAD AIR|asks nothing|dead air/i, /seconds|too long|too short/i];
const wrong = (code) => check(ownRoom(code)).problems.filter((m) => !TASTE.some((r) => r.test(m)));
let pass = 0, fail = 0;
const ok = (n, v, x = '') => { v ? pass++ : fail++; console.log(`  ${v ? 'ok  ' : 'FAIL'} ${n}${v ? '' : '  ' + x}`); };
const first = (codes) => { for (const c of codes) { const w = wrong(c); if (w.length) return `${c}: ${w[0]}`; } return ''; };

const alone = [], pairs = [], random = [];
for (const w of [0, 1, 2, 3, 4, 5]) for (const ch of ORDER) for (let k = 0; k < BAYS; k++) alone.push(setWorld(put(BLANK, k, ch), w));
for (const a of ORDER) for (const b of ORDER) for (const k of [0, 4, 8]) pairs.push(put(put(BLANK, k, a), k + 1, b));
let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
for (let i = 0; i < 2000; i++) { let c = setWorld(BLANK, rnd(6)); for (let k = 0; k < BAYS; k++) c = put(c, k, ORDER[rnd(ORDER.length)]); random.push(c); }
for (const [n, set] of [['every piece in every bay, in all six worlds', alone], ['every pair of neighbours', pairs], ['2000 levels at random', random]]) {
  const e = first(set); ok(`${n} can be finished (${set.length})`, !e, e);
}
ok('the example can be finished', !wrong(SAMPLE).length, wrong(SAMPLE)[0]);
ok('a second ride moves the first one', put(put(BLANK, 1, 'l'), 5, 'm') === put(BLANK, 5, 'm'));
ok('…and never leaves a level with two', random.every((c) => compile(ownRoom(c)).machines.length <= 1));
ok('a link comes back as the same level', random.every((c) => parseOwn('#' + ownSlug(c)) === c));
ok('a link with nonsense in it is refused or tidied', clean('9aaaaaaaaaa') === null && clean('1aa') === null && clean('1----------') === null && clean('1ooooooooooq') === null && parseOwn('#eeri-1-2') === null);
{ const rolls = Array.from({ length: 800 }, (_, i) => dice(i % 6, () => rnd(9973) / 9973)); const e = first(rolls);
  ok('whatever the dice throws can be finished (800)', !e, e);
  ok('…and it always has something to ride, and never the same twice running', rolls.every((c) => compile(ownRoom(c)).machines.length === 1 && ![...c.slice(1, 11)].some((q, k, a) => q === a[k + 1])));
  ok('…and is a link like any other', rolls.every((c) => clean(c) === c)); }
ok('the eight extra sites can be finished, and are links', EXTRAS.length === 8 && EXTRAS.every((c) => clean(c) === c && !wrong(c).length), first(EXTRAS));
ok('a site keeps its magic when a piece changes', put(setRule(BLANK, 'm'), 2, 'c').endsWith('m') && put(setRule(BLANK, 'm'), 2, 'c').length === 12 && Object.keys(RULES).every((r) => parseOwn('#' + ownSlug(setRule(BLANK, r))) === setRule(BLANK, r)));
{ const src = readFileSync(new URL('../js/domino-events.js', import.meta.url), 'utf8'), kinds = [...src.slice(src.indexOf('const KIND = {')).matchAll(/^  (\w+)[(:]/gm)].map((m) => m[1]);
  const rows = ORDER.flatMap((c) => compile(ownRoom(put(BLANK, 2, c))).dominoes);
  ok('his dominoes are a kind the game can build', kinds.includes('grow') && rows.length > 0 && rows.every((d) => (d.how === undefined || kinds.includes(d.how)) && d.gap > 0), JSON.stringify(rows)); }
ok('six shelves, twelve on a shelf at most', SHELVES.length === 6 && SHELVES.every((s) => s.length <= 12));
ok('every piece has a name of its own', new Set(ORDER.map((c) => PIECES[c].id)).size === ORDER.length && SHELVES[3].at(-1) === EMPTY);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
