// EERI — what a level is CALLED, and what its address is.
//
// The game runs on one flat index: `SITES[i]`, and `goSite(i + 1)` is the
// whole of "next level". That is right, and nothing here changes it — a
// world is a NAMING layer over the flat list, not a second data structure.
// Two lists that can disagree is the bug this project has already paid for
// more than once (SITES vs ROOMS, and the three "v11" lineages).
//
// The scheme is Mario's, because the owner asked for it and because it is
// the one every parent already reads: EERI 1-1 is the first level of the
// first world, EERI 1-2 the second, EERI 2-1 the first level of world two.
// DESIGN §4.1 fixes a world at THREE levels, growing 3 → 6 → 9 → 12, so the
// mapping is arithmetic and stays correct as rooms are added — a level never
// has to be told which world it is in.
//
// PURE except for the temporary greybox registration below. World 3/4 are
// intentionally kept outside the already-stable rooms.js while they are
// being playtested; world34-register.js appends them to the same live array
// that level.js exports. Fold them into rooms.js and remove this import once
// the six layouts stop moving.

import './world34-register.js?v=142';

// DESIGN §4.1: "A world is three levels, and a world is one backdrop set."
export const PER_WORLD = 3;

// TWO LISTS, AND THEY MEAN DIFFERENT THINGS.
//
// BUILT is the order the worlds were made in. A level's index is its place in
// this list and is its name FOR EVER: saves, friends, photographs and the names
// in js/lang.js are all kept under it. Only ever add to the end.
//
// LINE is the order they are PLAYED in, and the numbers on the screen come from
// it. It is the one line to edit. Moving a world here costs nobody anything they
// have found, because nothing is stored under it.
export const BUILT = ['groundworks', 'pipeworks', 'grove', 'nightshift', 'farm', 'yard'];
// Built and not on the line yet: nobody comes to it by playing, only by its address
// (`eeri-<name>-1`). It goes on the end of LINE when the whole world is there.
export const SOON = [];
export const LINE = ['groundworks', 'pipeworks', 'farm', 'grove', 'nightshift', 'yard'];

/** every level there is, first to last as he plays them; `total` is how many are built */
export function playOrder(total) {
  const out = [];
  for (const w of LINE) for (let k = 0; k < PER_WORLD; k++) { const i = BUILT.indexOf(w) * PER_WORLD + k; if (i < total) out.push(i); }
  return out;
}

/** where a level is on the line: what the screen calls it */
export function placeOf(i) {
  return { world: [...LINE, ...SOON].indexOf(BUILT[Math.floor(i / PER_WORLD)]) + 1, level: (i % PER_WORLD) + 1 };
}

// the flat index → { world, level }, 1-based, as the worlds were BUILT
export function idOf(i) {
  return { world: Math.floor(i / PER_WORLD) + 1, level: (i % PER_WORLD) + 1 };
}

// …and back. Returns the flat index, or null if the numbers are not a level.
export function indexOf(world, level) {
  if (!Number.isInteger(world) || !Number.isInteger(level)) return null;
  if (world < 1 || level < 1 || level > PER_WORLD) return null;
  return (world - 1) * PER_WORLD + (level - 1);
}

// The address. `eeri-1-2` was printed for years and is on other people's phones,
// so with `eeri-` in front the numbers mean what they always meant: the world as
// it was built. A world that has moved on the line is written by its name instead
// (`eeri-farm-1`), which no moving can break.
export const LAB_SLUG = 'lab';
/** the old address, by number, as the worlds were built: what the Godot files are named by */
export const builtSlugOf = (i) => `eeri-${idOf(i).world}-${idOf(i).level}`;
const NAMES = { groundworks: 'site', pipeworks: 'pipes', grove: 'forest', nightshift: 'night', farm: 'farm', yard: 'yard' };
export function slugOf(i, total = Infinity) {
  if (i >= total) return LAB_SLUG;              // the gizmo lab is not a level
  const { world, level } = idOf(i);
  return LINE[world - 1] === BUILT[world - 1] ? `eeri-${world}-${level}` : `eeri-${NAMES[BUILT[world - 1]]}-${level}`;
}

// What the HUD and the title say. The name is the room's own; this is the
// address printed beside it, so what you see matches what you can link to.
export function labelOf(i, total = Infinity) {
  if (i >= total) return 'LAB';
  const { world, level } = placeOf(i);
  return `${world}-${level}`;
}

// Parse an address back to a flat index.
//
// Deliberately forgiving, because the failure mode is a child or a parent
// typing it: `#eeri-1-2`, `#EERI-1-2`, `#1-2`, `eeri-1-2`, with or without
// the `#`. Bare numbers, `3-1`, are what somebody reads off the screen, so they
// mean the third world on the LINE. Anything else is null and the caller
// falls back to the first level rather than to a black screen.
export function parseSlug(s) {
  if (typeof s !== 'string') return null;
  const t = s.trim().replace(/^#/, '').toLowerCase();
  if (!t) return null;
  if (t === LAB_SLUG) return { lab: true };
  const n = t.match(/^(?:eeri-)?([a-z]+)-(\d+)$/), w = n && BUILT.findIndex((k) => NAMES[k] === n[1] || k === n[1]);
  if (n) { const i = w < 0 ? null : indexOf(w + 1, Number(n[2])); return i === null ? null : { index: i }; }
  const m = t.match(/^(eeri-)?(\d+)-(\d+)$/);
  if (!m) return null;
  const at = Number(m[2]), i = indexOf(m[1] || !LINE[at - 1] ? at : BUILT.indexOf(LINE[at - 1]) + 1, Number(m[3]));
  return i === null ? null : { index: i };
}
