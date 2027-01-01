// EERI: whoever runs after him has a home to be brought to, and says so; and what can be played with is pointed at
// (js/homes.js, js/hints.js). `node test/homes.cjs` (about a minute)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0; const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (slug, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, reducedMotion: still ? 'reduce' : 'no-preference' })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [], quiet = false; performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (!quiet) return real.apply(this, a); }; }
      window.play = (n, until) => { for (let i = 0; i < n; i++) { at += 1000 / 60; quiet = true; const q = Q; Q = []; q.forEach((f) => f(at)); quiet = false; if (until?.()) return i; } return -1; }; });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 }); await p.waitForTimeout(600); await p.evaluate(() => own()); await p.waitForTimeout(300); return p;
  };
  const dog = async (slug, still) => {
    const p = await open(slug, still), r = await p.evaluate(() => { const D = __eeri.debug, e = D.siteEvents().find((q) => q.constructor.name === 'Dog'), H = e.lives, out = { wish: 0, roof: false }; D.invincible(true); const go = (x) => { D.setPos(x, (D.level?.() ?? e.level).groundTop(x, 30) + 0.05, true); };
      go(e.x - 1); play(60); out.met = e.met; for (let i = 0; i < 40; i++) { play(5); if (e.wish.m.visible) out.wish++; }
      for (let x = e.x; x < H - 9; x += 7) { go(x); play(14); } go(H - 6.3); play(50); out.early = !!e.in; out.roof = e.house.roof.a.visible; go(H + 3); out.took = play(400, () => { out.roof ||= e.house.roof.a.visible; return e.in; }); play(90); out.after = [e.house.roof.a.visible, e.wish.m.visible]; out.near = Math.abs(e.x - H); go(H + 40); play(200); out.stays = Math.abs(e.x - H); return out; });
    const k = `${slug}${still ? ', standing still' : ''}: `; ok(`${k}it says where it wants to go`, r.met && r.wish > 15, r); ok(`${k}…an arrow shows the house, and it runs in`, r.roof && !r.early && r.took >= 0 && r.near < 2.6, r); ok(`${k}…and there it stays, and asks for nothing more`, !r.after[0] && !r.after[1] && r.stays < 2.6, r); await p.close();
  };
  const herd = async (slug, type) => {
    const p = await open(slug), r = await p.evaluate((type) => { const D = __eeri.debug, e = D.siteEvents().find((q) => q.constructor.name === type), out = []; D.invincible(true); for (const q of e.list) { D.setPos(q.x + 0.5, 4.05, true); play(40); out.push([q.state, q.wish.m.visible]); } D.setPos(e.def.sty - 11, 4.05, true); play(40); const roof = e.roof.a.visible; for (let x = e.def.sty - 11; x <= e.def.sty + 7; x += 0.2) { D.setPos(x, 4.05, true); play(2); } play(240); return { out, roof, home: e.home, of: e.list.length, still: e.list.some((q) => q.wish.m.visible) || e.roof.a.visible }; }, type);
    ok(`${slug}: each of them asks to be taken home`, r.out.every(([s, v]) => s === 'with' && v), r); ok(`${slug}: …the place is pointed at, and all of them get there`, r.roof && r.home === r.of && !r.still, r); await p.close();
  };
  const hints = async (slug) => {
    const p = await open(slug), r = await p.evaluate(() => { const D = __eeri.debug, L = D.hints().list, out = []; D.invincible(true); for (const q of L) { D.setPos(q.x - 6, 9, true); play(70); const on = D.hints().on; out.push([q.n, q.x, on]); } return out; });
    ok(`${slug}: what he can use is pointed at (${r.map((q) => q[0]).join(', ')})`, r.length > 0 && r.filter((q) => q[2]).length >= r.length * 0.5, r); await p.close();
  };
  const jobs = [() => dog('eeri-farm-1'), () => dog('eeri-farm-2'), () => dog('eeri-farm-3'), () => dog('eeri-farm-1', true), () => herd('eeri-farm-3', 'Herd'), () => herd('eeri-farm-1', 'Piglets'), () => hints('eeri-1-1'), () => hints('eeri-farm-1'), () => hints('eeri-night-3')];
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await j().catch((e) => ok('ran to the end', false, e.message.slice(0, 300))); }));
  ok('no page errors', !errs.length, errs.slice(0, 3)); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
});
