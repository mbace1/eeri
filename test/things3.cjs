// EERI: World 3, the trees that come down. Run: node test/things.cjs 3
module.exports = async ({ open, ok }) => {
  const at = (x, y = 4.02) => { __eeri.debug.setPos(x, y); play([], 5); };
  const J = JSON.stringify;
  for (const [tag, opt] of [['', {}], [' (reduced motion)', { reducedMotion: 'reduce' }]]) {
    if (process.env.MOTION && (process.env.MOTION === 'reduced') !== !!tag) continue;   // half at a time, on a slow machine
    // ---- 3-1: the tree is the bridge ----
    let p = await open('3-1', opt);
    await p.evaluate(`window.at = ${at}`);
    const a = await p.evaluate(() => {
      const out = {}, T = () => S().more.filter((e) => e.is === 'timber').map((e) => e.state);
      play([], 60); out.first = T()[1];
      let low = 9; const see = () => { low = Math.min(low, P.y); return P.x > 50; };
      at(30); out.before = T()[1]; play(['right'], 400, see); out.over = P.x; out.low = low; out.after = T()[1];
      // walk all the way back over it, and out again
      play(['left'], 260, () => P.x < 37); low = 9; play(['right'], 400, see); out.again = P.x; out.low2 = low;
      return out;
    });
    ok('the big tree stands until he comes' + tag, a.first === 'up' && a.before === 'groan', J(a));
    ok('it falls, and holding right is enough to run out over it' + tag, a.over > 50 && a.low > 3.9 && a.after === 'down', J(a));
    ok('…and it is still the bridge afterwards' + tag, a.again > 50 && a.low2 > 3.9, J(a));
    const f = await p.evaluate(() => {
      const out = {};
      at(75); play(['right'], 400, () => P.x > 91.5); out.end = P.x; out.y = P.y;
      return out;
    });
    ok('the giant too, all the way to the flag' + tag, f.end > 91 && f.y > 3.9, J(f));
    // the giant sticks half way, for as long as he likes, until he walks up to it
    await p.context().close(); p = await open('3-1', opt); await p.evaluate(`window.at = ${at}`);
    const g = await p.evaluate(() => {
      const T = () => S().more.filter((e) => e.is === 'timber')[2].state, out = {};
      at(76); play([], 300); out.wait = T(); play(['right'], 60, () => P.x > 78.4); out.go = T(); play(['left'], 60); play([], 60); out.down = T(); return out;
    });
    ok('the giant sticks half way, and comes down when he walks up to it' + tag, g.wait === 'stuck' && g.go === 'going' && g.down === 'down', J(g));
    // the one who is dropped in the hole before it is down comes back to it
    await p.context().close(); p = await open('3-1', opt); await p.evaluate(`window.at = ${at}`);
    const h = await p.evaluate(() => {
      at(44); play([], 200); const x = P.x, y = P.y;
      play(['right'], 500, () => P.x > 50); return { x, y, end: P.x, mercy: P.mercyT };
    });
    ok('whoever goes in the hole is put back, and gets across' + tag, h.x < 41 && h.y > 3.9 && h.end > 50, J(h));
    await p.context().close();

    // ---- 3-2: the trees at his heels ----
    p = await open('3-2', opt); await p.evaluate(`window.at = ${at}`);
    const b = await p.evaluate(() => {
      const out = {}, R = (k) => S().more.filter((e) => e.is === 'topple')[k];
      at(24); play([], 30); out.stand = R(0).gone;
      play(['right'], 300, () => P.x > 38); out.at = R(0).down; out.hurt = R(0).hit; play([], 200); out.down = R(0).down;
      at(71); let worst = 0; play(['right'], 400, () => { worst = Math.max(worst, R(1).down); return P.x > 91; });
      out.long = P.x; out.fell = worst; out.hurt2 = R(1).hit; return out;
    });
    ok('the row stands until he runs past it' + tag, b.stand === 0, J(b));
    ok('they come down one at a time behind him, all of them' + tag, b.at > 0 && b.at < 5 && b.down === 5, J(b));
    ok('and never on somebody who is running' + tag, !b.hurt && !b.hurt2 && b.long > 91 && b.fell >= 5, J(b));
    await p.context().close(); p = await open('3-2', opt); await p.evaluate(`window.at = ${at}`);
    const c = await p.evaluate(() => {
      const R = () => S().more.filter((e) => e.is === 'topple')[0];
      at(24); play(['right'], 100, () => R().gone > 0); play([], 400);
      const out = { hit: R().hit, mercy: P.mercyT, wait: R().down, y: P.y, x: P.x };
      play(['left'], 200, () => P.x < 24); for (let k = 0; k < 12 && P.x < 46; k++) { play(['right'], 30); play(['right', 'jump'], 26); } out.end = P.x; out.down = R().down; return out;
    });
    ok('whoever stops to look is not hurt, and the rest of the row waits for him' + tag, c.wait < 4 && c.mercy <= 0 && c.y > 3.9 && c.down === 5 && c.end > 45, J(c));
    await p.context().close();

    // ---- 3-2 and 3-3: the basket ----
    await p.context().close(); p = await open('3-2', opt); await p.evaluate(`window.at = ${at}`);
    const k = await p.evaluate(() => {
      const out = {}, D = __eeri.debug, M = () => D.machine(), birds = () => S().more.filter((e) => e.is === 'crown').map((e) => e.met);
      at(49); out.asleep = M().asleep; out.hurt0 = P.mercyT; play(['right'], 60, () => P.x > 52.5);
      play(['action'], 3); play([], 60); out.mode = D.mode?.() ?? __eeri.mode(); out.low = P.y;
      play(['right'], 200); out.stopped = P.x; out.stuck = __eeri.mode();       // down low, the cliff just stops it
      play(['left'], 70); play(['up'], 260); out.high = P.y; out.birds = birds();
      play(['right'], 300, () => __eeri.mode() === 'foot'); play([], 40); out.x = P.x; out.y = P.y;
      play([], 400); out.down = M().up; return out;
    });
    ok('the cherry picker is asleep, and takes him up in its basket' + tag, k.asleep && k.mode === 'riding' && k.low < 5 && k.high > 11, J(k));
    ok('…it stops at the cliff, and over the top it lets him out on it' + tag, k.stuck === 'riding' && k.stopped < 62 && k.x > 62 && k.x < 70 && Math.abs(k.y - 10) < 0.1, J(k));
    ok('…somebody lived in that tree, and the basket comes back down' + tag, k.birds.some(Boolean) && k.down < 1, J(k));
    const j2 = await p.evaluate(() => {      // whoever jumps out half way up, and whoever falls short of it, is back where he can climb in
      const out = {}; at(52.5); play(['action'], 3); play([], 60); play(['up'], 90); play(['jump'], 3); play(['left'], 60); play([], 80); out.mode = __eeri.mode(); out.y = P.y;
      play([], 200); at(54); play(['action'], 3); play([], 60); out.again = __eeri.mode(); play(['action'], 3); play([], 60); out.out = __eeri.mode(); return out;
    });
    ok('…he can jump out of it anywhere, and climb in again' + tag, j2.mode === 'foot' && j2.y < 4.1 && j2.again === 'riding' && j2.out === 'foot', J(j2));
    await p.context().close(); p = await open('3-3', opt); await p.evaluate(`window.at = ${at}`);
    const m = await p.evaluate(() => {
      const out = {}; at(52.5); play(['action'], 3); play([], 60); play(['up'], 260); out.under = P.y;
      play(['right'], 200, () => P.x > 61.8); play(['up'], 260); out.over = P.y; play(['right'], 300, () => __eeri.mode() === 'foot'); play([], 60); out.x = P.x; out.y = P.y; return out;
    });
    ok('the deck stops the basket, and past the end of it he goes all the way up' + tag, m.under < 7.5 && m.over > 11 && m.x > 66 && Math.abs(m.y - 11) < 0.1, J(m));
    await p.context().close();

    // ---- 3-3: up with the trees ----
    p = await open('3-3', opt); await p.evaluate(`window.at = ${at}`);
    const d = await p.evaluate(() => {
      const out = { land: [] }, C = (k) => S().more.filter((e) => e.is === 'catapult')[k];
      for (const [k, x, top] of [[0, 13, 10], [1, 34, 12]]) for (const keys of [['right'], []]) {
        // run on to it holding right; or walk on, let go, and wait
        at(x - 6); const n = C(k).shots; play([], 300, () => C(k).state === 'hang');
        play(['right'], 200, () => C(k).shots > n || P.x > x + 1.2); play(keys, 200, () => C(k).shots > n);
        play(keys, 12); play(keys, 200, () => P.grounded); out.land.push([+P.x.toFixed(1), +P.y.toFixed(1), top]);
      }
      // …and again, for whoever missed what was up there
      const n = C(1).shots; play([], 300); at(28); play(['right'], 300, () => C(1).shots > n); out.more = C(1).shots - n;
      // under it all, the floor goes straight on
      at(18); play(['right'], 60, () => P.x > 23); out.under = P.x;
      return out;
    });
    ok('the board throws him up on to the deck, however he got on it' + tag, d.land.every(([, y, top]) => Math.abs(y - top) < 0.1), J(d));
    ok('…and it can be done again' + tag, d.more === 1, J(d));
    ok('…and walking under is a way on as well' + tag, d.under > 22, J(d));
    // the child who jumps, whenever he likes: over the red end, on it, as it goes
    const j = tag ? { n: 99, miss: [] } : await p.evaluate(() => {
      const out = { n: 0, miss: [] }, C = (k) => S().more.filter((e) => e.is === 'catapult')[k];
      for (const [k, x, top] of [[0, 13, 10], [1, 34, 12]]) for (let off = -5.6, hold = 6; off <= 1.6; off += 0.9, hold = 30 - hold) {
        at(x - 14); play([], 240, () => C(k).state === 'up'); at(x - 6.5); const n = C(k).shots; play(['right'], 200, () => P.x > x + off);
        play(['right', 'jump'], hold); play(['right'], 60, () => C(k).shots > n); play(['right'], 14); play([], 140, () => P.grounded);
        out.n++; if (C(k).shots === n || Math.abs(P.y - top) > 0.1) out.miss.push([k, +off.toFixed(1), hold, +P.x.toFixed(1), +P.y.toFixed(1)]);
      }
      return out;
    });
    if (!tag) ok('the board throws a child who jumps, too, whenever he jumps', j.n > 14 && !j.miss.length, J(j));
    const e = await p.evaluate(() => {
      const out = {}; at(72); let low = 9; play(['right'], 300, () => { low = Math.min(low, P.y); return P.x > 90; });
      out.x = P.x; out.low = low; out.hit = S().more.some((q) => q.hit); return out;
    });
    ok('at the end: trees behind, the giant in front, and he runs out over it' + tag, e.x > 89.5 && e.low > 3.9 && !e.hit, J(e));
    const l = await p.evaluate(() => {
      const out = {}, L = () => S().more.find((e) => e.is === 'lorry');
      at(99); out.load = play([], 900, () => L().state === 'ready'); out.full = L().logs; out.stay = L().x;
      at(103, 7); out.go = play([], 900, () => L().state === 'there'); out.x = L().x; out.on = P.y; play([], 400, () => !L().logs); out.left = L().logs;
      out.off = play(['right'], 300, () => P.x > 134); out.end = P.x; return out;
    });
    ok('the lorry waits for him, brings the logs to the mill, and leaves them there' + tag, l.full === 3 && l.stay === 103 && Math.abs(l.x - 122) < 0.3 && l.on > 5 && l.left === 0 && l.end > 133.9, J(l));
    await p.context().close();
  }
};
