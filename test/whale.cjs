// EERI: js/whale-events.js, played for real: over the lake on her back, thrown, swimming, and two of them.
// `node test/whale.cjs [trip|swim|two]`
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
  const { ROOMS } = await import(path.join(ROOT, 'js/rooms.js')), { slugOf } = await import(path.join(ROOT, 'js/levelid.js'));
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
  const where = ROOMS.flatMap((r, i) => r.parts.flat().map((q) => q.event).filter((e) => e?.type === 'Whale').map((e) => [slugOf(i), e, r]));
  const J = (r) => JSON.stringify(r), G = 4, over = (f) => Promise.all(where.flatMap(([slug, d]) => [false, true].map((still) => ({ slug, d, still }))).map(async (o) => { const p = await open(o.slug, o.still); await f(p, `${o.slug}${o.still ? ', standing still' : ''}: `, o.d, o.still); await p.context().close(); }));
  // over, holding right as anybody would; a hop on the way; and home again
  const trip = () => over(async (p, k, d, still) => {
    const r = await p.evaluate(([c0, c1, G]) => {
      const E = __eeri, P = E.player, W = () => T('Whale'), on = () => P.carrier === W().raft, out = {}; E.debug.invincible(true); E.debug.robotsLive().length = 0;
      E.debug.setPos(c0 - 3, G + 0.05); play([], 40); out.arrow = W().arrow.visible;
      out.aboard = play(['right'], 200, on); out.dry = P.y; const n = play(['right'], 900, () => P.x > c1 + 1.6); out.over = n; out.y = P.y; out.blows = W().blows;
      out.home = play(['left'], 1200, () => P.x < c0 - 0.6); out.homeAt = [P.x, P.y];
      // now with a hop: she blows once, he goes up, and comes down on her
      E.debug.setPos(c0 - 3, G + 0.05); play([], 90); play(['right'], 260, () => on() && W().raft.x > (c0 + c1) / 2 - 3); play([], 20); play(['jump'], 12); play([], 90, () => W().blows > 0); let top = 0; out.fell = play([], 260, () => { top = Math.max(top, P.y); return P.grounded && P.y < G + 1; }); out.top = top; out.back = on();
      const was = W().blows; play([], 150); out.once = W().blows - was; out.count = was; out.side = W().debug().side; return out;
    }, [d.c0, d.c1, G]);
    ok(`${k}an arrow says where, and he walks straight on to her back`, r.arrow && r.aboard < 160 && Math.abs(r.dry - G) < 0.12, J(r));
    ok(`${k}over and off, holding right, and she does not blow at somebody who only walks`, r.over < 700 && Math.abs(r.y - G) < 0.3 && r.blows === 0, J(r));
    ok(`${k}and home again, holding left`, r.home < 1100 && Math.abs(r.homeAt[1] - G) < 0.5, J(r));
    ok(`${k}he hops: up he goes, and comes down on her back`, r.count === 1 && r.top > G + 4.6 && r.top < G + 7.5 && r.back, J(r)); ok(`${k}…and coming down from that is not another hop`, r.once === 0, J(r));
  });
  // into the water anywhere at all: up again, and out
  const swim = () => over(async (p, k, d) => {
    const r = await p.evaluate(([c0, c1, G]) => { const E = __eeri, P = E.player, W = () => T('Whale'), out = []; E.debug.invincible(true); E.debug.robotsLive().length = 0;
      for (const [x, y] of [[c0 + 0.6, G + 2], [(c0 + c1) / 2, 1.4], [c1 + 0.4, G + 2], [c1 - 2, 1.4], [c0 + 9, 2]]) for (const keys of [[], ['right'], ['left']]) { E.debug.setPos(x, y); const n = play(keys, 700, () => P.grounded && P.y > G - 0.25); out.push([x, keys[0] || '', n, +P.y.toFixed(1)]); }
      return out; }, [d.c0, d.c1, G]);
    ok(`${k}wherever he falls in, he is out again in a moment`, r.every((q) => q[2] < 400), J(r));
  });
  // Ade: she waits for her, takes them both, and throws them both
  const two = () => over(async (p, k, d, still) => { if (still) return;
    await p.evaluate(() => { window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = [pad(0), pad(1)]; navigator.getGamepads = () => PADS; window.push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); });
    await p.waitForFunction(() => __eeri.debug.mateReady(), null, { timeout: 30000, polling: 100 });
    const r = await p.evaluate(([c0, c1, G]) => { const E = __eeri, D = E.debug, P = E.player, M = () => D.mate(), W = () => T('Whale'), out = {}, her = (k, n, u) => { D.press2(k); const q = play([], n, u); D.release2(k); return q; }; D.invincible(true); D.robotsLive().length = 0; play([], 420, () => M() && !M().fly && M().player.grounded);
      D.setPos(c0 - 3, G + 0.05); play([], 420, () => Math.abs(M().x - P.x) < 3 && !M().fly && M().player.grounded); const m = M().player; m.x = c0 - 2; play([], 20);
      play(['right'], 200, () => P.carrier === W().raft); play([], 60); out.wait = W().raft.x - W().a; her('right', 200, () => m.carrier === W().raft); out.both = [P.carrier, m.carrier].every((q) => q === W().raft);
      play([], 100); her('jump', 12); let a = 0, b = 0; play([], 160, () => { a = Math.max(a, P.y); b = Math.max(b, m.y); }); out.top = [a, b]; play([], 120); out.fly = !!M().fly; out.blows = W().blows;
      D.press2('right'); out.over = play(['right'], 900, () => P.x > c1 + 1.5 && M().x > c1 + 1.5); D.release2('right'); out.y = [P.y, M().y]; return out; }, [d.c0, d.c1, G]);
    ok(`${k}she waits for Ade, and takes them both`, r.both && r.wait < 1.4, J(r)); ok(`${k}…one hops and up they both go`, r.blows >= 1 && r.top.every((y) => y > G + 4), J(r)); ok(`${k}…and over`, r.over < 900 && r.y.every((y) => Math.abs(y - G) < 0.6), J(r));
  });
  ok('there is a whale', where.length > 0); if (on('trip')) await trip(); if (on('swim')) await swim(); if (on('two')) await two();
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
