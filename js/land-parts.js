// EERI: THE LIE OF THE LAND, in any world. Data only: node imports this to prove
// the rooms (see js/world2-parts.js for what an `event` may carry). What stands in
// the set is js/land-events.js.
import { GROUND, H, WALL_CHAR } from './parts.js?v=135';

// ---- a hill ------------------------------------------------------------------
// Real slopes. `pts` is [[x, height], …] over the ground, joined by soft curves,
// so one part is a hill, a valley between two, or a long way down from a window.
// It is a floor that is not made of tiles (js/kid.js, the platform pass), and he
// runs up it and down it like any other ground.
export function rise(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let k = 1; k < pts.length; k++) {
    const [x1, h1] = pts[k], [x0, h0] = pts[k - 1];
    if (x > x1) continue;
    const u = (x - x0) / (x1 - x0); return h0 + (h1 - h0) * u * u * (3 - 2 * u);
  }
  return pts[pts.length - 1][1];
}
export const STEEP = 1.15;      // tiles up per tile along: any more and it is a wall with grass on

export const hill = (...pts) => {
  const x0 = pts[0][0], x1 = pts[pts.length - 1][0], tops = pts.filter(([, h], k) => k && k < pts.length - 1 && h >= pts[k - 1][1] && h > 0.5).map(([x]) => x);
  return {
    kind: 'hill', x0, x1, pts,
    // an end that is a drop is a cliff, and nobody walks into a hill
    stamp: (g) => { for (const [c, h] of [[Math.floor(x0), pts[0][1]], [Math.ceil(x1) - 1, pts[pts.length - 1][1]]]) for (let k = 0; k < Math.floor(h); k++) g[H - 1 - GROUND - k][c] = WALL_CHAR; },
    event: {
      type: 'Hill', x0, x1, pts, asks: [x0, ...tops],
      finished: (g) => { for (let c = Math.ceil(x0); c < x1; c++) for (let k = 0, n = Math.floor(rise(pts, c + 0.5) + 0.2); k < n; k++) g[H - 1 - GROUND - k][c] = 'G'; },
      check: (r, solidAt, note) => {
        for (let k = 1; k < pts.length; k++) {
          const s = Math.abs(pts[k][1] - pts[k - 1][1]) * 1.5 / (pts[k][0] - pts[k - 1][0]);
          if (s > STEEP) note(`the hill at x=${x0} is too steep between ${pts[k - 1][0]} and ${pts[k][0]} (${s.toFixed(2)})`);
        }
        for (let c = Math.floor(x0); c < x1; c++) if (!solidAt(c, GROUND - 1)) return note(`the hill at x=${x0} has a hole under it at x=${c}`);
        for (const q of r.robots) if (q.cy == null && q.c0 < x1 && q.c1 >= x0) note(`a robot patrols ${q.c0}…${q.c1}, inside the hill at x=${x0}`);
      },
    },
  };
};

/** Bolts along a hill, one tile over it. */
export const boltHill = (pts, c0, c1, up = 1.3, step = 1) => {
  const list = [];
  for (let c = c0; c <= c1; c += step) list.push([H - 1 - Math.floor(GROUND + rise(pts, c + 0.5) + up), c]);
  return { kind: 'bolts', list, bolts: list };
};

// ---- a room to go into -----------------------------------------------------------
// Walls, a roof and a front. The front is drawn over the whole of it until he is
// inside, and then it is not there: a card house with one side open, like a doll's.
// `way` in and out are the floors of the two doors (null: no door on that side).
// What is in it is put there by the room, with the same ledges and ladders as ever.
export const DOOR = 3;
export const indoors = (kind, c0, c1, top, { way = [GROUND, GROUND], tall = 0, up = null } = {}) => ({
  kind: 'indoors', c0, c1,
  stamp: (g) => {
    const wall = (c, door) => { for (let cy = GROUND; cy < top; cy++) if (door === null || cy < door || cy >= door + DOOR) g[H - 1 - cy][c] = WALL_CHAR; };
    wall(c0, way[0]); wall(c1, way[1]);
    for (let c = c0; c <= c1; c++) if (top < H) g[H - 1 - top][c] = WALL_CHAR;
  },
  event: {
    type: 'Indoors', kind, c0, c1, top, way, tall, up, asks: [c0, c1], busy: { x: (c0 + c1) / 2, r: (c1 - c0) / 2 + 2 },
    check: (r, solidAt, note) => {
      for (const [c, d, s] of [[c0, way[0], -1], [c1, way[1], 1]]) {
        if (d === null) continue;
        if (!solidAt(c, d - 1)) note(`the door of the ${kind} at x=${c} has no doorstep`);
        for (let k = 0; k < DOOR; k++) if (solidAt(c, d + k) || solidAt(c - s, d + k)) { note(`the door of the ${kind} at x=${c} is blocked`); break; }
      }
    },
  },
});
