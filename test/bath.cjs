// EERI: js/bath-events.js, played for real: mud, the car wash, the soap bubbles, the sprinkler and the mill.
// `node test/bath.cjs [mud|bubble|scenery]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + more}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const only = process.argv.slice(2), on = (n) => !only.length || only.includes(n);
(async () => {
  const { ROOMS } = await import(path.join(ROOT, 'js/rooms.js')), { BUBBLE } = await import(path.join(ROOT, 'js/bath-parts.js'));
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [];
  const open = async (slug, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
      window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => { window.own(); window.T = (type, x) => __eeri.debug.siteEvents().find((e) => e.constructor.name === type && (x === undefined || e.def.x === x)); }); await p.waitForTimeout(250); return p;
  };
  const where = (type) => ROOMS.flatMap((r, i) => r.parts.flat().map((q) => q.event).filter((e) => e?.type === type).map((e) => [`eeri-${Math.floor(i / 3) + 1}-${(i % 3) + 1}`, e, r]));

  const mud = async () => { for (const [slug, d, room] of where('Mud')) for (const still of [false, true]) {
    const wash = room.parts.flat().find((q) => q.kind === 'carwash' && q.x > d.c0 && q.x < d.c1 + 20), p = await open(slug, still), k = `${slug}${still ? ', standing still' : ''}: `;
    const r = await p.evaluate(([c0, c1, x]) => {
      const E = __eeri, P = E.player, out = {}, shown = () => P.kid.mud.value;
      E.debug.setPos(c0 - 2, 4.05); play([], 30); out.clean = shown(); play(['right'], 200, () => P.x > c1 + 2); out.walk = shown(); out.speed = +P.vx.toFixed(1);
      E.debug.setPos((c0 + c1) / 2, 5.9); play([], 80); out.jump = shown(); P.dried = 10; play([], 60 * 4); out.keeps = shown(); P.mud = 0.15; P.dried = 15.5; play([], 60 * 5); out.dry = shown();
      if (x) {
        for (const way of [1, -1]) { P.mud = 1; P.dried = 0; const n = T('CarWash', x).washed; E.debug.setPos(x - way * 6, 4.05); play([], 20); const t = play([way > 0 ? 'right' : 'left'], 300, () => (P.x - x) * way > 4.4); play([], 4); (out.wash ??= []).push({ t, mud: shown(), n: T('CarWash', x).washed - n, hat: T('CarWash', x).hats[0].visible }); }
        // half way in and out again: half clean, and it is not counted
        P.mud = 1; P.dried = 0; const n = T('CarWash', x).washed; E.debug.setPos(x - 6, 4.05); play([], 20); play(['right'], 200, () => P.x > x - 1); play([], 10); out.half = P.mud; play(['left'], 200, () => P.x < x - 5); play([], 5); out.back = [P.mud, T('CarWash', x).washed - n];
        E.debug.setPos(x - 8, 4.05); play([], 60 * 6); out.hat = T('CarWash', x).hats[0].visible;
      }
      return out;
    }, [d.c0, d.c1, wash?.x]), J = JSON.stringify(r);
    ok(`${k}clean, then muddy to the knees, and running as fast as ever`, r.clean === 0 && r.walk > 0.4 && r.walk <= 0.6 && r.speed > 5.7, J); ok(`${k}…a jump in it is all of him, and it stays on a while`, r.jump >= 0.5 && r.keeps >= r.jump - 0.01, J); ok(`${k}…and dries off in the end`, r.dry === 0, J);
    if (wash) { ok(`${k}through the car wash, either way, and there is nothing left of it`, r.wash.every((q) => q.mud === 0 && q.n === 1 && q.t < 120), J); ok(`${k}…and he has a hat of foam, for a few seconds`, r.wash.every((q) => q.hat) && !r.hat, J); ok(`${k}…half way in is half clean`, r.half > 0.05 && r.half < 0.8 && r.back[1] === 0 && Math.abs(r.back[0] - r.half) < 0.2, J); }
    await p.context().close();
  } };
  const bubble = async () => { for (const [slug, d] of where('Bubble')) for (const still of [false, true]) {
    const p = await open(slug, still), k = `${slug} at ${d.x}${still ? ', standing still' : ''}: `;
    const r = await p.evaluate(([x, top, side, cy]) => {
      const E = __eeri, P = E.player, B = () => T('Bubble', x), solid = () => E.level.solidCell(Math.floor(P.x), Math.floor(P.y + 0.5)), out = {};
      const go = (keys, popAt) => { E.debug.setPos(x - 1.6, cy + 0.05); play([], 3); P.x = x - 1.6; play([], 400, () => B().state === 'ready'); const on = play(['right'], 120, () => !!P.cart) < 120; play([], 3); const cue = document.getElementById('hint').textContent; let hi = 0, bad = 0, n = 0, far = 0; while (P.cart && n < 900) { play(P.y > popAt ? ['jump'] : keys, 2); n += 2; hi = Math.max(hi, P.y); far = Math.max(far, Math.abs(B().x - x)); if (solid()) bad++; } let up = 0; play([], 200, () => { up = Math.max(up, P.y); return P.grounded; }); return { on, cue, n, hi: +hi.toFixed(1), up: +up.toFixed(1), bad, far: +far.toFixed(2), y: P.y, x: P.x, foot: E.mode() === 'foot' && P.grounded && P.kid.group.rotation.z === 0 }; };
      out.none = go([], 99); out.right = go(['right'], 99); out.left = go(['left'], 99); out.pop = go([], cy + 3); return out;
    }, [d.x, d.top, d.r, d.cy]), J = JSON.stringify(r);
    ok(`${k}into the bubble and up, and at the top it pops by itself`, r.none.on && r.none.hi >= d.top - 0.3 && r.none.n < 420 && r.none.foot, J); ok(`${k}…a picture says how`, /POP/.test(r.none.cue), J);
    ok(`${k}…left and right steer it, and never into anything`, [r.left, r.right].every((q) => q.far > d.r * 0.7 && q.far <= d.r + 0.01 && !q.bad && q.foot) && r.right.hi >= d.top - 0.3, J);
    ok(`${k}…a jump pops it, and throws him on up`, r.pop.hi < d.cy + 4 && r.pop.up > r.pop.hi + 2.2 && r.pop.foot, J); await p.context().close();
  } };
  const scenery = async () => { for (const [slug, d] of where('Sprinkler')) {
    const m = where('Millwheel').find((q) => q[0] === slug), p = await open(slug), r = await p.evaluate(([x, mx]) => { const E = __eeri, P = E.player, out = {}; E.debug.setPos(x - 12, 9); play([], 60); out.before = T('Sprinkler').debug(); P.mud = 1; P.dried = 0; E.debug.setPos(x + 0.5, 4.05); P.mud = 1; play([], 200); out.after = T('Sprinkler').debug(); out.mud = P.mud; if (mx) { E.debug.setPos(mx, 4.05); const a = T('Millwheel').debug().turned; play([], 120); out.mill = T('Millwheel').debug().turned - a; } return out; }, [d.x, m?.[1].x]), J = JSON.stringify(r);
    ok(`${slug}: the sprinkler waters, and flowers come up`, r.before.flowers === 0 && r.after.flowers === 4, J); ok(`${slug}: …and rinses him, but not clean`, Math.abs(r.mud - 0.3) < 0.05, J); if (m) ok(`${slug}: the mill goes round`, r.mill > 0.8, J); await p.context().close();
  } };
  await Promise.all([on('mud') && mud(), on('bubble') && bubble(), on('scenery') && scenery()]);
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
