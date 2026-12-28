// EERI: World 5, the farm's animals (js/farm-events.js). Run by things.cjs.
module.exports = async ({ open, ok }) => {
  const J = JSON.stringify;
  for (const [name, opt] of [['', {}], [' (reduced motion)', { reducedMotion: 'reduce' }]]) {
    if (process.argv[3] && (process.argv[3] === 'still') !== !!name) continue;     // node test/things.cjs 5 moving|still
    let p = await open('5-1', opt);
    const a = await p.evaluate(() => {
      const E = (t, k = 0) => S().more.filter((e) => e.type === t)[k], o = {};
      __eeri.debug.setPos(7, 4.02); play([], 10); const h = E('Hens').at[0]; play(['right'], 200, () => P.x > 11); play([], 30); o.ran = E('Hens').at[0] - h; o.eggs = E('Hens').eggs;
      // the sheep: walk up to it, jump, and it throws him into the loft
      let up = 0; for (let k = 0; k < 6 && P.y < 8.9; k++) {
        const s = E('Sheep').x; __eeri.debug.setPos(s - 3.4, 4.02); play([], 4); const n = E('Sheep').bounced; play(['right'], 60, () => P.x > E('Sheep').x - [2.6, 3.2, 2.2, 3.6, 1.8, 2.9][k]); play(['right', 'jump'], 18); play(['right'], 60, () => E('Sheep').bounced > n || P.grounded); if (E('Sheep').bounced > n) o.tries ??= k + 1; 
        for (let t = 0; t < 90 && !(P.y > 8.9 && P.grounded); t++) { play(['right'], 1); up = Math.max(up, P.y); }
      }
      o.up = up; o.loft = P.y > 8.9 && P.grounded; o.bounced = E('Sheep').bounced;
      __eeri.debug.setPos(24, 4.02); play([], 5); o.through = play(['right'], 400, () => P.x > 39.6); o.x1 = P.x;       // nobody is stopped by a sheep
      return o;
    });
    ok('the hens run from him, and one leaves an egg' + name, a.ran > 1 && a.eggs > 0, J(a));
    ok('a sheep throws him up to the hayloft' + name, a.up > 9.5 && a.loft, J(a));
    ok('…and lets him walk past it' + name, a.x1 > 39.6 && a.through < 400, J(a));
    const b = await p.evaluate(() => {
      const E = (t) => S().more.find((e) => e.type === t), o = {};
      __eeri.debug.setPos(41, 4.02); play([], 10); o.t = play(['right'], 900, () => P.x > 62); o.x = P.x; o.y = P.y; o.done = E('Bales').done;
      return o;
    });
    ok('one push, holding right and nothing else, and the bales are the bridge' + name, b.done === 2 && b.x > 62 && b.y > 3.9 && b.t < 900, J(b));
    await p.context().close();

    p = await open('5-1', opt);
    const c = await p.evaluate(() => {
      const E = (t) => S().more.find((e) => e.type === t), o = {}, R = (x) => play(['right'], 900, () => P.x > x);
      __eeri.debug.setPos(16, 4.02); play([], 10); R(62); o.with = E('Piglets').states.join();
      __eeri.debug.setPos(75, 4.02); play([], 60); o.three = E('Piglets').states.join();
      __eeri.debug.setPos(90, 4.02); play([], 30); R(94.5); play([], 200); o.home = E('Piglets').home; o.apart = E('Piglets').xs; return o;
    });
    ok('the piglets come along, and all three get home' + name, c.with === 'with,with,lost' && c.three === 'with,with,with' && c.home === 3, J(c)); ok('…and lie down side by side' + name, new Set(c.apart.map(Math.round)).size === 3, J(c.apart));
    const d = await p.evaluate(() => {
      const o = {}, press = (k, n = 4) => { play([k], n); play([], 2); }, B = () => __eeri.debug.bank();
      __eeri.debug.setPos(136.5, 4.02); play([], 20); press('action'); play([], 90); o.mode = __eeri.mode(); o.t = 0; const w = __eeri.exc.n.wheels.children.map((q) => q.userData.r); o.tractor = w.length === 2 && w[0] > w[1] * 1.4;
      for (let k = 0; k < 40 && !B().cleared; k++) { if (k < 1) o.t += play(['right'], 500, () => __eeri.exc.x > 140.2); o.t += play(['jump'], 40, () => B().cleared); o.t += play([], 50, () => B().cleared); if (k % 4 === 3) o.t += play(['right'], 40); }
      o.left = B().remaining; press('action'); play([], 80); o.out = __eeri.mode(); go(900, () => P.x > 149 && P.grounded); o.x = P.x; o.y = P.y; return o;
    });
    ok('the tractor eats the haystack, and the lane is open' + name, d.tractor && d.left === 0 && d.x > 149 && d.y > 3.9, J(d));
    await p.context().close();

    // 5-2, THE HARVEST: the field, and what it is for
    p = await open('5-2', opt);
    const e = await p.evaluate(() => {
      const E = () => S().more.find((q) => q.type === 'Harvest' && q.rows !== undefined && q.of > 150), o = {}, X = () => __eeri.exc;
      __eeri.debug.setPos(6, 4.02); play([], 10); o.wade = play(['right'], 400, () => P.x > 20);                    // nobody is stopped by wheat
      __eeri.debug.setPos(24.6, 4.02); play([], 5); play(['right'], 20); let up = 0; for (let k = 0; k < 160; k++) { play([], 1); up = Math.max(up, P.y); } o.up = up;
      __eeri.debug.setPos(62.6, 4.02); play([], 20); o.cut0 = E().cut; play(['action'], 4); play([], 90); o.mode = __eeri.mode();
      play(['jump'], 60); o.early = E().rows;                                                                         // nothing comes out of an empty box
      o.t = play(['right'], 1200, () => X().near); play([], 60); o.cut = E().cut; o.of = E().of; o.full = X().full; play(['right'], 120); o.edge = X().x + X().hw;
      play(['jump'], 4); play([], 160); o.one = E().rows; for (let k = 0; k < 9 && E().rows < 4; k++) { play(['jump'], 4); play([], 70); } o.rows = E().rows;
      play([], 30); play(['action'], 4); play([], 90); o.out = __eeri.mode(); go(700, () => P.x > 108); o.x = P.x; o.y = P.y; return o;
    });
    ok('the wheat lets him through, and the board throws him' + name, e.wade < 400 && e.up > 10, J(e));
    ok('the reel eats every stalk, and the box is full' + name, e.mode === 'riding' && e.cut0 === 0 && e.early === 0 && e.cut === e.of && e.full > 0.95 && e.edge < 99.2, J(e));
    ok('one press pours a quarter of it, four fill the bin, and he walks over' + name, e.one === 1 && e.rows === 4 && e.out === 'foot' && e.x > 108 && e.y > 3.9, J(e));
    await p.context().close();
  }
};
