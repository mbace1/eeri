// EERI: the hidden rooms (js/secret-parts.js): the door at the top of the star steps, and all thirty-six pictures coloured in by a boy who floats.
// `node test/secret.cjs [door | shut | map | 0..5]`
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
  const STARS = (...w) => SAVE({ purse: 40, lv: Object.fromEntries(w.flatMap((k) => [0, 1, 2].map((n) => [k * 3 + n, { b: 9, g: [], f: [], done: false, star: true }]))) });
  const shoot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88 }); };
  const inside = (p) => p.waitForFunction(() => __eeri.debug.siteEvents().some((e) => e.constructor.name === 'Picture') && !__eeri.debug.transitioning(), null, { timeout: 60000, polling: 100 }).then(() => true, () => false);
  if (on('shut')) jobs.push(async () => {
    const p = await open(0, SAVE({ lv: { 0: { b: 9, g: [], f: [], done: false, star: true }, 1: { b: 9, g: [], f: [], done: false, star: true } } }), false);
    const o = await p.evaluate(`(() => { ${pre} const S = () => T('Starrun'), d = S().def; at(d.x, 6.2); play([], 60, () => S().state !== 'wait'); play([], 70); const e = S().list[5]; at(e.x, e.y + 0.3); play([], 60, () => S().got); play([], 60); const r = { got: S().got, door: S().debug().door }; D().hidden?.(0, 9); return { ...r, site: __eeri.site() }; })()`);
    ok('two stars and there is no door', o.got === 1 && o.door[2] === 0, o); ok('…nor another way in', o.site === 0, o); await shut(p);
  });
  if (on('door')) jobs.push(async () => {
    const p = await open(1, SAVE({ lv: { 0: { b: 9, g: [], f: [], done: false, star: true }, 2: { b: 9, g: [], f: [], done: false, star: true } } }), false);
    const o = await p.evaluate(`(() => { ${pre} const S = () => T('Starrun'), d = S().def; at(d.x, 6.2); play([], 60, () => S().state !== 'wait'); play([], 70); const e = S().list[5]; at(e.x - S().side * 0.9, e.y + 0.3); play([], 60, () => S().got); play([], 80); return { x: d.x, got: S().got, door: S().debug().door, state: S().state, left: S().left, px: P().x, side: S().side }; })()`);
    ok('the third star opens the door', o.got === 1 && o.door[2] > 0.9 && o.state === 'won', o); await shoot(p, 'door');
    await p.evaluate(`(() => { ${pre} play([${"T('Starrun').side"} > 0 ? 'right' : 'left'], 60, () => D().transitioning()); })()`); ok('he walks in', await inside(p));
    ok('the address is still the level he came from', await p.evaluate(() => location.hash) === '#eeri-1-2', await p.evaluate(() => location.hash));
    await p.evaluate(`(() => { ${pre} at(56); play(['right'], 200, () => P().x > 61); })()`); const back = await p.waitForFunction(() => __eeri.site() === 1 && !__eeri.debug.transitioning(), null, { timeout: 60000, polling: 100 }).then(() => true, () => false);
    const q = await p.evaluate(`({ x: __eeri.player.x, y: __eeri.player.y, rule: __eeri.player.rule })`); ok('the flag brings him back to the very spot', back && Math.abs(q.x - (o.x - 2)) < 1.5 && q.y < 5 && !q.rule, { q, o }); await shut(p);
  });
  if (on('map')) jobs.push(async () => {
    const p = await open(3, STARS(1), false); await p.evaluate(() => play(['menu'], 3)); await p.waitForSelector('[data-secret]', { state: 'attached', timeout: 20000 });
    const o = await p.evaluate(() => [...document.querySelectorAll('[data-secret]')].map((b) => [b.dataset.secret, b.disabled, b.getAttribute('aria-label'), b.offsetHeight])); ok('six doors on the map, and one of them open', o.length === 6 && o.filter((b) => !b[1]).map((b) => b[0]).join() === '1' && o.every((b) => b[3] >= 44), o);
    await p.evaluate(() => document.querySelector('[data-secret="1"]').scrollIntoView({ block: 'center' })); await shoot(p, 'map'); await p.click('[data-secret="1"]'); ok('and it takes him in', await inside(p)); await shut(p);
  });
  if (on('map')) jobs.push(async () => {
    const p = await open(0, STARS(0), false), saw = [], names = () => p.evaluate(() => D().siteEvents().filter((e) => e.constructor.name === 'Picture').map((e) => e.def.how).join());
    for (let n = 0; n < 4; n++) { await p.evaluate(() => D().hidden(0, 20)); await inside(p); saw.push(await names()); await p.evaluate(`(() => { ${pre} at(56); play(['right'], 200, () => P().x > 61); })()`); await p.waitForFunction(() => __eeri.site() === 0 && !__eeri.debug.transitioning(), null, { timeout: 60000, polling: 100 }); }
    ok('two other pictures at every visit, and the first two again after three', new Set(saw.slice(0, 3)).size === 3 && saw[3] === saw[0], saw); await shut(p);
  });
  for (let w = 0; w < 6; w++) for (let t = 0; t < 3; t++) if (on(String(w)) || on(`${w}${'abc'[t]}`)) jobs.push(async () => {
    const p = await open(w * 3, STARS(w).replace('{', `{"peek":[${Array(6).fill(t)}],`), w % 2 === 1); await p.evaluate((k) => __eeri.debug.hidden(k, 20), w); ok(`world ${w + 1}: inside`, await inside(p));
    for (const k of [0, 1]) {
      const o = await p.evaluate(`(() => { ${pre} const E = () => D().siteEvents().filter((e) => e.constructor.name === 'Picture')[${k}], d = E().def, purse = () => JSON.parse(localStorage.eeriSave).purse; at(d.x - 2); play([], 20); const b = purse(); let n = 0, goal = null, since = 0, side = 0, from = 4;
        // to whatever is still pale and nearest, on foot or in the air, and up by the steps
        while (n++ < 2600 && !E().full) { const p = P(), pale = E().cells.filter((q) => !q.on); if (!goal || goal.on || n - since > 130) { goal = pale.sort((a, b) => Math.hypot(a.x - p.x, (a.y - p.y - 0.8) * 0.6) - Math.hypot(b.x - p.x, (b.y - p.y - 0.8) * 0.6))[goal && !goal.on ? n % pale.length : 0]; since = n; side = goal.x < E().list[1].x ? 0 : 2; } const c = goal, up = c.y - (p.grounded ? p.y : from) - 1.8, L = E().list, on = L.indexOf(p.carrier), low = p.grounded && c.y < p.y - 0.4; if (p.grounded) from = p.y; let to = c.x, high = false; if (low) to = L[on]?.x + (c.x > L[on]?.x ? 2.6 : -2.6) || c.x; else if (up > 5) { high = true; const k = from < L[0].y - 0.5 ? side : 1; to = L[k].x; } const keys = []; if (Math.abs(to - p.x) > 0.35) keys.push(to > p.x ? 'right' : 'left'); if (p.grounded ? !low && up > 0 && Math.abs(to - p.x) < (on >= 0 ? 6 : 1.6) : p.vy > 0 && (high || c.y > p.y + 0.8)) keys.push('jump'); play(keys, 3); if (n === 90) window.half = E().done; }
        play([], 40); return { ...E().debug(), n: n * 3, half, paid: purse() - b, won: JSON.parse(localStorage.eeriSave).extra }; })()`);
      ok(`world ${w + 1}: the ${o.how} is coloured in, ${Math.round(o.n / 60)} s`, o.full === 1 && o.done === o.of, o); ok('…and paid for', o.paid === 30, o); ok(k ? '…and that was the room' : '…with one to go', k ? (o.won || []).includes(20 + w) : !(o.won || []).includes(20 + w), o);
      await p.waitForTimeout(300); await shoot(p, `w${w}${t * 2 + k}`);
    }
    await shut(p);
  });
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
