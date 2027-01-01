// EERI: the digger, the wrecking ball and the pump that are another kind (js/work-kinds.js), each where it stands:
// one press does the job, what is in the way goes its own way, it is really gone, nobody stands in it, and Ade.
// `node test/workkinds.cjs [plain|magnet|leaves|duck|pins|fish|cone|two]`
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
  // room, kind, machine, what it works on, how much of that there is, where he ends up, frames of work
  const KINDS = [[0, 'plain', 'excavator', 'bank', 3], [2, 'plain', 'crane', 'wall', 2], [3, 'plain', 'pump', 'flooded', 3], [3, 'magnet', 'excavator', 'bank', 3], [6, 'leaves', 'excavator', 'bank', 3], [5, 'duck', 'crane', 'wall', 2], [17, 'pins', 'crane', 'wall', 2], [5, 'fish', 'pump', 'flooded', 3], [13, 'cone', 'pump', 'flooded', 3]];
  const FIND = (type, how, job) => `window.K = () => D().machine(); window.def = __eeri.level.def; window.MD = def.machines.find((m) => m.type === '${type}' && (m.how || 'plain') === '${how}'); window.X = MD.x; window.B = def['${job}']; window.J = () => D()['${job}'](); D().invincible(true); D().robotsLive().length = 0;
    window.solid = () => { let n = 0; for (let c = B.c0; c <= B.c1; c++) for (let y = 4; y < 4 + (B.rows || 0); y++) if (__eeri.level.solidCell(c, y)) n++; return n; };
    window.get = () => { at(X - 1); play([], 30); at(K().x - 1); play([], 10); play(['action'], 3); play([], 80); return __eeri.mode() === 'riding'; };
    window.near = () => play(['right'], 900, () => { const x = K().x; if (window.last !== undefined && Math.abs(window.last - x) < 0.001) { window.same = (window.same || 0) + 1; } else window.same = 0; window.last = x; return window.same > 40 || ('${type}' === 'crane' && x + 4.3 > B.c0); });
    window.job = () => { const o = []; for (let k = 0; k < 14 && !J().cleared; k++) { play(['down'], 45, () => J().cleared); o.push(K().kit); } return o; };
    window.off = () => { play(['action'], 3); play([], 60); for (let k = 0; k < 25 && P().x <= B.c1 + 1.6; k++) { play(['right'], 24, () => P().x > B.c1 + 1.6); if ('${job}' === 'flooded' && P().x <= B.c1 + 1.6) play(['right', 'jump'], 12); } play([], 60); return [P().x, P().y, __eeri.mode()]; };`;
  for (const [room, how, type, job, n] of KINDS) if (on(how)) for (const still of [false, true]) {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${type}, ${how}${still ? ', standing still' : ''}`;
    const o = await p.evaluate(`(() => { ${FIND(type, how, job)} const o = {}; o.first = [J(), solid()]; o.in = get(); o.kit = K().kit; near(); o.x = K().x; o.mid = job(); o.done = J(); o.left = solid(); play([], 260); o.after = K().kit; play(['down'], 200); o.idle = K().kit; o.off = off(); o.c1 = B.c1; o.end = K().kit; return o; })()`);
    ok(`${say}: he gets in, it is in the way, and one held press clears it`, o.in && !o.first[0].cleared && o.done.cleared && o.left === 0 && (job === 'flooded' || o.first[1] > 0), o);
    ok(`${say}: and he gets on past where it was`, o.off[2] === 'foot' && o.off[0] > o.c1 + 1.5 && o.off[1] > 3.5, o);
    const k = o.kit, a = o.after, m = o.mid;
    if (how === 'plain') ok(`${say}: this is the first one`, k === null, o);
    if (how === 'magnet') ok(`${say}: it hangs on the magnet, more each time, and then it lets go, once`, k.held === 0 && m.some((q) => q.held > 0 && q.held < 48) && a.held === 0 && a.let === 1 && o.idle.let === 1, o);
    if (how === 'leaves') ok(`${say}: three gusts`, k.blown === 0 && a.blown === 3 && o.idle.blown === 3, o);
    if (how === 'duck') ok(`${say}: two squeaks and it is through`, k.hits === 0 && a.hits === 2 && o.idle.hits === 2, o);
    if (how === 'pins') ok(`${say}: some, and then all ten, with the ball gone after them`, m.some((q) => q.down === 3 && !q.loose) && a.down === 10 && a.loose, o);
    if (how === 'fish') ok(`${say}: all six of them have moved in`, k.home === 0 && m.some((q) => q.home > 0) && a.home === 6, o);
    if (how === 'cone') ok(`${say}: it grows, and the cherry is last`, k.up === 0 && m.some((q) => q.up > 0.1 && !q.top) && a.up > 0.95 && a.top === 1, o);
    await shut(p);
  }

  // parked, it swings by itself: getting in halfway through one is not a blow of his
  if (on('duck')) {
    const p = await open(5), o = await p.evaluate(`(() => { ${FIND('crane', 'duck', 'wall')} at(X - 1); play([], 30); play([], 1500, () => K().swing === 'wind'); play([], 6); const o = { was: K().swing }; play(['action'], 3); play([], 120); o.in = __eeri.mode() === 'riding'; o.near = K().x + 8 > B.c0; o.free = [J().hits, K().kit.hits]; play(['down'], 45); play([], 60); o.his = [J().hits, K().kit.hits]; return o; })()`);
    ok('eeri-2-3: crane, duck: the swing it was in when he got in does not hit, and his own does', o.in && o.was !== 'rest' && o.near && o.free.join() === '0,0' && o.his.join() === '1,1', o); await shut(p);
  }

  // Ade is there: whoever is in the cab does it, and she comes along over the place
  if (on('two')) for (const [room, how, type, job] of KINDS.slice(3)) {
    const p = await open(room, DONE(0, 1, 2)), o = await p.evaluate(`(async () => { ${FIND(type, how, job)} at(X - 3); PADS = [pad(0), pad(1)]; play([], 5); PADS[1].buttons[0] = { pressed: true, value: 1 }; play([], 5); PADS[1].buttons[0] = { pressed: false, value: 0 }; for (let i = 0; i < 900 && !D().mateReady?.(); i++) { play([], 2); await new Promise((r) => setTimeout(r, 10)); } play([], 600, () => M() && !M().fly && M().player.grounded);
      const o = { here: !!M() }; o.in = get(); near(); job(); o.done = J(); o.off = off(); play([], 300); o.mate = [M().player.x, M().player.y]; return o; })()`);
    ok(`${slugOf(room)}: ${how}: with Ade there it is the same, and she is not left behind`, o.here && o.in && o.done.cleared && Math.abs(o.mate[0] - o.off[0]) < 16, o); await shut(p);
  }

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
