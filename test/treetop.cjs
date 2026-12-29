// EERI: js/treetop-events.js, played for real: the mushroom tree, the bucket, the treehouse, the rope bridge, the lookout, the maple seed and the hut.
// `node test/treetop.cjs [mushrooms|pail|climb|bridge|seed|hut]`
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
  await import(path.join(ROOT, 'js/rooms.js')); const { WORLD34_ROOMS } = await import(path.join(ROOT, 'js/world34-rooms.js'));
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
  const J = (r) => JSON.stringify(r), G = 4, SLUG = 'eeri-forest-1', KINDS = ['Mushrooms', 'Pail', 'Treehouse', 'RopeBridge', 'Lookout', 'Seed', 'Hut'], PARTS = WORLD34_ROOMS[0].parts.flat().map((q) => q.event).filter(Boolean), def = (t) => PARTS.find((e) => e.type === t);
  const both = async (f) => { for (const still of [false, true]) { const p = await open(SLUG, still); await f(p, still ? 'standing still: ' : ''); await p.context().close(); } };
  // he steers for the shelf above him, as anybody would
  const mushrooms = async (p, k) => {
    const r = await p.evaluate(([x, G]) => {
      const P = __eeri.player, C = T('Mushrooms'), out = {}; __eeri.debug.setPos(x - 5, G + 0.05); play([], 40); play(['right', 'jump'], 26, () => C.bounced > 0); let hi = 0, n = 0;
      for (; n < 420 && hi < 13.6; n++) { const q = C.list[Math.min(C.list.length - 1, C.best)], at = P.x + P.vx * 0.14; play(at < q.x - 0.2 ? ['right'] : at > q.x + 0.2 ? ['left'] : [], 1); hi = Math.max(hi, P.y); }
      Object.assign(out, { hi, n, best: C.best, all: C.list.length }); play(['left'], 60); play([], 240, () => P.grounded); play([], 10); out.down = P.y; return out;
    }, [def('Mushrooms').x, G]);
    ok(`${k}shelf by shelf, up the mushroom tree`, r.best === r.all, J(r)); ok(`${k}…high enough for what is at the top`, r.hi > 13, J(r)); ok(`${k}…and down again without a scratch`, r.down < G + 1, J(r));
  };
  const pail = async (p, k) => {
    const r = await p.evaluate(([x, top, G]) => {
      const P = __eeri.player, C = T('Pail'), go = (hop) => { __eeri.debug.setPos(x - 2, G + 0.05); play([], 60 * 9, () => C.state === 'wait'); play([], 20); play(['right'], 90, () => P.cart === C); const on = P.cart === C; play([], 40); const cue = document.getElementById('hint').textContent; let n = 40; while (C.state === 'ride' && n < 900) n += play(hop && n % 16 < 4 ? ['jump'] : [], 4, () => C.state !== 'ride'); play([], 70); return { on, cue, n, at: [+P.x.toFixed(1), +P.y.toFixed(1)], cart: !!P.cart }; };
      const out = { idle: go(false), pull: go(true) }; __eeri.debug.setPos(x - 3, G + 0.05); play([], 600, () => C.state === 'wait'); out.home = [C.state, C.y]; return out;
    }, [def('Pail').x, def('Pail').top, G]);
    ok(`${k}the bucket takes him up all by itself, and tips him out on the deck`, r.idle.on && !r.idle.cart && r.idle.at[1] === def('Pail').top && r.idle.n < 420, J(r)); ok(`${k}…a picture says to pull, and pulling is much faster`, /VEDÄ|PULL/.test(r.idle.cue) && r.pull.n < r.idle.n * 0.6 && r.pull.at[1] === def('Pail').top, J(r)); ok(`${k}…and it comes down again for the next one`, r.home[0] === 'wait' && r.home[1] === G, J(r));
  };
  // both ladders: up, and off on to the deck
  const climb = async (p, k) => {
    for (const [t, rungs, up] of [['Treehouse', 5.84, 6], ['Lookout', 3.22, 7]]) {
      const r = await p.evaluate(([c, y, t, G]) => { const P = __eeri.player, C = T(t); __eeri.debug.setPos(c - 1.4, G + 0.05); play([], 30); play(['right'], 60, () => P.x > c - 0.1); play([], 12); play(['up'], 400, () => !P.climbing && P.y >= y - 0.02); play([], 10); const top = P.y; play(['left'], 14); play([], 20); return { top, at: [+P.x.toFixed(1), P.y], c, seen: C.home ?? C.seen }; }, [Math.round(def(t).x + rungs) + 0.5, G + up, t, G]);
      ok(`${k}up the ladder of the ${t.toLowerCase()}, and he can stand up there`, r.top >= G + up - 0.05 && r.at[1] === G + up, J(r)); ok(`${k}…and somebody notices`, r.seen >= 1, J(r));
    }
    const r = await p.evaluate(() => { const C = T('Lookout'); play([], 100); const h = Math.max(...C.birds.map((q) => q.o.position.y)); play(['left', 'jump'], 90); play([], 60 * 14); return { h, home: C.birds.every((q) => Math.abs(q.o.position.x - q.x) < 0.05 && q.o.position.y - q.y < 0.2) }; });
    ok(`${k}the birds go up off the roof, and come home to it`, r.h > 11.5 && r.home, J(r));
  };
  const bridge = async (p, k) => {
    const r = await p.evaluate(([x0, y0, x1, y1]) => {
      const P = __eeri.player, C = T('RopeBridge'), out = { low: 99, fell: 0 }; __eeri.debug.setPos(x0 - 1, y0 + 0.1); play([], 40); const flat = C.top((x0 + x1) / 2); let was = P.y, jerk = 0;
      for (let i = 0; i < 260 && P.x < x1 + 1; i++) { play(['right'], 1); out.low = Math.min(out.low, P.y); if (P.y < y0 - 2) out.fell++; if (P.grounded) jerk = Math.max(jerk, Math.abs(P.y - was)); was = P.y; } play([], 20); Object.assign(out, { over: [+P.x.toFixed(1), P.y], jerk: +jerk.toFixed(3), sag: +(flat - out.low).toFixed(2), steps: C.steps });
      play(['left'], 260, () => P.x < (x0 + x1) / 2); play([], 30); out.gives = +(C.top(P.x) - flat).toFixed(2); out.stands = P.grounded && Math.abs(P.y - C.top(P.x)) < 0.02; play(['jump'], 20); play([], 90, () => P.grounded); play([], 30); out.again = P.grounded && P.y > y0 - 2; play(['left'], 260, () => P.x < x0 - 1); play([], 20); out.back = P.y; return out;
    }, [def('RopeBridge').x0, def('RopeBridge').y0, def('RopeBridge').x1, def('RopeBridge').y1]);
    ok(`${k}over the rope bridge and up on to the lookout, without a hop`, r.fell === 0 && r.over[1] === def('RopeBridge').y1 && r.over[0] > def('RopeBridge').x1, J(r)); ok(`${k}…it gives under him, gently`, r.gives < -0.2 && r.gives > -0.5 && r.stands && r.jerk < 0.2, J(r)); ok(`${k}…holds when he jumps on it, and goes both ways`, r.again && r.back === def('RopeBridge').y0, J(r));
  };
  const seed = async (p, k) => {
    const r = await p.evaluate(([x, y, x1, G]) => {
      const P = __eeri.player, C = T('Seed'), out = {}, go = (keys, hop) => { __eeri.debug.setPos(x - 2.4, y + 0.1); play([], 60 * 14, () => C.state === 'wait' && C.down > 0.95); play([], 20); play(['right'], 120, () => P.cart === C); const on = P.cart === C; play([], 40); const cue = document.getElementById('hint').textContent; let n = 40, hi = 0; while (C.state === 'ride' && n < 1500) { n += play([...keys, ...(hop && n % 40 < 8 ? ['jump'] : [])], 8, () => C.state !== 'ride'); hi = Math.max(hi, P.y); } play([], 80); return { on, cue, n, hi: +hi.toFixed(1), at: [+P.x.toFixed(1), P.y], cart: !!P.cart, tree: C.trees.at(-1)?.n }; };
      out.idle = go([], false); out.hops = go([], true); out.trees = C.trees.length; __eeri.debug.setPos(x + 5, G + 0.05); play([], 60 * 14, () => C.state === 'wait'); out.home = [C.state, C.x, C.y]; return out;
    }, [def('Seed').x, def('Seed').y, def('Seed').x1, G]);
    ok(`${k}off the edge of the lookout and into the seed, and it lets him down softly`, r.idle.on && !r.idle.cart && r.idle.at[1] === G && r.idle.n > 240 && r.idle.n < 700, J(r)); ok(`${k}…with every leaf on the way behind him, and all of them on the little tree`, r.idle.tree === 9, J(r));
    ok(`${k}…a picture says to flutter, and up there are three more`, /LENNÄ|FLUTTER/.test(r.idle.cue) && r.hops.hi > r.idle.hi + 1 && r.hops.n < 1100 && r.hops.tree >= 3 && r.hops.at[1] === G, J(r)); ok(`${k}…a tree for each time, and a new seed up at the lookout`, r.trees === 2 && r.home[0] === 'wait' && r.home[1] === def('Seed').x, J(r));
  };
  const hut = async (p, k) => {
    const r = await p.evaluate(([x, G]) => { const P = __eeri.player, C = T('Hut'); __eeri.debug.setPos(x - 1, G + 0.05); play([], 200); const a = C.up; play(['jump'], 14); play([], 24); const b = C.up; play([], 240); return { a, b, c: C.up }; }, [def('Hut').x, G]);
    ok(`${k}he hops, and the owl looks out over the roof, and goes in again`, r.a < 0.1 && r.b > 0.9 && r.c < 0.1, J(r));
  };
  ok('all of it is somewhere', KINDS.every(def), J(KINDS.filter((t) => !def(t))));
  await Promise.all(Object.entries({ mushrooms, pail, climb, bridge, seed, hut }).filter(([n]) => on(n)).map(([, f]) => both(f)));
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
