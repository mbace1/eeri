// EERI — the in-game menu (owner direction, 2026-08-15):
//
// > *"we should also add a menu that can be accessed during the game.
// > attach it to the start and select buttons."*
//
// Both plates have already DRAWN a SELECT and a START pill — the DMG's pair
// and the arcade panel's — and neither did anything, which is worse than
// not drawing them: a control that is pictured and dead teaches the player
// that pictures are not controls.
//
// SELECT and START open the same menu. That is deliberate rather than lazy:
// on the original hardware they were two buttons because a cartridge needed
// somewhere to put a second idea, and a six-year-old should not have to
// remember which of two identical-looking pills is the one that helps.
//
// WHAT IT IS NOT: it is not a settings screen. Everything in it is a thing
// a child stuck in a room actually wants — carry on, start this bit again,
// go to a level, change the language, go home. No sliders, no toggles that
// need reading, and nothing that can put the game in a state you cannot get
// out of by pressing the same button again.
//
// THE PAUSE IS REAL. `paused()` gates the whole update half of the loop in
// main.js, not just input — a menu that leaves the world running is how you
// come back to find a robot standing on you.

import { PLAYS } from './music.js?v=138';
import { HAMMER } from './maker.js?v=138';
import { t, lang, LANGS, setLang, STRINGS, VERSION, costumeName } from './lang.js?v=138';

const CSS = `
#menu {
  position: fixed; inset: 0; z-index: 14; display: grid; place-items: center;
  background: rgba(12, 9, 6, 0.72);
  font-family: system-ui, sans-serif; -webkit-user-select: none; user-select: none;
}
#menu .card {
  box-sizing: border-box; width: min(94vw, 520px); max-height: 90vh; overflow-y: auto;
  background: #2b2118; border: 4px solid #14100c; border-radius: 16px;
  box-shadow: 0 10px 0 rgba(0,0,0,0.35); padding: 18px;
  display: grid; gap: 10px;
}
#menu h2 {
  margin: 0 0 2px; color: #ffb01f; text-align: center;
  font: 900 20px/1 system-ui, sans-serif; letter-spacing: 0.18em;
}
#menu button {
  min-height: 52px; padding: 12px 16px; width: 100%;
  border: 3px solid #14100c; border-radius: 12px;
  background: #f3e6cf; color: #2b2118;
  font: 800 17px/1 system-ui, sans-serif; letter-spacing: 0.06em;
  cursor: pointer; touch-action: manipulation;
}
#menu button.go { background: #ffb01f; }
#menu button:active { transform: translateY(2px); }
#menu button:focus-visible { outline: 4px solid #fff; outline-offset: 3px; }
#menu .rowlbl {
  color: #d9c9ab; font: 700 12px/1 system-ui, sans-serif;
  letter-spacing: 0.16em; text-align: center; margin-top: 4px;
}
#menu .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
#menu .grid.two { grid-template-columns: 1fr 1fr; }
#menuSound button[aria-pressed="true"] { background: #ffb01f; }
#menuSound button[aria-pressed="false"] { opacity: 0.75; text-decoration: line-through; }
#menu .grid button { min-height: 48px; font-size: 15px; letter-spacing: 0.02em; }
#menu .grid button[aria-current="true"] { background: #ffb01f; }
#menu [data-a="mine"] { display: flex; align-items: center; justify-content: center; gap: 12px; background: #8fd05a; color: #2a2018; } #menu [data-a="mine"] svg { width: 38px; height: 38px; } #menu [data-a="mine"] i { font-style: normal; opacity: 0.75; }
#menuOwn { grid-auto-flow: column; grid-auto-columns: 1fr; grid-template-columns: none; }
#menuOwn button { display: flex; gap: 6px; align-items: center; justify-content: center; padding: 0; }
#menuOwn svg { width: 26px; height: 26px; }
/* what they wear: every costume has a place here, and an empty place asks to be filled */
#menuDress { display: grid; gap: 8px; } #menuDress:empty { display: none; }
#menuDress .rack { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
#menuDress .rack > * { min-height: 0; aspect-ratio: 1; padding: 0; display: grid; place-items: center; background: #fff6e0; overflow: hidden; }
#menuDress .rack canvas { width: 92%; height: 92%; } #menuDress .rack svg { width: 66%; height: 66%; }
#menuDress .rack > * { position: relative; } #menuDress .rack button[aria-pressed="true"]:has(canvas)::after { content: '✕'; position: absolute; top: 3px; right: 3px; width: 19px; height: 19px; border-radius: 50%; background: #d8402a; color: #fff; font: 900 12px/19px system-ui, sans-serif; }
#menuDress .rack span { border: 3px dashed #6b5846; border-radius: 12px; background: none; color: #8d765f; font: 900 22px/1 system-ui, sans-serif; box-sizing: border-box; }
#menuDress .rack button[aria-pressed="true"], #menuDress .who button[aria-pressed="true"] { background: #ffb01f; }
#menuDress .who { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#menuDress p { margin: 0; text-align: center; color: #d9c9ab; font: 700 13px/1.2 system-ui, sans-serif; }
@media (max-width: 420px) { #menuDress .rack { grid-template-columns: repeat(5, 1fr); } }
/* THE MAP. Twelve numbers in a grid asked him to remember what 2-3 was. Each
   world is a strip of its own painting now, and each level a ticket on it: the
   number, its name, the golden bolts and the friends he has from there. */
#menuLevels { display: grid; gap: 8px; }
#menu .ver { margin: 2px 0 0; text-align: center; font: 800 12px/1 system-ui, sans-serif; color: #2b2118aa; }
#menuLevels .world { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; padding: 34px 7px 7px;
  border: 3px solid #14100c; border-radius: 12px; background-size: auto 210%; background-position: 30% 62%; }
#menuLevels button { min-height: 74px; padding: 7px 3px; display: grid; gap: 4px; justify-items: center; align-content: center; background: #fff6e0; position: relative; }
#menuLevels button[aria-current="true"] { background: #ffb01f; }
#menuLevels b { font-size: 19px; }
#menuLevels small { font: 800 10px/1.1 system-ui, sans-serif; letter-spacing: 0; overflow-wrap: anywhere; }
#menuLevels i { display: flex; gap: 2px; align-items: center; font: 900 13px/1 system-ui, sans-serif; }
#menuLevels .s { color: #2b211833; } #menuLevels .s.on { color: #b36b00; }
#menuLevels .t { color: #2b211833; margin-left: 3px; } #menuLevels .t.on { color: #1f6fb8; }
#menuLevels .door { grid-column: 1 / -1; min-height: 44px; display: flex; gap: 10px; align-items: center; justify-content: center; } #menuLevels .door:disabled { background: #fff6e0aa; } #menuLevels .door .t { margin: 0; font-size: 18px; } #menuLevels .door small { font-size: 13px; }
#menuLevels .p { width: 11px; height: 10px; border-radius: 3px; border: 2px solid #2b211844; box-sizing: border-box; }
#menuLevels .p.on { background: #46b7a8; border-color: #14100c; }
#menuLevels .d { font-size: 11px; line-height: 1; filter: grayscale(1); opacity: 0.22; } #menuLevels .d.on { filter: none; opacity: 1; }
#menuExtras { grid-template-columns: repeat(4, 1fr); }
#menuExtras button { position: relative; font-size: 18px; }
#menuLevels button.done::after, #menuExtras button.done::after { content: '✓'; position: absolute; top: -9px; right: -5px; width: 22px; height: 22px; display: grid; place-items: center;
  border-radius: 50%; background: #3f9b3a; color: #fff; border: 2px solid #14100c; font: 900 13px/1 system-ui, sans-serif; }
`;

let el = null;
let open = false;

export function menuOpen() { return open; }

// ---- driving it from a controller ---------------------------------------
// The menu is DOM, so the pad drives real focus rather than a parallel
// "selected index" — that way the keyboard, a screen reader and the pad all
// agree on what is highlighted, and the focus ring is the highlight.
function items() {
  return el ? [...el.querySelectorAll('button')] : [];
}

// By where things ARE: with a map in it the menu is a picture, and "down" from
// 1-2 has to be 2-2 rather than 1-3.
export function menuMove(dx, dy) {
  const list = items(); if (!list.length) return;
  const at = document.activeElement;
  if (!list.includes(at)) return list[0].focus();
  const mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const [x, y] = mid(at);
  let best = null, score = Infinity;
  for (const e of list) {
    const [ex, ey] = mid(e), on = (ex - x) * dx + (ey - y) * dy, off = Math.abs((ex - x) * dy) + Math.abs((ey - y) * dx);
    if (e === at || on < 8 || (dx && off > 20)) continue;
    const s = on * 3 + off;
    if (s < score) { score = s; best = e; }
  }
  best ||= dy ? list[dy > 0 ? 0 : list.length - 1] : null;
  best?.focus({ preventScroll: true });
  best?.scrollIntoView({ block: 'nearest' });
}

export function menuPick() {
  const a = document.activeElement;
  if (a && items().includes(a)) a.click();
}

/**
 * @param {object} api  what the menu is allowed to do — passed in rather
 *   than imported, so this module knows nothing about the game's internals
 *   and the game keeps one place where those verbs live.
 *   { levels: [{i, label}], current: () => number, goSite(i), restart(),
 *     home() }
 */
export function toggleMenu(api) { open ? closeMenu() : openMenu(api); }

export function closeMenu() {
  open = false;
  el?.remove();
  el = null;
}

export function openMenu(api) {
  if (open) return;
  open = true;

  if (!document.getElementById('menuCss')) {
    const style = document.createElement('style');
    style.id = 'menuCss';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  el = document.createElement('div');
  el.id = 'menu';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `
    <div class="card">
      <h2>${STRINGS.en.title.toUpperCase()}</h2>
      <button type="button" class="go" data-a="resume"></button>
      <button type="button" data-a="restart"></button>
      <button type="button" data-a="dress" aria-expanded="false"></button>
      <div id="menuDress"></div>
      <button type="button" data-a="mine"></button>
      <div class="rowlbl" data-l="own"></div>
      <div class="grid" id="menuOwn"></div>
      <div class="rowlbl" data-l="levels"></div>
      <div id="menuLevels"></div>
      <div class="rowlbl" data-l="extras"></div>
      <div class="grid" id="menuExtras"></div>
      <div class="rowlbl" data-l="lang"></div>
      <div class="grid" id="menuLangs"></div>
      <div class="grid${PLAYS ? ' two' : ''}" id="menuSound">${PLAYS ? '<button type="button" data-s="music"></button>' : ''}<button type="button" data-s="sound"></button></div>
      <button type="button" data-a="pad"></button>
      <button type="button" data-a="home"></button>
      <p class="ver">EERI ${VERSION}</p>
    </div>`;
  document.body.appendChild(el);

  // DRESSING UP (js/costumes.js). A tap puts it on, a tap on what is on takes it off.
  const rack = el.querySelector('#menuDress'); let who = 0;
  const hang = async (keep) => {
    const D = api.dress, own = D.own(), on = D.on(who), img = await D.img(); if (!el || !rack.isConnected) return; rack.innerHTML = '';
    if (D.two()) { const w = document.createElement('div'); w.className = 'who'; for (const [k, n] of ['Eeri', 'Ade'].entries()) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.who = k; b.setAttribute('aria-pressed', String(k === who)); b.addEventListener('click', () => { who = k; hang(`[data-who="${k}"]`); }); w.appendChild(b); } rack.appendChild(w); }
    const grid = document.createElement('div'); grid.className = 'rack'; rack.appendChild(grid);
    if (own.length) {                                             // …and as he is: the first place on the rack
      const b = document.createElement('button'); b.type = 'button'; b.dataset.dress = ''; b.setAttribute('aria-label', t('dressNone')); b.setAttribute('aria-pressed', String(!on));
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6V5a2 2 0 1 1 2-2M12 6 2 14q-1 2 1 2h18q2 0 1-2z" fill="none" stroke="#6b4a2f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.addEventListener('click', () => { D.put(who, null); hang('[data-dress=""]'); }); grid.appendChild(b);
    }
    for (const n of [...own, ...D.all.filter((q) => !own.includes(q))]) {
      if (!own.includes(n)) { const s = document.createElement('span'); s.textContent = '?'; s.setAttribute('aria-hidden', 'true'); grid.appendChild(s); continue; }
      const b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; b.dataset.dress = n; b.setAttribute('aria-label', costumeName(n)); b.setAttribute('aria-pressed', String(n === on)); c.width = c.height = 128; if (img) D.picture(c.getContext('2d'), img, n, 128); b.appendChild(c);
      b.addEventListener('click', () => { D.put(who, n === D.on(who) ? null : n); hang(`[data-dress="${n}"]`); }); grid.appendChild(b);
    }
    if (own.length < D.all.length) { const p = document.createElement('p'); p.textContent = t('dressAll'); rack.appendChild(p); }
    if (keep) rack.querySelector(keep)?.focus({ preventScroll: true });
  };

  const paint = () => {
    el.querySelector('[data-a="resume"]').textContent = t('mResume');
    el.querySelector('[data-a="restart"]').textContent = t('mRestart');
    el.querySelector('[data-a="home"]').textContent = t('mHome');
    el.querySelector('[data-a="dress"]').textContent = `${t('dress')}  ${api.dress ? api.dress.own().length : 0}/${api.dress?.all.length ?? 0}`; if (rack.childElementCount) hang();
    el.querySelector('[data-l="levels"]').textContent = t('mLevels');
    el.querySelector('[data-l="lang"]').textContent = t('mLang');
    el.querySelector('[data-l="extras"]').textContent = t('extras');
    el.querySelector('[data-a="pad"]').textContent = '🎮 ' + t('padHelp');
    el.querySelector('[data-l="own"]').textContent = t('own');
    for (const b of el.querySelectorAll('[data-s]')) { const on = api.sound?.is(b.dataset.s) ?? true; b.textContent = `${b.dataset.s === 'music' ? '♫' : '🔔'} ${t('m_' + b.dataset.s)}`; b.setAttribute('aria-pressed', String(on)); }
    for (const L of api.levels) {
      const b = el.querySelector(`#menuLevels [data-i="${L.i}"]`);
      if (b) { b.querySelector('small').textContent = L.name; b.setAttribute('aria-label', `${L.label} ${L.name} — ✦ ${L.gold.length}/3 — ★ ${L.star ? 1 : 0}/1 — ${t('friends')} ${L.friends.length}/3${L.done ? ` — 🐾 ${L.pups.length}/3` : ''}`); }
    }
    for (const o of api.secrets?.list || []) { const b = el.querySelector(`[data-secret="${o.w}"]`); if (b) { b.setAttribute('aria-label', `${t('secret')} — ★ ${o.stars}/3`); const n = b.querySelector('small'); if (n) n.textContent = t('secret'); } }
    for (const b of el.querySelectorAll('#menuLangs button')) {
      b.setAttribute('aria-current', String(b.dataset.code === lang()));
    }
  };

  const levels = el.querySelector('#menuLevels');
  const SKY = { groundworks: '#7cc8f0', pipeworks: '#9fc6d4', grove: '#a9d6a0', nightshift: '#1a2448', farm: '#ffd977', yard: '#8fd0f2' };
  let strip = null;
  for (const L of api.levels) {
    if (strip?.dataset.world !== L.world) {
      strip = document.createElement('div');
      strip.className = 'world'; strip.dataset.world = L.world;
      strip.style.backgroundColor = SKY[L.world] || SKY.groundworks;
      if (L.art) strip.style.backgroundImage = `url("${new URL('../assets/' + L.art, import.meta.url).href}")`;
      levels.appendChild(strip);
    }
    const b = document.createElement('button');
    b.type = 'button';
    const pips = (cls, on, ch) => [0, 1, 2].map((k) => `<span class="${cls}${on.includes(k) ? ' on' : ''}">${ch}</span>`).join('');
    b.innerHTML = `<b>${L.label}</b><small></small><i aria-hidden="true">${pips('s', L.gold, '✦')}<span class="t${L.star ? ' on' : ''}">★</span></i><i aria-hidden="true">${pips('p', L.friends, '')}</i>${L.done ? `<i aria-hidden="true">${pips('d', L.pups, '🐾')}</i>` : ''}`;      // the puppies are behind the set, and he can only get there once he has been to the end
    b.dataset.i = L.i;
    b.classList.toggle('done', L.done);
    b.setAttribute('aria-current', String(L.i === api.current()));
    b.addEventListener('click', () => { closeMenu(); api.goSite(L.i); });
    strip.appendChild(b);
  }

  // the hidden room of each world, at the foot of its card: a shut door with the stars it wants, or an open one
  for (const o of api.secrets?.list || []) {
    const card = levels.querySelector(`.world[data-world="${o.world}"]`); if (!card) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'door'; b.dataset.secret = o.w; b.disabled = o.stars < 3; b.classList.toggle('done', o.done);
    b.innerHTML = `<i aria-hidden="true">${[0, 1, 2].map((k) => `<span class="t${k < o.stars ? ' on' : ''}">★</span>`).join('')}</i>${o.stars < 3 ? '' : '<small></small>'}`; b.setAttribute('aria-current', String(o.here));
    b.addEventListener('click', () => { closeMenu(); api.secrets.open(o.w); }); card.appendChild(b);
  }

  const mine = el.querySelector('[data-a="mine"]'); if (!api.mine) mine.remove(); else {
    mine.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 48H78V88H22Z" fill="#fff6e0"/><path d="M10 52L50 16L90 52" fill="none" stroke="#e2503f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 82Q30 68 36 58Q44 50 50 60Q56 50 64 58Q70 68 50 82Z" fill="#e2503f"/></svg><span></span><i aria-hidden="true">${api.mine.n()}/${api.mine.of}</i>`;
    mine.querySelector('span').textContent = t('mine'); mine.setAttribute('aria-current', String(api.mine.here())); mine.addEventListener('click', () => { closeMenu(); api.mine.open(); });
  }

  for (const o of api.own?.list || []) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.own = o.k; b.innerHTML = `${HAMMER}<span>${o.k === 3 ? '✉' : o.k + 1}</span>`;
    b.setAttribute('aria-label', `${t('own')} ${o.k + 1}`); b.setAttribute('aria-current', String(o.here));
    b.addEventListener('click', () => { closeMenu(); api.own.open(o.k); });
    el.querySelector('#menuOwn').appendChild(b);
  }

  // the eight that come with the game: a star each, on its own world's colour
  for (const o of api.extras?.list || []) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.extra = o.k; b.innerHTML = `<b>★${o.k + 1}</b>`; b.classList.toggle('done', o.done);
    b.style.backgroundColor = SKY[o.world]; if (o.world === 'nightshift') b.style.color = '#ffd766';
    b.setAttribute('aria-label', `${t('extras')} ${o.k + 1}${o.done ? ' ✓' : ''}`); b.setAttribute('aria-current', String(o.here));
    b.addEventListener('click', () => { closeMenu(); api.extras.open(o.k); });
    el.querySelector('#menuExtras').appendChild(b);
  }

  const langs = el.querySelector('#menuLangs');
  for (const code of LANGS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.code = code;
    b.textContent = STRINGS[code].langName;
    // the language switch REPAINTS rather than reopening: a menu that
    // closes itself when you change the language is a menu that argues
    b.addEventListener('click', () => { setLang(code); paint(); api.relabel?.(); });
    langs.appendChild(b);
  }

  el.querySelector('[data-a="resume"]').addEventListener('click', closeMenu);
  el.querySelector('[data-a="restart"]').addEventListener('click', () => { closeMenu(); api.restart(); });
  el.querySelector('[data-a="dress"]').addEventListener('click', (e) => { const open = !rack.childElementCount; e.currentTarget.setAttribute('aria-expanded', String(open)); if (open) hang(); else rack.innerHTML = ''; });
  el.querySelector('[data-a="pad"]').addEventListener('click', () => api.padHelp?.());
  el.querySelector('[data-a="home"]').addEventListener('click', () => api.home());
  for (const b of el.querySelectorAll('[data-s]')) b.addEventListener('click', () => { api.sound?.flip(b.dataset.s); paint(); });
  // the backdrop is a way out too — the same rule the hub's panels follow
  el.addEventListener('pointerdown', (e) => { if (e.target === el) closeMenu(); });

  paint();
  el.querySelector('[data-a="resume"]').focus({ preventScroll: true });
}
