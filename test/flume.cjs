// EERI: the log ride (js/flume-parts.js). Up the chain, over the top and down with a splash; both of them in one log.
// `node test/flume.cjs [trip|two]`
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
  if (has('trip')) for (const i of [6, 8]) await both(i, async (p, tag) => {
    const r = await p.evaluate(() => {
      const f = T('Flume'), d = f.def, out = { end: d.end }; D().invincible(true); at(d.x - 3); play([], 40); out.arrow = f.arrow.visible; const n0 = __eeri.debug.state?.().collected ?? 0;
      play(['right'], 90, () => f.state === 'ride'); out.on = f.state; let top = 0, low = 99, t = 0;
      while (f.state === 'ride' && t++ < 900) { play([], 1); top = Math.max(top, P().y); if (P().x > d.x + d.high * 1.5 + 4 && P().x < d.end - 7.5 - d.high * 1.15) low = Math.min(low, P().y); if (Math.abs(P().y - f.y) > 2) out.lost = P().x; }
      Object.assign(out, { top: top - 4, low: low - 4, high: d.high, t, splash: f.splashes, state: f.state, cart: !!P().cart, arrow2: f.arrow.visible }); play([], 60); out.x = P().x; out.y = P().y;
      at(d.x - 25); play([], 30); at(d.x - 3); play([], 60); out.home = f.state; play(['right'], 90, () => f.state === 'ride'); const x = f.x; let a = 0; play([], 60); a = f.x - x;                            // another go
      play(['jump'], 3); let up = 0; for (let k = 0; k < 40; k++) { play([], 1); up = Math.max(up, f.y - f.floor(f.x)); } out.hop = up; out.again = f.rides; out.a = a; return out;
    });
    ok(tag + 'an arrow says get in, till he has', r.arrow && !r.arrow2, J(r)); ok(tag + 'he walks into the log and it goes', r.on === 'ride' && !r.lost, J(r));
    ok(tag + 'up the chain, a dip along the top, and down', r.top > r.high - 0.4 && r.low < r.high - 1.2 && r.low > 2, J(r)); ok(tag + 'one splash at the bottom', r.splash === 1, J(r));
    ok(tag + 'he gets out at the end by himself', r.state === 'done' && !r.cart && r.x > r.end - 1 && r.x < r.end + 5 && Math.abs(r.y - 4) < 0.2, J(r)); ok(tag + 'in about ten seconds', r.t > 180 && r.t < 720, J(r));
    ok(tag + 'it is there for another go, and it hops', r.home === 'wait' && r.again === 2 && r.a > 1 && r.hop > 0.5, J(r));
  });
  if (has('two')) { const p = await open(6, DONE(0, 1, 2)); await p.evaluate(() => { PADS = [pad(0), pad(1)]; const push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); }); await p.waitForFunction(() => D().mateReady(), null, { timeout: 30000, polling: 100 });
    const r = await p.evaluate(() => { play([], 420, () => M() && !M().fly && M().player.grounded); const f = T('Flume'), d = f.def, out = {}; D().invincible(true); at(d.x - 3); play([], 420, () => Math.abs(M().x - P().x) < 3 && !M().fly && M().player.grounded); out.mate = !!M(); play(['right'], 90, () => f.state === 'ride'); play([], 30);
    out.with = !!M()?.cart; let far = 0, t = 0; while (f.state === 'ride' && t++ < 900) { play([], 1); if (M()) far = Math.max(far, Math.hypot(M().x - P().x, M().y - P().y)); } out.far = far; play([], 60); out.off = !M()?.cart && !P().cart; out.near = Math.abs((M()?.x ?? 999) - P().x); return out;
  }); ok('Ade rides in the log behind him, and they both get out', r.mate && r.with && r.far < 3 && r.off && r.near < 5, J(r)); await shut(p); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
