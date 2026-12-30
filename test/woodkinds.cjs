// EERI: js/wood-kinds.js, the forest's other kinds, played for real.
// `node test/woodkinds.cjs [tulips|caterpillar|frog|mole|mallet|blossom|toadstools|acorn]`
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
  if (on('tulips')) run(7, 'tulips', `const L = () => T('Stand').debug().left; at(217); play([], 50); play(['action'], 3); play([], 60); o.how = __eeri.exc.how; play(['right'], 160); let n = 0, low = 99; while (L() && n++ < 40) { play(['down'], 90, () => { low = Math.min(low, __eeri.exc.gear?.debug?.().y ?? 99); return !L(); }); play(['right'], 40); o[n] = L(); } o.left = L(); o.low = low; play([], 90); o.solid = __eeri.level.solidCell(227, 5);`,
    (o, n) => { ok(`${n}: three snips, and they are down`, o.how === 'scissors' && o.left === 0, o); ok(`${n}: and the way is open`, !o.solid, o); ok(`${n}: the scissors stay out of the ground`, o.low > 4.3, o); });
  if (on('caterpillar')) run(7, 'caterpillar', `const C = () => T('Moose').debug(); at(287); play([], 20); play(['right'], 120, () => C().state === 'ride'); play([], 30); o.a = C(); let hi = 0; play(['right'], 900, () => { hi = Math.max(hi, P().y); return C().state === 'done'; }); o.b = C(); o.hi = hi; play([], 60); o.x = P().x; o.y = P().y;`,
    (o, n) => { ok(`${n}: he gets on, and it goes`, o.a.how === 'caterpillar' && o.a.v > 2, o); ok(`${n}: over the hills, and it lets him off at the end`, o.b.state === 'done' && o.x > 320 && o.y >= 3.95, o); });
  if (on('frog')) run(7, 'frog', `const F = () => T('Bear').debug(); at(351, 8); let hi = 0; play([], 90, () => F().bounced); o.b = F().bounced; play([], 60, () => { hi = Math.max(hi, P().y); }); o.hi = hi;`, (o, n) => ok(`${n}: it throws him up as high as the bear did`, o.b === 1 && o.hi > 8.5, o));
  if (on('mole')) run(8, 'mole', `at(5); play([], 30); o.a = D().bolts?.() ?? 0; play(['right'], 60, () => T('Badger').debug().met); o.met = T('Badger').debug().met; play([], 60);`, (o, n) => ok(`${n}: it comes up to see him`, o.met >= 1, o));
  if (on('mallet')) for (const [k, x, top] of [[0, 11.5, 10], [1, 32.5, 12], [2, 359.5, 12]]) run(8, `mallet ${k + 1}`, `const C = () => T('Catapult', ${k}).debug(); at(${x} - 2); play([], 30); let hi = 0; play(['right'], 200, () => C().shots); play([], 200, () => { hi = Math.max(hi, P().y); return P().grounded && P().y > ${top} - 0.2; }); o.c = C(); o.hi = hi; o.y = P().y;`, (o, n) => ok(`${n}: down it comes, and up he goes, on to the deck`, o.c.shots === 1 && Math.abs(o.y - top) < 0.3, o));
  if (on('blossom')) run(8, 'blossom', `at(62.5, 10); play(['right'], 20); play([], 20); const c = T('Crown'); o.met = c.debug().met; o.n = c.flock?.length; o.seen = c.bird.visible; play([], 330); o.gone = !c.bird.visible;`, (o, n) => ok(`${n}: butterflies, and off they go`, o.met && o.n === 5 && o.seen && o.gone, o));
  if (on('toadstools')) for (const [k, x, n0] of [[0, 72, 4], [1, 225, 6]]) run(8, `toadstools ${k + 1}`, `at(${x} - 1); play([], 20); play(['right'], 400, () => T('Topple', ${k}).debug().gone === ${n0} || P().x > ${x} + 26); play([], 200, () => T('Topple', ${k}).debug().down === ${n0}); o.d = T('Topple', ${k}).debug();`, (o, n) => ok(`${n}: one after the other, all of them`, o.d.down === o.d.gone && o.d.gone >= 3, o));
  if (on('acorn')) run(8, 'acorn', `const F = () => T('Flume').debug(); at(246); play([], 20); play(['right'], 120, () => F().state === 'ride'); play([], 1200, () => F().splashes); o.f = F(); play(['right'], 400, () => F().state !== 'ride'); play([], 30); o.g = F(); o.x = P().x; o.y = P().y;`,
    (o, n) => { ok(`${n}: up, and down in to the leaves`, o.f.how === 'acorn' && o.f.splashes === 1, o); ok(`${n}: and he gets out at the end`, o.g.state === 'done' && o.x > 290 && o.y >= 3.95, o); });
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
