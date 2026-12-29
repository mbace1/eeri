// EERI: the row on the second calm hill (js/row-parts.js). He runs past, and each of the eight answers.
// `node test/row.cjs [run|two]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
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
  const shut = (p) => p.context().close();

  const J = JSON.stringify, want = process.argv[2], has = (w) => !want || want === w;
  if (has('run')) for (const i of [0, 3, 6, 9, 12, 15]) for (const still of i ? [false] : [false, true]) { const p = await open(i, null, still), tag = `${i}${still ? ' standing still' : ''}: `;
    const r = await p.evaluate(() => {
      const f = T('Row'), at0 = f.def.at, a = at0[0][0], z = at0.at(-1)[0], out = {}, notes = []; D().invincible(true); D().robotsLive().length = 0; const was = __eeri.audio?._blip;
      at(a - 3); play([], 60); out.quiet = f.rung; play(['right'], 500, () => P().x > z + 1); out.there = f.rung; out.won = f.won; out.on = f.debug().on; out.floor = +(P().y - 4).toFixed(2);
      play([], 60 * 6); play(['left'], 500, () => P().x < a - 1); out.back = f.rung; out.won2 = f.won; play([], 60 * 15); out.calm = f.debug().on; const n = f.rung; play([], 60); out.idle = f.rung - n;
      at((a + z) / 2 + 40); play([], 30); out.jumpy = f.rung - n; return out;
    });
    ok(tag + 'quiet till he comes', r.quiet === 0, J(r)); ok(tag + 'eight notes on the way there, and somebody is delighted', r.there === 8 && r.won === 1, J(r)); ok(tag + '…and eight on the way back', r.back === 16 && r.won2 === 2, J(r));
    ok(tag + 'it goes quiet by itself, and being put somewhere else rings nothing', r.calm === 0 && r.idle === 0 && r.jumpy === 0, J(r)); await shut(p);
  }
  if (!want) { const { ROOMS } = await import(path.join(ROOT, 'js/rooms.js')), n = ROOMS.slice(0, 18).map((R) => R.parts.flat().filter((q) => q.kind === 'row').length); ok('one in every level', n.length === 18 && n.every((q) => q === 1), n); }

  if (has('two')) { const p = await open(0, DONE(0, 1, 2)); await p.evaluate(() => { PADS = [pad(0), pad(1)]; const push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); }); await p.waitForFunction(() => D().mateReady(), null, { timeout: 30000, polling: 100 });
    const r = await p.evaluate(() => {
      play([], 60); const f = T('Row'), a = f.def.at[0][0], z = f.def.at.at(-1)[0]; D().invincible(true); D().robotsLive().length = 0; at(a - 2); M().x = a - 2.6; M().y = 4.1; play([], 40); const n = f.rung; play([], 300, () => M().x > a + 6, ['right']); return { here: !!M(), rang: f.rung - n, eeri: P().x - a };
    });
    ok('Ade can play it too', r.here && r.rang >= 3 && r.eeri < 0, J(r)); await shut(p);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
