// EERI: World 2's own parts (water). Data only: node imports this to prove
// the rooms. A part's `event` may carry: `type` (the class in world2-events.js),
// `asks` (the x's where it asks something of him), `busy` ({x, r} kept clear of
// hidden friends and drawings), `finished(grid)` (floors it leaves behind),
// `crosses(obstacle)` (true if it is the way over that one) and
// `check(room, solidAt, note)`.
import { GROUND, H, chasm, deep } from './parts.js?v=135';

const cut = (g, cy0, cy1, c0, c1, ch) => { for (let cy = cy0; cy <= cy1; cy++) for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ch; };
const mid = (a, b, r) => ({ x: (a + b + 1) / 2, r: (b - a) / 2 + r });

// THE TRENCH THAT FILLS. A dry trench, three deep and too wide to jump, with a
// raft asleep on its floor. Once he is down there the pipe in its wall bursts,
// and the water brings the raft, and the raft brings him up and out.
export const fills = (c0, c1) => ({
  kind: 'fills', c0, c1, tunnel: { c0, c1, h: 3 },
  stamp: (g) => cut(g, 1, GROUND - 1, c0, c1, ' '),
  event: {
    type: 'fill', c0, c1, busy: mid(c0, c1, 2),
    asks: Array.from({ length: Math.ceil((c1 - c0) / 7) + 1 }, (_, k) => Math.min(c1, c0 + k * 7)),
    // for the prover it ends up level with the lips, bar where he goes in
    finished: (g) => cut(g, GROUND - 1, GROUND - 1, c0 + 2, c1, 'L'),
    check: (r, solidAt, note) => {
      for (let c = c0; c <= c1; c++) if (!solidAt(c, 0)) { note(`the trench at ${c0}…${c1} has no bed at x=${c}`); break; }
      if (!solidAt(c0 - 1, GROUND - 1) || !solidAt(c1 + 1, GROUND - 1)) note(`the trench at ${c0}…${c1} needs a lip on both sides`);
      if (c1 - c0 < 5) note(`the trench at ${c0}…${c1} can be jumped, so nobody would ever see it fill`);
      if (r.machines.some((m) => m.track[0] <= c1 && m.track[1] >= c0)) note(`a machine's track runs over the trench at ${c0}…${c1}`);
    },
  },
});

// THE BURST UNDER A LID. A round lid on a pipe that will not hold. Step on it
// and the water throws it, and him, up to `to`; it hangs there a while, sinks
// back, and is ready to do it again. `cy` is the floor the lid lies on.
export const spout = (x, to, cy = GROUND) => ({
  kind: 'spout', x, to, cy,
  event: {
    type: 'spout', x, to, cy, asks: [x], busy: { x, r: 3 },
    check: (r, solidAt, note) => {
      const c = Math.floor(x);
      if (!solidAt(c, cy - 1)) note(`the spout at x=${x} has no floor under it`);
      for (let k = cy; k <= to + 2; k++) for (const q of [c - 1, c, c + 1]) if (solidAt(q, k)) { note(`the spout at x=${x} would push him into something at (${q}, ${k})`); return; }
      if (!solidAt(c + 2, to - 1)) note(`the spout at x=${x} throws him up to nothing: put a deck at (${c + 2}, ${to - 1})`);
    },
  },
});

// THE WAVE. Run past `at` and the big pipe at `x0` bursts behind him. The wave
// comes along the floor with a door riding on it, picks him up, takes whatever
// is in the way with it, and puts him down at `x1`.
export const wave = (x0, at, x1, tank = false, how) => ({
  kind: 'wave', x0, at, x1,
  event: {
    type: 'wave', x0, at, x1, tank, how, busy: { x: x0, r: 4 },
    asks: Array.from({ length: Math.ceil((x1 - at) / 8) }, (_, k) => at + k * 8),
    check: (r, solidAt, note) => {
      if (x0 > at - 1) note(`the wave at x=${x0} has to start behind him, not at ${at}`);
      if (x1 > r.w - 4) note(`the wave from x=${x0} runs out of the room`);
      for (let c = Math.floor(x0); c <= x1 + 2; c++) for (let cy = GROUND; cy < GROUND + 5; cy++) if (solidAt(c, cy) && !(r.wall && c <= r.wall.c1)) { note(`the wave from x=${x0} runs into something at (${c}, ${cy})`); return; }
      if (r.pits.some((p) => p.c0 <= x1 + 2 && p.c1 >= x1 - 2)) note(`the wave from x=${x0} puts him down in a hole`);
    },
  },
});

// BATH DUCKS, under so much mud that nobody knows they are ducks. A pool too wide
// to jump, and the washer (js/washer.js) hoses them off from this side of it.
// Clean, they come up, and their backs are the way over. `backs`: [left column, top].
export const ducks = (c0, c1, backs, how) => ({
  kind: 'ducks', c0, c1, backs,
  stamp: (g) => cut(g, 0, GROUND - 1, c0, c1, ' '),
  pit: { c0, c1, backX: c0 - 3 }, blocksMachine: true,
  obstacle: { at: c0, kind: 'gap', size: c1 - c0 + 1, clears: 'wash', heads: backs.length },
  event: {
    type: 'Ducks', c0, c1, backs, how, asks: backs.map(([c]) => c + 1), busy: mid(c0, c1, 3),
    finished: (g) => { for (const [c, top] of backs) cut(g, top - 1, top - 1, c, c + 1, 'G'); },
    check: (room, solidAt, note) => {
      let x = c0, y = GROUND;
      for (const [c, top] of [...backs, [c1 + 1, GROUND]]) {
        if (top - y > 2) note(`the duck at x=${c} holds him ${top - y} higher than the one before`);
        if (c - x > 3) note(`it is ${c - x} tiles to the duck at x=${c}`);
        x = c + 2; y = top;
      }
    },
  },
});

// Deep water you can see. `deep` is the hole and the rule; this puts the blue in
// it, and a splash for whoever goes in.
export const pond = (c0, c1) => ({ ...deep(c0, c1), event: { type: 'pond', c0, c1 } });
// …and a hole with some of it lying in the bottom.
export const seep = (c0, c1) => ({ ...chasm(c0, c1), event: { type: 'pond', c0, c1, y: 1.7 } });
