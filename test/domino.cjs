// EERI: the rows that fall over (js/domino-events.js), every kind of them where it stands: one push, all of it,
// never in his way, again from the other end, from the wire, and by Ade.
// `node test/domino.cjs [kinds|kindsmore|wire|two|<one of them>]`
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
  const shut = (p) => p.context().close(), KINDS = [[0, 'grow', 9], [1, 'back', 11], [2, 'flip', 9], [13, 'rise', 9], [10, 'float', 9], [15, 'steel', 7], [16, 'doors', 6], [17, 'stairs', 6]], TWICE = ['back', 'flip', 'doors'];
  const FIND = `window.E = D().siteEvents().find((e) => e.constructor.name === 'DominoRow'); window.S = () => E.debug(); D().invincible(true);`;
  // the way anybody meets it: he runs past, the first one goes, and the rest goes by itself
  const RUN = `(() => { ${FIND} const o = {}, far = E.wide; at(E.x - 2.6); play([], 60); o.waits = S().go; o.n = S().n; play(['right'], 60, () => S().go > 0); o.first = S().go; const x = P().x; play(['right'], 200, () => P().x > E.x + far + 1); o.past = P().x > E.x + far; play([], 30); play([], 900, () => S().times > 0); o.times = S().times; o.done = S().done; play([], 400); o.after = S().live; o.hurt = P().mercyT; o.y = P().y; return o; })()`;
  const some = (h) => (on('kinds') && ['grow', 'back', 'flip', 'rise'].includes(h)) || (on('kindsmore') && ['float', 'steel', 'doors', 'stairs'].includes(h)) || only.includes(h);
  for (const [room, how, n] of KINDS) if (some(how)) for (const still of [false, true]) {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${how}${still ? ', standing still' : ''}`, o = await p.evaluate(RUN);
    ok(`${say}: it waits, one push sets it off, and all of it goes`, o.waits === 0 && o.n === n && o.first > 0 && o.times === 1 && o.done && !o.after, o);
    ok(`${say}: it is never in his way`, o.past && !o.hurt && o.y > 3.9, o);
    if (!still && TWICE.includes(how)) {
      const b = await p.evaluate(`(() => { const o = {}; at(E.x + E.wide + (E.how === 'doors' ? 0.8 : 3)); play([], 40); play(['left'], 90, () => S().live); o.live = S().live; o.dir = E.dir; play(['left'], 60); play([], 900, () => S().times > 1); o.times = S().times; return o; })()`);
      ok(`${say}: and again, from the other end`, b.live && b.dir === -1 && b.times === 2, b);
    } else if (!still) {
      const b = await p.evaluate(`(() => { at(E.x - 2.6); play([], 20); play(['right'], 90); play([], 60); return S(); })()`); ok(`${say}: once is all there is`, b.times === 1 && !b.live, b);
    }
    await shut(p);
  }

  // …and hanging from the wire over it
  if (on('wire')) for (const [room, x, how] of [[15, 150.4, []], [17, 156.4, ['jump']]]) {
    const p = await open(room), o = await p.evaluate(`(() => { ${FIND} at(${x} - 1.2, 12.2); play([], 20); play(['right', ...${JSON.stringify(how)}], 40, () => S().go > 0); play(['right'], 500, () => S().go > 0); const at0 = P().y; play([], 500, () => S().times > 0); return { y: at0, ...S() }; })()`);
    ok(`${slugOf(room)}: riding the wire over it sets it off too`, o.y > 5.6 && o.times === 1, o); await shut(p);
  }

  // Ade
  if (on('two')) {
    const p = await open(16, DONE(0, 1, 2)), o = await p.evaluate(`(async () => { ${FIND} at(E.x - 4); PADS = [pad(0), pad(1)]; play([], 5); PADS[1].buttons[0] = { pressed: true, value: 1 }; play([], 5); PADS[1].buttons[0] = { pressed: false, value: 0 }; for (let i = 0; i < 900 && !D().mateReady?.(); i++) { play([], 2); await new Promise((r) => setTimeout(r, 10)); } play([], 600, () => M() && !M().fly && M().player.grounded); const was = S().go; play([], 200, () => S().go > 0, ['right']); const w = { was, go: S().go, him: P().x - E.x }; play([], 900, () => S().times > 0); return { ...w, ...S() }; })()`);
    ok('Ade can push it too', o.was === 0 && o.him < -0.5 && o.times === 1, o); await shut(p);
  }

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
