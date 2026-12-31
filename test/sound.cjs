// EERI: the band and the toy box (js/music.js, js/audio.js, js/audio-kit.js): a tune for every world, an arrangement
// for every level, parts that come and go with what he does, two switches, and a game that still works with no files.
// `node test/sound.cjs [band|worlds|kit|menu|none|resting]`
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
let pass = 0, fail = 0;
const ok = (n, c, more = '') => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  → ' + JSON.stringify(more)}`); };
const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => {
  r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url.split('?')[0])] || (q.url.startsWith('/?') ? 'text/html' : 'application/octet-stream') }); r.end(b);
}));
const only = process.argv.slice(2), on = (n) => !only.length || only.includes(n);
const SAVE = (more) => JSON.stringify({ v: 1, at: 0, seen: true, lv: {}, plans: [], ...more });
(async () => {
  const { slugOf } = await import(path.join(ROOT, 'js/levelid.js')), DONE = (...n) => SAVE({ lv: Object.fromEntries(n.map((i) => [i, { b: 90, g: [], f: [], done: true }])) });
  await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errs = [];
  const open = async (room, save, still, before, music = '&music&kit') => {
    const p = await (await b.newContext({ viewport: { width: 480, height: 270 }, ...(still ? { reducedMotion: 'reduce' } : {}) })).newPage(); p.on('pageerror', (e) => errs.push(`${room}: ${e.message}`));
    await p.addInitScript((save) => {
      if (save && !sessionStorage.put) { localStorage.eeriSave = save; sessionStorage.put = 1; }
      window.pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }); window.PADS = []; navigator.getGamepads = () => window.PADS;
      window.D = () => __eeri.debug; window.P = () => __eeri.player; window.M = () => D().mate(); window.T = (t, k = 0) => D().siteEvents().filter((e) => e.constructor.name === t)[k];
      const now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window); let at = null, Q = [];
      performance.now = () => at ?? now(); window.requestAnimationFrame = (f) => (at === null ? raf(f) : Q.push(f)); window.own = () => { at = now(); return new Promise((go) => { let n = 0; const t = setInterval(() => { if (Q.length || ++n > 300) { clearInterval(t); go(); } }, 30); }); };
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const real = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (at === null) return real.apply(this, a); }; }
      window.play = (keys, frames, until, two = []) => { keys.forEach((k) => D().press(k)); two.forEach((k) => D().press2(k)); let n = 0; while (n < frames && !(until && until())) { at += 1000 / 60; const q = Q; Q = []; q.forEach((f) => f(at)); n++; } keys.forEach((k) => D().release(k)); two.forEach((k) => D().release2(k)); return n; };
      // the ball, thrown from where he stands: it finds the nearest thing by itself
      window.lob = (n = 90, until) => { play(['action'], 3); return play([], n, until); };
      window.at = (x, y = 4.05) => { D().setPos(x, y, true); P().mercyT = 0; };
    }, save);
    await before?.(p); await p.goto(`http://localhost:${srv.address().port}/?skip${music}#${slugOf(room)}`); await p.waitForFunction(() => window.__eeri && !document.getElementById('boot') && __eeri.player.grounded, null, { timeout: 90000 });
    await p.keyboard.press('Shift'); await p.waitForTimeout(100); return p;
  };
  const shut = (p) => p.context().close(), both = async (room, f) => { for (const still of [false, true]) { const p = await open(room, null, still); await f(p, still ? 'standing still: ' : ''); await shut(p); } };

  const A = (p) => p.evaluate(() => D().audio()), until = (p, f, t = 25000) => p.waitForFunction(f, null, { timeout: t, polling: 100 }).then(() => true, () => false);
  const own = async (p) => { await p.evaluate(() => window.own()); await p.waitForTimeout(200); };
  // how loud a part really is, over a quarter of a second, measured on the wire
  const HEAR = `window.hear = async (k) => { const K = D().kit, n = k ? K.music.now?.parts[k]?.g : K.master; if (!n) return -1; const a = K.ctx.createAnalyser(); a.fftSize = 8192; n.connect(a); let top = 0; const d = new Float32Array(8192); for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 120)); a.getFloatTimeDomainData(d); top = Math.max(top, Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length)); } n.disconnect(a); return top; }`;

  // the loudest twentieth of a second of one sound, as it leaves the game
  const LOUD = `window.NAMES = ['jump', 'land', 'bolt', 'mount', 'stomp', 'horn', 'beep', 'clap', 'sigh', 'toot', 'chuff', 'found', 'friend', 'gong', 'toss', 'squeak', 'baa', 'cluck', 'gold', 'splash', 'hoot', 'oink', 'moo', 'neigh', 'bleat', 'quack', 'bark', 'crow', 'moose', 'snore', 'growl', 'yip', 'boing', 'dismount', 'thock', 'knock', 'chime', 'boom', 'clank', 'thunk', 'warn', 'splat'];
    window.loud = async (n) => { const K = D().kit; K.ensure(); K.near = {}; if (!window.ear) { ear = K.ctx.createAnalyser(); ear.fftSize = 2048; K.master.connect(ear); } const d = new Float32Array(2048); let top = 0; K[n](1); const t = Date.now(); while (Date.now() - t < 650) { await new Promise((r) => setTimeout(r, 8)); ear.getFloatTimeDomainData(d); top = Math.max(top, Math.sqrt(d.reduce((a, v) => a + v * v, 0) / 2048)); } return +top.toFixed(4); };`;

  if (on('band')) {
    const p = await open(0); await p.evaluate(HEAR);
    ok('all four parts of the tune come in', await until(p, () => D().audio().music.parts.length === 4), await A(p));
    let a = await A(p); ok('level 1 plays World 1, first arrangement', a.music.name === 'site' && a.music.lead === 1, a.music);
    const sync = await p.evaluate(() => { const m = D().kit.music.now, s = Object.values(m.parts).map((q) => [q.s.loopEnd - q.s.loopStart, q.s.loop, q.s.playbackRate.value]); return s.every((q) => Math.abs(q[0] - m.L) < 0.001 && q[1] && q[2] === s[0][2]); });
    ok('the parts are the same length and go round together', sync);
    await p.waitForTimeout(600);
    let h = await p.evaluate(async () => { const o = {}; for (const k of ['bed', 'lead', 'drive', 'sneak']) o[k] = await hear(k); o.all = await hear(); return o; });
    ok('on foot: the band and the tune, nothing else', h.bed > 0.01 && h.lead > 0.005 && h.drive < 0.002 && h.sneak < 0.002, h);
    ok('…and it does not get anywhere near too loud', h.all > 0.01 && h.all < 0.4, h.all);
    await own(p);
    const st = await p.evaluate(async () => {
      const w = () => ({ ...D().audio().music.want }), o = {}; D().invincible(true); at(6); play([], 30); play([], 330); o.rest = w(); play(['right'], 20); o.go = w();
      const r = D().robotsLive().find((q) => !q.dead); if (r) { at(r.x - 4, r.y + 0.1); play([], 6); o.near = w(); at(4.5); play([], 200); play(['right'], 10); o.away = w(); }
      const e = __eeri.exc; at(e.x - 1.9); play([], 40); for (let k = 0; k < 6 && __eeri.mode() !== 'riding'; k++) { play(['action'], 4); play([], 50); } o.mode = __eeri.mode(); o.drive = w(); play(['right'], 40); o.engine = D().audio().engine;
      for (let k = 0; k < 6 && __eeri.mode() === 'riding'; k++) { play(['action'], 4); play([], 50); } o.out = w(); play([], 200); o.quiet = D().audio().engine; return o;
    });
    ok('he stands about: the tune sits down, the band plays on', st.rest.lead < 0.2 && st.rest.bed === 1, st); ok('he goes on: the tune gets up', st.go.lead === 1, st.go);
    ok('a robot near: tiptoe', st.near?.sneak === 1 && st.near.lead < 0.5, st.near); ok('…and when it is behind him, not', st.away?.sneak === 0 && st.away.lead === 1, st.away);
    ok('in a machine: the brass, and an engine', st.mode === 'riding' && st.drive.drive === 1 && st.engine, st); ok('out of it: neither', st.out.drive === 0 && !st.quiet, st);
    await p.evaluate(() => D().kit.music.clear()); await p.waitForTimeout(700); a = await A(p); ok('the end of a level: the band stands up', a.music.jingles === 1 && !a.music.parts.length, a.music);
    await shut(p);
  }
  if (on('worlds')) {
    const { TUNES } = await import(path.join(ROOT, 'js/audio-kit.js')); const want = [[1, 'site', 2], [2, 'site', 3], [3, 'pipes', 1], [7, 'forest', 2], [11, 'night', 3], [13, 'farm', 2], [15, 'yard', 1]];
    const p = await open(want[0][0]);
    for (const [i, n, l] of want) {
      if (i !== want[0][0]) await p.evaluate((i) => D().goSite(i), i);
      const got = await until(p, `D().audio().music.name === '${n}' && D().audio().music.lead === ${l} && D().audio().music.parts.length === 4`, 40000), a = await A(p);
      ok(`level ${i + 1} plays ${n}, arrangement ${l}`, got && a.music.kept.length === 4 && TUNES[n] > 30, a.music);
    }
    await shut(p);
  }
  if (on('kit')) {
    const p = await open(0); await p.evaluate(HEAR); ok('the toy box arrives', await until(p, () => D().audio().box), await A(p));
    const r = await p.evaluate(async () => {
      const { KIT } = await import([...performance.getEntriesByType('resource')].map((e) => e.name).find((n) => n.includes('audio-kit'))), K = D().kit, q = K.box, d = q.data.getChannelData(0), sr = q.data.sampleRate, o = { lead: q.lead, bad: [], n: 0 };
      for (const [n, [a, l]] of Object.entries(KIT)) { const s = Math.round((q.lead + 0.2 + a) * sr), e = Math.round(l * sr); let head = 0, pre = 0, top = 0; for (let i = 0; i < e; i++) { const v = Math.abs(d[s + i] || 0); top = Math.max(top, v); if (i < sr * 0.12) head = Math.max(head, v); } for (let i = Math.round(sr * 0.03); i < sr * 0.05; i++) pre = Math.max(pre, Math.abs(d[s - i] || 0)); o.n++; if (top < 0.1 || top > 1.05 || (n !== 'engine' && (head < top * 0.15 || pre > 0.06))) o.bad.push([n, +top.toFixed(2), +head.toFixed(2), +pre.toFixed(2)]); }
      const names = ['jump', 'land', 'bolt', 'mount', 'stomp', 'horn', 'beep', 'clap', 'sigh', 'toot', 'chuff', 'found', 'friend', 'gong', 'toss', 'squeak', 'baa', 'cluck', 'oink', 'moo', 'neigh', 'bleat', 'quack', 'bark', 'crow', 'moose', 'snore', 'growl', 'yip', 'boing', 'dismount', 'boom', 'clank', 'thunk', 'warn', 'splat', 'gold', 'splash', 'step', 'hoot'];
      let old = 0; const osc = K.ctx.createOscillator.bind(K.ctx); K.ctx.createOscillator = () => { old++; return osc(); }; const none = names.filter((n) => typeof K[n] !== 'function'); o.none = none;
      for (const n of names) { K[n](1); await new Promise((r) => setTimeout(r, 25)); } for (const w of ['mole', 'paint', 'mixer', 'frog', 'crab', 'drip', 'owl', 'beaver', 'hedgehog', 'moth', 'bat', 'barrow', 'churn', 'forklift']) K.folk(w); o.old = old;
      o.up = [0, 1, 2, 5].map((n) => +K._up(n).toFixed(3)); return o;
    });
    ok('every sound is where the list says, starts at once, and is not cut into', !r.bad.length, r.bad); ok('every noise the game makes comes out of the box', !r.none.length && r.old === 0, [r.none, r.old]);
    ok('bolts climb a scale', r.up[0] < r.up[1] && r.up[1] < r.up[2] && Math.abs(r.up[3] / r.up[0] - 2) < 0.01, r.up);
    await shut(p);
  }
  if (on('menu')) {
    const p = await open(0); await until(p, () => D().audio().box && D().audio().music.parts.length === 4); await own(p);
    const press = (s) => p.evaluate((s) => { const b = document.querySelector(`#menuSound [data-s="${s}"]`); b.click(); return [b.getAttribute('aria-pressed'), b.textContent]; }, s);
    await p.evaluate(() => { play(['menu'], 3); play([], 3); }); let a = await A(p); ok('behind the menu the band plays quietly', a.music.level < 0.5, a.music);
    const m = await press('music'); a = await A(p); ok('MUSIC off', m[0] === 'false' && a.music.vol === 0 && a.on, [m, a]); const s = await press('sound'); a = await A(p); ok('SOUNDS off', s[0] === 'false' && !a.on, s);
    const box = await p.evaluate(() => [...document.querySelectorAll('#menuSound button')].map((b) => { const r = b.getBoundingClientRect(); return [r.width, r.height, b.scrollWidth <= b.clientWidth + 1]; })); ok('the switches are big enough for a finger', box.length === 2 && box.every((q) => q[0] > 44 && q[1] >= 44 && q[2]), box);
    await p.reload(); await p.waitForFunction(() => window.__eeri && __eeri.player.grounded, null, { timeout: 60000 }); await p.keyboard.press('Shift'); await p.waitForTimeout(500); a = await A(p); ok('…and still off tomorrow', !a.on && a.music.vol === 0 && !a.music.parts.length, a);
    await own(p); await p.evaluate(() => { play(['menu'], 3); play([], 3); }); await press('music'); await press('sound'); ok('on again: the band comes back', await until(p, () => D().audio().on && D().audio().music.parts.length >= 2), await A(p));
    await shut(p);
  }
  if (on('none')) {
    const p = await open(0, null, false, (p) => p.route('**/*.mp3*', (r) => r.abort())); await p.waitForTimeout(800); await own(p);
    const r = await p.evaluate(() => { const K = D().kit; let n = 0; const osc = K.ctx.createOscillator.bind(K.ctx); K.ctx.createOscillator = () => { n++; return osc(); }; K.jump(); K.bolt(3); K.horn(); K.gold(); K.folk('mole'); const x = P().x; play(['right'], 60); K.music.clear(); return { n, went: P().x - x, a: D().audio() }; });
    ok('no files: the old noises, no music, and the game goes on', r.n >= 5 && r.went > 2 && !r.a.box && !r.a.music.parts.length, r); await shut(p);
  }
  // the music is resting (PLAYS in js/music.js): not a note of it is fetched, there is no switch for it, and every sound is there
  if (on('resting')) {
    const got = [], p = await open(0, null, false, (p) => p.on('request', (r) => /\.mp3/.test(r.url()) && got.push(r.url())), ''); await p.waitForTimeout(600); await own(p); await p.evaluate(LOUD);      // no drawing while it listens
    const r = await p.evaluate(async () => { const K = D().kit, o = { heard: {}, none: [] }; for (const n of NAMES) { o.heard[n] = await loud(n); if (o.heard[n] < 0.0002) o.none.push(n); } return o; });
    ok('every sound is heard', !r.none.length, [r.none, r.heard]); ok('…and none of them is loud', Object.values(r.heard).every((v) => v < 0.12), r.heard);
    if (process.env.SAY) console.log(JSON.stringify(r.heard));
    const q = await p.evaluate(async () => {
      const e = __eeri.exc, K = D().kit, o = {}; D().invincible(true); play(['right'], 60); o.foot = D().audio().engine; at(e.x - 1.9); play([], 40); for (let k = 0; k < 6 && __eeri.mode() !== 'riding'; k++) { play(['action'], 4); play([], 50); } play(['right'], 40); o.mode = __eeri.mode(); o.ride = D().audio().engine;
      for (let k = 0; k < 6 && __eeri.mode() === 'riding'; k++) { play(['action'], 4); play([], 50); } play([], 200); o.out = D().audio().engine;
      let n = 0; const src = K.ctx.createOscillator.bind(K.ctx); K.ctx.createOscillator = () => { n++; return src(); }; for (let k = 0; k < 12; k++) K.clank(); o.pile = n; n = 0; K.music.clear(); await new Promise((r) => setTimeout(r, 300)); o.flag = n;
      play(['menu'], 3); play([], 3); o.menu = [...document.querySelectorAll('#menuSound button')].map((b) => [b.dataset.s, b.getBoundingClientRect().height]); o.a = D().audio(); return o; });
    ok('no recording and no tune is fetched', !got.length && !q.a.box && !q.a.recorded && !q.a.music.parts.length && q.a.music.vol === 0, [got, q]); ok('the engine hums in a machine, and only there', q.mode === 'riding' && !q.foot && q.ride && !q.out, q);
    ok('twelve crates at once are one clank', q.pile === 1, q.pile); ok('the flag still has its sound', q.flag >= 1, q.flag); ok('one switch in the menu: SOUNDS', q.menu.length === 1 && q.menu[0][0] === 'sound' && q.menu[0][1] >= 44, q.menu); await shut(p);
    if (process.env.SAY) { const p = await open(0, null, false, null, '&kit'); await until(p, () => D().audio().box); await own(p); await p.evaluate(LOUD); console.log('RECORDED ' + JSON.stringify(await p.evaluate(async () => { const o = {}; for (const n of NAMES) o[n] = await loud(n); return o; }))); await shut(p); }
  }
  ok('no page errors', !errs.length, errs); console.log(`${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
})();
