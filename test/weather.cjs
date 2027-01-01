// EERI: one level of each world has an hour or a weather of its own, and no more than that (js/stage.js, js/weather.js).
// `node test/weather.cjs` (about a minute)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0; const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (slug, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, reducedMotion: still ? 'reduce' : 'no-preference' })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [], quiet = false; performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (!quiet) return real.apply(this, a); }; }
      window.play = (n, until) => { for (let i = 0; i < n; i++) { at += 1000 / 60; quiet = true; const q = Q; Q = []; q.forEach((f) => f(at)); quiet = false; if (until?.()) return i; } return -1; }; });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 }); await p.waitForTimeout(600); await p.evaluate(() => own()); await p.waitForTimeout(300); return p;
  };
  const WANT = [['eeri-1-1', 'morning', null], ['eeri-2-1', 'day', null], ['eeri-2-2', 'rain', 'rain'], ['eeri-farm-2', 'day', null], ['eeri-farm-3', 'evening', null], ['eeri-forest-1', 'day', null], ['eeri-forest-3', 'autumn', 'autumn'], ['eeri-night-3', 'snow', 'snow'], ['eeri-6-3', 'evening', null]];
  const level = async ([slug, hour, kind]) => {
    const p = await open(slug, false), r = await p.evaluate(() => { const D = __eeri.debug, m = () => { let o = null; __eeri.scene?.traverse((q) => { if (q.name === 'weather') o = q; }); return o; }; play(40); const a = m()?.instanceMatrix.array.slice(0, 32); play(20); const b = m()?.instanceMatrix.array.slice(0, 32); return { hour: D.hour(), w: D.weather(), moves: !!a && a.some((v, k) => Math.abs(v - b[k]) > 0.01), seen: !!a }; });
    ok(`${slug}: ${hour}${kind ? ', and it falls' : ''}`, r.hour === hour && r.w.kind === kind && (!kind || r.w.on && r.w.n < 70 && (!r.seen || r.moves)), r); await p.close();
  };
  const still = async () => { const p = await open('eeri-2-2', true), r = await p.evaluate(() => { play(60); return __eeri.debug.weather(); }); ok('standing still: it hangs there', r.on, r); await p.close(); };
  const jobs = [...WANT.map((q) => () => level(q)), still], run = async () => { for (let j; (j = jobs.shift());) { try { await j(); } catch (e) { ok('ran', false, e.message.slice(0, 300)); } } };
  await Promise.all([run(), run()]); ok('no page errors', !errs.length, errs); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
});
