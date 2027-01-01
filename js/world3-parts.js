// EERI: World 3's own parts (falling trees). Data only: node imports this to prove
// the rooms. A part's `event` may carry: `type` (the class in world3-events.js),
// `asks` (the x's where it asks something of him), `busy` ({x, r} kept clear of
// hidden friends and drawings), `finished(grid)` (floors it leaves behind),
// `crosses(obstacle)` (true if it is the way over that one),
// `reaches(cy, col)` (true if it throws him past there) and
// `check(room, solidAt, note)`.
import { GROUND, H, WALL_CHAR } from './parts.js?v=144';
import { spout } from './world2-parts.js?v=144';

// A hole with a half-cut tree on the near lip. It groans when he comes, falls
// across, and is the bridge. Any width: nobody is asked to jump the wide ones.
// `near` is how far off he is when it goes. With `sticks` it stops half way and
// hangs there, and comes down the rest of the way when he walks up to it.
// `sticks: 'saw'` is a whole tree, and it stays up until the machine has been at it.
export const timber = (c0, c1, near = 7, sticks = false) => ({
  kind: 'timber', c0, c1,
  stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  pit: { c0, c1, backX: c0 - 3 },
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: sticks === 'saw' ? 'fell' : null, tree: true },
  blocksMachine: true,
  event: {
    type: 'timber', c0, c1, near, sticks,
    asks: [c0 - near, c0],
    busy: { x: (c0 + c1) / 2, r: (c1 - c0) / 2 + 5 },
    finished: (g) => { for (let c = c0; c <= c1; c++) g[H - 1 - (GROUND - 1)][c] = 'G'; },
    crosses: (o) => sticks !== 'saw' && !!o.tree && o.at === c0,
    check: (r, solidAt, note) => {
      for (let c = c0 - 4; c < c0; c++) if (!solidAt(c, GROUND - 1)) return note(`the big tree at x=${c0} needs four tiles of floor in front of it, and there is none at x=${c}`);
      if (!solidAt(c1 + 1, GROUND - 1)) note(`the big tree at x=${c0} falls on nothing at x=${c1 + 1}`);
    },
  },
});

// TREES IN THE WAY, for the machine to cut. Each is a wall five high until the saw
// has been through it, and then it lies down out of the way behind the path.
export const stand = (...at) => { const xs = at.filter((x) => typeof x === 'number'), how = at.find((x) => typeof x === 'string'); return ({
  kind: 'stand', xs,
  stamp: (g) => { for (const x of xs) for (let cy = GROUND; cy < GROUND + 5; cy++) g[H - 1 - cy][x] = WALL_CHAR; },
  obstacle: { at: xs[0], kind: 'step', size: 5, clears: 'fell' },
  event: {
    type: 'stand', xs, how, asks: xs, busy: { x: (xs[0] + xs[xs.length - 1]) / 2, r: (xs[xs.length - 1] - xs[0]) / 2 + 5 },
    finished: (g) => { for (const x of xs) for (let cy = GROUND; cy < GROUND + 5; cy++) g[H - 1 - cy][x] = ' '; },
    check: (r, solidAt, note) => { for (const x of xs) if (!solidAt(x, GROUND - 1)) note(`the tree at x=${x} grows out of nothing`); },
  },
}); };

// THE CHIPPER. Logs go in at the top, and what comes out of the funnel is a
// fountain of chips strong enough to stand on. The burst lid's own rules
// (js/world2-parts.js) with wood in it.
export const chips = (x, to, cy = GROUND) => { const s = spout(x, to, cy); return { ...s, kind: 'chips', event: { ...s.event, wood: true } }; };

// THE LOG LORRY. The grab loads it as he comes, he jumps up on the logs, and it
// takes him along to `x1`. `x0` is where the middle of the load stands.
export const LORRY = { top: 1.9, hw: 3.4, speed: 6.5 };
export const lorry = (x0, x1) => ({
  kind: 'lorry', x0, x1,
  event: {
    type: 'lorry', x0, x1, asks: [x0 - 4, x0, ...Array.from({ length: Math.max(0, Math.floor((x1 - x0) / 9)) }, (_, k) => x0 + 9 * (k + 1))], busy: { x: x0, r: 7 },
    reaches: (cy, c) => c >= x0 - LORRY.hw && c <= x1 + LORRY.hw && cy >= GROUND && cy <= GROUND + LORRY.top + 3,
    check: (r, solidAt, note) => {
      for (let c = Math.floor(x0 - 5); c < x1 + 6; c++) {
        if (!solidAt(c, GROUND - 1)) return note(`the lorry at x=${x0} has no road at x=${c}`);
        for (let cy = GROUND; cy < GROUND + 5; cy++) if (solidAt(c, cy)) return note(`something at (${c}, ${cy}) is in the lorry's way`);
      }
    },
  },
});

// A row of thin trees behind the walking line. Run past the first and they come
// down one after another at his heels. Stop, and the rest wait for him. Nobody is
// ever stopped by one.
export const topple = (x, n, gap = 2.2, tall = 4.2, how) => ({
  kind: 'topple', x, n, gap,
  event: {
    type: 'topple', x, n, gap, tall, how,
    asks: [0, 0.5, 1].map((k) => x + k * (n - 1) * gap),
    busy: { x: x + (n - 1) * gap / 2 + 2, r: (n - 1) * gap / 2 + 5 },
    check: (r, solidAt, note) => {
      for (let c = Math.floor(x); c <= x + (n - 1) * gap; c++) if (!solidAt(c, GROUND - 1)) return note(`the row of trees at x=${x} has nothing to stand on at x=${c}`);
    },
  },
});

// A board on a log, and a tree beyond it (`tall`) that lands on the far end.
// Whoever is on the board, or in the air over it, goes up to the deck whose top is `top`, at x=`to`. Afterwards
// the tree is hauled back up, so there is always another go.
export const catapult = (x, to, top, tall = 6, how) => ({
  kind: 'catapult', x, to, top,
  event: {
    type: 'catapult', x, to, top, tall, how,
    asks: [x + 1, to],
    busy: { x: x + 5, r: 9 },
    reaches: (cy, c) => c >= x && c <= to && cy >= GROUND && cy <= top + 3,
    check: (r, solidAt, note) => {
      for (let c = x - 3; c < x + 14; c++) if (!solidAt(c, GROUND - 1)) return note(`the board at x=${x} needs flat floor, and there is none at x=${c}`);
      for (const c of [-1, 0, 1].map((k) => Math.floor(to) + k)) if (!solidAt(c, top - 1)) return note(`the board at x=${x} throws him at a deck that is not there (x=${c}, cy=${top - 1})`);
      for (let c = x; c < x + 3; c++) for (let cy = GROUND; cy < top + 4; cy++) if (solidAt(c, cy)) return note(`the board at x=${x} throws him into a ceiling at cy=${cy}`);
    },
  },
});

// A cliff too tall for any jump, and too tall to dig. The cherry picker takes
// him up and he steps out onto it. It is plain ground otherwise.
export const cliff = (c0, c1, h) => ({
  kind: 'cliff', c0, c1, h,
  stamp: (g) => { for (let cy = GROUND; cy < GROUND + h; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = '#'; },
  obstacle: { at: c0, kind: 'step', size: h, clears: 'rise' },
  lift: { c0, c1, top: GROUND + h },
});

// A big green treetop to go up through. It rustles, leaves come down, and
// somebody who lives in it leaves in a hurry.
export const crown = (x, y, r = 1.9, how) => ({
  kind: 'crown', x, y, r,
  event: { type: 'crown', x, y, r, how, asks: [x], busy: { x, r: r + 1 } },
});
