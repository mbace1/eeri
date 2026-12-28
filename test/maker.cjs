// HIS OWN SITE, driven the way he drives it: tap a bay, tap a card, press PLAY,
// and a bot that never gives up walks what he made to the flag.
//   NODE_PATH=$(npm root -g) node test/maker.cjs          everything
//   NODE_PATH=$(npm root -g) node test/maker.cjs table    just the cards
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { BOT } = require('./bot.cjs');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => {
  if (e) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[path.extname(q.url.split('?')[0])] || 'text/html' }); r.end(d);
})).listen(0);
let pass = 0, fail = 0;
const ok = (n, v, x = '') => { v ? pass++ : fail++; console.log(`  ${v ? 'ok  ' : 'FAIL'} ${n}${v ? '' : '  ' + x}`); };
const errs = [];
const until = (p, f, a, t = 60000) => p.waitForFunction(f, a ?? null, { timeout: t }).then(() => true).catch(() => false);
const ready = (p) => until(p, () => window.__eeri?.debug.maker.on() && !window.__eeri.debug.maker.busy());
// a card, wherever it is: its shelf first, then the card
const card = async (p, ch) => { if (!await p.$(`#maker .tray [data-ch="${ch}"]`)) for (const k of [0, 1, 2, 3, 4, 5]) { await p.tap(`#maker .shelf[data-k="${k}"]`); if (await p.$(`#maker .tray [data-ch="${ch}"]`)) break; } await p.tap(`#maker .tray [data-ch="${ch}"]`); };
const code = (p) => p.evaluate(() => window.__eeri.debug.maker.code());

(async () => {
  const base = `http://localhost:${srv.address().port}/`;
  const open = async (url, size, touch = true) => {
    // a browser EACH: every page of one browser is drawn by one process on one
    // core, so levels played side by side in it only slowed each other down
    const b = await chromium.launch(); open.all.push(b);
    const c = await b.newContext({ viewport: size, locale: 'fi-FI', hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' }), p = await c.newPage();
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto(base + url);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot'), null, { timeout: 90000 });
    return p;
  };
  open.all = [];

  const table = async () => {
    const p = await open('', { width: 390, height: 844 });
    ok('the title offers to build', await until(p, () => /RAKENNA/.test(document.getElementById('introMake')?.textContent || '')));
    await p.tap('#introMake');
    ok('and it opens the table', await ready(p));
    const small = await p.evaluate(() => [...document.querySelectorAll('#maker button, #makerSwipe button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map((e) => e.className));
    ok('every control is big enough for a thumb', !small.length, small.join());
    const off = await p.evaluate(() => [...document.querySelectorAll('#maker .head button, #maker .shelves button, #maker .tray button, #maker .foot button, #makerSwipe .exit')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5; }).length);
    ok('and none of it is off the glass', off === 0, String(off));
    const shelves = await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6].map((k) => { document.querySelector(`#maker .shelf[data-k="${k}"]`).click(); const s = [...document.querySelectorAll('#maker .tray span')]; return { n: s.filter((e) => e.textContent && !/^p_/.test(e.textContent)).length, cut: s.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent) }; }));
    ok('six shelves of cards and one of magic, each with a word', shelves.map((s) => s.n).join() === '12,11,11,11,8,10,3', JSON.stringify(shelves));
    ok('no card word is cut off', shelves.every((s) => !s.cut.length), JSON.stringify(shelves));
    // …and on an upright iPad, a small phone, and a low one held sideways
    for (const [width, height] of [[768, 1024], [375, 667], [667, 375], [740, 360]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
      const bad = await p.evaluate(() => [...document.querySelectorAll('#maker .head button, #maker .shelves button, #maker .tray button, #maker .foot button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < -1; }).length
        + [...document.querySelectorAll('#maker .tray span')].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
      ok(`the table fits ${width}×${height}`, bad === 0, `${bad} things do not`);
    }
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
    const was = await code(p);
    await p.tap('#makerSwipe .r'); await card(p, 'c');
    ok('a hole lands in the second bay', await ready(p) && (await code(p))[2] === 'c');
    ok('and it is really a hole', await p.evaluate(() => !window.__eeri.level.solidCell(19, 3)));
    await card(p, 'l'); await ready(p);
    ok('a digger replaces it, and the old digger is gone', (await code(p)).split('l').length === 2 && await p.evaluate(() => window.__eeri.exc.x > 16 && window.__eeri.exc.x < 24));
    ok('…drawn where it stands', await until(p, () => { const m = window.__eeri.exc; const v = new window.__eeri.THREE.Box3().setFromObject(m.group); return v.min.x > 12 && v.max.x < 28; }));
    await p.tap('#maker .undo'); await p.tap('#maker .undo'); await ready(p);
    ok('two take-backs and it is as it was', await code(p) === was, await code(p));
    await p.tap('#maker .bays [data-k="6"]'); await card(p, 'd'); await ready(p);
    await p.tap('#maker .sky[data-k="3"]'); await ready(p);
    const mine = await code(p);
    ok('the night is one tap away, and keeps what he made', mine[0] === '4' && mine[7] === 'd');
    // one rule for the whole site, on and off
    await p.tap('#maker .shelf[data-k="6"]');
    await p.tap('#maker .rule[data-r="m"]'); await ready(p);
    ok('the moon comes out, and he jumps like it', (await code(p)) === mine + 'm' && await p.evaluate(() => window.__eeri.player.rule === 'm'), await code(p));
    await p.tap('#maker .rule[data-r="s"]'); await ready(p);
    ok('…and the snow lies on the ground', await p.evaluate(() => window.__eeri.scene.getObjectByName('rule:caps')?.count > 20 && window.__eeri.scene.getObjectByName('rule:snow').visible));
    await p.tap('#maker .rule[data-r="t"]'); await ready(p);
    ok('…one rule at a time: now he is tiny', (await code(p)) === mine + 't' && await p.evaluate(() => window.__eeri.player.size < 1), await code(p));
    await p.tap('#maker .rule[data-r="t"]'); await ready(p);
    ok('…and tapping it again puts him back', (await code(p)) === mine, await code(p));
    await p.tap('#maker .dice'); await ready(p);
    ok('the dice makes a whole site, in the same world', /^4[a-z0-9_]{10}[mst]?$/i.test(await code(p)) && await code(p) !== mine && !(await code(p)).slice(1, 11).includes('oo'), await code(p));
    await p.tap('#maker .undo'); await ready(p);
    ok('…and one take-back brings his own back', await code(p) === mine, await code(p));
    await p.tap('#maker .own[data-k="1"]'); await until(p, () => window.__eeri.debug.maker.code() === '1oooooooooo'); await ready(p);
    ok('his second site starts empty', await code(p) === '1oooooooooo');
    ok('nothing here counted as playing the campaign', await p.evaluate(() => { const s = JSON.parse(localStorage.eeriSave); return !Object.values(s.lv).some((l) => l.done || l.g.length || l.f.length); }));
    await p.goto('about:blank'); await p.goto(base + '?skip'); await until(p, () => window.__eeri && !document.getElementById('boot'));
    ok('close it and come back: the campaign is where he left it', await p.evaluate(() => window.__eeri.site()) < 14);
    await p.evaluate(() => window.__eeri.debug.maker.open(0)); await ready(p);
    ok('…and so is his site', await code(p) === mine, await code(p));
    await p.tap('#makerSwipe .exit');
    ok('the cross goes back to the game', await until(p, () => window.__eeri.site() < 14 && !window.__eeri.debug.transitioning() && !document.getElementById('maker')));
  };

  const pad = async () => {
    const p = await open('?skip', { width: 844, height: 390 }, false);
    const tap = async (k) => { await p.evaluate((n) => { window.__eeri.debug.press(n); }, k); await p.waitForTimeout(150); await p.evaluate((n) => window.__eeri.debug.release(n), k); await p.waitForTimeout(150); };
    await p.evaluate(() => window.__eeri.debug.maker.open(1)); await ready(p);
    await tap('right'); await tap('down'); await ready(p);
    ok('a controller builds too', /^1o[^o]/.test(await code(p)), await code(p));
    await tap('jump');
    ok('and plays it', await until(p, () => !window.__eeri.debug.maker.on() && !window.__eeri.debug.transitioning() && window.__eeri.mode() === 'foot'));
    ok('the way back to the table is on the glass', await p.evaluate(() => !document.getElementById('ownBtn').hidden));
    await p.click('#ownBtn');
    ok('…and works', await ready(p));
    await p.evaluate(() => document.querySelector('#maker .play').click());
    await until(p, () => !window.__eeri.debug.maker.on() && !window.__eeri.debug.transitioning());
  };

  // somebody sent him one: it opens to PLAY, it is his fourth, and it can be won
  const play = (c, what) => async () => {
    const p = await open(`?skip#oma-${c}`, { width: 480, height: 270 }, false);
    // (read on the frame it opens: the bot goes on pressing things afterwards)
    const won = p.waitForFunction(() => { const m = window.__eeri.debug.maker; return m.on() && `${m.api.slot()} ${m.code()}`; }, null, { timeout: 420000 }).then((h) => h.jsonValue()).catch(() => '');
    p.evaluate(`(${BOT})(420000)`).catch(() => {});
    ok(`${what} can be won, and brings him back to the table`, !!(await won), JSON.stringify(await p.evaluate(() => ({ x: +window.__eeri.player.x.toFixed(1), mode: window.__eeri.mode() }))));
    ok('…as the one that was sent', await won === `3 ${c}`, await won);
    await p.context().browser().close();
  };
  // one of the eight that come with the game: a star for finishing it, then the next one
  const extra = (k, c, what) => async () => {
    const p = await open(`?skip#oma-${c}`, { width: 480, height: 270 }, false);
    ok(`★${k + 1} opens as itself, not as something he was sent`, await p.evaluate(() => window.__eeri.debug.maker.api.slot()) === 10 + k);
    const won = until(p, (n) => (JSON.parse(localStorage.eeriSave || '{}').extra || []).includes(n), k, 420000);
    p.evaluate(`(${BOT})(420000)`).catch(() => {});
    ok(`★${k + 1}, ${what}, can be won`, await won, JSON.stringify(await p.evaluate(() => ({ x: +window.__eeri.player.x.toFixed(1), y: +window.__eeri.player.y.toFixed(1), mode: window.__eeri.mode() }))));
    ok('…and leaves his own three sites alone', await p.evaluate(() => !(JSON.parse(localStorage.eeriSave).own || []).some(Boolean)));
    await p.context().browser().close();
  };
  const all = { table, pad, x1: extra(0, '18y8phy6b8c', 'the ball'), x2: extra(1, '11ed3e2s1dam', 'the moon'), x3: extra(2, '2t9fscn9st4', 'water'), x4: extra(3, '3vuv9u6zvu8s', 'the snow'),
    x5: extra(4, '1pr4kmp5r8qt', 'the tiny one'), x6: extra(5, '4w0x3q5yx1h', 'the night'), x7: extra(6, '2g2gi7jg4gy', 'the factory'), x8: extra(7, '3yuqsz4tvp8m', 'everything'), digger: play('1abclehogfb', 'a level with a digger'), crane: play('2hjdoomceia', 'a level with a crane'), pump: play('4gbafniokhd', 'a level with a pump'), loader: play('4lceghijkda', 'a level that opens on a ride'),
    // up, down and indoors, and one house hard against the next
    hills: play('1DABCDoGABo', 'hills and houses'), houses: play('3EFoHFEoCoA', 'a row of houses in the woods'),
    // every surprise, next to every kind of neighbour, by day and by night
    surprises: play('1pqsotvulxr', 'the example, which is nearly all surprises'), dark: play('4wsxtpluvqr', 'the dark, and a ride in it'), forest: play('3uuqqsstwvc', 'the same surprise twice running'), water: play('2ttppsswmqu', 'the crane behind the dark') };
  const want = process.argv.slice(2), jobs = Object.entries(all).filter(([k]) => !want.length || want.includes(k));
  // three at a time, and each level shuts its browser behind it: a finished one
  // left open goes on drawing
  let n = 0;
  await Promise.all([0, 1, 2].map(async () => { while (n < jobs.length) { const [k, f] = jobs[n++]; await f().catch((e) => ok(k, false, e.message.split('\n')[0])); } }));
  ok('no page errors', !errs.length, errs[0]);
  console.log(`\n${pass} passed, ${fail} failed`);
  await Promise.all(open.all.map((b) => b.close().catch(() => {}))); srv.close(); process.exit(fail ? 1 : 0);
})();
