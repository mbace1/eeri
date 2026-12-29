// EERI: the things that happen in Worlds 2 to 4, played on a clock this file
// owns (see test/events.cjs). One file a world: node test/things.cjs 2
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
  // a level, stopped, with window.play(keys, frames, until) to run it: sixty
  // steps a second and nothing drawn. P is the player, S() what has happened.
  const open = async (slug, opt = {}) => {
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
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      // right, with a jump whenever something is in the way or missing, until()
      window.go = (frames, until) => {
        let n = 0;
        while (n < frames && !(until && until())) {
          const gap = __eeri.level.groundTop(P.x + 1, P.y + 0.1) < P.y - 0.5;
          if (P.grounded && (Math.abs(P.vx) < 1 || gap)) n += play(['right', 'jump'], 26, until); else n += play(['right'], 2, until);
        }
        return n;
      };
      window.site = async (i) => { __eeri.debug.goSite(i); for (let k = 0; k < 400 && (__eeri.site() !== i || __eeri.debug.transitioning()); k++) { play([], 4); await new Promise((r) => setTimeout(r, 15)); } play([], 20); };
      window.play = (keys, frames, until) => {
        const D = window.__eeri.debug;
        keys.forEach((k) => D.press(k));
        let n = 0;
        while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; }
        keys.forEach((k) => D.release(k));
        return n;
      };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-${slug}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => { window.own(); window.S = () => window.__eeri.debug.events(); window.P = window.__eeri.player; });
    await p.waitForTimeout(200);
    return p;
  };
  const only = process.argv[2];
  for (const w of ['2', '3', '4', '5', '6']) {
    const f = path.join(__dirname, `things${w}.cjs`);
    if ((only && only !== w) || !fs.existsSync(f)) continue;
    try { await require(f)({ open, ok }); } catch (e) { ok(`World ${w} ran to the end`, false, e.message); }
  }
  ok('no page errors', !errs.length, errs.join(' | '));
  await b.close(); srv.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
});
