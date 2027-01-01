// EERI: World 2, the water that arrives (js/world2-events.js). Run by things.cjs.
module.exports = async ({ open, ok }) => {
  const J = JSON.stringify;
  { // ---- 2-3: the last one stands at the wall, for him who came along the ground
    const p = await open('2-3', {});
    const w = await p.evaluate(() => {
      const Q = () => S().more.filter((e) => e.type === 'spout').at(-1), o = [];
      for (const how of [0, 1, 2]) {
        __eeri.debug.setPos(350, 4.02); play([], 700, () => Q().state === 'rest'); play([], 40); __eeri.debug.setPos(how === 2 ? 370.7 : 362, 4.02);
        let n = 0; while (n++ < 60 && P.x < 373) { if (how) play(['right', 'jump'], 8); play(['right'], 8); } o.push([+P.x.toFixed(1), n]);
      }
      return o;
    });
    ok('the wall at the end of 2-3: walking, hopping, or stood against it, the water takes him up', w.every(([x]) => x >= 373), J(w)); await p.context().close();
  }
  for (const [name, opt] of [['', {}], [' (reduced motion)', { reducedMotion: 'reduce' }]]) {
    // ---- 2-1: the trench that fills
    let p = await open('2-1', opt);
    const a = await p.evaluate(() => {
      const F = (k) => S().more.filter((e) => e.type === 'fill')[k], o = {};
      __eeri.debug.setPos(16, 4.02); play([], 20); o.dry = !F(0).on;
      play(['right'], 120, () => P.y < 3); play([], 60); o.on = F(0).on;            // …and lets go of everything
      o.up = play([], 500, () => P.y > 3.9 && P.grounded); o.ride = F(0).aboard;
      play(['right'], 120, () => P.x > 27); o.over = P.x > 27 && P.y > 3.9;
      // back in from the far side, and from the near side: it fetches him both times
      __eeri.debug.setPos(20, 4.1); play([], 30); o.low = +P.y.toFixed(1); play([], 300, () => P.grounded && P.y > 3.8); play(['right'], 200, () => P.x > 27); o.again = P.x > 27;
      __eeri.debug.setPos(16.5, 4.02); play([], 10); play(['right'], 400, () => P.x > 27); o.near = P.x > 27;
      // the long one, holding right and nothing else
      __eeri.debug.setPos(42, 4.02); play([], 10); o.long = play(['right'], 900, () => P.x > 61); o.trip = P.x > 61 && F(1).rides;
      return o;
    });
    ok('the trench is dry until he is in it' + name, a.dry && a.on, J(a));
    ok('…and it brings him up without a button pressed' + name, a.up < 500 && a.ride && a.over, J(a));
    ok('…and fetches whoever goes back in' + name, a.again && a.near, J(a));
    ok('the long one takes him across' + name, a.trip >= 1 && a.long < 700, J(a));
    await p.context().close();
    p = await open('2-1', opt);
    const far = await p.evaluate(() => {
      __eeri.debug.setPos(57, 1.05); play([], 5); const t = play([], 700, () => P.grounded && P.y > 3.8);
      play(['right'], 300, () => P.x > 61); return { t, x: P.x };
    });
    const hop = await p.evaluate(() => {
      const F = () => S().more.filter((e) => e.type === 'fill')[1]; let off = 0;
      __eeri.debug.setPos(42, 4.02); play([], 10); play(['right'], 300, () => F().aboard && P.y > 2.4);
      for (let k = 0; k < 3; k++) { play(['right', 'jump'], 22); play(['right'], 40); if (P.x < 58 && P.y < F().level) off++; }
      play(['right'], 400, () => P.x > 61); return { off, x: P.x };
    });
    ok('he can hop about on the raft without losing it' + name, !hop.off && hop.x > 61, J(hop));
    ok('nobody is left on the bed at the far end' + name, far.x > 61, J(far));
    await p.context().close();

    p = await open('2-1', opt);
    const left = await p.evaluate(() => {
      const o = {};
      __eeri.debug.setPos(16, 4.02); play([], 10); play(['right'], 600, () => P.x > 27.5); o.there = P.x;
      o.t = play(['left'], 500, () => P.x < 17); o.back = P.x; o.y = P.y;
      o.r = play(['right'], 500, () => P.x > 27.5);
      __eeri.debug.setPos(42, 4.02); play([], 10); play(['right'], 900, () => P.x > 61); o.long = play(['left'], 900, () => P.x < 43); o.end = P.x;
      return o;
    });
    ok('the raft goes back the other way too' + name, left.back < 17 && left.y > 3.9 && left.r < 500 && left.end < 43, J(left));
    await p.context().close();

    // ---- 2-2: the lids
    p = await open('2-2', opt);
    const b = await p.evaluate(() => {
      const Q = (k) => S().more.filter((e) => e.type === 'spout')[k], o = {};
      __eeri.debug.setPos(12, 4.02); play([], 10); play(['right'], 200, () => P.y > 7.9 && P.x > 17.2); o.one = P.y > 7.9; o.p1 = Q(0).pops;
      __eeri.debug.setPos(23.6, 8.02); play([], 10); play(['right'], 200, () => P.y > 11.9 && P.x > 27.2); o.two = P.y > 11.9; o.p2 = Q(1).pops;
      play([], 500); o.rest = Q(0).state; __eeri.debug.setPos(13, 4.02); play([], 10); play(['right'], 200, () => P.y > 7.9); o.twice = Q(0).pops;
      return o;
    });
    ok('the lid throws him up to the deck, and the next one higher' + name, b.one && b.two && b.p1 === 1 && b.p2 === 1, J(b));
    ok('…and does it again for whoever comes back' + name, b.rest === 'rest' && b.twice === 2, J(b));
    const h = await p.evaluate(() => {
      const Q = (k) => S().more.filter((e) => e.type === 'spout')[k], o = { got: [] };
      for (const [k, x, y] of [[0, 15.5, 4.02], [1, 25.5, 8.02]]) for (const d of [3.4, 2.4, 1.5]) {
        __eeri.debug.setPos(x - 6 > 17 || k === 0 ? x - 5 : 18, y); play([], 420, () => Q(k).state === 'rest'); play([], 25); const n = Q(k).pops;
        play(['right'], 90, () => P.x > x - d); play(['right', 'jump'], 16); play(['right'], 70, () => P.y > y + 3.7 && P.grounded); o.got.push([Q(k).pops - n, +P.y.toFixed(1)]);
      }
      return o;
    });
    ok('hopping over a lid does not get past it' + name, h.got.every(([n, y]) => n === 1 && y > 7), J(h));
    const mash = await p.evaluate(() => {
      const Q = () => S().more.filter((e) => e.type === 'spout')[0], o = [];
      for (const d of [-0.6, 0, 0.6]) {
        __eeri.debug.setPos(9, 4.02); play([], 700, () => Q().state === 'rest'); play([], 40); const n = Q().pops; __eeri.debug.setPos(Q().x + d, 4.4); play([], 60, () => Q().state === 'up');
        for (let k = 0; k < 24 && Q().state === 'up'; k++) play(['jump'], 3), play([], 3); play([], 50); o.push([Q().pops - n, +P.y.toFixed(1)]);
      }
      return o;
    });
    ok('jump, jump, jump on the way up, and the water still has him' + name, mash.every(([n, y]) => n === 1 && y > 7), J(mash));
    const c = await p.evaluate(() => {
      const V = () => S().more.find((e) => e.type === 'wave'), o = {};
      __eeri.debug.setPos(81.5, 4.02); play([], 30); o.wait = V().state; play(['right'], 500, () => V().got); o.got = V().got; o.at = P.x;
      play([], 400, () => V().state === 'done'); o.x = P.x; o.y = P.y; return o;
    });
    const c2 = await p.evaluate(() => {
      const V = () => S().more.find((e) => e.type === 'wave'), o = [];
      for (let k = 0; k < 3; k++) { __eeri.debug.setPos(78, 4.02); play([], 10); const n = V().rides, t = play(['right'], 600, () => V().state === 'out'); o.push([V().rides - n, t]); play([], 200, () => V().state === 'done'); }
      return o;
    });
    ok('…every time he comes back for it' + name, c2.every(([n, t]) => n === 1 && t > 60), J(c2));
    ok('the first wave picks him up and puts him down at the end' + name, c.wait === 'wait' && c.got && c.x > 89 && Math.abs(c.y - 4) < 0.1, J(c));
    await p.context().close();

    // ---- 2-3: the river
    p = await open('2-3', opt);
    const d = await p.evaluate(() => {
      const V = () => S().more.find((e) => e.type === 'wave'), o = { low: 9 }; let k = 0;
      __eeri.debug.setPos(63, 4.02); play([], 20); play(['right'], 60, () => V().state === 'run');
      play([], 200, () => V().got); o.t = play([], 700, () => V().state !== 'run' || (o.low = Math.min(o.low, k++ < 40 ? 9 : P.y), false));
      play([], 700, () => { if (V().state === 'run') o.low = Math.min(o.low, P.y); return V().state === 'done'; });
      o.x = P.x; o.n = V().rides; o.mercy = P.mercyT; o.boxes = S().crates.slice(0, 1);      // (one pile by the wire since v25.0; the others stand past the water)
      return o;
    });
    ok('the big one carries him over everything to the flag' + name, d.x > 82 && d.low > 4.4 && d.n === 1 && !d.mercy && d.t > 210, J(d));
    ok('…and takes the boxes with it' + name, d.boxes.every(Boolean), J(d));
    const d2 = await p.evaluate(() => {
      const V = () => S().more.find((e) => e.type === 'wave');
      play(['left'], 900, () => P.x < 60.5 || P.mercyT); __eeri.debug.setPos(60, 4.02); play([], 10); const n = V().rides;
      const t = play(['right'], 700, () => V().state === 'out'); return { t, n: V().rides - n, x: P.x };
    });
    ok('…and does it again after a walk back' + name, d2.n === 1 && d2.t > 210 && d2.x > 82, J(d2));
    const e = await p.evaluate(() => {
      const V = () => S().more.find((q) => q.type === 'wave');
      play([], 200, () => V().state === 'done'); __eeri.debug.setPos(74, 4.02); play([], 5); play(['right'], 60, () => P.y < 3); play([], 60); const back = P.x;       // on foot, into the hole, after it has gone
      return { back, y: P.y, state: V().state };
    });
    ok('a fall after the wave has gone puts him on the near lip' + name, e.back < 75 && e.y > 3.9, J(e));
    // a jump he let go of earlier must not cut this one short: he missed the raft every other time
    const m = await p.evaluate(() => {
      const V = () => S().more.find((q) => q.type === 'wave'), on = [];
      for (let k = 0; k < 5; k++) {
        __eeri.debug.setPos(60.5, 4.02); play([], 10); play(['jump'], 5); play([], 60, () => P.grounded);
        play(['right'], 200, () => V().state === 'run'); play(['right'], k * 5);
        let n = 0; play([], 700, () => { if (V().state !== 'run') return true; if (P.carrier) n++; return false; });
        on.push(n); play([], 200, () => V().state === 'done');
      }
      return on;
    });
    ok('the big wave gets him on to the raft, jumped or not' + name, m.every((n) => n > 60), J(m));
    await p.context().close();

    // ---- the washer, and who is under the mud
    p = await open('2-2', opt);
    const w = await p.evaluate(() => {
      const o = {}, M = () => __eeri.debug.machine(), D = () => S().more.find((e) => e.type === 'Ducks');
      const press = (k, n = 4) => { play([k], n); play([], 2); };
      __eeri.debug.setPos(63.5, 4.02); play([], 20); o.off = M().on;
      press('action'); play([], 90); o.mode = __eeri.mode(); o.on = M().on; o.mud0 = D().mud;
      play([], 240); o.idle = D().mud;                     // the water does not find them by itself
      const aim = () => { const m = M(); return m.want ? Math.atan2(m.want.y - m.lamp.y, m.want.x - m.lamp.x) - m.aim : 0; };
      o.t = 0;
      for (let k = 0; k < 60 && M().want; k++) { const was = D().mud, d = aim(); if (Math.abs(d) > 0.08) o.t += play([d > 0 ? 'up' : 'down'], 120, () => Math.abs(aim()) < 0.06 || D().mud < was); o.t += play([], 40, () => D().mud < was); }
      o.mud = D().mud; o.awake = D().awake; o.of = D().of;
      play(['right'], 240); o.ty = __eeri.debug.excPos().y;
      press('action'); play([], 80); o.out = __eeri.mode(); go(900, () => P.x > 78.6 && P.grounded); o.x = P.x; o.y = P.y;
      return o;
    });
    ok('the hose runs only while he is on it, and he has to aim it' + name, w.off < 0.05 && w.mode === 'riding' && w.on > 0.9 && w.idle > w.mud0 - 3, J(w));
    ok('every bit of mud comes off, in under half a minute' + name, w.mud === 0 && w.awake === w.of && w.t < 1800, J(w));
    ok('…the truck stays out of the pool and the ducks hold him, all the way over' + name, w.ty > 3.9 && w.x > 78, J(w));
    const H = await p.evaluate(async () => { await site(9); __eeri.debug.setPos(134.5, 4.02); play([], 10); play(['right'], 60, () => P.x > 137); play([], 700, () => P.y > 7.98); play([], 6); const top = P.y; play(['right'], 60, () => P.x > 138.8); play([], 20); return { top, x: P.x, y: P.y }; });
    if (!name) ok('the goods lift picks him up off the floor, and he can walk off at the top', H.top > 7.98 && H.x > 138.5 && H.y > 7.98, J(H));
    await p.context().close();
  }
};
