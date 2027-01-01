// EERI — the cue: what to do, as a picture, where you do it.
//
// The prompt used to be a sentence in a pill at the bottom of the screen. The
// player is six and can ALMOST read (owner, 2026-12-23), and in an upright
// phone the sentence ran off both sides. So a cue is now, in this order:
//
//   1. the BUTTON, drawn as it is on the pad, and the pad's own button glows
//   2. a PICTURE of the thing you will do
//   3. one short word, for a kid who is just starting to read words
//
// …and it sits in a paper bubble ON the thing it is about. When that thing
// is off the side of the picture the bubble waits at that edge and points,
// so "the machine is back there" and "the dirt is over here" need no words
// at all. (art-src/interaction-readability, /onboarding, /machine-controls:
// one cue at a time, on the object, text as the fallback.)
//
// The words come from lang.js, `▼  KAIVA!` and so on; a glyph in the string
// is drawn as a button here and as itself in the Godot build, so both builds
// read one table. Five spaces in a string separate two halves of a cue.

import { BACK } from './back.js?v=135';
import { GLYPHS } from './glyphs.js?v=135';

const svg = (body) =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${body}</svg>`;

// The things Eeri does are already drawn in glyphs.js. These are the things
// the MACHINES do, in the same two-tone cut-paper register.
const PIC = {
  run: GLYPHS.right, jump: GLYPHS.jump, climb: GLYPHS.up, ride: GLYPHS.action,
  // a digger, side on
  machine: () => svg(`<rect x="2" y="16" width="13" height="5" rx="2.5"/>
    <path d="M3 10h6v-5h4v5l1 5H3z"/>
    <path d="M12 9 16 3l5 5-1 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M17 12h5l-1 4h-3z"/>`),
  // the bucket going into a heap
  dig: () => svg(`<g opacity="0.55"><path d="M9 21 13 12l4-2 5 11z"/></g>
    <path d="M2 5 9 3l5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M10 8h7l-1.5 6H11z"/>`),
  // a tree, and the saw that is going through the foot of it
  fell: () => svg(`<g transform="rotate(16 16 20)"><path d="M14.500 10h3v11h-3z"/><path d="M16 0 23 11H9z"/></g><circle cx="7" cy="17.500" r="4.600"/>
    <path d="M7 11.500v2M1 17.500h2M3 13l1.400 1.400M3 22l1.400-1.400M11 13l-1.400 1.400" stroke="currentColor" stroke-width="2"/>`),
  // the drum on a buckled sheet
  flatten: () => svg(`<g opacity="0.55"><path d="M12 21l2-6 2 3 2-5 2 4 2-2v6z"/></g>
    <circle cx="8" cy="14.5" r="6"/><path d="M8 14.5 5 5H1" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect x="1" y="20.6" width="22" height="1.8"/>`),
  // the ball and the bricks
  smash: () => svg(`<path d="M3 1 8.5 9" stroke="currentColor" stroke-width="1.8"/><circle cx="9.5" cy="12.5" r="4.6"/>
    <g opacity="0.55"><path d="M16 4h7v4h-7zM16 14h7v4h-7zM18 9h5v4h-5zM17 19h6v4h-6z"/></g>
    <path d="M14.5 7.5 16.5 6M15.2 12.5h2M14.5 17.5l2 1.5" stroke="currentColor" stroke-width="1.6"/>`),
  // somebody in a basket, going up
  rise: () => svg(`<path d="M12 11h11l-1.500 9h-8z"/><circle cx="17.500" cy="6" r="3"/><path d="M14.500 11q3-3.500 6 0z"/>
    <path d="M6 22V4M2 8l4-5 4 5" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"/>`),
  // a lamp, and what is in front of it
  shine: () => svg(`<path d="M9 8.500 23 2v20L9 15.500z" opacity="0.45"/><rect x="1" y="9.500" width="5" height="5" rx="1"/><path d="M5 7h4.500v10H5z"/>`),
  // a nozzle, and what comes out of it
  hose: () => svg(`<path d="M1 9h7l2-1.500v9L8 15H1z"/><path d="M12 12q6-5 11-3M12 12h10M12 13q6 2 9 6" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-dasharray="4 2.500"/>`),
  // water going up a pipe
  pump: () => svg(`<g opacity="0.55"><path d="M1 17q3-3 5.500 0t5.500 0 5.500 0 5.500 0v6H1z"/></g>
    <path d="M9 21V5h9" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M19 8q3 4 0 5-3-1 0-5z"/>`),
  // a spout, and a heap of grain under it
  pour: () => svg(`<path d="M1 5h11l4 3v3h-4l-2-2H1z"/><path d="M14 12v5" stroke="currentColor" stroke-width="3" stroke-dasharray="2 1.500"/><path d="M4 23q10-10 19 0z" opacity="0.55"/>`),
  // a hook and a girder
  lift: () => svg(`<path d="M12 1v5a2.500 2.500 0 1 1-2.500 2.500" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M12 11 4 16M12 11l8 5" stroke="currentColor" stroke-width="1.4"/><path d="M2 16h20v2H2zM2 20h20v2H2zM5 18h2v2H5zM11 18h2v2h-2zM17 18h2v2h-2z"/>`),
  flag: () => svg('<rect x="4" y="2" width="2.600" height="20" rx="1"/><path d="M7 3h14l-4 4.500 4 4.500H7z"/>'),
  pipe: () => svg(`<path d="M10 7h13v12H10z" opacity="0.55"/><ellipse cx="10" cy="13" rx="4" ry="8"/>
    <path d="M1 13h5M4 10l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2"/>`),
  // a star, up there
  star: () => svg('<path d="M12 2.200l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800-6.100-3.400-6.100 3.400 1.400-6.800L2.200 9.300l6.900-.800z"/>'),
  // somebody sitting down on a hill, going
  slide: () => svg('<path d="M1 8Q9 9 14 16q3 5 9 6H1z" opacity="0.55"/><circle cx="9" cy="3.500" r="2.800"/><path d="M8.500 6.500 9 11l6 2.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 8l5 4M22 7v5h-5" fill="none" stroke="currentColor" stroke-width="2"/>'),
  // a horn, and what comes out of it
  horn: () => svg('<path d="M2 9.500h5L16 4v16l-9-5.500H2z"/><path d="M18.500 8.500q2.500 3.500 0 7M21 6q4 6 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  // a balloon, and up
  float: () => svg('<path d="M9 2a7 7 0 0 1 7 7q0 4-4.500 7h-5Q2 13 2 9a7 7 0 0 1 7-7zM6.500 18h5v4h-5z"/><path d="M20 20V6M17 9.500 20 5l3 4.500" fill="none" stroke="currentColor" stroke-width="2.200"/>'),
  toss: () => svg('<circle cx="6" cy="17" r="4.500"/><path d="M8 9q6-7 11 1" fill="none" stroke="currentColor" stroke-width="2.200" stroke-dasharray="3 2"/><circle cx="19" cy="16" r="4.500" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="19" cy="16" r="1.600"/>'),
  // a flat hand
  wait: () => svg(`<path d="M6 11V5a1.500 1.500 0 0 1 3 0v5V3a1.500 1.500 0 0 1 3 0v7V4a1.500 1.500 0 0 1 3 0v7V6a1.500 1.500 0 0 1 3 0v9q0 7-6.500 7-4 0-6-4l-3-5q1.500-2 3.500 0z"/>`),
  out: () => svg('<path d="M3 9h10V4l9 8-9 8v-5H3z"/>'),
};

// which pictures a cue shows (one per half of its string), and which of the
// pad's own buttons lights up. `hold` is a button you keep down.
const SHOW = {
  foot:      { pic: ['run', 'jump'] },
  ladder:    { pic: ['climb'], call: ['tU'] },
  slide:     { pic: ['slide'], call: ['tD'], hold: true },
  flag:      { pic: ['flag'], call: ['tR'] },
  fetchBack: { pic: ['machine'], call: ['tL'] },
  fetchOn:   { pic: ['machine'], call: ['tR'] },
  wary:      { pic: ['wait'] },
  near:      { pic: ['ride'], call: ['tA'] },
  ride:      { pic: ['machine'], call: ['tR'] },
  back:      { pic: ['machine'], call: ['tL'] },
  dig:       { pic: ['dig'], call: ['tJ'] },
  fell:      { pic: ['fell'], call: ['tJ'] },
  flatten:   { pic: ['flatten'], call: ['tR'] },
  drain:     { pic: ['pump'], call: ['tJ'] },
  pour:      { pic: ['pour'], call: ['tJ'] },
  sling:     { pic: ['lift'], call: ['tJ'] },
  carry:     { pic: ['lift'], call: ['tR'] },
  seat:      { pic: ['lift'], call: ['tJ'] },
  rise:      { pic: ['rise'], call: ['tU'], hold: true },
  aimUp:     { pic: ['shine'], call: ['tU'], hold: true },
  aimDown:   { pic: ['shine'], call: ['tD'], hold: true },
  hoseUp:    { pic: ['hose'], call: ['tU'], hold: true },
  hoseDown:  { pic: ['hose'], call: ['tD'], hold: true },
  toot:      { pic: ['horn'], call: ['tJ'] },
  stars:     { pic: ['star'], call: ['tJ'] },
  heave:     { pic: ['rise'], call: ['tJ'] },
  flutter:   { pic: ['float'], call: ['tJ'] },
  bubble:    { call: ['tL', 'tR', 'tJ'] },
  float:     { pic: ['float'], call: ['tJ'], hold: true },
  basket:    { pic: ['rise', 'machine'], call: ['tU', 'tR'] },
  smash:     { pic: ['smash'], call: ['tJ'] },
  hop:       { pic: ['run'], call: ['tA'] },
  out:       { pic: ['out'], call: ['tR'] },
  pipe:      { pic: ['pipe'], call: ['tA'] },
  toss:      { pic: ['toss'], call: ['tA'] },
};

// what is printed on the button he is holding. A PlayStation pad has no A on it
// (owner, 2026-12-27), so there it is the cross and the circle in their own colours
const FACE = { 'Ⓐ': 'A', 'Ⓑ': 'B' };
const PS = {
  'Ⓐ': '<svg viewBox="0 0 20 20" aria-label="✕"><path d="M4.500 4.500l11 11M15.500 4.500l-11 11" stroke="#8fb8ff" stroke-width="3" stroke-linecap="round"/></svg>',
  'Ⓑ': '<svg viewBox="0 0 20 20" aria-label="○"><circle cx="10" cy="10" r="6.500" fill="none" stroke="#ff8a7a" stroke-width="3"/></svg>',
};
let ps = false;

function markup(id, text) {
  const s = SHOW[id] || {};
  return text.split(/\s{4,}/).map((half, i) => {
    const keys = [...half.matchAll(/[◀▶▲▼ⒶⒷ]/g)].map((m) => m[0]);
    const word = half.replace(/[◀▶▲▼ⒶⒷ]/g, '').trim();
    const pic = PIC[s.pic?.[i]];
    return '<span class="half">'
      + keys.map((k) => `<b class="key ${FACE[k] ? 'btn' + (ps ? ' ps' : '') : 'dir'}${s.hold ? ' hold' : ''}">${(ps && PS[k]) || FACE[k] || k}</b>`).join('')
      + (pic ? `<i class="pic">${pic()}</i>` : '')
      + (word ? `<em>${word}</em>` : '') + '</span>';
  }).join(' ');
}

export class Cue {
  /** @param el the #hint element  @param words { id: string } from lang.js */
  constructor(el, words) {
    this.el = el; this.words = words;
    this.id = null; this.sx = 0; this.sy = 0; this.placed = false;
  }

  /** 'ps' when the pad in his hands is a PlayStation one. */
  setPad(kind) { const on = kind === 'ps'; if (on !== ps) { ps = on; this.id = null; } }

  /** Show one cue. `at` is a world point {x,y} to hang it on, or null to
   *  park it at the bottom of the picture. */
  set(id, at = null) {
    if (id !== this.id) {
      this.id = id;
      this.el.innerHTML = id ? markup(id, this.words[id] || '') : '';
      this.el.classList.toggle('empty', !id);
      const call = SHOW[id]?.call || [];
      for (const b of document.querySelectorAll('#touch button')) {
        b.classList.toggle('call', call.includes(b.id));
      }
      this.placed = false;
    }
    this.at = at;
  }

  /** Once a frame, after the camera has moved. `stage` is the picture's own
   *  rectangle on the page, `ndc` a scratch vector. */
  place(camera, stage, ndc, him = null) {
    const el = this.el, at = this.at;
    el.classList.toggle('at', !!at);
    if (!at) {
      for (const p of ['left', 'top', 'bottom']) el.style.removeProperty(p);
      el.classList.remove('off-l', 'off-r');
      return;
    }
    ndc.set(at.x, at.y, 0).project(camera); if (BACK.on) ndc.x *= -1;
    const wx = stage.left + (ndc.x + 1) / 2 * stage.width;
    const wy = stage.top + (1 - ndc.y) / 2 * stage.height;
    // how big it is: asked when it says something new, and now and then (asking makes the page lay itself out)
    const says = el.textContent; if (says !== this.says || ++this.age > 20 || !this.big?.[0]) { this.big = [el.offsetWidth, el.offsetHeight]; this.says = says; this.age = 0; }
    const [w, h] = this.big, m = 10;
    const lo = stage.left + w / 2 + m, hi = stage.right - w / 2 - m;
    let x = Math.max(lo, Math.min(hi, wx));
    // clear of the HUD at the top, and never down over the pad
    const y = Math.max(stage.top + 96 + h, Math.min(stage.bottom - m, wy));
    // and never over him: it steps to the side, and its tail goes on pointing
    if (him) {
      ndc.set(him.x, him.y + 0.9, 0).project(camera); if (BACK.on) ndc.x *= -1;
      const px = stage.left + (ndc.x + 1) / 2 * stage.width, py = stage.top + (1 - ndc.y) / 2 * stage.height, clear = w / 2 + 30;
      if (Math.abs(x - px) < clear && y > py - 44 && y - h < py + 44) { const s = px > (lo + hi) / 2 ? -1 : 1; x = Math.max(lo, Math.min(hi, px + s * (clear + 8))); }
    }
    el.classList.toggle('off-l', wx < stage.left - 4);
    el.classList.toggle('off-r', wx > stage.right + 4);
    // ease along with the camera, but land at once when it is a new cue
    const k = this.placed ? 0.35 : 1;
    this.sx += (x - this.sx) * k; this.sy += (y - this.sy) * k;
    this.placed = true;
    el.style.setProperty('left', `${this.sx.toFixed(1)}px`, 'important');
    el.style.setProperty('top', `${(this.sy - h).toFixed(1)}px`, 'important');
    el.style.setProperty('bottom', 'auto', 'important');
    // the tail stays under the thing even when the bubble cannot
    el.style.setProperty('--tail', `${Math.max(18, Math.min(w - 18, w / 2 + wx - x)).toFixed(0)}px`);
  }
}
