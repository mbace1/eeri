// EERI: World 2, the water that arrives (js/world2-events.js). Run by things.cjs.
module.exports = async ({ open, ok }) => {
  const J = JSON.stringify;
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
    const c = await p.evaluate(() => {
      const V = () => S().more.find((e) => e.type === 'wave'), o = {};
      __eeri.debug.setPos(81.5, 4.02); play([], 30); o.wait = V().state; play(['right'], 500, () => V().got); o.got = V().got; o.at = P.x;
      play([], 400, () => V().state === 'done'); o.x = P.x; o.y = P.y; return o;
    });
    ok('the first wave picks him up and puts him down at the end' + name, c.wait === 'wait' && c.got && c.x > 89 && Math.abs(c.y - 4) < 0.1, J(c));
    await p.context().close();

    // ---- 2-3: the river
    p = await open('2-3', opt);
    const d = await p.evaluate(() => {
      const V = () => S().more.find((e) => e.type === 'wave'), o = { low: 9 };
      __eeri.debug.setPos(63, 4.02); play([], 20); play(['right'], 60, () => V().state === 'run');
      play([], 200, () => V().got); play([], 40);
      play([], 700, () => { if (V().state === 'run') o.low = Math.min(o.low, P.y); return V().state === 'done'; });
      o.x = P.x; o.n = V().rides; o.mercy = P.mercyT; o.boxes = S().crates.slice(-2);
      return o;
    });
    ok('the big one carries him over everything to the flag' + name, d.x > 82 && d.low > 4.4 && d.n === 1 && !d.mercy, J(d));
    ok('…and takes the boxes with it' + name, d.boxes.every(Boolean), J(d));
    const e = await p.evaluate(() => {
      const V = () => S().more.find((q) => q.type === 'wave');
      __eeri.debug.setPos(74, 4.02); play([], 5); play(['right'], 60, () => P.y < 3); play([], 60); const back = P.x;       // on foot, into the hole, after it has gone
      return { back, y: P.y, state: V().state };
    });
    ok('a fall after the wave has gone puts him on the near lip' + name, e.back < 75 && e.y > 3.9, J(e));
    await p.context().close();
  }
};
