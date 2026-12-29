// EERI: THE CONTROLLER, AS A PICTURE. Shown once on the front page when a pad is
// first touched, and from the menu whenever anybody wants it. Four things are
// pointed at, because four things do something.
import { t } from './lang.js?v=107';

const CSS = `
#padCard { position: fixed; inset: 0; z-index: 20; display: grid; place-items: center; background: rgba(12,9,6,0.72); font-family: system-ui, sans-serif; }
#padCard .in { box-sizing: border-box; width: min(94vw, 620px); max-height: 94vh; overflow-y: auto; display: grid; gap: 10px; justify-items: center; padding: 16px;
  background: #fff6e0; color: #2a2018; border: 4px solid #14100c; border-radius: 18px; box-shadow: 0 8px 0 rgba(0,0,0,0.35); }
#padCard svg { width: 100%; max-height: 58vh; display: block; }
#padCard p { margin: 0; font: 600 14px/1.4 system-ui, sans-serif; text-align: center; max-width: 34em; }
#padCard button { min-height: 52px; min-width: 150px; border: 3px solid #14100c; border-radius: 12px; background: #ffb01f; color: #2a2018; font: 900 20px/1 system-ui, sans-serif; cursor: pointer; touch-action: manipulation; }
#padCard button:focus-visible { outline: 4px solid #3fa7e0; outline-offset: 3px; }`;

let el = null, shut = null;
export const padCardOpen = () => !!el;
export function closePadCard() { shut?.(); }

export function padCard(kind = 'ps') {
  if (el) return;
  if (!document.getElementById('padCss')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'padCss', textContent: CSS }));
  const xb = kind === 'xb', word = (x, y, s, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="system-ui, sans-serif" font-weight="900" font-size="21" fill="#2a2018">${s}</text>`;
  const line = (d) => `<path d="${d}" fill="none" stroke="#d8402f" stroke-width="4" stroke-linecap="round"/>`;
  const face = (x, y, on, draw) => `<g transform="translate(${x} ${y})"><circle r="${on ? 21 : 15}" fill="${on ? '#d8402f' : '#cfd6de'}" stroke="#14100c" stroke-width="3"/>${draw}</g>`;
  const A = xb ? '<text y="8" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="23" fill="#fff">A</text>' : '<path d="M-8-8 8 8M8-8-8 8" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>';
  const B = xb ? '<text y="8" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="23" fill="#fff">B</text>' : '<circle r="9" fill="none" stroke="#fff" stroke-width="4.500"/>';
  el = document.createElement('div'); el.id = 'padCard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', t('padHelp'));
  el.innerHTML = `<div class="in"><svg viewBox="0 0 620 380" role="img" aria-label="${t('padMove')}, ${t('padJump')}, ${t('padAct')}, ${t('padMenu')}">
    <path d="M170 96Q310 74 450 96Q506 104 528 178L556 296Q562 344 524 344Q496 344 474 306L448 262H172L146 306Q124 344 96 344Q58 344 64 296L92 178Q114 104 170 96Z" fill="#f4f6f9" stroke="#14100c" stroke-width="5" stroke-linejoin="round"/>
    <path d="M214 92H406L392 186H228Z" fill="#dfe6ee" stroke="#14100c" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#2f3440" stroke="#14100c" stroke-width="3"><path d="M138 142h18v18h18v18h-18v18h-18v-18h-18v-18h18z"/><circle cx="376" cy="232" r="31"/></g>
    <circle cx="244" cy="232" r="33" fill="#d8402f" stroke="#14100c" stroke-width="4"/><circle cx="244" cy="232" r="20" fill="#2f3440"/>
    <path d="M244 192v-9M244 272v9M204 232h-9M284 232h9" stroke="#d8402f" stroke-width="6" stroke-linecap="round"/>
    ${face(473, 132, false, '')}${face(436, 169, false, '')}${face(473, 206, true, A)}${face(510, 169, true, B)}
    <rect x="420" y="104" width="12" height="25" rx="6" fill="#d8402f" stroke="#14100c" stroke-width="3"/><rect x="188" y="104" width="12" height="25" rx="6" fill="#cfd6de" stroke="#14100c" stroke-width="3"/>
    ${line('M244 288V352')}${line('M473 230V288Q473 352 452 356')}${line('M524 152L548 62')}${line('M426 100V62')}
    ${word(244, 374, t('padMove'))}${word(446, 374, t('padJump'))}${word(606, 48, t('padAct'), 'end')}${word(360, 48, t('padMenu'))}</svg>
    ${xb ? '' : `<p>${t('padPair')}</p>`}<button type="button">${t('ok')}</button></div>`;
  document.body.appendChild(el);
  const back = document.activeElement, b = el.querySelector('button');
  // the pad that opened it can shut it: any of its own buttons, once it has let go of them all
  let raf = 0, clear = false;
  const look = () => {
    const on = [...(navigator.getGamepads?.() || [])].some((p) => p?.buttons.some((q) => q.pressed));
    if (!on) clear = true; else if (clear) return shut();
    raf = requestAnimationFrame(look);
  };
  shut = () => { cancelAnimationFrame(raf); el?.remove(); el = null; shut = null; removeEventListener('keydown', key, true); back?.focus?.({ preventScroll: true }); };
  const key = (e) => { if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); shut?.(); } };
  addEventListener('keydown', key, true);
  b.addEventListener('click', () => shut?.());
  b.focus({ preventScroll: true });
  raf = requestAnimationFrame(look);
}
