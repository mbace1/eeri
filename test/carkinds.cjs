// EERI: the cars that are another kind of car (js/cart-kinds.js), each where it stands: what jump is good for in it,
// that hands off gets him there too, that it is all back for a second go, and with Ade in it.
// `node test/carkinds.cjs [tub|hens|rocket|ghosts|stomp|two]`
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
  const shut = (p) => p.context().close(), KINDS = [[3, 'tub'], [13, 'hens'], [9, 'rocket'], [10, 'ghosts'], [16, 'stomp']];
  const FIND = `window.E = D().siteEvents().find((e) => e.constructor.name === 'Cart'); window.S = () => E.debug(); D().invincible(true); D().robotsLive().length = 0; window.get = () => { at(E.def.x - 2.5); play([], 30); play(['right'], 90, () => E.state === 'ride'); return E.state === 'ride'; };`;
  // a ride with a hop every time it is on the ground; `n`: how long he holds it
  const HOPS = (n) => `(() => { let k = 0, high = 0; play([], 1500, () => { if (E.state !== 'ride') return true; if (!E.air) { D().press('jump'); k = 0; } else if (++k > ${n}) D().release('jump'); high = Math.max(high, E.y - E.ground(E.x)); }); D().release('jump'); return high; })()`;
  for (const [room, how] of KINDS) if (on(how)) for (const still of [false, true]) {
    const p = await open(room, null, still), say = `${slugOf(room)}: ${how}${still ? ', standing still' : ''}`;
    const o = await p.evaluate(`(() => { ${FIND} const o = { how: S().how }; o.in = get(); play([], 1500, () => E.state !== 'ride'); o.none = S(); play([], 200); o.x = P().x; o.y = P().y;
      o.again = get(); o.fresh = S().got; o.high = ${HOPS(14)}; o.hops = S(); play([], 200); o.third = get(); o.long = ${HOPS(80)}; o.held = S(); play([], 200); o.gone = S(); return o; })()`);
    ok(`${say}: hands off, and he is there`, o.how === how && o.in && o.none.state === 'done' && o.x > 5 && o.y > 3.9, o);
    ok(`${say}: it is all back for another go`, o.again && o.third && o.fresh <= 1, o);
    if (how === 'tub') ok(`${say}: hopping is what gets the bubbles`, o.hops.got > o.none.got && o.hops.got >= 5 && o.none.got >= 1, o);
    if (how === 'hens') ok(`${say}: every one of them comes along`, o.none.got === o.none.all && o.none.all === 6, o);
    if (how === 'rocket') ok(`${say}: holding it burns, and takes him higher, and at the end it is off without him`, o.none.got === 0 && o.held.got > 0 && o.long > o.high + 1 && o.long < 9 && o.gone.gone, o);
    if (how === 'ghosts') ok(`${say}: they pop up by themselves, and a hop gives them the fright`, o.none.up === o.none.all && o.none.got === 0 && o.hops.got >= 3, o);
    if (how === 'stomp') ok(`${say}: every tin is flat, hopping or not`, o.none.got === o.none.all && o.hops.got >= o.none.all - 2, o);
    await shut(p);
  }

  // Ade along for the ride: her jump counts as well
  if (on('two')) for (const [room, how] of [[9, 'rocket'], [10, 'ghosts']]) {
    const p = await open(room, DONE(0, 1, 2)), o = await p.evaluate(`(async () => { ${FIND} at(E.def.x - 3); PADS = [pad(0), pad(1)]; play([], 5); PADS[1].buttons[0] = { pressed: true, value: 1 }; play([], 5); PADS[1].buttons[0] = { pressed: false, value: 0 }; for (let i = 0; i < 900 && !D().mateReady?.(); i++) { play([], 2); await new Promise((r) => setTimeout(r, 10)); } play([], 600, () => M() && !M().fly && M().player.grounded); at(E.def.x - 1.5); play([], 30); play(['right'], 90, () => E.state === 'ride'); play([], 40, () => M().cart); const o = { on: M().cart }; play([], 400, () => ${how === 'rocket' ? 'E.x > E.def.x + 5' : 'S().up > 0 && E.x > E.kind.list[0].x - 3'}); play([], 60, () => !E.air); play([], 45, () => S().got > 0, ['jump']); o.got = S().got; play([], 900, () => E.state !== 'ride'); play([], 30); o.off = !M().cart; return o; })()`);
    ok(`${slugOf(room)}: ${how}: Ade's jump does it too`, o.on && o.got > 0 && o.off, o); await shut(p);
  }

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
