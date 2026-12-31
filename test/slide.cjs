// EERI: down a hill on the seat of his trousers (js/kid.js), and the frogs come down again (js/folk.js).
// `node test/slide.cjs [slide|ade|frog]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const only = process.argv.slice(2), on = (n) => !only.length || only.includes(n);
const SAVE = (more) => JSON.stringify({ v: 1, at: 0, seen: true, lv: {}, plans: [], ...more });
(async () => {
  const { slugOf } = await import(path.join(ROOT, 'js/levelid.js')), DONE = (...n) => SAVE({ lv: Object.fromEntries(n.map((i) => [i, { b: 90, g: [], f: [], done: true }])) });
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [];
  const open = async (room, save, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(`${room}: ${e.message}`));
    await p.addInitScript((save) => {
      if (save && !sessionStorage.put) { localStorage.eeriSave = save; sessionStorage.put = 1; }
      window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = []; navigator.getGamepads = () => window.PADS;
      window.D = () => __eeri.debug; window.P = () => __eeri.player; window.M = () => D().mate(); window.T = (t, k = 0) => D().siteEvents().filter((e) => e.constructor.name === t)[k];
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) return real.apply(this, a); }; }
      window.play = (keys, frames, until, two = []) => { keys.forEach((k) => D().press(k)); two.forEach((k) => D().press2(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D().release(k)); two.forEach((k) => D().release2(k)); return n; };
      // the ball, thrown from where he stands: it finds the nearest thing by itself
      window.lob = (n = 90, until) => { play(['action'], 3); return play([], n, until); };
      window.at = (x, y = 4.05) => { D().setPos(x, y, true); P().mercyT = 0; };
    }, save);
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(room)}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => own()); await p.waitForTimeout(250); return p;
  };
  const shut = (p) => p.context().close(), both = async (room, f) => { for (const still of [false, true]) { const p = await open(room, null, still); await f(p, still ? 'standing still: ' : ''); await shut(p); } };

  const HILL = () => { D().invincible(true); let x = 139; for (; x < 150; x += 0.25) { at(x, 9); play([], 40); if (P().slope() < -0.45) return x; } return 0; };
  if (on('slide')) await both(0, async (p, k) => {
    await p.evaluate(`window.HILL = ${HILL}`);
    let r = await p.evaluate(() => { HILL(); const x0 = P().x; let run = 0; play([], 30); const rest = Math.abs(P().x - x0); play(['down'], 6); const on = P().slide, n = P().slides; let n2 = 0; play([], 300, () => { run = Math.max(run, Math.abs(P().vx)); n2++; return !P().slide; }); play([], 20); return { rest, on, n, run, n2, x: P().x - x0, y: P().y, still: Math.abs(P().vx), state: P().slide }; });
    ok(k + 'on a hill he stands still until he is told', r.rest < 0.2, r); ok(k + 'down: and he slides, quicker than he runs', r.on === 1 && r.run > 8, r); ok(k + '…out on to the flat, and it stops by itself', !r.state && r.x > 6 && r.x < 20 && r.still < 0.1 && r.n2 < 240, r);
    r = await p.evaluate(() => { at(155, 4.05); play([], 30); play(['down'], 20); return [P().slide, P().x]; }); ok(k + 'on the flat nothing happens', !r[0] && Math.abs(r[1] - 155) < 0.1, r);
    r = await p.evaluate(() => { HILL(); play(['down'], 20); play(['jump'], 3); const a = [P().slide, P().grounded, P().vx]; play(['right'], 10); return [...a, P().vx]; }); ok(k + 'a jump takes the speed along', !r[0] && !r[1] && r[2] > 5 && r[3] > 5, r);
    r = await p.evaluate(() => { HILL(); play(['down'], 6); play([], 45); const was = P().slide, x = P().x; play(['left'], 12); return [was, P().slide, P().x - x]; }); ok(k + 'the other way, and he is up again', r[0] === 1 && !r[1] && r[2] < 3, r);
    r = await p.evaluate(() => { HILL(); const q = D().robotsLive().find((o) => !o.dead && !o.carries); if (!q) return 'nobody'; const c = [q.c0, q.c1]; q.c0 = 154; q.c1 = 155; q.x = 154.5; q.baseY = 4; q.deck = null; play(['down'], 6); D().invincible(false); P().mercyT = 0; play([], 150, () => q.dead); return { dead: q.dead, hurt: P().mercyT > 0, slide: P().slide, vx: P().vx, c }; }); ok(k + 'whoever is in the way is bowled over', r.dead && !r.hurt && r.vx > 3, r);
  });
  if (on('ade')) { const p = await open(0, SAVE({})); await p.evaluate(`window.HILL = ${HILL}`); await p.evaluate(() => { PADS = [pad(0), pad(1)]; play([], 3); PADS[1].buttons[0].pressed = true; play([], 8); PADS[1].buttons[0].pressed = false; }); await p.waitForFunction(() => __eeri.debug.mateReady(), null, { timeout: 30000, polling: 200 }); const r = await p.evaluate(() => { play([], 900, () => M() && !M().fly && M().player.grounded); const x = HILL(); play([], 600, () => !M().fly && M().player.grounded); const q = M().player; q.x = P().x; q.y = P().y; q.vx = 0; play([], 20); const s = q.slope(); play([], 20, null, ['down']); const on = q.slide; play([], 40); return [x, s, on, q.vx, P().slide]; }); ok('Ade slides as well, and by herself', r[2] === 1 && r[3] > 4 && !r[4], r); await shut(p); }
  if (on('frog')) await both(3, async (p, k) => {
    const r = await p.evaluate(() => { D().invincible(true); return D().robotsLive().filter((q) => q.who === 'frog').map((q) => { at(q.x - 5, 6); let lo = 9, hi = 0, x0 = 1e9, x1 = -1e9; for (let i = 0; i < 40; i++) { play([], 7); lo = Math.min(lo, q.hop); hi = Math.max(hi, q.hop); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); } play([], 200, () => q.hop > 0.7); const h = q.hop, g = q.y - q.hop; q.kill(true); play([], 30); return { c: q.c0, lo, hi, far: x1 - x0, h, after: q.hop, low: Math.abs(q.y - g) }; }); });
    ok(k + 'the frogs hop, and get somewhere', r.length > 0 && r.every((q) => q.lo < 0.1 && q.hi > 0.6 && q.far > 0.4), r); ok(k + 'a frog that is jumped on in the air comes down', r.every((q) => q.h > 0.5 && q.after < 0.05 && q.low < 0.4), r);
  });
  console.log(`${pass} passed, ${fail} failed${errs.length ? '  errors ' + errs.join(' | ') : ''}`); await b.close(); srv.close(); process.exit(fail || errs.length ? 1 : 0);
})();
