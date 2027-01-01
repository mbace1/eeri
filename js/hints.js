// EERI: SOMETHING HERE CAN BE PLAYED WITH. (The owner, 2027-01-01: "when things can be interacted with, some animations or
// indicators help".) A good many things already had an arrow of their own; the rest just stood there. So one arrow, always the
// same white one with the orange edge, comes down over the next of those as he gets near, bobs, and is gone once he has been
// there. One at a time, and never again for something he has used.
import { arrowCard } from './gizmos.js?v=144';
import { GROUND } from './parts.js?v=144';

const G = GROUND, mid = (d) => (d.c0 + d.c1 + 1) / 2;
// where it points: [x, the height of the top of the thing]. Only what he has to get on, into, or bump
const AT = {
  Swing: (d) => [d.x, G + 3.0], Sheep: (d) => [(d.c0 + d.c1) / 2 + 0.3, G + 2.5], Hay: (d) => [d.x, d.cy + 2.1], Well: (d) => [d.x, G + 3.9], Cart: (d) => [d.x, G + 2.7], Horse: (d) => [d.x, G + 3.4],
  Seesaw: (d) => [d.x + 1, G + 2.0], Zip: (d) => [d.x0, d.y0 + 2.9], Balloon: (d) => [d.x0, G + 2.6], Bubble: (d) => [d.x, G + 3.2], Spout: (d) => [d.x, G + 2.3], Puffer: (d) => [d.x - 2, G + 2.2], Kiosk: (d) => [d.x, G + 4.6],
  Clock: (d) => [d.x - 2.5, G + 2.6], Moon: (d) => [d.x0, G + 3.6], Dominoes: (d) => [d.x, G + 3.3], DominoRow: (d) => [d.x, G + 3.3], Bales: (d) => [d.x1, G + 2.7], Runaway: (d) => [d.x - 1, d.cy + 2.6], CarWash: (d) => [d.x - 3.4, G + 2.6], Tower: (d) => [mid(d), null],
};
delete AT.Tower;
export class Hints {
  constructor(scene) { this.scene = scene; this.a = arrowCard(0.95, '#ffffff', '#e98a2f'); this.a.rotation.z = Math.PI; this.a.visible = false; this.a.name = 'hint'; scene.add(this.a); this.list = []; this.t = 0; this.k = 0; this.on = null; }
  setLevel(events) { this.list = events.map((e) => { const f = !e.arrow && AT[e.constructor.name], at = f && e.def && f(e.def); return at && at.every(Number.isFinite) ? { x: at[0], y: at[1], n: e.constructor.name, done: false } : null; }).filter(Boolean); this.on = null; this.k = 0; this.a.visible = false; }
  update(dt, who, quiet, still) {
    this.t += dt; for (const q of this.list) if (!q.done && who.some((p) => Math.abs(p.x - q.x) < 1.25 || p.x > q.x + 4)) q.done = true;
    const X = who[0].x, next = quiet ? null : this.list.filter((q) => !q.done && q.x > X - 2 && q.x < X + 11).sort((m, n) => m.x - n.x)[0] || null;
    if (next && next !== this.on && this.k < 0.05) this.on = next;
    this.k += ((next && next === this.on ? 1 : 0) - this.k) * Math.min(1, dt * 10); this.a.visible = !!this.on && this.k > 0.03; if (!this.a.visible) return;
    this.a.scale.setScalar(0.95 * this.k); this.a.position.set(this.on.x, this.on.y + 0.7 + (1 - this.k) * 1.2 + (still ? 0 : Math.abs(Math.sin(this.t * 3.4)) * 0.3), 0.9);
  }
  debug() { return { on: this.a.visible ? this.on.n : null, list: this.list }; }
}
