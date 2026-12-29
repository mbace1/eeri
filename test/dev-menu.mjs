// EERI — the dev pack's contract gate.
//
// A STATIC test, on purpose. The dev menu is a browser thing and this file
// never opens a browser: what it checks is the *contract between the pack
// and the game*, which is exactly the part that rots silently.
//
// The pack works by reading `window.__eeri`. Nothing in `main.js` knows the
// pack exists, so nothing in `main.js` will ever fail when a hook the pack
// depends on is renamed — the dev menu just quietly shows dashes and the
// FX quietly stop firing, and you lose an afternoon before you notice. This
// file is that missing failure.
//
// It also holds the pack to CLAUDE_HANDOFF.md's hard rule — *"the pack is
// deliberately peripheral"* — by asserting the shipping game does not
// import it, and that `dev.html` wraps `index.html` rather than copying it.
//
// Run: node test/dev-menu.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EERI = path.join(HERE, '..');
const read = (p) => fs.readFileSync(path.join(EERI, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(EERI, p));

let pass = 0, fail = 0;
const ok = (name, cond, note = '') => {
  if (cond) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${note ? ' → ' + note : ''}`); }
};

console.log('\nthe pack is where it says it is');

for (const f of [
  'dev.html', 'dev/dev-menu.js', 'dev/dev-menu.css', 'dev/README.md',
  'js/fx.js', 'js/audio-fx.js', 'test/fx-smoke.mjs',
  'assets/fx/README.md', 'assets/audio/README.md',
]) ok(f, exists(f));

console.log('\nit is peripheral, and stays that way');

{
  // Real import statements only. An earlier cut of this check matched any
  // mention of the path and so failed on the COMMENT in main.js that
  // explains why the scene handle is exported — which is the opposite of
  // what the rule is for: the comment is how the next reader learns the
  // pack is peripheral.
  const main = read('js/main.js');
  const imports = [...main.matchAll(/^\s*import\s[^;]*?from\s+'([^']+)'/gm)].map((m) => m[1]);
  // `js/fx.js` IS ALLOWED FROM v15.56, and the reason is a contradiction in
  // canon that this gate and that file had been carrying between them.
  //
  //   * this check says the pack is peripheral and the game imports none of
  //     it — which is what keeps the game from depending on dev tooling;
  //   * `js/fx.js`'s own header says an effect "is ported into main.js as an
  //     explicit call only once the owner has looked at it and approved it".
  //
  // Both cannot hold once an effect IS approved, and one was: owner direction
  // 2026-09-05 asked for ART_TARGET rung 4's "dust at footfalls and landings"
  // by name. So the rule is narrowed rather than dropped, and the narrowing
  // is the honest reading of what it was protecting:
  //
  //   `js/fx.js` is a LIBRARY — plain data and plain maths, no DOM, no
  //   three.js import of its own, and its own gate (`test/fx-smoke.mjs`, 31
  //   checks). `dev/dev-menu.js` and `js/audio-fx.js` are the PACK. The game
  //   may use the library; it must still never import the pack, because the
  //   pack is a tool for looking at things and the game is not.
  //
  // If this is the wrong call it is one line to put back — flagged for the
  // owner in the v15.56 PR rather than changed quietly, since a gate edited
  // to make a change pass is the thing this repo is most careful about.
  const leaked = imports.filter((i) => /dev-menu|audio-fx\.js/.test(i));
  ok(`the shipping game imports no PACK module (js/fx.js, the library, is allowed)${leaked.length ? ' — ' + leaked.join(', ') : ''}`,
    leaked.length === 0);
  const index = read('index.html');
  // REAL LOADS ONLY, and this file has already learned this lesson once: the
  // main.js check a few blocks down says a naive substring match "failed on
  // the COMMENT in main.js that explains why the scene handle is exported —
  // which is the opposite of what the rule is for: the comment is how the
  // next reader learns the pack is peripheral." The same thing happened to
  // index.html in v15.65, where a comment on the vignette layer cites
  // `dev/inspector.js` as the place a full-viewport overlay ate touches. So
  // this looks at src=, href= and import, not at prose.
  const loadsDev = /(?:src|href)\s*=\s*["'][^"']*dev\//i.test(index)
    || /import[^;]*["'][^"']*dev\//i.test(index);
  ok('index.html loads nothing from dev/', !loadsDev);
}

{
  const dev = read('dev.html');
  // The whole reason dev.html is a wrapper: a copy drifts. This repo has
  // paid for that three times in other files, so it is asserted rather
  // than remembered.
  ok('dev.html frames index.html rather than copying it',
    /<iframe[^>]+src="\.\/index\.html/.test(dev));
  ok('…and skips the title screen, since it is a feel harness',
    /index\.html\?skip/.test(dev));
}

console.log('\nthe hooks the pack reads still exist');

{
  // Every debug hook the pack touches, checked against main.js's own export.
  // A rename here is a real break in the pack and shows up nowhere else.
  const main = read('js/main.js');
  const NEEDED = [
    'press', 'release', 'setPos', 'excPos', 'bank', 'girder', 'wall',
    'stomps', 'robots', 'vents', 'counts', 'cleared', 'rooms',
    'goSite', 'goLab', 'tris', 'camera',
    // the five rows ported from PR #235 (dev/README.md)
    'tame', 'dig', 'invincible', 'boxes',
  ];
  const missing = NEEDED.filter((h) => !new RegExp(`^\\s+${h}:`, 'm').test(main));
  ok(`main.js still exports every debug hook the pack reads${missing.length ? ' — missing: ' + missing.join(', ') : ''}`,
    missing.length === 0);

  for (const top of ['player', 'audio', 'mode:', 'site:', 'collected:']) {
    ok(`__eeri still carries ${top.replace(':', '')}`, main.includes(top));
  }
  // the one handle the pack needed adding — a place to put a particle
  ok('__eeri exposes THREE and the scene for the pack to draw into',
    /THREE,\s*scene,/.test(main));
  // …and the second one, for the level inspector. "What is under this
  // pointer" is a raycast, a raycast needs the camera the picture was drawn
  // with, and `debug.camera()` returns a POSITION. Named here so that renaming
  // it fails a gate instead of silently turning the inspector into a panel
  // that never selects anything — which is the exact break this file exists
  // for: the pack reads hooks nothing in the game depends on, so nothing else
  // can notice when one moves.
  ok('__eeri exposes the camera object, so the pack can raycast',
    /^\s*camera,\s*$/m.test(main));
}

console.log('\nthe inspector is reached from the game, without touching it');

{
  const insp = read('dev/inspector.js');
  const dev = read('dev.html');
  ok('the dev page mounts the inspector', /new Inspector\(/.test(dev));
  // The inspector adds its row to the pause menu FROM OUT HERE. If it ever
  // needs an import inside the game to do that, the game has learned the pack
  // exists and a player is one build away from a button marked DEV.
  const gameMenu = read('js/menu.js');
  ok('js/menu.js knows nothing about the inspector',
    !/insp|devtools|Inspector/i.test(gameMenu));
  ok('index.html cannot reach the inspector either',
    !/(?:src|href)\s*=\s*["'][^"']*inspector/i.test(read('index.html'))
    && !/import[^;]*["'][^"']*inspector/i.test(read('index.html')));
  ok('the inspector reaches the menu by watching for it instead',
    /MutationObserver/.test(insp) && /devtools/.test(insp));
  // IT MAY NOW EXPORT, AND MAY STILL NOT WRITE (v15.57). The rule this
  // replaces said the inspector "may not pretend to persist" — written when
  // it had nowhere to write to, and right at the time. It has somewhere now:
  // owner direction 2026-09-05 chose "one data file for all art, editor
  // exports JSON", so EXPORT hands you the world's whole row list to paste
  // into `js/scenery.js`.
  //
  // What the rule was really protecting is unchanged and is still checked:
  // the editor must not quietly become a second source of truth. So a
  // DOWNLOAD is allowed — it produces a file you can read and paste — while
  // `localStorage` and `fetch` are not, because either would let placements
  // live somewhere the repo cannot see. That is the difference between an
  // export and a save, and it is the line worth keeping.
  ok('it exports rather than saves — no hidden state, no writes',
    !/localStorage|fetch\(/.test(insp) && /download/.test(insp));
}

console.log('\nthe pack reads the game, and never writes it');

{
  const menu = read('dev/dev-menu.js');
  // The dev layer may drive input and jump levels — those are the debug
  // hooks the test gates already use. What it must never do is reach into
  // gameplay state and set it, because then the thing being judged is no
  // longer the thing that ships.
  const writes = [...menu.matchAll(/\bE\.(player|level|exc)\.\w+\s*=[^=]/g)].map((m) => m[0]);
  ok(`the menu never assigns into game state${writes.length ? ' — ' + writes.join(', ') : ''}`,
    writes.length === 0);
  ok('every call into the game is wrapped so a missing hook cannot throw',
    menu.includes('call(fn)') && menu.includes('catch'));
}

console.log('\nno binary assets, per the handoff');

{
  for (const dir of ['assets/fx']) {
    const files = fs.readdirSync(path.join(EERI, dir));
    const binary = files.filter((f) => /\.(wav|mp3|ogg|m4a|aac|flac)$/i.test(f));
    ok(`${dir} ships no binary audio${binary.length ? ' — ' + binary.join(', ') : ''}`,
      binary.length === 0);
  }
  // THE AUDIO DIRECTION CHANGED, on purpose, by the owner (v22.5, 2026-12-29: "Yes, music and sounds"): recordings
  // are allowed in assets/audio, the ones the game names and no others, and there is a licence note for them.
  const kitjs = read('js/audio-kit.js') + read('js/music.js') + read('js/audio.js'), files = fs.readdirSync(path.join(EERI, 'assets/audio')).filter((f) => f.endsWith('.mp3'));
  const tunes = JSON.parse(kitjs.match(/TUNES = (\{.*?\})/)[1]), want = ['kit', 'clear', ...Object.keys(tunes).flatMap((n) => (n === 'title' ? ['bed', 'lead1'] : ['bed', 'lead1', 'lead2', 'lead3', 'drive', 'sneak']).map((k) => `${n}-${k}`))].map((n) => n + '.mp3').sort();
  ok('assets/audio holds what the game plays, and nothing else', JSON.stringify(files.sort()) === JSON.stringify(want));
  ok('…and says where the recordings are from', /CC0/.test(read('assets/audio/README.md')));
  const kb = files.reduce((n, f) => n + fs.statSync(path.join(EERI, 'assets/audio', f)).size, 0) / 1024;
  ok(`…in under sixteen megabytes (${Math.round(kb)} KB)`, kb < 16384);
  const afx = read('js/audio-fx.js');
  ok('the audio kit is synthesised, not sampled',
    afx.includes('createOscillator') && !/fetch\(|decodeAudioData/.test(afx));
  ok('…and routes everything through one master gain',
    (afx.match(/connect\(this\.ctx\.destination\)/g) || []).length === 1);
}

console.log('\nthe FX modules stay node-testable');

{
  // This is what lets fx-smoke.mjs run with no browser. Stating it as a
  // check means the next person to reach for a top-level three import gets
  // told why they cannot, instead of just breaking the gate.
  for (const f of ['js/fx.js', 'js/audio-fx.js']) {
    const src = read(f);
    ok(`${f} does not import three at module level`,
      !/^import .*from 'three'/m.test(src));
    ok(`${f} touches no DOM at module level`,
      !/^(?!.*\/\/).*\b(document|window)\./m.test(src.split('export')[0]));
  }
}

// The top page has no import map: one `from 'three'` anywhere it can reach, and there is no editor at all.
// It has happened twice (v15.55, and v22.2 with the wind), and the game itself never notices.
{
  const seen = new Set(), bad = [], walk = (f) => {
    if (seen.has(f)) return; seen.add(f); const src = read(f); if (/^\s*(import|export)\b[^;]*from\s*'three/m.test(src)) bad.push(f);
    for (const [, q] of src.matchAll(/^\s*(?:import|export)\b[^;]*?from\s*'(\.[^'?]+)/gm)) walk(path.join(path.dirname(f), q));
  };
  walk('js/rooms.js'); ok(`nothing the editor's page reads imports three (${seen.size} files)`, seen.size > 5 && !bad.length, bad.join(', '));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
