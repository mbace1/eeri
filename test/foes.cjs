// EERI: the craft box gang, played for real (js/foe-parts.js, js/foe-events.js): the pile, the snapper, the cloud
// and whoever throws.  `node test/foes.cjs [pile|snap|puff|throw|all|ade]`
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

  const pile = async (p, k) => {
    let r = await p.evaluate(() => { const e = T('Pile'), out = { n: e.up.length, seen: [] }; at(e.x, 8); for (let i = 0; i < 400 && e.up.length; i++) { const was = e.count; play(P().x < e.x - 0.1 ? ['right'] : P().x > e.x + 0.1 ? ['left'] : [], 1); if (e.count > was) out.seen.push([e.up.length, P().vy > 5]); } play([], 40); return { ...out, left: e.up.length, hurt: P().mercyT > 0 }; });
    ok(`${k}one landing, one of them hops off: three landings and the pile is gone`, r.n === 3 && r.left === 0 && !r.hurt && r.seen.map((q) => q[0]).join() === '2,1,0' && r.seen.every((q) => q[1]), r);
    r = await p.evaluate(() => { const e = T('Pile'); at(e.x - 24); play([], 160); const back = e.up.length; at(e.def.c0 - 2.5); play([], 30); const y = []; for (let i = 0; i < 3; i++) { lob(120, () => e.count > 3 + i); play([], 50); y.push(e.up.length); } return { back, y, hurt: P().mercyT > 0 }; });
    ok(`${k}…they are back on each other's heads when he comes back`, r.back === 3, r); ok(`${k}…and a throw takes one out as well`, r.y.join() === '2,1,0' && !r.hurt, r);
    r = await p.evaluate(() => { const e = T('Pile'); at(e.x - 24); play([], 160); at(e.def.c0 - 1.6); const x0 = P().x; play(['right'], 90, () => P().mercyT > 0); return { hurt: P().mercyT > 0, lives: P().lives, n: e.up.length, x0 }; });
    ok(`${k}…walking into it is what not to do`, r.hurt && r.n === 3, r);
    r = await p.evaluate(() => { const e = T('Pile'); at(e.x - 24); play([], 160); e.touch({ player: P(), other: null, mode: 'riding', movers: [{ heavy: true, x: e.x - 0.5, y: 4, hw: 1 }], x: e.x - 0.5, audio: new Proxy({}, { get: () => () => {} }), reduced: true }, e.up); return e.up.length; });
    ok(`${k}…and a machine sends all of them flying`, r === 0, r);
  };

  const snap = async (p, k) => {
    let r = await p.evaluate(() => { const e = T('Snapper'), out = {}; at(e.x - 9); play([], 200); out.far = e.st; at(e.x - 3); let n = 0, t = 0; for (; n < 200 && e.jaw < 0.25; n++) { play([], 1); if (e.st === 'stir') t++; } out.tell = t / 60; play([], 10); out.open = +e.jaw.toFixed(2); play([], 120, () => e.jaw < 0.05); const s = n; let gap = 0; for (; gap < 400 && e.jaw < 0.25; gap++) play([], 1); out.gap = gap / 60; return out; });
    ok(`${k}asleep till somebody comes near, and it rattles for a second before it opens`, r.far === 'nap' && r.tell >= 1 && r.open > 0.9, r); ok(`${k}…then it stays shut long enough to get by`, r.gap > 2, r);
    r = await p.evaluate(() => { const e = T('Snapper'); at(e.x - 3); play([], 400, () => e.st === 'open'); play([], 12); P().mercyT = 0; play(['right'], 60, () => P().mercyT > 0); const bit = e.bit; at(e.x - 3); play([], 400, () => e.st === 'shut' && e.jaw < 0.02); P().mercyT = 0; const n = play(['right'], 200, () => P().x > e.x + 2.4); return { bit, by: P().x > e.x + 2.4, n, hurt: P().mercyT > 0 }; });
    ok(`${k}…open, it bites`, r.bit === 1, r); ok(`${k}…shut, he walks past it, or over it`, r.by && !r.hurt, r);
    r = await p.evaluate(() => { const e = T('Snapper'), out = {}; at(e.x - 3); play([], 400, () => e.st === 'shut' && e.jaw < 0.02); at(e.x, 5.6); play([], 2); play([], 40, () => P().grounded); out.on = P().grounded && P().carrier === e.deck; let hi = 0; for (let i = 0; i < 130; i++) { play([], 1); hi = Math.max(hi, P().y); if (e.flung && P().vy < 0 && P().y < 6) break; } return { ...out, flung: e.flung, hi, hurt: P().mercyT > 0 }; });
    ok(`${k}…and on its lid he is thrown up in the air, higher than any jump`, r.on && r.flung === 1 && r.hi > 8.5 && !r.hurt, r);
    r = await p.evaluate(() => { const e = T('Snapper'); at(e.x - 4); play([], 30); for (let i = 0; i < 3 && !e.fed; i++) { lob(120, () => e.fed > 0); if (!e.fed) play([], 60); } const fed = e.fed;       // (a friend hides next to it, and is found first)
      play([], 110); const burp = e.burp; P().mercyT = 0; const n = play(['right'], 200, () => P().x > e.x + 2.4); return { fed, burp, by: P().x > e.x + 2.4, hurt: P().mercyT > 0, st: e.st }; });
    ok(`${k}…fed with the ball, it munches, burps, and sleeps while he goes by`, r.fed === 1 && r.burp && r.by && !r.hurt && r.st === 'full', r);
  };

  const puff = async (p, k) => {
    let r = await p.evaluate(() => { const e = T('Puffer'), out = {}; at(e.x - 4); play([], 400, () => e.st === 'look'); let t = 0; for (let i = 0; i < 400 && e.st !== 'blow'; i++) { play([], 1); if (e.st === 'in') t++; } out.tell = t / 60; const x = P().x; play([], 100); out.back = +(x - P().x).toFixed(2); out.hurt = P().mercyT > 0; at(e.x - 6); play([], 400, () => e.st === 'in' && e.t > 0.9); out.n = play(['right'], 500, () => P().x > e.x + 1.5); out.by = P().x > e.x + 1.5; out.hurt2 = P().mercyT > 0; return out; });
    ok(`${k}it breathes in for a second first, and then blows him back`, r.tell >= 1 && r.back > 1.5 && r.back < 6.5, r); ok(`${k}…it never hurts, and running gets him through`, !r.hurt && !r.hurt2 && r.by && r.n < 260, r);
    r = await p.evaluate(() => { const e = T('Puffer'); at(e.x, 9); let hi = 0, sat = 0; for (let i = 0; i < 260 && e.sat < 2; i++) { play(P().x < e.x - 0.1 ? ['right'] : P().x > e.x + 0.1 ? ['left'] : [], 1); if (e.sat === 1) hi = Math.max(hi, P().y); } return { sat: e.sat, hi, hurt: P().mercyT > 0 }; });
    ok(`${k}…its back is a trampoline`, r.sat === 2 && r.hi > 8.6 && !r.hurt, r);
    r = await p.evaluate(() => { const e = T('Puffer'); at(e.x - 4.4); play([], 30); lob(120, () => e.popped > 0); const hit = e.popped; play([], 130); const gone = e.st, x = P().x; play([], 120); const still = Math.abs(P().x - x) < 0.05; play(['left'], 60); play([], 60 * 9, () => e.size > 0.95 && e.st !== 'gone'); return { hit, gone, still, st: e.st, size: e.size }; });
    ok(`${k}…and hit, it whizzes off like a balloon, and is back later`, r.hit === 1 && r.gone === 'gone' && r.still && r.size > 0.95, r);
  };

  const thrown = async (p, k) => {
    let r = await p.evaluate(() => { const e = T('Thrower'), out = {}; at(e.def.c0 + 0.8); play([], 500, () => e.st === 'wind'); let t = 0; for (; t < 300 && !e.landed; t++) play([], 1); out.warn = t / 60; out.on = Math.abs(e.tx - P().x) < 0.6; out.hurt = P().mercyT > 0; const n = e.landed; at(e.def.c0 + 0.8); play([], 500, () => e.st === 'wind' && e.t > 0.4); play(['right'], 26); play([], 200, () => e.landed > n); play([], 4); out.dodged = P().mercyT <= 0; out.gone = +(P().x - e.tx).toFixed(1); return out; });
    ok(`${k}a paper ring shows where, more than a second before it lands`, r.warn >= 1.3 && r.on, r); ok(`${k}…whoever stays in the ring is hit, and whoever steps out is not`, r.hurt && r.dodged, r);
    r = await p.evaluate(() => { const e = T('Thrower'), out = []; for (let i = 0; i < 2; i++) { at(e.def.c0 + 0.6); play([], 700, () => e.st === 'wind' && !e.air); lob(70, () => e.hits > i); out.push(e.hits); play([], 160); } play([], 60); const n = e.thrown; play([], 400); return { hits: out, st: e.st, flag: e.flag.visible, more: e.thrown - n }; });
    ok(`${k}…two throws back, and up goes the white flag, for good`, r.hits.join() === '1,2' && r.st === 'done' && r.flag && r.more === 0, r);
  };

  // the loader's track runs right over the suitcase
  const run = async () => {
    const p = await open(9, null), r = await p.evaluate(() => { const e = T('Snapper'), M = __eeri.exc, out = {}; at(e.x - 4); play([], 200, () => e.jaw > 0.9); const x = M.x; M.asleep = false; M.tamed = true; for (let i = 0; i < 40; i++) { M.x = e.x; play([], 1); } out.flat = +e.s.toFixed(2); out.jaw = e.jaw; out.bit = e.bit; for (let i = 0; i < 90; i++) { M.x = x; play([], 1); } out.again = +e.s.toFixed(2); return out; });
    ok('a machine over the snapper: flat as a pancake, shut, and up again behind it', r.flat < 0.5 && r.jaw === 0 && r.again > 0.9, r); await shut(p);
  };

  if (on('pile')) await both(3, pile); if (on('snap')) { await both(2, snap); await run(); } if (on('puff')) await both(1, puff); if (on('throw')) await both(3, thrown);

  // every one of them in the game: there, awake, and none of them ends a level
  for (let i = 0; i < 18; i++) if (on('all') || on(String(i))) {
    const p = await open(i, null), r = await p.evaluate(() => { const l = D().siteEvents().filter((e) => ['Pile', 'Snapper', 'Puffer', 'Thrower'].includes(e.constructor.name)), out = []; D().invincible(true); for (const e of l) { const q = e.constructor.name; at(e.x - 2.2); let n = play([], 460, () => (q === 'Snapper' ? e.jaw > 0.95 : q === 'Puffer' ? e.blow > 0.9 : q === 'Thrower' ? e.landed > 0 : e.up.length === 3)); play([], 5); const y = P().y; const m = play(['right', 'jump'], 420, () => P().x > e.x + 2.2); out.push([q, n < 460, m < 420, +y.toFixed(1)]); } return out; });
    ok(`${slugOf(i)}: ${r.map((q) => q[0].toLowerCase()).join(', ')}: all awake, and he gets past`, r.length >= 1 && r.every((q) => q[1] && q[2]), r); await shut(p);
  }

  if (on('ade')) {
    const p = await open(3, null); let r = false; await p.evaluate(() => { PADS.push(pad(0), pad(1)); play([], 3); PADS[1].buttons[0].pressed = true; play([], 8); PADS[1].buttons[0].pressed = false; });
    for (let i = 0; i < 60 && !r; i++) { r = await p.evaluate(() => { play([], 30); return D().mateReady(); }); await p.waitForTimeout(250); }
    r = await p.evaluate(() => { const e = T('Pile'), q = M().player; at(e.def.c0 - 2.6); play([], 20); play([], 900, () => !M().fly && M().player.grounded && P().grounded); q.x = e.x; q.y = 7.6; q.vy = 0; q.vx = 0; q.grounded = false; play([], 60, () => e.count > 0); return { count: e.count, up: q.vy > 5, eeri: P().mercyT > 0 }; });
    ok('Ade can bounce one off the pile too', r.count === 1 && r.up && !r.eeri, r); await shut(p);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
