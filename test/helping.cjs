// EERI: help that can be seen (js/helping.js). A board over the hole that has had him three times; an arrow to the machine when he stands at its work.
// `node test/helping.cjs` (about half a minute)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0; const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0].replace(/\/$/, '/index.html'); fs.readFile(path.join(ROOT, f), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (slug) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 } })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [], quiet = false; performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (!quiet) return real.apply(this, a); }; }
      window.play = (n, until) => { for (let i = 0; i < n; i++) { at += 1000 / 60; quiet = true; const q = Q; Q = []; q.forEach((f) => f(at)); quiet = false; if (until?.()) return i; } return -1; }; });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 }); await p.evaluate(() => own()); await p.waitForTimeout(300); return p;
  };
  const hole = async (slug, c0, c1) => {
    const p = await open(slug), r = await p.evaluate(([c0, c1]) => {
      const D = __eeri.debug, P = () => __eeri.player, H = () => D.helping(), mid = (c0 + c1 + 1) / 2, out = []; D.invincible(true);
      for (let k = 0; k < 3; k++) { D.setPos(mid, 5, true); play(240, () => P().x < c0 && P().grounded); play(60); out.push(H().boards.length); }
      D.setPos(c0 - 1.5, 4.2, true); play(20); D.press('right'); let low = 9; play(200, () => { low = Math.min(low, P().y); return P().x > c1 + 2.5; }); D.release('right'); return { out, low, x: P().x, h: H() };
    }, [c0, c1]);
    ok(`${slug} ${c0}-${c1}: a board, the third time and not before`, r.out.join() === '0,0,1' && r.h.boards[0].down, r); ok(`${slug} ${c0}-${c1}: and he walks over it`, r.x > c1 + 2 && r.low > 3.9, r); await p.close();
  };
  const pump = async (slug, x, to) => {
    const p = await open(slug), r = await p.evaluate(([x, to]) => {
      const D = __eeri.debug, P = () => __eeri.player; D.invincible(true); for (let k = 0; k < 8; k++) { D.setPos(x, 5, true); play(240, () => P().x < to && P().grounded); } play(60);
      let far = 0; for (let k = 0; k < 3; k++) { D.setPos(to - 2, 5, true); play(20); D.press('right'); play(150, () => { far = P().y > 3.5 ? Math.max(far, P().x) : far; if (P().x > to + 1.2) D.press('jump'); }); D.release('jump'); D.release('right'); play(60); } return { h: D.helping(), far };
    }, [x, to]);
    ok(`${slug}: eight falls in the machine's water, and still no board`, r.h.boards.length === 0, r); if (slug === 'eeri-2-2') return p.close();
    ok(`${slug}: an arrow, and nobody gets over it`, r.h.arrow && r.far < x + 4.5, r);
    const e = await p.evaluate((to) => {
      const D = __eeri.debug, P = () => __eeri.player; for (let k = 0; k < 6 && !D.flooded().cleared; k++) { D.drain(); play(60); } const f = __eeri.debug.level?.def?.flooded; D.setPos(to - 2, 5, true); play(30); let low = 9, high = 0, t = 0; D.press('right');
      for (; t < 400 && P().x < to + 8; t++) { play(1); low = Math.min(low, P().y); high = Math.max(high, P().y); } D.release('right'); return { low, high, x: P().x, t, f };
    }, to);
    ok(`${slug}: empty, he runs down into it, and the trampoline throws him out on the far side, and no higher than that`, e.low < 2.1 && e.low > 1.9 && e.high < 6.6 && e.x > to + 7.5, e); await p.close();
  };
  // 2-3: dry, and he fills it (js/pool-fill.js)
  const fill = async () => {
    const p = await open('eeri-2-3'), r = await p.evaluate(() => {
      const D = __eeri.debug, P = () => __eeri.player, o = {}; D.invincible(true); D.robotsLive().length = 0;
      D.setPos(254, 5, true); play(30); D.press('right'); play(90); let high = 0; for (let k = 0; k < 6; k++) { D.press('jump'); play(24, () => { high = Math.max(high, P().y); }); D.release('jump'); play(30); } o.in = [P().x, P().y, high]; D.release('right');
      D.press('left'); play(200, () => P().x < 257.6); D.release('left'); D.press('up'); play(90); D.press('left'); play(30); D.release('up'); play(60); D.release('left'); play(40); o.out = [P().x, P().y, P().grounded]; o.boards = D.helping().boards.length;
      D.setPos(261, 5, true); play(50); D.press('left'); for (let k = 0; k < 8 && !(P().x < 256.5 && P().grounded); k++) { D.press('jump'); play(24); D.release('jump'); play(26); } D.release('left'); play(40); o.hop = [P().x, P().y];
      for (let k = 0; k < 3; k++) { D.drain(); play(50); } play(120); o.full = D.flooded(); o.falls = P().falls; D.setPos(254, 5, true); play(40);
      let low = 9, wet = 0; D.press('right'); play(400, () => { low = Math.min(low, P().y); if (P().x > 257.5 && P().x < 262.5 && P().grounded) wet++; return P().x > 264; }); D.release('right'); o.over = [P().x, low, wet];
      // …back again, with a stop in the middle and a jump on it
      D.press('left'); play(300, () => P().x < 260); D.release('left'); play(40); D.press('jump'); play(14); D.release('jump'); play(80); o.mid = [P().x, P().y, P().grounded]; D.press('left'); play(300, () => P().x < 255); D.release('left'); play(10); o.back = [P().x, P().y]; return o;
    });
    ok('2-3, dry: he falls in, and cannot jump out on the far side', r.in[1] === 1 && r.in[0] > 261 && r.in[0] < 263 && r.in[2] < 4, r); ok('…the ladder takes him out again, and nothing comes down over it', r.out[1] >= 4 && r.out[0] < 257 && !r.boards, r);
    ok('…or he just hops out: left, and jump', r.hop[0] < 257 && r.hop[1] >= 4, r);
    ok('…full: the ring is up, and under him all the way', r.full.cleared && Math.abs(r.full.ring[1] - 3.7) < 0.01 && r.over[0] > 264 && r.over[1] > 3.97 && r.over[2] > 15, r);
    ok('…he can stop on it, and jump on it, and go back', r.mid[2] && Math.abs(r.mid[1] - 4) < 0.02 && r.mid[0] > 258 && r.mid[0] < 262 && r.back[0] < 255 && r.back[1] > 3.97, r); await p.close();
  };
  const arrow = async () => {
    const p = await open('eeri-2-2'), r = await p.evaluate(() => {
      const D = __eeri.debug, H = () => D.helping(), out = {}; D.invincible(true); D.setPos(265, 5, true); play(30); out.first = H().arrow;
      for (let k = 0; k < 3; k++) { D.setPos(274, 5, true); play(240, () => __eeri.player.x < 267 && __eeri.player.grounded); } play(20); out.after = H(); D.setPos(255, 5, true); play(10); out.by = H().arrow;
      D.setPos(265, 5, true); play(60 * 16); out.stood = H();
      for (let k = 0; k < 3; k++) { D.setPos(274, 5, true); play(240, () => __eeri.player.x < 267 && __eeri.player.grounded); } play(60); out.six = H().boards.length; return out;
    });
    ok('the bridge he is to build gets no board', r.after.boards.length === 0, r); ok('…an arrow to the crane instead, and not before', !r.first && r.after.arrow, r); ok('standing at a job for long brings the arrow as well', r.stood.arrow, r); ok('after six falls there is a board even here', r.six === 1, r); await p.close();
  };
  const ladder = async () => {
    const p = await open('eeri-1-3'), r = await p.evaluate(() => {
      const D = __eeri.debug, H = () => D.helping(), out = {}; D.invincible(true); const l = D.ladders().filter((q) => q.c > 300)[0]; out.c = l.c; D.setPos(341, 5, true); play(60); out.first = H().arrow; play(60 * 11); out.stood = H(); return out;
    });
    ok('a ladder he ran past, and a wall: an arrow back to it, after a while', !r.first && r.stood.arrow && r.stood.at < 340 && r.stood.at > r.c, r); await p.close();
  };
  await Promise.all([ladder().then(() => pump('eeri-2-2', 74, 71)), fill().then(() => pump('eeri-2-1', 83, 81)).then(() => pump('eeri-farm-2', 284.5, 282)), hole('eeri-2-3', 17, 20).then(() => hole('eeri-2-2', 225, 228)), arrow()].map((q) => q.catch((e) => ok('ran', false, e.message.slice(0, 300)))));
  ok('no page errors', !errs.length, errs); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
});
