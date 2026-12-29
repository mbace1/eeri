// EERI — the noise. All synth, no assets, same rule as every game here.
//
// Everything routes through one master gain, so a mute is a mute and
// anything added later inherits it. Nothing connects to ctx.destination
// directly.
//
// The bed is a worksite: a low diesel idle that RISES when you are driving,
// because the machine is the loudest thing in the game and silence while it
// moves reads as broken.

export class AudioKit {
  constructor() {
    this.ctx = null; this.on = true;
    this._idle = null; this._idleGain = null; this._idleOsc = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.3;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 0.5;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setOn(v) {
    this.on = v;
    if (this.master) this.master.gain.value = v ? 0.3 : 0;
  }

  _blip(freq, dur, type = 'square', peak = 0.25, slide = 0) {
    if (!this.on || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  _noise(dur, peak = 0.2, freq = 900, q = 1) {
    if (!this.on || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t); s.stop(t + dur);
  }

  // ---- the events ---------------------------------------------------------
  jump()    { this._blip(340, 0.16, 'square', 0.16, 2.0); }
  land()    { this._noise(0.1, 0.16, 420, 1.2); }
  bolt(n)   { this._blip(660 * Math.pow(1.06, Math.min(n, 12)), 0.1, 'triangle', 0.2, 1.5); }
  mount()   { this._blip(180, 0.2, 'sawtooth', 0.2, 2.2); this._noise(0.18, 0.12, 700); }
  // the stomp: a flat metal thock, then the bounce going up after it
  stomp()   { this._noise(0.08, 0.24, 320, 2); this._blip(240, 0.14, 'square', 0.18, 2.4); }
  // the machine says hello: two friendly toots. Waking up, and Ⓐ in the cab
  horn()    { this._blip(392, 0.13, 'triangle', 0.3); setTimeout(() => this._blip(523, 0.24, 'triangle', 0.3), 150); }
  // the train: two low notes on a reed, and a breath of steam for every puff
  beep()    { this._blip(330, 0.07, 'triangle', 0.13); setTimeout(() => this._blip(440, 0.1, 'triangle', 0.13), 110); }
  /** Two hands, one smack. */
  clap()    { this._noise(0.05, 0.3, 1900, 0.8); this._blip(880, 0.12, 'triangle', 0.14, 1.5); setTimeout(() => this._blip(1175, 0.16, 'triangle', 0.13, 1.2), 90); }
  sigh()    { this._noise(0.4, 0.07, 500, 1.4); this._blip(200, 0.34, 'sine', 0.06, 0.7); }
  toot()    { for (const [f, at] of [[247, 0], [330, 0], [247, 260], [330, 260]]) setTimeout(() => this._blip(f, at ? 0.5 : 0.16, 'triangle', 0.17, 0.98), at); this._noise(0.12, 0.07, 1400); }
  chuff(k = 1) { this._noise(0.09, 0.05 + 0.05 * k, 900); this._blip(95, 0.08, 'sine', 0.1 * k, 0.8); }
  // something silly comes out of the dirt: a slide up, higher every time
  found(n = 1) { this._blip(260 + n * 90, 0.2, 'triangle', 0.3, 2.2); setTimeout(() => this._blip(620 + n * 140, 0.16, 'square', 0.12), 130); }
  // somebody climbs out of a box: five little steps up, one per syllable
  friend()  { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this._blip(f, 0.16, 'triangle', 0.24, 1.06), i * 85)); }
  gong()    { this._blip(196, 1.1, 'sine', 0.3, 0.99); this._blip(587, 0.8, 'triangle', 0.16, 0.99); this._noise(0.05, 0.2, 2200, 3); }
  toss()    { this._blip(260, 0.18, 'sine', 0.22, 2.6); this._noise(0.12, 0.08, 900); }
  // a bath duck: pressed, and let go again
  squeak(k = 1) { this._blip(620 * (2 - k), 0.09, 'triangle', 0.2 * k, 1.5); setTimeout(() => this._blip(900 * (2 - k), 0.13, 'triangle', 0.16 * k, 0.72), 95); }
  baa(k = 1) { for (let i = 0; i < 5; i++) setTimeout(() => this._blip((430 - i * 14) * (2 - k), 0.075, 'sawtooth', 0.075, 0.96), i * 62); }
  cluck()   { [620, 540, 880].forEach((f, i) => setTimeout(() => this._blip(f, 0.06, 'square', 0.07, i === 2 ? 1.5 : 0.7), i * 85)); }
  /** a small word from each of the folk (js/folk.js): [pitch, how long, shape, how loud, where it slides to, after] */
  folk(who) {
    const V = { mole: [[300, 0.09, 'triangle', 0.13, 1.9, 0]], paint: [[210, 0.07, 'square', 0.06, 1.3, 0], [280, 0.08, 'square', 0.06, 0.8, 90]], mixer: [[392, 0.1, 'triangle', 0.12, 1, 0], [494, 0.14, 'triangle', 0.12, 1, 120]],
      frog: [[150, 0.09, 'sawtooth', 0.08, 1.5, 0], [190, 0.13, 'sawtooth', 0.08, 1.7, 110]], crab: [[1100, 0.03, 'square', 0.06, 1, 0], [1300, 0.03, 'square', 0.06, 1, 80]], drip: [[700, 0.08, 'sine', 0.14, 2, 0], [900, 0.08, 'sine', 0.12, 1.8, 100]],
      owl: [[370, 0.16, 'sine', 0.14, 0.9, 0], [330, 0.26, 'sine', 0.14, 0.85, 210]], beaver: [[240, 0.05, 'square', 0.07, 1, 0], [240, 0.05, 'square', 0.07, 1, 80], [320, 0.07, 'square', 0.07, 1, 160]], hedgehog: [[820, 0.06, 'triangle', 0.09, 1.3, 0], [760, 0.07, 'triangle', 0.09, 0.8, 90]],
      moth: [[980, 0.12, 'sine', 0.08, 1.2, 0]], bat: [[1250, 0.05, 'triangle', 0.08, 1.2, 0], [1400, 0.05, 'triangle', 0.08, 1.2, 70]], barrow: [[230, 0.06, 'square', 0.06, 1.4, 0], [180, 0.08, 'square', 0.06, 1.2, 90]], churn: [[170, 0.13, 'sine', 0.14, 2.1, 0]], crow: [[420, 0.09, 'sawtooth', 0.05, 0.8, 0], [380, 0.12, 'sawtooth', 0.05, 0.75, 130]], can: [[640, 0.09, 'sine', 0.13, 1.5, 0], [820, 0.09, 'sine', 0.1, 1.4, 100]], mower: [[130, 0.1, 'sawtooth', 0.06, 1.3, 0], [150, 0.16, 'sawtooth', 0.06, 1.2, 110]],
      forklift: [[440, 0.08, 'square', 0.06, 1, 0], [440, 0.08, 'square', 0.06, 1, 150]] }[who] || [];
    for (const [f, d, w, g, to, at] of V) setTimeout(() => this._blip(f, d, w, g, to), at);
  }
  oink(k = 0) { for (const i of [0, 1]) setTimeout(() => { this._noise(0.11, 0.13, 520 + i * 160 + k * 90, 5); this._blip(150 + i * 45 + k * 25, 0.11, 'sawtooth', 0.09, 1.4); }, i * 150); }
  moo()     { this._blip(118, 0.7, 'sawtooth', 0.08, 1.35); this._blip(177, 0.65, 'triangle', 0.09, 1.3); }
  neigh()   { for (let i = 0; i < 7; i++) setTimeout(() => this._blip(720 - i * 62 + (i % 2) * 70, 0.08, 'sawtooth', 0.05, 0.94), i * 62); }
  bleat()   { for (let i = 0; i < 6; i++) setTimeout(() => this._blip(520 - i * 12, 0.07, 'sawtooth', 0.06, 1.05), i * 66); }
  quack()   { for (const i of [0, 1]) setTimeout(() => { this._blip(330 - i * 30, 0.12, 'sawtooth', 0.08, 0.7); this._noise(0.08, 0.05, 1200, 4); }, i * 170); }
  bark()    { for (const i of [0, 1]) setTimeout(() => { this._blip(300 + i * 40, 0.08, 'square', 0.06, 0.55); this._noise(0.06, 0.08, 900, 2); }, i * 150); }
  crow()    { [[520, 0.12], [660, 0.12], [780, 0.2], [700, 0.45]].forEach(([f, d], i) => setTimeout(() => this._blip(f, d, 'sawtooth', 0.06, i === 3 ? 0.6 : 1.1), [0, 130, 260, 460][i])); }
  moose()   { this._blip(150, 0.34, 'sawtooth', 0.09, 0.62); this._blip(226, 0.3, 'triangle', 0.09, 0.6); }
  snore()   { this._noise(0.5, 0.05, 210, 3); }
  growl()   { this._blip(120, 0.4, 'sawtooth', 0.07, 0.7); this._noise(0.35, 0.06, 260, 2); }
  yip(k = 0) { [0, 1].forEach((i) => setTimeout(() => this._blip(620 + k * 90 + i * 180, 0.08, 'triangle', 0.13, 1.35), i * 95)); }
  boing()   { this._blip(170, 0.11, 'sine', 0.16, 1.7); }
  dismount(){ this._blip(300, 0.16, 'square', 0.15, 0.6); }
  boom()    { this._noise(0.14, 0.09, 260, 3); }          // hydraulics working
  clank()   { this._noise(0.12, 0.2, 1500, 4); this._blip(210, 0.12, 'square', 0.12, 0.8); }  // chains take the load
  thunk()   { this._noise(0.26, 0.3, 150, 1); this._blip(70, 0.34, 'sine', 0.24, 0.6); }      // the span seats
  // the hazard telegraph: a warning, distinct from everything friendly
  warn()    { this._blip(520, 0.09, 'square', 0.2); setTimeout(() => this._blip(520, 0.09, 'square', 0.2), 130); }
  splat()   { this._noise(0.3, 0.26, 220, 0.8); this._blip(120, 0.3, 'sawtooth', 0.16, 0.5); }

  // ---- the diesel bed -----------------------------------------------------
  idleStart() {
    if (!this.on || !this.ensure() || this._idle) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = 42;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 180;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.6);
    o.connect(f); f.connect(g); g.connect(this.master);
    o.start(t);
    this._idle = o; this._idleGain = g; this._idleOsc = o;
  }

  // load 0…1 — the engine works harder when the machine is moving
  idleLoad(load) {
    if (!this._idle) return;
    const t = this.ctx.currentTime;
    this._idleOsc.frequency.setTargetAtTime(42 + load * 26, t, 0.15);
    this._idleGain.gain.setTargetAtTime(0.1 + load * 0.06, t, 0.2);
  }

  idleStop() {
    if (!this._idle) return;
    const t = this.ctx.currentTime;
    this._idleGain.gain.setTargetAtTime(0, t, 0.2);
    this._idle.stop(t + 1);
    this._idle = null;
  }
}
