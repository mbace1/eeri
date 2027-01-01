// EERI: home (js/home-parts.js): who lives there, what hangs there, and the way in and out of it.
// `node test/home.cjs` (about a minute)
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
  const shut = (p) => p.context().close();
  const pre = `D().invincible(true); D().robotsLive().length = 0;`;
  const jobs = [], LV = (n, more) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, { b: 90, g: [0, 1, 2], f: [], done: true, goal: true, ...more }]));
  const shoot = async (p, n) => { if (process.env.SHOTS) { await p.evaluate(() => new Promise((g) => { play([], 30); g(); })); await p.screenshot({ path: `${process.env.SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88 }); } };
  const home = async (p) => { await p.evaluate(() => D().homeward()); await p.waitForFunction(() => __eeri.debug.siteEvents().some((e) => e.constructor.name === 'Plot') && !__eeri.debug.transitioning(), null, { timeout: 60000, polling: 100 }); };
  const state = (p) => p.evaluate(() => D().siteEvents().filter((e) => ['Plot', 'Line'].includes(e.constructor.name)).map((e) => e.debug()));
  if (on('new')) jobs.push(async () => {
    const p = await open(0, SAVE({}), false); await home(p); const q = await state(p), plots = q.filter((o) => o.type === 'Plot'), line = q.find((o) => o.type === 'Line');
    ok('a new game: six plots, and a picture for each of the eighteen', plots.length === 6 && plots.flatMap((o) => o.wait).sort((a, b) => a - b).join() === Array.from({ length: 18 }, (_, i) => i).join(), plots); ok('…a bare hanger on the line', line.pegs.length === 1, line); await shut(p);
  });
  if (on('full')) jobs.push(async () => {
    const p = await open(4, SAVE({ purse: 120, dress: ['digger', 'cow', 'engine'], lv: LV(18, { p: [0, 1, 2] }) }), false); await p.evaluate(() => at(40)); await home(p); const q = await state(p);
    ok('all done: all eighteen live there, and puppies with them', q.filter((o) => o.type === 'Plot').every((o) => o.here.length === 3 && o.pups === 2 && o.gold === 9), q); ok('the address is still the level he came from', await p.evaluate(() => location.hash) === '#eeri-2-2');
    const o = await p.evaluate(() => { D().invincible(true); const e = T('Plot'), f = e.list[1], r = {}; at(f.x - 1); play([], 200, () => e.tricks > 0); r.tricks = e.tricks || 0; play([], 150); at(e.def.x + 2); lob(160, () => e.got > 0); r.got = e.got; return r; });
    ok('he stops beside one and it does its trick', o.tricks > 0, o); ok('and somebody fetches the ball', o.got > 0, o);
    const c = await p.evaluate(() => { const e = T('Line'), hit = (k) => { at(e.list[k].x); play([], 20); play(['jump'], 60); play([], 30); return P().kid.wear.name || null; }; return [hit(1), hit(3), hit(0)]; }); ok('a jump under a costume puts it on, the bare hanger takes it off', c.join() === 'digger,engine,', c);
    const b = await p.evaluate(() => { const z = T('Prize'), l = T('Line'), n = l.list.length; at(z.bx, 7); play([], 240, () => z.given > 0); at(l.def.x + 1); play([], 40); return [n, l.list.length, z.given]; }); ok('what comes out of the machine hangs on the line at once', b[1] === b[0] + 1, b);
    await p.evaluate(() => { at(D().siteFlag?.() ?? T('Line').end + 2); play(['right'], 300, () => D().transitioning()); }); const back = await p.waitForFunction(() => __eeri.site() === 4 && !__eeri.debug.transitioning(), null, { timeout: 60000, polling: 100 }).then(() => true, () => false); ok('the flag takes him back to where he was', back); await shut(p);
  });
  if (on('menu')) jobs.push(async () => {
    const p = await open(3, SAVE({ lv: LV(5, {}) }), true); await p.evaluate(() => play(['menu'], 3)); await p.waitForSelector('[data-a="mine"]', { timeout: 20000 }); const t = await p.evaluate(() => document.querySelector('[data-a="mine"]').textContent); ok('the map has a button for it, and how many are home', /HOME.*5\/18/.test(t), t); await shoot(p, 'menu');
    await p.click('[data-a="mine"]'); ok('and it takes him there', await p.waitForFunction(() => __eeri.debug.siteEvents().some((e) => e.constructor.name === 'Plot'), null, { timeout: 60000, polling: 100 }).then(() => true, () => false)); await shut(p);
  });
  if (on('pics') && only.length) jobs.push(async () => {
    const half = LV(18, { p: [0, 1, 2] }); for (const i of [1, 5, 7, 8, 16]) delete half[i]; half[0].g = half[3].g = [0];
    const p = await open(4, SAVE({ purse: 120, dress: ['digger', 'cow', 'engine', 'duck', 'boat', 'moose'], lv: half }), false); await p.setViewportSize({ width: 960, height: 540 }); await home(p); await p.evaluate(() => play([], 20));
    for (const [k, x] of [[0, 6], [1, 17], [2, 36], [3, 50], [4, 64], [5, 78], [6, 92], [7, 106], [8, 118], [9, 126]].slice()) { await p.evaluate((x) => { at(x); play([], 90); }, x); await p.waitForTimeout(400); await shoot(p, `h${k}`); } await shut(p);
  });
  const go = async () => { for (let j; (j = jobs.shift());) { try { await j(); } catch (e) { ok('ran', false, e.message.slice(0, 400)); } } };
  await Promise.all([go(), go()]); ok('no page errors', !errs.length, errs); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
