// EERI: ADE, the second player (js/mate.js), with two pretend controllers on a stepped clock.
//   node test/mate.cjs [group …]        groups: pads, drive, lift, crane, ends, rides, holes, boat, night, things
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + (typeof more === 'string' ? more : JSON.stringify(more))}`); };
const asked = new Map();
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0]; asked.set(f, (asked.get(f) || 0) + 1); fs.readFile(path.join(ROOT, decodeURIComponent(f).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b); }); });

const G = {
  async pads(open) {
    const p = await open(0, false);
    let r = await p.evaluate(() => { play([], [], 60); const E = __eeri; return { m: E.debug.mate(), also: E.debug.also(), ready: E.debug.mateReady() }; });
    ok('a second controller lying on the table brings nobody', !r.m && !r.also && !r.ready && !asked.get('/assets/3d/ade_v1.glb'), r);
    r = await p.evaluate(async () => { for (let n = 0; n < 40; n++) { hold(0, 0, n % 20 < 10); hold(1, 0, n % 20 < 10); play([], [], 1); } hold(0, 0, false); hold(1, 0, false); await new Promise((q) => setTimeout(q, 600)); play([], [], 20); return __eeri.debug.mateReady(); });
    ok('one controller that is listed twice is still one child', !r);
    await p.evaluate(() => { hold(1, 0, true); play([], [], 8); hold(1, 0, false); });
    r = await p.waitForFunction(() => __eeri.debug.mateReady(), null, { timeout: 30000, polling: 100 }).then(() => 1, () => 0); ok('a press on the second one, and Ade is made', r);
    r = await p.evaluate(() => { const out = {}; play([], [], 3); out.fly = M()?.fly; out.n = play([], [], 420, () => M() && !M().fly && M().player.grounded); out.d = Math.abs(M().x - P().x); return out; });
    ok('she comes down on her balloon, next to him', r.fly && r.n < 400 && r.d < 2, r);
    r = await p.evaluate(() => { const on = M().badges, seen = []; for (let i = 0; i < 40; i++) { play([], [], 1); seen.push(M().player.kid.group.visible); } const n = play([], [], 400, () => !M().badges.some(Boolean)); return { on, seen: seen.every(Boolean), n }; });
    ok('…with a face over each of them, that goes again, and she does not blink', r.on.every(Boolean) && r.seen && r.n < 200, r);
    r = await p.evaluate(() => { const a = [P().x, M().x]; play([], ['right'], 25); const b = [P().x, M().x]; play([], [], 20); const c = [P().x, M().x]; play(['right'], [], 25); return [a, b, c, [P().x, M().x]]; });
    ok('her controller moves her and only her', Math.abs(r[1][0] - r[0][0]) < 0.02 && r[1][1] > r[0][1] + 1, r);
    ok('…and his moves him and only him', r[3][0] > r[2][0] + 1 && Math.abs(r[3][1] - r[2][1]) < 0.05, r);
    r = await p.evaluate(() => { const y = [P().y, M().y]; let him = 0, her = 0; play([], ['jump'], 14, () => { her = Math.max(her, M().y - y[1]); him = Math.max(him, P().y - y[0]); }); play([], [], 60); return [him, her]; });
    ok('she jumps, he does not', r[1] > 1 && r[0] < 0.05, r);
    r = await p.evaluate(() => { const L = __eeri.level; let c = 5; if (!L.def.pits.length) return { pits: L.def.pits }; while (c < L.w && L.groundTop(c + 0.5, 12) >= 0.9) c++; let e = c; while (e < L.w && L.groundTop(e + 0.5, 12) < 0.9) e++; D().setPos(c - 3, 9, true); settle(); const x = P().x; beside(M().player, (c + e) / 2, 3); let f = false; play([], [], 90, () => (f = M().fly)); const n = play([], [], 500, () => !M().fly && M().player.grounded); return { f, n, d: Math.abs(M().x - P().x), y: M().y - P().y, moved: Math.abs(P().x - x), hole: [c, e], pits: L.def.pits }; });
    ok('down a hole: the balloon has her, and she lands by him', r.f && r.n < 420 && r.d < 2 && Math.abs(r.y) < 1.3 && r.moved < 0.01, r);
    r = await p.evaluate(() => { D().setPos(20, 6, true); play([], [], 40); const x = P().x; const n = play([], [], 600, () => !M().fly && M().player.grounded && Math.abs(M().x - P().x) < 2); return { n, moved: Math.abs(P().x - x) }; });
    ok('left behind, she is with him again inside six seconds, and he never moved', r.n < 360 && r.moved < 0.01, r);
    r = await p.evaluate(() => { const out = []; for (const k of [0, 1]) { hold(k, 9, true); play([], [], 2); hold(k, 9, false); play([], [], 2); out.push(open()); hold(k, 9, true); play([], [], 2); hold(k, 9, false); play([], [], 2); out.push(open()); } const y = [P().y, M().y]; play([], [], 10); return { out, jump: [P().y - y[0], M().y - y[1]] }; });
    ok('either of them can open the menu and shut it', JSON.stringify(r.out) === '[true,false,true,false]' && r.jump.every((q) => Math.abs(q) < 0.05), r);
    r = await p.evaluate(() => { PADS[1] = null; play([], [], 10); const f = M()?.fly; const n = play([], [], 400, () => !M()); const gone = !M(); PADS[1] = pad(1); play([], [], 20); const quiet = !M(); hold(1, 0, true); play([], [], 8); hold(1, 0, false); play([], [], 5); const back = !!M(); play([], [], 420, () => !M().fly); PADS[0] = null; play([], [], 200); return { f, n, gone, quiet, back, x: P().x, mode: __eeri.mode() }; });
    ok('her controller goes and she floats away; it comes back and so does she', r.f && r.gone && r.quiet && r.back && r.mode === 'foot', r);
  },
  // the machine: she gets in, he goes on being himself, and it can always be got back
  async drive(open, room = 0, name = 'the digger') {
    const p = await open(room), at = `${name}: `;
    const inn = () => p.evaluate(() => { const x = __eeri.exc; D().setPos(x.x - 2.2, x.y + 0.1, true); play([], [], 60); settle(); beside(M().player, x.x - 1.6, x.y + 0.1); play([], [], 20); tap(1, 1); const n = play([], [], 200, () => __eeri.mode() === 'riding'); return { n, lead: M().lead, mode: __eeri.mode(), him: P().kid.group.visible }; });
    let r = await inn(); ok(at + 'Ade can get in and drive', r.lead && r.mode === 'riding' && r.him, r);
    r = await p.evaluate(() => { const a = [P().x, __eeri.exc.x]; play([], ['right'], 40); const b = [P().x, __eeri.exc.x]; play([], [], 10); const x = P().x; play(['left'], [], 20); return { a, b, walked: x - P().x, also: D().also() }; });
    ok(at + 'he goes on walking about while she drives', Math.abs(r.b[0] - r.a[0]) < 0.6 && r.walked > 0.6 && r.also, r);
    r = await p.evaluate(() => { const x = __eeri.exc; beside(P(), x.x - 1.8, x.y + 0.1); play([], [], 10); tap(0, 1); const n = play([], [], 700, () => __eeri.mode() === 'foot' && !M().lead); return { n, lead: M().lead, mode: __eeri.mode() }; });
    ok(at + 'he presses the button beside it, and she gets out', !r.lead && r.mode === 'foot', r);
    r = await inn(); const r2 = await p.evaluate(() => { const x = __eeri.exc; P().x = Math.max(2, x.x > 40 ? x.x - 34 : x.x + 34); P().y = 7; const n = play([], [], 900, () => __eeri.mode() === 'foot' && !M().lead); play([], [], 100); return { n, lead: M().lead, mode: __eeri.mode() }; });
    ok(at + 'he goes out of the picture and she sits there: the picture comes back to him', r.lead && !r2.lead && r2.mode === 'foot', [r, r2]);
    r = await inn(); const r3 = await p.evaluate(() => { PADS[1] = null; const n = play([], [], 900, () => !M()); return { n, mode: __eeri.mode(), m: !!M(), x: P().x }; });
    ok(at + 'her controller dies in the cab: out of it, and away', r.lead && r3.mode === 'foot' && !r3.m, [r, r3]);
    await p.evaluate(() => { PADS[1] = pad(1); hold(1, 0, true); play([], [], 8); hold(1, 0, false); play([], [], 420, () => M() && !M().fly && M().player.grounded); });
    r = await inn(); ok(at + '…and she can have it again', r.lead && r.mode === 'riding', r);
  },
  async lift(open) { await G.drive(open, 6, 'the forest one'); },
  async crane(open) { await G.drive(open, 2, 'the third one'); },
  async ends(open) {
    const p = await open(0);
    let r = await p.evaluate(async () => { const f = D().flag().x; D().setPos(f - 9, 9, true); settle(); const x = P().x; beside(M().player, f - 2.5, 9); play([], [], 40); play([], ['right'], 400, () => D().flag().raised); return { x, now: P().x, f, end: D().flag().raised, m: M()?.x }; });
    ok('Ade at the end of the level is the end of the level', r.end && r.now < r.f - 5, r);
    r = await p.evaluate(async () => { for (let n = 0; n < 500 && (n < 5 || D().transitioning()); n++) { play([], [], 2); await new Promise((q) => setTimeout(q, 15)); } const n = play([], [], 500, () => M() && !M().fly && M().player.grounded); return { n, at: location.hash, m: !!M(), d: M() && Math.abs(M().x - P().x), same: M()?.player.level === D().levelObj() }; });
    ok('in the next level both of them are there', /1-2/.test(r.at) && r.m && r.d < 2.2 && r.same, r);
    r = await p.evaluate(async () => { D().goSite(3, true); for (let n = 0; n < 500 && !D().journey(); n++) { play([], [], 2); await new Promise((q) => setTimeout(q, 15)); } play([], [], 30); const f = [...document.querySelectorAll('#line .engine s')]; return { n: f.length, pic: f.every((s) => /ade_v/.test(s.style.backgroundImage)), w: f.map((s) => s.getBoundingClientRect().width) }; });
    ok('on the train map both faces ride the engine', r.n === 2 && r.pic && r.w.every((w) => w > 15), r);
  },
  async rides(open) {
    for (const [room, kind] of [[0, 'Cart'], [6, 'Moose'], [14, 'Horse'], [2, 'Zip'], [13, 'Balloon'], [3, 'Bubble'], [11, 'Moon'], [6, 'Pail'], [6, 'Seed']].filter(([, k]) => !process.env.RIDE || process.env.RIDE === k)) {
      const p = await open(room);
      const r = await p.evaluate((kind) => {
        D().robotsLive().length = 0;      // nobody who bumps him off the spot he is put down on
        const ev = () => D().events().more.find((e) => e.type === kind), out = {}, def = __eeri.level.def.events?.find?.((e) => e.type === kind);
        const E = D().siteEvents ? D().siteEvents().find((e) => e.constructor.name === kind) : null; const d = E.def, x0 = kind === 'Zip' || kind === 'Balloon' || kind === 'Moon' ? d.x0 ?? d.x : d.x, y0 = kind === 'Zip' ? 14 : kind === 'Seed' ? 11.2 : 5;
        const go = (who, far) => {
          D().setPos(x0 - (far ? 14 : 3.2), y0, true); settle(() => E.state === 'wait' && (E.down ?? 1) > 0.9); D().setPos(x0 - (far ? 14 : 3.6), y0, true); beside(M().player, x0 - 3, y0); play([], [], 25);
          const mine = () => (who ? M().player : P()); play(who ? [] : ['right'], who ? ['right'] : [], 110, () => mine().cart); const on = !!mine().cart; play([], [], 3); const both = !!(P().cart && M().player.cart);
          const n = play([], [], 1500, () => !P().cart && !M().player.cart); play([], [], 200, () => P().grounded && (M().fly || M().player.grounded)); return { on, both, n, x: P().x, d: Math.abs(M().x - P().x), mode: __eeri.mode() };
        };
        out.his = go(0); out.hers = go(1); out.alone = go(1, true).on; return out;
      }, kind);
      ok(`${kind}: he starts it and they both go`, r.his.on && r.his.both && r.his.n < 1400 && r.his.d < 6, r);
      ok(`${kind}: she starts it and they both go`, r.hers.on && r.hers.both && r.hers.n < 1400 && r.hers.d < 6, r);
      ok(`${kind}: it does not leave without him`, !r.alone, r); await p.close();
    }
  },
  async holes(open) {
    const p = await open(3);
    for (const [n, him, her] of [['he falls in while she stands on the edge', 1, 0], ['she falls in while he stands on the edge', 0, 1], ['they both fall in', 1, 1]]) {
      const r = await p.evaluate(async ([him, her]) => {
        D().goSite(3); for (let n = 0; n < 400 && (n < 5 || D().transitioning()); n++) { play([], [], 2); await new Promise((q) => setTimeout(q, 15)); }
        const d = D().siteEvents().find((e) => e.constructor.name === 'Fill').def; D().setPos(d.c0 - 2, 4.1, true); settle();
        const put = (p, k, dx) => { p.x = k ? d.c0 + 2 + dx : d.c0 + 0.05; p.y = k ? 2.4 : 4.05; p.vx = p.vy = 0; }; put(M().player, her, 1); play([], [], 2); if (him) { put(P(), 1, 0); play([], [], 30); } play([], [], 30);
        // each of them holds towards the far side, and hops
        const out = (q) => q.y > 3.9 && (q.x > d.c1 + 1 || q.x < d.c0 + 0.3); let n = 0; while (n++ < 60 && !(out(P()) && out(M().player))) play(out(P()) ? [] : ['right', ...(n % 2 ? ['jump'] : [])], out(M().player) ? [] : ['right', ...(n % 2 ? ['jump'] : [])], 20);
        return { n, him: [P().x, P().y], her: [M().x, M().y], fly: M().fly, d: [d.c0, d.c1] };
      }, [him, her]);
      ok(`the trench that fills: ${n}, and everybody gets out`, r.n < 60, r);
    }
  },
  // the harbour (js/harbour-events.js): it waits for whoever is late, and takes them both
  async boat(open) {
    const p = await open(4);
    const r = await p.evaluate(() => {
      const H = D().siteEvents().find((e) => e.constructor.name === 'Harbour'), d = H.def, on = (q) => q.carrier === H.raft, out = {}; D().setPos(d.c0 - 3, 4.1, true); settle();
      // he goes aboard, she takes a while
      play(['right'], [], 200, () => P().x > d.c0 + 1.5); out.him = on(P()); play([], [], 60); out.wait = +(H.raft.x - H.a).toFixed(2); play([], ['right'], 200, () => M().x > d.c0 + 1); play([], [], 20); out.her = on(M().player);
      out.gate = play([], [], 500, () => H.debug().say); const t = H.toots; play([], ['jump'], 12); out.toot = H.toots - t; play([], [], 40); out.deck = [on(P()), on(M().player)];
      out.over = play([], [], 700, () => H.raft.x > H.b - 0.05); out.both = [on(P()), on(M().player)]; out.fly = M().fly; out.soaked = H.soaked;
      out.off = play(['right'], ['right'], 200, () => P().x > d.c1 + 1.5 && M().x > d.c1 + 1.5); out.y = [P().y, M().y]; return out;
    });
    ok('the boat waits for her', r.him && r.wait < 1.2 && r.her, r); ok('…her jump toots as well as his, and the gate opens', r.toot === 1 && r.deck.every(Boolean), r);
    ok('…and it takes them both, under the waterfall and over', r.over < 600 && r.both.every(Boolean) && !r.fly && r.soaked === 2 && r.off < 200 && r.y.every((y) => Math.abs(y - 4) < 0.1), r);
  },
  async night(open) {
    let p = await open(10), r = await p.evaluate(() => {
      const C = D().siteEvents().find((e) => e.constructor.name === 'Clock'), out = {}, at = (k) => C.hands.find((q) => q.at === k); D().setPos(C.x - 5, 4.05, true); settle(); play([], [], 600, () => at(6) && !C.u && C.wait > 0.7);
      // he on the one at the bottom, she on the next one up: two different hands, going round
      const mine = at(6), hers = at(10), q = M().player; P().x = mine.d.x; P().y = mine.d.y + 0.3; P().vx = P().vy = 0; beside(q, hers.d.x, hers.d.y + 0.3); play([], [], 14); out.on = [P().carrier === mine.d, q.carrier === hers.d]; let lost = 0; const k = C.k; out.rung = C.rings;
      play([], [], 700, () => { if (P().carrier !== mine.d || q.carrier !== hers.d) lost++; return C.k >= k + 6; }); Object.assign(out, { lost, turned: C.k - k, rung: C.rings - out.rung, y: [+P().y.toFixed(1), +q.y.toFixed(1)], fly: !!M().fly }); return out;
    });
    ok('the clock carries them both, each on a hand of their own', r.on.every(Boolean) && r.lost === 0 && r.turned === 6 && !r.fly, r); ok('…and the bell rings for the one who gets to the top', r.rung >= 1, r); await p.close();
    p = await open(9); r = await p.evaluate(() => {
      const L = D().siteEvents().find((e) => e.constructor.name === 'Lanterns'), a = L.list[1].d, b = L.list[3].d; D().setPos(a.x - 6, 4.05, true); settle(); const n = L.n; P().x = a.x; P().y = a.y + 0.6; P().vx = P().vy = 0; beside(M().player, b.x, b.y + 0.6); play([], [], 40);
      return { on: [P().carrier === a, M().player.carrier === b], lit: L.lit, notes: L.n - n };
    });
    ok('each of them lights a lantern', r.on.every(Boolean) && r.lit === 2 && r.notes === 2, r); await p.close();
  },
  async things(open) {
    let p = await open(0), r = await p.evaluate(() => {
      const out = {}, b = __eeri.level.def.bolts; const c0 = D().counts().bolts, B = __eeri.level.boltCells.find((q) => q.x > 6 && q.x < 16 && q.y > 5), far = [B.x, B.y];
      out.bolt = [c0]; beside(M().player, far[0], far[1] - 0.6); play([], [], 4); out.bolt.push(D().counts().bolts); play([], [], 300, () => !M().fly && M().player.grounded);
      const R = D().robotsLive().find((q) => !q.dead); if (R) { D().setPos(R.x - 5, R.y + 3, true); settle(); const s = D().stomps(); M().player.x = R.x; M().player.y = R.y + 3; M().player.vy = -2; play([], [], 50, () => D().stomps() > s); out.stomp = D().stomps() - s; }
      return out; });
    ok('she picks up a bolt', r.bolt[1] > r.bolt[0], r); ok('she jumps on a robot', r.stomp > 0, r); await p.close();
    p = await open(12); r = await p.evaluate(() => { const S = D().siteEvents().find((e) => e.constructor.name === 'Sheep'); D().setPos(S.x - 6, 6, true); settle(); const n = S.bounced; M().player.x = S.x; M().player.y = S.top + 2; M().player.vy = 0; let top = 0; play([], [], 60, () => { top = S.bounced > n ? Math.max(top, M().y) : 0; }); return { n: S.bounced - n, top: top - S.top, him: P().y }; });
    ok('the sheep throws up whoever is on it', r.n > 0 && r.top > 1, r); await p.close();
    p = await open(12); r = await p.evaluate(() => { const H = D().siteEvents().find((e) => e.constructor.name === 'Hay'), out = []; for (const she of [true, false]) { D().setPos(H.x - 0.8, 4.05, true); settle(); const [a, b] = she ? [M().player, P()] : [P(), M().player]; b.x = H.x - 0.8; b.y = 4; b.vy = 0; play([], [], 6); const n = H.bounced; H.best = 0; a.x = H.x; a.y = H.top + 2; a.vy = 0; let top = 0; play([], [], 420, () => { if (H.bounced > n) top = Math.max(top, a.y - H.top); return H.bounced >= n + 4; }); out.push([H.bounced - n, +top.toFixed(1), H.best, +b.y.toFixed(1)]); } return out; });
    ok('one of them stands by the hay and the other bounces on it, three times as high, and then the other way round', r.every(([n, top, best, y]) => n >= 4 && top > 5 && best >= 3 && y < 4.2), r); await p.close();
    p = await open(9); r = await p.evaluate(() => { const B = D().siteEvents().find((e) => e.constructor.name === 'Button'); D().setPos(B.x - 4, B.def.cy + 2, true); settle(); beside(M().player, B.x - 1.9, B.def.cy + 1); play([], [], 10); P().x = B.x + 0.4; P().y = B.def.cy + 2.5; play([], [], 40, () => B.down); return { down: B.down, m: M().x - B.x }; });
    ok('she stands by the button and he presses it', r.down, r); await p.close();
    p = await open(8); r = await p.evaluate(() => { const B = D().siteEvents().find((e) => e.constructor.name === 'Lorry'); D().setPos(B.x - 4, 6, true); settle(() => B.state === 'ready'); const t = B.top(); for (const q of [M().player, P()]) { q.x = B.x + (q === P() ? -0.6 : 0.6); q.y = t + 0.6; q.vy = 0; } play([], [], 40); const x = B.x, a = [P().x - B.x, M().x - B.x, !!P().carrier, !!M().player.carrier]; play([], [], 90); return { went: B.x - x, state: B.state, a, b: [P().x - B.x, M().x - B.x, !!P().carrier, !!M().player.carrier] }; });
    ok('both of them on the log lorry, and neither slides off', r.went > 1 && r.b[2] && r.b[3] && Math.abs(r.a[0] - r.b[0]) < 0.4 && Math.abs(r.a[1] - r.b[1]) < 0.4, r); await p.close();
  },
};

(async () => {
  const { slugOf } = await import(path.join(ROOT, 'js', 'levelid.js'));
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch(), errs = [], want = process.argv.slice(2);
  const open = async (room, join = true) => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 } })).newPage(); p.on('pageerror', (e) => errs.push(`${room}: ${e.message} ${(e.stack || '').split('\n')[1]}`));
    await p.addInitScript(() => {
      window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
      window.PADS = [pad(0), pad(1)]; navigator.getGamepads = () => window.PADS; window.hold = (k, n, on) => { window.PADS[k].buttons[n].pressed = on; };
      window.D = () => __eeri.debug; window.P = () => __eeri.player; window.M = () => __eeri.debug.mate(); window.open = () => document.documentElement.classList.contains('menu-open') || !!document.querySelector('#menu.on, #menu.open, #menu:not([hidden])');
      window.settle = (more) => { play([], [], 55); return play([], [], 900, () => M() && !M().fly && M().player.grounded && P().grounded && (!more || more())); };
      window.beside = (q, x, y) => { q.x = x; q.y = y; q.vx = q.vy = 0; }; window.tap = (k, n) => { hold(k, n, true); play([], [], 2); hold(k, n, false); play([], [], 1); };
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) return real.apply(this, a); }; }
      window.play = (one, two, frames, until) => { one.forEach((k) => D().press(k)); two.forEach((k) => D().press2(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } one.forEach((k) => D().release(k)); two.forEach((k) => D().release2(k)); return n; };
    });
    await p.goto(`http://localhost:${srv.address().port}/?skip#${slugOf(room)}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 60000 });
    await p.evaluate(() => own()); await p.waitForTimeout(250);
    if (join) {
      await p.evaluate(() => { play([], [], 2); hold(1, 0, true); play([], [], 8); hold(1, 0, false); });
      await p.waitForFunction(() => __eeri.debug.mateReady(), null, { timeout: 30000, polling: 100 }); await p.evaluate(() => { play([], [], 2); play([], [], 500, () => M() && !M().fly && M().player.grounded); });
    }
    return p;
  };
  for (const g of want.length ? want : Object.keys(G)) { console.log(g); try { await G[g](open); } catch (e) { ok(`${g} runs to its end`, false, e.message.split('\n')[0]); } }
  ok('no errors on the page', !errs.length, errs.slice(0, 4));
  console.log(`\n${pass} passed, ${fail} fails`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
