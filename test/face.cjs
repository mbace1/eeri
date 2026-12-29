// EERI: Eeri's and Ade's faces (js/face.js) and what they do about each other (js/pals.js), asked of the
// real game.  `node test/face.cjs [moods|eyes|pair|still]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const only = process.argv.slice(2), on = (n) => !only.length || only.includes(n);
const SAVE = (more) => JSON.stringify({ v: 1, at: 0, seen: true, lv: {}, plans: [], ...more });
(async () => {
  const { slugOf } = await import(path.join(ROOT, 'js/levelid.js')), DONE = (...n) => SAVE({ lv: Object.fromEntries(n.map((i) => [i, { b: 90, g: [], f: [], done: true }])) });
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [];
  const open = async (room, save, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(`${room}: ${e.message}`));
    await p.addInitScript((save) => {
      if (save && !sessionStorage.put) { localStorage.eeriSave = save; sessionStorage.put = 1; }
      window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = []; navigator.getGamepads = () => window.PADS;
      window.D = () => __eeri.debug; window.P = () => __eeri.player; window.M = () => D().mate(); window.T = (t, k = 0) => D().siteEvents().filter((e) => e.constructor.name === t)[k];
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) return real.apply(this, a); }; }
      window.play = (keys, frames, until, two = []) => { keys.forEach((k) => D().press(k)); two.forEach((k) => D().press2(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D().release(k)); two.forEach((k) => D().release2(k)); return n; };
      // the ball, thrown from where he stands: it finds the nearest thing by itself
      window.lob = (n = 90, until) => { play(['action'], 3); return play([], n, until); };
      window.at = (x, y = 4.05) => { D().setPos(x, y, true); P().mercyT = 0; };
    }, save);
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(room)}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => own()); await p.waitForTimeout(250); return p;
  };
  const shut = (p) => p.context().close(), both = async (room, f) => { for (const still of [false, true]) { const p = await open(room, null, still); await f(p, still ? 'standing still: ' : ''); await shut(p); } };

  const ade = async (p) => { await p.evaluate(() => { PADS = [pad(0), pad(1)]; play([], 4); PADS[1].buttons[0].pressed = true; play([], 8); PADS[1].buttons[0].pressed = false; }); await p.waitForFunction(() => D().mateReady(), null, { timeout: 30000, polling: 100 }); return p.evaluate(() => { play([], 2); play([], 600, () => M() && !M().fly && M().player.grounded); play([], 60); return !!M(); }); };
  const say = `window.L = () => P().kid.look; window.is = () => L().name; window.G = (n) => L().g(n); window.lids = () => L().u.uLid.value.x;`;
  if (on('moods')) {
    const p = await open(0); await p.evaluate(say);
    const r = await p.evaluate(() => { const o = {}; D().invincible(true); at(8); play([], 30); o.rest = is();
      play(['right'], 40); o.run = is(); play([], 60); play(['jump'], 8); o.up = is(); play([], 90);
      P().vy = 0; at(P().x, 12); const s = new Set(); play([], 80, () => { s.add(is()); return false; }); o.fall = [...s]; play([], 60);
      const b = new Set(); let n = 0, was = 1; play([], 900, () => { P().kid.actor.still4 = 1; const x = lids(); if (x < 0.2 && was >= 0.2) n++; was = x; return false; }); o.blinks = n;
      D().invincible(false); P().mercyT = 0; P().struck(P().x + 1); play([], 3); o.hit = is(); play([], 20); o.x = G('x'); play([], 150); o.after = is();
      P().kid.actor.still4 = 26; play([], 40); o.sleep = is(); o.shut = lids() < 0.1; play(['right'], 30); o.woke = is(); play([], 60);
      P().kid.feel('wow', 1); play([], 20); o.wow = is(); o.wide = G('open') > 1.05 && G('jaw') > 0.8; play([], 90); o.back = is(); return o; });
    ok('at rest he is calm, running and jumping make him grin', /calm|smile/.test(r.rest) && /grin|smile|wow/.test(r.run) && /grin/.test(r.up), r); ok('a long way down is a fright', r.fall.includes('oo') && r.fall.includes('scared'), r.fall);
    ok('he blinks, not all the time', r.blinks >= 3 && r.blinks <= 9, r.blinks); ok('a knock screws his eyes up, and then it is over', r.hit === 'ouch' && r.x > 0.6 && r.after !== 'ouch', r); ok('asleep his eyes are shut, and he wakes', r.sleep === 'asleep' && r.shut && r.woke !== 'asleep', r); ok('a moment is a moment', r.wow === 'wow' && r.wide && !/wow/.test(r.back), r);
    const every = await p.evaluate(async () => { const { FACES } = await import(location.origin + '/js/face.js' + new URL([...document.querySelectorAll('script[src]')].find((s) => /main/.test(s.src)).src).search); const bad = []; for (const n of Object.keys(FACES)) { L().said = null; P().kid.feel(n, 1, 9); play([], 30); if (is() !== n || L().x.some((v) => !Number.isFinite(v) || Math.abs(v) > 3)) bad.push([n, is()]); play([], 40); } return bad; });
    ok('every face can be worn', !every.length, every);
    const acts = await p.evaluate(() => { const bad = []; for (const n of ['scoop', 'dance', 'five', 'cheer', 'gasp']) { play([], 90); P().kid.act(n); play([], 4); if (P().kid.actor.act?.name !== n) bad.push(n); play([], 200, () => P().kid.actor.act?.name !== n); if (P().kid.actor.act?.name === n) bad.push(n + ' for ever'); if (P().kid.actor.x.some((v) => !Number.isFinite(v))) bad.push(n + ' broke'); } return bad; });
    ok('the new acts begin and end', !acts.length, acts); await shut(p);
  }
  if (on('eyes')) {
    const p = await open(0); await p.evaluate(say);
    const r = await p.evaluate(() => { at(8); play([], 30); const go = (dx, dy) => { L().see(P().x + dx, P().y + 1.1 + dy, 1, 2); play([], 40); const o = [L().lx, L().ly].map((v) => +v.toFixed(2)); return o; }; const o = { right: go(4, 0), left: go(-4, 0), up: go(0.5, 4), down: go(0.5, -3) }; return o; });
    ok('his eyes go to what he is told to see', r.right[0] - r.left[0] > 0.3 && r.up[1] - r.down[1] > 0.2, r); await shut(p);
  }
  if (on('pair')) {
    const p = await open(0); await p.evaluate(say); ok('Ade is here, with a face of her own', await ade(p) && await p.evaluate(() => M().player.kid.look && M().player.kid.look.W !== L().W && M().player.kid.actor.who === 'ade'));
    const near = `(() => { at(10); M().player.x = 11.6; M().player.y = P().y; M().player.vx = 0; play([], 30); })()`;
    await p.evaluate(near); let r = await p.evaluate(() => { const n = D().pals().fives; play([], 900, () => D().pals().fives > n && D().pals().five > 0.5); const o = { n: D().pals().fives - n, d: Math.abs(P().x - M().player.x), a: is(), b: M().player.kid.look.name, turned: P().kid.face !== M().player.kid.face }; play([], 120); o.over = D().pals().five; o.again = D().pals().wait; return o; });
    ok('side by side with nothing to do: a high five', r.n === 1 && r.d < 1.25 && r.a === 'laugh' && r.b === 'laugh' && r.turned && r.over === null && r.again > 8, r);
    r = await p.evaluate(() => { D().pals().ready(); at(10); M().player.x = 11.6; play([], 240, () => D().pals().five > 0.1); const x = P().x; play(['right'], 30); return { five: D().pals().five, moved: P().x - x }; }); ok('…and it never holds on to anybody', r.five === null && r.moved > 1, r);
    await p.evaluate(near); r = await p.evaluate(() => { play([], 60); P().kid.act('treasure'); play([], 12); const o = { b: M().player.kid.look.name, act: M().player.kid.actor.act?.name }; play([], 200); P().mercyT = 0; M().player.x = P().x + 3; play([], 10); P().struck(P().x + 1); play([], 12); o.hurt = M().player.kid.look.name; o.gasp = M().player.kid.actor.act?.name; return o; });
    ok('what he finds, she is glad of; when he is knocked over, she minds', r.b === 'laugh' && r.act === 'cheer' && r.hurt === 'scared' && r.gasp === 'gasp', r); await shut(p);
  }
  if (on('still')) { const p = await open(0, null, true); await p.evaluate(say); const r = await p.evaluate(() => { at(8); play([], 30); P().kid.feel('laugh', 1); play([], 20); const a = is(); play(['right'], 60); return { a, b: is(), x: P().x }; }); ok('reduced motion: the faces are there as well', r.a === 'laugh' && r.x > 9, r); await shut(p); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
