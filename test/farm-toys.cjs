// EERI: js/works-events.js, played for real: the farm's hay, tyre and well, and the sawmill at work.
// `node test/farm-toys.cjs [hay|swing|well|mill]`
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
  const from = (f) => import(path.join(ROOT, 'js', f)), { WORLD5_ROOMS: R } = await from('world5-rooms.js'), { SWING, HAY } = await from('works-parts.js');
  await new Promise((r) => srv.listen(0, r));
  const b = await chromium.launch(), errs = [];
  const open = async (slug, still) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => {
    const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window); let at = null, Q = [];
    performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f));
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) real.apply(this, a); }; }
    window.own = () => { at = now(); };
    window.play = (keys, frames, until) => { const D = window.__eeri.debug; keys.forEach((k) => D.press(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D.release(k)); return n; };
  });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slug}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 90000 });
    await p.evaluate(() => { window.own(); window.T = (type, x) => __eeri.debug.events().more.find((e) => e.type === type && (x === undefined || Math.abs(e.x - x) < 4)); }); await p.waitForTimeout(250); return p;
  };
  const where = (type) => R.flatMap((r, i) => r.parts.flat().map((q) => q.event).filter((e) => e?.type === type).map((e) => [`eeri-farm-${i + 1}`, e, r.parts.flat()]));

  const hay = async () => { for (const [slug, d] of where('Hay')) {
    const p = await open(slug), r = await p.evaluate(([x, cy, top]) => {
      const E = __eeri, P = E.player, out = { tops: [] }, H = () => T('Hay', x);
      // up on it, and again, and again: he goes higher each time, and no higher than the third
      E.debug.setPos(x, cy + top + 1.2); let up = 0; play([], 700, () => { if (H().bounced > out.tops.length + 1) { out.tops.push(+(up - cy).toFixed(2)); up = 0; } up = Math.max(up, P.y); return out.tops.length >= 4; }); out.best = H().best; out.x = Math.abs(P.x - x);
      // off it, and it starts again
      E.debug.setPos(x + 6, 4.05); play([], 60, () => P.grounded); E.debug.setPos(x, cy + top + 1.2); const n = H().bounced; play([], 60, () => H().bounced > n); up = 0; play([], 240, () => { up = Math.max(up, P.y); return H().bounced > n + 1; }); out.again = +(up - cy).toFixed(2);
      // past it on foot: it is only something to walk behind
      if (cy === 4) { E.debug.setPos(x - 4, 4.05); play([], 40); const m = H().bounced; play(['right'], 200, () => P.x > x + 3); out.past = P.x > x + 3 && H().bounced === m && P.y < 4.3; } else out.past = true;
      return out;
    }, [d.x, d.cy, HAY.top]), J = JSON.stringify(r), [a, c, e, f] = r.tops;
    ok(`${slug}: the hay throws him ${r.tops.slice(0, 3).join(', ')} up`, a > 3 && c > a + 1 && e > c + 1.2, J); ok(`${slug}: …and no higher after that, straight up`, Math.abs(f - e) < 0.4 && r.x < 0.3, J);
    ok(`${slug}: …once he has been on the ground, it starts again`, Math.abs(r.again - a) < 0.3, J); ok(`${slug}: …and he can walk past it`, r.past, J); await p.context().close();
  } };

  const swing = async () => { for (const [slug, d] of where('Swing')) for (const still of [false, true]) {
    const p = await open(slug, still), n = `${slug}${still ? ' (reduced motion)' : ''}: `, r = await p.evaluate(([c0, c1, x]) => {
      const E = __eeri, P = E.player, S = () => T('Swing', x), out = {}, far = c1 + 1;
      const at = (side) => () => (side < 0 ? S().x < x - 2.9 : S().x > x + 2.9), go = (side) => { play([], 400, () => !at(side)()); play([], 400, at(side)); const k = side < 0 ? 'right' : 'left'; play([k, 'jump'], 60, () => S().on || P.y < 3); play([], 20); return S().on; };
      E.debug.setPos(c0 - 1.3, 4.05); play([], 30); out.lip = P.grounded; let lo = 999, hi = 0, stay = 0; for (let i = 0; i < 280; i++) { play([], 1); lo = Math.min(lo, S().x); hi = Math.max(hi, S().x); if (S().x < x - 3) stay++; } out.reach = [+(lo - c0).toFixed(2), +(far - hi).toFixed(2)]; out.rest = +(stay / 60).toFixed(2);
      out.on = go(-1); let off = 0; play([], 400, () => { off = Math.max(off, Math.abs(P.x - S().x)); return at(1)(); }); out.off = +off.toFixed(2); out.held = S().on && P.y > 4.4; play([], 300); out.keeps = S().on; play(['right'], 300, () => !S().on); play([], 40); out.over = +P.x.toFixed(2);
      E.debug.setPos(c0 - 1.3, 4.05); play([], 30); out.two = go(-1); play([], 400, at(1)); play(['jump'], 4);
      play(['right'], 90, () => P.grounded && !S().on && P.x > far); play([], 30); out.ok = out.over > far - 0.2 && out.two && P.x > far && Math.abs(P.y - 4) < 0.1;
      E.debug.setPos(far + 1.3, 4.05); play([], 30); out.back = go(1); play([], 400, at(-1)); play(['left'], 90, () => P.grounded && !S().on && P.x < c0); play([], 20); out.home = P.x < c0 && Math.abs(P.y - 4) < 0.1;
      // the jump button and nothing else, at either end: out on the side he is at
      out.bare = [-1, 1].map((side) => { E.debug.setPos(side < 0 ? c0 - 1.3 : far + 1.3, 4.05); play([], 30); const in_ = go(side); play([], 40); play([], 400, at(side)); play([], 8); play(['jump'], 3); play([], 90, () => P.grounded && !S().on); return in_ && Math.abs(P.y - 4) < 0.1 && (side < 0 ? P.x < c0 : P.x > far); });
      // in the hole: put back where he came from, and nothing else is lost
      E.debug.setPos(x, 3); play([], 200, () => P.y >= 4 && P.grounded && (P.x < c0 || P.x > far)); play([], 30); out.missed = P.y >= 3.95 && P.x < c0 && P.x > c0 - 4; return out;
    }, [d.c0, d.c1, d.x]), J = JSON.stringify(r);
    ok(n + 'the tyre comes to both sides, and waits there', r.reach.every((v) => v < 0.4) && r.rest > 0.6, J); ok(n + 'he hops in, and it keeps him', r.on && r.held && r.off < 0.1 && r.keeps, J);
    ok(n + 'he hops out on the other side', r.ok, J); ok(n + '…and back again', r.back && r.home, J); ok(n + 'the jump button alone, at either end, lets him out on that side', r.bare.every(Boolean), J);
    ok(n + 'missing it puts him back on the edge', r.missed, J); await p.context().close();
  } };

  const well = async () => { for (const [slug, d] of where('Well')) {
    const p = await open(slug), r = await p.evaluate(([c0, c1, x]) => {
      const E = __eeri, P = E.player, W = () => T('Well', x), out = {}; let low = 9;
      E.debug.setPos(c0 - 3, 4.05); play([], 20); play(['right'], 200, () => { low = Math.min(low, P.y); return P.x > c0 + 4; }); out.over = low > 3.9 && W().trips === 0;
      E.debug.setPos(x, 4.1); play([], 20); out.stand = P.grounded; let gap = 0; out.down = play([], 260, () => { if (W().go) gap = Math.max(gap, Math.abs(P.y - W().y)); return W().y === 1; }); out.with = gap < 0.02 && Math.abs(P.y - 1) < 0.05;
      play([], 90); out.waits = W().y === 1;                             // it does not go up and down under him
      play(['right'], 300, () => P.x > c0 + 4); out.walk = P.x > c0 + 4 && Math.abs(P.y - 1) < 0.1;
      out.outs = play(['right'], 700, () => P.grounded && P.y > 3.9 && P.x > c1 + 1) < 700; if (!out.outs) { play([], 60); out.stuck = [P.x, P.y]; }
      play([], 200); out.home = W().y === 4;
      // with one foot over the edge of it, on either side: it takes him all the same, down and up
      out.edge = [c0 + 0.1, c0 + 1.9].map((q) => { E.debug.setPos(c0 - 3, 4.05); play([], 20); play([], 400, () => W().y === 4 && !W().go); E.debug.setPos(q, 4.1); play([], 300, () => W().y === 1); const dn = P.y; play([], 20); play(['right'], 60, () => P.x > c0 + 2.6); play([], 20); play(['left'], 60, () => P.x < c0 + 1.95); let jolt = 0; play([], 260, () => { if (W().go) jolt = Math.max(jolt, Math.abs(P.y - W().y)); return W().y === 4; }); return [+dn.toFixed(2), +P.y.toFixed(2), +jolt.toFixed(2)]; });
      // …and the other way out: down, off it, on it again
      E.debug.setPos(x, 4.1); play([], 260, () => W().y === 1); play(['right'], 60, () => P.x > c0 + 2.6); play([], 20); play(['left'], 60, () => P.x < x + 0.2); play([], 260, () => W().y === 4); out.up = Math.abs(P.y - 4) < 0.1 && W().y === 4;
      return out;
    }, [d.c0, d.c1, d.x]), J = JSON.stringify(r);
    ok(`${slug}: run over the well, and it is only a floor`, r.over, J); ok(`${slug}: stand still in the bucket, and it takes him down (${(r.down / 60).toFixed(1)} s)`, r.stand && r.with && r.down < 160, J);
    ok(`${slug}: …with one foot over the edge as well, down and up`, r.edge.every(([a, b, j]) => Math.abs(a - 1) < 0.05 && Math.abs(b - 4) < 0.05 && j < 0.05), J);
    ok(`${slug}: it waits down there`, r.waits && r.walk, J); ok(`${slug}: the hay throws him out at the other end`, r.outs, J); ok(`${slug}: the bucket goes home without him`, r.home, J); ok(`${slug}: …or takes him up again`, r.up, J); await p.context().close();
  } };
  const mill = async () => { const { WORLD34_ROOMS: F } = await from('world34-rooms.js'); for (const still of [false, true]) {
    const parts = F[2].parts.flat().map((q) => q.event).filter(Boolean), xs = parts.filter((e) => e.type === 'Works').map((e) => e.x), lid = parts.filter((e) => e.type === 'spout').at(-1), n = `the sawmill${still ? ' (reduced motion)' : ''}: `;
    const p = await open('eeri-forest-3', still), r = await p.evaluate(([xs, lid]) => {
      const E = __eeri, P = E.player, W = (k) => T('Works', xs[k]), out = { far: [], near: [], n: [] }; E.debug.robotsLive().length = 0;
      E.debug.setPos(120, 4.05); play([], 60); out.far = xs.map((x, k) => W(k).run); out.t0 = xs.map((x, k) => W(k).t); play([], 60); out.t1 = xs.map((x, k) => W(k).t);
      for (const k in xs) { E.debug.setPos(xs[k] - 3, 4.05); play([], 150); out.near.push(W(k).run); }
      // one log, all the way through: whole, then not, then a board more
      E.debug.setPos(xs[0] - 3, 4.05); play([], 60); let cut = 0, was = W(0).whole; for (let i = 0; i < 700; i++) { play([], 1); const w = W(0); if (was && !w.whole) cut++; was = w.whole; if (!out.n.includes(w.n)) out.n.push(w.n); } out.cut = cut;
      // in front of all of it, and it is only something to look at
      E.debug.setPos(xs[0] - 4, 4.05); play([], 30); let hi = 0; out.walk = play(['right'], 500, () => { hi = Math.max(hi, P.y); return P.x > xs[2] + 3; }) < 500 && hi < 4.1; out.hi = [P.x, hi];
      E.debug.setPos(lid.x, lid.cy + 0.4); play([], 400, () => P.y > lid.to - 0.1); out.top = +P.y.toFixed(2); play(['right'], 60, () => P.x > lid.x + 3); play([], 40); out.beam = P.grounded && P.y > lid.to - 0.1; return out;
    }, [xs, { x: lid.x, cy: lid.cy, to: lid.to }]), J = JSON.stringify(r);
    ok(n + 'nothing runs while he is far away', xs.length === 3 && r.far.every((v) => v < 0.02) && `${r.t0}` === `${r.t1}`, J);
    ok(n + (still ? 'and here nothing runs at all' : 'all three run when he comes'), still ? r.near.every((v) => v >= 0) && r.cut === 0 : r.near.every((v) => v > 0.8), J);
    if (!still) ok(n + 'a log goes in whole, comes out in two, and the boards pile up', r.cut >= 2 && r.n.length >= 2, J);
    ok(n + 'he walks past the blades, and nothing happens to him', r.walk, J); ok(n + 'the chips blow him up to the beam', r.beam, J); await p.context().close();
  } };
  await Promise.all([on('mill') && mill(), on('hay') && hay(), on('swing') && swing(), on('well') && well()]);
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
