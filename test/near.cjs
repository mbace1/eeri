// EERI: leaving out what is far away (js/near.js) must never be seen. The same moment is drawn short and whole and
// compared pixel by pixel, all the way through a level: walking, and then thrown from one end to the other.
// `node test/near.cjs eeri-1-1 [more slugs]` (about a minute each)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0; const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b); }));
srv.listen(0, async () => {
  const b = await chromium.launch();
  for (const slug of process.argv.slice(2).length ? process.argv.slice(2) : ['eeri-1-1']) {
    const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [], quiet = false; performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (!quiet) return real.apply(this, a); }; }
      window.play = (n) => { for (let i = 0; i < n; i++) { at += 1000 / 60; quiet = i + 1 < n; const q = Q; Q = []; q.forEach((f) => f(at)); } quiet = false; }; });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => own()); await p.waitForTimeout(400);      // the frame that is on its way lands first
    const r = await p.evaluate(() => { const D = __eeri.debug, out = [], W = 392; D.invincible(true); play(3);
      const see = (x, n) => { D.setPos(x, 4.05, true); play(n); out.push({ x, at: D.camera().x, ...D.near().compare() }); };
      for (let x = 10; x < W - 6; x += 21) see(x, 9); for (const x of [30, 340, 120, 260, 60, 380, 200]) see(x, 5);      // what goes with him is measured again within a few frames
      return out; });
    ok(`${slug}: he really was in all those places`, new Set(r.map((q) => Math.round(q.at / 4))).size > 12, r.map((q) => q.at));
    const bad = r.filter((q) => q.n > 6); ok(`${slug}: nothing is missing from ${r.length} pictures`, !bad.length, bad.slice(0, 5)); if (process.env.SAY) console.log(r.map((q) => [q.x, q.short, q.whole].join(' ')).join(' | ')); const s = r.reduce((a, q) => a + q.short, 0) / r.reduce((a, q) => a + q.whole, 0);
    ok(`${slug}: and it is a short list (${Math.round(s * 100)}%)`, s < 0.5, s); ok(`${slug}: no page errors`, !errs.length, errs.slice(0, 3)); await p.close();
  }
  await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
});
