// EERI: the other side of the set, played for real (js/flip.js, js/back.js): the turntable, left and right
// changing places, the buckets, the puppies and their mother.  `node test/flip.cjs [turn|pups|all|ade|leave]`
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
      window.D = () => __eeri.debug; window.P = () => __eeri.player; window.M = () => D().mate(); window.F = () => D().flip(); window.S = () => JSON.parse(localStorage.eeriSave || '{}');
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) return real.apply(this, a); }; }
      window.play = (keys, frames, until, two = []) => { keys.forEach((k) => D().press(k)); two.forEach((k) => D().press2(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D().release(k)); two.forEach((k) => D().release2(k)); return n; };
      // he walks to it and jumps on it, as a child would: no aiming. `way`: the key that takes him towards the start
      window.turn = (way) => { const f = F(), was = f.debug().on; D().setPos(f.plate.x + 2.6, f.plate.y + 0.1, true); play([], 40); play([way, 'jump'], 16); play([way], 60, () => f.turning || P().grounded); const hit = f.turning || f.debug().on !== was; play([], 80); return hit; };
      window.land = (o) => { D().setPos(o.x - 0.3, o.y + 2.6, true); play([], 60, () => o.up > 0); return o.up > 0; };
    }, save);
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(room)}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => own()); await p.waitForTimeout(250); return p;
  };
  const shut = (p) => p.context().close(); let p, r;

  if (on('turn')) {
    p = await open(0, SAVE({})); r = await p.evaluate(() => { play([], 10); return F().debug(); }); ok('a level he has not finished has no turntable', !r.plate && !r.pails.length && !r.on, r); await shut(p);
    for (const still of [false, true]) {
      const k = still ? 'standing still: ' : ''; p = await open(0, DONE(0), still);
      r = await p.evaluate(() => { play([], 10); const f = F(), arrow = f.plate.arrow.visible, seen = f.behind.visible; play(['left'], 100); const past = P().x < f.plate.x; play([], 5); const walked = f.debug().on || f.turning; return { arrow, seen, past, walked }; });
      ok(`${k}one he has finished has it at the start, with an arrow over it`, r.arrow && !r.seen, r); ok(`${k}walking over it does nothing`, r.past && !r.walked, r);
      r = await p.evaluate(() => { const hit = turn('left'), d = F().debug(), c = document.querySelector('#game canvas').style.transform, x = P().x; play(['left'], 40); const l = P().x - x; play([], 10); const y = P().x; play(['right'], 20); return { hit, on: d.on, turning: d.turning, c, l, r: P().x - y, behind: F().behind.visible, hud: document.querySelector('#pals').innerHTML.split('<svg').length - 1 }; });
      ok(`${k}one jump on it and the picture is turned over`, r.hit && r.on && !r.turning && r.c === 'scaleX(-1)' && r.behind, r); ok(`${k}…so left is the way on now, and right is the way back`, r.l > 2 && r.r < -0.5, r); ok(`${k}…and three paws count what he finds`, r.hud === 3, r);
      r = await p.evaluate(() => { const hit = turn('right'), d = F().debug(), x = P().x; play(['right'], 40); return { hit, on: d.on, c: document.querySelector('#game canvas').style.transform, r: P().x - x, behind: F().behind.visible }; });
      ok(`${k}another jump turns it back`, r.hit && !r.on && r.c === '' && r.r > 2 && !r.behind, r); await shut(p);
    }
  }

  if (on('pups')) {
    p = await open(0, DONE(0));
    r = await p.evaluate(() => { play([], 5); turn('left'); const f = F(), o = f.pails.find((q) => q.pup >= 0), n = S().purse; D().setPos(o.x - 3.2, o.y + 0.1, true); play([], 40); play(['left', 'jump'], 18); play(['left'], 60, () => o.up > 0 || P().grounded); const hit = o.up > 0; play([], 50); return { hit, state: f.pups[o.pup].state, say: !!f.say, saved: S().lv[0].p, vy: P().y }; });
    ok('he jumps on a bucket that wags, and a puppy comes out', r.hit && r.state === 'with' && r.say, r); ok('…which is kept for the map', r.saved?.length === 1, r);
    r = await p.evaluate(() => { const f = F(), q = f.pups.find((o) => o.state === 'with'), o = []; for (let i = 0; i < 6; i++) { play(['left'], 25); o.push([+(P().x - q.x).toFixed(2), +(P().y - q.y).toFixed(2)]); } play([], 60); return { o, end: +(P().x - q.x).toFixed(2), y: +(P().y - q.y).toFixed(2) }; });
    ok('it runs along behind him', r.o.every(([x]) => Math.abs(x) < 4.5) && Math.abs(r.end) < 2.4 && Math.abs(r.y) < 1, r);
    r = await p.evaluate(() => { const f = F(), o = f.pails.find((q) => q.pup < 0), n = S().purse || 0; const hit = land(o); play([], 60); return { hit, n, after: S().purse, out: f.pups.filter((q) => q.state !== 'lost').length }; }); ok('under a bucket that does not wag there is a little something', r.hit && r.after >= r.n + 5 && r.out === 1, r);
    r = await p.evaluate(() => { const f = F(); for (const o of f.pails.filter((q) => q.pup >= 0 && !q.up)) { land(o); play([], 70); } const n = S().purse, two = f.pups.map((q) => q.state); D().setPos(f.home.x - 6, f.home.y + 0.1, true); play([], 40); play(['left'], 60, () => P().x > f.home.x - 1.5); play([], 200); return { two, end: f.pups.map((q) => [q.state, +(q.x - f.home.x).toFixed(1), +q.y.toFixed(1)]), n, after: S().purse, done: f.debug().done, saved: S().lv[0].p }; });
    ok('all three come along', r.two.every((s) => s === 'with'), r); ok('…home to their mother, who stands them in a row', r.done && r.end.every(([s, x, y]) => s === 'home' && Math.abs(x) < 4.5 && Math.abs(y - 4) < 0.1), r); ok('…and thanks him', r.after >= r.n + 60 && r.saved.length === 3, r);
    r = await p.evaluate(async () => { play(['menu'], 3); await new Promise((q) => setTimeout(q, 300)); const all = [...document.querySelectorAll('#menuLevels [data-i]')].map((b) => [b.querySelectorAll('.d').length, b.querySelectorAll('.d.on').length]); play(['menu'], 3); return all; }); ok('the map shows three paws on that level, and none on the ones he has not finished', r[0][0] === 3 && r[0][1] === 3 && r.slice(1).every(([a]) => a === 0), r); await shut(p);
  }

  if (on('all')) for (let i = 0; i < 18; i++) {
    p = await open(i, DONE(i));
    r = await p.evaluate(() => { play([], 5); const f = F(), L = f.level, flag = L.def.flag.x, d = f.debug(); f.show(true, true); play([], 5); const flat = (x, y) => [-0.5, 0.5].every((q) => Math.abs((L.groundTop(x + q, y + 0.6) ?? -9) - y) < 0.6);
      return { flag, plate: d.plate, pails: d.pails.map((o) => [+o.x.toFixed(1), +o.y.toFixed(1), o.pup, flat(o.x, o.y)]), home: [d.home.x, d.home.y, flat(d.home.x, d.home.y), flat(d.home.x + 1.4, d.home.y)], pups: d.pails.filter((o) => o.pup >= 0).length }; });
    ok(`${slugOf(i)}: three puppies under ${r.pails.length} buckets, all on firm ground, all before their mother's house`, r.pups === 3 && r.pails.length >= 5 && r.pails.every(([x, y, , f]) => f && y >= 3.9 && x < r.home[0] - 3) && r.home[1] === 4 && r.home[2] && r.home[3] && r.home[0] < r.flag - 2.4 && r.plate.y === 4, r); await shut(p);
  }

  if (on('ade')) {
    p = await open(0, DONE(0));
    await p.evaluate(() => { PADS.push(pad(0), pad(1)); play([], 3); PADS[1].buttons[0].pressed = true; play([], 8); PADS[1].buttons[0].pressed = false; }); r = false;
    for (let i = 0; i < 60 && !r; i++) { r = await p.evaluate(() => { play([], 30); return D().mateReady(); }); await p.waitForTimeout(250); }
    ok('Ade is here', r, r);
    r = await p.evaluate(() => { const f = F(), q = M().player; D().setPos(5, 4.1, true); play([], 20); play([], 900, () => M() && !M().fly && M().player.grounded && P().grounded); const t = f.plate; q.x = t.x + 0.1; q.y = t.y + 2.6; q.vy = 0; q.vx = 0; q.grounded = false; q.fz = { h: 2.6, vy: 0, armed: true }; play([], 40, () => f.turning); const hit = f.turning; play([], 90); const x = q.x; play([], 40, null, ['left']); return { hit, on: f.debug().on, d: +(q.x - x).toFixed(2) }; });
    ok('Ade can turn it over too, and her left and right change places as well', r.hit && r.on && r.d > 1, r);
    r = await p.evaluate(() => { const f = F(), o = f.pails.find((q) => q.pup >= 0), q = M().player; D().setPos(o.x - 2.4, o.y + 0.1, true); play([], 30); play([], 900, () => M() && !M().fly && M().player.grounded && P().grounded); q.x = o.x + 0.1; q.y = o.y + 2.6; q.vy = 0; q.vx = 0; q.grounded = false; play([], 60, () => o.up > 0); return { up: o.up > 0 }; }); ok('…and she can lift a bucket', r.up, r); await shut(p);
  }

  if (on('leave')) {
    p = await open(1, DONE(0, 1)); r = await p.evaluate(() => { play([], 5); turn('left'); return F().debug().on; }); await p.evaluate(() => { window.gone = D().goSite?.(2); });
    r = [r, await p.evaluate(async () => { for (let i = 0; i < 400; i++) { play([], 1); await new Promise((q) => setTimeout(q, 5)); if (!F().debug().on && F().level?.def.name.includes('3') && P().grounded) { const x = P().x; play(['right'], 6); if (P().x > x + 0.1) break; } } play([], 30); const x = P().x; play(['right'], 30); return { on: F().debug().on, c: document.querySelector('#game canvas').style.transform, d: +(P().x - x).toFixed(2), name: F().level.def.name, plate: !!F().plate }; })];
    ok('the next level is the right way round again', r[0] && !r[1].on && r[1].c === '' && r[1].d > 1 && !r[1].plate, r); await shut(p);
    p = await open(1, DONE(0, 1)); r = await p.evaluate(async () => { play([], 5); turn('left'); const L = F().level, x = L.def.flag.x, name = L.def.name; D().setPos(x - 4, 4.1, true); play([], 40); play(['left'], 60, () => P().x > x - 0.2); const on = F().debug().on, there = P().x > x - 1.5; let n = 0;
      for (; n < 700 && F().level?.def.name === name; n++) { play([], 4); await new Promise((q) => setTimeout(q, 5)); } play([], 30); return { on, there, n, next: F().level.def.name, back: F().debug().on, c: document.querySelector('#game canvas').style.transform }; });
    ok('…and so it is when he raises the flag from behind', r.on && r.there && r.next.includes('LEVEL 3') && !r.back && r.c === '', r); await shut(p);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
