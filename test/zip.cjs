// EERI: the wire (js/zip-events.js), in every level that has one.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
(async () => {
  const from = (f) => import(path.join(ROOT, 'js', f)), rooms = [...(await from('rooms.js')).ROOMS.slice(0, 6), ...(await from('world34-rooms.js')).WORLD34_ROOMS, ...(await from('world5-rooms.js')).WORLD5_ROOMS], { slugOf } = await from('levelid.js'), { HANG } = await from('zip-parts.js');
  const all = rooms.map((r, i) => [i, r.parts.flat().map((q) => q.event).find((e) => e?.type === 'Zip')]).filter(([, d]) => d);
  await new Promise((r) => srv.listen(0, r));
  const b = await chromium.launch(), errs = [];
  await Promise.all(all.map(async ([i, d], nth) => { for (const still of nth ? [false] : [false, true]) {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(), n = `level ${i}${still ? ' (reduced motion)' : ''}: `;
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(i)}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    const run = await p.evaluate(([d, floor]) => {
      const E = window.__eeri, P = E.player, Z = () => E.debug.events().more.find((e) => e.type === 'Zip'), out = {}, solid = () => E.level.solidCell(Math.floor(P.x), Math.floor(P.y + 0.2)) || E.level.solidCell(Math.floor(P.x), Math.floor(P.y + 1.2));
      const take = () => { E.debug.setPos(d.x0 - 1.6, floor + 0.05); play([], 20); out.stood = Z().state; play(['right'], 90, () => Z().state === 'ride'); return Z().state === 'ride'; };
      out.takes = take(); let into = 0, top = 0, under = 0;
      out.frames = play([], 900, () => { if (solid()) into++; if (P.y < E.level.groundTop(P.x, P.y + 2) - 0.05) under++; top = Math.max(top, Z().v); return Z().state !== 'ride'; });
      out.into = into; out.under = under; out.top = +top.toFixed(1); out.at = +P.x.toFixed(1); out.lands = play([], 120, () => P.grounded) < 120 && !P.cart;
      E.debug.setPos(d.x0 - 6, 14); out.back = play([], 400, () => Z().state === 'wait') < 400;
      out.again = take(); play([], 40); const y = P.y; E.debug.press('jump'); play([], 3); E.debug.release('jump'); out.lets = Z().state === 'done' && !P.cart; play([], 4); out.up = P.y > y - 0.6;
      out.down = play([], 240, () => P.grounded) < 240; out.x = +P.x.toFixed(1); play(['right'], 30); out.walks = P.x > out.x + 1;
      return out;
    }, [{ x0: d.x0, x1: d.x1 }, d.y0 - HANG - 0.5]);
    const J = JSON.stringify(run);
    ok(n + 'stand under the handle and he has it', run.takes, J);
    ok(`${n}it takes him to the other end (${(run.frames / 60).toFixed(1)} s, ${run.top} at most)`, run.at >= d.x1 - 0.2 && run.frames > 90 && run.frames < 420 && run.top < 12.6, J);
    ok(n + 'through nothing on the way', !run.into && !run.under, J);
    ok(n + 'and sets him down on his feet', run.lands, J);
    ok(n + 'the handle comes back for another go', run.back && run.again, J);
    ok(n + 'jump lets go, and he walks on from there', run.lets && run.up && run.down && run.walks, J);
    await p.context().close();
  } }));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
