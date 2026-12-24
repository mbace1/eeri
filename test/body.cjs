// HIS BODY — is he one size, do his hands hold the ladder, does he stop where you
// let go? The real Player and the real rig, stepped by hand, so it does not care
// how fast this machine draws. node test/body.cjs (about half a minute)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
let pass = 0, fail = 0;
const ok = (n, c, d) => { c ? pass++ : fail++; console.log(`${c ? '  ok  ' : '  FAIL'} ${n}${c ? '' : '  ' + (d ?? '')}`); };

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/?skip#eeri-1-2`);
  await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 90000 });
  const r = await p.evaluate(() => {
    const E = window.__eeri, P = E.player, k = P.kid, c = k.clips, B = c.limbs.b, V = P.kid.group.position.constructor, out = {};
    const step = P.update.bind(P); P.update = () => {};          // the game loop draws; this moves
    const I = { d: {}, down: {}, ax: 0, axis() { return this.ax; }, take(n) { const v = this.d[n]; this.d[n] = 0; return v; } };
    const go = (n, f) => { for (let i = 0; i < n; i++) { step(1 / 60, I); f?.(); } };
    const at = (n) => new V().setFromMatrixPosition(B[n].matrixWorld);
    const head = () => { k.group.updateMatrixWorld(true); return at('head_end').distanceTo(at('Head')); };
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    // ---- one size
    P.x = 4; P.y = 4; P.vx = P.vy = 0; P.mercyT = 0; go(30);
    I.ax = 1; const run = [], air = []; go(22); go(16, () => run.push(head()));
    I.d.jump = 1; I.down.jump = true; go(4); let top = 0, up = 0;
    for (let i = 0; i < 60 && !P.grounded; i++) { step(1 / 60, I); air.push(head()); if (P.vy > 6) { up = Math.max(up, at('LeftHand').y - at('neck').y, at('RightHand').y - at('neck').y); } top = Math.max(top, P.y); }
    out.size = mean(air) / mean(run); out.up = up; I.down.jump = false; I.ax = 0; go(20);
    // ---- hands on rungs
    const L = P.level.def.ladders[0]; P.x = L.c + 0.5 + 0.75; P.y = 4; P.vx = P.vy = 0; go(5);
    I.down.up = true; go(30); out.grab = P.climbing; const held = []; let last = {};
    go(24, () => { k.group.updateMatrixWorld(true); for (const h of ['LeftHand', 'RightHand']) { const y = at(h).y; if (last[h] !== undefined && Math.abs(y - last[h]) < 0.012) held.push(Math.abs(((y - 0.2) / 0.5) - Math.round((y - 0.2) / 0.5)) * 0.5); last[h] = y; } });
    out.held = held.length; out.off = Math.max(...held, 0);
    I.down.up = false; go(12); const still = [at('LeftHand').y, P.y]; go(20); k.group.updateMatrixWorld(true);
    out.still = Math.abs(at('LeftHand').y - still[0]) + Math.abs(P.y - still[1]); out.on = P.climbing;
    // ---- both feet, and where he stops: a bare shelf, 10..20
    const lv = P.level, keep = lv.solidCell; lv.solidCell = (cx, cy) => cy < 4 && cx >= 10 && cx <= 20;
    const stand = (x) => { P.climbing = false; P.x = x; P.y = 4; P.vx = P.vy = 0; I.ax = 0; I.down = {}; go(6); return P.grounded && Math.abs(P.y - 4) < 0.01; };
    out.edges = [stand(9.8), stand(21.2), stand(9.6), stand(21.4)];
    stand(12); I.ax = 1; go(30); let x = P.x; I.ax = 0; go(30); out.stop = P.x - x;
    stand(12); I.ax = 1; go(20); I.d.jump = 1; I.down.jump = true; go(1); x = P.x; I.ax = 0; for (let i = 0; i < 70 && (!P.grounded || P.vy > 0); i++) step(1 / 60, I); out.letgo = P.x - x;
    lv.solidCell = keep;
    return out;
  });
  ok('he is the same size in the air as he is running', Math.abs(r.size - 1) < 0.06, r.size);
  ok('and one arm goes up when he jumps', r.up > 0.05, r.up);
  ok('three quarters of a tile from a ladder, up still takes hold of it', r.grab, r.grab);
  ok('his hands hold real rungs', r.held > 8 && r.off < 0.09, `${r.held} held, worst ${r.off}`);
  ok('and stop when he stops', r.on && r.still < 0.02, r.still);
  ok('either foot on a ledge holds him up', r.edges[0] && r.edges[1], JSON.stringify(r.edges));
  ok('…and neither foot does not', !r.edges[2] && !r.edges[3], JSON.stringify(r.edges));
  ok('he stops within half a tile', r.stop < 0.5, r.stop);
  ok('let go in the air and he comes down within two tiles', r.letgo < 2, r.letgo);
  // ---- B beside the machine, in the middle of a hop
  const q = await b.newPage({ viewport: { width: 480, height: 270 } });
  await q.goto(`http://localhost:${srv.address().port}/?skip#eeri-1-1`);
  await q.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.debug.excPos(), null, { timeout: 90000 });
  await q.evaluate(() => { const E = window.__eeri; E.debug.setPos(E.debug.excPos().x - 1.2, E.debug.excPos().y + 1.6); E.player.vy = 3; E.debug.press('action'); E.debug.release('action'); });
  ok('B beside the machine climbs in, even in the air', await q.waitForFunction(() => /mounting|riding/.test(window.__eeri.mode()), null, { timeout: 15000 }).then(() => true).catch(() => false));
  ok('no page errors', !errs.length, errs[0]);
  console.log(`\n${pass} passed, ${fail} failed`);
  await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
