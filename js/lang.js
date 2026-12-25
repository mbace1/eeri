// EERI — the three languages.
//
// House convention, not a per-game choice: every playable thing on this
// site speaks fi / en / ja (`hub/games.js` carries all three per cabinet,
// `gameoflife/js/i18n.js` is the fullest example). Eeri had none, which
// meant a Finnish six-year-old — the actual player — read the game in
// English.
//
// Three rules, all learned elsewhere in this repo:
//
//  1. **English is the fallback, per key.** A missing Finnish string shows
//     the English one rather than a blank or a key name. That is what lets
//     a pack ship half-finished instead of not at all.
//  2. **The tongue is detected once and then obeyed.** `navigator.language`
//     picks the first guess; a choice made in the UI is persisted under
//     `eeriLang` and beats detection forever after.
//  3. **`<html lang>` is written**, because the CRT-era habit of leaving it
//     at `en` breaks a screen reader and Japanese line-breaking alike.
//
// A note kept honest: the Japanese here is written by someone who does not
// speak it natively, in the same position as `toko/js/dialogue.ja.js` —
// which carries the same caveat and a `scripts/ja-review.mjs` page for a
// native read. Treat these strings as a draft until somebody reads them.

const KEY = 'eeriLang';
export const LANGS = ['fi', 'en', 'ja'];

export const STRINGS = {
  en: {
    // his own site (js/maker.js)
    own: 'MY SITE', build: 'BUILD', play: 'PLAY', undo: 'take it back', send: 'send it to somebody', sent: 'LINK COPIED', ownDone: 'YOU BUILT THAT!',
    p_bolts: 'BOLTS', p_steps: 'STEPS', p_hole: 'HOLE', p_ladder: 'LADDER', p_tarp: 'BOUNCE', p_water: 'WATER', p_belt: 'BELT', p_hopper: 'HOPPER', p_roller: 'ROLLER', p_steam: 'STEAM', p_ball: 'BALL', p_digger: 'DIGGER', p_crane: 'CRANE', p_pump: 'PUMP', p_floor: 'FLOOR',
    p_boxes: 'BOXES', p_trap: 'OOPS!', p_boards: 'BOARDS', p_geyser: 'WHOOSH', p_raft: 'RAFT', p_timber: 'TIMBER', p_trees: 'TREES', p_dark: 'DARK', p_bulbs: 'LAMPS',
    cont: 'CARRY ON',
    hWhistle: 'Ⓑ  WHISTLE!',
    friend: 'A NEW FRIEND!',
    goldBolt: 'GOLDEN BOLT!',
    friends: 'friends',
    theEnd: 'ALL DONE!',
    endLine: 'the whole site is finished, and it was you',
    endMore: 'PLAY MORE',
    // the twelve levels and the four buildings, in campaign order
    n0: 'GROUNDWORKS', n1: 'THE SCAFFOLD', n2: 'THE HIGH WALL', n3: 'THE WET TRENCH',
    n4: 'THE PIPE RUN', n5: 'THE PUMPHOUSE', n6: 'THE CUT BANK', n7: 'THE TIMBER LIFT',
    n8: 'ROOT WORKS', n9: 'THE NIGHT SHIFT', n10: 'THE LIT SCAFFOLD', n11: 'LAST LIGHTS',
    b0: 'the tower', b1: 'the pumphouse', b2: 'the lodge', b3: 'the depot',
    mResume: 'carry on',
    mRestart: 'start this bit again',
    mHome: 'back to the arcade',
    mLevels: 'GO TO',
    mLang: 'LANGUAGE',
    ctlMenu: 'menu',
    langName: 'English',
    // the intro (owner's words, 2026-08-14 — the Finnish is the source)
    title: 'eeri',
    brief: 'adventures in a world of work machines and robots',
    start: 'START',
    // controls, as glyphs and their accessible names
    ctlLeft: 'run left',
    ctlRight: 'run right',
    ctlUp: 'climb up · raise the boom',
    ctlDown: 'climb down · dig',
    ctlJump: 'jump — and stomp what you land on',
    ctlAction: 'climb into the machine',
    hintRun: '◀ ▶ RUN   Ⓐ JUMP',
    hintClimb: '▲ ▼ CLIMB',
    hintRide: 'Ⓑ CLIMB IN',
    hintBoom: '▲ ▼ BOOM',
    // in play
    clear: 'LEVEL CLEAR',
    bolts: 'bolts',
    golden: 'golden bolts',
    // the clock-out card (DESIGN §4.3). `built` names what the golden bolts
    // put up; `builtOf` is the count under it. Neither ever scolds a low
    // number — the design's rule is that finding them shows you more of the
    // thing and never withholds anything.
    clockOut: 'CLOCKING OUT',
    blueprint: 'BLUEPRINT',
    built: 'you built',
    builtDone: 'finished, and the lights are on',
    checkpoint: 'CHECKPOINT',
    siteClear: 'SITE CLEAR',
    // the in-play prompts. A prompt never names a key (DESIGN §5) —
    // a key name is no help to a thumb or a pad, and the glyphs are
    // exactly what the on-screen buttons show.
    hFoot: '◀ ▶  RUN     Ⓐ  JUMP',
    hLadder: '▲  CLIMB!',
    hFlag: '▶  GOAL!',
    hFetchBack: '◀  WAKE IT UP!',
    hFetchOn: '▶  WAKE IT UP!',
    hWary: 'WAIT!',
    hNear: 'Ⓑ  HOP IN!',
    hPipe: 'Ⓑ  PIPE!',
    hRide: '▶  DRIVE!',
    hDig: '▼  DIG!',
    hFlatten: '▶  SQUASH IT!',
    hDrain: '▼  PUMP!',
    hRise: '▲  UP YOU GO!',
    hAimUp: '▲  SHINE ON IT!',
    hAimDown: '▼  SHINE ON IT!',
    hBasket: '▲ ▼  UP     ▶  DRIVE',
    hSling: '▼  LIFT!',
    hCarry: '▶  CARRY IT!',
    hSeat: '▼  LOWER IT!',
    hSmash: '▼  SMASH!',
    hHop: 'Ⓑ  HOP OUT!',
    hOut: '▶  WAY OUT!',
  },
  fi: {
    // his own site (js/maker.js)
    own: 'OMA TYÖMAA', build: 'RAKENNA', play: 'PELAA', undo: 'peru', send: 'lähetä kaverille', sent: 'LINKKI KOPIOITU', ownDone: 'SINÄ TEIT TÄMÄN!',
    p_bolts: 'MUTTERIT', p_steps: 'PORTAAT', p_hole: 'KUOPPA', p_ladder: 'TIKKAAT', p_tarp: 'POMPPU', p_water: 'VESI', p_belt: 'HIHNA', p_hopper: 'HYPPIJÄ', p_roller: 'RULLA', p_steam: 'HÖYRY', p_ball: 'PALLO', p_digger: 'KAIVURI', p_crane: 'NOSTURI', p_pump: 'PUMPPU', p_floor: 'LATTIA',
    p_boxes: 'LAATIKOT', p_trap: 'HUPS!', p_boards: 'LAUDAT', p_geyser: 'SUIHKU', p_raft: 'LAUTTA', p_timber: 'PUU', p_trees: 'METSÄ', p_dark: 'PIMEÄ', p_bulbs: 'LAMPUT',
    cont: 'JATKA',
    hWhistle: 'Ⓑ  VIHELLÄ!',
    friend: 'UUSI KAVERI!',
    goldBolt: 'KULTAPULTTI!',
    friends: 'kaverit',
    theEnd: 'VALMISTA TULI!',
    endLine: 'koko työmaa on valmis, ja sinä teit sen',
    endMore: 'PELAA LISÄÄ',
    // the twelve levels and the four buildings, in campaign order
    n0: 'KAIVUUTYÖT', n1: 'TELINEET', n2: 'KORKEA MUURI', n3: 'MÄRKÄ OJA',
    n4: 'PUTKIREITTI', n5: 'PUMPPAAMO', n6: 'JYRKKÄ RINNE', n7: 'TUKKIEN NOSTO',
    n8: 'JUURAKKO', n9: 'YÖVUORO', n10: 'VALOJEN TELINE', n11: 'VIIMEISET VALOT',
    b0: 'torni', b1: 'pumppaamo', b2: 'maja', b3: 'varikko',
    mResume: 'jatka',
    mRestart: 'aloita tämä kohta alusta',
    mHome: 'takaisin pelihalliin',
    mLevels: 'SIIRRY',
    mLang: 'KIELI',
    ctlMenu: 'valikko',
    langName: 'suomi',
    title: 'eeri',
    brief: 'seikkailee työkoneiden ja robottien maailmassa',
    start: 'ALOITA',
    ctlLeft: 'juokse vasemmalle',
    ctlRight: 'juokse oikealle',
    ctlUp: 'kiipeä ylös · nosta puomia',
    ctlDown: 'kiipeä alas · kaiva',
    ctlJump: 'hyppää — ja pomppaa päälle',
    ctlAction: 'kiipeä koneeseen',
    hintRun: '◀ ▶ JUOKSE   Ⓐ HYPPÄÄ',
    hintClimb: '▲ ▼ KIIPEÄ',
    hintRide: 'Ⓑ KIIPEÄ KYYTIIN',
    hintBoom: '▲ ▼ PUOMI',
    clear: 'KENTTÄ SELVÄ',
    clockOut: 'TYÖPÄIVÄ PÄÄTTYY',
    blueprint: 'PIIRUSTUS',
    built: 'rakensit:',
    builtDone: 'valmis, ja valot palavat',
    bolts: 'pultit',
    golden: 'kultapultit',
    checkpoint: 'VÄLIPISTE',
    siteClear: 'TYÖMAA VALMIS',
    // the in-play prompts. A prompt never names a key (DESIGN §5) —
    // a key name is no help to a thumb or a pad, and the glyphs are
    // exactly what the on-screen buttons show.
    hFoot: '◀ ▶  JUOKSE     Ⓐ  HYPPÄÄ',
    hLadder: '▲  KIIPEÄ!',
    hFlag: '▶  MAALI!',
    hFetchBack: '◀  HERÄTÄ KONE!',
    hFetchOn: '▶  HERÄTÄ KONE!',
    hWary: 'ODOTA!',
    hNear: 'Ⓑ  KYYTIIN!',
    hPipe: 'Ⓑ  PUTKEEN!',
    hRide: '▶  AJA!',
    hDig: '▼  KAIVA!',
    hFlatten: '▶  AJA YLI!',
    hDrain: '▼  PUMPPAA!',
    hRise: '▲  YLÖS!',
    hAimUp: '▲  VALAISE!',
    hAimDown: '▼  VALAISE!',
    hBasket: '▲ ▼  YLÖS     ▶  AJA',
    hSling: '▼  NOSTA!',
    hCarry: '▶  VIE!',
    hSeat: '▼  LASKE!',
    hSmash: '▼  LYÖ!',
    hHop: 'Ⓑ  ULOS!',
    hOut: '▶  ULOS!',
  },
  ja: {
    // his own site (js/maker.js)
    own: 'じぶんの現場', build: 'つくる', play: 'あそぶ', undo: 'もどす', send: 'だれかに おくる', sent: 'リンクを コピーしたよ', ownDone: 'きみが つくった！',
    p_bolts: 'ナット', p_steps: 'かいだん', p_hole: 'あな', p_ladder: 'はしご', p_tarp: 'トランポリン', p_water: 'みず', p_belt: 'ベルト', p_hopper: 'ぴょん', p_roller: 'ローラー', p_steam: 'ゆげ', p_ball: 'てっきゅう', p_digger: 'ショベル', p_crane: 'クレーン', p_pump: 'ポンプ', p_floor: 'ゆか',
    p_boxes: 'はこ', p_trap: 'おっと', p_boards: 'いた', p_geyser: 'ふんすい', p_raft: 'いかだ', p_timber: 'まるた', p_trees: 'もり', p_dark: 'まっくら', p_bulbs: 'でんき',
    cont: 'つづける',
    hWhistle: 'Ⓑ  ふえを ふこう！',
    friend: 'あたらしい ともだち！',
    goldBolt: 'きんの ボルト！',
    friends: 'ともだち',
    theEnd: 'ぜんぶ かんせい！',
    endLine: 'げんばが できあがった。きみが つくったんだよ',
    endMore: 'もっと あそぶ',
    // the twelve levels and the four buildings, in campaign order
    n0: 'つちほり', n1: 'あしば', n2: 'たかい かべ', n3: 'みずびたしの みぞ',
    n4: 'パイプの みち', n5: 'ポンプごや', n6: 'けわしい がけ', n7: 'まるたはこび',
    n8: 'ねっこの した', n9: 'よるの しごと', n10: 'ひかる あしば', n11: 'さいごの あかり',
    b0: 'とう', b1: 'ポンプごや', b2: 'やまごや', b3: 'しゃこ',
    mResume: 'つづける',
    mRestart: 'ここからやりなおす',
    mHome: 'アーケードにもどる',
    mLevels: 'いどう',
    mLang: 'ことば',
    ctlMenu: 'メニュー',
    langName: '日本語',
    title: 'eeri',
    // はたらくくるま is the standard Japanese category for work vehicles and
    // is exactly the register this game wants — it is what a Japanese
    // six-year-old's picture books call them.
    brief: 'はたらくくるまとロボットの世界を冒険する',
    start: 'スタート',
    ctlLeft: 'ひだりへ走る',
    ctlRight: 'みぎへ走る',
    ctlUp: 'のぼる・ブームを上げる',
    ctlDown: 'おりる・ほる',
    ctlJump: 'ジャンプ — ふんづける',
    ctlAction: '重機に乗りこむ',
    hintRun: '◀ ▶ はしる   Ⓐ ジャンプ',
    hintClimb: '▲ ▼ のぼる',
    hintRide: 'Ⓑ のりこむ',
    hintBoom: '▲ ▼ ブーム',
    clear: 'クリア',
    clockOut: 'しごとおわり',
    blueprint: 'せっけいず',
    built: 'つくったもの',
    builtDone: 'かんせい。あかりがついた',
    bolts: 'ボルト',
    golden: '金のボルト',
    checkpoint: 'チェックポイント',
    siteClear: 'げんば クリア',
    // the in-play prompts. A prompt never names a key (DESIGN §5) —
    // a key name is no help to a thumb or a pad, and the glyphs are
    // exactly what the on-screen buttons show.
    hFoot: '◀ ▶  はしる     Ⓐ  ジャンプ',
    hLadder: '▲  のぼろう！',
    hFlag: '▶  ゴール！',
    hFetchBack: '◀  おこそう！',
    hFetchOn: '▶  おこそう！',
    hWary: 'まって！',
    hNear: 'Ⓑ  のろう！',
    hPipe: 'Ⓑ  どかん！',
    hRide: '▶  すすもう！',
    hDig: '▼  ほろう！',
    hFlatten: '▶  ぺちゃんこ！',
    hDrain: '▼  すいあげよう！',
    hRise: '▲  うえへ！',
    hAimUp: '▲  てらそう！',
    hAimDown: '▼  てらそう！',
    hBasket: '▲ ▼  うえへ     ▶  すすめ',
    hSling: '▼  つりあげよう！',
    hCarry: '▶  はこぼう！',
    hSeat: '▼  おろそう！',
    hSmash: '▼  ドーン！',
    hHop: 'Ⓑ  おりよう！',
    hOut: '▶  でぐち！',
  },
};

let current = null;

/** The first guess: what the browser says, narrowed to what we speak. */
function detect() {
  for (const tag of navigator.languages || [navigator.language || 'en']) {
    const code = String(tag).toLowerCase().slice(0, 2);
    if (LANGS.includes(code)) return code;
  }
  return 'en';
}

/** The language in force. A stored choice beats detection. */
export function lang() {
  if (current) return current;
  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch { /* private mode */ }
  current = LANGS.includes(stored) ? stored : detect();
  return current;
}

/** Choose one, remember it, and tell the document. */
export function setLang(code) {
  if (!LANGS.includes(code)) return lang();
  current = code;
  try { localStorage.setItem(KEY, code); } catch { /* private mode */ }
  document.documentElement.lang = code;
  return code;
}

/** One string, with English as the per-key fallback. */
export function t(key) {
  const l = lang();
  return STRINGS[l]?.[key] ?? STRINGS.en[key] ?? key;
}

/** Move to the next language in the ring — what the intro's toggle does. */
export function cycleLang() {
  const i = LANGS.indexOf(lang());
  return setLang(LANGS[(i + 1) % LANGS.length]);
}

// write it once at import, so `<html lang>` is right before anything paints
document.documentElement.lang = lang();
