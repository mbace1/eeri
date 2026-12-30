// EERI: the star runs (js/star-parts.js), all eighteen, climbed for real by a boy who jumps when the next step is there.
// `node test/stars.cjs [0..17 | rules | two]`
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
  const pre = `D().invincible(true); D().robotsLive().length = 0;`;
  const jobs = [];
  const run = (room, what, js, check) => { for (const still of [false, true]) jobs.push(async () => { const p = await open(room, null, still), o = await p.evaluate(`(() => { ${pre} const o = {}, still = ${still}; ${js}; return o; })()`); check(o, `${slugOf(room)}: ${what}${still ? ', standing still' : ''}`); await shut(p); }); };
  const CLIMB = `const S = () => T('Starrun'), d = S().def, hw = S().list[0]; const jumpOn = () => { at(d.x, 6.2); play([], 60, () => S().state !== 'wait'); };
    const climb = (max = 1500) => { let n = 0, air = 0; while (n++ < max && S().state === 'run') { const p = P(), q = S().list, k = q.findIndex((o) => p.carrier === o), next = p.grounded ? k + 1 : (S().aimk ?? 0), to = q[Math.min(next, q.length - 1)], dx = to.x - p.x, keys = [];
      if (p.grounded) { S().aimk = next; if (next >= q.length) { play([], 1); continue; } const near = Math.abs(dx) < 3.35, up = to.y - p.y < 2.2, there = to.here && !(to.gone || to.hold > 0.3) && (d.move !== 'beat' || S().t % 0.9 < 0.9 && beat(next)); if (near && up && there) { keys.push('jump', dx > 0 ? 'right' : 'left'); air = 0; } else if (k >= 0 && Math.abs(dx) >= 2.5 && (p.x - q[k].x) * Math.sign(dx) < 0.45) keys.push(dx > 0 ? 'right' : 'left'); else if (k < 0 && Math.abs(dx) > 2.6) keys.push(dx > 0 ? 'right' : 'left'); else if (k < 0 && Math.abs(dx) < 1.4) keys.push(dx > 0 ? 'left' : 'right'); play(keys, 2); }
      else { if (p.vy > 0) keys.push('jump'); if (Math.abs(dx) > 0.22 + Math.abs(p.vx) * 0.04) keys.push(dx > 0 ? 'right' : 'left'); play(keys, 1); } } return n; };
    // it is on now, and will be when he gets there
    const beat = (k) => { const u = (S().t / 3.6 + (k % 2 ? 0.5 : 0)) % 1; return u < 0.38; };`;
  const NAMES = ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3', '4-1', '4-2', '4-3', '5-1', '5-2', '5-3', '3-1', '3-2', '3-3', '6-1', '6-2', '6-3'];
  NAMES.forEach((nm, i) => { if (!on(String(i))) return; for (const still of [false, true]) jobs.push(async () => {
    const p = await open(i, null, still), o = await p.evaluate(`(() => { ${pre} ${CLIMB} const o = {}, b0 = D().purse?.(); o.how = d.how; o.quiet = !S().list.some((q) => q.here || q.o.visible); let k = 0; for (; k < 4 && !S().got; k++) { jumpOn(); climb(); play([], 260, () => S().state === 'wait'); } o.goes = k; o.s = S().debug(); play([], 260, () => S().state === 'wait' && P().grounded); o.end = S().state; o.gone = !S().list.some((q) => q.here); o.y = P().y; o.save = JSON.parse(localStorage.eeriSave).lv[${i}]?.star; return o; })()`);
    const n = `${nm}${still ? ', standing still' : ''}: ${o.how}`; ok(`${n}: nothing up there until he asks`, o.quiet, o); ok(`${n}: up all six, and the star is his (${o.goes} ${o.goes === 1 ? 'go' : 'goes'})`, o.s.got === 1 && o.save === true, o); ok(`${n}: then it folds away, and he is down again`, o.end === 'wait' && o.gone && o.y >= 3.9, o); await shut(p);
  }); });
  if (on('two')) jobs.push(async () => {
    const p = await open(3, null, false); await p.evaluate(() => { window.PADS = [pad(0), pad(1)]; window.push = (v) => { PADS[1].buttons[0] = { pressed: v, value: +v }; }; push(true); play([], 8); push(false); }); await p.waitForFunction(() => __eeri.debug.mateReady(), null, { timeout: 30000, polling: 100 });
    const o = await p.evaluate(`(() => { ${pre} const o = {}, S = () => T('Starrun'), d = S().def; play([], 420, () => M() && !M().fly && M().player.grounded); at(d.x - 2.4); play([], 420, () => Math.abs(M().x - P().x) < 3 && !M().fly && M().player.grounded); const m = M().player; m.x = d.x; m.vx = 0; play([], 20); play([], 14, null, ['jump']); play([], 90, () => S().state === 'run'); o.on = S().state;
      const q = S().list[1]; play([], 60, () => q.here); Object.assign(m, { x: q.x, y: q.y + 0.3, vy: 0 }); play([], 25); o.ride = m.carrier === q; const x0 = m.x, s0 = q.x; play([], 20); o.went = [m.x - x0, q.x - s0]; const e = S().list[5]; Object.assign(m, { x: e.x, y: e.y + 0.3, vy: 0 }); play([], 40, () => S().got); o.got = S().got; return o; })()`);
    ok('Ade can stamp on the button', o.on === 'run', o); ok('a step takes her along', o.ride && Math.abs(o.went[0] - o.went[1]) < 0.1, o); ok('and the star is hers to take', o.got === 1, o); await shut(p);
  });
  if (on('rules')) jobs.push(async () => {
    const p = await open(0, null, false), o = await p.evaluate(`(() => { ${pre} ${CLIMB} const o = {}; at(d.x - 3); play(['right'], 60, () => P().x > d.x + 2); o.walk = S().state; jumpOn(); o.on = S().state; play([], 60 * 22, () => S().state === 'wait'); o.off = S().state; o.none = !JSON.parse(localStorage.eeriSave).lv[0]?.star; jumpOn(); o.again = S().tries; return o; })()`);
    ok('walking over the button does nothing', o.walk === 'wait', o); ok('time runs out, they fold away, and there is no star for it', o.on === 'run' && o.off === 'wait' && o.none, o); ok('and he can try again', o.again === 2, o); await shut(p);
    const q = await open(0, SAVE({ lv: { 0: { b: 9, g: [], f: [], done: false, star: true } } }), false), r = await q.evaluate(`(() => { ${pre} ${CLIMB} jumpOn(); play([], 60); return { fresh: S().fresh, pale: S().body.material === S().pale }; })()`); ok('the one he has is a pale one', r.fresh === false && r.pale, r); await shut(q);
  });
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
