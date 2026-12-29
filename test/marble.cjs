// EERI: the marble run (js/marble-events.js), played for real in every world: three buttons, the stairs that play,
// the seesaw, the loop, and who is in the box.  The other kinds of it (js/roll-events.js) are
// played too, each the way it wants.  `node test/marble.cjs [play|pass|ball|still|kinds|kindsmore]`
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

  const RUN = { go: 0, pad: 14, wind: 18.4 }, WHERE = [1];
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
  // ---- the other kinds
  const KINDS = { 3: 'duck', 7: 'nut', 10: 'glow', 12: 'egg', 15: 'steel', 16: 'ride' }, K = `(() => { window.E = __eeri.debug.siteEvents().find((e) => e.constructor.name === 'Roller'); window.X = E.x; D().invincible(true);
    window.act = () => { const s = E.step, q = s.x, n = E.n, go = () => E.n !== n || !!E.legs || !!E.pause || !!E.rider || !!E.done; if (s.verb === 'hop' || s.verb === 'in') { at(X + q - 5.2); play([], 20); play(['right'], 60, () => P().x > X + q - 3.4); play(['right', 'jump'], 16, go); play(['right'], 60, () => go() || P().x > X + q - 0.6 || P().grounded); play([], 60, go); } else if (s.verb === 'bump') { at(X + q); play([], 15); play(['jump'], 40, go); } else if (s.verb === 'stand') { at(X + q); play([], 60); window.half = E.k; at(X + q - 4); play([], 90); window.kept = E.k; at(X + q); play([], 240, go); } else { at(X + q - 4); play([], 10); play(['right'], 60); window.half = E.k; window.held = P().x - X - q; play(['right'], 240, go); } return go(); }; })()`;
  const GO = `(() => { const out = { did: [] }; at(X - 4); play([], 30); out.arrow = E.arrow.visible; if (E.how === 'ride') { out.did.push(act()); let hi = 0; out.frames = play([], 900, () => { hi = Math.max(hi, E.at[1]); return !E.rider; }); out.hi = hi; play([], 200); out.back = !E.gone && E.goal() !== null; out.x = P().x - X; out.y = P().y; out.done = E.rides === 1; out.did.push(act()); play([], 900, () => !E.rider); out.twice = E.rides === 2; return out; }
    for (let k = 0; k < 9 && !E.done; k++) { out.did.push(act()); play([], 900, () => E.state !== 'roll'); if (!E.done && !E.legs) { play([], 150); if (E.state !== 'wait' && !E.done) out.ran = k; } } out.half = window.half; out.kept = window.kept; out.held = window.held; play([], 200); out.done = E.done > 0 && E.friend.g.visible; out.up = +E.friend.up.toFixed(2); at(X + 24); play(['right'], 400, () => P().x > X + 28); out.on = P().x > X + 28 && P().y >= 4; return out; })()`;
  const fine = (r, how) => r.arrow && r.did.every(Boolean) && r.done && (how === 'ride' ? r.hi > 9 && r.back && r.twice && r.x > 23 && r.y === 4 : r.up > 0.8 && r.up < 1.25 && r.on && r.ran === undefined && (r.half === undefined || (r.half > 0.2 && r.half < 0.9)) && (r.kept === undefined || Math.abs(r.kept - r.half) < 0.1) && (r.held === undefined || Math.abs(r.held) < 1.8));
  if (on('kinds')) for (const [i, how] of Object.entries(KINDS)) { const p = await open(+i); await p.evaluate(K); const r = await p.evaluate(GO); ok(`${slugOf(+i)}: ${how}: he does all of it, it waits for him, and it ends`, fine(r, how), r); await shut(p); }
  if (on('kindsmore')) {
    for (const [i, how] of Object.entries(KINDS)) { const p = await open(+i, null, true); await p.evaluate(K); const walk = await p.evaluate(() => { at(X - 4); const n = play(['right'], 1200, () => P().x > X + 27); return { n, x: P().x - X, y: P().y, done: !!E.done, i: E.i }; }); ok(`${how}: he may walk past the lot of it`, walk.x > 27 && walk.y === 4 && walk.i === 0 && !walk.done, walk); const r = await p.evaluate(GO); ok(`${how}: standing still (reduced motion) all of it works`, fine(r, how), r); await shut(p); }
    const p = await open(3); await p.evaluate(K); const r = await p.evaluate(() => { at(X - 4); play([], 40); play(['right'], 4); play(['action'], 4); play([], 120, () => E.legs); return !!E.legs; }); ok('the tennis ball sets it off too', r); await shut(p);
    // Ade gets in beside him, and both come out
    const q = await open(16, DONE(0, 1, 2)); await q.evaluate(() => { PADS = [pad(0), pad(1)]; play([], 4); PADS[1].buttons[0].pressed = true; play([], 8); PADS[1].buttons[0].pressed = false; }); await q.waitForFunction(() => D().mateReady(), null, { timeout: 60000, polling: 100 }); await q.evaluate(() => play([], 90)); await q.evaluate(K);
    const two = await q.evaluate(() => { at(X - 5); play([], 900, () => M() && !M().fly && M().player.grounded); at(X - 1); Object.assign(M().player, { x: X - 1.6, y: 4.05, vx: 0, vy: 0 }); play([], 20); Object.assign(P(), { x: X + 0.6, y: 5.6, vy: -0.1, grounded: false }); play([], 20, () => E.rider); play([], 12); const both = !!E.rider && !!M().player.cart; play([], 900, () => !E.rider); play([], 160); return { both, out: !P().cart && !M().player.cart, near: Math.abs(M().player.x - P().x) < 14, m: M().player.x - X, p: P().x - X, y: M().player.y }; }); ok('Ade rides with him, and they both come out', two.out && two.near && two.y >= 4 && two.both, two); await shut(q);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
