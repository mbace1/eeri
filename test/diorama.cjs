// EERI: the set is alive (js/breeze.js, js/clockwork.js, js/front.js): the wind, what works behind him, what hangs and
// who looks over the hills in front.  `node test/diorama.cjs [wind|works|front|all]`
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

  const wind = async (p, k, still) => {
    const r = await p.evaluate(() => { at(30); play([], 60); const b = __eeri.breeze, hung = () => { let m = 0; __eeri.scene.traverse((o) => { if (o.name === 'hanging') m = Math.max(m, Math.abs(o.rotation.z)); }); return m; }; b.gust(P().x - 30, 1); const x0 = b.x; let top = 0, leaves = 0; for (let i = 0; i < 260; i++) { play([], 1); top = Math.max(top, hung()); leaves += b.leaves.visible ? 1 : 0; } return { x0, x: b.x, k: b.k, top, leaves, air: b.at(P().x) }; });
    if (still) { ok(`${k}no wind, no leaves, nothing swings`, r.k === 0 && r.leaves === 0 && r.top === 0, r); return; }
    ok('a gust comes in at the left, goes through and is over', r.x > r.x0 + 50 && r.leaves > 100, r); ok('…and what hangs swings, but never far', r.top > 0.012 && r.top <= 0.1301, r);
    const s = await p.evaluate(() => { const out = {}; let soft = 0, hard = 0; __eeri.scene.traverse((o) => { const a = o.geometry?.attributes?.aSoft; if (a) { let m = 0; for (let i = 0; i < a.count; i++) m = Math.max(m, a.getX(i)); m > 0.02 ? soft++ : hard++; out.max = Math.max(out.max || 0, m); } }); return { ...out, soft, hard }; });
    ok('…leaves bend and walls do not', s.soft > 5 && s.max < 1, s);
  };

  const works = async (p, k, still) => {
    const r = await p.evaluate(() => { const out = []; for (const o of __eeri.works.all) { at(o.x - 2); play([], 30); const pose = () => { const l = []; o.g.traverse((q) => { l.push(+(q.position.x + q.position.y * 3 + q.rotation.z * 7 + q.rotation.y * 5 + q.scale.x * 11).toFixed(3)); }); return l; }, a = pose(); play([], 40); const b = pose(); __eeri.works.knock(o.x, 5); const hits = o.hits, going = o.going; play([], 200); out.push([o.kind, a.filter((v, i) => v !== b[i]).length, hits, going, +o.going.toFixed(2)]); } return out; });
    if (still) { ok(`${k}all of it stands still`, r.length >= 2 && r.every((q) => q[1] === 0), r); return; }
    ok(`${k}all of it works, a knock sets it off, and it calms down again`, r.length >= 2 && r.every((q) => q[1] > 0 && q[2] === 1 && q[3] === 1 && q[4] === 0), r);
    const h = await p.evaluate(() => { const o = __eeri.works.all[0]; o.going = 0; return [__eeri.works.horn(o.x + 8, 12), o.going, __eeri.works.horn(-60, 5)]; }); ok(`${k}…a horn does too, from as far as it is heard`, h[0] >= 1 && h[1] === 1 && h[2] === 0, h);
  };

  const front = async (p, k, still) => {
    const r = await p.evaluate(() => { const L = []; __eeri.scene.traverse((o) => { if (o.name === 'front' && o.visible && o.userData.x > 20) L.push(o); }); const one = L[1], pup = one.children.find((c) => c.isGroup && c.children.length === 2), T = __eeri.THREE, B = new T.Box3(), high = () => { B.setFromObject(pup); return B.max.y; };
      at(one.userData.x - 14); play([], 90); const far = pup.visible; at(one.userData.x - 1); let top = 0, hop = 0; play([], 70); const near = pup.visible, y = pup.position.y; for (let i = 0; i < 3; i++) { play(['jump'], 10); for (let j = 0; j < 45; j++) { play([], 1); top = Math.max(top, high()); hop = Math.max(hop, pup.position.y - y); } } at(one.userData.x + 16); play([], 120); return { far, near, top, hop, gone: !pup.visible }; });
    if (still) { ok(`${k}nobody pops up`, !r.near && !r.far, r); return; }
    ok(`${k}somebody looks over the front hill when he is near, and is gone when he is`, !r.far && r.near && r.gone, r); ok(`${k}…hops when he does, and never as high as the path`, r.hop > 0.05 && r.top < 4, r);
  };

  if (on('wind')) { let p = await open(6); await wind(p, ''); await shut(p); p = await open(6, null, true); await wind(p, 'standing still: ', true); await shut(p); }
  if (on('works')) { for (const i of [0, 3, 9, 12]) { const p = await open(i); await works(p, `${slugOf(i)}: `); await shut(p); } const p = await open(3, null, true); await works(p, 'standing still: ', true); await shut(p); }
  if (on('front')) { for (const i of [0, 7]) { const p = await open(i); await front(p, `${slugOf(i)}: `); await shut(p); } const p = await open(0, null, true); await front(p, 'standing still: ', true); await shut(p); }
  // (4-1 is so full of its own things, hills, house, marble run and village, that there is room for one)
  if (on('all')) {
    const p = await open(0); for (let i = 0; i < 18; i++) {
      const r = await p.evaluate(async (i) => { let done = false; D().goSite(i).then(() => { done = true; }); for (let n = 0; n < 200 && !done; n++) { play([], 1); await new Promise((r) => setTimeout(r, 20)); } play([], 4); const W = __eeri.works.all, near = __eeri.set().streets.find((s) => s.z > -4), stand = near ? near.standing() : [], L = D().friends?.() || []; const lvl = P().level;
        return { n: W.length, sunk: W.filter((o) => [-0.8, 0, 0.8].some((q) => Math.abs(lvl.groundTop(o.x + q * o.half, 9) - 4) > 0.31)).map((o) => o.kind), on: W.filter((o) => stand.some(([a, b]) => a < o.x + o.half - 0.2 && b > o.x - o.half + 0.2)).map((o) => o.kind), apart: W.every((o, k) => W.every((q, j) => j === k || Math.abs(q.x - o.x) > q.half + o.half)) }; }, i);
      ok(`${slugOf(i)}: ${r.n} of them, on flat ground, nothing painted behind`, r.n >= (i === 6 ? 1 : 2) && !r.sunk.length && !r.on.length && r.apart, r);
    } await shut(p);
  }
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
