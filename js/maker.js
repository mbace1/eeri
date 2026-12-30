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
import { t } from './lang.js?v=126';
import { LINE } from './levelid.js?v=126';
import { BAYS, EXTRA_AT, PIECES, RULES, SHELVES, pieceIn, ruleIn, worldIn, WORLD_KEYS } from './ownroom.js?v=126';

const CARDS = new URL('../assets/2d/maker_cards_v9.webp', import.meta.url).href;
const COLS = 6, ROWS = 11;
// where each card's picture is on the sheet, in the order they were taken
const SHEET = [...'y8pq4rstuvwxlm7nz0hi65jkbc9d1e32gfaoABCDEFGHIJKLMNOPQRSTUVWXYZ_'];
const MAGIC = SHELVES.length;                   // …and a shelf after the last one: the rule for the whole site
const SKY = { groundworks: '#7cc8f0', pipeworks: '#5f8fae', grove: '#5fa35a', nightshift: '#1a2448', farm: '#ffd977', yard: '#8fd0f2' };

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
#maker .head { gap: 6px 3px; flex-wrap: wrap; padding: 3px; margin: -3px; }
/* six worlds and four sites are wider than a phone: the worlds go under, together */
#maker .skies { display: flex; gap: 3px; }
#maker .head button { height: 44px; flex: 0 0 44px; }
#maker .head .gap { flex: 1; }
#maker .own[aria-pressed="true"] { background-color: #ffb01f; }
#maker .sky { border-radius: 50%; }
#maker .sky[aria-pressed="true"] { box-shadow: 0 0 0 3px #ffb01f; }
#maker .shelves { display: flex; gap: 5px; align-items: stretch; }
#maker .shelves button { flex: 1 1 44px; min-width: 44px; height: 44px; }
#maker .shelves svg { width: 27px; height: 27px; display: block; margin: auto; }
#maker .shelves [aria-pressed="true"] { background-color: #ffb01f; }
#maker .tray .rule { background-color: #dff1ff; } #maker .tray .rule[aria-pressed="true"] { background-color: #8fd0ff; }
#maker .tray .rule svg { position: absolute; left: 50%; top: 40%; height: 62%; transform: translate(-50%, -50%); display: block; }
#maker .foot .dice { background-color: #d8402f; color: #fff; }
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
#maker .foot button { height: 54px; min-width: 56px; }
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
  #maker .foot button { height: 48px; } #maker .bays button { height: 44px; } #maker .shelves { gap: 3px; }
}
@media (orientation: portrait) and (min-width: 600px) {
  #maker .tray span { font-size: 12px; }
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

// what the four shelves hold: something happens, somebody lives here, a hill or a house, somewhere to go
Object.assign(ICON, {
  s0: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l2.600 6 6.400-1.600-3 5.900 4.500 4.700-6.500.6-.8 6.400-3.900-5.200-5.600 3.300 1.500-6.400L1.500 12l6-2.200z" fill="#f6b21f" stroke="#14100c" stroke-width="1.600" stroke-linejoin="round"/></svg>',
  s1: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6V2.500" stroke="#14100c" stroke-width="2.400" stroke-linecap="round"/><rect x="3" y="6" width="18" height="14" rx="4" fill="#46b7a8" stroke="#14100c" stroke-width="1.800"/><circle cx="8.700" cy="12.500" r="2.100" fill="#14100c"/><circle cx="15.300" cy="12.500" r="2.100" fill="#14100c"/></svg>',
  s2: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.500 21C5 21 5 13.500 9 13.500S15 21 22.500 21z" fill="#6cbf4b" stroke="#14100c" stroke-width="1.600" stroke-linejoin="round"/><path d="M12.500 12.500V21h8.500v-8.500" fill="#fff6e0" stroke="#14100c" stroke-width="1.600"/><path d="M10.500 13l6.250-8L23 13z" fill="#d8402f" stroke="#14100c" stroke-width="1.600" stroke-linejoin="round"/><path d="M15.300 21v-4.500h3V21" fill="#8a5a2b" stroke="#14100c" stroke-width="1.400"/></svg>',
  s3: '<svg viewBox="0 0 24 24" fill="none" stroke="#14100c" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M7 2.500v19M17 2.500v19M7 7h10M7 12h10M7 17h10"/></svg>',
  s4: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V10.500L6 5.500l6-3 6 3 3 5V21z" fill="#d8402f" stroke="#14100c" stroke-width="1.600" stroke-linejoin="round"/><path d="M7.500 21v-8.500h9V21M7.500 12.500l9 8.500M16.500 12.500l-9 8.500" fill="#fff6e0" stroke="#14100c" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  s5: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2.500C10 2.500 3 10.500 3 15.200A7 7 0 0 0 17 15.200C17 10.500 10 2.500 10 2.500z" fill="#3fa9e0" stroke="#14100c" stroke-width="1.700" stroke-linejoin="round"/><path d="M6.300 15.500a3.700 3.700 0 0 0 3 3.500" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/><circle cx="19" cy="7" r="3.200" fill="#dff4ff" stroke="#14100c" stroke-width="1.500"/></svg>',
  magic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 20.500l9-9" stroke="#14100c" stroke-width="4.600" stroke-linecap="round"/><path d="M3.500 20.500l9-9" stroke="#8a5cc8" stroke-width="2" stroke-linecap="round"/><path d="M15.500 2l1.700 4.300 4.600.300-3.500 3 1.100 4.500-3.900-2.500-3.900 2.500 1.100-4.500-3.500-3 4.600-.300z" fill="#ffd766" stroke="#14100c" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  m: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 2.500A10 10 0 1 0 21.500 16 8.500 8.500 0 0 1 16 2.500z" fill="#ffd766" stroke="#14100c" stroke-width="1.700" stroke-linejoin="round"/></svg>',
  s: '<svg viewBox="0 0 24 24" fill="none" stroke="#2f7fb5" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/></svg>',
  t: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V3M3 3h4M3 9h2.500M3 15h2.500M3 21h4" fill="none" stroke="#14100c" stroke-width="2" stroke-linecap="round"/><circle cx="15" cy="13.500" r="3" fill="#5c9a3a" stroke="#14100c" stroke-width="1.500"/><path d="M12.200 21v-2.500a2.800 2.800 0 0 1 5.600 0V21z" fill="#3a4a5a" stroke="#14100c" stroke-width="1.500"/></svg>',
  dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.500" fill="#fff6e0" stroke="#14100c" stroke-width="1.800"/><g fill="#14100c"><circle cx="8" cy="8" r="1.700"/><circle cx="16" cy="8" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8" cy="16" r="1.700"/><circle cx="16" cy="16" r="1.700"/></g></svg>',
});
let shelf = -1;
const at = (ch) => { const n = SHEET.indexOf(ch); return `${(n % COLS) * 100 / (COLS - 1)}% ${Math.floor(n / COLS) * 100 / (ROWS - 1)}%`; };
let el = null, swipe = null;

/**
 * @param api { code(), bay(), slot(), slots(), canUndo(), setBay(k), put(ch),
 *   art(w), setWorld(w), setSlot(k), setRule(r), dice(), undo(), play(), send(), exit() }
 */
export function openMakerPanel(api) {
  closeMakerPanel();
  if (!document.getElementById('makerCss')) {
    const s = document.createElement('style'); s.id = 'makerCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  el = document.createElement('div'); el.id = 'maker'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', t('own'));
  el.innerHTML = '<div class="head"></div><div class="bays"></div><div class="shelves"></div><div class="tray"></div><div class="foot"></div>';
  swipe = document.createElement('div'); swipe.id = 'makerSwipe'; swipe.innerHTML = '<output></output>';
  document.body.append(swipe, el);

  const button = (into, cls, label, html, fn, data = {}) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', label); Object.assign(b.dataset, data);
    // blurred, so Space on a keyboard is still "jump" and not "that card again"
    b.addEventListener('click', () => { b.blur(); fn(); paint(); });
    into.appendChild(b); return b;
  };
  const [head, bays, shelves, tray, foot] = el.children;
  for (let k = 0; k < api.slots(); k++) button(head, 'own', `${t('own')} ${k + 1}`, k === 3 ? '✉' : String(k + 1), () => api.setSlot(k), { k });
  if (api.slot() >= EXTRA_AT) button(head, 'own', `★ ${api.slot() - EXTRA_AT + 1}`, `★${api.slot() - EXTRA_AT + 1}`, () => {}, { k: api.slot() });
  head.appendChild(Object.assign(document.createElement('span'), { className: 'gap' }));
  const skies = head.appendChild(Object.assign(document.createElement('span'), { className: 'skies' }));
  // in the order he plays them; `k` is the world's own number, and it is in the link
  LINE.forEach((w, n) => { const k = WORLD_KEYS.indexOf(w); if (k < 0) return; button(skies, 'sky', `${t('mLevels')} ${n + 1}`, '', () => api.setWorld(k), { k }).style.cssText = `background: ${SKY[w]} url("${api.art(k)}") 42% 70% / auto 190%`; });
  for (let k = 0; k < BAYS; k++) button(bays, 'pic', String(k + 1), '', () => api.setBay(k), { k });
  if (shelf < 0) shelf = Math.max(0, SHELVES.findIndex((s) => s.includes(pieceIn(api.code(), api.bay()))));
  SHELVES.forEach((_, k) => button(shelves, 'shelf', t('shelf' + k), ICON['s' + k], () => { shelf = k; stockTray(); }, { k }));
  button(shelves, 'shelf', t('shelfMagic'), ICON.magic, () => { shelf = MAGIC; stockTray(); }, { k: MAGIC });
  const stockTray = () => {
    tray.textContent = '';
    if (shelf === MAGIC) { for (const [ch, id] of Object.entries(RULES)) button(tray, 'rule', t('r_' + id), `${ICON[ch]}<span>${t('rs_' + id)}</span>`, () => api.setRule(ch), { r: ch });
      // …and as tall as the others, or the shelves would move from under his finger
      for (let k = 0; k < 4; k++) { const b = button(tray, 'gap', '', '', () => {}); b.disabled = true; b.tabIndex = -1; b.style.visibility = 'hidden'; } return; }
    for (const ch of SHELVES[shelf]) button(tray, 'card', t('p_' + PIECES[ch].id), `<i class="pic"></i><span>${t('p_' + PIECES[ch].id)}</span>`, () => api.put(ch), { ch }).firstChild.style.backgroundPosition = at(ch);
  };
  stockTray();
  const undo = button(foot, 'undo', t('undo'), ICON.undo, api.undo);
  button(foot, 'dice', t('dice'), ICON.dice, api.dice);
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
    for (const b of shelves.children) b.setAttribute('aria-pressed', String(Number(b.dataset.k) === shelf));
    for (const b of tray.children) b.setAttribute('aria-pressed', String(b.dataset.r ? b.dataset.r === ruleIn(code) : b.dataset.ch === pieceIn(code, bay)));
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
