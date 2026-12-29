// EERI: the fireworks (js/firework-parts.js). From one tube to the next, a flower in the sky for each, and all at once.
// `node test/fireworks.cjs [trip|two]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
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

  const J = JSON.stringify, want = process.argv[2], has = (w) => !want || want === w;
  if (has('trip')) for (const i of [9, 11]) await both(i, async (p, tag) => {
    const r = await p.evaluate(() => {
      const f = T('Fireworks'), d = f.def, end = d.x + (d.n - 1) * d.gap, out = { n: d.n }, go = (over) => { at(d.x - 6); play([], 50); play(['right'], 90, () => P().x > d.x - 4.1); play(['right', 'jump'], 60, () => f.shots > over); }; D().invincible(true); D().robotsLive().length = 0;
      at(d.x - 6); play([], 40); out.arrow = f.arrow.visible; play(['right'], 900, () => P().x > end + 3); out.walked = [f.shots, P().x > end]; play([], 30);          // past all of them, on the ground
      go(0); let top = 0, low = 99, t = 0; while (f.finales < 1 && t++ < 900) { play(['right'], 1); top = Math.max(top, P().y); low = Math.min(low, P().y); } Object.assign(out, { shots: f.shots, best: f.best, top: top - 4, low: low - 4, arrow2: f.arrow.visible });
      play([], 360); out.bangs = f.bangs; out.on = f.debug().on.some(Boolean); out.x = P().x - end;
      const s = f.shots; go(s); play([], 200); out.again = f.shots - s; out.y = P().y; return out;                                                                    // one hop on it, and nothing held: back down on the same one
    });
    ok(tag + 'an arrow says up here, till he has', r.arrow && !r.arrow2, J(r)); ok(tag + 'he can walk by and nothing goes off', r.walked[0] === 0 && r.walked[1], J(r));
    ok(tag + 'hold right, and it is one after another to the last', r.shots === r.n && r.best === r.n && r.low > 1.2 && r.top > 5, J(r));
    ok(tag + 'a flower for each of them, and six more when it is all of them', r.bangs === r.n + 6 && !r.on, J(r)); ok(tag + 'and it can be done again', r.again >= 1, J(r));
  });
  if (has('two')) { const p = await open(9, DONE(0, 1, 2)); await p.evaluate(() => { PADS = [pad(0), pad(1)]; const push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); }); await p.waitForFunction(() => D().mateReady(), null, { timeout: 30000, polling: 100 });
    const r = await p.evaluate(() => { play([], 420, () => M() && !M().fly && M().player.grounded); const f = T('Fireworks'), d = f.def, out = {}, m = M().player; D().invincible(true); D().robotsLive().length = 0; at(d.x - 6); play([], 420, () => Math.abs(M().x - P().x) < 3 && !M().fly && M().player.grounded);
    m.x = d.x + d.gap; m.y = 9; m.vy = 0; m.grounded = false; play([], 60, () => f.shots > 0); play([], 6); out.up = m.vy; out.mine = P().y; out.shots = f.shots; return out;
  }); ok('they go off under Ade too, and leave him where he is', r.shots === 1 && r.up > 8 && Math.abs(r.mine - 4) < 0.1, J(r)); await shut(p); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
