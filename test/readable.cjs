// EERI readable gate: can somebody who can ALMOST read play World 1?
//
// The other gates prove a level can be finished. This one holds the things
// the owner's six-year-old got stuck on (2026-12-23): machines that hurt you
// before you knew what they were, prompts that were sentences, a machine with
// no visible reason, and a jump that punished a quick tap.
//
// Run: NODE_PATH=$(npm root -g) node test/readable.cjs
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('no'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
let pass = 0, fail = 0;
const ok = (n, c, d) => { c ? (pass++, console.log('  ok   ' + n)) : (fail++, console.log('  FAIL ' + n + (d !== undefined ? ' → ' + d : ''))); };

// ---- the words: one or two, short, in every language ---------------------
{
  const src = fs.readFileSync(path.join(ROOT, 'js', 'lang.js'), 'utf8');
  const cues = [...src.matchAll(/^\s{4}(h[A-Z]\w*): '([^']*)'/gm)];
  const long = cues.filter(([, k, v]) => v.split(/\s{4,}/).some((half) => {
    const w = half.replace(/[◀▶▲▼ⒶⒷ]/g, '').trim();
    return w.length > 14 || w.split(/\s+/).length > 3;
  }));
  ok('every cue is a word or two, never a sentence', long.length === 0, long.map((m) => m[2]).join(' | '));
}

srv.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${srv.address().port}/index.html?skip`;
  const b = await chromium.launch();
  const errors = [];
  // a phone held upright, in Finnish: the hardest place to read this game
  const open = async (slug) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'fi-FI', reducedMotion: 'reduce' });
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(slug + ': ' + e.message));
    await p.goto(`${base}#${slug}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded,
      null, { timeout: 60000 });
    return p;
  };

  const world1 = async (slug) => {
    const p = await open(slug);
    const m = await p.evaluate(() => window.__eeri.debug.machine());
    ok(`${slug}: the ${m.kind} is asleep`, m.asleep === true);

    // the set: everything is somewhere, no hole is painted shut, and the only
    // big machine near the ride IS the ride
    const set = await p.evaluate(() => {
      const E = window.__eeri, lost = [], lids = [], big = [], m = E.debug.machine(); let printed = 0;
      E.scene.updateMatrixWorld(true);
      E.scene.traverse((o) => {
        const e = o.matrixWorld.elements;
        if (![e[12], e[13], e[14]].every(Number.isFinite)) lost.push(o.name || o.type);
        if (/^set:set(DumpTruck|Forklift|Roller|CherryPicker|PipeLayer)$/.test(o.name) && Math.abs(e[12] - m.x) < 14) big.push(o.name);
        // the printed face of the ground (js/crust.js), quad by quad: there is earth behind every bit of it
        if (o.name === 'crust:print' && e[14] > 0) {
          const at = o.geometry.attributes.position, ix = o.geometry.index, L = E.player.level;
          for (let k = 0; k < ix.count; k += 6) {
            const a = ix.getX(k), c = ix.getX(k + 2), y = Math.floor((at.getY(a) + at.getY(a + 1)) / 2);
            if (y < 1 || y > 3) continue;
            printed++;
            for (const x of [at.getX(a) + 0.05, (at.getX(a) + at.getX(c)) / 2, at.getX(c) - 0.05]) {
              if (x > 0 && x < L.w && (!L.solidCell(Math.floor(x), y) || 'LT'.includes(L.map[L.map.length - 1 - y][Math.floor(x)]))) { lids.push([Math.floor(x), y]); break; }
            }
          }
        }
      });
      return { lost, lids, big, printed };
    });
    ok(`${slug}: nothing in the set is placed nowhere`, set.lost.length === 0, set.lost.slice(0, 5).join(' '));
    ok(`${slug}: no hole is painted over`, set.printed > 20 && set.lids.length === 0, JSON.stringify(set.lids.slice(0, 5)));
    ok(`${slug}: the only big machine near the ride is the ride`, set.big.length === 0, set.big.join(' '));

    // stand right in front of it, where the bucket used to land
    const hit = await p.evaluate(async () => {
      const E = window.__eeri, m = E.debug.machine();
      E.debug.setPos(m.x - 2.2, 4.05);
      E.player.kid.setFace(1);
      const t0 = E.player.t; let struck = false;
      while (E.player.t - t0 < 4) { await new Promise((r) => setTimeout(r, 30)); struck ||= E.player.mercyT > 0; }
      return struck;
    });
    ok(`${slug}: standing beside it for four seconds costs nothing`, !hit);

    // let the camera arrive, then ask what is in the picture
    await p.waitForFunction(() => {
      const x = window.__eeri.debug.camera().x, w = window.__cx; window.__cx = x;
      return w !== undefined && Math.abs(w - x) < 0.01;
    }, null, { timeout: 20000, polling: 500 }).catch(() => {});
    const seen = await p.evaluate(() => {
      const D = window.__eeri.debug, m = D.machine(), j = D.job();
      return { m: D.onScreen(m.x, 5).x, j: D.onScreen(j.x, j.y).x };
    });
    ok(`${slug}: the machine and its job are in one upright picture`,
      Math.abs(seen.m) < 0.95 && Math.abs(seen.j) < 1, JSON.stringify(seen));

    const cue = await p.evaluate(() => {
      const h = document.getElementById('hint'), r = h.getBoundingClientRect();
      const pad = document.getElementById('pad').getBoundingClientRect();
      return { key: h.querySelector('.key')?.textContent, pic: !!h.querySelector('.pic svg'),
        word: h.querySelector('em')?.textContent, l: r.left, r: r.right, b: r.bottom, padTop: pad.top,
        lit: document.getElementById('tA').classList.contains('call') };
    });
    ok(`${slug}: the cue is a button, a picture and a word`, cue.key === 'B' && cue.pic && cue.word === 'KYYTIIN!', JSON.stringify(cue));
    ok(`${slug}: …it is all on the screen, and above the pad`, cue.l >= 0 && cue.r <= 390 && cue.b < cue.padTop, JSON.stringify(cue));
    ok(`${slug}: …and the B on the pad lights up`, cue.lit);

    // Ⓑ in, Ⓐ toots, Ⓑ out
    const tap = (n) => p.evaluate((k) => { window.__eeri.debug.press(k); window.__eeri.debug.release(k); }, n);
    await tap('action');
    const rode = await p.waitForFunction(() => window.__eeri.mode() === 'riding', null, { timeout: 20000 }).then(() => true).catch(() => false);
    ok(`${slug}: B wakes it and he is in`, rode && !(await p.evaluate(() => window.__eeri.debug.machine().asleep)));
    // drive when the cue says drive, hold when it says hold, and nothing else:
    // if following the pictures does not finish the job, the pictures lie
    const did = await p.evaluate(async () => {
      const D = window.__eeri.debug, T = Date.now();
      const said = new Set();
      while (D.job() && Date.now() - T < 45000) {
        const k = document.querySelector('#hint .key')?.textContent;
        said.add(document.querySelector('#hint em')?.textContent);
        if (k === '▶') D.press('right'); else D.release('right');
        if (k === 'A') { D.press('jump'); await new Promise((r) => setTimeout(r, 40)); D.release('jump'); }
        if (k === '▼') D.press('down'); else D.release('down');
        await new Promise((r) => setTimeout(r, 40));
      }
      D.release('right'); D.release('down');
      return { done: !D.job(), said: [...said] };
    });
    ok(`${slug}: doing only what the cue says finishes the job (${did.said.join(' ')})`, did.done);
    await tap('jump');
    await p.waitForTimeout(900);
    ok(`${slug}: A in the cab does not throw him out`, await p.evaluate(() => window.__eeri.mode()) === 'riding');
    await tap('action');
    ok(`${slug}: B does let him out`,
      await p.waitForFunction(() => window.__eeri.mode() === 'foot', null, { timeout: 20000 }).then(() => true).catch(() => false));
    return p;
  };

  // WORLDS 2 TO 4. The machine here is awake and its job is often on another
  // screen, so: the cab side is safe, under the arm it never says "climb in",
  // it bumps him once and then holds still, and a far job hangs over the
  // machine as a photograph, all of it on an upright phone.
  const awake = async (slug) => {
    const p = await open(slug);
    const r = await p.evaluate(async () => {
      const E = window.__eeri, D = E.debug, P = E.player, X = D.machine().x;
      const word = () => document.querySelector('#hint em')?.textContent;
      const stay = async (dx, sec, once) => {
        P.mercyT = 0; D.setPos(X + dx, 4.05);
        const t0 = P.t; let hits = 0, was = false; const said = new Set();
        while (P.t - t0 < sec && !(once && hits)) {
          const on = P.mercyT > 1; if (on && !was) hits++; was = on;
          if (!hits && P.t - t0 > 0.4 && Math.abs(P.x - X - dx) < 0.3) said.add(word());
          await new Promise((q) => setTimeout(q, 10));
        }
        return { hits, said: [...said] };
      };
      const naps = D.machine().asleep, cab = await stay(-2.2, 4);
      const m = D.machine(), j = D.job(), far = Math.abs(D.onScreen(j.x, j.y).x) > 1;
      const b = m.board && [D.onScreen(m.board.x - 1.4, m.board.y).x, D.onScreen(m.board.x + 2.1, m.board.y + 1.1)];
      const arm = await stay(2, 13, true);
      const waits = D.machine().waits, again = await stay(2, 5);
      return { naps, cab, arm, again, waits, far, board: b && { l: b[0], r: b[1].x, top: b[1].y } };
    });
    ok(`${slug}: the cab side is safe, and says so`, r.cab.hits === 0 && r.cab.said.includes('KYYTIIN!'), JSON.stringify(r.cab));
    // the two that sleep until he wakes them have nothing that swings
    if (r.naps) ok(`${slug}: it is asleep, so nowhere beside it is a wait or a bump`, r.arm.hits === 0 && r.arm.said.join() === 'KYYTIIN!', JSON.stringify(r.arm));
    else ok(`${slug}: under the arm it says wait, never climb in`, !r.arm.said.includes('KYYTIIN!'), JSON.stringify(r.arm));
    ok(`${slug}: it bumps him once at most, then holds still`, r.arm.hits <= 1 && r.again.hits === 0 && (r.waits || !r.arm.hits), JSON.stringify(r));
    ok(`${slug}: ${r.far ? 'the far job hangs over the machine, whole' : 'the job is in the same picture'}`,
      r.far ? !!r.board && r.board.l > -1 && r.board.r < 1 && r.board.top < 1 : true, JSON.stringify(r.board));
    await p.context().close();
  };

  // the jump, stepped at 60 Hz through the shipping Player: no wall clock
  const jumps = async (p) => {
    const r = await p.evaluate(async () => {
      const v = document.querySelector('script[src*="main.js"]').src.split('?')[1];
      const { Player } = await import(`./js/kid.js?${v}`);
      const { Level } = await import(`./js/level.js?${v}`);
      const nop = () => {};
      const part = { position: { set: nop }, rotation: {}, scale: { setScalar: nop, set: nop }, material: {} };
      const stub = { group: part, shadow: part, face: 1, setFace: nop, pose: nop, act: nop };
      const world = (solid) => {
        const l = Object.create(Level.prototype); l.hills = [];
        l.solidCell = (c, cy) => cy < 0 || solid(c, cy);
        l.platforms = []; l.def = {};
        for (const k of ['climbable', 'tarpAt', 'beltAt', 'waterAt']) l[k] = () => false;
        l.fallRespawn = () => ({ x: -99, y: 4 });
        l.climbTop = () => null;
        return l;
      };
      const go = (l, at, hold) => {
        const q = new Player(l, { x: 0, y: 4 }, stub), pr = {};
        const i = { down: { right: true }, axis: () => 1, take: (n) => { const w = !!pr[n]; pr[n] = false; return w; } };
        let top = 4, j = -1;
        for (let t = 0; t < 3.4; t += 1 / 60) {
          if (j < 0 && q.x >= at) { pr.jump = true; i.down.jump = true; j = t; }
          if (j >= 0 && t - j >= hold) i.down.jump = false;
          q.update(1 / 60, i); top = Math.max(top, q.y);
        }
        return { top: top - 4, x: q.x };
      };
      const step = (h) => world((c, cy) => cy < 4 || (c >= 10 && cy < 4 + h));
      const any = (l, hold, past) => { let n = 0; for (let x = 5; x < 9.7; x += 0.05) if (go(l, x, hold).x > past) n++; return n; };
      const flat = world((c, cy) => cy < 4);
      return { tap: go(flat, 3, 0.06).top, full: go(flat, 3, 1).top, tapStep: any(step(1), 0.06, 10.3), bank: any(step(3), 1, 10.3) };
    });
    ok('a quick tap is a real hop, over one tile', r.tap > 1.2 && r.tap < 1.8, r.tap);
    ok('…and clears a one-tile step from many places', r.tapStep > 20, r.tapStep);
    ok('a held jump is the same jump it always was', r.full > 2.5 && r.full < 2.85, r.full);
    ok('a three-tile bank is never jumped, from anywhere', r.bank === 0, r.bank);
  };

  try {
    // `node test/readable.cjs eeri-3` runs that world's machines and no more, `base` the rest
    if (!process.argv[2] || process.argv[2] === 'base') {
    // two at a time: these are software-rendered pages and they share a CPU
    await Promise.all([
      (async () => { const p = await world1('eeri-1-1'); await jumps(p); await p.context().close(); })(),
      (async () => { const p = await world1('eeri-1-2'); await p.context().close(); })(),
    ]);
    await Promise.all([
      (async () => { const p = await world1('eeri-1-3'); await p.context().close(); })(),
      (async () => {
        const p = await open('eeri-2-1');
        ok('World 2 keeps the machine that works on its own',
          await p.evaluate(() => { const m = window.__eeri.debug.machine(); return !m.asleep && !m.tamed; }));
        // walked past it to the job: the cue points back
        await p.evaluate(() => { const E = window.__eeri; E.debug.setPos(E.debug.job().x - 4, 4.05); });
        const back = await p.waitForFunction(() => {
          const h = document.getElementById('hint');
          return h.classList.contains('off-l') && h.querySelector('.key')?.textContent === '◀';
        }, null, { timeout: 15000 }).then(() => true).catch(() => false);
        ok('stood at a job with the machine left behind, the cue points back at it', back,
          await p.evaluate(() => document.getElementById('hint').className + ' ' + document.getElementById('hint').textContent));
        await p.context().close();
      })(),
      (async () => {
        // THE LIP. A jump that lands with only his toes on the far side must
        // carry on or fall in; it once hung him there for as long as you held
        // the stick. Stepped by hand at four frame rates, since the wobble was
        // worst on a slow one.
        const p = await open('eeri-2-3');
        const worst = await p.evaluate(() => {
          const E = window.__eeri, P = E.player; let most = 0, got = 0;
          E.debug.press('right');
          for (const fps of [20, 30, 60, 120]) for (let y = 3.8; y < 4; y += 0.02) for (const vy of [-2, -6, -12]) {
            Object.assign(P, { x: 20.55, y, vx: 5.8, vy, grounded: false, toe: null });
            let on = 0;
            for (let t = 0; t < 1; t += 1 / fps) {
              P.update(1 / fps, E.input);
              if (P.x > 20.4 && P.x < 21.35 && P.y > 3.6 && P.y < 4.1) { on += 1 / fps; most = Math.max(most, on); }
              if (P.x > 21.4) { got++; break; }
            }
          }
          E.debug.release('right');
          return { most: +most.toFixed(2), got };
        });
        ok('toes on the far side of a hole never hang there', worst.most < 0.5 && worst.got > 20, JSON.stringify(worst));
        await p.context().close();
      })(),
    ]);
    }
    for (const set of [['eeri-2-1', 'eeri-2-2', 'eeri-2-3'], ['eeri-3-1', 'eeri-3-2', 'eeri-3-3'], ['eeri-4-1', 'eeri-4-2', 'eeri-4-3'], ['eeri-farm-1', 'eeri-farm-2', 'eeri-farm-3'], ['eeri-6-1', 'eeri-6-2', 'eeri-6-3']]) {
      if (!process.argv[2] || set[0].startsWith(process.argv[2])) await Promise.all(set.map(awake));
    }
  } catch (e) { ok('the run itself', false, e.message); }
  ok('no page errors', errors.length === 0, errors.join(' | '));
  await b.close(); srv.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
});
