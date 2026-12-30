// EERI: js/late-kinds.js and js/harvest-kinds.js, the night's, the farm's and the yard's other kinds, played for real.
// `node test/laterkinds.cjs [bell|icecream|presents|wheel|bed|cheese|nest|sunflowers|gumballs|pumpkin|honey|ostrich|gravel]`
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
  if (on('bell')) run(11, 'bell', `const n = D().siteEvents().filter((e) => e.how === 'bell' || e.def?.how === 'bell'); o.n = n.length;`, (o, n) => ok(`${n}: three of them`, o.n === 3, o));
  if (on('icecream')) run(11, 'icecream', `at(312); play([], 90, () => T('Kiosk').debug().eaten); o.k = T('Kiosk').debug();`, (o, n) => ok(`${n}: he gets one`, o.k.eaten === 1, o));
  if (on('presents')) run(11, 'presents', `at(343, 7); play([], 90, () => T('Fireworks').shots); play([], 60); o.f = T('Fireworks').debug(); o.y = P().y;`, (o, n) => ok(`${n}: one opens, and it goes off up there`, o.f.shots >= 1 && o.f.bangs >= 1, o));
  if (on('wheel')) run(10, 'wheel', `at(168); play([], 60); o.c = T('Clock').debug(); o.how = T('Clock').def.how;`, (o, n) => ok(`${n}: it stands where the clock did`, o.how === 'wheel', o));
  if (on('bed')) run(11, 'bed', `const B = () => T('Moon').debug(); at(163.5, 6); play(['right'], 60, () => P().cart || P().carrier); play([], 60); o.a = B(); o.how = T('Moon').def.how; play([], 1500, () => P().x > 190); play(['right'], 120, () => P().x > 195); o.b = B(); o.x = P().x; o.y = P().y;`, (o, n) => ok(`${n}: it flies him over`, o.how === 'bed' && o.x > 188 && o.y >= 3.95, o));
  if (on('cheese')) run(14, 'cheese', `at(305.5); play(['right'], 900, () => T('Bales').debug().done === 2); o.d = T('Bales').debug(); play(['right'], 400, () => P().x > 326); o.x = P().x; o.y = P().y;`, (o, n) => ok(`${n}: both roll in, and he walks over them`, o.d.done === 2 && o.x > 326 && o.y >= 3.95, o));
  if (on('nest')) run(14, 'nest', `const S = () => T('Swing'), k = S().def.a; at(180.5); play([], 400, () => S().x < S().px - 2 && S().a <= -k * 0.99); D().setPos(S().x, S().y + 0.6, true); P().grounded = false; play([], 20); o.on = S().debug(); play(['right'], 400, () => !P().cart); play(['right'], 60, () => P().grounded); o.x = P().x; o.y = P().y;`, (o, n) => ok(`${n}: it carries him over the hole`, o.on.rides === 1 && o.x > 186 && o.y >= 3.95, o));
  if (on('sunflowers')) run(13, 'sunflowers', `at(7); play(['right'], 240, () => P().x > 20); o.x = P().x; o.h = T('Harvest').debug();`, (o, n) => ok(`${n}: he runs through them, and they stay`, o.x > 20 && o.h.of > 25 && o.h.cut === 0, o));
  if (on('pumpkin')) run(13, 'pumpkin', `at(21.5); play([], 30); let hi = 0; play(['right'], 200, () => T('Seesaw').shots); play([], 200, () => { hi = Math.max(hi, P().y); return P().grounded && hi > 8; }); o.hi = hi; o.y = P().y;`, (o, n) => ok(`${n}: it throws him up on the loft`, o.hi > 9.5 && o.y >= 9.9, o));
  if (on('gumballs')) run(13, 'gumballs', `at(304, 7); play([], 900, () => T('Popcorn').full); o.a = T('Popcorn').debug(); at(314, 8); play([], 200, () => T('Popcorn').debug().thrown); o.b = T('Popcorn').debug(); play([], 240); play(['right'], 300, () => P().x > 323); o.x = P().x; o.y = P().y;`, (o, n) => { ok(`${n}: three jumps, and the pit is full`, o.a.full && o.a.jumps === 3, o); ok(`${n}: it throws him, and he gets over`, o.b.thrown >= 1 && o.x > 323 && o.y >= 3.95, o); });
  if (on('honey')) run(14, 'honey', `const W = () => T('Well'); at(W().x); play([], 300, () => W().y <= 1.01); play([], 20); o.y = P().y; play(['right'], 60, () => P().x > 294); o.x = P().x;`, (o, n) => ok(`${n}: down in the pot, and out at the bottom`, o.y < 1.2 && o.x > 293, o));
  if (on('ostrich')) for (const [k, x, end] of [[0, 21, 57], [1, 332, 362]]) run(14, `ostrich ${k + 1}`, `const H = () => T('Horse', ${k}).debug(); at(${x} - 3); play([], 20); play(['right'], 160, () => H().state === 'ride'); o.a = H(); play(['right'], 1200, () => H().state === 'done'); play([], 60); o.b = H(); o.x = P().x; o.y = P().y;`,
    (o, n) => ok(`${n}: over the fences, and off at the end`, o.a.how === 'ostrich' && o.a.state === 'ride' && o.b.state === 'done' && o.x > end - 3 && o.y >= 3.95, o));
  if (on('gravel')) run(16, 'gravel', `const R = () => T('Road').debug(), tap = (k) => { play([k], 3); }; at(228.5); play([], 40); for (let k = 0; k < 6 && __eeri.mode() !== 'riding'; k++) { tap('action'); play([], 90); } o.how = __eeri.exc.how; play(['right'], 500, () => __eeri.exc.near === 'load' && __eeri.exc.x > 240.5); play([], 30); o.near = __eeri.exc.near; o.ex = __eeri.exc.x; tap('down'); play([], 260); o.want = R().want;
      play(['right'], 500, () => __eeri.exc.near === 'pour'); play([], 60); for (let k = 0; k < 10 && R().rows < 4; k++) { tap('down'); play([], 100); } o.r = R(); for (let k = 0; k < 6 && __eeri.mode() !== 'foot'; k++) { tap('action'); play([], 70); } at(251); play(['right'], 200, () => P().x > 260); o.x = P().x; o.y = P().y;`,
    (o, n) => { ok(`${n}: stones under the bunker`, o.how === 'gravel' && o.want === 'pour', o); ok(`${n}: four rows, and he runs over them`, o.r.rows === 4 && o.x > 260 && o.y >= 3.95, o); });
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
