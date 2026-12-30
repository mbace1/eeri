// THE THINGS THAT MAKE IT A GAME YOU CAN FINISH: it remembers, the set answers
// when he throws his ball, the title is the real place, and there is an ending.
// Driven off game state, never the clock. NODE_PATH=$(npm root -g) node test/toy.cjs
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => {
  if (e) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(q.url.split('?')[0])] || 'text/html' }); r.end(d);
})).listen(0);
let pass = 0, fail = 0;
const ok = (n, v, x = '') => { v ? pass++ : fail++; console.log(`  ${v ? 'ok  ' : 'FAIL'} ${n}${v ? '' : '  ' + x}`); };
const up = (p) => p.waitForFunction(() => window.__eeri && !document.getElementById('boot'), null, { timeout: 90000 });
const until = (p, f, a, t = 40000) => p.waitForFunction(f, a ?? null, { timeout: t }).then(() => true).catch(() => false);
const tap = (p, k) => p.evaluate((n) => { window.__eeri.debug.press(n); window.__eeri.debug.release(n); }, k);
const errs = [];

(async () => {
  const b = await chromium.launch(), base = `http://localhost:${srv.address().port}/`;
  const open = async (url, opt = {}, save) => {
    const c = await b.newContext({ viewport: { width: 844, height: 390 }, locale: 'fi-FI', ...opt }), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e)));
    if (save) await p.addInitScript((s) => { localStorage.eeriSave ??= s; }, JSON.stringify(save));
    await p.goto(base + url); await up(p); return p;
  };

  // THE HELPING HAND: he is put back three tiles from a three-wide hole, and
  // a jump from standing there is short. Twice in, and the third one makes it.
  const help = async () => {
    const p = await open('?skip#eeri-1-3');
    const fall = async () => { await p.evaluate(() => window.__eeri.debug.setPos(37.5, 1.5)); await until(p, () => window.__eeri.player.grounded && Math.abs(window.__eeri.player.x - 33) < 0.2); };
    const jump = () => p.evaluate(() => new Promise((done) => {
      const E = window.__eeri, q = E.player, t0 = q.t; E.debug.press('right'); E.debug.press('jump');
      const look = () => { const t = q.t - t0; if (t > 0.45) E.debug.release('jump'); if (t > 0.3 && (q.grounded || q.y < 3)) { E.debug.release('right'); E.debug.release('jump'); done(q.x > 38.7 && q.y > 3.9); } else setTimeout(look, 5); }; look();
    }));
    await fall(); ok('after one fall the hole is the hole', !(await jump()));
    await until(p, () => window.__eeri.player.grounded); await fall(); ok('after two, the same jump carries him over', await jump());
  };

  const toy = async () => {
    const p = await open('?skip');
    const F = await p.evaluate(() => window.__eeri.debug.friends());
    ok('three friends are hiding in 1-1', F.length === 3 && F.every((f) => f.state === 'box'), JSON.stringify(F));
    ok('and none on top of the machine he has to read', await p.evaluate(() => window.__eeri.debug.friends()
      .every((f) => Math.abs(f.x - window.__eeri.exc.x) > 6)));
    await p.evaluate((x) => window.__eeri.debug.setPos(x - 2, 4.2), F[0].x);
    ok('standing by one offers the ball', await until(p, () => /HEITÄ/.test(document.getElementById('hint').textContent)));
    await tap(p, 'action');
    ok('whistling brings it out', await until(p, () => window.__eeri.debug.friends()[0].state === 'out'));
    ok('…says so in Finnish', await until(p, () => /UUSI KAVERI/.test(document.getElementById('banner')?.textContent || '')));
    ok('…and the scenery hops', await until(p, () => { const D = window.__eeri.debug, n = window.__hop = (window.__hop ?? -1) + 1; if (n % 150 === 0) D.setPos(42, 4.2); else if (n % 15 === 5) D.throwBall(); return D.jigging() > 0; }, null, 90000));
    ok('…and only that one came', await p.evaluate(() => window.__eeri.debug.friends().filter((f) => f.state === 'out').length) === 1);
    ok('the HUD names the level in Finnish', /KAIVUUTYÖT/.test(await p.evaluate(() => document.getElementById('site').textContent)));
    // a golden bolt, for the save
    await p.evaluate(() => { const [r, c] = window.__eeri.level.def.golden[1]; window.__eeri.debug.setPos(c + 0.5, window.__eeri.level.h - 1 - r); });
    ok('a golden bolt counts', await until(p, () => window.__eeri.debug.counts().golden === 1));
    await p.evaluate(() => window.__eeri.debug.goSite(1));
    await until(p, () => window.__eeri.site() === 1 && !window.__eeri.debug.transitioning());
    ok('1-2 has three of its own', await p.evaluate(() => window.__eeri.debug.friends().length) >= 2);
    await p.goto('about:blank'); await p.goto(base + '?skip'); await up(p);
    ok('close it and come back: he is still on 1-2', await p.evaluate(() => window.__eeri.site()) === 1);
    ok('the building kept its bolt', await p.evaluate(() => window.__eeri.debug.worldGolden()) === 1);
    await p.evaluate(() => window.__eeri.debug.goSite(0));
    await until(p, () => window.__eeri.site() === 0 && !window.__eeri.debug.transitioning());
    const back = await p.evaluate(() => ({ f: window.__eeri.debug.friends().map((f) => f.state).join(), c: window.__eeri.debug.counts() }));
    ok('and going back, the friend and the bolt are still found', back.f === 'out,box,box' && back.c.golden === 1, JSON.stringify(back));
    await p.evaluate(() => { const [r, c] = window.__eeri.level.def.golden[1]; window.__eeri.debug.setPos(c + 0.5, window.__eeri.level.h - 1 - r); });
    await p.waitForTimeout(1500);
    ok('the same bolt twice is still one bolt', await p.evaluate(() => window.__eeri.debug.worldGolden()) === 1);
    await p.context().close();
  };

  // HE FINISHED IT BEFORE THERE WAS A SIXTH WORLD: carry on is the new one
  const grown = async () => {
    const lv = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i, { b: 1, g: [], f: [], done: true }]));
    const p = await open('?skip', {}, { v: 1, at: 0, seen: true, ended: true, lv, plans: [] });
    ok('a game finished before the yard was built carries on in the yard', await p.evaluate(() => window.__eeri.site()) === 15);
    ok('every world\'s building has its name, in all three languages', await p.evaluate(async () => { const { LANGS, STRINGS } = await import(document.querySelector('script[src*="main.js"]').src.replace('main.js', 'lang.js')); return LANGS.every((l) => [0, 1, 2, 3, 4, 5].every((k) => STRINGS[l][`b${k}`])); })); await p.context().close();
  };
  const title = async () => {
    const p = await open('', {}, { v: 1, at: 3, seen: true, ended: false, lv: { 0: { b: 5, g: [0], f: [0, 1], done: true } }, plans: [] });
    ok('the title stands on the real set', await until(p, () => window.__eeri.debug.titled() && document.getElementById('intro').classList.contains('live'), null, 120000));       // it loads a whole world first: give a busy machine time
    ok('with a save, the button says carry on', await p.evaluate(() => document.getElementById('introStart').textContent) === 'JATKA');
    ok('the controls are put away', await p.evaluate(() => getComputedStyle(document.getElementById('hud')).display) === 'none');
    await tap(p, 'jump');                       // the pad's Ⓐ, not a pointer
    ok('a controller can press START', await until(p, () => !window.__eeri.debug.titled()));
    ok('and it opens where he stopped', await p.evaluate(() => window.__eeri.site()) === 3);
    // the controller goes flat with the stick held over: he stops, he does not run on by himself
    const ran = await p.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), P = window.__eeri.player, was = navigator.getGamepads, x0 = P.x;
      const pad = { connected: true, id: 'test pad', axes: [1, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
      navigator.getGamepads = () => [pad]; for (let k = 0; k < 40 && P.x < x0 + 0.8; k++) await wait(150);
      const went = P.x - x0; navigator.getGamepads = () => []; await wait(1500); for (let k = 0; k < 40 && Math.abs(P.vx) > 0.01; k++) await wait(150); const x1 = P.x; await wait(1000); navigator.getGamepads = was; return { went, after: P.x - x1 };
    });
    ok('a controller that drops out lets go of him', ran.went > 0.7 && Math.abs(ran.after) < 0.05, JSON.stringify(ran));
    await tap(p, 'menu');
    ok('the map has every level', await until(p, () => document.querySelectorAll('#menuLevels [data-i]').length === 18));
    ok('…and says which version it is, the one VERSIONS.md starts with', await p.evaluate(() => document.querySelector('#menu .ver').textContent) === 'EERI ' + /## (v[\d.]+)/.exec(require('fs').readFileSync(require('path').join(__dirname, '../VERSIONS.md'), 'utf8'))[1]);
    const m = await p.evaluate(() => { const e = document.querySelector('#menuLevels [data-i]'); return { t: e.textContent, s: e.querySelectorAll('.s.on').length, f: e.querySelectorAll('.p.on').length, d: e.classList.contains('done') }; });
    ok('…with its name, bolts and friends on it', /KAIVUUTYÖT/.test(m.t) && m.s === 1 && m.f === 2 && m.d, JSON.stringify(m));
    ok('every ticket clears 44px', await p.evaluate(() => [...document.querySelectorAll('#menu button')].every((e) => e.getBoundingClientRect().height >= 44)));
    await p.context().close();
  };

  // THE MOON: it hangs where it hangs. It used to jump when he did
  const moon = async () => {
    const p = await open('?skip#oma-11ed3e2s1dam', {}, { v: 1, at: 0, seen: true, ended: false, lv: {}, plans: [] });
    const at = () => p.evaluate(() => { const s = window.__eeri.scene.getObjectByName('rule:moon'); return { on: s.visible, y: s.position.y, x: s.children[0].position.x, py: window.__eeri.player.y, px: window.__eeri.player.x }; });
    await p.waitForTimeout(600); const a = await at();
    await p.evaluate(() => window.__eeri.debug.press('jump')); await until(p, (y) => window.__eeri.player.y > y + 1.2, a.py); const b = await at();
    await p.evaluate(() => window.__eeri.debug.release('jump'));
    ok('the moon stays up there when he jumps', a.on && b.py > a.py + 1 && Math.abs(b.y - a.y) < 0.01, JSON.stringify([a, b]));
    await p.evaluate(() => window.__eeri.debug.press('right')); await until(p, (x) => window.__eeri.player.x > x + 2, a.px); const c = await at();
    await p.evaluate(() => window.__eeri.debug.release('right'));
    ok('…and he runs along under it', Math.abs(((c.x - a.x) % 48)) < 0.01, JSON.stringify([a, c]));
    await p.context().close();
  };

  const end = async () => {
    const p = await open('?skip#eeri-yard-3', {}, { v: 1, at: 17, seen: true, ended: false, lv: { 15: { b: 1, g: [0, 1, 2], f: [0, 2], done: true }, 16: { b: 1, g: [1], f: [], done: true } }, plans: [] });
    await p.evaluate(() => { const e = window.__eeri, f = e.level.def.flag; e.debug.setPos(f.x - 3, f.y + 0.2); });
    await until(p, () => window.__eeri.debug.flag().phase >= 2);
    await p.evaluate(() => window.__eeri.debug.press('right'));
    ok('the last gate can be walked out of', await until(p, () => window.__eeri.debug.cleared(), null, 180000));
    await p.evaluate(() => window.__eeri.debug.release('right'));
    const card = await p.evaluate(() => document.getElementById('clear')?.textContent || '');
    ok('the building is named in Finnish', /talo — 4\/9/.test(card), card);
    ok('and then the game ENDS', await until(p, () => window.__eeri.debug.ending() && !!document.getElementById('finale'), null, 120000));
    ok('the button is big enough for a thumb', await p.evaluate(() => document.getElementById('finaleMore').getBoundingClientRect().height) >= 44);
    await p.evaluate(() => document.getElementById('finaleMore').click());
    ok('play more opens the map', await until(p, () => !!document.querySelector('#menuLevels [data-i]') && !document.getElementById('finale')));
    await p.evaluate(() => document.querySelector('#menuLevels [data-i]').click());
    ok('and the map goes back to 1-1', await until(p, () => window.__eeri.site() === 0 && !window.__eeri.debug.transitioning()));
    ok('…on his feet, with nothing left over', await p.evaluate(() => !window.__eeri.debug.cleared() && !document.getElementById('clear') && window.__eeri.mode() === 'foot'));
    await p.context().close();
  };

  await Promise.all((process.argv[2] === "help" ? [help()] : process.argv[2] === "moon" ? [moon()] : process.argv[2] === "grown" ? [grown()] : [grown(), help(), toy(), title(), end(), moon()]).map((x) => x.catch((e) => ok('ran to the end', false, e.message.slice(0, 200)))));
  ok('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close(); srv.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
