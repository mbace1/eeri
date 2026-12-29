// EERI: js/raise-events.js, played for real: the house he nails together in 1-1, and the girders on their chains in 1-2.
// `node test/raise.cjs [nails|build|ball|tip|crane|under]`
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
  const { ROOMS } = await import(path.join(ROOT, 'js/rooms.js'));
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
  const J = (r) => JSON.stringify(r), G = 4, defs = (n, t) => ROOMS[n].parts.flat().map((q) => q.event).filter((e) => e && e.type === t);
  const both = async (slug, f) => { for (const still of [false, true]) { const p = await open(slug, still); await f(p, still ? 'standing still: ' : ''); await p.context().close(); } };
  const X = defs(0, 'Raise')[0].x, [A, B, C] = defs(1, 'Beam');
  // he runs up, jumps on the first one, and keeps holding right as children do
  const nails = async (p, k) => {
    const r = await p.evaluate(([x, G]) => {
      const P = __eeri.player, C = T('Raise'), q = C.nails[0], out = { ys: [], xs: [] }; __eeri.debug.setPos(q.x - 5, G + 0.05); play([], 40); out.arrow = C.arrow.visible; play(['right'], 90, () => P.x > q.x - 3.4); play(['right', 'jump'], 24);
      let d = 0, n = 0; while (q.d < 3 && n++ < 300) { play(['right'], 1); if (q.d !== d) { d = q.d; out.ys.push(+P.y.toFixed(2)); out.xs.push(+Math.abs(P.x - q.x).toFixed(2)); } } out.n = n; out.vy = P.vy; play(['right'], 60); out.away = P.x > q.x + 2; out.parts = C.parts.map((c) => c.state); return out;
    }, [X, G]);
    ok(`${k}one jump, and the nail goes bang, bang, bang`, r.ys.length === 3 && r.n < 160, J(r)); ok(`${k}…a third of the way each time`, r.ys[0] > r.ys[1] + 0.3 && r.ys[1] > r.ys[2] + 0.3, J(r)); ok(`${k}…and then it lets him go`, r.away, J(r)); ok(`${k}an arrow showed him where, and the wall is on its way`, r.arrow && r.parts[0] === 'down' && r.parts[1] === 'wait', J(r));
  };
  const build = async (p, k) => {
    const r = await p.evaluate(([x, G]) => {
      const P = __eeri.player, C = T('Raise'), out = { seq: [] }, on = (q) => { __eeri.debug.setPos(q.x - 0.4, G + 4); play([], 240, () => { S(); return q.d > 2; }); play([], 60, () => { S(); return P.grounded; }); }; const S = () => { const s = C.parts.map((c) => c.state[0]).join(''); if (s !== out.seq[out.seq.length - 1]) out.seq.push(s); };
      play([], 30); out.dark = C.home; S(); on(C.nails[2]); on(C.nails[0]); on(C.nails[1]); play([], 700, () => { S(); return C.home; });
      out.lost = P.y; play([], 240); out.d = C.debug(); out.off = C.parts.map((c) => c.y); play([], 600); out.rigs = C.parts.filter((c) => c.rig.visible).length; out.flags = C.flags.every((f) => f.scale.x > 0.95); out.arrow = C.arrow.visible; play([], 60 * 8); out.waves = C.folk.some((f) => f.p.now === 2 || f.p.up > 0.02); return out;
    }, [X, G]);
    ok(`${k}all three in, quickly and in any order: the wall, then the roof, then the chimney`, /^www dww (sww )?sdw (ssw )?ssd sss$/.test(r.seq.join(' ')), J(r)); ok(`${k}…every piece where it belongs, and the crane gone up again`, r.off.every((y) => y === 0) && r.rigs === 0, J(r));
    ok(`${k}…and then somebody lives there`, r.dark === 0 && r.d.folk === 3 && r.flags && !r.arrow, J(r)); ok(`${k}they go on waving`, r.waves, J(r)); ok(`${k}nothing fell on him`, r.lost >= G, J(r));
  };
  // the tennis ball knocks one in too, and whoever does not care for it walks by
  const ball = async (p, k) => {
    const r = await p.evaluate(([x, G]) => {
      const P = __eeri.player, C = T('Raise'), out = {}; __eeri.debug.setPos(x - 6.8, G + 0.05); play([], 40); play(['right'], 6); play(['action'], 4); play([], 90); out.hits = C.hits;
      __eeri.debug.setPos(x - 6, G + 0.05); play([], 20); const h = C.hits; play(['right'], 260, () => P.x > x + 7); out.by = P.x > x + 7 && C.hits === h; return out;
    }, [X, G]);
    ok(`${k}he can walk past all of it`, r.by, J(r)); ok(`${k}…and the tennis ball bangs one in for him, a bit`, r.hits === 1, J(r));
  };
  const tip = async (p, k) => {
    const r = await p.evaluate(([x, y]) => {
      const P = __eeri.player, C = T('Beam', x), out = {}, at = (dx) => { __eeri.debug.setPos(x + dx, y + 0.6); play([], 110); return [+C.a.toFixed(3), +(P.y - y).toFixed(2), P.grounded, Math.abs(P.y - C.top(P.x)) < 0.03]; };
      out.mid = at(0); out.right = at(2); out.left = at(-2); __eeri.debug.setPos(x - 6, 4.1); play([], 200); out.rest = C.a; out.lands = C.lands; return out;
    }, [A.x, A.y]);
    ok(`${k}in the middle the girder hangs level`, Math.abs(r.mid[0]) < 0.03 && r.mid[2], J(r)); ok(`${k}out on the end of it, down that end goes, and he stays on`, r.right[0] < -0.08 && r.left[0] > 0.08 && r.right[1] < -0.1 && r.left[1] < -0.1 && r.right[3] && r.left[3], J(r)); ok(`${k}…and it swings back when he has gone`, Math.abs(r.rest) < 0.04, J(r));
  };
  // up all three on foot, and the ride
  const crane = async (p, k) => {
    const r = await p.evaluate(([a, b, c, to, G]) => {
      const P = __eeri.player, C = T('Beam', c), out = { on: [] }; __eeri.debug.setPos(a - 5.4, G + 1.1); play([], 30);
      const hop = (x0, t) => { play(['right'], 120, () => P.x > x0 || !P.grounded); play(['right', 'jump'], 60, () => P.vy < 0); play(['right'], 90, () => P.grounded); out.on.push(P.carrier === T('Beam', t).deck); };
      hop(a - 3.7, a); play([], 30); hop(a + 1.7, b); play([], 30); hop(b + 1.7, c); let gap = 0, up = 0, n = 0; while (C.state !== 'there' && n++ < 900) { play([], 1); gap = Math.max(gap, Math.abs(P.x - C.x)); up = Math.max(up, P.y); } Object.assign(out, { gap, up, n, at: [+P.x.toFixed(2), +P.y.toFixed(2)], still: P.carrier === C.deck });
      play([], 200); out.waits = C.state; play(['left'], 60); play([], 60); out.down = P.y; play([], 60 * 12); out.home = [C.state, +C.x.toFixed(2)]; return out;
    }, [A.x, B.x, C.x, C.to, G]);
    ok(`${k}three hops, and he is on the last of them`, r.on.every(Boolean), J(r)); ok(`${k}…it takes him over the top and down, and he does not slide off`, r.still && r.gap < 2.6 && r.up > C.y + 0.5 && Math.abs(r.at[1] - C.to[1]) < 0.5 && r.n < 420, J(r)); ok(`${k}…it waits for him to get off, and goes back for the next`, r.waits === 'there' && r.down === G && r.home[0] === 'wait' && r.home[1] === C.x, J(r));
  };
  const under = async (p, k) => {
    const r = await p.evaluate(([a, end, G]) => { const P = __eeri.player; __eeri.debug.setPos(a - 2.4, G + 0.05); play([], 20); play(['right'], 900, () => P.x > end); return { x: P.x, y: P.y }; }, [A.x, C.to[0] + 3, G]);
    ok(`${k}there is floor all the way under them`, r.x > C.to[0] + 3 && r.y === G, J(r));
  };
  for (const [n, slug, f] of [['nails', 'eeri-1-1', nails], ['build', 'eeri-1-1', build], ['ball', 'eeri-1-1', ball], ['tip', 'eeri-1-2', tip], ['crane', 'eeri-1-2', crane], ['under', 'eeri-1-2', under]]) if (on(n)) await both(slug, f);
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
