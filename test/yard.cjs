// EERI: the farm's third level (js/yard-events.js, js/baler.js): the dog, the bales, the herd.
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
    await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-farm-3`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const E = window.__eeri, D = E.debug, P = E.player, at = (t) => D.events().more.find((e) => e.type === t), out = {};
      const tap = (k) => { D.press(k); play([], 3); D.release(k); };
      // the dog
      D.setPos(12, 4.05); play(['right'], 30); play([], 60); out.met = at('Dog').met; tap('action'); play([], 100); out.got = at('Dog').got; D.setPos(30, 9); play([], 200); out.near = Math.abs(at('Dog').x - P.x);
      // the horse, with nobody touching anything: it lands on ground, and it is down when he is off
      D.setPos(19.6, 4.05); play([], 30); play(['right'], 40, () => P.cart); const H = P.cart; out.landed = []; let air = 0;
      for (let k = 0; k < 900 && P.cart; k++) { play([], 1); if (air > 0.2 && !H.air) out.landed.push([+H.x.toFixed(1), E.level.groundTop(H.x, 40)]); air = H.air; }
      play([], 120); out.off0 = P.cart ? 'still on' : +(H.y - H.floor(H.x)).toFixed(2); out.rode = !!H;
      // the dog down the hole: it is back at his heels
      D.setPos(54.6, 4.05); play([], 240); out.pup = at('Dog').y; out.pupx = at('Dog').x - P.x;
      // stood beside the loader, he is told
      D.setPos(70, 5); play([], 40); out.sign = E.debug.cue?.(); D.setPos(92.8, 4.05); play([], 60); out.wall = E.debug.cue?.();
      // the bales
      out.high = E.level.groundTop(95, 40); D.setPos(70, 5); play([], 30); for (let k = 0; k < 6 && E.mode() !== 'riding'; k++) { tap('action'); play([], 90); } out.mode = E.mode();
      for (let k = 0; k < 6; k++) {
        const s = at('Stack'), to = s.held ? s.stop : s.next.x - 3.1, x = D.excPos().x; play([to > x ? 'right' : 'left'], 600, () => Math.abs(D.excPos().x - to) < 0.5); play([], 20); tap('down'); play([], 90);
      }
      out.stack = at('Stack'); out.steps = [90.5, 92.5, 95].map((x) => E.level.groundTop(x, 40)); out.clear = D.excPos().x + 2 <= 90;
      for (let k = 0; k < 6 && E.mode() !== 'foot'; k++) { tap('action'); play([], 70); }
      // up the steps, one jump each
      D.setPos(88.4, 4.05); play([], 20); for (const x of [91, 93, 96]) { D.press('right'); D.press('jump'); play([], 60, () => P.x > x - 0.6); D.release('jump'); D.release('right'); play([], 40); } out.up = +P.y.toFixed(1);
      // the windmill: one jump into a basket, over the top, and off on the far side
      const inside = () => at('Mill').baskets.some((q) => q[2]);
      D.setPos(100.6, 10.05); play([], 30); for (let k = 0; k < 8 && !inside(); k++) { D.setPos(100.6, 10.05); play([], 40, () => at('Mill').baskets.some(([x, y]) => x < 104.4 && y > 9.4 && y < 10.6)); play(['right', 'jump'], 26); play([], 50, inside); }
      const had = D.counts().golden; out.ride = inside(); play([], 420, () => at('Mill').seen); out.top = +P.y.toFixed(1); out.seen = at('Mill').seen; play([], 90); out.gold = D.counts().golden - had; play(['right'], 200, () => P.x > 112); play([], 60); out.off = [+P.x.toFixed(1), +P.y.toFixed(1)];
      // everybody home
      for (const x of [285, 305, 327]) { D.setPos(x, 4.05); play([], 40); }
      out.with = at('Herd').states.join(); D.setPos(370, 4.05); play([], 30); play(['right'], 60); play([], 260); out.herd = at('Herd');
      return out;
    });
    const J = JSON.stringify(r);
    ok(n + 'say hello, and the dog comes along', r.met && r.near < 9, J); ok(n + 'it fetches the ball', r.got > 0, J);
    ok(n + 'the horse lands on ground, every time', r.rode && r.landed.length > 1 && r.landed.every((q) => q[1] >= 4), J); ok(n + 'and it stands on it when he is off', r.off0 === 0, J);
    ok(n + 'the dog climbs out of the hole', r.pup >= 3.9 && Math.abs(r.pupx) < 5, J);
    ok(n + 'a sign says: climb in', r.sign === 'near', J); ok(n + 'and at the wall: go and get it', ['fetchBack', 'toss'].includes(r.wall), J);
    ok(n + 'the wall is six high before', r.high === 10, J); ok(n + 'three bales, two presses each', r.stack.done === 3, J);
    ok(n + 'and they are steps', r.steps.join() === '6,8,10', J); ok(n + 'the loader never stands in them', r.clear, J); ok(n + 'three jumps, and he is up', r.up >= 9.9, J);
    ok(n + 'the windmill takes him up', r.ride && r.seen && r.top > 14, J); ok(n + 'and there is a golden bolt at the top of it', r.gold === 1, J); ok(n + 'and he is down on the far side', r.off[0] > 111 && r.off[1] < 7.5, J);
    ok(n + 'the cow, the goat and the duck go home', r.herd.home === 3, J);
    await p.context().close();
  }));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
