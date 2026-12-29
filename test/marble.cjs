// EERI: the marble run (js/marble-events.js), played for real in every world: three buttons, the stairs that play,
// the seesaw, the loop, and who is in the box.  `node test/marble.cjs [play|pass|ball|still]`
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
  const shut = (p) => p.context().close(), both = async (room, f) => { for (const still of [false, true]) { const p = await open(room, null, still); await f(p, still ? 'standing still: ' : ''); await shut(p); } };

  const RUN = { go: 0, pad: 14, wind: 18.4 }, WHERE = [1, 3, 7, 10, 12, 15];
  await Promise.resolve(); const M = `(() => { window.E = __eeri.debug.siteEvents().find((e) => e.constructor.name === 'Marble'); window.X = E.x; D().invincible(true);
    // up to it on foot, and a jump on to it, the way anybody would
    window.hop = (q) => { const s = E.state, n = E.wound; at(X + q - 5.2); play([], 20); play(['right'], 60, () => P().x > X + q - 3.4); play(['right', 'jump'], 16); play(['right'], 60, () => P().x > X + q - 0.6 || P().grounded); play([], 60, () => E.state !== s || E.wound !== n); return E.state !== s || E.wound !== n; }; })()`;
  const PLAY = `(() => { const out = {}, arrows = []; at(X - 4); play([], 30); arrows.push(E.arrow.visible, E.next());
    out.go = hop(0); let notes = new Set(), high = 0, low = 99; const see = () => { E.bars.forEach((b, k) => { if (Math.abs(b.d) > 0.05) notes.add(k); }); high = Math.max(high, E.at[1]); low = Math.min(low, E.at[1]); return false; };
    play([], 200, () => { see(); return E.state === 'spoon'; }); out.notes = notes.size; out.spoon = E.state; play([], 200); out.waits = E.state; arrows.push(E.next());
    out.pad = hop(14); play([], 400, () => { see(); return E.state === 'in'; }); out.box = E.state; out.high = +high.toFixed(1); out.low = +low.toFixed(1); play([], 30); arrows.push(E.next());
    out.w1 = hop(18.4); play([], 90); out.shut = E.pop === 0; out.w2 = hop(18.4); play([], 90); out.w3 = hop(18.4); play([], 90); out.pop = E.pop > 0 && E.friend.visible; arrows.push(E.next()); play([], 200); out.up = +E.up.toFixed(2);
    const h = E.hops; at(X + 18.4); play([], 10); __eeri.debug.setPos(X + 18.4, 6.4, true); play([], 40); out.again = E.hops > h; play([], 200); at(X + 24); play(['right'], 400, () => P().x > X + 28); out.on = P().x > X + 28 && P().y >= 4; out.arrows = arrows; return out; })()`;
  const good = (r) => r.go && r.notes === 6 && r.spoon === 'spoon' && r.waits === 'spoon' && r.pad && r.box === 'in' && r.high > 11 && r.w1 && r.shut && r.w2 && r.w3 && r.pop && r.up > 0.8 && r.up < 1.2 && r.again && r.on && JSON.stringify(r.arrows) === '[true,0,14,18.4,null]';
  if (on('play')) for (const i of WHERE) { const p = await open(i); await p.evaluate(M); const r = await p.evaluate(PLAY); ok(`${slugOf(i)}: he sets it off, it plays and flies and loops and waits for him, and somebody comes out`, good(r), r); await shut(p); }
  if (on('pass')) { const p = await open(1); await p.evaluate(M); const r = await p.evaluate(() => { at(X - 4); play(['right'], 900, () => P().x > X + 27); return { x: P().x - X, state: E.state, y: P().y }; }); ok('he may walk past the lot of it', r.x > 27 && r.state === 'top' && r.y === 4, r); await shut(p); }
  if (on('ball')) { const p = await open(1); await p.evaluate(M); const r = await p.evaluate(() => { at(X - 4); play([], 40); play(['right'], 4); play(['action'], 4); play([], 120, () => E.state !== 'top'); return { state: E.state }; }); ok('the tennis ball sets it off too', r.state === 'stairs', r); await shut(p); }
  if (on('still')) { const p = await open(1, null, true); await p.evaluate(M); const r = await p.evaluate(PLAY); ok('reduced motion: all of it works, and the box does not shake', good(r) && await p.evaluate(() => E.box.rotation.z === 0), r); await shut(p); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
