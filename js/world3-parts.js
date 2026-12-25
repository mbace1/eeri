// EERI: World 3's own parts (falling trees). Data only: node imports this to prove
// the rooms. A part's `event` may carry: `type` (the class in world3-events.js),
// `asks` (the x's where it asks something of him), `busy` ({x, r} kept clear of
// hidden friends and drawings), `finished(grid)` (floors it leaves behind),
// `crosses(obstacle)` (true if it is the way over that one),
// `reaches(cy, col)` (true if it throws him past there) and
// `check(room, solidAt, note)`.
import { GROUND, H } from './parts.js?v=74';

// A hole with a half-cut tree on the near lip. It groans when he comes, falls
// across, and is the bridge. Any width: nobody is asked to jump the wide ones.
// `near` is how far off he is when it goes. With `sticks` it stops half way and
// hangs there, and comes down the rest of the way when he walks up to it.
export const timber = (c0, c1, near = 7, sticks = false) => ({
  kind: 'timber', c0, c1,
  stamp: (g) => { for (let cy = 0; cy < GROUND; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ' '; },
  pit: { c0, c1, backX: c0 - 3 },
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: null, tree: true },
  blocksMachine: true,
  event: {
    type: 'timber', c0, c1, near, sticks,
    asks: [c0 - near, c0],
    busy: { x: (c0 + c1) / 2, r: (c1 - c0) / 2 + 5 },
    finished: (g) => { for (let c = c0; c <= c1; c++) g[H - 1 - (GROUND - 1)][c] = 'G'; },
    crosses: (o) => !!o.tree && o.at === c0,
    check: (r, solidAt, note) => {
      for (let c = c0 - 4; c < c0; c++) if (!solidAt(c, GROUND - 1)) return note(`the big tree at x=${c0} needs four tiles of floor in front of it, and there is none at x=${c}`);
      if (!solidAt(c1 + 1, GROUND - 1)) note(`the big tree at x=${c0} falls on nothing at x=${c1 + 1}`);
    },
  },
});

// A row of thin trees behind the walking line. Run past the first and they come
// down one after another at his heels. Stop, and the rest wait for him. Nobody is
// ever stopped by one.
export const topple = (x, n, gap = 2.2, tall = 4.2) => ({
  kind: 'topple', x, n, gap,
  event: {
    type: 'topple', x, n, gap, tall,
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
export const catapult = (x, to, top, tall = 6) => ({
  kind: 'catapult', x, to, top,
  event: {
    type: 'catapult', x, to, top, tall,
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
export const crown = (x, y, r = 1.9) => ({
  kind: 'crown', x, y, r,
  event: { type: 'crown', x, y, r, asks: [x], busy: { x, r: r + 1 } },
});
