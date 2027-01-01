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
// which one is this? The menu says so, and test/toy.cjs holds it to VERSIONS.md
export const VERSION = 'v25.0';

export const LANGS = ['fi', 'en', 'ja'];

export const STRINGS = {
  en: {
    // his own site (js/maker.js)
    secret: 'HIDDEN ROOM', own: 'MY SITE', build: 'BUILD', play: 'PLAY', undo: 'take it back', send: 'send it to somebody', sent: 'LINK COPIED', ownDone: 'YOU BUILT THAT!',
    p_bolts: 'BOLTS', p_steps: 'STEPS', p_hole: 'HOLE', p_ladder: 'LADDER', p_tarp: 'BOUNCE', p_water: 'WATER', p_belt: 'BELT', p_hopper: 'HOPPER', p_roller: 'ROLLER', p_steam: 'STEAM', p_ball: 'SWINGER', p_digger: 'DIGGER', p_crane: 'WRECKER', p_pump: 'PUMP', p_floor: 'FLOOR',
    p_hill: 'HILL', p_leap: 'LEAP', p_slope: 'SLOPE', p_house: 'HOUSE', p_oak: 'OAK', p_mill: 'SAWMILL', p_shed: 'SHED', p_feller: 'FELLER', p_washer: 'WASHER', p_bear: 'BEAR', p_wire: 'WIRE', p_fox: 'FOX', p_hay: 'HAY', p_swing: 'SWING', p_well: 'WELL', p_sheep: 'SHEEP', p_hens: 'HENS', p_dog: 'DOG', p_wheat: 'WHEAT', p_badger: 'BADGER', p_mud: 'MUD', p_wash: 'CAR WASH', p_bubble: 'BUBBLE', p_bubbles: '2 BUBBLES', p_lanterns: 'LANTERNS', p_clock: 'CLOCK', p_kiosk: 'KIOSK',
    p_boxes: 'BOXES', p_trap: 'OOPS!', p_boards: 'BOARDS', p_geyser: 'WHOOSH', p_raft: 'RAFT', p_timber: 'TIMBER', p_trees: 'TREES', p_dark: 'DARK', p_bulbs: 'LAMPS', p_throw: 'THROW', p_bowl: 'BOWLING', p_drum: 'DRUM', p_lifttruck: 'LIFT', p_lamp: 'BIG LAMP', p_flattener: 'SQUASHER', p_bucket: 'SNAPPER', p_crab: 'CRAB', p_hoist: 'HOIST', p_loose: 'WOBBLY', p_pipe: 'PIPE', p_stones: 'PONDS',
    shelf0: 'things that happen', shelf1: 'machines and robots', shelf2: 'hills and houses', shelf3: 'ways to go', shelf4: 'the farm', shelf5: 'water', shelfMagic: 'magic', rs_moon: 'MOON', rs_snow: 'SNOW', rs_tiny: 'TINY', r_moon: 'moon jumping', r_snow: 'snow', r_tiny: 'tiny Eeri', dice: 'surprise me', extras: 'MORE SITES',
    padHelp: 'CONTROLLER', padMove: 'RUN · CLIMB', padJump: 'JUMP · DO THE JOB', padAct: 'THROW · GET IN', padMenu: 'MENU', padPair: 'To connect a DualSense: hold CREATE and PS together until the light blinks, then choose it in Bluetooth.', ok: 'OK',
    cont: 'CARRY ON', again: 'FROM THE START', levels: 'PICK A LEVEL',
    hToss: 'Ⓑ  THROW!',
    // the one thing to do in each level (js/goals.js)
    g0: 'BUILD THE HOUSE!', g1: 'START THE BALL MACHINE!', g2: 'BUILD THE BRIDGE!', g3: 'RIDE THE WHALE!', g4: 'WASH THE DUCKS!', g5: 'RIDE THE SUBMARINE!', g6: 'FLY THE SEED AND GROW A TREE!', g7: 'RIDE THE CATERPILLAR!', g8: 'BUILD THE LOG BRIDGE!', g9: 'LIGHT ALL THE ROCKETS!', g10: 'RIDE THE MOON!', g11: 'WAKE UP THE STARS!', g12: 'TAKE THE PIGLETS HOME!', g13: 'TAKE THE GOAT HOME!', g14: 'TAKE THE ANIMALS HOME!', g15: 'MEND THE ROAD!', g16: 'KNOCK DOWN THE CHIMNEY!', g17: 'BUILD THE TOWER!', gWon: 'YOU DID IT!',
    friend: 'A NEW FRIEND!',
    goldBolt: 'GOLDEN BOLT!',
    friends: 'friends',
    theEnd: 'ALL DONE!',
    endLine: 'the whole site is finished, and it was you',
    endMore: 'PLAY MORE',
    // the twelve levels and the four buildings, in campaign order
    n0: 'GROUNDWORKS', n1: 'THE SCAFFOLD', n2: 'THE HIGH WALL', n3: 'THE WET TRENCH',
    n4: 'THE PIPE RUN', n5: 'THE PUMPHOUSE', n6: 'THE CUT BANK', n7: 'THE TIMBER LIFT',
    n8: 'ROOT WORKS', n9: 'THE NIGHT SHIFT', n10: 'THE LIT SCAFFOLD', n11: 'LAST LIGHTS', n12: 'THE FARM', n13: 'THE HARVEST', n14: 'THE NEW BARN', n15: 'THE YARD', n16: 'THE STEEL FRAME', n17: 'THE TOP',
    b0: 'the tower', b1: 'the pumphouse', b2: 'the lodge', b3: 'the depot', b4: 'the barn', b5: 'the house',
    woof: 'WOOF!', thanks: 'THANKS!',
    m_music: 'MUSIC', m_sound: 'SOUNDS',
    dress: 'dress up', dressAll: 'more in the prize machine',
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
    checkpoint: 'CHECKPOINT', hello: 'HI!',
    siteClear: 'SITE CLEAR',
    // the in-play prompts. A prompt never names a key (DESIGN §5) —
    // a key name is no help to a thumb or a pad, and the glyphs are
    // exactly what the on-screen buttons show.
    hFoot: '◀ ▶  RUN     Ⓐ  JUMP',
    hSlide: '▼  SLIDE!', dressNone: 'NOTHING ON',
    hLadder: '▲  CLIMB!',
    hFlag: '▶  GOAL!',
    hFetchBack: '◀  WAKE IT UP!',
    hFetchOn: '▶  WAKE IT UP!',
    hWary: 'WAIT!',
    hNear: 'Ⓑ  HOP IN!',
    hPipe: 'Ⓑ  PIPE!',
    hRide: '▶  DRIVE!',
    hBack: '◀  DRIVE!',
    hDig: 'Ⓐ  DIG!',
    hFell: 'Ⓐ  SAW!',
    hFlatten: '▶  SQUASH IT!',
    hDrain: 'Ⓐ  PUMP!', hPour: 'Ⓐ  POUR!',
    hRise: '▲  UP YOU GO!',
    hAimUp: '▲  SHINE ON IT!',
    hAimDown: '▼  SHINE ON IT!', hHoseUp: '▲  WASH IT!', hHoseDown: '▼  WASH IT!',
    hHeave: 'Ⓐ  PULL THE ROPE!', hFlutter: 'Ⓐ  FLUTTER UP!',
    hStars: 'Ⓐ  TO THE STARS!', hToot: 'Ⓐ  TOOT!', hBubble: '◀ ▶  FLOAT     Ⓐ  POP!', hFloat: 'Ⓐ  UP, UP!', hBasket: '▲ ▼  UP     ▶  DRIVE',
    hSling: 'Ⓐ  LIFT!',
    hCarry: '▶  CARRY IT!',
    hSeat: 'Ⓐ  LOWER IT!',
    hSmash: 'Ⓐ  SMASH!',
    hHop: 'Ⓑ  HOP OUT!',
    hOut: '▶  WAY OUT!',
  },
  fi: {
    // his own site (js/maker.js)
    secret: 'SALAHUONE', own: 'OMA TYÖMAA', build: 'RAKENNA', play: 'PELAA', undo: 'peru', send: 'lähetä kaverille', sent: 'LINKKI KOPIOITU', ownDone: 'SINÄ TEIT TÄMÄN!',
    p_bolts: 'MUTTERIT', p_steps: 'PORTAAT', p_hole: 'KUOPPA', p_ladder: 'TIKKAAT', p_tarp: 'POMPPU', p_water: 'VESI', p_belt: 'HIHNA', p_hopper: 'HYPPIJÄ', p_roller: 'RULLA', p_steam: 'HÖYRY', p_ball: 'HEILURI', p_digger: 'KAIVURI', p_crane: 'PURKURI', p_pump: 'PUMPPU', p_floor: 'LATTIA',
    p_hill: 'MÄKI', p_leap: 'HYPPY', p_slope: 'RINNE', p_house: 'TALO', p_oak: 'TAMMI', p_mill: 'SAHA', p_shed: 'HALLI', p_feller: 'METSURI', p_washer: 'PESURI', p_bear: 'KARHU', p_wire: 'VAIJERI', p_fox: 'KETTU', p_hay: 'HEINÄT', p_swing: 'KEINU', p_well: 'KAIVO', p_sheep: 'LAMMAS', p_hens: 'KANAT', p_dog: 'KOIRA', p_wheat: 'VILJA', p_badger: 'MÄYRÄ', p_mud: 'MUTA', p_wash: 'PESULA', p_bubble: 'KUPLA', p_bubbles: '2 KUPLAA', p_lanterns: 'LYHDYT', p_clock: 'KELLO', p_kiosk: 'KIOSKI',
    p_boxes: 'LAATIKOT', p_trap: 'HUPS!', p_boards: 'LAUDAT', p_geyser: 'SUIHKU', p_raft: 'LAUTTA', p_timber: 'PUU', p_trees: 'METSÄ', p_dark: 'PIMEÄ', p_bulbs: 'LAMPUT', p_throw: 'HEITTO', p_bowl: 'KEILAUS', p_drum: 'RUMPU', p_lifttruck: 'NOSTIN', p_lamp: 'VALO', p_flattener: 'JYRÄ', p_bucket: 'NAPSU', p_crab: 'RAPU', p_hoist: 'HISSI', p_loose: 'HUOJU', p_pipe: 'PUTKI', p_stones: 'LAMMET',
    shelf0: 'mitä tapahtuu', shelf1: 'koneet ja robotit', shelf2: 'mäet ja talot', shelf3: 'reitit', shelf4: 'maatila', shelf5: 'vesi', shelfMagic: 'taika', rs_moon: 'KUU', rs_snow: 'LUMI', rs_tiny: 'PIENI', r_moon: 'kuuhyppy', r_snow: 'lumi', r_tiny: 'pikku-Eeri', dice: 'yllätä minut', extras: 'LISÄÄ TYÖMAITA',
    padHelp: 'OHJAIN', padMove: 'JUOKSE · KIIPEÄ', padJump: 'HYPPÄÄ · TEE TYÖ', padAct: 'HEITÄ · KYYTIIN', padMenu: 'VALIKKO', padPair: 'DualSensen yhdistäminen: pidä CREATE ja PS yhtä aikaa pohjassa, kunnes valo vilkkuu. Valitse ohjain Bluetooth-asetuksista.', ok: 'OK',
    cont: 'JATKA', again: 'ALUSTA', levels: 'VALITSE TASO',
    hToss: 'Ⓑ  HEITÄ!',
    // the one thing to do in each level (js/goals.js)
    g0: 'RAKENNA TALO!', g1: 'KÄYNNISTÄ PALLOKONE!', g2: 'RAKENNA SILTA!', g3: 'RATSASTA VALAALLA!', g4: 'PESE ANKAT!', g5: 'AJA SUKELLUSVENEELLÄ!', g6: 'LENNÄ SIEMENELLÄ JA KASVATA PUU!', g7: 'RATSASTA TOUKALLA!', g8: 'RAKENNA TUKKISILTA!', g9: 'SYTYTÄ KAIKKI RAKETIT!', g10: 'RATSASTA KUULLA!', g11: 'HERÄTÄ TÄHDET!', g12: 'VIE POSSUT KOTIIN!', g13: 'VIE VUOHI KOTIIN!', g14: 'VIE ELÄIMET KOTIIN!', g15: 'KORJAA TIE!', g16: 'KAADA PIIPPU!', g17: 'RAKENNA TORNI!', gWon: 'SINÄ TEIT SEN!',
    friend: 'UUSI KAVERI!',
    goldBolt: 'KULTAPULTTI!',
    friends: 'kaverit',
    theEnd: 'VALMISTA TULI!',
    endLine: 'koko työmaa on valmis, ja sinä teit sen',
    endMore: 'PELAA LISÄÄ',
    // the twelve levels and the four buildings, in campaign order
    n0: 'KAIVUUTYÖT', n1: 'TELINEET', n2: 'KORKEA MUURI', n3: 'MÄRKÄ OJA',
    n4: 'PUTKIREITTI', n5: 'PUMPPAAMO', n6: 'JYRKKÄ RINNE', n7: 'TUKKIEN NOSTO',
    n8: 'JUURAKKO', n9: 'YÖVUORO', n10: 'VALOJEN TELINE', n11: 'VIIMEISET VALOT', n12: 'MAATILA', n13: 'ELONKORJUU', n14: 'UUSI NAVETTA', n15: 'KONEPIHA', n16: 'TERÄSRUNKO', n17: 'HUIPPU',
    b0: 'torni', b1: 'pumppaamo', b2: 'maja', b3: 'varikko', b4: 'lato', b5: 'talo',
    woof: 'HAU!', thanks: 'KIITOS!',
    m_music: 'MUSIIKKI', m_sound: 'ÄÄNET',
    dress: 'pukeudu', dressAll: 'lisää palkintokoneesta',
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
    checkpoint: 'VÄLIPISTE', hello: 'HEI!',
    siteClear: 'TYÖMAA VALMIS',
    // the in-play prompts. A prompt never names a key (DESIGN §5) —
    // a key name is no help to a thumb or a pad, and the glyphs are
    // exactly what the on-screen buttons show.
    hFoot: '◀ ▶  JUOKSE     Ⓐ  HYPPÄÄ',
    hSlide: '▼  LIU’U!', dressNone: 'ILMAN ASUA',
    hLadder: '▲  KIIPEÄ!',
    hFlag: '▶  MAALI!',
    hFetchBack: '◀  HERÄTÄ KONE!',
    hFetchOn: '▶  HERÄTÄ KONE!',
    hWary: 'ODOTA!',
    hNear: 'Ⓑ  KYYTIIN!',
    hPipe: 'Ⓑ  PUTKEEN!',
    hRide: '▶  AJA!',
    hBack: '◀  AJA!',
    hDig: 'Ⓐ  KAIVA!',
    hFell: 'Ⓐ  SAHAA!',
    hFlatten: '▶  AJA YLI!',
    hDrain: 'Ⓐ  PUMPPAA!', hPour: 'Ⓐ  KAADA!',
    hRise: '▲  YLÖS!',
    hAimUp: '▲  VALAISE!',
    hAimDown: '▼  VALAISE!', hHoseUp: '▲  PESE!', hHoseDown: '▼  PESE!',
    hHeave: 'Ⓐ  VEDÄ KÖYDESTÄ!', hFlutter: 'Ⓐ  LENNÄ YLÖS!',
    hStars: 'Ⓐ  TÄHTIIN!', hToot: 'Ⓐ  TÖÖT!', hBubble: '◀ ▶  LEIJU     Ⓐ  POKS!', hFloat: 'Ⓐ  YLÖS!', hBasket: '▲ ▼  YLÖS     ▶  AJA',
    hSling: 'Ⓐ  NOSTA!',
    hCarry: '▶  VIE!',
    hSeat: 'Ⓐ  LASKE!',
    hSmash: 'Ⓐ  LYÖ!',
    hHop: 'Ⓑ  ULOS!',
    hOut: '▶  ULOS!',
  },
  ja: {
    // his own site (js/maker.js)
    secret: 'ひみつの へや', own: 'じぶんの現場', build: 'つくる', play: 'あそぶ', undo: 'もどす', send: 'だれかに おくる', sent: 'リンクを コピーしたよ', ownDone: 'きみが つくった！',
    p_bolts: 'ナット', p_steps: 'かいだん', p_hole: 'あな', p_ladder: 'はしご', p_tarp: 'トランポリン', p_water: 'みず', p_belt: 'ベルト', p_hopper: 'ぴょん', p_roller: 'ローラー', p_steam: 'ゆげ', p_ball: 'ブランコだま', p_digger: 'ショベル', p_crane: 'てっきゅうしゃ', p_pump: 'ポンプ', p_floor: 'ゆか',
    p_hill: 'おか', p_leap: 'とびおり', p_slope: 'さか', p_house: 'いえ', p_oak: 'おおきなき', p_mill: 'せいざいしょ', p_shed: 'そうこ', p_feller: 'きこり', p_washer: 'せんしゃ', p_bear: 'くま', p_wire: 'ロープ', p_fox: 'きつね', p_hay: 'ほしくさ', p_swing: 'ブランコ', p_well: 'いど', p_sheep: 'ひつじ', p_hens: 'にわとり', p_dog: 'いぬ', p_wheat: 'むぎ', p_badger: 'あなぐま', p_mud: 'どろ', p_wash: 'あらいば', p_bubble: 'しゃぼんだま', p_bubbles: 'しゃぼん 2こ', p_lanterns: 'ちょうちん', p_clock: 'とけい', p_kiosk: 'ばいてん',
    p_boxes: 'はこ', p_trap: 'おっと', p_boards: 'いた', p_geyser: 'ふんすい', p_raft: 'いかだ', p_timber: 'まるた', p_trees: 'もり', p_dark: 'まっくら', p_bulbs: 'でんき', p_throw: 'なげる', p_bowl: 'ボウリング', p_drum: 'たいこ', p_lifttruck: 'リフト', p_lamp: 'ライト', p_flattener: 'ぺたんこ', p_bucket: 'パックン', p_crab: 'カニ', p_hoist: 'エレベーター', p_loose: 'ぐらぐら', p_pipe: 'どかん', p_stones: 'いけ',
    shelf0: 'おこること', shelf1: 'きかいと ロボット', shelf2: 'おかと いえ', shelf3: 'みち', shelf4: 'のうじょう', shelf5: 'みず', shelfMagic: 'まほう', rs_moon: 'つき', rs_snow: 'ゆき', rs_tiny: 'ちいさい', r_moon: 'つきの ジャンプ', r_snow: 'ゆき', r_tiny: 'ちいさい エーリ', dice: 'おまかせ', extras: 'もっと 現場',
    padHelp: 'コントローラー', padMove: 'はしる・のぼる', padJump: 'ジャンプ・しごと', padAct: 'なげる・のる', padMenu: 'メニュー', padPair: 'DualSenseの つなぎかた：CREATEと PSボタンを ひかりが てんめつするまで おして、Bluetoothで えらぶ。', ok: 'OK',
    cont: 'つづける', again: 'さいしょから', levels: 'レベルをえらぶ',
    hToss: 'Ⓑ  なげよう！',
    // the one thing to do in each level (js/goals.js)
    g0: 'いえを たてよう！', g1: 'ボールの きかいを うごかそう！', g2: 'はしを かけよう！', g3: 'くじらに のろう！', g4: 'あひるを あらおう！', g5: 'せんすいかんに のろう！', g6: 'たねで とんで きを そだてよう！', g7: 'いもむしに のろう！', g8: 'まるたの はしを かけよう！', g9: 'はなびを ぜんぶ あげよう！', g10: 'つきに のろう！', g11: 'ほしを おこそう！', g12: 'こぶたを おうちへ！', g13: 'やぎを おうちへ！', g14: 'みんなを おうちへ！', g15: 'みちを なおそう！', g16: 'えんとつを たおそう！', g17: 'とうを たてよう！', gWon: 'できた！',
    friend: 'あたらしい ともだち！',
    goldBolt: 'きんの ボルト！',
    friends: 'ともだち',
    theEnd: 'ぜんぶ かんせい！',
    endLine: 'げんばが できあがった。きみが つくったんだよ',
    endMore: 'もっと あそぶ',
    // the twelve levels and the four buildings, in campaign order
    n0: 'つちほり', n1: 'あしば', n2: 'たかい かべ', n3: 'みずびたしの みぞ',
    n4: 'パイプの みち', n5: 'ポンプごや', n6: 'けわしい がけ', n7: 'まるたはこび',
    n8: 'ねっこの した', n9: 'よるの しごと', n10: 'ひかる あしば', n11: 'さいごの あかり', n12: 'ぼくじょう', n13: 'むぎの しゅうかく', n14: 'あたらしい なや', n15: 'こうじの ひろば', n16: 'てつの ほねぐみ', n17: 'てっぺん',
    b0: 'とう', b1: 'ポンプごや', b2: 'やまごや', b3: 'しゃこ', b4: 'なや', b5: 'いえ',
    woof: 'ワン！', thanks: 'ありがとう',
    m_music: 'おんがく', m_sound: 'おと',
    dress: 'きがえ', dressAll: 'もっと ガチャで',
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
    checkpoint: 'チェックポイント', hello: 'やあ!',
    siteClear: 'げんば クリア',
    // the in-play prompts. A prompt never names a key (DESIGN §5) —
    // a key name is no help to a thumb or a pad, and the glyphs are
    // exactly what the on-screen buttons show.
    hFoot: '◀ ▶  はしる     Ⓐ  ジャンプ',
    hSlide: '▼  すべろう！', dressNone: 'なにも きない',
    hLadder: '▲  のぼろう！',
    hFlag: '▶  ゴール！',
    hFetchBack: '◀  おこそう！',
    hFetchOn: '▶  おこそう！',
    hWary: 'まって！',
    hNear: 'Ⓑ  のろう！',
    hPipe: 'Ⓑ  どかん！',
    hRide: '▶  すすもう！',
    hBack: '◀  すすもう！',
    hDig: 'Ⓐ  ほろう！',
    hFell: 'Ⓐ  きろう！',
    hFlatten: '▶  ぺちゃんこ！',
    hDrain: 'Ⓐ  すいあげよう！', hPour: 'Ⓐ  いれよう！',
    hRise: '▲  うえへ！',
    hAimUp: '▲  てらそう！',
    hAimDown: '▼  てらそう！', hHoseUp: '▲  あらおう！', hHoseDown: '▼  あらおう！',
    hHeave: 'Ⓐ  ロープを ひこう！', hFlutter: 'Ⓐ  ふわっと うえへ！',
    hStars: 'Ⓐ  ほしへ ジャンプ！', hToot: 'Ⓐ  ポーッ！', hBubble: '◀ ▶  ふわふわ     Ⓐ  パチン！', hFloat: 'Ⓐ  うえへ！', hBasket: '▲ ▼  うえへ     ▶  すすめ',
    hSling: 'Ⓐ  つりあげよう！',
    hCarry: '▶  はこぼう！',
    hSeat: 'Ⓐ  おろそう！',
    hSmash: 'Ⓐ  ドーン！',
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

// what comes out of the prize machine, one word each: [en, fi, ja]
const WEAR = {
  digger: ['DIGGER', 'KAIVURI', 'ショベル'],
  cow: ['COW', 'LEHMÄ', 'うし'],
  engine: ['TRAIN', 'JUNA', 'きしゃ'],
  fox: ['FOX', 'KETTU', 'きつね'],
  barn: ['BARN', 'LATO', 'なや'],
  duck: ['DUCK', 'ANKKA', 'あひる'],
  tractor: ['TRACTOR', 'TRAKTORI', 'トラクター'],
  moose: ['MOOSE', 'HIRVI', 'ヘラジカ'],
  boat: ['BOAT', 'LAIVA', 'ふね'],
  sheep: ['SHEEP', 'LAMMAS', 'ひつじ'],
  mower: ['MOWER', 'LEIKKURI', 'くさかり'],
  horse: ['HORSE', 'HEVONEN', 'うま'],
  tank: ['TANKER', 'SÄILIÖ', 'タンク'],
  bear: ['BEAR', 'KARHU', 'くま'],
  rooster: ['ROOSTER', 'KUKKO', 'おんどり'],
  coach: ['WAGON', 'VAUNU', 'きゃくしゃ'],
  pig: ['PIG', 'POSSU', 'ぶた'],
  chest: ['APPLES', 'OMENAT', 'りんご'],
  squirrel: ['SQUIRREL', 'ORAVA', 'りす'],
  hen: ['HEN', 'KANA', 'めんどり'],
  hare: ['HARE', 'JÄNIS', 'のうさぎ'],
  dog: ['DOG', 'KOIRA', 'いぬ'],
  badger: ['BADGER', 'MÄYRÄ', 'あなぐま'],
  goat: ['GOAT', 'VUOHI', 'やぎ'],
};
export const costumeName = (n) => (WEAR[n] || [n, n, n])[lang() === 'fi' ? 1 : lang() === 'ja' ? 2 : 0];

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
