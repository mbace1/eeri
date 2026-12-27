// World 4: the lights go out, and he puts them back on (js/world4-events.js).
module.exports = async ({ open, ok }) => {
  // what the borrowed set looks like, so that we can see it is given back
  const helpers = () => {
    window.L = () => S().more.find((e) => e.type === 'Lights');
    window.B = () => S().more.filter((e) => e.type === 'Button');
    window.at = (x) => L().now[Math.floor(x / 2)];
    window.lamps = () => { const out = []; __eeri.scene.children.forEach((o) => { if (o.name === 'lamp' && o.position.z < 0) out.push(+(o.userData.i0 ?? o.material.opacity).toFixed(3)); if (o.userData.flood) out.push(+(o.userData.flood.on ?? 1).toFixed(2)); }); return out.join(' '); };
    // right, with a jump whenever something is in the way or missing, until()
    window.go = (frames, until) => {
      let n = 0;
      while (n < frames && !(until && until())) {
        const gap = __eeri.level.groundTop(P.x + 1, P.y + 0.1) < P.y - 0.5;
        if (P.grounded && (Math.abs(P.vx) < 1 || gap)) n += play(['right', 'jump'], 26, until); else n += play(['right'], 2, until);
      }
      return n;
    };
    window.site = async (i) => { __eeri.debug.goSite(i); for (let k = 0; k < 400 && (__eeri.site() !== i || __eeri.debug.transitioning()); k++) { play([], 4); await new Promise((r) => setTimeout(r, 15)); } play([], 20); };
  };

  for (const [name, opt] of [['', {}], [' (reduced motion)', { reducedMotion: 'reduce' }]]) {
    if (process.argv[3] && (process.argv[3] === 'still') !== !!name) continue;     // node test/things.cjs 4 moving|still
    // ---- 4-1
    let p = await open('4-1', opt); await p.evaluate(helpers);
    const a = await p.evaluate(() => {
      const o = { lit: L().on, lamps: lamps() };
      play(['right'], 400, () => L().cut); o.cutAt = P.x;
      // half a second between two lamps, at the least
      let was = L().on, last = -99, near = 99; for (let n = 0; n < 420; n++) { play([], 1); if (L().on !== was) { const mine = [...was].some((c, k) => c !== L().on[k] && Math.abs(k * 8 + 4 - P.x) < 16); if (mine) { near = Math.min(near, n - last); last = n; } was = L().on; } }
      o.near = near; o.dark = L().on; o.dim = at(30);
      __eeri.debug.setPos(31, 4.02); play([], 20); const x = P.x; play([], 60); o.belt = Math.abs(P.x - x);
      __eeri.debug.setPos(41, 4.02); play([], 10); play(['right'], 60, () => P.y < 3); play([], 90); o.back = P.x;
      __eeri.debug.setPos(47, 4.02); play([], 5); play(['right'], 150); o.wall = P.x; o.down0 = B()[0].down;
      go(300, () => B()[0].down); o.down = B()[0].down; o.top = P.y; play([], 400); o.on = L().on; o.fell = P.y;
      __eeri.debug.setPos(58, 4.02); play([], 20); const y = P.x; play([], 60); o.belt2 = P.x - y; o.after = lamps();
      __eeri.debug.setPos(46, 4.02); play([], 5); play(['right'], 120); o.through = P.x;
      return o;
    });
    ok('4-1 starts with every lamp on' + name, !a.lit.includes('0'), a.lit);
    ok('…and then they all go' + name, !a.dark.includes('1') && a.cutAt > 23 && a.dim < 0.05, JSON.stringify(a));
    ok('never two lamps near him inside half a second' + name, a.near >= 30, a.near + ' frames');
    ok('a belt with no power stands still' + name, a.belt < 0.05, a.belt);
    ok('a hole in the dark puts him back on the near side' + name, a.back > 36 && a.back < 42, a.back);
    ok('the button stands in the way, and waits' + name, !a.down0 && a.wall < 51.1, a.wall);
    ok('jump on it and every lamp comes back' + name, a.down && !a.on.includes('0'), a.on);
    ok('the belt runs again' + name, a.belt2 > 1.5, a.belt2);
    ok('the button is not in the way afterwards' + name, a.through > 54, a.through);
    ok('the floodlights are as they were' + name, a.after === a.lamps, a.after + ' / ' + a.lamps);

    // ---- leaving in the dark
    if (!name) {
    const q = await p.evaluate(async () => {
      const o = {}; await site(9); o.first = L().on; const full = lamps();
      __eeri.debug.setPos(26, 4.02); play([], 500); o.dark = L().on; o.dimmed = lamps() !== full;
      await site(9); o.again = L().on; o.lamps = lamps() === full; o.down = B()[0].down;
      __eeri.debug.setPos(26, 4.02); play([], 500);
      await site(0); o.floods = __eeri.debug.world(); o.sheets = __eeri.scene.children.some((c) => c.name === 'dark') || !!__eeri.scene.getObjectByName('dark');
    
      await site(11); o.last = L().on; o.lamps2 = lamps() === full;
      return o;
    });
    ok('start again in the dark and it is light again' + name, q.dark.indexOf('1') < 0 && q.dimmed && !q.again.includes('0') && q.lamps && !q.down, JSON.stringify(q));
    ok('and nothing of it goes along to another world' + name, !q.sheets && !q.last.includes('0') && q.lamps2, JSON.stringify(q));
    }
    await p.context().close();

    // ---- 4-2
    p = await open('4-2', opt); await p.evaluate(helpers);
    const b = await p.evaluate(async () => {
      const o = { dark: L().on }, str = () => S().more.filter((e) => e.type === 'Bulbs').map((e) => e.lit + '/' + e.of);
      o.none = str(); go(400, () => P.x > 12); o.some = str(); o.lit = at(9); o.ahead = at(26);
      go(1500, () => P.x > 45); play([], 300); o.three = str(); o.on = L().on;
      __eeri.debug.setPos(22.5, 8.02); play([], 4); play(['right'], 110); o.x = P.x; o.y = P.y;
      __eeri.debug.setPos(83, 4.02); play([], 5); play(['right'], 90); play([], 400); o.all = L().on; o.end = str();
      await site(9); await site(10); __eeri.debug.setPos(24, 4.02); play(['right'], 60); o.under = str();
      return o;
    });
    ok('4-2 starts dark' + name, !b.dark.includes('1'), b.dark);
    ok('the string on the deck is for whoever goes up there' + name, b.under[1][0] === '0' && b.under[0][0] !== '0', b.under);
    ok('a bulb comes on over him, and not the ones ahead' + name, +b.some[0][0] > 1 && b.some[0] !== '7/7' && b.lit > 0.6 && b.ahead < 0.1, JSON.stringify(b));
    ok('the third string brings the big lamps, not the far end' + name, b.on.startsWith('111111111') && b.on.endsWith('0'), b.on);
    ok('the boards hold for somebody who runs' + name, b.y > 7 || b.x > 30, JSON.stringify(b));
    ok('the last string lights the rest' + name, !b.all.includes('0'), b.all);
    await p.context().close();

    // ---- 4-3
    p = await open('4-3', opt); await p.evaluate(helpers);
    const c = await p.evaluate(() => {
      const o = {}; go(700, () => L().cut); play([], 420); o.dark = L().on;
      __eeri.debug.setPos(26.5, 4.02); go(300, () => B()[0].down); play([], 300); o.one = L().on;
      __eeri.debug.setPos(42.5, 4.02); go(400, () => B()[1].down); o.two = B()[1].down;
      let near = 99, seen = L().on, off = 0, n = 0, last = -99; o.gap = 99; go(900, () => { n++; const l = L(); if (l.on !== seen) { [...l.on].forEach((q, k) => { const d = P.x - k * 8 - 4; if (q === '0' && seen[k] === '1' && d < 16) { off++; near = Math.min(near, d); o.gap = Math.min(o.gap, n - last); last = n; } }); seen = l.on; } return B()[2].down; });
      o.off = off; o.near = near; o.three = B()[2].down; play([], 500); o.all = L().on; o.chase = L().chase;
      // sit still in the middle of it, then walk on: still nothing shut
      return o;
    });
    ok('4-3 goes dark all at once' + name, !c.dark.includes('1'), c.dark);
    ok('the first button is good for a stretch, not the lot' + name, c.one.includes('1') && c.one.includes('0'), c.one);
    ok('the dark comes after him, lamp by lamp, and stays behind' + name, c.two && c.off >= 3 && c.near > 2, JSON.stringify(c));
    ok('…and never two of them inside half a second' + name, c.gap >= 30, c.gap + ' frames');
    ok('the third one ends it, as far as the floodlight' + name, c.three && c.all === '111111111000' && !c.chase, JSON.stringify(c));
    if (!name) {
    const d = await p.evaluate(async () => {
      const o = {}; await site(11); __eeri.debug.setPos(42.5, 4.02); go(400, () => B()[1].down); play([], 1200); o.slept = L().on; o.x0 = P.x;
      go(900, () => B()[2].down); play([], 500); o.on = L().on; o.x = P.x;
      // up on the cliff the last lamp of all goes on, and with it the rest
      __eeri.debug.setPos(81, 12.02); play([], 260); o.sign = S().more.find((e) => e.sign).lit; play([], 240); o.rest = L().on;
      return o;
    });
    ok('stand still in the chase and it can still be finished' + name, d.slept.indexOf('1') < 0 && d.on === '111111111000', JSON.stringify(d));
    ok('the big star lights up' + name, d.sign === 32, d.sign);
    ok('…and every lamp with it', !d.rest.includes('0'), d.rest);
    }
    await p.context().close();

    // ---- the floodlight, and who it wakes
    for (const [slug, x, of, gap] of [['4-2', 63, 2, 76], ['4-3', 68, 3, 78]]) {
      p = await open(slug, opt); await p.evaluate(helpers);
      const f = await p.evaluate(([x, gap]) => {
        const o = {}, M = () => __eeri.debug.machine(), G = () => S().more.find((e) => e.type === 'Garden');
        const press = (k, n = 4) => { play([k], n); play([], 2); };
        __eeri.debug.setPos(x, 4.02); play([], 20); o.off = M().on; o.mode0 = __eeri.mode();
        press('action'); play([], 90); o.mode = __eeri.mode(); o.on = M().on; o.stand = P.y - __eeri.debug.excPos().y;
        o.awake0 = G().awake;
        // a child: hold it toward the flower, let go when the light is on it
        const aim = () => { const m = M(); return m.want ? Math.atan2(m.want.y - m.lamp.y, m.want.x - m.lamp.x) - m.aim : 0; };
        o.slow = 0;
        for (let k = 0; k < 8 && M().want; k++) { const was = G().awake, d = aim(); let n = 0; if (Math.abs(d) > 0.2) n += play([d > 0 ? 'up' : 'down'], 300, () => Math.abs(aim()) < 0.2 || G().awake > was); n += play([], 120, () => G().awake > was); o.slow = Math.max(o.slow, n); }
        o.awake = G().awake; o.of = G().of; o.want = M().want;
        // it cannot be tipped past its ends, and it does not fall in the hole
        play(['up'], 200); o.hi = M().aim; play(['down'], 300); o.lo = M().aim; play(['right'], 200); o.tx = __eeri.debug.excPos().x; o.ty = __eeri.debug.excPos().y;
        press('action'); play([], 80); o.out = __eeri.mode(); play([], 40); o.offAgain = M().on;
        go(900, () => P.x > gap + 8 && P.grounded); o.x = P.x; o.y = P.y;
        return o;
      }, [x, gap]);
      ok(`${slug}: the lamp is off until he is on it` + name, f.off < 0.05 && f.mode === 'riding' && f.on > 0.9 && f.offAgain < 0.05, JSON.stringify(f));
      ok('…and he stands on the roof' + name, f.stand > 1.6, f.stand);
      ok('they sleep until it shines on them, then all wake' + name, f.awake0 === 0 && f.awake === of && f.of === of && !f.want, JSON.stringify(f));
      ok('…each inside three seconds' + name, f.slow < 180, f.slow);
      ok('the lamp stops at both ends' + name, f.hi < 1.06 && f.lo > -1.13, JSON.stringify(f));
      ok('the truck stays out of the hole' + name, f.ty > 3.9, JSON.stringify(f));
      ok('and they hold him, all the way over' + name, f.x > gap + 8, JSON.stringify(f));
      await p.context().close();
    }
  }
};
