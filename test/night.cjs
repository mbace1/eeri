// EERI: js/night-events.js, played for real: the lanterns, the clock, the moon and the kiosk.
// `node test/night.cjs [lanterns|clock|moon|kiosk]`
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
  const { ROOMS } = await import(path.join(ROOT, 'js/rooms.js')), { WORLD34_ROOMS } = await import(path.join(ROOT, 'js/world34-rooms.js'));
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
  const J = (r) => JSON.stringify(r), G = 4, where = (type) => WORLD34_ROOMS.flatMap((r, i) => r.parts.flat().map((q) => q.event).filter((e) => e?.type === type).map((e) => [`eeri-night-${i - 2}`, e]));
  const both = (f) => async (type) => { for (const [slug, d] of where(type)) for (const still of [false, true]) { const p = await open(slug, still); await f(p, d, `${slug}${still ? ', standing still' : ''}: `, still); await p.context().close(); } };
  // as a small child does it: right held down, and jump whenever there is something under him. Then with care, one at a time
  const lanterns = both(async (p, d, k) => {
    const r = await p.evaluate(([list, from]) => {
      const P = __eeri.player, L = __eeri.debug.siteEvents().find((e) => e.constructor.name === 'Lanterns' && e.def.from === from), out = {}, end = list.at(-1)[0], up = () => { __eeri.debug.setPos(list[0][0], list[0][1] + 1); play([], 40); };
      const run = (hold, rest) => { up(); let fell = 0, hops = 0; while (hops < 14 && P.x < end - 1.2) { play(['right', 'jump'], hold); play(['right'], 90, () => P.grounded); hops++; if (P.y < 5 && P.x < end) fell++; play([], rest); } return fell; };
      out.held = [run(30, 0), run(30, 8), run(14, 0)]; up(); out.first = P.carrier === L.list[0].d; const n0 = L.n; out.missed = 0;
      for (let n = 1; n < list.length; n++) { const x = list[n][0]; play(['jump', 'right'], 9); for (let i = 0; i < 80 && !P.grounded; i++) play(P.x + P.vx * 0.16 < x ? ['right'] : P.x + P.vx * 0.16 > x + 0.3 ? ['left'] : [], 1); play([], 14); if (P.carrier !== L.list[n].d) { out.missed++; __eeri.debug.setPos(x, list[n][1] + 1); play([], 40); } }
      out.lit = L.lit; out.sung = L.n - n0; return out;
    }, [d.list, d.from]);
    ok(`${k}right held down and jump, and he is over all of them without falling off`, r.held.every((q) => q === 0), J(r)); ok(`${k}…with care he lands on every one, and it lights up`, r.first && r.missed === 0 && r.lit === d.list.length, J(r)); ok(`${k}…and each landing is one note of the song`, r.sung === d.list.length - 1, J(r));
  });
  const clock = both(async (p, d, k) => {
    const r = await p.evaluate(([x, G]) => {
      const P = __eeri.player, C = T('Clock'), out = {}; __eeri.debug.setPos(x - 5, G + 0.05); play([], 30); play(['right'], 200, () => P.x > x - 0.1); play([], 30, () => Math.abs(P.vx) < 0.1);
      // he stands under it and jumps when there is something there to jump on
      out.on = play([], 600, () => C.hands.some((q) => q.at === 6) && !C.u && C.wait > 0.7); play(['jump'], 20); play([], 60, () => P.grounded); out.aboard = C.hands.findIndex((q) => P.carrier === q.d); const q = C.hands[out.aboard]; let high = 0, lost = 0;
      out.up = play([], 700, () => { high = Math.max(high, P.y); if (P.carrier !== q?.d) lost++; return C.rings > 0; }); Object.assign(out, { high, lost, at: q?.at }); play([], 10); out.top = P.y;
      out.off = play([], 200, () => q?.at === 2); play(['right', 'jump'], 34); play(['right'], 60, () => P.grounded); out.land = [+P.x.toFixed(1), +P.y.toFixed(1)]; return out;
    }, [d.x, G]);
    ok(`${k}he can jump on at the bottom`, r.aboard >= 0, J(r)); ok(`${k}…and it lifts him to the bell, and never drops him`, r.lost === 0 && r.at === 0 && r.top > 11 && r.up < 520, J(r)); ok(`${k}…and off at the side, on the shelf`, r.land[0] > d.x + 4 && r.land[1] === 10, J(r));
  });
  const moon = both(async (p, d, k) => {
    const r = await p.evaluate(([x0, x1, G]) => {
      const P = __eeri.player, m = T('Moon'), out = {}, ride = (keys, hop) => { __eeri.debug.setPos(x0 - 3, G + 0.05); play([], 60 * 12, () => m.state === 'wait'); play([], 20); const n0 = m.notes; play(['right'], 120, () => P.cart === m); const on = P.cart === m; play([], 40); const cue = document.getElementById('hint').textContent; let hi = 0, i = 0, n = 0; while (m.state === 'ride' && n < 1200) { n += play([...keys, ...(hop && i++ % 6 === 0 ? ['jump'] : [])], 8, () => m.state !== 'ride'); hi = Math.max(hi, P.y); } play([], 60); return { on, cue, n, hi: +hi.toFixed(1), stars: m.notes - n0, at: [+P.x.toFixed(1), +P.y.toFixed(1)], cart: !!P.cart }; };
      out.idle = ride([], false); out.hops = ride(['right'], true); out.all = m.notes; __eeri.debug.setPos(x0 + 8, G + 0.05); play([], 60 * 12, () => m.state === 'wait'); out.home = [m.state, m.x]; return out;
    }, [d.x0, d.x1, G]);
    ok(`${k}he climbs in and it takes him over, all by itself`, r.idle.on && !r.idle.cart && r.idle.n > 300 && r.idle.n < 800 && r.idle.at[0] > d.x1 && r.idle.at[1] === G && r.idle.hi > G + 5, J(r)); ok(`${k}…past stars that light up as he goes`, r.idle.stars >= 8 && r.idle.stars < 14, J(r));
    ok(`${k}…a picture says to hop, and hopping gets him the high ones`, /TÄHTIIN|STARS/.test(r.idle.cue) && r.hops.stars >= 2 && r.hops.hi > r.idle.hi + 1, J(r)); ok(`${k}…and it goes back to where it was`, r.home[0] === 'wait' && r.home[1] === d.x0, J(r));
  });
  const kiosk = both(async (p, d, k) => {
    const r = await p.evaluate(([x, G]) => { const P = __eeri.player, K = T('Kiosk'), out = {}; __eeri.debug.setPos(x - 9, G + 0.05); play([], 30); out.shut = K.open; play(['right'], 200, () => P.x > x - 1); play([], 70); out.one = K.eaten; play([], 90); out.still = K.eaten; play(['jump'], 14); play([], 70); out.two = K.eaten; out.open = K.open; return out; }, [d.x, G]);
    ok(`${k}its lamps come on, and there is a bun for him`, r.shut === 0 && r.open > 1 && r.one === 1, J(r)); ok(`${k}…and one more for a hop`, r.still === 1 && r.two === 2, J(r));
  });
  ok('all of it is somewhere', ['Lanterns', 'Clock', 'Moon', 'Kiosk'].every((t) => where(t).length), J(where('Clock').length)); await Promise.all([on('lanterns') && lanterns('Lanterns'), on('clock') && clock('Clock'), on('moon') && moon('Moon'), on('kiosk') && kiosk('Kiosk')]);
  ok('no page errors', !errs.length, errs[0]); console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
