// EERI — the noise. Synthesised here, all of it, small and quiet. There is a box of recordings as well (assets/audio/kit.mp3:
// wood, skins, a xylophone, a cowbell, and every animal somebody in the orchestra), made to sit beside the band, and it
// rests while the band does (RECORDED, below).
//
// Everything routes through one master gain, so a mute is a mute and anything added later inherits it: `sfx` for the
// noises, `tunes` for the band (js/music.js), and one soft ceiling over both. Nothing connects to ctx.destination
// directly.
//
// The bed is a worksite: an engine that RISES when he is driving, because the machine is the loudest thing in the game
// and silence while it moves reads as broken.
import { KIT } from './audio-kit.js?v=141';
import { Music, file } from './music.js?v=141';

// five notes that are right over any of the tunes, in the key of each: what a row of bolts climbs up
// THE RECORDINGS REST, like the band they were made to sit beside: on their own they were too much (the owner). What is
// heard is the kit from before them, at the level it was tuned for. `?kit` or one word here brings them back.
export const RECORDED = false || /[?&]kit\b/.test(globalThis.location?.search || '');
const LEVEL = 0.8, WAS = 0.375;      // the master; and the old synth kit against it, which was tuned for 0.3
const KEY = { groundworks: 0, pipeworks: 2, farm: -3, grove: 5, nightshift: 0, yard: -5 }, FIVE = [0, 2, 4, 7, 9];

// Measured, not guessed: the loudest 120 ms of each sound, against the middle one. What is heard most often was also the
// loudest (a thunk, a new friend, a clap), and his own feet were not there at all. The kit itself is not touched.
const TRIM = { thunk: 0.75, friend: 0.68, clap: 0.7, crow: 0.62, toot: 0.8, horn: 0.8, boing: 0.72, neigh: 0.7, 'folk-moth': 0.62, 'folk-crab': 0.75, bleat: 0.78, moose: 0.82, clank: 0.85, splat: 0.85, engine: 0.78, step: 1.5, toss: 1.15, jump: 1.15, 'folk-drip': 1.3 };
const FREE = new Set(['bolt', 'step', 'jump', 'jump2']);      // a run of bolts is a tune: every note counts

export class AudioKit {
  constructor() {
    this.ctx = null; this.on = true;
    this._idle = null; this._idleGain = null; this._idleOsc = null; this.box = null; this.world = 'groundworks'; this.count = {}; this.near = {}; this.less = 1; this.music = new Music(this);
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = LEVEL;
      const top = this.ctx.createDynamicsCompressor(); top.threshold.value = -9; top.knee.value = 8; top.ratio.value = 8; top.attack.value = 0.003; top.release.value = 0.16;
      this.master.connect(top); top.connect(this.ctx.destination);
      this.sfx = this.ctx.createGain(); this.sfx.gain.value = this.on ? 1 : 0; this.sfx.connect(this.master); this.tunes = this.ctx.createGain(); this.tunes.gain.value = this.music.vol * this.music.level; this.tunes.connect(this.master);
      this.wall = this.ctx.createBiquadFilter(); this.wall.type = 'lowpass'; this.wall.Q.value = 0.4; this.wall.frequency.value = 18000; this.wall.connect(this.tunes);
      // what the oscillators make goes through something soft first, so that it sits next to the wood
      this.soft = this.ctx.createBiquadFilter(); this.soft.type = 'lowpass'; this.soft.frequency.value = RECORDED ? 2600 : 18000; this.soft.connect(this.sfx);
      if (RECORDED) this.fetch(file('kit')).then((b) => { this.box = b; }).catch(() => {});
      document.addEventListener('visibilitychange', () => { document.hidden ? this.ctx.suspend() : this.ctx.resume(); });
      const len = this.ctx.sampleRate * 0.5;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
    return true;
  }

  setOn(v) {
    this.on = v;
    if (this.sfx) this.sfx.gain.value = v ? 1 : 0;      // the noises only: the band has a switch of its own
  }

  /** a file, ready to play, and how far the decoder has pushed it along: every file starts with a click at 0.05 */
  async fetch(url) {
    const r = await fetch(url); if (!r.ok) throw new Error(url);
    const data = await this.ctx.decodeAudioData(await r.arrayBuffer()), d = data.getChannelData(0); let at = 0, top = 0;
    for (let i = 0; i < data.sampleRate * 0.18; i++) if (Math.abs(d[i]) > top) { top = Math.abs(d[i]); at = i; }
    return { data, lead: top > 0.2 ? at / data.sampleRate - 0.05 : 0 };
  }

  /** one thing out of the toy box. False if it is not there: then the old way will do. */
  _hit(name, { rate = 1, gain = 1, wild = 0.03, wait = 0 } = {}) {
    if (!this.on) return true;
    if (!this.ensure()) return false;
    const c = this.ctx; this.count[name] = (this.count[name] || 0) + 1; let less = 1;
    // a row coming down is a ripple and not a wall: two of the same at once are one, and the next ones stand back
    if (!FREE.has(name)) { const q = this.near[name] ||= { at: -9, n: 0 }, t = c.currentTime + wait, gap = Math.max(0, t - q.at); if (gap < 0.04) return true; q.n = Math.max(0, q.n - gap * 3) + 1; q.at = t; less = Math.max(0.45, 1 / (1 + 0.22 * (q.n - 1))); }
    const k = KIT[name]; if (!k || !this.box) { this.less = less; queueMicrotask(() => { this.less = 1; }); return false; }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.box.data; s.playbackRate.value = rate * (1 + (Math.random() - 0.5) * 2 * wild);
    g.gain.value = k[2] * (TRIM[name] ?? 1) * gain * less; s.connect(g); g.connect(this.sfx); s.start(c.currentTime + wait, this.box.lead + 0.2 + k[0], k[1]); return true;
  }

  _blip(freq, dur, type = 'square', peak = 0.25, slide = 0) {
    if (!this.on || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak * WAS * this.less, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.soft);
    o.start(t); o.stop(t + dur + 0.02);
  }

  _noise(dur, peak = 0.2, freq = 900, q = 1) {
    if (!this.on || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peak * WAS * this.less, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx);
    s.start(t); s.stop(t + dur);
  }

  // ---- the events ---------------------------------------------------------
  jump() { if (this._hit(Math.random() < 0.5 ? 'jump' : 'jump2')) return; this._blip(340, 0.16, 'square', 0.16, 2.0); }
  /** k 0…1: off a step, or from the top of something */
  land(k = 0.5) { if (this._hit('land', { gain: 0.6 + k * 0.9, rate: 1.12 - k * 0.3 })) { if (k > 0.75) this._hit('thunk', { gain: 0.35, rate: 0.9 }); return; } this._noise(0.1, 0.07 + 0.09 * k, 420, 1.2); }
  bolt(n) { if (this._hit('bolt', { rate: this._up(n), wild: 0 })) return; this._blip(660 * Math.pow(1.06, Math.min(n, 12)), 0.1, 'triangle', 0.2, 1.5); }
  mount() { if (this._hit('mount')) return; this._blip(180, 0.2, 'sawtooth', 0.2, 2.2); this._noise(0.18, 0.12, 700); }
  // the stomp: a flat metal thock, then the bounce going up after it
  stomp() { if (this._hit('stomp')) return; this._noise(0.08, 0.24, 320, 2); this._blip(240, 0.14, 'square', 0.18, 2.4); }
  // the machine says hello: two friendly toots. Waking up, and Ⓐ in the cab
  horn() { if (this._hit('horn')) return; this._blip(392, 0.13, 'triangle', 0.3); setTimeout(() => this._blip(523, 0.24, 'triangle', 0.3), 150); }
  // the train: two low notes on a reed, and a breath of steam for every puff
  beep() { if (this._hit('beep')) return; this._blip(330, 0.07, 'triangle', 0.13); setTimeout(() => this._blip(440, 0.1, 'triangle', 0.13), 110); }
  /** Two hands, one smack. */
  clap() { if (this._hit('clap')) return; this._noise(0.05, 0.3, 1900, 0.8); this._blip(880, 0.12, 'triangle', 0.14, 1.5); setTimeout(() => this._blip(1175, 0.16, 'triangle', 0.13, 1.2), 90); }
  sigh() { if (this._hit('sigh')) return; this._noise(0.4, 0.07, 500, 1.4); this._blip(200, 0.34, 'sine', 0.06, 0.7); }
  toot() { if (this._hit('toot')) return; for (const [f, at] of [[247, 0], [330, 0], [247, 260], [330, 260]]) setTimeout(() => this._blip(f, at ? 0.5 : 0.16, 'triangle', 0.17, 0.98), at); this._noise(0.12, 0.07, 1400); }
  chuff(k = 1) { if (this._hit('chuff', { gain: 0.5 + 0.5 * k })) return; this._noise(0.09, 0.05 + 0.05 * k, 900); this._blip(95, 0.08, 'sine', 0.1 * k, 0.8); }
  // something silly comes out of the dirt: a slide up, higher every time
  found(n = 1) { if (this._hit('found')) return; this._blip(260 + n * 90, 0.2, 'triangle', 0.3, 2.2); setTimeout(() => this._blip(620 + n * 140, 0.16, 'square', 0.12), 130); }
  // somebody climbs out of a box: five little steps up, one per syllable
  friend() { if (this._hit('friend')) return; [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this._blip(f, 0.16, 'triangle', 0.24, 1.06), i * 85)); }
  gong() { if (this._hit('gong')) return; this._blip(196, 1.1, 'sine', 0.18, 0.99); this._blip(587, 0.8, 'triangle', 0.1, 0.99); this._noise(0.05, 0.14, 2200, 3); }
  toss() { if (this._hit('toss')) return; this._blip(260, 0.18, 'sine', 0.22, 2.6); this._noise(0.12, 0.08, 900); }
  // a bath duck: pressed, and let go again
  squeak(k = 1) { if (this._hit('squeak', { rate: 2 - k, gain: k })) return; this._blip(620 * (2 - k), 0.09, 'triangle', 0.2 * k, 1.5); setTimeout(() => this._blip(900 * (2 - k), 0.13, 'triangle', 0.16 * k, 0.72), 95); }
  baa(k = 1) { if (this._hit('baa', { rate: 2 - k })) return; for (let i = 0; i < 5; i++) setTimeout(() => this._blip((430 - i * 14) * (2 - k), 0.075, 'sawtooth', 0.075, 0.96), i * 62); }
  cluck() { if (this._hit('cluck')) return; [620, 540, 880].forEach((f, i) => setTimeout(() => this._blip(f, 0.06, 'square', 0.07, i === 2 ? 1.5 : 0.7), i * 85)); }
  /** the n-th note up, in the key of the tune that is playing */
  _up(n = 0) { const k = Math.min(Math.max(0, Math.round(n) || 0), 12); return 2 ** (((KEY[this.world] ?? 0) + FIVE[k % 5] + 12 * Math.floor(k / 5)) / 12) * this.music.pace; }
  /** something golden: the whole xylophone, and a bit of a shine */
  gold()    { if (!this._hit('golden', { wild: 0, rate: 2 ** ((KEY[this.world] ?? 0) / 12) * this.music.pace })) this.friend(); }
  splash(k = 1) { if (!this._hit('splash', { gain: k })) this._noise(0.4, 0.2 * k, 900, 0.6); }
  step()    { this._hit('step', { wild: 0.12 }); }
  hoot()    { if (!this._hit('hoot')) this.folk('owl'); }
  /** a small word from each of the folk (js/folk.js): [pitch, how long, shape, how loud, where it slides to, after] */
  folk(who) {
    if (this._hit('folk-' + who)) return;
    const V = { mole: [[300, 0.09, 'triangle', 0.13, 1.9, 0]], paint: [[210, 0.07, 'square', 0.06, 1.3, 0], [280, 0.08, 'square', 0.06, 0.8, 90]], mixer: [[392, 0.1, 'triangle', 0.12, 1, 0], [494, 0.14, 'triangle', 0.12, 1, 120]],
      frog: [[150, 0.09, 'sawtooth', 0.08, 1.5, 0], [190, 0.13, 'sawtooth', 0.08, 1.7, 110]], crab: [[1100, 0.03, 'square', 0.06, 1, 0], [1300, 0.03, 'square', 0.06, 1, 80]], drip: [[700, 0.08, 'sine', 0.14, 2, 0], [900, 0.08, 'sine', 0.12, 1.8, 100]],
      owl: [[370, 0.16, 'sine', 0.14, 0.9, 0], [330, 0.26, 'sine', 0.14, 0.85, 210]], beaver: [[240, 0.05, 'square', 0.07, 1, 0], [240, 0.05, 'square', 0.07, 1, 80], [320, 0.07, 'square', 0.07, 1, 160]], hedgehog: [[820, 0.06, 'triangle', 0.09, 1.3, 0], [760, 0.07, 'triangle', 0.09, 0.8, 90]],
      moth: [[980, 0.12, 'sine', 0.08, 1.2, 0]], bat: [[1250, 0.05, 'triangle', 0.08, 1.2, 0], [1400, 0.05, 'triangle', 0.08, 1.2, 70]], barrow: [[230, 0.06, 'square', 0.06, 1.4, 0], [180, 0.08, 'square', 0.06, 1.2, 90]], churn: [[170, 0.13, 'sine', 0.14, 2.1, 0]], crow: [[420, 0.09, 'sawtooth', 0.05, 0.8, 0], [380, 0.12, 'sawtooth', 0.05, 0.75, 130]], can: [[640, 0.09, 'sine', 0.13, 1.5, 0], [820, 0.09, 'sine', 0.1, 1.4, 100]], mower: [[130, 0.1, 'sawtooth', 0.06, 1.3, 0], [150, 0.16, 'sawtooth', 0.06, 1.2, 110]],
      forklift: [[440, 0.08, 'square', 0.06, 1, 0], [440, 0.08, 'square', 0.06, 1, 150]] }[who] || [];
    for (const [f, d, w, g, to, at] of V) setTimeout(() => this._blip(f, d, w, g, to), at);
  }
  oink(k = 0) { if (this._hit('oink')) return; for (const i of [0, 1]) setTimeout(() => { this._noise(0.11, 0.13, 520 + i * 160 + k * 90, 5); this._blip(150 + i * 45 + k * 25, 0.11, 'sawtooth', 0.09, 1.4); }, i * 150); }
  moo() { if (this._hit('moo')) return; this._blip(118, 0.7, 'sawtooth', 0.08, 1.35); this._blip(177, 0.65, 'triangle', 0.09, 1.3); }
  neigh() { if (this._hit('neigh')) return; for (let i = 0; i < 7; i++) setTimeout(() => this._blip(720 - i * 62 + (i % 2) * 70, 0.08, 'sawtooth', 0.05, 0.94), i * 62); }
  bleat() { if (this._hit('bleat')) return; for (let i = 0; i < 6; i++) setTimeout(() => this._blip(520 - i * 12, 0.07, 'sawtooth', 0.06, 1.05), i * 66); }
  quack() { if (this._hit('quack')) return; for (const i of [0, 1]) setTimeout(() => { this._blip(330 - i * 30, 0.12, 'sawtooth', 0.08, 0.7); this._noise(0.08, 0.05, 1200, 4); }, i * 170); }
  bark() { if (this._hit('bark')) return; for (const i of [0, 1]) setTimeout(() => { this._blip(300 + i * 40, 0.08, 'square', 0.06, 0.55); this._noise(0.06, 0.08, 900, 2); }, i * 150); }
  crow() { if (this._hit('crow')) return; [[520, 0.12], [660, 0.12], [780, 0.2], [700, 0.45]].forEach(([f, d], i) => setTimeout(() => this._blip(f, d, 'sawtooth', 0.06, i === 3 ? 0.6 : 1.1), [0, 130, 260, 460][i])); }
  moose() { if (this._hit('moose')) return; this._blip(150, 0.34, 'sawtooth', 0.09, 0.62); this._blip(226, 0.3, 'triangle', 0.09, 0.6); }
  snore() { if (this._hit('snore')) return; this._noise(0.5, 0.05, 210, 3); }
  growl() { if (this._hit('growl')) return; this._blip(120, 0.4, 'sawtooth', 0.07, 0.7); this._noise(0.35, 0.06, 260, 2); }
  yip(k = 0) { if (this._hit('yip')) return; [0, 1].forEach((i) => setTimeout(() => this._blip(620 + k * 90 + i * 180, 0.08, 'triangle', 0.13, 1.35), i * 95)); }
  boing() { if (this._hit('boing')) return; this._blip(170, 0.11, 'sine', 0.16, 1.7); }
  dismount() { if (this._hit('dismount')) return; this._blip(300, 0.16, 'square', 0.15, 0.6); }
  /** wood on wood, a knuckle on a door, a small bell: three that were asked for and never there */
  thock(k = 1) { if (!this._hit('step', { gain: 3 * k, rate: 0.8 })) this._noise(0.06, 0.16 * k, 500, 2); }
  knock() { if (!this._hit('snap', { gain: 0.7, rate: 0.8 })) this._noise(0.05, 0.12, 700, 2); }
  chime() { if (!this._hit('bolt', { rate: this._up(5), wild: 0 })) return [784, 988, 1175].forEach((f, i) => setTimeout(() => this._blip(f, 0.3, 'triangle', 0.14), i * 120)); this._hit('bolt', { rate: this._up(7), wild: 0, wait: 0.12 }); this._hit('bolt', { rate: this._up(10), wild: 0, wait: 0.24 }); }
  boom() { if (this._hit('boom')) return; this._noise(0.14, 0.09, 260, 3); }          // hydraulics working
  clank() { if (this._hit('clank')) return; this._noise(0.12, 0.2, 1500, 4); this._blip(210, 0.12, 'square', 0.12, 0.8); }  // chains take the load
  thunk() { if (this._hit('thunk')) return; this._noise(0.26, 0.3, 150, 1); this._blip(70, 0.34, 'sine', 0.24, 0.6); }      // the span seats
  // the hazard telegraph: a warning, distinct from everything friendly
  warn() { if (this._hit('warn')) return; this._blip(520, 0.09, 'square', 0.2); setTimeout(() => this._blip(520, 0.09, 'square', 0.2), 130); }
  splat() { if (this._hit('splat')) return; this._noise(0.3, 0.26, 220, 0.8); this._blip(120, 0.3, 'sawtooth', 0.16, 0.5); }

  // ---- the diesel bed -----------------------------------------------------
  idleStart() { this._started = true; }

  // load 0…1 — the engine works harder when the machine is moving, and is not there when he is not in one
  idleLoad(load, aboard = load > 0) {
    if (!this.on || !this.ctx) return;
    if (!this.box) return this.hum(load, aboard);
    if (!this._idle) {
      if (!aboard) return;
      const [at, long, loud] = KIT.engine, c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t0 = this.box.lead + 0.2 + at; this._loud = loud * TRIM.engine;
      s.buffer = this.box.data; s.loop = true; s.loopStart = t0 + 0.2; s.loopEnd = t0 + 0.2 + (long - 0.5); g.gain.value = 0; s.connect(g); g.connect(this.sfx); s.start(0, t0 + 0.2); this._idle = s; this._idleGain = g;
    }
    const t = this.ctx.currentTime; this._idle.playbackRate.setTargetAtTime(0.8 + load * 0.75, t, 0.15); this._idleGain.gain.setTargetAtTime(aboard ? this._loud * (0.45 + load * 0.55) : 0, t, aboard ? 0.15 : 0.25);
    if (!aboard && (this._rest = (this._rest || 0) + 1) > 120) { this.idleStop(); this._rest = 0; } else if (aboard) this._rest = 0;
  }

  // the old engine: a low saw behind a felt curtain. It used to go on whether he was in a machine or not
  hum(load, aboard) {
    if (!this._idle) {
      if (!aboard) return;
      const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 42; f.type = 'lowpass'; f.frequency.value = 180; g.gain.value = 0;
      o.connect(f); f.connect(g); g.connect(this.sfx); o.start(); this._idle = this._idleOsc = o; this._idleGain = g;
    }
    const t = this.ctx.currentTime; this._idleOsc.frequency.setTargetAtTime(42 + load * 26, t, 0.15); this._idleGain.gain.setTargetAtTime(aboard ? (0.1 + load * 0.06) * WAS : 0, t, 0.2);
    if (aboard) this._rest = 0; else if ((this._rest = (this._rest || 0) + 1) > 120) { this.idleStop(); this._rest = 0; }
  }

  idleStop() { if (!this._idle) return; const t = this.ctx.currentTime; this._idleGain.gain.setTargetAtTime(0, t, 0.1); this._idle.stop(t + 0.6); this._idle = null; }

  debug() { return { on: this.on, recorded: RECORDED, box: !!this.box, lead: this.box?.lead ?? null, state: this.ctx?.state ?? null, engine: !!this._idle, count: this.count, music: this.music.debug() }; }
}
