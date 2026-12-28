// EERI: the small animals (js/life.js), the farm's own five workers (js/folk.js) and the
// six gates (js/gate.js), and what is inside the houses (js/land-events.js). What moves is stepped by hand, so a slow machine is no slower to be right.
//   node test/life.cjs [animals | workers | gates | rooms]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
let pass = 0, fail = 0; const ok = (n, c, d) => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c || !d ? '' : ` → ${d}`}`); };
const V = /main\.js\?v=(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))[1], want = process.argv.slice(2), on = (k) => !want.length || want.includes(k);
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (slug) => { const p = await b.newPage({ viewport: { width: 240, height: 140 } }); p.on('pageerror', (e) => errs.push(`${slug}: ${e.message}`)); await p.goto(`http://127.0.0.1:${srv.address().port}/?skip#${slug}`); await p.waitForFunction(() => window.__eeri?.player?.grounded, null, { timeout: 60000 }); return p; };

  if (on('animals')) for (const slug of ['eeri-1-1', 'eeri-2-1', 'eeri-farm-3', 'eeri-forest-1', 'eeri-night-1', 'eeri-yard-1']) {
    const p = await open(slug), r = await p.evaluate(async (V) => {
      const { Life } = await import(`./js/life.js?v=${V}`), { default: _, ...THREE } = await import('three'), E = window.__eeri, L = E.debug.levelObj(), all = E.debug.life(), out = { n: all.length, w: L.w };
      out.stand = all.filter((o) => o.top <= 1 || Math.abs(L.groundTop(o.x, 8) - o.top) > 0.4 || L.solidCell(Math.floor(o.x), Math.floor(o.top + 0.4))).map((o) => o.name + o.x);
      const boxes = E.debug.friends().map((f) => f.x); out.boxed = all.filter((o) => boxes.some((x) => Math.abs(x - o.x) < 0.6) && !/flutter|bee|lady|dragon/.test(o.name)).map((o) => o.name + o.x);
      let front = 0; E.scene.traverse((o) => { if (o.name === 'life') for (const c of o.children) if (c.position.z > -0.8) front++; }); out.front = front;
      // a world of their own, flat, and somebody walking through it
      const s = new THREE.Scene(), flat = { w: 120, groundTop: () => 4 }, T = new Life(s); T.setLevel(L.world || 'farm', 0, flat, []);
      const run = (x, sec) => { for (let i = 0; i < sec * 60; i++) T.update(1 / 60, { x, y: 4 }, x); };
      const bird = T.all.find((o) => o.how === 'bird'), mouse = T.all.find((o) => o.how === 'runner'), curl = T.all.find((o) => o.how === 'curler');
      if (bird) { run(bird.home + 9, 1); const sat = !bird.up && bird.y === 4; run(bird.home + 1, 1); const up = bird.up && bird.y > 5; run(bird.home + 1, 5); const gone = bird.gone; run(bird.home + 26, 0.5); out.bird = [sat, !!up, !!gone, !bird.gone && bird.y === 4]; }
      if (mouse) { const x = mouse.x; run(x - 1, 0.5); out.mouse = Math.abs(mouse.x - x); out.kept = mouse.x >= mouse.a && mouse.x <= mouse.b; }
      if (curl) { run(curl.x + 1, 0.3); const shut = curl.pics[1].visible; run(curl.x + 8, 0.3); out.curl = [shut, curl.pics[0].visible]; }
      const Q = new Life(new THREE.Scene(), true); Q.setLevel(L.world || 'farm', 0, flat, []); const at = Q.all.map((o) => o.x); for (let i = 0; i < 60; i++) Q.update(1 / 60, { x: -50, y: 4 }, at[0]); out.still = Q.all.filter((o, i) => o.how !== 'flier' && o.x !== at[i]).length;
      return out;
    }, V);
    ok(`${slug}: somebody lives here`, r.n >= 4, JSON.stringify(r)); ok(`${slug}: …on the ground, behind the path, and in no friend's box`, !r.stand.length && !r.boxed.length && !r.front, JSON.stringify(r));
    if (r.bird) ok(`${slug}: a bird sits, goes up when he comes, is gone, and is back`, r.bird.every(Boolean), JSON.stringify(r.bird));
    if (r.mouse != null) ok(`${slug}: a mouse runs, and not off the edge`, r.mouse > 0.8 && r.kept, `${r.mouse}`);
    if (r.curl) ok(`${slug}: what curls up curls up, and looks out again`, r.curl.every(Boolean), JSON.stringify(r.curl));
    ok(`${slug}: with less movement asked for, nobody walks about`, r.still === 0, `${r.still}`); await p.close();
  }

  if (on('workers')) {
    const p = await open('eeri-farm-1'), r = await p.evaluate(async (V) => {
      const { Folk, whoIs } = await import(`./js/folk.js?v=${V}`), { default: _, ...THREE } = await import('three'), s = new THREE.Scene(), level = { world: 'farm', groundTop: () => 4 }, out = {}, kid = { x: 0, y: 4, grounded: true };
      out.who = ['skitter', 'hopper', 'roller', 'bucket'].map((k) => whoIs('farm', k, 0)).concat(whoIs('farm', 'skitter', 1));
      const make = (kind, c0 = 20, c1 = 24) => new Folk(s, level, { c0, c1, kind }), run = (f, sec, k = kid) => { for (let i = 0; i < sec * 60; i++) f.update(1 / 60, k, false); };
      const mow = make('roller'), x = mow.x; run(mow, 0.5); out.mower = { rides: !!mow.deckTop && mow.deckTop.overlaps(mow.x, 0.3), hurts: mow.hits(mow.x, 4, 0.3, 1.2), moved: Math.abs(mow.x - x), turned: Math.abs(mow.pup.p.wheel1.rotation.z) };
      const can = make('bucket', 30, 32); run(can, 1, { x: can.x + 1, y: 4, grounded: true }); const slept = can.state; can.update(1 / 60, { x: can.x + 1, y: 5, grounded: false }, false); can.update(1 / 60, { x: can.x + 1, y: 4, grounded: true }, false); const woke = can.state; run(can, 1.2, { x: can.x + 2, y: 4, grounded: true }); out.can = [slept, woke, can.state, can.pup.p.wet.visible];
      const churn = make('hopper', 40, 42); let high = 0, low = 9; for (let i = 0; i < 240; i++) { churn.update(1 / 60, kid, false); high = Math.max(high, churn.hop); low = Math.min(low, churn.pup.p.spring.scale.y); } out.churn = [high, low];
      const who = [make('skitter', 50, 56), make('skitter', 61, 66)]; for (const f of who) { const near = { x: f.x + 2, y: 4, grounded: true }, seen = new Set(); for (let i = 0; i < 240; i++) { f.update(1 / 60, near, false); seen.add(f.state); } f.kill(true); f.update(1 / 60, near, false); out[f.who] = [seen.has('notice'), seen.has('lunge'), f.dead, f.pup.many[f.who === 'crow' ? 'head' : 'face'][1].visible]; }
      return out;
    }, V);
    ok('the farm has five workers of its own', new Set(r.who).size === 5 && r.who.join() === 'barrow,churn,mower,can,crow', r.who.join());
    ok('the mower can be ridden, never hurts, and its wheels go round', r.mower.rides && !r.mower.hurts && r.mower.moved > 0.3 && r.mower.turned > 0.5, JSON.stringify(r.mower));
    ok('the watering can sleeps through a walk, wakes at a landing, and pours', r.can[0] === 'sleep' && r.can[1] === 'wake' && r.can[2] === 'chase' && r.can[3], JSON.stringify(r.can));
    ok('the churn hops off its spring', r.churn[0] > 0.8 && r.churn[1] < 0.75, JSON.stringify(r.churn));
    for (const k of ['barrow', 'crow']) ok(`the ${k} notices him, comes at him, and shuts its eyes when it is landed on`, r[k].every(Boolean), JSON.stringify(r[k]));
    await p.close();
  }

  if (on('gates')) {
    const p = await open('eeri-1-1'), r = await p.evaluate(async (V) => {
      const { buildGate } = await import(`./js/gate.js?v=${V}`), { default: _, ...THREE } = await import('three'), out = {};
      for (const w of ['groundworks', 'pipeworks', 'farm', 'grove', 'nightshift', 'yard']) { const s = new THREE.Scene(), g = buildGate(s, 10, 4, w); for (let i = 0; i < 100 && !s.children[0].children[0].material.map; i++) await new Promise((q) => setTimeout(q, 50)); const o = s.children[0].children[0], star = s.children[0].children[1], y0 = star.rotation.y; for (let i = 0; i < 30; i++) g.update(1 / 60, true); out[w] = { art: o.material.map?.image?.width || 0, high: o.geometry.parameters.height, w: o.geometry.parameters.width, turned: Math.abs(star.rotation.y - y0) }; }
      return out;
    }, V);
    for (const [w, g] of Object.entries(r)) ok(`${w}: a gate of its own, higher than he can jump, and glad`, g.art > 500 && g.high > 4 && g.w > 3.5 && g.turned > 0.1, JSON.stringify(g));
    ok('no two gates are the same picture', new Set(Object.values(r).map((g) => `${g.art}:${g.w}`)).size === 6, JSON.stringify(r)); await p.close();
  }
  if (on('rooms')) for (const [slug, kind] of [['eeri-1-2', 'house'], ['eeri-2-2', 'pump'], ['eeri-farm-1', 'barn'], ['eeri-forest-2', 'tree'], ['eeri-forest-3', 'mill'], ['eeri-night-1', 'shed']]) {
    const p = await open(slug), r = await p.evaluate(async ([V, kind]) => {
      const { Indoors } = await import(`./js/land-events.js?v=${V}`), { default: _, ...THREE } = await import('three'), E = window.__eeri, L = E.debug.levelObj(), def = L.def.events.find((e) => e.type === 'Indoors' && e.kind === kind); if (!def) return null;
      const s = new THREE.Scene(), I = new Indoors(s, L, def), audio = {}, at = (x, y, vx, sec, reduced) => { for (let i = 0; i < sec * 60; i++) I.update(1 / 60, { player: { x, y, vx }, audio, reduced }); }, K = I.kind, loose = K.loose.map((b) => ({ ...b }));
      const out = { loose: loose.length, high: loose.filter((b) => b.how === 'hop' && Math.abs(L.groundTop(b.x, b.y + 0.1) - b.y) > 0.01).length, out: loose.filter((b) => b.x < def.c0 + 1 || b.x > def.c1).length };
      // nothing in the room stands in anything else, in a floor upstairs, on a belt or on the springs
      const T = K.taken, cut = (q) => { for (let c = Math.floor(q[0] + 0.1); c <= q[1] - 0.1; c++) { if (q[2] < 4.1 && /[CcT]/.test(L.map[L.map.length - 4]?.[c] || '')) return true; for (let y = Math.floor(q[2] + 0.1); y <= q[3] - 0.1; y++) if (L.solidCell(c, y)) return true; } return false; };
      out.pieces = T.length; out.cut = T.filter(cut).length; out.piled = T.filter((p, i) => T.some((q, j) => j > i && Math.min(p[1], q[1]) - Math.max(p[0], q[0]) > 0.16 && Math.min(p[3], q[3]) - Math.max(p[2], q[2]) > 0.06)).length;
      const front = () => I.front.visible; at(def.c0 - 5, 4, 0, 1); out.shut = front(); at(def.c0 + 3, 4, 0, 1.5); out.open = !front();
      let moved = 0, stirred = 0; for (const b of K.loose) { at(b.x, b.how === 'sway' ? 4 : b.floor, 4, 0.2); moved += b.g.rotation.z !== 0 || (b.how === 'hop' && b.g.position.y !== b.y); at(b.x + 3, 4, 0, 5); } for (const b of K.loose) { at(b.x, b.how === 'sway' ? 4 : b.floor, 4, 0.2, true); stirred += Math.abs(b.g.rotation.z) > 0.001 || (b.how === 'hop' && Math.abs(b.g.position.y - b.y) > 0.001); } Object.assign(out, { moved, stirred });
      let grass = 0; E.scene.updateMatrixWorld(true); E.scene.traverse((o) => { if (o.isMesh && o.name === 'grass') { const b = new THREE.Box3().setFromObject(o); if (Math.min(b.max.x, def.c1 + 1) - Math.max(b.min.x, def.c0) > 0.05 && b.min.y < 4.1 && b.max.y > 4) grass++; } }); out.grass = grass; return out;
    }, [V, kind]);
    ok(`${kind}: a room with things in it, none in the air or in the wall`, r && r.loose >= 2 && r.pieces >= 4 && !r.high && !r.out && !r.cut && !r.piled, JSON.stringify(r)); if (!r) continue;
    ok(`${kind}: it opens when he goes in`, r.shut && r.open, JSON.stringify(r)); ok(`${kind}: what is loose stirs when he runs by, and holds still for whoever asked for less`, r.moved === r.loose && !r.stirred, JSON.stringify(r));
    ok(`${kind}: ${kind === 'tree' ? 'the wood grows into it' : 'no grass grows on the floor'}`, kind === 'tree' ? r.grass > 0 : !r.grass, `${r.grass}`); await p.close();
  }
  ok('no page errors', !errs.length, errs.join(' | '));
  await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
});
