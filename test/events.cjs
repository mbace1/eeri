// EERI: do the things that happen, happen? (js/events.js, level 1-1)
//
// Played on a clock this file owns: sixty steps a second and nothing drawn, so
// a whole level goes by in a couple of seconds and is the same one every time.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));

srv.listen(0, async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (opt = {}) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...opt })).newPage();
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window);
      let at = null, Q = [];
      performance.now = () => at ?? now();
      window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
        const real = WebGL2RenderingContext.prototype[k];
        WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); };
      }
      window.own = () => { at = now(); };
      window.play = (keys, frames, until) => {
        const D = window.__eeri.debug;
        keys.forEach((k) => D.press(k));
        let n = 0;
        while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; }
        keys.forEach((k) => D.release(k));
        return n;
      };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-1-1`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => { window.own(); window.S = () => window.__eeri.debug.events(); window.P = window.__eeri.player; });
    await p.waitForTimeout(200);
    return p;
  };

  for (const [name, opt] of [['', {}], [' (reduced motion)', { reducedMotion: 'reduce' }]]) {
    const p = await open(opt);
    const run = await p.evaluate(() => {
      const out = {};
      window.play(['right'], 200, () => S().crates[0]); out.boxes = S().crates[0];
      __eeri.debug.setPos(23, 4.02); window.play([], 20); out.whole = S().lid;
      window.play(['right'], 200, () => P.y < 1.05); out.fell = P.y < 1.05 && S().lid !== 'up';
      const mercy = P.mercyT; let near = 99;
      window.play(['right'], 300, () => { if (S().drum === 'roll') near = Math.min(near, P.x - S().drumX); return P.grounded && P.y > 3.9; });
      out.out = P.y > 3.9 && P.x > 46; out.near = +near.toFixed(2); out.safe = P.mercyT <= 0 && mercy <= 0;
      window.play(['right'], 60); window.play([], 90); out.gone = S().drum;
      return out;
    });
    ok('the boxes go everywhere' + name, run.boxes);
    ok('the planks hold until somebody is on them' + name, run.whole === 'up');
    ok('…and then he is down the hole' + name, run.fell);
    ok('just holding right gets him out of it' + name, run.out, JSON.stringify(run));
    ok(`the drum is right behind him and does not catch a runner (${run.near})` + name, run.safe && run.near > 1.3 && run.near < 6, JSON.stringify(run));
    ok('…and it bursts when it is done' + name, run.gone === 'gone', run.gone);
    const dig = await p.evaluate(() => {
      const out = {}, tap = (k) => { __eeri.debug.press(k); __eeri.debug.release(k); };
      __eeri.debug.setPos(64, 4.02); window.play([], 30);
      const from = __eeri.debug.machine().x; tap('action'); window.play([], 260);
      const m = __eeri.debug.machine(); out.came = from - m.x; out.beside = Math.abs(m.x - P.x); out.awake = !m.asleep;
      tap('action'); window.play([], 120); out.in = __eeri.mode();
      window.play(['right'], 400, () => __eeri.debug.excPos().x > 78); out.stood = S().tower;
      window.play(['down'], 900, () => !__eeri.debug.job()); window.play([], 240); out.down = S().tower;
      tap('action'); window.play([], 60);
      let low = 9; for (let k = 0; k < 12 && P.x < 93; k++) { window.play(['right'], 40); window.play(['right', 'jump'], 14); low = Math.min(low, P.y); }
      out.over = P.x; out.low = low;
      return out;
    });
    ok('the digger comes when it is whistled for' + name, dig.awake && dig.came > 5 && dig.beside < 3, JSON.stringify(dig));
    ok('…and he climbs in' + name, dig.in === 'riding', dig.in);
    ok('the tower stands until the bank is gone, and then it does not' + name, dig.stood === 'up' && dig.down === 'down', JSON.stringify(dig));
    ok('and he walks out over it' + name, dig.over > 92 && dig.low > 3.5, JSON.stringify(dig));
    await p.context().close();
  }

  // the one who does not run
  const p = await open();
  const slow = await p.evaluate(() => {
    __eeri.debug.setPos(23, 4.02); window.play(['right'], 200, () => P.y < 1.05);
    const n = window.play([], 400, () => S().drum === 'gone');
    return { hit: P.mercyT > 0, frames: n, y: P.y, right: window.play(['right'], 400, () => P.grounded && P.y > 3.9), end: P.x };
  });
  ok('caught standing still, he is shoved along and the drum is the one that breaks', slow.hit && slow.frames < 400 && slow.y < 3, JSON.stringify(slow));
  ok('…and he still gets out', slow.end > 46, JSON.stringify(slow));

  ok('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close(); srv.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
});
