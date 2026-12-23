// EERI — THE TRAILER, part 1: film the shots.
//
//   node film.cjs OUTDIR [WIDTH] [shot,shot]
//
// Films the REAL game, one frame at a time, on a clock this script owns: the
// page's rAF and performance.now are held and stepped 1/30 s per picture, so
// a machine with no GPU still gives perfectly even motion. Every sound the
// game asks for is written down with its time, and cut.cjs plays them back
// through the game's own AudioKit. Nothing here is drawn for the trailer: if
// it is in the film, it is in the game. Needs only `playwright` on NODE_PATH.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), FPS = 30;
const [, , OUT, W = '1920', ONLY] = process.argv;
const w = +W, h = Math.round(w * 9 / 16);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };

// A shot: which level, how long, a set-up, and what happens on each frame.
// These run IN THE PAGE. `H` is the small kit of helpers built below.
const SHOTS = {
  kid: { slug: 'eeri-1-1', secs: 3.8,
    setup: (E, H) => { H.put(5); H.lens(1.9, 'kid', -0.2, -0.42); },
    frame: (E, H, t) => { H.run(); H.lens(1.9 - 0.35 * H.ease(t / 4), 'kid', -0.2, -0.42); } },
  asleep: { slug: 'eeri-1-1', secs: 3.4,
    setup: (E, H) => { H.put(E.debug.machine().x - 5.6); H.lens(1.7, 'machine', 0.1, -0.42); },
    frame: (E, H, t) => { H.hold('right', E.debug.machine().x - E.player.x > 2.1); H.lens(1.7 + 0.5 * H.ease(t / 3.4), 'machine', 0.1, -0.42); } },
  wake: { slug: 'eeri-1-1', secs: 2.8,
    setup: (E, H) => { H.put(E.debug.machine().x - 2.1); H.lens(2.2, 'machine', 0.1, -0.42); },
    frame: (E, H, t, once) => { once(0.3, () => H.tap('action')); once(1.5, () => H.tap('jump')); H.lens(2.2 - 0.4 * H.ease((t - 1.2) / 1.6), 'machine', 0.1 - 0.4 * H.ease((t - 1.2) / 1.6), -0.42); } },
  smash: { slug: 'eeri-1-1', secs: 3.4, ride: true,
    setup: (E, H) => { H.lens(1.7, 'machine', -0.4, -0.42); },
    frame: (E, H, t) => { H.job(); H.lens(1.7, 'machine', -0.4, -0.42); } },
  pump: { slug: 'eeri-2-1', from: 1.7, secs: 2.8, ride: true,
    setup: (E, H) => { H.lens(1.5, 'machine', -0.4, -0.42); },
    frame: (E, H, t) => { H.job(); H.lens(1.5, 'machine', -0.4, -0.42); } },
  timber: { slug: 'eeri-3-2', from: 0.6, secs: 3.0, ride: true,
    setup: (E, H) => { H.lens(1.4, 'machine', -0.4, -0.45); },
    frame: (E, H, t) => { H.job(); H.lens(1.4, 'machine', -0.4, -0.45); } },
  night: { slug: 'eeri-4-1', secs: 3.0,
    setup: (E, H) => { H.put(2.5); H.lens(1.75, 'kid', -0.1, -0.45); },
    frame: (E, H, t) => { H.run(); H.lens(1.75 - 0.2 * H.ease(t / 4), 'kid', -0.1, -0.45); } },
  nightride: { slug: 'eeri-4-1', from: 2.7, secs: 2.8, ride: true,
    setup: (E, H) => { H.lens(1.5, 'machine', -0.4, -0.45); },
    frame: (E, H, t) => { H.job(); H.lens(1.5, 'machine', -0.4, -0.45); } },
  end: { slug: 'eeri-1-1', secs: 5.0, ride: true,
    setup: (E, H) => { H.lens(1.5, 'machine', 0, -0.55); },
    frame: (E, H, t, once) => { once(0.7, () => H.tap('jump')); H.lens(1.5 + 0.12 * H.ease(t / 5), 'machine', 0, -0.55); } },
};

const clockwork = () => {
  const real = { raf: requestAnimationFrame.bind(window), now: performance.now.bind(performance) };
  const F = window.__film = { on: false, t: 0, q: [], log: [] };
  window.requestAnimationFrame = (cb) => F.on ? F.q.push(cb) : real.raf(cb);
  performance.now = () => F.on ? F.t : real.now();
  F.start = () => { F.t = real.now(); F.on = true; };
  F.step = () => { F.t += 1000 / 30; const q = F.q; F.q = []; for (const cb of q) cb(F.t); };
};

const helpers = () => {
  const E = window.__eeri, F = window.__film, D = E.debug, cam = E.camera, held = {};
  const H = window.__H = {
    ease: (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); },
    hold: (k, on) => { if (!!held[k] !== on) { held[k] = on; on ? D.press(k) : D.release(k); } },
    tap: (k) => { D.press(k); F.later = [...(F.later || []), k]; },
    put: (x) => { D.setPos(x, 4.05); },
// Keep someone at a chosen spot in the picture (-1…1 both ways), on the
    // ground line, whatever the game's own camera is doing. Worked out inside
    // the draw, after the game has placed its camera, so it can never lag.
    lens: (zoom, who, sx, sy) => { H.want = { zoom, who, sx, sy }; },
    // right, and jump when a wall or a hole is coming: test/bot.cjs's rule
    run: () => {
      const q = E.player; H.hold('right', true);
      const at = (d) => E.level.groundTop(q.x + d, q.y + 0.1);
      const wall = E.level.solidCell(Math.floor(q.x + 1.25), Math.floor(q.y + 0.5));
      const bot = D.robots().some((r) => !r.dead && r.x - q.x > 0.4 && r.x - q.x < 2.1 && Math.abs(r.y - q.y) < 1.5);
      if (q.grounded && (wall || bot || at(0.8) < q.y - 0.5)) { H.hold('jump', true); H.jt = q.t; }
      if (held.jump && q.t - H.jt > 0.42) H.hold('jump', false);
    },
    // do what the bubble says, which test/readable.cjs proves is enough
    job: () => {
      const k = D.job() ? document.querySelector('#hint .key')?.textContent : '';
      H.hold('right', k === '▶'); H.hold('down', k === '▼');
    },
  };
  D.invincible(true);               // he hops them; a brush must not end the take
  let sx = null;
  E.scene.onBeforeRender = () => {
    const L = H.want; if (!L) return;
    const x = L.who === 'kid' ? E.player.x : D.machine().x;
    sx = sx === null || Math.abs(x - sx) > 3 ? x : sx + (x - sx) * 0.35;
    cam.clearViewOffset(); cam.zoom = 1; cam.updateProjectionMatrix();
    const v = new E.THREE.Vector3(sx, 4, 0).project(cam);
    cam.zoom = L.zoom;
    cam.setViewOffset(1000, 1000, 500 * (L.zoom * v.x - L.sx), 500 * (L.sy - L.zoom * v.y), 1000, 1000);
  };
  for (const m of ['jump', 'land', 'bolt', 'mount', 'stomp', 'horn', 'dismount', 'boom', 'clank', 'thunk', 'warn', 'splat', 'idleLoad']) {
    const was = E.audio[m]; if (!was) continue;
    E.audio[m] = (...a) => { if (F.on && F.t0) F.log.push([+((F.t - F.t0) / 1000).toFixed(3), m, a]); };
  }
};

(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d);
  }));
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/index.html?skip&look=high`;
  const film = async (name) => {
    const s = SHOTS[name], dir = path.join(OUT, name);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', (e) => console.log(name, 'PAGE ERROR', e.message));
    await p.addInitScript(clockwork);
    await p.goto(`${base}#${s.slug}`);
    await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && window.__eeri.player.grounded, null, { timeout: 60000 });
    await p.waitForLoadState('load'); await p.waitForTimeout(2500);
    await p.evaluate(helpers);
    await p.evaluate(({ setup, frame, ride }) => {
      const F = window.__film, H = window.__H, E = window.__eeri;
      F.frame = eval('(' + frame + ')'); F.setup = eval('(' + setup + ')');
      if (ride) { H.put(E.debug.machine().x - 1.2); }
      F.setup(E, H); F.start();
    }, { setup: String(s.setup), frame: String(s.frame), ride: s.ride });
    await p.waitForFunction(() => window.__film.q.length > 0, null, { polling: 50 });
    await p.evaluate(async (ride) => {
      const F = window.__film, E = window.__eeri, H = window.__H, breathe = () => new Promise((r) => setTimeout(r, 0));
      const quiet = () => { for (const k of F.later || []) E.debug.release(k); F.later = []; };
      // let the camera arrive before the first picture; climb in if the shot opens in the cab
      for (let i = 0; i < 75; i++) { if (ride && i === 5) H.tap('action'); F.step(); quiet(); await breathe(); }
      F.t0 = F.t; F.log = []; F.done = new Set();
    }, s.ride);
    // `from` seconds are acted but not photographed
    const skip = Math.round((s.from || 0) * FPS), n = Math.round(s.secs * FPS);
    for (let i = -skip; i < n; i++) {
      const url = await p.evaluate(({ i, skip }) => {
        const F = window.__film, t = (i + skip) / 30;
        if (i === 0) { F.t0 = F.t; F.log = []; }
        const once = (at, fn) => { if (t >= at && !F.done.has(at)) { F.done.add(at); fn(); } };
        F.frame(window.__eeri, window.__H, t, once);
        F.step(); for (const k of F.later || []) window.__eeri.debug.release(k); F.later = [];
        return i < 0 ? '' : document.querySelector("canvas").toDataURL('image/jpeg', 0.93);
      }, { i, skip });
      if (i < 0) { await p.waitForTimeout(0); continue; }
      fs.writeFileSync(path.join(dir, String(i).padStart(4, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    }
    fs.writeFileSync(path.join(dir, 'sound.json'), JSON.stringify(await p.evaluate(() => window.__film.log)));
    await b.close(); console.log(name, n, 'frames');
  };
  const todo = ONLY ? ONLY.split(',') : Object.keys(SHOTS);
  await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const n = todo.shift(); await film(n).catch((e) => console.log(n, 'FAILED', e.message.slice(0, 300))); } }));
  srv.close();
})();
