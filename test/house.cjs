// EERI: the yard's third level (js/towercrane.js): three rooms, and the stair they make.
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
    await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-yard-3`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const E = window.__eeri, D = E.debug, P = E.player, B = () => D.events().more.find((e) => e.type === 'House'), out = {}, G = (x) => E.level.groundTop(x, 40);
      const tap = (k) => { D.press(k); play([], 3); D.release(k); };
      out.wall = G(94) === 12 && G(85) === 4; D.setPos(67.5, 5); play([], 40); out.sign = D.cue(); for (let k = 0; k < 6 && E.mode() !== 'riding'; k++) { tap('action'); play([], 90); } out.mode = E.mode();
      play([], 90); out.rows = [];
      for (let k = 0; k < 3; k++) {
        play(['left'], 700, () => D.excPos().x < 70); play([], 60); out.rows.push(D.cue()); tap('down'); play([], 20); out.quiet = D.cue(); play([], 150); out.rows.push(B().held);
        play(['right'], 900, () => D.cue() === 'seat'); play([], 30); out.rows.push(D.cue()); tap('down'); play([], 170); out.rows.push(B().done); if (k === 1) out.deck = [85, 88, 91].map(G);
      }
      out.top = [85, 88, 91, 94].map(G); play([], 30); out.done = D.cue(); out.x = +D.excPos().x.toFixed(1);
      tap('action'); play([], 10); out.wait = E.mode(); play([], 120, () => E.mode() === 'foot'); out.foot = E.mode(); out.y = +P.y.toFixed(1);
      // up his own stair, and on to the roof
      D.setPos(82, 4.05); play([], 20); for (let k = 0; k < 14 && P.x < 95; k++) { D.press('right'); D.press('jump'); play([], 22); D.release('jump'); play([], 24); D.release('right'); play([], 6); } play([], 40); out.roof = P.x > 93 && P.y >= 11.9;
      return out;
    });
    const J = JSON.stringify(r);
    ok(n + 'the block is too high to climb, and the crane says climb in', r.wall && r.sign === 'near' && r.mode === 'riding', J);
    ok(n + 'a press takes a room, a press sets it in, three times', JSON.stringify(r.rows) === '["sling",true,"seat",1,"sling",true,"seat",2,"sling",true,"seat",3]', J);
    ok(n + 'it shows no sign while the rope is out', r.quiet === null, J);
    ok(n + 'two rooms and no hole behind them: he can always get back', JSON.stringify(r.deck) === '[6,8,8]', J);
    ok(n + 'three rooms are a stair', JSON.stringify(r.top) === '[6,8,10,12]', J);
    ok(n + 'then he is told to get out, and the cab comes down first', r.done === 'hop' && r.wait === 'riding' && r.foot === 'foot' && r.y < 5, J);
    ok(n + 'he goes up his own stair to the roof', r.roof, J);
    await p.context().close();
  }));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
