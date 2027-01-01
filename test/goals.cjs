// EERI: every level has one thing to do, says so with a small picture, and makes a fuss when it is done (js/goals.js).
// `node test/goals.cjs [half]` (each half about a minute)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0; const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b); }));
srv.listen(0, async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (slug, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, reducedMotion: still ? 'reduce' : 'no-preference' })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [], quiet = false; performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (!quiet) return real.apply(this, a); }; }
      window.play = (n, until) => { for (let i = 0; i < n; i++) { at += 1000 / 60; quiet = true; const q = Q; Q = []; q.forEach((f) => f(at)); quiet = false; if (until?.()) return i; } return -1; }; });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 }); await p.waitForTimeout(600); await p.evaluate(() => own()); await p.waitForTimeout(300); return p;
  };
  const SLUGS = ['eeri-1-1', 'eeri-1-2', 'eeri-1-3', 'eeri-2-1', 'eeri-2-2', 'eeri-2-3', ...['forest', 'night', 'farm', '6'].flatMap((w) => [1, 2, 3].map((n) => `eeri-${w}-${n}`))];
  const HALF = process.argv[2], list = SLUGS.map((s, k) => [s, k]).filter(([, k]) => HALF === undefined || k % 2 === +HALF);
  const level = async ([slug, k]) => {
    const p = await open(slug, k === 4), r = await p.evaluate(() => {
      const D = __eeri.debug, G = () => D.goals(), out = {}; D.invincible(true); play(60); out.start = G(); play(240); out.cards = document.querySelectorAll('#goal').length;
      const bolts = document.getElementById('goalchip'); out.chip = [!!bolts.querySelector('svg'), bolts.querySelectorAll('u').length, bolts.querySelectorAll('u.on').length];
      if (G().x !== null && G().x + 24 < (__eeri.debug.flag?.()?.x ?? 1e9)) { const b = () => !!document.querySelector('#goalchip b'), q = [b()]; D.setPos(G().x + 18, 9, true); play(20); q.push(b()); D.setPos(G().x - 4, 9, true); play(20); q.push(b()); out.arrow = q; }
      const want = { Raise: (e) => e.nails.forEach((q) => { q.d = 3; }), Marble: (e) => { e.pop = 1; }, Bridge: (e) => { e.done = 3; }, House: (e) => { e.done = 3; }, Road: (e) => { e.rows = 3; }, Whale: (e) => { e.rides = 1; }, Moose: (e) => { e.rides = 1; }, Moon: (e) => { e.rides = 1; },
        Ducks: (e) => e.list.forEach((q) => { q.awake = true; }), Garden: (e) => e.list.forEach((q) => { q.awake = true; }), Seed: (e) => e.trees.push({ o: e.group, t: 1, n: 1 }), Fireworks: (e) => e.list.forEach((q) => { q.on = true; }), Piglets: (e) => { e.home = e.list.length; }, Herd: (e) => { e.home = e.list.length; }, Dog: (e) => { e.in = 1; }, Blast: (e) => { e.state = 'down'; } };
      const evs = D.siteEvents(); out.type = null; const g0 = G().got; for (const e of evs) { const f = want[e.constructor.name]; if (!f) continue; const was = { rides: e.rides }; const before = JSON.stringify(G().got); const up = e.update; e.update = () => {}; f(e); if (JSON.stringify(G().got) !== before) { out.type = e.constructor.name; break; } void up; void was; }
      play(75); out.won = G(); out.g0 = g0; const c = document.getElementById('goalchip'); out.full = c.classList.contains('won'); play(260); out.rest = G(); out.saved = JSON.parse(localStorage.eeriSave).lv; return out;
    });
    const n = `${slug} (${r.start.text}): `;
    ok(`${n}nothing over the picture as he sets off`, r.start.state === 'on' && r.start.text.length > 5 && r.cards === 0, r);
    ok(`${n}…a small picture in the corner, with a dot for every part`, r.chip[0] && r.chip[1] === r.g0[1] && r.chip[2] === 0, r);
    if (r.arrow) ok(`${n}…and an arrow back only when he has run past it`, r.arrow.join() === 'false,true,false', r.arrow);
    ok(`${n}…and when it is done there is a fuss, once, and it is kept`, r.type && r.full && r.won.state === 'won' && r.rest.state === 'won' && r.saved[k]?.goal === true, r); await p.close();
  };
  const jobs = list.map((q) => () => level(q)), run = async () => { for (let j; (j = jobs.shift());) { try { await j(); } catch (e) { ok('ran', false, e.message.slice(0, 300)); } } };
  await Promise.all([run(), run(), run()]); ok('no page errors', !errs.length, errs); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
});
