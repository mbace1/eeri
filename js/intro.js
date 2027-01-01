// EERI — the intro screen (owner direction, 2026-08-14).
//
// > *"Intro screen with added logo and text for story brief. / eeri /
// > seikkailee työkoneiden ja robottien maailmassa"*
//
// The game used to boot straight into level 1 from a `#boot` div that said
// EERI in system-ui and then vanished. That is a loading state, not a title
// screen — nothing named the game, nothing said what it was about, and the
// Finnish six-year-old it is for met it in English.
//
// So: a real title. The logo, the name, one line of story, START. Three
// languages, switchable right here, because the intro is the only screen
// where a language toggle costs nothing — it is the one moment nobody is
// mid-jump.
//
// **The logo is behind the asset seam** (`assets/manifest.json` → `logo`).
// The owner is having art draw the real one — a wordmark built around the
// character — so this module must not bake a logo in. Until the file lands
// it draws a **placeholder wordmark in code**: the name in the game's own
// two colours with the hard shadow the HUD already uses. It is honest
// about being temporary by being plain, not by being ugly; a title screen
// that looks broken reads as a broken game even when it is a placeholder.
//
// Nothing here blocks the game: if the logo 404s or the manifest has no
// entry, the wordmark ships and START still starts.

import { t, lang, LANGS, setLang, STRINGS } from './lang.js?v=144';
import { uiAsset } from './assets.js?v=144';
import { HAMMER } from './maker.js?v=144';

const CSS = `
#intro {
  position: fixed; inset: 0; z-index: 12; display: grid;
  grid-template-rows: 1fr auto 1fr; justify-items: center;
  padding: max(16px, env(safe-area-inset-top)) 20px max(16px, env(safe-area-inset-bottom));
  isolation: isolate;
  color: #fff; text-align: center;
  font-family: system-ui, sans-serif; -webkit-user-select: none; user-select: none;
}
/* the plain page while the set is being built; once it stands (main.js adds
   .live) the page lifts and he is looking at the real thing */
#intro::before, #intro::after { content: ''; position: absolute; inset: 0; z-index: -1; transition: opacity 0.9s ease-out; }
#intro::before { background: radial-gradient(120% 90% at 50% 28%, #6fc2f2 0%, #4aa8e8 55%, #2f86c4 100%); }
#intro::after { opacity: 0; background: linear-gradient(#0d2c4a99 0%, #0d2c4a33 45%, #0d2c4a00 60%, #1a1410aa 100%); }
#intro.live::before { opacity: 0; }
#intro.live::after { opacity: 1; }
#intro.live { grid-template-rows: auto 1fr auto auto auto; gap: 14px; }
#intro.live .mid { display: contents; }
#intro.live #introLogoSlot { grid-row: 1; }
#intro.live #introLogo { max-height: min(42vh, 330px); animation: signIn 0.7s cubic-bezier(.3,1.5,.5,1) backwards; }
#intro.live #introBrief { grid-row: 2; align-self: start; margin: 0; background: #fff6e0; color: #2a2018; text-shadow: none;
  padding: 9px 16px; border: 3px solid #2a2018; border-radius: 12px; box-shadow: 0 4px 0 rgba(26,20,16,0.35); font-size: clamp(14px, 3.2vw, 19px); }
#intro.live .go2 { grid-row: 3; } #intro.live #introStart { animation: startBob 1.6s ease-in-out infinite; }
#intro.live .lang { grid-row: 4; } #intro.live .of { grid-row: 5; }
@keyframes signIn { from { transform: translateY(-130%) rotate(-7deg); } }
/* it glows, it does not move: a button that moves is a harder button */
@keyframes startBob { 50% { box-shadow: 0 5px 0 #1a1410, 0 0 0 9px rgba(255,214,74,0.55); } }
/* held sideways there is no height to stack in: sign left, button right */
@media (orientation: landscape) and (max-height: 560px) {
  #intro.live { grid-template-columns: 1fr auto; grid-template-rows: auto 1fr auto; justify-items: start; }
  #intro.live #introLogoSlot { grid-area: 1 / 1 / 3 / 2; } #intro.live #introLogo { max-height: 58vh; }
  #intro.live #introBrief { grid-area: 3 / 1; align-self: end; } #intro.live .go2 { grid-area: 3 / 2; align-self: end; }
  #intro.live .lang { grid-area: 1 / 2; align-self: start; justify-self: end; }
  #intro.live .of { grid-area: 1 / 2; align-self: start; justify-self: end; margin-top: 54px; }
}
html.titled #hud, html.titled #hint, html.titled #touch, html.titled #pad { display: none !important; }
#intro.go { animation: introOut 0.32s ease-in forwards; }
@keyframes introOut { to { opacity: 0; transform: scale(1.04); } }

#intro .mid { grid-row: 2; display: grid; justify-items: center; gap: 18px; max-width: 660px; }

/* the logo slot: a painted file when there is one, the wordmark when not.
   Height is capped in vh as well as px so a landscape phone — the shape
   that matters — never loses the story line below it. */
#introLogo { display: block; max-width: min(88vw, 560px); max-height: min(34vh, 220px); }
#introWord {
  font: 900 clamp(52px, 15vw, 132px)/0.86 system-ui, sans-serif;
  letter-spacing: 0.02em; color: #ffb01f;
  text-shadow: 0 6px 0 #1a1410, 0 10px 24px rgba(26,20,16,0.35);
}
#introBrief {
  font: 700 clamp(15px, 3.4vw, 22px)/1.35 system-ui, sans-serif;
  letter-spacing: 0.02em; color: #fff; max-width: 22em;
  text-shadow: 0 2px 0 rgba(26,20,16,0.4);
}
#introStart {
  min-width: 200px; min-height: 56px; padding: 14px 34px;
  border: 4px solid #1a1410; border-radius: 14px; background: #ffb01f; color: #1a1410;
  font: 900 22px/1 system-ui, sans-serif; letter-spacing: 0.14em;
  box-shadow: 0 5px 0 #1a1410; cursor: pointer; touch-action: manipulation;
}
#intro .go2 { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; align-items: stretch; max-width: 780px; }
#intro .small[hidden] { display: none; }
#intro .small { display: grid; place-items: center; align-content: center; gap: 3px; min-width: 76px; min-height: 56px; padding: 4px 10px; border: 4px solid #1a1410; border-radius: 14px;
  background: #fff6e0; color: #1a1410; font: 900 11px/1 system-ui, sans-serif; letter-spacing: 0.04em; box-shadow: 0 5px 0 #1a1410; cursor: pointer; touch-action: manipulation; }
#intro .of { grid-row: 4; width: max-content; max-width: 92vw; margin: 0; text-align: center; font: 700 13px/1.25 system-ui, sans-serif; color: #2a2018; background: rgba(255, 250, 240, 0.86); padding: 4px 12px; border-radius: 99px; pointer-events: none; }
#intro #introHome { background: #8fd05a; min-width: 96px; font-size: 14px; } #intro #introHome svg { width: 34px; height: 34px; }
#intro .small svg { width: 26px; height: 26px; }
#intro .small:active { transform: translateY(4px); box-shadow: 0 1px 0 #1a1410; }
#intro .small:focus-visible { outline: 4px solid #fff; outline-offset: 3px; }
#introStart:active { transform: translateY(4px); box-shadow: 0 1px 0 #1a1410; }
#introStart:focus-visible, #intro .lang button:focus-visible {
  outline: 4px solid #fff; outline-offset: 3px;
}
/* the language row sits at the FOOT, not beside the title: it is a
   set-once switch and must not compete with START for the first look */
#intro .lang { grid-row: 3; align-self: end; display: flex; gap: 8px; }
#intro .lang button {
  min-width: 56px; min-height: 44px; padding: 10px 14px;
  border: 2px solid rgba(255,255,255,0.7); border-radius: 10px;
  background: rgba(26,20,16,0.28); color: #fff;
  font: 700 14px/1 system-ui, sans-serif; letter-spacing: 0.08em;
  cursor: pointer; touch-action: manipulation;
}
#intro .lang button[aria-pressed="true"] { background: #fff; color: #1a1410; border-color: #fff; }
@media (prefers-reduced-motion: reduce) { #intro.go { animation: none; opacity: 0; } #intro.live #introLogo, #intro.live #introStart { animation: none; } }
`;

export const HOUSE = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 48H78V88H22Z" fill="#fff6e0"/><path d="M10 52L50 16L90 52" fill="none" stroke="#e2503f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 82Q30 68 36 58Q44 50 50 60Q56 50 64 58Q70 68 50 82Z" fill="#e2503f"/></svg>';
const AGAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="#2f7fb5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12a7.5 7.5 0 1 0 2.500-5.600M4 3.500v5h5"/></svg>';
const LEVELS = '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="#1a1410" stroke-width="1.5"><rect x="2.500" y="3" width="8.500" height="8" rx="1.500" fill="#6fc2f2"/><rect x="13" y="3" width="8.500" height="8" rx="1.500" fill="#5fbf6a"/><rect x="2.500" y="13" width="8.500" height="8" rx="1.500" fill="#e2574c"/><rect x="13" y="13" width="8.500" height="8" rx="1.500" fill="#ffb01f"/></g></svg>';

/**
 * Show the title screen. Resolves when the player starts — the caller
 * awaits it and then builds the level, so nothing heavy competes with the
 * first paint of the thing they are looking at.
 */
export function showIntro(started = false) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.id = 'intro';
  el.innerHTML = `
    <div class="mid">
      <div id="introLogoSlot"></div>
      <p id="introBrief"></p>
      <div class="go2"><button id="introStart" type="button"></button><button id="introHome" class="small" type="button"></button><button id="introAgain" class="small" type="button"></button><button id="introLevels" class="small" type="button"></button><button id="introMake" class="small" type="button"></button></div>
    </div>
    <div class="lang" role="group"></div>
    <p class="of">A part of Project Leave by Toko Midori Games</p>`;
  document.body.appendChild(el);

  const slot = el.querySelector('#introLogoSlot');
  const brief = el.querySelector('#introBrief');
  const start = el.querySelector('#introStart');
  const langRow = el.querySelector('.lang');

  // the wordmark, until the painted logo lands
  slot.innerHTML = `<div id="introWord">${STRINGS.en.title}</div>`;

  // …and the painted one, if the manifest has it. Additive and late: the
  // screen is already up and readable, and it swaps only once the file has
  // decoded, so a slow logo never shows as a gap where the title goes.
  const logoSrc = uiAsset('logo');
  if (logoSrc) {
    const img = new Image();
    img.id = 'introLogo';
    img.alt = STRINGS.en.title;
    img.onload = () => slot.replaceChildren(img);
    img.onerror = () => { /* the wordmark stands */ };
    img.src = logoSrc;
  }

  const paint = () => {
    brief.textContent = t('brief');
    start.textContent = t(started ? 'cont' : 'start');
    el.querySelector('#introHome').innerHTML = `${HOUSE}<span>${t('mine')}</span>`;
    el.querySelector('#introAgain').innerHTML = `${AGAIN}<span>${t('again')}</span>`; el.querySelector('#introLevels').innerHTML = `${LEVELS}<span>${t('levels')}</span>`;
    el.querySelector('#introMake').innerHTML = `${HAMMER}<span>${t('build')}</span>`;
    document.title = `${STRINGS.en.title.toUpperCase()} — ${t('brief')}`;
    for (const b of langRow.children) {
      b.setAttribute('aria-pressed', String(b.dataset.code === lang()));
    }
  };

  for (const code of LANGS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.code = code;
    b.textContent = STRINGS[code].langName;
    b.addEventListener('click', () => { setLang(code); paint(); });
    langRow.appendChild(b);
  }
  paint();
  // somebody who has been here before can also start over, or pick where to go
  const again = el.querySelector('#introAgain'), pick = el.querySelector('#introLevels'), make = el.querySelector('#introMake'), home = el.querySelector('#introHome');
  again.hidden = pick.hidden = home.hidden = !started;

  return new Promise((resolve) => {
    let gone = false;
    const go = (how) => {
      if (gone) return;
      gone = true;
      el.classList.add('go');
      // resolve immediately rather than after the fade: the level build is
      // the slow part, and running it under the fade hides the wait
      resolve(['make', 'again', 'levels', 'home'].includes(how) ? how : 'play');
      setTimeout(() => { el.remove(); style.remove(); }, 340);
    };
    // pointerup AND touchend, never click — the trap `hub/shell.js` and
    // `toko/js/signature.js` both paid for: this game preventDefaults touch
    // outside its own UI, which kills the synthesised click.
    start.addEventListener('pointerup', go);
    start.addEventListener('touchend', go);
    // his own site, the first level again, and all of them: straight from the front door
    for (const [b, how] of [[make, 'make'], [again, 'again'], [pick, 'levels'], [home, 'home']]) {
      for (const ev of ['pointerup', 'touchend']) b.addEventListener(ev, () => go(how));
      b.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') { e.stopPropagation(); e.preventDefault(); go(how); } });
    }
    // and any way in from a pad or a keyboard, since this is a controller-first
    // game: left and right walk along the buttons, and the one with the ring is the one
    const row = [start, home, again, pick, make].filter((b) => !b.hidden);
    const move = el.__padMove = (d) => { const k = Math.max(0, row.indexOf(document.activeElement)); row[Math.max(0, Math.min(row.length - 1, k + d))].focus({ preventScroll: true }); };
    addEventListener('keydown', (e) => {
      if (gone) return;
      if (/^Arrow/.test(e.code)) e.preventDefault();      // main.js reads those, the same as a pad's
      else if (['Enter', 'Space', 'KeyE'].includes(e.code) && !e.target?.closest?.('.lang')) go('play');
    });
    el.__padStart = () => { const b = document.activeElement; go(b === make ? 'make' : b === again ? 'again' : b === pick ? 'levels' : b === home ? 'home' : 'play'); };   // main.js calls this when the pad's A/Start lands
    start.focus({ preventScroll: true });
  });
}
