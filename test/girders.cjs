// EERI: the yard's second level (js/cranetruck.js): the bridge it builds under itself.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const want = process.argv[2], SETUP = () => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
    };
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const b = await chromium.launch(), errs = [];
  if (!want || want === 'yard') await Promise.all([false, true].map(async (still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(), n = still ? '(reduced motion) ' : '';
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(SETUP);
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
  // NO KIND OF BRIDGE TWICE (js/spans.js): what he lays, and what it is like to be on it
  const KINDS = [['eeri-1-3', 234, 'flat'], ['eeri-2-2', 267, 'float'], ['eeri-forest-3', 341, 'logs'], ['eeri-night-3', 247, 'keys'], ['eeri-6-1', 269, 'crooked'], ['eeri-yard-2', 80, 'spring']];
  if (!want || want === 'kinds') for (const [slug, c0, how] of KINDS) {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 } })).newPage(); p.on('pageerror', (e) => errs.push(`${how}: ${e.message}`));
    await p.addInitScript(SETUP); await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 }); await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    const r = await p.evaluate(({ c0, how }) => {
      const E = window.__eeri, D = E.debug, P = E.player, B = () => D.events().more.find((e) => e.type === 'Bridge'), out = {}, tap = (k) => { D.press(k); play([], 3); D.release(k); }; D.robotsLive().length = 0; D.invincible(true);
      out.how = B()?.how; D.setPos(c0 - 11.5, 5); play([], 40); for (let k = 0; k < 6 && E.mode() !== 'riding'; k++) { tap('action'); play([], 90); } let n = 0; out.crooked = 0;
      while (n++ < 8 && !(B().done === 3 && B().loose < 0)) { play(['right'], 400, () => D.cue() === 'seat'); tap('down'); play([], 260); if (B().loose >= 0) { out.crooked++; out.early = Math.max(out.early || 0, E.level.groundTop(c0 + B().loose * 5 + 2, 40)); } }
      out.presses = n; out.done = B().done; play(['right'], 500, () => D.excPos().x > c0 + 19.5); for (let k = 0; k < 6 && E.mode() !== 'foot'; k++) { tap('action'); play([], 70); }
      const run = (from, to) => { D.setPos(from, 4.05); play([], 30); const t = play([to > from ? 'right' : 'left'], 500, () => (to > from ? P.x > to : P.x < to)); return [t, +P.x.toFixed(1), +P.y.toFixed(2)]; };
      out.over = run(c0 - 2, c0 + 16); out.rung = B().rung; out.back = run(c0 + 17, c0 - 1.5);
      D.setPos(c0 + 7.5, 4.05); play([], 30); play(['jump'], 14); play([], 60, () => P.grounded); let high = 0; play([], 50, () => { high = Math.max(high, P.y); return false; }); out.high = +(high - 4).toFixed(1); out.hops = B().hops; return out;
    }, { c0, how }); const J = JSON.stringify(r), n = `${how}: `;
    ok(n + 'it lies in the level it was made for, and is laid', r.how === how && r.done === 3 && r.presses === (how === 'crooked' ? 7 : 4), J);
    ok(n + 'he runs over it, and back', r.over[1] > c0 + 15.9 && r.back[1] < c0 - 1.4 && r.over[2] >= 3.99 && r.back[2] >= 3.99, J);
    if (how === 'crooked') ok(n + 'nobody can stand on one till it has had its bang', r.crooked === 3 && r.early < 3, J);
    if (how === 'logs') ok(n + 'they roll under him, and he goes faster', r.rung > 20 && r.over[0] < 150, J);
    if (how === 'keys') ok(n + 'a note for every key', r.rung === 15, J);
    if (how === 'spring') ok(n + 'it throws him', r.high > 3 && r.hops > 0, J);
    if (how === 'float') ok(n + 'it gives, and splashes', r.hops > 0 && r.high < 0.2, J);
    if (how === 'flat') ok(n + 'it is a road', r.high < 0.2, J);
    await p.context().close();
  }
  if (!want) { const at = []; for (const f of ['rooms', 'world34-rooms', 'world5-rooms', 'world6-rooms']) for (const R of Object.values(await import(path.join(ROOT, `js/${f}.js`))).filter((v) => Array.isArray(v) && v[0]?.parts).flat()) at.push(...R.parts.flat().filter((q) => q.event?.type === 'Bridge').map((q) => q.event.how)); ok('no kind of bridge twice in the game', new Set(at).size === at.length && at.length >= 6, at.join()); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
