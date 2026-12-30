// EERI — the band. Every world has its tune, every level its own arrangement of it (who has the melody, and a little
// faster or slower), and what he is doing decides who plays:
//
//   bed    piano, bass, drums: always
//   lead   the tune. Goes quiet when he stands still for a while, and when there is trouble about; back when he goes on
//   drive  tuba, tambourine and brass: while he is in a machine
//   sneak  plucked strings and a bassoon on tiptoe: a robot is near
//
// Indoors, underground and on the other side of the set it all comes through a wall. The parts are the same length and
// start on the same beat, so any of them can come in anywhere (tools/band/, assets/audio/README.md).
//
// A tune is only fetched when somebody is about to hear it, and only the parts in use are kept, because a minute of
// sound is a lot of memory on an old tablet. If a file does not come that part is missing, and nothing else changes.
import { TUNES } from './audio-kit.js?v=125';

/** The music is resting (owner, 2026-12-29: "leave the new music out for now"). `true` here brings all of it back,
 *  the switch in the menu too. An address with ?music on it plays it anyway, to listen to it and to test it. */
export const PLAYS = false || /[?&]music\b/.test(globalThis.location?.search || '');

const TUNE = { groundworks: 'site', pipeworks: 'pipes', farm: 'farm', grove: 'forest', nightshift: 'night', yard: 'yard' };
const PACE = [1, 0.972, 2 ** (1 / 12)];                                   // the three levels of a world
const LOUD = 0.62, HUSH = 0.35, IN = 0.35;                                // behind a menu; where a loop starts in its file (0.2 of click, then some run-in)
const REST = 4.5, OPEN = 18000;                                           // seconds of standing about before the tune sits down; no wall
// how loud each part is, and how long it takes to come and to go
const PART = { bed: [1, 0.3, 0.3], lead: [1, 0.35, 0.9], drive: [0.85, 0.25, 0.5], sneak: [0.9, 0.3, 0.8] };
export const file = (name) => new URL(`../assets/audio/${name}.mp3?v=125`, import.meta.url).href;

/** who plays, from what he is doing */
export const mix = ({ driving, near, idle, still }) => ({ bed: 1, lead: near && !driving ? 0.3 : still && idle > REST ? 0.12 : 1, drive: driving ? 1 : 0, sneak: near && !driving ? 1 : 0 });

export class Music {
  constructor(kit) { this.kit = kit; this.have = new Map(); this.now = null; this.name = null; this.lead = 1; this.pace = 1; this.level = 1; this.vol = PLAYS ? 1 : 0; this.want = mix({}); this.idle = 0; this.wall = 0; this.calm = 0; }

  /** Every frame. `world` and `n` (0, 1, 2: which level of it), and how things are with him. */
  at(dt, world, n, { driving = false, near = false, moving = true, behind = false, hushed = false } = {}) {
    const c = this.kit.ctx; if (!c || !PLAYS) return;
    const name = TUNE[world] || world, lead = name === 'title' ? 1 : n + 1, pace = name === 'title' ? 1 : PACE[n] || 1;
    if (name !== this.name || lead !== this.lead) { this.name = name; this.lead = lead; this.pace = pace; this.idle = 0; this.start(); }
    this.idle = moving || driving ? 0 : this.idle + dt;
    this.calm = near ? 1.6 : Math.max(0, this.calm - dt);                 // trouble is not over the moment it is a step further off
    const want = mix({ driving, near: this.calm > 0, idle: this.idle, still: name !== 'title' });
    for (const k in want) if (want[k] !== this.want[k]) { const up = want[k] > this.want[k]; this.want[k] = want[k]; this.now?.parts[k]?.g.gain.setTargetAtTime(this.gain(k), c.currentTime, PART[k][up ? 1 : 2]); }
    const level = hushed ? HUSH : 1, wall = behind ? 1 : 0;
    if (level !== this.level) { this.level = level; this.turn(0.12); }
    if (wall !== this.wall) { this.wall = wall; this.kit.wall.frequency.setTargetAtTime(wall ? 620 : OPEN, c.currentTime, wall ? 0.12 : 0.3); }
  }

  gain(k) { return LOUD * PART[k][0] * this.want[k]; }
  turn(slow) { const c = this.kit.ctx; if (c) this.kit.tunes.gain.setTargetAtTime(this.vol * this.level, c.currentTime, slow); }
  /** the switch in the menu */
  set(v) { this.vol = v && PLAYS ? 1 : 0; this.turn(0.05); if (v && this.kit.ctx && this.name && !this.now) this.start(); }

  part(f) {
    if (!this.have.has(f)) this.have.set(f, this.kit.fetch(file(f)).catch(() => { this.have.delete(f); return null; }));
    return this.have.get(f);
  }

  stop(slow = 0.35) {
    const n = this.now, c = this.kit.ctx; this.now = null; if (!n) return;
    for (const v of Object.values(n.parts)) { v.g.gain.setTargetAtTime(0, c.currentTime, slow); v.s.stop(c.currentTime + slow * 6); }
  }

  async start() {
    this.stop(); const { name, lead, pace, kit } = this, L = TUNES[name], c = kit.ctx; if (!L || !this.vol) return;
    const files = { bed: `${name}-bed`, lead: `${name}-lead${lead}`, ...(name === 'title' ? {} : { drive: `${name}-drive`, sneak: `${name}-sneak` }) };
    for (const f of this.have.keys()) if (!Object.values(files).includes(f)) this.have.delete(f);
    const me = this.now = { name, parts: {}, t0: 0, L };
    const join = (k, b) => {
      if (this.now !== me || !b) return;                                  // somebody has gone somewhere else meanwhile
      // the first one in starts the clock; whoever comes later comes in at the bar the others have got to
      const when = c.currentTime + 0.08; if (!me.t0) me.t0 = when;
      const s = c.createBufferSource(), g = c.createGain(), at = b.lead + IN; s.buffer = b.data; s.loop = true; s.loopStart = at; s.loopEnd = at + L; s.playbackRate.value = pace;
      const beat = b.lead + 0.45, into = ((when - me.t0) * pace) % L; let from = beat + into; if (from >= at + L) from -= L;
      g.gain.setValueAtTime(0, when); g.gain.setTargetAtTime(this.gain(k), when, into ? 0.4 : 0.01); s.connect(g); g.connect(kit.wall); s.start(when, from); me.parts[k] = { s, g };
    };
    const [bed, tune] = await Promise.all([this.part(files.bed), this.part(files.lead)]);
    join('bed', bed); join('lead', tune);
    for (const k of ['drive', 'sneak']) if (files[k] && this.now === me) join(k, await this.part(files[k]));
  }

  /** the end of a level: the band stands up, and the tune waits until they have sat down again */
  async clear() {
    if (!PLAYS) return this.kit.found(5);                                  // no band: the sound of finding something
    const c = this.kit.ctx; if (!c || !this.vol) return;
    try {
      this.jingle ||= this.kit.fetch(file('clear')); const q = await this.jingle, was = this.name + this.lead; this.stop(0.12);
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = q.data; g.gain.value = LOUD * 1.1; s.connect(g); g.connect(this.kit.tunes); s.start(c.currentTime + 0.1, q.lead + 0.2); this.played = (this.played || 0) + 1;
      s.onended = () => { if (this.name + this.lead === was && !this.now) this.start(); };
    } catch { this.jingle = null; }
  }

  debug() { return { name: this.name, lead: this.lead, pace: this.pace, parts: Object.keys(this.now?.parts || {}), want: { ...this.want }, level: this.level, vol: this.vol, wall: this.wall, kept: [...this.have.keys()], jingles: this.played || 0 }; }
}
