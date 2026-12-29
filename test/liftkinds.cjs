// EERI: the cherry pickers that are another kind of lift (js/picker-kinds.js), each where it stands: up and out on the
// cliff, what is different on the way, jumping out half way, that it comes home for a second go, and Ade.
// `node test/liftkinds.cjs [plain|fruit|squeeze|balloon|two]`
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
  const shut = (p) => p.context().close(), KINDS = [[1, 'plain'], [7, 'fruit'], [8, 'squeeze'], [12, 'balloon']];
  const FIND = `window.K = () => D().machine(); window.L = __eeri.level.def.lift; window.X = __eeri.level.def.machines.find((m) => m.type === 'cherrypicker').x; D().invincible(true); D().robotsLive().length = 0;
    window.get = () => { at(X - 1); play([], 30); at(K().x - 1); play([], 10); play(['action'], 3); play([], 60); return __eeri.mode() === 'riding'; };
    window.rise = () => { let n = 0; while (n++ < 30 && __eeri.mode() === 'riding' && 4 + K().up < L.top + 0.1) { play(['up'], 60, () => K().bumped); if (K().bumped) play(['right'], 45); } };
    window.off = () => { play(['right'], 400, () => __eeri.mode() === 'foot'); play([], 60); return [P().x, P().y]; };`;
  for (const [room, how] of KINDS) if (on(how)) for (const still of [false, true]) {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${how}${still ? ', standing still' : ''}`;
    const o = await p.evaluate(`(() => { ${FIND} const o = { }; o.in = get(); o.kit = K().kit; const y0 = P().y; play(['up'], 60); o.half = P().y - y0; play([], 60); o.drift = K().up; play(['down'], 200); o.low = K().up; rise(); o.top = K().up; o.mid = K().kit; o.out = off(); play([], 30); o.after = K().kit; play([], 700); o.home = K(); o.rest = K().kit;
      o.again = get(); rise(); o.second = K().kit; o.out2 = off(); play([], 700); o.in3 = get(); play(['up'], 60); play(['jump'], 3); play(['left'], 50); play([], 80); o.hop = [__eeri.mode(), P().y]; o.L = L.top; return o; })()`);
    ok(`${say}: ▲ is up and ▼ is down again`, o.in && o.half > 0.8 && o.low < 0.6, o);
    ok(`${say}: over the top, and out on the cliff, both times`, [o.out, o.out2].every(([x, y]) => Math.abs(y - o.L) < 0.1) && o.again, o);
    ok(`${say}: it comes home by itself, and he can jump out half way`, o.home.up < 0.6 && o.in3 && o.hop[0] === 'foot' && o.hop[1] < 5, o);
    if (how === 'plain') ok(`${say}: this is the first one`, o.kit === null, o);
    if (how === 'fruit') ok(`${say}: he picks them, they are eaten, and they grow again`, o.kit.got === 0 && o.mid.got >= 3 && o.after.got === 0 && o.after.fed >= o.mid.got && o.rest.left === o.rest.all && o.second.got >= 3, o);
    if (how === 'squeeze') ok(`${say}: a note for every step, up and down`, o.kit.played === 0 && o.mid.played >= 14 && o.after.played >= o.mid.played && o.rest.note === 0, o);
    if (how === 'balloon') ok(`${say}: it fills, the flame is lit, and the bags fall off once each time`, o.kit.fill > 0.7 && o.mid.fired > 1 && o.mid.bags === 0 && o.rest.bags === 3 && o.rest.fill < 0.6 && o.second.bags === 0, o);
    await shut(p);
  }

  // Ade may have it too: whoever climbs in does the picking
  if (on('two')) for (const [room, how] of KINDS.slice(1)) {
    const p = await open(room, DONE(0, 1, 2)), o = await p.evaluate(`(async () => { ${FIND} at(X - 3); PADS = [pad(0), pad(1)]; play([], 5); PADS[1].buttons[0] = { pressed: true, value: 1 }; play([], 5); PADS[1].buttons[0] = { pressed: false, value: 0 }; for (let i = 0; i < 900 && !D().mateReady?.(); i++) { play([], 2); await new Promise((r) => setTimeout(r, 10)); } play([], 600, () => M() && !M().fly && M().player.grounded);
      const o = { here: !!M() }; o.in = get(); rise(); o.out = off(); play([], 300); o.mate = [M().player.x, M().player.y, M().fly]; o.L = L.top; o.kit = K().kit; return o; })()`);
    ok(`${slugOf(room)}: ${how}: with Ade there, he gets up, and she is not left behind`, o.here && o.in && Math.abs(o.out[1] - o.L) < 0.1 && Math.abs(o.mate[0] - o.out[0]) < 16, o); await shut(p);
  }

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
