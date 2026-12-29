// EERI: the yard's second level (js/cranetruck.js): the bridge it builds under itself.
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
    await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-yard-2`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const E = window.__eeri, D = E.debug, P = E.player, B = () => D.events().more.find((e) => e.type === 'Bridge'), out = {}, G = (x) => E.level.groundTop(x, 40);
      const tap = (k) => { D.press(k); play([], 3); D.release(k); };
      out.hole = [81, 87, 93].every((x) => G(x) < 3); D.setPos(68.5, 5); play([], 40); out.sign = D.cue(); for (let k = 0; k < 6 && E.mode() !== 'riding'; k++) { tap('action'); play([], 90); } out.mode = E.mode();
      tap('down'); play([], 60); out.early = B().done;                              // far from the edge a press does nothing
      out.rows = []; out.nose = []; out.low = 99;
      for (let k = 0; k < 3; k++) {
        play(['right'], 500, () => D.excPos().x > 77.4 + k * 5); play([], 30); out.nose.push(+(D.excPos().x + 2.05 - (80 + k * 5)).toFixed(2)); out.rows.push(D.cue());
        tap('down'); play([], 30); out.quiet = D.cue(); const x = D.excPos().x; play(['right'], 60); out.still = Math.abs(D.excPos().x - x) < 0.05; play([], 260); out.rows.push(B().done);
      }
      out.top = [81, 87, 93].map(G); play(['right'], 500, () => { out.low = Math.min(out.low, D.excPos().y); return D.excPos().x > 99.5; }); play([], 30); out.x = D.excPos().x; out.done = D.cue();
      for (let k = 0; k < 6 && E.mode() !== 'foot'; k++) { tap('action'); play([], 70); } out.foot = E.mode();
      D.setPos(79, 4.05); play([], 20); play(['right'], 300, () => P.x > 95.5); out.over = P.x > 95 && P.y >= 3.99;
      return out;
    });
    const J = JSON.stringify(r);
    ok(n + 'there is a ravine, and the crane says climb in', r.hole && r.sign === 'near' && r.mode === 'riding', J);
    ok(n + 'a press far from the edge does nothing', r.early === 0, J);
    ok(n + 'a press at the edge lays a girder, three times', JSON.stringify(r.rows) === '["seat",1,"seat",2,"seat",3]', J);
    ok(n + 'the truck never drives over the edge', r.nose.every((q) => q < 0.6), J);
    ok(n + 'it stands still and shows no sign while the arm is out', r.still && r.quiet === null, J);
    ok(n + 'it drives over its own bridge', r.top.every((y) => y === 4) && r.x > 98 && r.low > 3.9, J);
    ok(n + 'then he gets out, and can walk back over it', r.done === 'hop' && r.foot === 'foot' && r.over, J);
    await p.context().close();
  }));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
