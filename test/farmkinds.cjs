// EERI: js/farm-kinds.js, played for real.
// `node test/farmkinds.cjs [flock|backs|springs|pals]`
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
  const jobs = [];
  const run = (room, what, js, check) => { for (const still of [false, true]) jobs.push(async () => { const p = await open(room, null, still), o = await p.evaluate(`(() => { ${pre} const o = {}, still = ${still}; ${js}; return o; })()`); check(o, `${slugOf(room)}: ${what}${still ? ', standing still' : ''}`); await shut(p); }); };
  if (on('flock')) {
    run(13, 'ducks', `const H = () => T('Hens').debug(); at(8); play([], 30); o.a = H(); o.home = o.a.at; play(['right'], 200, () => H().flown); play([], 60); o.b = H(); let far = 0, low = 9; play([], 420, () => { const h = H(); far = Math.max(far, ...h.at.map((x, k) => Math.abs(x - o.home[k]))); return h.down; }); o.far = far; o.c = H()`,
      (o, n) => { ok(`${n}: he comes, and they fly`, o.a.flown === 0 && o.b.flown === 1 && o.b.high > 3, o); ok(`${n}: once round, and down where they were`, o.far > 4 && o.far < 7 && o.c.down && o.c.at.every((x, k) => Math.abs(x - o.home[k]) < 0.01), o); });
    run(14, 'chicks', `const H = () => T('Hens', 1).debug(); at(189.2); play([], 30); o.a = H(); play(["right"], 160, () => P().x > 194.5); o.by = P().x; o.b = H(); play([], 260); o.c = H()`,
      (o, n) => { ok(`${n}: they roll away from him, and he walks on through`, o.a.of === 6 && o.b.rolled >= o.a.rolled + 4 && o.by > 194.4, o); ok(`${n}: and then they are on their feet again, on the grass`, o.c.at.every((x) => x > 181 && x < 204), o); });
  }
  const BACK = (x) => `const S = () => T('Sheep').debug(); at(S().x, 8); let up = 0; play([], 90, () => S().bounced > 0); play([], 70, () => { up = Math.max(up, P().y); return P().vy < 0 && up > 6; }); o.up = up - 4; o.s = S(); play([], 300); o.t = S(); at(${x}); play([], 20); const n = S().bounced; o.from = P().x; play(['right'], 400, () => P().x > S().x + 3); o.past = P().x > S().x + 3; o.same = S().bounced === n`;
  if (on('backs')) {
    run(13, 'cow', BACK(163), (o, n) => { ok(`${n}: up he goes, and the bell rings`, o.up > 5 && o.s.bounced === 1 && o.s.rung === 1, o); ok(`${n}: and he can walk past it`, o.past && o.same, o); });
    run(14, 'pig', BACK(139.5), (o, n) => { ok(`${n}: up he goes, and it sleeps on where it lay`, o.up > 5 && o.s.bounced === 1 && o.t.x === o.s.x, o); ok(`${n}: and the bubble bursts`, o.t.popped > 0, o); ok(`${n}: and he can walk past it`, o.past && o.same, o); });
  }
  if (on('springs')) for (const [room, how, x] of [[13, 'jack', 191.5], [14, 'pillows', 301.5]]) run(room, how, `const H = () => T('Hay').debug(); at(${x}, 3); o.tops = []; let up = 0; play([], 700, () => { if (H().bounced > o.tops.length + 1) { o.tops.push(up); up = 0; } up = Math.max(up, P().y); return o.tops.length >= 3; }); o.h = H(); o.x = P().x; at(${x} - 3.4, 1.05); play([], 20); play(['right'], 200, () => P().y > 4.5); play(['right'], 90, () => P().grounded); play([], 10); o.out = [P().x, P().y]`,
    (o, n) => { ok(`${n}: higher every time`, o.tops[1] > o.tops[0] + 1 && o.tops[2] > o.tops[1] + 1 && Math.abs(o.x - x) < 0.3 && o.h.sprung === o.h.bounced, o); ok(`${n}: and it is the way out of the cellar`, o.out[1] >= 3.95, o); });
  if (on('pals')) for (const [room, how, x] of [[13, 'goat', 231], [14, 'board', 11.4]]) run(room, how, `const G = () => T('Dog').debug(); at(${x}); play([], 20); play(['right'], 20); play([], 60); o.met = G().met; play(['action'], 3); play([], 170); o.got = G().got; const far = ${x} ${room === 13 ? '- 8' : '+ 4'}; play([far < ${x} ? 'left' : 'right'], 300, () => ${room === 13 ? 'P().x < far' : 'P().x > far'}); play([], 90); o.near = Math.abs(G().x - P().x); o.y = G().y`,
    (o, n) => { ok(`${n}: it knows him, and it goes for the ball`, o.met && o.got > 0, o); ok(`${n}: and it comes along`, o.near < 4 && o.y >= 3.95, o); });
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
