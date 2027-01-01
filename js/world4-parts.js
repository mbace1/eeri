// EERI: World 4's own parts (the lights going out). Data only: node imports this to prove
// the rooms. A part's `event` may carry: `type` (the class in world4-events.js),
// `asks` (the x's where it asks something of him), `busy` ({x, r} kept clear of
// hidden friends and drawings), `finished(grid)` (floors it leaves behind),
// `crosses(obstacle)` (true if it is the way over that one) and
// `check(room, solidAt, note)`.
import { GROUND, H } from './parts.js?v=142';

const row = (g, cy, c0, c1, ch) => { for (let c = c0; c <= c1; c++) g[H - 1 - cy][c] = ch; };

// The level's own lamps, one every eight tiles, and the dark. `cut` is where he
// is when the power goes; `dark: true` starts without any. `eyes` are the x's
// where something looks back at him, and it is only ever a cone.
export const lights = ({ cut = null, dark = false, eyes = [] } = {}) => ({
  kind: 'lights', cut,
  event: { type: 'Lights', cut, dark, eyes, asks: cut === null ? [] : [cut] },
});

// The big red button. It is two tiles wide and one high and it stands in the
// way, so he jumps on it. `to` is the stretch of level that lights up;
// `chase` sets the dark running after him from behind.
export const button = (c, to = [0, 1e3], { cy = GROUND, chase = false, how } = {}) => ({
  kind: 'button', c0: c, c1: c + 1, cy,
  stamp: (g) => row(g, cy, c, c + 1, 'L'),
  event: {
    type: 'Button', c, cy, to, chase, how, asks: [c], busy: { x: c + 1, r: 3 },
    finished: (g) => row(g, cy, c, c + 1, ' '),
    check: (room, solidAt, note) => { if (!solidAt(c, cy - 1) || !solidAt(c + 1, cy - 1)) note(`the button at ${c} is standing on nothing`); },
  },
});

// A string of bulbs that come on as he goes by. When the last one is lit the
// lamps over `to` come on too. `up`: only for somebody who is at least that high.
export const bulbs = (c0, c1, y, to = null, up = 0, how) => ({
  kind: 'bulbs', c0, c1,
  event: { type: 'Bulbs', c0, c1, y, to, up, how, asks: [c0, c1] },
});

// The last ones: the gold bolt off the counter, big as a house, in bulbs.
export const sign = (x, y, r, at, to = null) => ({ kind: 'sign', x, event: { type: 'Bulbs', sign: { x, y, r }, at, to } });

// FLOWERS THAT ARE ASLEEP (js/picker.js's truck, the floodlight). Each is shut and
// hanging its head in the dark. Shine on it and it wakes, grows, opens, and its
// face is somewhere to stand. `heads`: [left column, the height it holds him at].
// With `h` they climb a cliff at c0, and he cannot run by underneath; without, c0 to c1 is a hole they fill.
export const garden = (c0, c1, heads, h = 0, how) => ({
  kind: 'garden', c0, c1, h, heads,
  stamp: (g) => { for (let cy = h ? GROUND : 0; cy < (h ? GROUND + h : GROUND); cy++) row(g, cy, c0, c1, h ? '#' : ' '); },
  ...(h ? {} : { pit: { c0, c1, backX: c0 - 3 }, blocksMachine: true }),
  obstacle: { at: c0, kind: h ? 'step' : 'gap', size: h || c1 - c0 + 1, clears: 'shine', heads: heads.length },
  event: {
    type: 'Garden', heads, how, climb: !!h, foot: h ? GROUND : 0, asks: heads.map(([c]) => c + 1), busy: { x: (heads[0][0] + c1) / 2, r: (c1 - heads[0][0]) / 2 + 3 },
    finished: (g) => { for (const [c, top] of heads) for (let cy = h ? GROUND : top - 1; cy < top; cy++) row(g, cy, c, c + 1, h ? 'L' : 'G'); },
    check: (room, solidAt, note) => {
      // from the lip, head to head, to the far side: no more than he can jump
      let x = h ? null : c0, y = GROUND;
      for (const [c, top] of [...heads, h ? [c0, GROUND + h] : [c1 + 1, GROUND]]) {
        if (top - y > 2) note(`the flower at x=${c} holds him ${top - y} higher than the one before`);
        if (x !== null && c - x > 3) note(`it is ${c - x} tiles to the flower at x=${c}`);
        x = c + 2; y = top;
      }
    },
  },
});
