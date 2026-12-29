// EERI: the animals of the forest (js/forest-events.js), each of them met by somebody
// running past. The moose is ridden by test/car.cjs, with everything else that drives.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
(async () => {
  const from = (f) => import(path.join(ROOT, 'js', f)), rooms = (await from('world34-rooms.js')).WORLD34_ROOMS, { slugOf } = await from('levelid.js');
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [];
  await Promise.all([[0, false], [1, false], [2, false], [1, true]].map(async ([n, still]) => {
    const defs = JSON.parse(JSON.stringify(rooms[n].parts.flat().map((q) => q.event).filter((e) => e && ['Bear', 'Hare', 'Fox', 'Squirrel', 'Badger'].includes(e.type)))), say = still ? ' (reduced motion)' : '';
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
      window.the = (t, x) => { const all = window.__eeri.debug.siteEvents().filter((e) => e.debug && e.debug().type === t); return (all.find((e) => x !== undefined && e.def?.x === x) || all[0])?.debug(); };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(6 + n)}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => window.own()); await p.waitForTimeout(250);
    for (const d of defs) {
      const r = await p.evaluate((d) => {
        const E = window.__eeri, P = E.player, go = (x, y = 4.05) => { E.debug.setPos(x, y); play([], 12); }, me = () => the(d.type, d.x);
        if (d.type === 'Bear') { go(d.x - 4); play(['right'], 60, () => P.x > d.x); const thru = P.x > d.x - 0.2; let top = 0; go(d.x, 8); play([], 160, () => { top = Math.max(top, P.vy > 0 ? P.y : 0); return me().bounced > 1; }); return { thru, bounced: me().bounced, top }; }
        if (d.type === 'Badger') { go(d.x + 9); go(d.x - 1); play([], 30); return me(); }
        if (d.type === 'Squirrel') { go(d.x - 2.6, d.y + 0.05); play([], 260); return me(); }
        // the other two: run after them, up hill and down
        const end = d.type === 'Hare' ? d.end : d.xs[d.xs.length - 1], done = () => ['home', 'found'].includes(me().state); let least = 99; go((d.x ?? d.xs[0]) - (d.type === 'Hare' ? 4.8 : 7)); const was = me().state;
        const n = play(['right'], 1400, () => { least = Math.min(least, me().x - P.x); if (P.cart) return true; return done(); }); return { was, n, state: me().state, x: me().x, end, least, at: P.x };
      }, d);
      const name = `4-${n + 1}${say}: the ${d.type.toLowerCase()} `;
      if (d.type === 'Bear') { ok(name + 'can be walked past', r.thru, r); ok(name + 'throws him up, every time', r.bounced > 1 && r.top > 10, r); }
      if (d.type === 'Badger') ok(name + 'looks up when he comes', r.met === 1, r);
      if (d.type === 'Squirrel') ok(name + 'throws its cones and runs along', r.thrown === 7 && r.state === 'there', r);
      if (d.type === 'Hare') ok(name + `keeps ahead of him, and waits at the end (${(r.n / 60).toFixed(0)} s)`, r.was === 'sit' && r.state === 'home' && Math.abs(r.x - r.end) < 0.2, r);
      if (d.type === 'Fox') ok(name + `is found behind every bush (${(r.n / 60).toFixed(0)} s)`, r.was === 'hid' && r.state === 'found', r);
    }
    await p.context().close();
  }));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
