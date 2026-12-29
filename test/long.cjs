// EERI: a long level is two halves with a machine in each (v22.4). The machine of the half he is in is the one that
// listens, its sign is the one that shows, and both can be boarded, driven and left.  `node test/long.cjs [sites…]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const only = process.argv.slice(2).map(Number);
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

  const J = JSON.stringify;
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].filter((n) => !only.length || only.includes(n))) for (const still of [false, true]) {
    const p = await open(i, null, still), tag = `${slugOf(i)}${still ? ', standing still' : ''}: `;
    const r = await p.evaluate(() => {
      const L = __eeri.level.def, t = L.turn, out = { t, w: L.w, n: L.bolts.length }, on = () => D().cabs().map((c) => c.listening); D().invincible(true); D().robotsLive().length = 0;
      out.start = on(); at(t - 1.5); play([], 30); out.before = on(); play(['right'], 90, () => P().x > t + 0.6); play([], 2); out.after = on();
      play(['left'], 120, () => P().x < t - 0.6); play([], 2); out.back = on();
      // each of them: aboard (it wakes), along a little, and out again
      out.rides = [0, 1].map((k) => {
        const c = D().cabs()[k]; at(c.x - 2.6); play([], 40); play(['right'], 90, () => P().x > c.x - 1); play([], 20); play(['action'], 4); play([], 200, () => __eeri.mode() === 'riding');
        const m = __eeri.mode(), was = D().cabs()[k].asleep, x0 = __eeri.exc.x; play(['right'], 60); if (Math.abs(__eeri.exc.x - x0) < 0.4) play(['left'], 60);      // …the other way, if its job is right in front of it
        const went = +(__eeri.exc.x - x0).toFixed(1), me = Math.abs(P().x - __eeri.exc.x) < 4; play([], 30); play(['action'], 4); play([], 200, () => __eeri.mode() === 'foot');
        return { kind: c.kind, m, was, went, me, out: __eeri.mode() };
      });
      // the other one is left where he got out of it
      const a = D().cabs()[0].x; at(t + 3); play([], 60); out.left = Math.abs(D().cabs()[0].x - a) < 0.6;
      // and a life lost in the second half is a checkpoint in the second half
      const f = L.checkpoints.map((c) => c.x).filter((x) => x > t); out.flags = f.length;
      return out;
    });
    ok(tag + 'twice as long, with bolts to match', r.w >= 300 && r.n === 240, J(r));
    ok(tag + 'the machine of the half he is in is the one that listens', J([r.start, r.before, r.after, r.back]) === '[[true,false],[true,false],[false,true],[true,false]]', J([r.start, r.before, r.after, r.back]));
    ok(tag + 'he can wake, drive and leave both', r.rides.every((q) => q.m === 'riding' && !q.was && Math.abs(q.went) > 0.4 && q.me && q.out === 'foot'), J(r.rides));
    ok(tag + 'and the first one stays where he left it', r.left && r.flags >= 1, J(r)); await shut(p);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
