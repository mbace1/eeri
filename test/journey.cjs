// EERI: the train between two worlds (js/journey.js). One page to a check, on a clock of its own.
//   node test/journey.cjs
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0; const errs = [];
const ok = (what, yes, more = '') => { yes ? pass++ : fail++; console.log(`  ${yes ? 'ok  ' : 'FAIL'} ${what}${yes ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, async () => {
  const b = await chromium.launch();
  const open = async (slug, to, opt = {}) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...opt })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, n, until) => { const D = window.__eeri.debug; let k = 0; keys.forEach((x) => D.press(x)); while (k < n && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); k++; } keys.forEach((x) => D.release(x)); return k; };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate((n) => { window.own(); window.__eeri.debug.goSite(n, true); }, to); await turn(p, () => !!window.__eeri.debug.journey()); return p;
  };
  // the room is built in real time and the frames are ours: a few of them, and look again
  const turn = async (p, f, tries = 400) => { for (let k = 0; k < tries; k++) { if (await p.evaluate(`(play([], 2), (${f})())`)) return true; await p.waitForTimeout(100); } return false; };
  const J = (p) => p.evaluate(() => window.__eeri.debug.journey());
  const there = (p) => turn(p, () => !window.__eeri.debug.journey() && !window.__eeri.debug.transitioning(), 200);
  const jobs = [
    async () => {
      const p = await open('eeri-1-3', 3); await p.waitForTimeout(500); await p.evaluate(() => play([], 60)); const a = await J(p);
      ok('from the site to the pipes, one station behind him', a.from === 'groundworks' && a.to === 'pipeworks' && a.been === 1, a);
      ok('the line hangs over it, and the score does not', await p.evaluate(() => !!document.getElementById('line') && getComputedStyle(document.getElementById('hud')).visibility === 'hidden'));
      await p.evaluate(() => play([], 240)); const c = await J(p); ok('it goes somewhere', c.d > a.d + 25 && parseFloat(c.engine) > parseFloat(a.engine) + 8, [a, c]);
      ok('…with a landmark for every world on the line, and his own world’s wagon, the tree trunks and the riders behind him', await p.evaluate(() => document.querySelectorAll('#line .stop').length === 6 && document.querySelectorAll('#line .engine s').length === 1 && __eeri.debug.journey().wagons === 3 && __eeri.debug.journey().shown === true));
      const n = await p.evaluate(() => play([], 700, () => !__eeri.debug.journey() || __eeri.debug.journey().over)); ok('…and gets there by itself, in under ten seconds', n < 330, n);
      const e = await J(p); if (e) ok('…and stands at the station', Math.abs(e.d - e.stop) < 2.5, e);
      ok('and he steps out into the next world', await there(p) && await p.evaluate(() => __eeri.site() === 3 && __eeri.debug.world() === 'pipeworks' && !document.getElementById('line') && !document.documentElement.classList.contains('travelling')));
      const x = await p.evaluate(() => { const x = __eeri.player.x; play([], 20); play(['right'], 40); return [x, __eeri.player.x, __eeri.mode()]; }); ok('…on his own feet', x[1] > x[0] + 2 && x[2] === 'foot', x);
      await p.context().close();
    },
    async () => {
      const p = await open('eeri-2-3', 12); await p.evaluate(() => play([], 60)); const a = await J(p); ok('after the pipes comes the farm', a.to === 'farm' && a.been === 2, a);
      await p.evaluate(() => play(['jump'], 3)); ok('jump, and he is there', await there(p) && await p.evaluate(() => __eeri.site() === 12)); await p.context().close();
    },
    async () => {
      const p = await open('eeri-5-2', 6, { reducedMotion: 'reduce' }); const a = await J(p); await p.evaluate(() => play([], 90)); const c = await J(p);
      ok('with reduced motion the land does not rush by', c.d === a.d && c.v === 0, [a, c]); ok('…and he still arrives', await there(p) && await p.evaluate(() => __eeri.site() === 6)); await p.context().close();
    },
  ];
  await Promise.all(jobs.map((f) => f().catch((e) => ok('ran to the end', false, e.message.split('\n')[0]))));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
});
