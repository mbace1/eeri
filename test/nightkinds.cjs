// EERI: js/night-kinds.js and the loader's two in js/work-kinds.js, played for real.
// `node test/nightkinds.cjs [loader|lamp|strings|lights]`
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
  // the second and third light truck, loader, string of things to stand on and string of lights
  const pre = `D().invincible(true); D().robotsLive().length = 0;`;
  const jobs = [];
  if (on('loader')) for (const [room, how, a, b, x] of [[10, 'stars', 270, 274, 260], [12, 'pumpkins', 144, 147, 137.4]]) for (const still of [false, true]) jobs.push(async () => {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${how}${still ? ', standing still' : ''}`;
    const o = await p.evaluate(`(() => { ${pre} const o = {}, K = () => D().machine(), solid = () => { let n = 0; for (let c = ${a}; c <= ${b}; c++) for (let y = 4; y < 7; y++) if (__eeri.level.solidCell(c, y)) n++; return n; }; at(${x}); play([], 30); play(['action'], 3); play([], 80); o.in = [__eeri.mode(), K().kind, solid()]; o.k0 = K().kit; play(['right'], 500, () => K().x > ${a} - 3); play([], 20);
      o.mid = []; for (let i = 0; i < 9 && !D().bank().cleared; i++) { play(['down'], 45, () => D().bank().cleared); o.mid.push(K().kit); } o.done = [D().bank().cleared, solid()]; play([], 600); o.end = K().kit; play(['action'], 3); play([], 60); play(['right'], 900, () => P().x > ${b} + 2); o.off = [P().x, __eeri.mode()]; return o; })()`);
    ok(`${say}: he gets in, and one held press clears it`, o.in[0] === 'riding' && o.in[1] === 'loader' && o.in[2] > 0 && o.done[0] && o.done[1] === 0, o); ok(`${say}: and he walks on over where it was`, o.off[0] > b + 1.9 && o.off[1] === 'foot', o);
    if (how === 'stars') ok(`${say}: every scoop goes up, and at the end all thirty shine`, o.k0.up === 0 && o.mid.some((q) => q.up > 0 && q.up < 30) && o.end.up === 30 && o.end.lit === 30, o);
    else ok(`${say}: they roll out with a drum for every bounce, and all lie still`, o.k0.out === 0 && o.mid.some((q) => q.out > 0 && q.out < 15) && o.end.out === 15 && o.end.drums > 14 && o.end.rest === 15, o);
    await shut(p);
  });
  // a child: hold it toward whoever sleeps, let go when the light is on it
  const SHINE = `const G = T('Garden'), K = () => D().machine(), aim = () => { const m = K(); return m.want ? Math.atan2(m.want.y - m.lamp.y, m.want.x - m.lamp.x) - m.aim : 0; }; const wake = () => { let slow = 0; for (let k = 0; k < 8 && K().want; k++) { const was = G.debug().awake, d = aim(); let n = 0; if (Math.abs(d) > 0.2) n += play([d > 0 ? 'up' : 'down'], 300, () => Math.abs(aim()) < 0.2 || G.debug().awake > was); n += play([], 120, () => G.debug().awake > was); slow = Math.max(slow, n); } return slow; };`;
  if (on('lamp')) for (const [room, how, x, of, far] of [[10, 'fireflies', 64, 2, 80], [11, 'stars', 69, 3, 80.5]]) for (const still of [false, true]) jobs.push(async () => {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${how}${still ? ', standing still' : ''}`;
    const o = await p.evaluate(`(() => { ${pre} ${SHINE} const o = {}; at(${x}); play([], 30); o.off = K().kit.out; play(['action'], 3); play([], 80); o.mode = __eeri.mode(); o.on = K().kit.out; o.a0 = G.debug(); o.slow = wake(); o.a1 = G.debug(); o.kit = K().kit; play(['action'], 3); play([], 80); for (let n = 0; n < 900 && !(P().x > ${far} && P().grounded); n += 34) { play(['right', 'jump'], 26); play(['right'], 8); } play([], 40); o.end = [P().x, P().y, P().grounded]; return o; })()`);
    ok(`${say}: dark until he is on it`, o.off < 0.05 && o.mode === 'riding' && o.on > 0.9, o); ok(`${say}: all of them wake, each inside three seconds`, o.a0.awake === 0 && o.a1.awake === of && o.slow < 180, o); ok(`${say}: and they hold him, all the way over`, o.end[0] >= far && o.end[1] > 3.9 && o.end[2], o);
    if (how === 'fireflies') ok(`${say}: and some of them stay there`, o.kit.stay === 14, o); await shut(p);
  });
  if (on('strings')) for (const [room, how] of [[10, 'umbrellas'], [11, 'bells']]) for (const still of [false, true]) jobs.push(async () => {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${how}${still ? ', standing still' : ''}`;
    const o = await p.evaluate(`(() => { ${pre} const L = T('Lanterns'), o = { how: L.def.how, miss: 0 }, l = L.list; at(l[0].d.x, l[0].cy + 1); play([], 40); o.first = [P().carrier === l[0].d, L.lit];
      for (let n = 1; n < l.length; n++) { const x = l[n].d.x; play(['jump', 'right'], 9); for (let i = 0; i < 80 && !P().grounded; i++) play(P().x + P().vx * 0.16 < x ? ['right'] : P().x + P().vx * 0.16 > x + 0.3 ? ['left'] : [], 1); play([], 14); if (P().carrier !== l[n].d) { o.miss++; at(x, l[n].cy + 1); play([], 40); } }
      o.lit = L.lit; o.sung = L.n; const run = () => { at(l[0].d.x, l[0].cy + 1); play([], 40); let hops = 0, fell = 0; while (hops < 14 && P().x < l.at(-1).d.x - 1.2) { play(['right', 'jump'], 30); play(['right'], 90, () => P().grounded); hops++; if (P().y < 5 && P().x < l.at(-1).d.x) fell++; } return fell; }; o.fell = run(); return o; })()`);
    ok(`${say}: he lands on every one, and each is a note`, o.how === how && o.first[0] && o.first[1] === 1 && o.miss === 0 && o.lit === 7 && o.sung === 7, o); ok(`${say}: right held down and jump, and he does not fall off`, o.fell === 0, o); await shut(p);
  });
  if (on('lights')) for (const still of [false, true]) {
    jobs.push(async () => { const p = await open(10, null, still), o = await p.evaluate(`(() => { ${pre} const o = {}, B = (k) => T('Bulbs', k).debug(); at(5); o.none = B(0); play(['right'], 200, () => P().x > 10.4); o.some = B(0); at(17); play(['right'], 3); at(16.5, 6.1); play([], 30); o.all = B(0); at(34); play(['right'], 400, () => P().x > 44); play([], 30); o.third = B(2); o.second = B(1); return o; })()`);
      ok(`eeri-night-2: neon${still ? ', standing still' : ''}: each sign comes on when he is under it`, o.none.lit === 0 && o.some.lit > 0 && o.some.lit < o.some.of && o.all.lit === o.all.of && o.third.lit === o.third.of && o.second.lit === 0, o); await shut(p); });
    jobs.push(async () => { const p = await open(11, null, still), o = await p.evaluate(`(() => { ${pre} const o = {}, b = T('Bulbs', 1), ys = () => b.list.map((q) => q.g.position.y); at(134.5, 8.2); play([], 1); const y0 = ys(); play(['right'], 900, () => b.done); play([], 240); const y1 = ys(); o.lit = b.debug(); o.rose = y1.every((y, i) => y > y0[i] + 1); return o; })()`);
      ok(`eeri-night-3: paper lanterns${still ? ', standing still' : ''}: every one lights and goes up`, o.lit.lit === o.lit.of && o.rose, o); await shut(p); });
  }
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
