// EERI: the prize machine and what comes out of it, played for real (js/prize-events.js, js/costumes.js).
// `node test/costume.cjs [machine|bumps|menu|ade|old]`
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
  const { slugOf } = await import(path.join(ROOT, 'js/levelid.js')), from = (f) => import(path.join(ROOT, 'js', f)), ROOMS = [...(await from('rooms.js')).ROOMS.slice(0, 6), ...(await from('world34-rooms.js')).WORLD34_ROOMS, ...(await from('world5-rooms.js')).WORLD5_ROOMS, ...(await from('world6-rooms.js')).WORLD6_ROOMS], { PRICE, COSTUMES, BUMPS, GIFT } = await import(path.join(ROOT, 'js/costume-parts.js'));
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [];
  const open = async (room, save, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(`${room}: ${e.message}`));
    await p.addInitScript((save) => {
      if (save && !sessionStorage.put) { localStorage.eeriSave = save; sessionStorage.put = 1; }
      window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = []; navigator.getGamepads = () => window.PADS;
      window.D = () => __eeri.debug; window.P = () => __eeri.player; window.M = () => D().mate(); window.Z = () => D().siteEvents().find((e) => e.constructor.name === 'Prize'); window.S = () => JSON.parse(localStorage.eeriSave || '{}'); window.W = (q = P()) => q.kid.wear.debug();
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) return real.apply(this, a); }; }
      window.play = (keys, frames, until, two = []) => { keys.forEach((k) => D().press(k)); two.forEach((k) => D().press2(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D().release(k)); two.forEach((k) => D().release2(k)); return n; };
      // he runs up to it and jumps, as a child would: no aiming
      window.hop = (n = 1) => { const z = Z(); D().setPos(z.bx - 2.4, z.y + 0.1, true); play([], 50); play(['right', 'jump'], 18); play(['right'], 70, () => z.down > 0.5 || P().grounded); const hit = z.down > 0.5; play([], n); return hit; };
    }, save);
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(room)}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => own()); await p.waitForTimeout(250); return p;
  };
  const shut = (p) => p.context().close(); let p, r;

  if (on('machine')) {
    const at = ROOMS.slice(0, 18).map((R, i) => [i, R.parts.flat().map((q) => q.event).filter((e) => e?.type === 'Prize').length]); ok('there is one machine in every level', at.length === 18 && at.every(([i, n]) => n === 1), at);
    ok('…and more to win than there are levels', COSTUMES.length > 18 && new Set(COSTUMES).size === COSTUMES.length, COSTUMES.length);
    for (const still of [false, true]) {
      const k = still ? 'standing still: ' : ''; p = await open(0, SAVE({ purse: PRICE + 12 }), still);
      r = await p.evaluate(() => { const z = Z(), D0 = z.debug(), arrow = (play([], 2), D().setPos(z.x - 3, z.y, true), play([], 30), z.arrow.visible), hit = hop(1), paid = S().purse; const n = play([], 240, () => z.given); play([], 6); return { arrow, hit, paid, n, on: W(), own: S().dress, worn: S().worn, says: !!z.say, act: P().kid.actor.act?.name ?? null, D0 }; });
      ok(`${k}with enough in his pocket there is an arrow over the button`, r.arrow, r); ok(`${k}one jump on it, and it takes ${PRICE}`, r.hit && r.paid >= 12 && r.paid < PRICE, r);
      ok(`${k}…soon a capsule opens over him, and he is wearing the first one`, r.n < 150 && r.on.name === COSTUMES[0] && r.on.on && r.on.left === BUMPS, r); ok(`${k}…it says what it is, and it is kept`, r.says && r.own?.[0] === COSTUMES[0] && r.worn?.[0] === COSTUMES[0], r);
      r = await p.evaluate(() => { play([], 200); const z = Z(), a = z.arrow.visible; D().setPos(z.bx, z.y + 2.4, true); const before = S().purse; play([], 60, () => z.down > 0.5); const hit = z.down > 0.5; play([], 200); return { a, hit, before, after: S().purse, own: S().dress.length, given: z.given }; });
      ok(`${k}without enough it takes nothing and gives nothing`, r.hit && !r.a && r.after >= r.before && r.own === 1 && r.given === 1, r);
      if (!still) {
        r = await p.evaluate(() => { play([], 20); const z = Z(); D().setPos(z.bx - 3, z.y + 0.1, true); play([], 40); const n = z.down; play(['right'], 60); return { n, down: z.down, x: P().x > z.bx + 1 }; }); ok('walking over the button does not press it', r.x && !r.down, r);
        await p.reload(); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 }); await p.evaluate(() => own()); await p.waitForTimeout(250);
        r = await p.evaluate(() => { play([], 30); return { on: W(), purse: S().purse }; }); ok('it is still on him tomorrow', r.on.name === COSTUMES[0] && r.on.on, r);
      }
      await shut(p);
    }
    p = await open(4, SAVE({ purse: 7, dress: COSTUMES, worn: [COSTUMES[3], null] })); r = await p.evaluate(() => { play([], 5); const a = W().name, hit = hop(1); play([], 240, () => Z().given); play([], 40); return { a, hit, now: W().name, purse: S().purse, own: S().dress.length }; });
    ok('when he has them all, the machine just gives him the next of his own', r.a === COSTUMES[3] && r.hit && r.now === COSTUMES[4] && r.purse >= 7 && r.own === COSTUMES.length, r); await shut(p);
  }

  if (on('bumps')) {
    p = await open(0, SAVE({ purse: 0, dress: ['cow'], worn: ['cow', null] }));
    r = await p.evaluate(() => { const o = []; play([], 40); for (let i = 0; i < 4; i++) { const x = P().x, hit = P().struck(P().x + 1); play([], 6); o.push([hit, W().left, W().on, P().state, +(P().x - x).toFixed(2)]); play([], 130); } return o; });
    ok(`the box takes ${BUMPS} bumps for him, and he is not thrown back`, r.slice(0, 3).every((q, i) => q[0] && q[1] === BUMPS - 1 - i && Math.abs(q[4]) < 0.05), r); ok('…then it is off, and the next one is his', r[3][1] === 0 && !r[3][2] && Math.abs(r[3][4]) > 0.05, r);
    // the flag after the hills, for real: he runs through it
    r = await p.evaluate(() => { const off = W(), z = Z(); D().setPos(z.x + 5, 8, true); play([], 40); play(['right'], 500, () => W().left > 0); return { off, on: W(), x: P().x, z: z.x }; }); ok('…until the next flag, which puts it right again', !r.off.on && r.off.name === 'cow' && r.on.on && r.on.left === BUMPS, r); await shut(p);
    p = await open(12, SAVE({ dress: ['engine'], worn: ['engine', null] }));
    await p.evaluate(() => play([], 30));
    r = await p.evaluate(() => { const o = []; for (const q of [['right', 'jump'], ['right'], [], ['down']]) { play(q, 30); const g = P().kid.wear.rig, a = P().kid.group; o.push([g.visible, +g.position.y.toFixed(2), +g.scale.x.toFixed(2), [g.position.x, g.position.y, g.position.z, g.quaternion.w].every(Number.isFinite), a.visible]); } return o; });
    ok('it stays round him whatever he does', r.every((q) => q[0] && q[3] && Math.abs(q[1]) < 0.7 && q[2] > 0.7 && q[2] < 1.3), r); await shut(p);
  }

  if (on('menu')) {
    p = await open(2, SAVE({ dress: ['digger', 'cow', 'boat'], worn: ['cow', null] })); await p.setViewportSize({ width: 390, height: 780 });
    r = await p.evaluate(async () => { play(['menu'], 3); await new Promise((q) => setTimeout(q, 200)); const row = document.querySelector('[data-a="dress"]'); row.click(); await new Promise((q) => setTimeout(q, 600)); const all = [...document.querySelectorAll('#menuDress [data-dress]')], box = all[0]?.getBoundingClientRect(); return { row: row.textContent, n: all.map((q) => q.dataset.dress), on: all.filter((q) => q.getAttribute('aria-pressed') === 'true').map((q) => q.dataset.dress), empty: document.querySelectorAll('#menuDress span').length, w: box?.width, h: box?.height, who: !!document.querySelector('#menuDress .who') }; });
    ok('the pause menu has his costumes, with room for the rest', r.n.join() === ',digger,cow,boat' && r.empty === COSTUMES.length - 3 && r.on.join() === 'cow' && r.row.includes('3/'), r); ok('…big enough to press, and nobody asks who when he is alone', r.w >= 44 && r.h >= 44 && !r.who, r);
    r = await p.evaluate(async () => { const tap = async (n) => { document.querySelector(`[data-dress="${n}"]`).click(); await new Promise((q) => setTimeout(q, 300)); return W().name; }; return [await tap('boat'), S().worn[0], document.activeElement?.dataset.dress, await tap('boat'), S().worn[0]]; });
    ok('a tap puts one on, another tap takes it off', r[0] === 'boat' && r[1] === 'boat' && r[2] === 'boat' && r[3] === null && r[4] === null, r);
    r = await p.evaluate(async () => { const tap = async (n) => { document.querySelector(`[data-dress="${n}"]`).click(); await new Promise((q) => setTimeout(q, 300)); return W().name; }; return [await tap('cow'), await tap(''), S().worn[0], await tap('')]; });
    ok('…and so does the empty hanger', r[0] === 'cow' && r[1] === null && r[2] === null && r[3] === null, r); await shut(p);
  }

  if (on('ade')) {
    p = await open(0, SAVE({ purse: PRICE * 2 + 5, dress: [], worn: [] }));
    await p.evaluate(() => { PADS.push(pad(0), pad(1)); play([], 3); PADS[1].buttons[0].pressed = true; play([], 8); PADS[1].buttons[0].pressed = false; }); 
    for (let i = 0; i < 60 && !(await p.evaluate(() => { play([], 30); return D().mateReady(); })); i++) await p.waitForTimeout(250);
    r = await p.evaluate(() => { play([], 900, () => M() && !M().fly && M().player.grounded && P().grounded); const z = Z(); D().setPos(z.x - 4, z.y - 1, true); play([], 30); const q = M().player; q.x = z.bx - 0.4; q.y = z.y + 2.6; q.vx = q.vy = 0; play([], 80, () => z.down > 0.5); const hit = z.down > 0.5; play([], 240, () => z.given); play([], 60); return { hit, hers: W(q), his: W(), worn: S().worn, own: S().dress }; });
    ok('Ade presses it, and Ade is the one who gets it', r.hit && r.hers.name === COSTUMES[0] && r.hers.on && !r.his.name && r.worn[1] === COSTUMES[0] && !r.worn[0], r); ok('…and it belongs to both of them', r.own.join() === COSTUMES[0], r);
    r = await p.evaluate(async () => { play(['menu'], 3); await new Promise((q) => setTimeout(q, 200)); document.querySelector('[data-a="dress"]').click(); await new Promise((q) => setTimeout(q, 500)); const w = [...document.querySelectorAll('#menuDress .who button')].map((q) => q.textContent); document.querySelector('[data-dress]:not([data-dress=""])').click(); await new Promise((q) => setTimeout(q, 300)); return { w, his: W().name, hers: W(M().player).name }; });
    ok('with the two of them the menu asks who, and both can wear the same', r.w.join() === 'Eeri,Ade' && r.his === COSTUMES[0] && r.hers === COSTUMES[0], r); await shut(p);
  }

  if (on('old')) {
    p = await open(1, SAVE({ lv: { 0: { b: 140, g: [], f: [], done: true }, 1: { b: 60, g: [], f: [], done: false } } })); r = await p.evaluate(() => { const z = Z(); D().setPos(z.x - 3, z.y, true); play([], 30); return { ready: z.ready, purse: S().purse ?? null, shown: z.shown }; });
    ok('somebody who played before starts with what he had', r.ready && +r.shown >= 200 && +r.shown <= GIFT, r); await shut(p);
    p = await open(0, SAVE({})); r = await p.evaluate(() => { const z = Z(); D().setPos(z.x - 3, z.y, true); play([], 5); return { ready: z.ready, shown: z.shown }; }); ok('somebody new starts from nothing', !r.ready && +r.shown < 10, r); await shut(p);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
