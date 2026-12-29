// EERI: js/harbour-events.js, played for real: the boat, the horn, the lock and the waterfall.
// `node test/harbour.cjs [trip|wait|swim]`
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
  const { ROOMS } = await import(path.join(ROOT, 'js/rooms.js')), { BOAT } = await import(path.join(ROOT, 'js/harbour-parts.js'));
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
  const where = ROOMS.flatMap((r, i) => r.parts.flat().map((q) => q.event).filter((e) => e?.type === 'Harbour').map((e) => [`eeri-${Math.floor(i / 3) + 1}-${(i % 3) + 1}`, e]));
  const J = (r) => JSON.stringify(r), G = 4;
  // the whole way over, holding right as anybody would, and back again
  const trip = async () => { for (const [slug, d] of where) for (const still of [false, true]) {
    const p = await open(slug, still), k = `${slug}${still ? ', standing still' : ''}: `;
    const r = await p.evaluate(([c0, c1, lock, fall, G]) => {
      const E = __eeri, P = E.player, H = () => T('Harbour'), D = () => H().debug(), out = {}, cue = () => document.getElementById('hint').textContent;
      E.debug.setPos(c0 - 3, G + 0.05); play([], 30); const lives = E.debug.state?.().hearts;
      play(['right'], 200, () => P.carrier === H().raft); out.aboard = P.carrier === H().raft; out.jumpless = P.y;
      // a toot out on the lake is only a toot
      play([], 25); play(['jump'], 10); play([], 45); out.early = D(); out.back = P.carrier === H().raft;
      out.toGate = play(['right'], 400, () => D().say); out.gate = D(); play(['right'], 60); out.held = D().boat; out.cue = cue(); out.deck = P.carrier === H().raft;
      play(['right', 'jump'], 10); out.toot = D(); out.open = play([], 240, () => D().open === 1); P.mud = 1; P.dried = 0; out.curtain = [];
      out.over = play(['right'], 700, () => { const q = D(); if (Math.abs(q.boat - fall) < 1) out.curtain.push(q.part); return P.x > c1 + 1.6; }); out.end = D(); out.mud = P.mud; out.y = P.y;
      play([], 60); out.shut = D().part;
      out.home = play(['left'], 900, () => P.x < c0 - 0.6); out.homeAt = [P.x, P.y]; return out;
    }, [d.c0, d.c1, d.lock, d.fall, G]);
    ok(`${k}he walks straight on to the boat`, r.aboard && Math.abs(r.jumpless - G) < 0.1, J(r)); ok(`${k}a jump on deck toots, and out on the lake it opens nothing`, r.early.toots === 1 && !r.early.open && r.back, J(r));
    ok(`${k}it stops at the gate and says what to do`, r.gate.say && Math.abs(r.held - r.gate.shut) < 0.05 && r.deck && /TOOT!/.test(r.cue), J(r)); ok(`${k}…a toot opens it`, r.toot.toots === 2 && r.open < 130, J(r));
    ok(`${k}under the waterfall, which opens for them and shuts again`, r.curtain.length > 5 && Math.min(...r.curtain) > 0.8 && r.shut < 0.1, J(r)); ok(`${k}…and there is no mud left on him`, r.mud === 0, J(r));
    ok(`${k}over to the other quay, holding right, and off`, r.over < 420 && Math.abs(r.y - G) < 0.1, J(r)); ok(`${k}…and all the way home, holding left`, r.home < 800 && Math.abs(r.homeAt[1] - G) < 0.4, J(r));
    ok(`${k}${still ? 'nobody jumps about' : 'fish leap beside them'}`, still ? r.end.leaps === 0 : r.end.leaps > 2, J(r)); await p.context().close();
  } };
  // he does nothing at all: it opens all the same
  const wait = async () => { for (const [slug, d] of where) {
    const p = await open(slug), r = await p.evaluate(([c0, G]) => { const P = __eeri.player, H = () => T('Harbour'), D = () => H().debug(), out = {}; __eeri.debug.setPos(c0 - 3, G + 0.05); play([], 30); play(['right'], 200, () => P.x > c0 + 1.5); out.n = play([], 1200, () => D().open === 1); out.toots = D().toots; out.over = play([], 700, () => D().boat > D().end - 0.1); out.on = P.carrier === H().raft; return out; }, [d.c0, G]);
    ok(`${slug}: nobody toots, and the gate opens after a while`, r.n < 60 * (BOAT.wait + 6) && r.toots === 0, J(r)); ok(`${slug}: …and the boat goes on over with him`, r.over < 420 && r.on, J(r)); await p.context().close();
  } };
  // into the water, wherever that is: he comes up, and he comes out, and it costs nothing
  const swim = async () => { for (const [slug, d] of where) for (const still of [false, true]) {
    const p = await open(slug, still), k = `${slug}${still ? ', standing still' : ''}: `;
    const r = await p.evaluate(([c0, c1, lock, G]) => {
      const E = __eeri, P = E.player, H = () => T('Harbour'), dry = () => P.grounded && P.y > G - 0.2, one = (x, open) => { if (open) { H().go = 1; H().open = 1; } E.debug.setPos(x, G + 2.5); play([], 45); const n = play([], 600, dry); return { x, n, at: [+P.x.toFixed(1), +P.y.toFixed(1)], on: P.carrier === H().raft }; }, out = {};
      play([], 30); E.debug.setPos(c0 - 4, G + 0.05); play([], 60 * 8);
      out.shut = [one(c0 + 9)]; const f = (E.debug.setPos(c0 + 9, G + 2), play(['right'], 60 * 12, () => dry() && P.x > c1 + 1)); out.on = { n: f, x: +P.x.toFixed(1) };
      out.open = [one(lock + 2, true), one(c1 - 1, true), one(c0 + 1.5, true)]; return out;
    }, [d.c0, d.c1, d.lock, G]), all = [...r.shut, ...r.open];
    ok(`${k}out of the water by himself, wherever he fell in`, all.every((q) => q.n < 480 && q.at[1] > G - 0.2), J(r)); ok(`${k}…and if he only waits there, the gate opens and the boat comes for him`, r.shut[0].on, J(r)); ok(`${k}…and past the gate swimming is a way over too`, r.on.n < 60 * 12, J(r)); await p.context().close();
  } };
  ok('there is a harbour', where.length > 0); await Promise.all([on('trip') && trip(), on('wait') && wait(), on('swim') && swim()]);
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
