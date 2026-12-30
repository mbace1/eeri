// EERI: js/bath-kinds.js, and World 1's and the washer's other kinds, played for real.
// `node test/bathkinds.cjs [pools|spray|lifts|sea|rides|tubes|dough|tyre|soap]`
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
  if (on('pools')) { for (const [room, how, c0, c1, k] of [[3, 'foam', 328, 332, 1], [5, 'paint', 173, 178, 0]]) run(room, how, `const d = T('Mud', ${k}), m = P().kid.mud; at(${c0 - 1.5}); play([], 20); o.before = m.value; play(['right'], 220, () => P().x > ${c1 + 2.6}); play([], 10); o.after = m.value; o.x = P().x; o.y = P().y; o.d = d.debug(); play([], 700); o.later = d.debug().prints;`,
    (o, n) => { ok(`${n}: he walks through, and it is on him`, o.before < 0.05 && o.after > 0.1 && o.x > c1 + 2 && o.y >= 3.95, o); if (how === 'paint') ok(`${n}: and on the ground behind him, and then it dries`, o.d.prints >= 3 && o.later === 0, o); });
    run(5, 'paint is not mud', `const p = P().kid.mud; at(171.5); play(['right'], 120); o.has = typeof p.tint === 'function' && p.value > 0;`, (o, n) => ok(n, o.has, o)); }
  if (on('spray')) {
    run(5, 'elephant', `const S = () => T('Sprinkler').debug(); at(170); play([], 60); o.a = S(); at(185); play([], 240); o.b = S(); o.x = P().x; play(['right'], 60); o.out = P().x; const p = T('Sprinkler').beds; o.up = p.every((b) => b.f.scale.x > 0.9);`, (o, n) => { ok(`${n}: it squirts, and the pinwheels come up`, o.b.wet > 0 && o.b.flowers === 4 && o.up, o); ok(`${n}: and it is not in his way`, o.out > o.x + 3, o); });
    run(5, 'buckets', `const S = () => T('Millwheel').debug(); at(190); play([], 1500, () => S().tips >= 6); o.s = S(); const L = T('Millwheel').kind; o.x = P().x; play(['right'], 60); o.out = P().x;`, (o, n) => { ok(`${n}: they fill, and tip into each other`, o.s.tips >= 6 && o.s.turned > 5, o); ok(`${n}: and he walks past`, o.out > o.x + 3, o); });
  }
  if (on('lifts')) for (const [k, x, cy, need] of [[0, 168, 4, 9.4], [1, 175.5, 8, 11.8]]) run(5, `jelly ${k + 1}`, `const S = () => T('Bubble', ${k}).debug(); at(${x}, ${cy} + 0.05); play([], 400, () => P().cart); o.in = !!P().cart; let up = 0; play([], 500, () => { up = Math.max(up, P().y); return !P().cart; }); o.up = up; o.free = !P().cart; o.s = S(); play([], 400, () => S().state === 'ready'); o.again = S().state;`,
    (o, n) => { ok(`${n}: it takes him up`, o.in && o.up > need, o); ok(`${n}: lets him go, and is back for the next one`, o.free && o.s.pops === 1 && o.again === 'ready', o); });
  if (on('sea')) run(5, 'sub', `const W = () => T('Whale').debug(); at(301); play([], 30); play(['right', 'jump'], 60, () => W().aboard); play([], 40); o.a = W(); let up = 0; play([], 700, () => { up = Math.max(up, P().y); return W().blows >= 2; }); play([], 60, () => { up = Math.max(up, P().y); return false; }); o.up = up; o.b = W(); play(['right'], 900, () => P().x > 330 || (P().carrier && P().x < 0)); o.y = P().y;`,
    (o, n) => { ok(`${n}: she takes him along, and throws him up`, o.b.rides > 0 && o.b.blows > 0 && o.up > 5.5, o); ok(`${n}: and he is never in the sea to stay`, o.y > 1, o); });
  if (on('rides')) for (const [room, how, k, x, x1] of [[4, 'duck', 1, 289.5, 306], [5, 'tub', 0, 60.5, 86]]) run(room, how, `const W = () => T('Wave', ${k}).debug(); at(${x} + 1); play([], 20); play(['right'], 160, () => W().state === 'run'); play(['right'], 240, () => W().got); o.got = W().got; play([], 900, () => W().state !== 'run'); play([], 60); o.x = P().x; o.y = P().y; o.w = W();`,
    (o, n) => { ok(`${n}: it picks him up`, o.got && o.w.rides > 0, o); ok(`${n}: and puts him down on dry land`, o.x > x1 - 5 && o.y >= 3.95, o); });
  if (on('tubes')) for (const [room, how, a, ay, b, by] of [[4, 'glass', 222.5, 4, 230.5, 8], [5, 'snake', 14.5, 4, 22.5, 8]]) run(room, how, `const t = () => __eeri.level.tubes[0].u; at(${a}, ${ay} + 0.05); play([], 20); play(['action'], 3); play([], 10); o.mid = t(); play([], 60); o.there = [P().x, P().y, t()]; play([], 30); play(['action'], 3); play([], 70); o.back = [P().x, P().y, t()];`,
    (o, n) => { ok(`${n}: in at one end, and it shows`, o.mid > 0.05 && o.mid < 0.95 && o.there[2] === -1, o); ok(`${n}: out at the other, and back again`, Math.abs(o.there[0] - b) < 0.6 && Math.abs(o.there[1] - by) < 0.3 && Math.abs(o.back[0] - a) < 0.6 && Math.abs(o.back[1] - ay) < 0.3, o); });
  if (on('dough')) run(1, 'dough', `const K = () => __eeri.exc; at(51); play([], 40); play(['action'], 3); play([], 60); o.how = K().how; play(['right'], 200, () => D().sheet().remaining < 3); play([], 6); o.one = D().sheet().remaining; play(['right'], 420, () => D().sheet().cleared); o.x = K().x; play([], 150); o.solid = [58, 60, 63].some((c) => [4, 5, 6].some((y) => __eeri.level.solidCell(c, y))); play(['right'], 160); o.past = K().x;`,
    (o, n) => { ok(`${n}: the pin goes over it, a bit flatter every time`, o.how === 'pin' && o.one === 2, o); ok(`${n}: then it is flat, and the way is open`, !o.solid && o.past > 61, o); });
  if (on('tyre')) run(2, 'tyre', `const R = () => T('Runaway'), g = () => R().group.position; at(21); play([], 20); o.a = R().state; play(['right'], 60, () => R().state === 'roll'); let hi = 0, lo = 99, n = 0, was = 0; play(['right'], 400, () => { if (R().state === 'roll' && g().x < 35) { hi = Math.max(hi, g().y); if (R().vy === 10 && was !== 10) n++; was = R().vy; } return R().state === 'gone'; }); o.hi = hi; o.hops = n; o.s = R().state; at(20); play([], 200); o.s2 = R().state;`,
    (o, n) => { ok(`${n}: it hops, over the head of a child`, o.a === 'wait' && o.hops >= 2 && o.hi - 0.86 - 4 > 1.6, o); ok(`${n}: and it is gone in the hole`, o.s2 === 'gone', o); });
  if (on('soap')) run(14, 'soap', `const S = () => D().siteEvents().map((e) => e.debug?.()).find((d) => d?.type === 'Ducks'); at(199); play([], 40); play(['action'], 3); play([], 60); o.how = __eeri.exc.how; o.a = S(); let n = 0; while (S().awake < 2 && n++ < 40) { play(['down'], 26); play([], 20); play(['up'], 26); play([], 20); } o.b = S(); o.n = n; o.floor = [207, 210].every((c) => __eeri.level.solidCell(c, 4));`,
    (o, n) => { ok(`${n}: bubbles come out of it`, o.how === 'soap' && o.a.awake === 0, o); ok(`${n}: and under the mud there are two pigs to stand on`, o.b.awake === 2 && o.floor, o); });
  for (let i = 0; i < jobs.length; i++) await jobs[i]();

  ok('no page errors', !errs.length, errs); await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
