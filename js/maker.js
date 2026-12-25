// EERI — THE BUILDER'S TABLE: the panel he makes his own site with.
//
// The picture above it is not a preview. It is the level, standing on the
// table, and a card he taps is built there while he watches. So this file is
// only the cards: which bay, which piece, which world, and one big PLAY.
// What a level may be lives in js/ownroom.js; the set lives in js/main.js.
//
// Everything is a tap. Nothing is dragged into place, nothing needs reading,
// nothing asks "are you sure": the arrow in the corner takes back the last
// thing, as many times as he likes.
import { t } from './lang.js?v=74';
import { BAYS, ORDER, PIECES, pieceIn, worldIn, WORLD_KEYS } from './ownroom.js?v=74';

const CARDS = new URL('../assets/2d/maker_cards_v2.webp', import.meta.url).href;
const COLS = 6, ROWS = 4;
const SKY = { groundworks: '#7cc8f0', pipeworks: '#5f8fae', grove: '#5fa35a', nightshift: '#1a2448' };

const CSS = `
#maker { position: fixed; left: 0; right: 0; bottom: 0; height: var(--maker-h); z-index: 9; box-sizing: border-box;
  display: grid; gap: 8px; align-content: space-between; padding: 10px 10px max(10px, env(safe-area-inset-bottom));
  background: #2b2118; border-top: 4px solid #14100c; font-family: system-ui, sans-serif; user-select: none; -webkit-user-select: none; }
#maker > * { min-width: 0; }
#maker button { border: 3px solid #14100c; border-radius: 11px; background-color: #fff6e0; color: #2a2018; padding: 0; cursor: pointer;
  touch-action: manipulation; position: relative; font: 900 16px/1 system-ui, sans-serif; }
#maker button:active { transform: translateY(2px); }
#maker button:focus-visible { outline: 4px solid #fff; outline-offset: 2px; }
#maker .head, #maker .foot { display: flex; gap: 7px; align-items: center; }
#maker .head { gap: 3px; overflow-x: auto; scrollbar-width: none; padding: 3px; margin: -3px; }
#maker .head button { height: 44px; flex: 0 0 44px; }
#maker .head .gap { flex: 1; }
#maker .own[aria-pressed="true"] { background-color: #ffb01f; }
#maker .sky { border-radius: 50%; }
#maker .sky[aria-pressed="true"] { box-shadow: 0 0 0 3px #ffb01f; }
#maker .bays { display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; padding: 3px; touch-action: pan-x; }
#maker .bays::-webkit-scrollbar { display: none; }
#maker .bays button { flex: 0 0 52px; height: 48px; }
#maker .bays button[aria-current="true"] { border-color: #ffb01f; box-shadow: 0 0 0 2px #ffb01f; }
#maker .pic { background-image: url("${CARDS}"); background-size: ${COLS * 100}% ${ROWS * 100}%; }
#maker .tray { display: grid; grid-template-columns: repeat(${COLS}, minmax(0, 1fr)); gap: 5px; container-type: inline-size; }
#maker .tray button { min-height: 44px; aspect-ratio: 1.1; overflow: hidden; }
/* the picture keeps its shape when a low screen makes the card flatter */
#maker .tray i { position: absolute; left: 0; top: 0; width: 100%; aspect-ratio: 1.1; }
#maker .tray button[aria-pressed="true"] { border-color: #ffb01f; box-shadow: 0 0 0 2px #ffb01f; }
#maker .tray span { position: absolute; left: 0; right: 0; bottom: 0; padding: 3px 0 4px; background: #fff6e0; font: 900 10px/1 system-ui, sans-serif; font-size: min(10px, 2.55cqw); letter-spacing: 0; }
#maker .foot button { height: 54px; min-width: 60px; }
#maker .foot svg, #maker .head svg { width: 26px; height: 26px; display: block; margin: auto; }
#maker .foot .play { flex: 1; background-color: #ffb01f; font-size: 22px; letter-spacing: 0.08em; }
#maker button:disabled { opacity: 0.35; }
html.making #hud, html.making #hint, html.making #touch, html.making #pad, html.making #ownBtn, html.making .toko-signature { display: none !important; }
#makerSwipe { position: fixed; left: var(--stage-left); top: var(--stage-top); width: var(--stage-w); height: var(--stage-h); z-index: 8; touch-action: none; }
#makerSwipe button { position: absolute; top: 50%; transform: translateY(-50%); width: 52px; height: 64px; border: 3px solid #14100c; border-radius: 14px;
  background: #fff6e0; color: #2a2018; font: 900 24px/1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; }
#makerSwipe .exit { top: max(10px, env(safe-area-inset-top)); right: 8px; transform: none; width: 46px; height: 46px; }
#makerSwipe .exit svg { width: 24px; height: 24px; display: block; margin: auto; }
#makerSwipe .l { left: 8px; } #makerSwipe .r { right: 8px; } #makerSwipe button:disabled { opacity: 0; pointer-events: none; }
#maker.wait .tray [aria-pressed="true"]::after { content: ''; position: absolute; inset: 0; background: #ffb01f88; animation: makerWait 0.7s ease-in-out infinite alternate; }
@keyframes makerWait { from { opacity: 0.1; } }
@media (prefers-reduced-motion: reduce) { #maker.wait .tray [aria-pressed="true"]::after { animation: none; } }
#makerSwipe output { position: absolute; left: 50%; top: max(10px, env(safe-area-inset-top)); transform: translateX(-50%); white-space: nowrap; padding: 7px 14px;
  background: #fff6e0; border: 3px solid #14100c; border-radius: 12px; color: #2a2018; font: 900 15px/1 system-ui, sans-serif; letter-spacing: 0.04em; }
@media (orientation: landscape) {
  #maker { left: auto; top: 0; height: auto; width: var(--maker-w); border-top: 0; border-left: 4px solid #14100c; gap: 5px; padding: 8px max(8px, env(safe-area-inset-right)) 8px 8px; }
  #maker .foot button { height: 48px; } #maker .bays button { height: 44px; }
}
@media (orientation: portrait) and (min-width: 600px) {
  #maker .tray { grid-template-columns: repeat(8, minmax(0, 1fr)); } #maker .tray span { font-size: 12px; }
}
@media (orientation: landscape) and (max-height: 430px) {
  #maker { gap: 4px; padding-top: 6px; padding-bottom: 6px; } #maker .foot button { height: 44px; }
  #maker .bays { padding: 2px; } #maker .tray { gap: 4px; } #maker .tray button { aspect-ratio: auto; height: 44px; }
}
`;
const ICON = {
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5 4 9l4 4M4.500 9H14a5 5 0 0 1 0 10H9"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M7.500 8 12 3.500 16.500 8M5 13v7h14v-7"/></svg>',
  exit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};
export const HAMMER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 9.500 5 18a1.800 1.800 0 0 0 2.600 2.600l8.500-8.500z" fill="#a8703a" stroke="#14100c" stroke-width="1.600"/><path d="M9.500 5.500 13 2.500l6.500 5 2 .5-3.500 5-2-1.500z" fill="#8f98a3" stroke="#14100c" stroke-width="1.600" stroke-linejoin="round"/></svg>';

const at = (ch) => { const n = ORDER.indexOf(ch); return `${(n % COLS) * 100 / (COLS - 1)}% ${Math.floor(n / COLS) * 100 / (ROWS - 1)}%`; };
let el = null, swipe = null;

/**
 * @param api { code(), bay(), slot(), slots(), canUndo(), setBay(k), put(ch),
 *   art(w), setWorld(w), setSlot(k), undo(), play(), send(), exit() }
 */
export function openMakerPanel(api) {
  closeMakerPanel();
  if (!document.getElementById('makerCss')) {
    const s = document.createElement('style'); s.id = 'makerCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  el = document.createElement('div'); el.id = 'maker'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', t('own'));
  el.innerHTML = '<div class="head"></div><div class="bays"></div><div class="tray"></div><div class="foot"></div>';
  swipe = document.createElement('div'); swipe.id = 'makerSwipe'; swipe.innerHTML = '<output></output>';
  document.body.append(swipe, el);

  const button = (into, cls, label, html, fn, data = {}) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', label); Object.assign(b.dataset, data);
    // blurred, so Space on a keyboard is still "jump" and not "that card again"
    b.addEventListener('click', () => { b.blur(); fn(); paint(); });
    into.appendChild(b); return b;
  };
  const [head, bays, tray, foot] = el.children;
  for (let k = 0; k < api.slots(); k++) button(head, 'own', `${t('own')} ${k + 1}`, k === 3 ? '✉' : String(k + 1), () => api.setSlot(k), { k });
  head.appendChild(Object.assign(document.createElement('span'), { className: 'gap' }));
  WORLD_KEYS.forEach((w, k) => { button(head, 'sky', `${t('mLevels')} ${k + 1}`, '', () => api.setWorld(k), { k }).style.cssText = `background: ${SKY[w]} url("${api.art(k)}") 42% 70% / auto 190%`; });
  for (let k = 0; k < BAYS; k++) button(bays, 'pic', String(k + 1), '', () => api.setBay(k), { k });
  for (const ch of ORDER) button(tray, 'card', t('p_' + PIECES[ch].id), `<i class="pic"></i><span>${t('p_' + PIECES[ch].id)}</span>`, () => api.put(ch), { ch }).firstChild.style.backgroundPosition = at(ch);
  const undo = button(foot, 'undo', t('undo'), ICON.undo, api.undo);
  button(foot, 'play', t('play'), `▶ ${t('play')}`, api.play);
  button(foot, 'send', t('send'), ICON.send, api.send);
  const l = button(swipe, 'l', '◀', '◀', () => api.setBay(api.bay() - 1)), r = button(swipe, 'r', '▶', '▶', () => api.setBay(api.bay() + 1));

  button(swipe, 'exit', t('mResume'), ICON.exit, api.exit);

  // a swipe on the set walks along it
  let from = null;
  swipe.addEventListener('pointerdown', (e) => { if (e.target === swipe) { from = { x: e.clientX, bay: api.bay() }; swipe.setPointerCapture?.(e.pointerId); } });
  swipe.addEventListener('pointermove', (e) => { if (from) { const k = from.bay - Math.round((e.clientX - from.x) / 90); if (k !== api.bay()) { api.setBay(k); paint(); } } });
  for (const ev of ['pointerup', 'pointercancel']) swipe.addEventListener(ev, () => { from = null; });

  let shown = -1;
  function paint() {
    if (!el) return;
    const code = api.code(), bay = api.bay();
    for (const b of head.querySelectorAll('.own')) b.setAttribute('aria-pressed', String(Number(b.dataset.k) === api.slot()));
    for (const b of head.querySelectorAll('.sky')) b.setAttribute('aria-pressed', String(Number(b.dataset.k) === worldIn(code)));
    [...bays.children].forEach((b, k) => { b.style.backgroundPosition = at(pieceIn(code, k)); b.setAttribute('aria-current', String(k === bay)); });
    for (const b of tray.children) b.setAttribute('aria-pressed', String(b.dataset.ch === pieceIn(code, bay)));
    undo.disabled = !api.canUndo(); l.disabled = bay === 0; r.disabled = bay === BAYS - 1;
    swipe.querySelector('output').textContent = `${bay + 1}/${BAYS} · ${t('p_' + PIECES[pieceIn(code, bay)].id)}`;
    if (shown !== bay) { shown = bay; const b = bays.children[bay]; bays.scrollTo({ left: b.offsetLeft - bays.offsetLeft - bays.clientWidth / 2 + 26, behavior: 'auto' }); }
  }
  el.__paint = paint;
  paint();
}
export const paintMaker = () => el?.__paint();
export function closeMakerPanel() { el?.remove(); swipe?.remove(); el = swipe = null; }
/** the card he tapped glows until the thing itself is standing there */
export const makerWaits = (on) => el?.classList.toggle('wait', on);
