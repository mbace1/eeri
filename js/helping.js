// EERI: HELP THAT CAN BE SEEN. Found by letting something play that jumps as badly as a six-year-old (2027-01-01): the same few
// holes took him six and ten times over, and in front of a machine's job he could stand for a minute with the machine asleep behind him.
//   THE BOARD   the third time the same hole has him, a piece of cardboard comes down over it, and stays. (The second time he already
//               jumps a bit further: js/kid.js.) Not where a machine is to build the bridge: that is the whole fun of it. (Only after six: nobody is to
//               stop playing at a hole. The bridge can be built all the same.)
//   THE ARROW   …there, and anywhere he stays too long at a job for a machine, an arrow shows which one. If it is out of the picture
//               the arrow stands at the edge and points back. The same for a
//               ladder he ran past, when he stands before the wall behind it. He never has to read anything, and nothing is done for him.
import * as THREE from 'three';
import { GROUND } from './parts.js?v=144';
import { craftBox, craftMat } from './craft.js?v=144';
import { arrowCard } from './gizmos.js?v=144';
const { PI, abs, sin, max, min } = Math, LONG = 14, FALL = 0.45;

export class Helping {
  constructor(scene, level, events) { this.scene = scene; this.level = level; this.events = events; this.boards = []; this.best = -1e9; this.still = 0; this.want = false; this.t = 0; level.helping = this; }

  /** the pump's water: no board, and no longer jump either (js/kid.js) */
  locked(pit) { const f = this.level.def.flooded; return !!f && !f.how && f.c0 === pit.c0; }
  /** the ducks in their bath: no board. But washing them is fiddly, so the longer jump stays, or he could be stuck there */
  bath(pit) { const f = this.level.def.flooded; return !!f?.how && f.c0 === pit.c0 || this.events.some((e) => e.constructor.name === 'Ducks' && e.def.c0 === pit.c0); }
  /** he fell in this one again (js/kid.js counts) */
  fell(pit, times) {
    if (times < 3) return;
    // the pump's water, and the ducks in their bath: that is the machine's work, and nobody walks over it (the owner, 2027-01-01)
    if (this.locked(pit) || this.bath(pit)) { this.want = true; return; }
    const span = this.events.find((e) => e.bridge && e.def.c0 === pit.c0 && !e.cleared); if (span && times < 6) { this.want = true; return; }
    if (this.boards.some((b) => b.c0 === pit.c0)) return;
    const w = pit.c1 - pit.c0 + 1, g = new THREE.Group(), card = craftMat('#d9a866', 'card'), edge = craftMat('#b98345', 'card'), tape = craftMat('#f4ead0', 'card');
    const box = (bw, h, d, m, x, y, z) => { const o = craftBox(bw, h, d, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
    box(w + 1.3, 0.16, 1.7, card, 0, -0.05, 0); box(w + 1.3, 0.05, 1.74, edge, 0, -0.1, 0);
    for (const s of [-1, 1]) box(0.5, 0.05, 1.9, tape, s * (w / 2 + 0.3), 0.04, 0);      // taped down at both ends
    g.name = 'board'; g.position.set((pit.c0 + pit.c1 + 1) / 2, GROUND + 7, 0); this.scene.add(g);
    const b = { c0: pit.c0, span, x: g.position.x, hw: w / 2, g, t: 0, down: false, overlaps(x, hw) { return this.down && abs(x - this.x) < this.hw + hw; }, top: () => GROUND };
    this.boards.push(b); this.level.platforms.push(b);
  }

  /** `w`: x, y, foot (walking about), exc, job (where its work is, or null), edge (the left side of the picture), audio, shake, reduced */
  update(dt, w) {
    this.t += dt;
    for (const b of this.boards) if (b.down) { if (b.span?.cleared) b.g.visible = false; } else { b.t += dt; const k = w.reduced ? 1 : min(1, b.t / FALL); b.g.position.y = GROUND + 7 * (1 - k * k) - (b.span ? 0.05 : 0); if (k === 1) { b.down = true; w.audio.thunk(); w.shake(0.35); } }
    if (w.x > this.best + 1.5 || w.x < this.best - 60) { this.best = w.x; this.still = 0; if (!this.sure(w)) this.want = false; } else if (w.foot) this.still += dt;
    if (!w.foot) { this.still = 0; this.want = false; }
    if (this.still > LONG && this.sure(w)) this.want = true;
    const lad = this.still > 9 && !this.want ? this.ladder(w) : null, on = (this.want && this.sure(w)) || !!lad; if (on && !this.arrow) { this.arrow = arrowCard(1.15, '#ff8a1c', '#7a3a0c'); this.arrow.name = 'back'; this.scene.add(this.arrow); }
    if (!this.arrow) return; this.arrow.visible = on; if (!on) return;
    const hop = w.reduced ? 0 : abs(sin(this.t * 4)) * 0.35, out = (lad ? lad.c + 0.5 : w.exc.x) < w.edge + 1.5;
    if (lad && !out) { this.arrow.rotation.z = 0; this.arrow.position.set(lad.c + 0.5, lad.cy0 + 2.4 + hop, 1.2); return; }      // up here
    this.arrow.rotation.z = out ? PI / 2 : PI; this.arrow.position.set(out ? w.edge + 1.6 - hop : w.exc.x, out ? GROUND + 3 : w.exc.y + (w.exc.h || 2.5) + 1.5 + hop, 1.2);
  }
  /** he ran past a ladder, and now there is a wall: which one? */
  ladder(w) {
    if (!w.foot) return null; let wall = false; for (let k = 0; k < 4; k++) wall ||= this.level.solidCell(Math.floor(w.x) + k, Math.floor(w.y + 0.5)); if (!wall) return null;
    return (this.level.def.ladders || []).filter((l) => l.c + 0.5 < w.x - 1 && l.c > w.x - 18 && l.cy0 < w.y + 1.5 && l.cy1 > w.y + 2).sort((a, b) => b.c - a.c)[0] || null;
  }
  /** is there a machine, and is its work still to be done, and is he past it? */
  sure(w) { return !!(w.exc && w.job && w.x > w.exc.x + 2 && w.x < w.job.x + 6); }
  debug() { return { boards: this.boards.map((b) => ({ c0: b.c0, down: b.down })), arrow: !!this.arrow?.visible, still: +this.still.toFixed(1), at: this.arrow ? +this.arrow.position.x.toFixed(1) : null }; }
}
