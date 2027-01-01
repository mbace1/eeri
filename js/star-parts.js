// EERI: THE STAR RUN, for whoever wants something hard. In the second quiet place of every level lies a
// big button with a star on it. Jump on it and steps fold out over his head, for a little while: up they
// go, and at the end of them is the level's star. Whoever falls off is back on the grass, and may try again.
// Nobody has to. Nothing on the road needs it, and nothing up there can hurt him.
//
// Data only: node imports this to prove the rooms. What it looks like is js/star-events.js.
import { GROUND, H, REACH } from './parts.js?v=142';

// how the steps go about it, and how long they stay
export const MOVES = {
  still: { time: 20 },
  drop: { time: 26, hold: 1.3, back: 2.4 },               // falls away under him, and is back before long
  lift: { time: 22, up: 0.6, turn: 3.2 },                  // up and down, every other one the other way
  slide: { time: 22, side: 0.8, turn: 3.4 },               // to and fro
  beat: { time: 36, turn: 5.6, on: 0.74, tell: 0.27 },     // the odd ones and the even ones take turns, and each says so in good time
  spin: { time: 24, r: 0.62, turn: 3.8 },                  // round and round
};
export const PRESENT = 10;                                 // bolts for the purse, the first time
export const HW = { planks: 1.15, rings: 1.1, pies: 1.05, leaves: 1.0, clouds: 1.0, tyres: 0.95 };

// [across, up] from the button to every step: one for a level's wide quiet place, one for the short one
const WAYS = {
  right: [[3, 2.7], [6.2, 4.4], [3.1, 5.8], [6.2, 7.1], [9.4, 7.9], [12.4, 8.6]],
  left: [[-2.9, 1.9], [-6, 3.3], [-2.9, 4.7], [-6, 6.1], [-9.1, 7], [-12.2, 7.8]],
};

/** where step `k` is, `t` seconds into it: [x, y] */
export const stepAt = (d, k, t) => {
  const [x, y] = d.steps[k], m = MOVES[d.move], a = t * Math.PI * 2 / (m.turn || 1), s = k % 2 ? 1 : -1;
  if (d.move === 'lift') return [x, y + Math.sin(a) * m.up * s];
  if (d.move === 'slide') return [x + Math.sin(a) * m.side * s, y];
  if (d.move === 'spin') return [x + Math.cos(a + k * 2) * m.r, y + Math.sin(a + k * 2) * m.r];
  return [x, y];
};
/** is step `k` there to be stood on, on the beat? how near it is to going, 0 to 1, and how near to coming back */
export const beatAt = (k, t) => { const { turn, on, tell } = MOVES.beat, u = (t / turn + (k % 2 ? 0.5 : 0)) % 1; return [u < on, u < on ? Math.max(0, (u - on + tell) / tell) : 0, u < on ? 1 : (u - on) / (1 - on)]; };

/** `look` is what the steps are made of (js/star-events.js), `move` is one of MOVES, `way` one of WAYS */
export const starrun = (x, look, move, way) => {
  const steps = WAYS[way].map(([a, b]) => [x + a, GROUND + b]), end = steps[steps.length - 1], star = [end[0], end[1] + 1.25], hw = HW[look];
  return {
    kind: 'starrun', x,
    event: {
      type: 'Starrun', x, how: `${look} ${move}`, look, move, steps, star, asks: [], busy: null,
      check: (r, solidAt, note) => {
        const say = (m) => note(`the star run at x=${x}: ${m}`); if (!MOVES[move] || !hw) say(`no such steps: ${look} ${move}`);
        for (let c = Math.floor(x - 1); c <= x + 1; c++) if (!solidAt(c, GROUND - 1) || solidAt(c, GROUND)) say('its button needs flat ground');
        let [px, py] = [x, GROUND]; steps.forEach(([a, b], k) => {
          const gap = Math.abs(a - px) - hw - (k ? hw : 0); if (gap > REACH.gap - 1.4) say(`step ${k + 1} is ${gap.toFixed(1)} away`); if (k && b - py > REACH.jumpUp - 0.9) say(`step ${k + 1} is ${(b - py).toFixed(1)} up`); if (b + 2 > H) say(`step ${k + 1} is out of the picture`);
          for (let c = Math.floor(a - hw - 0.8); c <= a + hw + 0.8; c++) for (let cy = Math.floor(b - 1); cy <= b + 2; cy++) if (solidAt(c, cy)) { say(`step ${k + 1} is in something at ${c},${cy}`); return; }
          [px, py] = [a, b];
        });
      },
    },
  };
};
