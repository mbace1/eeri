// EERI: World 4's own parts (the lights going out). Data only: node imports this to prove
// the rooms. A part's `event` may carry: `type` (the class in world4-events.js),
// `asks` (the x's where it asks something of him), `busy` ({x, r} kept clear of
// hidden friends and drawings), `finished(grid)` (floors it leaves behind),
// `crosses(obstacle)` (true if it is the way over that one) and
// `check(room, solidAt, note)`.
import { GROUND, H } from './parts.js?v=73';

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
export const button = (c, to = [0, 96], { cy = GROUND, chase = false } = {}) => ({
  kind: 'button', c0: c, c1: c + 1, cy,
  stamp: (g) => row(g, cy, c, c + 1, 'L'),
  event: {
    type: 'Button', c, cy, to, chase, asks: [c], busy: { x: c + 1, r: 3 },
    finished: (g) => row(g, cy, c, c + 1, ' '),
    check: (room, solidAt, note) => { if (!solidAt(c, cy - 1) || !solidAt(c + 1, cy - 1)) note(`the button at ${c} is standing on nothing`); },
  },
});

// A string of bulbs that come on as he goes by. When the last one is lit the
// lamps over `to` come on too. `up`: only for somebody who is at least that high.
export const bulbs = (c0, c1, y, to = null, up = 0) => ({
  kind: 'bulbs', c0, c1,
  event: { type: 'Bulbs', c0, c1, y, to, up, asks: [c0, c1] },
});

// The last ones: the gold bolt off the counter, big as a house, in bulbs.
export const sign = (x, y, r, at) => ({ kind: 'sign', x, event: { type: 'Bulbs', sign: { x, y, r }, at, to: null } });
