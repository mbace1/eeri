// EERI: js/popcorn-events.js, played for real: three jumps and over, falling in first, and two of them.
// `node test/popcorn.cjs [trip|fall|two]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const only = process.argv.slice(2), on = (n) => !only.length || only.includes(n);
(async () => {
  const { WORLD5_ROOMS } = await import(path.join(ROOT, 'js/world5-rooms.js')), { slugOf } = await import(path.join(ROOT, 'js/levelid.js'));
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [];
  const open = async (slug, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => { window.own(); window.T = (type, x) => __eeri.debug.siteEvents().find((e) => e.constructor.name === type && (x === undefined || e.def.x === x)); }); await p.waitForTimeout(250); return p;
  };
  const where = WORLD5_ROOMS.flatMap((r, i) => r.parts.flat().map((q) => q.event).filter((e) => e?.type === 'Popcorn').map((e) => [slugOf(12 + i), e]));
  const J = (r) => JSON.stringify(r), G = 4, over = (f) => Promise.all(where.flatMap(([slug, d]) => [false, true].map((still) => ({ slug, d, still }))).map(async (o) => { const p = await open(o.slug, o.still); await f(p, `${o.slug}${o.still ? ', standing still' : ''}: `, o.d, o.still); await p.context().close(); }));
  // three jumps on the button, and over; and what lands on it is thrown, twice and no more
  const trip = () => over(async (p, k, d) => {
    const r = await p.evaluate(([x, c0, c1, G]) => {
      const E = __eeri, P = E.player, C = () => T('Popcorn'), out = {}; E.debug.invincible(true); E.debug.robotsLive().length = 0;
      E.debug.setPos(x - 4, G + 0.05); play([], 40); out.arrow = C().arrow.visible; play(['right'], 90, () => P.x > x - 0.3); play([], 20); out.walk = C().jumps;
      play(['jump'], 12); out.n = play([], 500, () => C().full); out.jumps = C().jumps; play([], 60); out.rest = [P.grounded, P.y];
      out.over = play(['right'], 300, () => P.x > c1 + 1.5); out.y = P.y; out.thrown0 = C().thrown;
      out.home = play(['left'], 300, () => P.x < (c0 + c1) / 2 + 2); play([], 30); out.dry = P.y;
      play(['jump'], 12); let top = 0; play([], 90, () => C().thrown > 0); play([], 70, () => { top = Math.max(top, P.y); }); out.top = top; play([], 200); out.thrown = C().thrown; out.still = P.grounded; out.in = P.carrier === C(); return out;
    }, [d.x, d.c0, d.c1, G]);
    ok(`${k}an arrow over the button, and walking on it does nothing`, r.arrow && r.walk === 0, J(r));
    ok(`${k}he jumps on it, it throws him, and three make it full`, r.jumps === 3 && r.n < 480 && r.rest[0], J(r));
    ok(`${k}over the popcorn, dry shod`, r.over < 240 && Math.abs(r.y - G) < 0.1 && r.thrown0 === 0 && Math.abs(r.dry - G) < 0.1, J(r));
    ok(`${k}a jump on the popcorn: up, up again, and then it lets him stand`, r.top > G + 3.2 && r.thrown === 3 && r.still && r.in, J(r));
  });
  // he runs straight in: it goes on by itself, and up he comes
  const fall = () => over(async (p, k, d) => {
    const r = await p.evaluate(([x, c0, c1, G]) => { const E = __eeri, P = E.player, C = () => T('Popcorn'), out = {}; E.debug.invincible(true); E.debug.robotsLive().length = 0;
      E.debug.setPos(c0 - 1.5, G + 0.05); play([], 30); play(['right'], 90, () => P.y < G - 1); play([], 40); out.low = P.y; out.up = play([], 700, () => P.grounded && P.y > G - 0.1); out.x = [P.x > c0, P.x < c1 + 1]; out.off = play(['right'], 300, () => P.x > c1 + 1.5); out.y = P.y; out.full = C().full; return out; }, [d.x, d.c0, d.c1, G]);
    ok(`${k}he falls in, and the popcorn brings him up`, r.low < G - 2 && r.up < 480 && r.full && r.x.every(Boolean), J(r)); ok(`${k}…and he walks off it`, r.off < 240 && Math.abs(r.y - G) < 0.1, J(r));
  });
  const two = () => over(async (p, k, d, still) => { if (still) return;
    await p.evaluate(() => { window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = [pad(0), pad(1)]; navigator.getGamepads = () => PADS; window.push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); });
    await p.waitForFunction(() => __eeri.debug.mateReady(), null, { timeout: 30000, polling: 100 });
    const r = await p.evaluate(([x, c0, c1, G]) => { const E = __eeri, D = E.debug, P = E.player, M = () => D.mate(), C = () => T('Popcorn'), out = {}; D.invincible(true); D.robotsLive().length = 0; play([], 420, () => M() && !M().fly && M().player.grounded);
      D.setPos(x - 3, G + 0.05); play([], 420, () => Math.abs(M().x - P.x) < 3 && !M().fly && M().player.grounded); const m = M().player; m.x = x; m.vx = 0; play([], 20);
      D.press2('jump'); play([], 12); D.release2('jump'); out.n = play([], 500, () => C().full); out.jumps = C().jumps; play([], 60);
      D.press2('right'); out.over = play(['right'], 400, () => P.x > c1 + 1.5 && M().x > c1 + 1.5); D.release2('right'); out.y = [P.y, M().y]; return out; }, [d.x, d.c0, d.c1, G]);
    ok(`${k}Ade can do the jumping`, r.jumps === 3 && r.n < 480, J(r)); ok(`${k}…and they both go over`, r.over < 380 && r.y.every((y) => Math.abs(y - G) < 0.3), J(r));
  });
  ok('there is popcorn', where.length > 0); if (on('trip')) await trip(); if (on('fall')) await fall(); if (on('two')) await two();
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
