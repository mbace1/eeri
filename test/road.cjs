// EERI: the yard's first level (js/mixer.js): the drum, the road, the footprints.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const b = await chromium.launch(), errs = [];
  await Promise.all([false, true].map(async (still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(), n = still ? '(reduced motion) ' : '';
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-yard-1`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const E = window.__eeri, D = E.debug, P = E.player, at = (t) => D.events().more.find((e) => e.type === t), out = {}, G = (x) => E.level.groundTop(x, 40);
      const tap = (k) => { D.press(k); play([], 3); D.release(k); };
      out.hole = G(94) < 3; D.setPos(68.5, 5); play([], 40); out.sign = D.cue(); for (let k = 0; k < 6 && E.mode() !== 'riding'; k++) { tap('action'); play([], 90); } out.mode = E.mode();
      // straight to the hole, with nothing in the drum: nothing comes out, and it says go back
      play(['right'], 500, () => D.excPos().x > 88.2); tap('down'); play([], 120); out.dry = at('Road').rows; out.back = D.cue();
      // under the silo, anywhere near it
      play(['left'], 500, () => D.excPos().x < 82); play([], 20); out.fillsign = D.cue(); tap('down'); play([], 240); out.want = at('Road').want;
      play(['right'], 500, () => D.excPos().x > 88.2); play([], 60); out.pour = D.cue();
      // ONE ROW: out of the cab and into it. He goes through, and is put back
      tap('down'); play([], 90); out.one = at('Road').rows; for (let k = 0; k < 6 && E.mode() !== 'foot'; k++) { tap('action'); play([], 70); }
      D.setPos(90.2, 4.05); play([], 10); play(['right'], 50); play([], 200); out.saved = P.y >= 3.99 && P.x < 91; D.setPos(86, 4.05); play([], 30); for (let k = 0; k < 6 && E.mode() !== 'riding'; k++) { tap('action'); play([], 90); }
      for (let k = 0; k < 6 && at('Road').rows < 3; k++) { tap('down'); play([], 90); } play(['right'], 240); out.held = +D.excPos().x.toFixed(1); play([], 60);
      for (let k = 0; k < 6 && at('Road').rows < 4; k++) { tap('down'); play([], 90); } out.rows = at('Road').rows; out.top = [91.5, 94.5, 97.5].map(G); out.nose = +D.excPos().x.toFixed(1); play([], 30); out.done = D.cue();
      for (let k = 0; k < 6 && E.mode() !== 'foot'; k++) { tap('action'); play([], 70); }
      D.setPos(90.6, 4.05); play([], 20); play(['right'], 200, () => P.x > 98.5); out.steps = at('Road').steps; out.y = +P.y.toFixed(2); out.over = P.x > 98;
      return out;
    });
    const J = JSON.stringify(r);
    ok(n + 'there is a hole in the road, and the truck says climb in', r.hole && r.sign === 'near' && r.mode === 'riding', J);
    ok(n + 'an empty drum pours nothing, and he is sent back', r.dry === 0 && r.back === 'back', J);
    ok(n + 'one press by the silo fills it', r.fillsign === 'pour' && r.want === 'pour', J);
    ok(n + 'a press is a row, and four are a road', r.pour === 'pour' && r.rows === 4 && r.top.every((y) => y === 4), J);
    ok(n + 'one row is not a pit: he is put back', r.one === 1 && r.saved, J); ok(n + 'three rows, and it still waits at the edge', r.held <= 88.5, J);
    ok(n + 'the truck never hangs over the hole', r.nose + 2.5 <= 91.05, J); ok(n + 'and then he is told to get out', r.done === 'hop', J);
    ok(n + 'he runs over it, and leaves his footprints', r.over && r.y >= 3.99 && r.steps > 4, J);
    await p.context().close();
  }));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
