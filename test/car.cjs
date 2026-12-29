// EERI: the cardboard car (js/cart-events.js), in every level that has one.
//   node test/car.cjs [level index …]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
(async () => {
  const from = (f) => import(path.join(ROOT, 'js', f)), rooms = [...(await from('rooms.js')).ROOMS.slice(0, 6), ...(await from('world34-rooms.js')).WORLD34_ROOMS, ...(await from('world5-rooms.js')).WORLD5_ROOMS, ...Object.values(await from('world6-rooms.js')).find((v) => Array.isArray(v) && v[0]?.parts)], { slugOf } = await import(path.join(ROOT, 'js/levelid.js'));
  const def = (r) => (r.parts || []).flat().map((q) => q.event).find((e) => ['Cart', 'Moose', 'Horse'].includes(e?.type)), all = rooms.map((r, i) => [i, def(r)]).filter(([, d]) => d), want = process.argv.slice(2).map(Number);
  ok('there is a car in every world', new Set(all.map(([i]) => Math.floor(i / 3))).size === 6, JSON.stringify(all.map(([i]) => i)));
  await new Promise((r) => srv.listen(0, r));
  const b = await chromium.launch(), errs = [];
  for (const [i, d] of all.filter(([k]) => !want.length || want.includes(k))) for (const still of i ? [false] : [false, true]) {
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
    // started over from inside it: he stands on his own feet, and nothing drags him anywhere (the swap waits for real files, so by the clock)
    const over = await p.evaluate(async ([k, x, y]) => {
      const E = __eeri, D = E.debug; D.robotsLive().length = 0; D.setPos(x, y); play([], 20); play(['right'], 90, () => E.player.cart); play([], 10); const on = !!E.player.cart;
      D.goSite(k); for (let n = 0; n < 400 && D.transitioning(); n++) { play([], 2); await new Promise((r) => setTimeout(r, 15)); } play([], 90); return [on, !E.player.cart, E.player.x, E.level.def.spawn.kid.x];
    }, [i, d.x - (d.ring ? 2 : 2.5), (d.ring ? 11 : 4) + 0.05]);
    ok(n + 'start again from inside it, and he is on his own feet', over[0] && over[1] && Math.abs(over[2] - over[3]) < 1.5, JSON.stringify(over));
    const run = await p.evaluate((d) => {
      const E = window.__eeri, P = E.player, C = () => E.debug.events().more.find((e) => ['Cart', 'Moose', 'Horse'].includes(e.type)), out = {};
      E.debug.robotsLive().length = 0;
      const get = () => { E.debug.setPos(d.x - d.back, d.up + 0.05); play([], 20); out.before = C().state; play(['right'], 90, () => C().state === 'ride'); return C().state === 'ride'; };
      out.wait = (E.debug.setPos(d.x - d.back, d.up + 0.05), play([], 60), C().state === 'wait');
      out.gets = get();
      let n = 0, low = 99, air = 0, off = 0, slow = 99;
      const ride = (keys) => play(keys, 1200, () => { const c = C(); if (c.state !== 'ride') return true; low = Math.min(low, c.y); air = Math.max(air, c.air); slow = Math.min(slow, c.v); if (n++ > 20) off = Math.max(off, Math.abs(c.x - P.kid.group.position.x)); });
      out.frames = ride([]); out.low = low; out.off = +off.toFixed(2); out.slow = slow; out.ends = C().state; out.at = P.x;
      // back for another go, flat out and then hopping
      out.again = get(); low = 99; air = 0; out.fast = ride(['right']); out.again2 = get(); air = 0; let hops = 0;
      play([], 1200, () => { const c = C(); if (c.state !== 'ride') return true; if (!c.air) { E.debug.press('jump'); hops++; } else if (c.air > 0.2) E.debug.release('jump'); air = Math.max(air, c.air); low = Math.min(low, c.y); });
      E.debug.release('jump'); out.hops = hops; out.air = air; out.low2 = low; out.done = C().state;
      // slowing down is not stopping
      out.brake = get(); out.crawl = ride(['left']); out.brakeEnd = C().state;
      // and out again: on his feet, and on his way (in one level by way of a sheep)
      out.lands = play([], 300, () => P.grounded) < 300 && !P.cart; out.x = P.x; out.y = P.y;
      play(['right'], 20); out.walks = P.x > out.x + 0.5 || E.debug.cleared();
      return out;
    }, { x: d.x, end: d.end, back: d.ring ? 2 : 2.5, up: d.ring ? 11 : 4 });     // the swim ring is up at the window
    const J = JSON.stringify(run);
    ok(n + 'it stands there until he walks into it', run.wait && run.gets, J);
    ok(`${n}hands off, it takes him the whole way (${(run.frames / 60).toFixed(1)} s)`, run.ends === 'done' && run.frames > 100 && run.frames < 900, J);
    ok(n + 'he is in it, and it never goes under the ground', run.off < (d.type !== 'Cart' ? 1.6 : 0.75) && run.low >= 3.99 && run.low2 >= 3.99, J);
    ok(n + 'over the tyres, on his feet, and off he goes', run.lands && run.at > d.end - 1 && run.walks, J);
    ok(n + 'it waits for another go', run.again && run.again2 && run.brake, J);
    ok(`${n}right is faster (${run.fast} against ${run.frames} frames), and left only slower (${run.crawl})`, run.fast < run.frames && run.crawl > run.frames && run.brakeEnd === 'done', J);
    ok(`${n}jump is a hop (${run.hops}, ${run.air.toFixed(2)} s in the air)`, run.hops > 2 && run.air > 0.5 && run.done === 'done', J);
    await p.context().close();
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
