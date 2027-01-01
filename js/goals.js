// EERI: ONE THING TO DO, PER LEVEL. (The owner, 2027-01-01: "actions need clear goals".) Every level already had one big
// thing in it, and nobody had told him. So: a card with a picture as he sets off, the same picture small in the corner
// with a dot for every part of it, the picture again over the very place, and a fuss when it is done.
// It is never in the way: a level ends at its flag, done or not, and nobody says a word about what he left.
import * as THREE from 'three';
import { GROUND } from './parts.js?v=138';

const INK = '#2a2018', { min, max, abs, sin } = Math;
const P = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const R = (x, y, w, h, f, r = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="4"/>`;
const C = (x, y, r, f, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const E = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="4"/>`;
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${INK}"/>`;
const star = (x, y, r, f, w = 4) => P(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.48 : r; return `${k ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + sin(a) * q).toFixed(1)}`; }).join('') + 'Z', f, w);
const nest = `<g transform="translate(63 0) scale(0.38)">${R(18, 46, 64, 46, '#ffe2a0')}${P('M6 52L50 10L94 52Z', '#e2503f', 7)}${P('M38 92V66H62V92Z', '#4a372b')}</g>`;
const sea = P('M4 74Q16 64 27 74T50 74T73 74T96 74V94H4Z', '#3fa7e0');
const grass = P('M4 82H96V95H4Z', '#6fb04a');
/** A picture each, on a hundred by a hundred. Big flat shapes: it is also shown the size of a thumbnail. */
const PIC = {
  house: R(22, 44, 56, 42, '#ffe2a0') + P('M12 48L50 14L88 48Z', '#e2503f') + R(42, 60, 17, 26, '#3f8fd0') + P('M76 8L92 24L86 30L70 14Z', '#c0c8d0') + L('M78 22L64 36', '#a8763f', 7),
  marble: L('M8 22L44 34L16 52L52 64', '#a8763f', 9) + C(24, 15, 9, '#e2503f') + R(56, 46, 36, 42, '#ffb01f', 5) + star(74, 67, 13, '#fff6e0') + P('M40 92H92V84H40Z', '#a8763f'),
  bridge: P('M4 58H24V94H4Z', '#a8763f') + P('M76 58H96V94H76Z', '#a8763f') + R(14, 44, 72, 15, '#ff8a2f') + L('M22 52L32 48L42 54L52 48L62 54L72 48L80 54', INK, 3) + L('M50 6V28', INK, 5) + P('M42 28H58L50 42Z', '#ffd64a'),
  whale: sea + P('M14 62Q16 32 48 32Q78 32 80 56Q92 54 92 38L97 48Q98 66 80 74H26Q14 74 14 62Z', '#3f74c8') + eye(30, 54) + L('M44 28Q44 12 32 14M44 28Q44 12 58 14', '#8fd6ff', 6),
  ducks: sea + P('M24 66Q18 44 44 52Q40 24 60 24Q80 26 74 48Q92 50 84 72H34Q26 72 24 66Z', '#ffd64a') + P('M76 34L94 38L77 44Z', '#ff8a2f') + eye(65, 36) + C(20, 22, 8, '#e8f8ff', 3) + C(34, 12, 5, '#e8f8ff', 3) + C(12, 42, 5, '#e8f8ff', 3),
  sub: `<rect x="3" y="8" width="94" height="86" rx="12" fill="#3fa7e0"/>` + R(16, 42, 62, 34, '#ffd64a', 17) + R(38, 26, 20, 17, '#ffd64a') + L('M50 26V14H62', INK, 5) + C(34, 59, 8, '#dff4ff') + C(56, 59, 8, '#dff4ff') + P('M78 50L92 42V76L78 68Z', '#e2503f'),
  seed: grass + P('M46 82V54H54V82Z', '#a8763f') + C(50, 38, 25, '#5fae3f') + C(40, 33, 5, '#ffd64a', 3) + C(60, 40, 5, '#ffd64a', 3) + C(48, 50, 5, '#ffd64a', 3) + P('M84 30Q70 12 84 4Q96 14 84 30Z', '#8cc152', 3),
  bug: grass + [22, 38, 54].map((x, k) => C(x, k % 2 ? 62 : 68, 15, k % 2 ? '#8cc152' : '#ffd64a')).join('') + C(74, 54, 18, '#8cc152') + eye(70, 50) + eye(81, 50) + L('M69 60Q75 66 82 60', INK, 3) + L('M68 38L62 26M80 37L86 25', INK, 4),
  logs: P('M4 58H22V94H4Z', '#6fb04a') + P('M78 58H96V94H78Z', '#6fb04a') + [18, 34, 50, 66, 82].map((x) => C(x, 51, 9, '#c98a4a') + `<circle cx="${x}" cy="51" r="3.500" fill="none" stroke="${INK}" stroke-width="2"/>`).join('') + L('M50 4V22', INK, 5) + P('M42 22H58L50 36Z', '#ffd64a'),
  rockets: `<rect x="3" y="4" width="94" height="90" rx="12" fill="#2b3a78"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = k * Math.PI / 4; return L(`M${(50 + Math.cos(a) * 11).toFixed(1)} ${(36 + sin(a) * 11).toFixed(1)}L${(50 + Math.cos(a) * 27).toFixed(1)} ${(36 + sin(a) * 27).toFixed(1)}`, ['#ffd64a', '#ff6f5f', '#7fe0c0', '#ff9ad0'][k % 4], 6); }).join('') + [18, 41, 64].map((x, k) => R(x, 72, 17, 18, ['#e2503f', '#ffb01f', '#3fa7e0'][k])).join(''),
  moon: `<rect x="3" y="4" width="94" height="90" rx="12" fill="#2b3a78"/>` + P('M58 14A36 36 0 1 0 84 70A30 30 0 1 1 58 14Z', '#ffe08a') + star(70, 40, 13, '#ffd64a') + star(22, 20, 7, '#fff6e0', 3) + star(86, 18, 7, '#fff6e0', 3),
  zodiac: `<rect x="3" y="4" width="94" height="90" rx="12" fill="#2b3a78"/>` + L('M20 74L44 50L62 62L82 26', '#9fb4ff', 4) + star(20, 74, 12, '#ffd64a') + star(46, 50, 12, '#ffd64a') + star(82, 27, 15, '#ffd64a'),
  pig: grass + `<g transform="translate(-8 16) scale(0.84)">` + E(50, 54, 32, 27, '#ff9fb5') + P('M26 38L22 18L42 30Z', '#ff9fb5') + P('M74 38L78 18L58 30Z', '#ff9fb5') + E(50, 62, 13, 9, '#f0708f') + eye(45, 62) + eye(55, 62) + eye(36, 48) + eye(64, 48) + '</g>' + nest,
  goat: grass + `<g transform="translate(-8 16) scale(0.84)">` + P('M30 34Q16 30 20 12Q34 14 38 28ZM70 34Q84 30 80 12Q66 14 62 28Z', '#c9b28a') + P('M30 32Q50 20 70 32L64 66Q50 84 36 66Z', '#fff6e0') + P('M30 38L10 44L28 50ZM70 38L90 44L72 50Z', '#e8d6b8') + eye(41, 46) + eye(59, 46) + L('M44 66Q50 70 56 66', INK, 3) + L('M50 76V86', '#c9b28a', 8) + '</g>' + nest,
  cow: grass + `<g transform="translate(-8 16) scale(0.84)">` + P('M26 26Q50 16 74 26L72 60Q50 70 28 60Z', '#fff6e0') + P('M26 26Q42 20 46 24Q44 42 29 46Z', '#5a4638') + P('M26 30L8 34L24 44ZM74 30L92 34L76 44Z', '#5a4638') + E(50, 62, 25, 15, '#ffb0b8') + eye(42, 62) + eye(58, 62) + eye(39, 42) + eye(62, 42) + L('M30 22L24 10M70 22L76 10', '#c9b28a', 7) + '</g>' + nest,
  road: P('M34 10H66L94 94H6Z', '#6b7480') + L('M50 20V32M50 44V58M50 70V88', '#ffe08a', 6) + P('M72 30L90 24L96 44L80 50Z', '#ff8a2f'),
  boom: P('M50 4L60 24L82 14L76 36L98 44L78 56L88 78L64 70L54 94L42 72L18 82L26 58L4 48L26 38L16 16L40 24Z', '#ffb01f') + P('M40 72L43 30H57L60 72Z', '#d9604a') + L('M42 44H58M41 58H59', '#fff6e0', 5),
  tower: R(20, 64, 60, 26, '#ffe2a0') + R(26, 40, 48, 24, '#8fd0c0') + P('M20 42L50 18L80 42Z', '#e2503f') + R(44, 70, 14, 20, '#3f8fd0') + R(34, 47, 12, 11, '#fff6e0') + R(54, 47, 12, 11, '#fff6e0') + L('M50 2V12', INK, 5),
};

const one = (v) => [v ? 1 : 0, 1], first = (d) => d.c0;
/** per level: which event it is, its picture, how much of it is done ([so many, of so many]), and where to hang the picture */
export const GOALS = [
  { on: 'Raise', pic: 'house', got: (e) => [e.nails.filter((q) => q.d >= 3).length, e.nails.length], at: (d) => [d.x, 9.5] },
  { on: 'Marble', pic: 'marble', got: (e) => one(e.pop), at: (d) => [d.x - 1.5, 8.5] },
  { on: 'Bridge', pic: 'bridge', got: (e) => [e.done, 3], at: (d) => [first(d) + 2, 9] },
  { on: 'Whale', pic: 'whale', got: (e) => one(e.rides), at: (d) => [first(d) + 4, 9] },
  { on: 'Ducks', pic: 'ducks', got: (e) => [e.list.filter((q) => q.awake).length, e.list.length], at: (d) => [first(d) + 3.5, 9.8] },
  { on: 'Whale', pic: 'sub', got: (e) => one(e.rides), at: (d) => [first(d) + 4, 9] },
  { on: 'Seed', pic: 'seed', got: (e) => one(e.trees.length), at: (d) => [d.x + 2, d.y + 4.5] },
  { on: 'Moose', pic: 'bug', got: (e) => one(e.rides), at: (d) => [d.x, 8.5] },
  { on: 'Bridge', pic: 'logs', got: (e) => [e.done, 3], at: (d) => [first(d) + 2, 9] },
  { on: 'Fireworks', pic: 'rockets', got: (e) => [e.list.filter((q) => q.on).length, e.list.length], at: (d) => [d.x + 1, 9] },
  { on: 'Moon', pic: 'moon', got: (e) => one(e.rides), at: (d) => [d.x0, 9.5] },
  { on: 'Garden', pic: 'zodiac', got: (e) => [e.list.filter((q) => q.awake).length, e.list.length], at: (d) => [d.heads[0][0] + 1, 11.5] },
  { on: 'Piglets', pic: 'pig', got: (e) => [e.home, e.list.length], at: null },
  { on: 'Dog', pic: 'goat', got: (e) => one(e.in), at: null },
  { on: 'Herd', pic: 'cow', got: (e) => [e.home, e.list.length], at: null },
  { on: 'Road', pic: 'road', got: (e) => [e.rows, 3], at: (d) => [first(d) + 3, 8.5] },
  { on: 'Blast', pic: 'boom', got: (e) => [e.state === 'up' ? min(e.jumps, 2) : 3, 3], at: (d) => [d.x, 9] },
  { on: 'House', pic: 'tower', got: (e) => [e.done, 3], at: (d) => [d.c0 + 5, 9.5] },
];
export const picture = (k, size = 100) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${PIC[GOALS[k].pic]}</svg>`;

const seen = new Map();
/** the same picture on a round card, for the place itself */
export const goalSign = (k) => sign(k);
function sign(k) {
  if (seen.has(k)) return seen.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  g.fillStyle = INK; g.beginPath(); g.arc(128, 112, 110, 0, 7); g.moveTo(92, 206); g.lineTo(128, 254); g.lineTo(164, 206); g.fill(); g.fillStyle = '#ffd64a'; g.beginPath(); g.arc(128, 112, 101, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(128, 112, 88, 0, 7); g.fill();
  const i = new Image(); i.onload = () => { g.drawImage(i, 64, 48, 128, 128); t.needsUpdate = true; }; i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">${PIC[GOALS[k].pic]}</svg>`)}`;
  const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); seen.set(k, m); return m;
}

export class Goals {
  /** `o`: words(k), done(k) when it is, sound and paper for the fuss */
  constructor(scene, chip, o) {
    this.chip = chip; this.o = o; this.k = null; this.e = null; this.t = 0; this.state = 'off'; this.n = 0; this.up = 0;
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3).translate(0, 1.15, 0)); this.m.visible = false; this.m.renderOrder = 8; this.m.name = 'goal'; this.m.userData.noShadow = true; scene.add(this.m);
    const el = this.el = document.createElement('div'); el.id = 'goal'; el.setAttribute('role', 'status'); document.body.append(el);
  }
  setLevel(k, events) {
    const G = GOALS[k]; this.e = G ? events.find((e) => e.constructor.name === G.on) || null : null; this.k = this.e ? k : null; this.state = this.e ? 'wait' : 'off'; this.t = 0; this.up = 0; this.el.className = ''; this.m.visible = false; this.n = 0;
    if (!this.e) { this.chip.innerHTML = ''; return; }
    this.at = G.at?.(this.e.def) || null; if (this.at) { this.m.material = sign(k); this.x = this.at[0]; } this.draw();
  }
  card(text, won) { this.el.innerHTML = `<div class="slate${won ? ' won' : ''}">${picture(this.k)}<b></b></div>`; this.el.querySelector('b').textContent = text; this.el.className = 'on'; }
  draw() {
    const [n, of] = GOALS[this.k].got(this.e), all = n >= of; this.n = n; this.chip.classList.toggle('won', all);
    this.chip.innerHTML = picture(this.k, 34) + `<i aria-hidden="true">${Array.from({ length: of }, (_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</i>`; return all;
  }
  /** `busy`: something else is on the screen (the title, the menu, another card) */
  update(dt, x, busy, hide, still) {
    if (!this.e) return; this.t += dt; const s = this.state, at = this.at;
    if (s === 'wait') { if (busy) this.t = 0; else if (this.t > 0.5) { this.state = 'show'; this.t = 0; this.card(this.o.words(this.k), false); } }
    else if (s === 'show') { if (busy || this.t > 3.6) { this.state = 'on'; this.el.className = ''; } }
    else if (s === 'won' && !busy) { if (this.t > 0.7 && !this.el.className) { this.card(this.o.won(), true); this.t = 0.8; } else if (this.t > 3.4) { this.state = 'rest'; this.el.className = ''; } }
    else if (busy && this.el.className) { this.el.className = ''; this.state = s === 'won' ? 'rest' : s; }
    const n = GOALS[this.k].got(this.e)[0];
    if (n !== this.n) { const all = this.draw(); this.chip.classList.remove('hop'); void this.chip.offsetWidth; this.chip.classList.add('hop'); if (all && this.state !== 'won' && this.state !== 'rest') { this.state = 'won'; this.t = 0; this.el.className = ''; this.o.done(this.k); } }
    const want = at && !this.n && this.state !== 'won' && this.state !== 'rest' && !hide && abs(x - at[0]) < 17 && x < at[0] + 6; this.up += ((want ? 1 : 0) - this.up) * min(1, dt * 7); this.m.visible = !!at && this.up > 0.03;
    if (this.m.visible) { this.m.scale.setScalar(this.up); this.m.position.set(at[0], max(at[1], GROUND + 3) + (still ? 0 : sin(performance.now() / 420) * 0.12), -0.9); }
  }
  debug() { return { k: this.k, state: this.state, n: this.n, got: this.e && GOALS[this.k].got(this.e), card: this.el.className, text: this.el.textContent, sign: this.m.visible }; }
}
