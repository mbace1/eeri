// EERI: the old block (js/blast-parts.js). Three jumps, three, two, one, and what is left is a stair.
// `node test/blast.cjs [trip|two]`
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
  const shut = (p) => p.context().close();

  const J = JSON.stringify, want = process.argv[2], has = (w) => !want || want === w;
  if (has('trip')) for (const i of [15, 16, 17]) for (const still of i === 15 ? [false, true] : [false]) { const p = await open(i, null, still), tag = `${i}${still ? ' standing still' : ''}: `;
    const r = await p.evaluate(() => {
      const f = T('Blast'), d = f.def, out = {}; D().invincible(true); D().robotsLive().length = 0;
      at(d.x - 4); play([], 40); out.arrow = f.arrow.visible; play(['right'], 900, () => P().x > d.x0 + 9.5); out.walked = [f.jumps, f.state, +P().y.toFixed(2)];                              // past the door, on the ground
      at(d.x - 4); play([], 50); play(['right'], 60, () => P().x > d.x - 2.2); play(['right', 'jump'], 60, () => f.jumps > 0); play([], 400, () => f.state !== 'up'); out.jumps = f.jumps; out.x = P().x - d.x;
      out.count = play([], 400, () => f.state === 'pop'); let top = 99; out.fell = play([], 500, () => { top = Math.min(top, f.floors.at(-1).y); return f.state === 'down'; }); play([], 90); out.tops = f.debug().tops; out.y = P().y; out.arrow2 = f.arrow.visible;
      // up what is left, a hop at a time
      at(d.x0 - 1.5); play([], 40); let high = 0, n = 0; const steps = new Set(); while (n++ < 700 && P().x < d.x0 + 8.6) { const up = P().grounded; play(up ? ['right', 'jump'] : ['right'], up ? 14 : 1); high = Math.max(high, P().y); const k = f.floors.findIndex((q) => P().carrier === q.d); if (k >= 0) steps.add(k); }
      out.high = high - 4; out.steps = steps.size; play([], 90); at(d.x0 - 2); play([], 30); play(['right'], 900, () => P().x > d.x0 + 12); out.by = [P().x > d.x0 + 11, +P().y.toFixed(2)]; out.again = f.debug().state; return out;
    });
    ok(tag + 'an arrow says jump here, till he has', r.arrow && !r.arrow2, J(r)); ok(tag + 'he can walk past it and nothing happens', r.walked[0] === 0 && r.walked[1] === 'up' && r.walked[2] === 4, J(r));
    ok(tag + 'one jump on it and he comes down on it three times, by himself', r.jumps === 3 && Math.abs(r.x) < 1.2, J(r)); ok(tag + 'three, two, one', r.count > 100 && r.count < 150, J(r));
    ok(tag + 'and it comes down, a floor at a time, into a stair', r.fell < 260 && J(r.tops) === J([4, 4.8, 5.6, 6.4, 7.2]), J(r)); ok(tag + 'he is back on the ground when it is done', r.y < 4.05, J(r));
    ok(tag + 'up the stair, and high enough for what hangs over it', r.steps >= 2 && r.high > 5, J(r)); ok(tag + 'and along the ground he still gets by', r.by[0] && r.by[1] === 4 && r.again === 'down', J(r)); await shut(p);
  }
  if (has('two')) { const p = await open(15, DONE(0, 1, 2)); await p.evaluate(() => { PADS = [pad(0), pad(1)]; const push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); }); await p.waitForFunction(() => D().mateReady(), null, { timeout: 30000, polling: 100 });
    const r = await p.evaluate(() => { play([], 420, () => M() && !M().fly && M().player.grounded); const f = T('Blast'), d = f.def, out = {}, m = M().player; D().invincible(true); D().robotsLive().length = 0; at(d.x - 4); play([], 420, () => Math.abs(M().x - P().x) < 3 && !M().fly && M().player.grounded);
      m.x = d.x; m.y = 8; m.vy = 0; m.grounded = false; play([], 400, () => f.state !== 'up'); out.jumps = f.jumps; out.mine = P().y; play([], 600, () => f.state === 'down'); out.state = f.state; m.x = d.x0 + 8; m.y = 9; m.vy = 0; m.grounded = false; play([], 60, () => m.grounded); out.on = f.floors.some((q) => m.carrier === q.d); return out;
    }); ok('Ade can do it too, and stand on what is left', r.jumps === 3 && Math.abs(r.mine - 4) < 0.1 && r.state === 'down' && r.on, J(r)); await shut(p); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
