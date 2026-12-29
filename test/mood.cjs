// EERI: what a machine is like (js/mood.js): it wakes, leans, dips, jumps, is pleased, looks after him. On every one
// of the sixteen, and none of it moves the machine itself.  `node test/mood.cjs [all|ball|still]`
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

  const RIDE = `(() => { D().invincible(true); const e = __eeri.exc, m = e.mood; at(e.x - 1.9); play([], 40); const x0 = e.x; const seen = [], note = () => { if (m.name && seen[seen.length - 1] !== m.name) seen.push(m.name); return false; };
    let low = 0, tilt = 0, tall = [1, 1], calm = 0; const all = () => { note(); low = Math.min(low, m.body.position.y - Math.abs(Math.sin(m.body.rotation.z)) * e.hw * 0.86); tilt = Math.max(tilt, Math.abs(m.body.rotation.z)); tall = [Math.min(tall[0], m.body.scale.y), Math.max(tall[1], m.body.scale.y)]; return false; };
    const slept = e.asleep; for (let k = 0; k < 6 && __eeri.mode() !== 'riding'; k++) { play(['action'], 4); play([], 50, all); } const on = __eeri.mode() === 'riding', xs = e.x; play([], 100, all);
    let go = 0, back = 0; play(['right'], 12, () => { all(); go = Math.max(go, m.p); return false; }); play([], 40, all); play(['left'], 40, () => { all(); go = Math.max(go, m.p); return false; }); play([], 60, all);
    m.update(1 / 60, { x: e.x, y: 4 }, true, 'job'); m.update(1 / 60, { x: e.x, y: 4 }, true, null); note(); let hop = 0; play([], 150, () => { all(); hop = Math.max(hop, m.body.position.y); return false; });
    for (let k = 0; k < 5 && __eeri.mode() === 'riding'; k++) { play(['action'], 4); play([], 45, all); } const off = __eeri.mode() !== 'riding'; play([], 120, all);
    at(e.x - 16); play([], 60, all); at(e.x - 4); play([], 20, all); const hi = seen[seen.length - 1]; play([], 90, all); calm = Math.abs(m.p); const x1 = e.x; play([], 200, all);
    return { kind: e.kind, slept, on, off, seen, go: +go.toFixed(3), hop: +hop.toFixed(2), low: +low.toFixed(3), tilt: +tilt.toFixed(3), tall, hi, still: Math.abs(e.x - x1) < 0.01 }; })()`;
  if (on('all')) for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 14, 15, 16, 17].filter((i) => !process.env.ONLY || +process.env.ONLY === i)) {
    const p = await open(i), r = await p.evaluate(RIDE), big = r.kind === 'towercrane';
    ok(`${slugOf(i)} ${r.kind}: he can get in and out as before`, r.on && r.off, r);
    ok('…it wakes with a stretch, tips back as it goes, is pleased about the job, looks after him, says hello again', (!r.slept || r.seen[0] === 'wake') && (big || r.go > 0.01) && r.seen.includes('joy') && r.hop > 0.03 && r.seen.includes('sag') && r.hi === 'hello', r);
    ok('…never into the ground, never far over, and standing still it stands still', r.low > -0.01 && r.tilt < 0.17 && r.tall[0] > 0.84 && r.tall[1] < 1.16 && r.still, r); await shut(p);
  }
  if (on('ball')) { const p = await open(0); const r = await p.evaluate(() => { const e = __eeri.exc, m = e.mood; D().invincible(true); e.tame(); at(e.x - 4); play([], 150); m.name = null; const was = e.x; e.coming = false; const seen = []; play(['action'], 3); play([], 90, () => { if (m.name && !seen.includes(m.name)) seen.push(m.name); return false; }); return { seen, moved: Math.abs(e.x - was) }; }); ok('the ball: it comes, or it jumps', r.seen.includes('fright') || r.moved > 0.5, r); await shut(p); }
  if (on('still')) { const p = await open(0, null, true); const r = await p.evaluate(RIDE); ok('reduced motion: none of it, and the machine works all the same', r.on && r.off && !r.seen.length && r.tilt === 0 && r.hop === 0, r); await shut(p); }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
