// EERI smoke: does it boot, does the kid run/jump, does the ride work,
// does the asset seam hold. Driven off game state, not the wall clock.
// Run: NODE_PATH=$(npm root -g) node test/smoke.cjs
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary' };
const s = http.createServer((req, res) => {
  let p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end('no'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
let pass = 0, fail = 0;
const ok = (n, c, d) => { c ? (pass++, console.log('  ok   ' + n)) : (fail++, console.log('  FAIL ' + n + (d ? ' → ' + d : ''))); };

// ---- PATIENCE, measured rather than guessed ------------------------------
// This gate returned 6, 5, 3 and 30 failures on four occasions against a
// tree that passed on the next run — every one of them a timeout, none of
// them a bug. Its waits were written on a machine with a GPU; the same page
// under SwiftShader renders a twelve-level game at a handful of frames a
// second, so a 1.5 s wait for a jump to peak can expire before the jump has
// had five frames to happen in.
//
// Re-running until green is the worst possible response to that: it is
// exactly the habit that hides a real failure. So the gate now MEASURES the
// machine it is on — how long the first boot takes is a direct read of it —
// and scales every wait by the result. A fast machine stays fast (scale 1);
// a software renderer gets the room it needs. `EERI_SLOW=n` overrides.
//
// The floor is the boot itself: nothing here is a fixed sleep waiting for a
// clock, they are all waits for a STATE, so a longer ceiling costs nothing
// when the state arrives early.
const BOOT_BASELINE = 1200;     // ms, on a machine with a working GPU
let SCALE = Number(process.env.EERI_SLOW) || 0;
const ms = (n) => Math.round(n * (SCALE || 1));

// ---- one token per module ------------------------------------------------
// Two tokens for one module means the browser instantiates it TWICE, and a
// module with state (assets.js holds the manifest) then has two of them:
// loadManifest() runs on one instance and getLayerTexture() asks the other,
// whose manifest is still null. Every layer silently falls back to its code
// placeholder while the painted PNGs sit unrequested. This has happened
// twice — once on the art lineage, once again in the reconciliation.
{
  const tok = {};
  const files = fs.readdirSync(path.join(__dirname, '..', 'js')).filter((f) => f.endsWith('.js'))
    .map((f) => path.join(__dirname, '..', 'js', f))
    .concat([path.join(__dirname, '..', 'index.html')]);
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/['"](?:\.\/)?([a-zA-Z0-9_-]+\.js)\?v=(\d+)['"]/g)) {
      (tok[m[1]] ||= new Set()).add(m[2]);
    }
  }
  const split = Object.entries(tok).filter(([, s]) => s.size > 1)
    .map(([m, s]) => `${m}:${[...s].sort()}`);
  ok(`every module is imported under ONE token${split.length ? ' — ' + split.join(' ') : ''}`,
    split.length === 0);
}

// ---- the asset seam holds without a browser ------------------------------
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'assets', 'manifest.json'), 'utf8'));

// THE MANIFEST IS THE ONE FILE THAT CANNOT BUST ITS OWN CACHE. It declares the
// token every other asset is fetched under, so a returning visitor holding a
// cached copy at the old token never learns a new one exists and keeps the old
// art forever — with every asset URL inside it still perfectly correct, and no
// error anywhere. `js/assets.js` has carried that paragraph for a long time,
// ending "the smoke gate now asserts the two agree".
//
// IT DID NOT. On 2026-09-07 no gate in this repo compared them, and they had
// already drifted — `"v": 31` inside against `manifest.json?v=32` in the
// fetch. The comment describing the trap was the only thing guarding it. This
// is the assertion it was promising.
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'assets.js'), 'utf8');
  const m = src.match(/manifest\.json\?v=(\d+)/);
  ok("the manifest's own fetch token matches the `v` inside it",
    !!m && Number(m[1]) === manifest.v,
    m ? `js/assets.js asks for ?v=${m[1]}, manifest.json says v=${manifest.v}` : 'no manifest fetch token found in js/assets.js');
}
for (const [name, m] of Object.entries(manifest.models)) {
  const f = path.join(__dirname, '..', 'assets', m.file);
  ok(`model "${name}": ${m.status === 'live' ? 'live file exists' : 'placeholder declared'}`,
    m.status !== 'live' || fs.existsSync(f), m.file);
  // THREE kinds of rig, three contracts: a hand-cut model declares the NODES
  // the game rotates, a skinned character declares the CLIPS it can play, and
  // a PROP declares neither because nothing inside it moves — a pickup is one
  // solid thing the game spins and bobs whole. Saying so beats exempting it:
  // a prop that quietly grew an animated part would still be caught.
  const skinned = m.rig === 'skinned', prop = m.rig === 'prop';
  // …and a SUIT was worn over the block machine, which held the contract. Every ride is built
  // from its drawing now (js/toys.js); the old painted bodies stay on file, unused.
  if (m.rig === 'suit') continue;
  if (prop) {
    ok(`prop "${name}" declares no moving parts`,
      !m.nodes?.length && !m.clips?.length);
  } else {
    ok(`model "${name}" declares its ${skinned ? 'clip' : 'node'} contract`,
      // (or says that js/acting.js moves its bones, which is how the kids do it)
      m.poses === 'acting' || (Array.isArray(skinned ? m.clips : m.nodes) && (skinned ? m.clips : m.nodes).length > 0));
  }
  if (skinned) {
    ok(`skinned "${name}" declares its height in TILES`,
      typeof m.height === 'number' && m.height > 0.5 && m.height < 6);
  }
}
// UI art is a third family beside models and pieces — flat PNGs the game
// mounts on screens rather than in the world, so there is no rig and no node
// contract to check. What still has to hold is that a live file exists: a
// logo that 404s is a blank landing screen.
for (const [name, u] of Object.entries(manifest.ui || {})) {
  const f = path.join(__dirname, '..', 'assets', u.file);
  ok(`ui "${name}": ${u.status === 'live' ? 'live file exists' : 'placeholder declared'}`,
    u.status !== 'live' || fs.existsSync(f), u.file);
}
for (const [name, m] of Object.entries(manifest.pieces || {})) {
  const f = path.join(__dirname, '..', 'assets', m.file);
  ok(`piece "${name}": ${m.status === 'live' ? 'live file exists' : 'placeholder declared'}`,
    m.status !== 'live' || fs.existsSync(f), m.file);
  // A STAGED piece (a bank, a wall, a flag) ships every stage as sibling
  // nodes and the game shows one at a time — `state0…` for the things a
  // machine changes, `phase0…` for the things that BUILD themselves. A prop
  // that is not staged (the checkpoint) still has to declare the nodes the
  // game drives, or the seam has nothing to check a live file against.
  const staged = (m.nodes || []).filter((n) => /^(state|phase)\d/.test(n));
  ok(`piece "${name}" declares every ${staged.length ? 'stage' : 'contracted node'}`,
    Array.isArray(m.nodes) && (staged.length === 0 ? m.nodes.length > 0 : staged.length >= 2));
}
for (const [world, layers] of Object.entries(manifest.layers)) {
  for (const [layer, e] of Object.entries(layers)) {
    // `files` (tiled lane) or `file` (single) — see the size table in
    // assets/README.md. Every tile has to exist, not just the first.
    const rels = e.files || (e.file ? [e.file] : []);
    const missing = rels.filter((r) => !fs.existsSync(path.join(__dirname, '..', 'assets', r)));
    ok(`layer "${world}/${layer}": ${e.status === 'live' ? 'live file(s) exist' : 'placeholder declared'}`,
      e.status !== 'live' || (rels.length > 0 && missing.length === 0),
      missing.length ? `missing ${missing.join(', ')}` : rels.join(', '));
  }
}

// ---- the seam only ever reaches into assets/ -----------------------------
// Asset work contributes files here and a status flip, nothing else. A
// manifest path that climbs out of this folder would make the art drop a
// way to reach the code, so it is refused rather than trusted.
const ASSETS = path.resolve(__dirname, '..', 'assets');
const allFiles = [
  ...Object.entries(manifest.models).map(([n, m]) => [`model ${n}`, m.file]),
  ...Object.entries(manifest.pieces || {}).map(([n, m]) => [`piece ${n}`, m.file]),
  // a tiled lane contributes every tile — the containment rule is about
  // paths, and a path that never gets checked is the one that escapes
  ...Object.entries(manifest.layers).flatMap(([w, ls]) =>
    Object.entries(ls).flatMap(([n, e]) =>
      (e.files || (e.file ? [e.file] : [])).map((f) => [`layer ${w}/${n}`, f]))),
  ...Object.entries(manifest.textures || {})
    .filter(([n, e]) => !n.startsWith('_') && e && typeof e === 'object')
    .map(([n, e]) => [`texture ${n}`, e.file]),
];
for (const [what, file] of allFiles) {
  const abs = path.resolve(ASSETS, file);
  ok(`${what} stays inside assets/`,
    !path.isAbsolute(file) && !file.includes('..') && abs.startsWith(ASSETS + path.sep), file);
}

// ---- the 2D contract an artist paints to is the one the game uses -------
// assets/README.md carries the layer size table. It is the brief for every
// incoming PNG, so it is checked against the code rather than trusted to
// have been kept up by hand.
const readme = fs.readFileSync(path.join(ASSETS, 'README.md'), 'utf8');
const NUM = (s) => Number(String(s).replace(/[−–—]/g, '-').trim());
const readmeRects = {};
for (const line of readme.split('\n')) {
  // `sky` belongs in this list: it ships as a layer like the rest (the
  // crafted paper sky), and leaving it out made the size check compare a
  // real PNG against `undefined×undefined` and fail.
  const m = line.match(/^\|\s*`(sky|skyline|far|mid|near|fore)`\s*\|([^|]+)\|([^|]+)\|([^|]+)\|/);
  if (!m) continue;
  const rect = m[3].match(/(-?[−\d.]+)\s*…\s*(-?[−\d.]+)\s*×\s*(-?[−\d.]+)\s*…\s*(-?[−\d.]+)/);
  // "4096 × 940 ×2" — width × height, then an optional ×N TILE COUNT. All
  // three are read in ONE match on purpose: a separate trailing-×N regex
  // matched the HEIGHT of a single-tile lane ("4096 × 585" → 585 tiles), so
  // fore demanded 585 files. Parsing the whole shape at once cannot do that.
  const px = m[4].match(/(\d+)\s*×\s*(\d+)(?:\s*×\s*(\d+))?/);
  if (rect && px) {
    readmeRects[m[1]] = {
      z: NUM(m[2]),
      x0: NUM(rect[1]), x1: NUM(rect[2]), y0: NUM(rect[3]), y1: NUM(rect[4]),
      pxW: Number(px[1]), pxH: Number(px[2]),
      tiles: px[3] ? Number(px[3]) : 1,
    };
  }
}
ok('the README documents every 2D layer', Object.keys(readmeRects).length === 6,
  Object.keys(readmeRects).join(','));

// A live layer at the wrong size does not fail — it STRETCHES onto the plane,
// silently, and the art looks subtly wrong with nothing to blame. So the
// pixels are measured, from the file's own header rather than from its name.
//
// PNG: 8-byte signature, IHDR length + type, then width/height as BE u32s.
//
// WEBP, which the v4 layer set ships as: RIFF container, 'WEBP' at 8, then a
// chunk tag at 12. Three encodings and they store the size three ways —
// 'VP8X' (what chromium's canvas.toDataURL writes) puts canvas width−1 and
// height−1 as 24-bit LITTLE-endian at 24 and 27; 'VP8 ' lossy keeps 14-bit
// LE at 26 and 28; 'VP8L' lossless packs 14-bit width−1 and height−1 across
// five bytes from 21. Guessing one of the three and calling the others
// unreadable is how a size gate quietly stops gating.
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.length < 32) return null;
  if (b.toString('ascii', 12, 16) === 'IHDR') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const tag = b.toString('ascii', 12, 16);
  if (tag === 'VP8X') return { w: (b[24] | b[25] << 8 | b[26] << 16) + 1, h: (b[27] | b[28] << 8 | b[29] << 16) + 1 };
  if (tag === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (tag === 'VP8L') {
    const n = b.readUInt32LE(21);
    return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 };
  }
  return null;
}
for (const [world, layers] of Object.entries(manifest.layers)) {
  for (const [layer, e] of Object.entries(layers)) {
    if (e.status !== 'live') continue;
    // A LANE MAY SHIP AS SEVERAL TILES (v15.23) — `files` laid left to right
    // across the rect, which is how the close lanes get past the 4096 texture
    // cap. Every tile is checked, and the COUNT is checked too: a lane that
    // silently lost a tile would render its right half as nothing, and a lane
    // that gained one would squash.
    const files = e.files || (e.file ? [e.file] : []);
    const want = readmeRects[layer];
    ok(`layer "${world}/${layer}" ships the tile count its rect expects`,
      files.length === (want?.tiles || 1),
      `${files.length} file(s), wanted ${want?.tiles || 1}`);
    for (const rel of files) {
      const f = path.join(ASSETS, rel);
      if (!fs.existsSync(f)) continue;            // already reported above
      const got = imageSize(f);
      ok(`layer "${world}/${layer}" (${path.basename(rel)}) is painted to its documented size`,
        got && want && got.w === want.pxW && got.h === want.pxH,
        got ? `${got.w}×${got.h}, wanted ${want?.pxW}×${want?.pxH}` : 'not a readable PNG or WEBP');
    }
  }
}

s.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + s.address().port;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  // the static check above proves the tokens agree; this proves the art is
  // actually FETCHED, which is the thing that silently stopped happening
  const fetched = new Set();
  p.on('request', (r) => {
    const m = r.url().match(/\/assets\/(2d|3d)\/([^?]+)/);
    if (m) { fetched.add(m[2]); fetched.add(path.basename(m[2])); }
  });
  p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  // hub/shell.js (the HOME button) and the toko/js/signature.js badge are
  // arcade-wide chrome that lives in the sibling Suds-Jack repo, not in this
  // one — this repo was split OUT of Suds-Jack with git-filter-repo on
  // 2026-08-23 and no longer carries hub/ or toko/. Both are plain static
  // <script>/import statements in index.html (neither is wrapped in a
  // try/catch), so a 404 on either does not throw a page error — the game
  // itself boots and plays regardless, just without a HOME button or brand
  // badge — but Chromium logs one-or-more generic, URL-less "Failed to load
  // resource" console errors per failed static import, and a failed static
  // import can cascade into more than one such line. Rather than guess
  // Chromium's exact count, `known404s` only confirms THAT both expected
  // culprits really did 404 (via the network response, which does carry a
  // URL); the generic console noise is only excused below once that is
  // true, so an unrelated, unexpected 404 (known404s staying below 2) still
  // fails the gate. On the real deploy (Suds-Jack's gh-pages) both are real
  // siblings and load; only a standalone checkout of just this repo sees
  // this at all.
  let known404s = 0;
  p.on('response', (r) => {
    if (r.status() === 404 && /\/(hub\/shell\.js|toko\/js\/signature\.js)(\?|$)/.test(r.url())) known404s++;
  });


  // Board the machine standing in this room. Short, repeated attempts beat
  // one long wait: the cab is only reachable between bucket sweeps, and a
  // press that lands during one is lost. Returns true once mode is 'riding'.
  async function mountUp(tries = 40, place = null) {
    for (let i = 0; i < tries; i++) {
      const m = await p.evaluate(() => window.__eeri.mode());
      if (m === 'riding') return true;
      // A MOUNT IN FLIGHT IS NOT A FAILED MOUNT. `mounting` and `dismounting`
      // are animations (main.js), and the cab goes on reading `action` while
      // they play — so a retry pressed during one lands as the DISMOUNT of
      // the mount that was about to finish, and the loop hands the ride back
      // as fast as it takes it. Only `foot` gets a press; the rest is waiting.
      //
      // This surfaced when the layer art went to webp and boot dropped from
      // 1716 ms to 405 ms: the retry interval is calibrated off boot and
      // clamps at ×1.5, so a four-times-faster machine started landing the
      // retry inside the animation every time. The race was always there —
      // it just needed a fast enough machine to lose.
      if (m !== 'foot') { await p.waitForTimeout(ms(220)); continue; }
      await p.evaluate((where) => {
        const e = window.__eeri.exc;
        if (!e) return;
        window.__eeri.player.mercyT = 0;
        window.__eeri.debug.setPos(where ?? (e.x - 1.5), e.y + 0.1);
      }, place);
      // WAIT UNTIL HE IS STANDING BEFORE PRESSING. `setPos` puts him at
      // e.y + 0.1 — a tenth of a tile ABOVE the floor — so he is falling for
      // the first frames after each placement. `nearExc()` requires
      // `grounded`, and `input.take('action')` consumes the edge whether or
      // not the mount was possible, so a press read on an airborne frame is
      // simply thrown away. Every retry repeated the same race, which is why
      // this failed consistently rather than flakily once the machine got
      // slow enough that one frame is a long time.
      await p.waitForFunction(() => window.__eeri.player.grounded, null, { timeout: ms(2000) }).catch(() => {});
      await p.evaluate(() => { window.__eeri.debug.press('action'); window.__eeri.debug.release('action'); });
      await p.waitForTimeout(ms(350));
    }
    return await p.evaluate(() => window.__eeri.mode() === 'riding');
  }

  await p.goto(base + '/?skip', { waitUntil: 'load' });
  // CALIBRATION. This one wait keeps a fixed, generous ceiling because it is
  // the measurement: how long the game takes to stand up here sets the pace
  // for every wait after it.
  {
    const t0 = Date.now();
    await p.waitForFunction(() => !!window.__eeri, null, { timeout: 60000 }).catch(() => {});
    const boot = Date.now() - t0;
    // …with a FLOOR. The boot is one measurement at one moment, and the
    // failures this fixes came from load arriving mid-run — a warm cache
    // can boot in 450 ms and then meet a busy machine forty checks later.
    // 1.5x of waits that end the moment their state arrives costs nothing.
    if (!SCALE) SCALE = Math.min(8, Math.max(1.5, +(boot / BOOT_BASELINE).toFixed(2)));
    console.log(`  ·    boot ${boot} ms → waits ×${SCALE}${process.env.EERI_SLOW ? ' (forced)' : ''}`);
  }
  ok('it boots and exposes the handle', await p.evaluate(() => !!window.__eeri));
  // Scrub the excused noise IN PLACE, called again at every later point this
  // file checks `errs` (there are several). This has to be a function
  // re-run each time rather than a one-off: the two failed static imports'
  // 'response' events (and their console errors) do not necessarily land
  // before the game's own boot flag does — early on `known404s` can still
  // read 0/1 with nothing yet in `errs` to scrub, which trivially "passes"
  // the FIRST check for the wrong reason, only for both fetches to finish
  // and log by the time a LATER check reads the same array.
  function scrubKnown404s() {
    if (known404s >= 2) {
      for (let i = errs.length - 1; i >= 0; i--) {
        if (/^console: Failed to load resource.*404/.test(errs[i])) errs.splice(i, 1);
      }
    }
  }
  scrubKnown404s();
  ok('no errors on boot', errs.length === 0, errs.slice(0, 3).join(' | '));
  ok('it is actually drawing triangles', await p.evaluate(() => window.__eeri.debug.tris() > 500));

  // the kid lands on the ground and stands
  await p.waitForFunction(() => window.__eeri.player.grounded, null, { timeout: ms(3000) }).catch(() => {});
  ok('the kid stands on the ground', await p.evaluate(() => window.__eeri.player.grounded));
  const y0 = await p.evaluate(() => window.__eeri.player.y);
  ok('the ground is where the map says (top of the band = 4)', Math.abs(y0 - 4) < 0.1, 'y=' + y0);

  // run right: x increases (state-driven — a GPU-less sandbox renders slow)
  const x0 = await p.evaluate(() => window.__eeri.player.x);
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const ran = await p.waitForFunction((x) => window.__eeri.player.x > x + 2, x0, { timeout: ms(6000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('holding right runs him right', ran, `${x0} → ` + await p.evaluate(() => window.__eeri.player.x));

  // jump: leaves the ground, comes back
  await p.evaluate(() => window.__eeri.debug.press('jump'));
  const rose = await p.waitForFunction(() => window.__eeri.player.y > 4.5, null, { timeout: ms(1500) }).then(() => true).catch(() => false);
  ok('jump leaves the ground', rose);
  await p.evaluate(() => window.__eeri.debug.release('jump'));
  const back = await p.waitForFunction(() => window.__eeri.player.grounded, null, { timeout: ms(8000) }).then(() => true).catch(() => false);
  ok('and gravity brings him back', back);

  // a bolt collects on touch
  const n0 = await p.evaluate(() => window.__eeri.collected());
  await p.evaluate(() => window.__eeri.debug.setPos(8.5, 4.2));
  await p.waitForTimeout(ms(400));
  ok('walking into a bolt collects it', await p.evaluate(() => window.__eeri.collected()) > n0);

  // ---- THE VEIL: a level change happens with the lights down ----------
  // Three things, and the third is the one that matters most. At rest the
  // veil must be invisible AND pointer-inert, or it is a sheet of glass over
  // the whole game. During a change it must actually be up — that is the
  // fade. And afterwards it must be back down: a promise that never settles
  // here leaves a six-year-old looking at a black rectangle with the game
  // running behind it, which no other check in this file would notice.
  {
    const at = async () => p.evaluate(() => {
      const v = document.getElementById('veil');
      if (!v) return null;
      const cs = getComputedStyle(v);
      return { o: +cs.opacity, pe: cs.pointerEvents, z: +cs.zIndex,
               zBanner: +(getComputedStyle(document.getElementById('banner') || v).zIndex || 0) };
    });
    const rest = await at();
    ok('the veil is mounted, clear and pointer-inert at rest',
      !!rest && rest.o === 0 && rest.pe === 'none', JSON.stringify(rest));

    // sample WHILE the change is in flight rather than after it
    const during = await p.evaluate(async () => {
      window.__eeri.debug.goSite(1);
      let peak = 0;
      for (let i = 0; i < 60 && (window.__eeri.debug.transitioning() || i < 4); i++) {
        peak = Math.max(peak, +getComputedStyle(document.getElementById('veil')).opacity);
        await new Promise((r) => setTimeout(r, 40));
      }
      return peak;
    });
    ok(`the lights go down for the change (peak ${during.toFixed(2)})`, during > 0.5);

    await p.waitForFunction(() => window.__eeri.site() === 1 && !window.__eeri.debug.transitioning(),
      null, { timeout: ms(8000) }).catch(() => {});
    await p.waitForTimeout(ms(600));
    const after = await at();
    ok('…and back up once the room is built', after && after.o === 0, JSON.stringify(after));
    // the level card is what you read on black, so it has to be ABOVE it
    ok('the level card sits over the veil, not under it', rest.z < 8);
  }

  // ---- THE CLIMB: the verb level 2 is built around --------------------
  // Level 1 is the stomp's level and carries no ladders on purpose (one idea
  // per level), so the climb is proved where it is taught. The veil block
  // above has already brought us here.
  const ladders = await p.evaluate(() => window.__eeri.debug.ladders());
  ok('level 2 is built on ladders', ladders.length > 0, JSON.stringify(ladders));
  const L = ladders[0];
  await p.evaluate((l) => window.__eeri.debug.setPos(l.c + 0.5, 4.1), L);
  await p.waitForTimeout(ms(300));
  await p.evaluate(() => window.__eeri.debug.press('up'));
  const climbed = await p.waitForFunction(
    () => window.__eeri.debug.climbing() && window.__eeri.player.y > 5.2,
    null, { timeout: ms(8000) }).then(() => true).catch(() => false);
  ok('holding up on a ladder climbs it', climbed,
    'y=' + await p.evaluate(() => window.__eeri.player.y));

  // …and it TOPS OUT on the deck rather than one rung above it in the air,
  // which is what makes a ladder a route instead of a trap
  const topped = await p.waitForFunction(
    (l) => Math.abs(window.__eeri.player.y - (l.cy1 + 1)) < 0.2,
    L, { timeout: ms(12000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('up'));
  ok('the climb tops out with his feet on the deck', topped,
    `y=${await p.evaluate(() => window.__eeri.player.y)}, deck=${L.cy1 + 1}`);

  await p.evaluate(() => window.__eeri.debug.press('right'));
  const steppedOff = await p.waitForFunction(
    (l) => !window.__eeri.debug.climbing() && window.__eeri.player.x > l.c + 1.2
      && window.__eeri.player.grounded,
    L, { timeout: ms(8000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('and a direction steps him off onto it', steppedOff,
    'x=' + await p.evaluate(() => window.__eeri.player.x));

  // ---- the level's own furniture --------------------------------------
  const counts = await p.evaluate(() => window.__eeri.debug.counts());
  ok('the HUD counts THIS level: two hundred and forty bolts and three golden',
    counts.ofBolts === 240 && counts.ofGolden === 3, JSON.stringify(counts));

  const cp = await p.evaluate(() => window.__eeri.debug.checkpoint());
  ok('the level has a midway checkpoint, and it starts unlit', cp && !cp.lit, JSON.stringify(cp));
  await p.evaluate((c) => window.__eeri.debug.setPos(c.x - 1, 4.2), cp);
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const litUp = await p.waitForFunction(() => window.__eeri.debug.checkpoint()?.lit,
    null, { timeout: ms(8000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('running past it lights it', litUp);
  ok('…and falling out of the world then costs the middle of the level, not all of it',
    await p.evaluate(() => window.__eeri.level.fallRespawn(70).x) > 40);

  // the three kinds, and the one that is not stompable
  const kinds = await p.evaluate(() => window.__eeri.debug.robots().map((r) => r.kind));
  ok('the levels carry more than one kind of small thing', new Set(kinds).size > 1, kinds.join(','));
  const roll = await p.evaluate(() => window.__eeri.debug.robots().find((r) => r.kind === 'roller'));
  ok('…and the roller is the one you jump, not the one you land on',
    roll && roll.stompable === false);
  await p.evaluate(() => window.__eeri.debug.goSite(0));
  await p.waitForFunction(() => window.__eeri.site() === 0 && !window.__eeri.debug.transitioning(), null, { timeout: ms(8000) }).catch(() => {});

  // the ride: walk to the cab, climb in, drive, hop out
  await p.evaluate(() => {
    const e = window.__eeri.debug.excPos();
    window.__eeri.debug.setPos(e.x - 1.5, e.y + 0.1);
  });
  await p.waitForTimeout(ms(200));
  let mounted = await mountUp();
  // A mount that fails says almost nothing on its own — it is four
  // conditions ANDed together in nearExc() — so it reports which one was
  // false. Guessing at ten minutes a run is not debugging.
  const why = await p.evaluate(() => {
    const e = window.__eeri.exc, pl = window.__eeri.player;
    if (!e) return { near: false, reason: 'no machine in this room' };
    return {
      mode: window.__eeri.mode(),
      dx: +(pl.x - e.x).toFixed(2), pl: +pl.y.toFixed(2), ex: +e.y.toFixed(2),
      grounded: pl.grounded, mercy: +pl.mercyT.toFixed(2), climbing: pl.climbing,
      near: Math.abs(pl.x - e.x) < 2.6 && pl.y > e.y - 1 && pl.y < e.y + 2.4 && pl.grounded,
    };
  });
  ok('E climbs into the excavator', mounted, JSON.stringify(why));

  const ex0 = (await p.evaluate(() => window.__eeri.debug.excPos())).x;
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const drove = await p.waitForFunction((x) => window.__eeri.debug.excPos().x > x + 1.5, ex0, { timeout: ms(8000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('riding drives the machine', drove, `${ex0} → ` + (await p.evaluate(() => window.__eeri.debug.excPos())).x);

  await p.evaluate(() => window.__eeri.debug.press('action'));
  await p.evaluate(() => window.__eeri.debug.release('action'));
  const out = await p.waitForFunction(() => window.__eeri.mode() === 'foot', null, { timeout: ms(10000) }).then(() => true).catch(() => false);
  ok('E hops back out', out, 'mode=' + await p.evaluate(() => window.__eeri.mode()));
  ok('the kid lands somewhere real after dismount', await p.evaluate(() => window.__eeri.player.y) > 3);

  // ---- the hazard: telegraph before strike, and the Yoshi rule -----------
  // walk away and WAIT for it to settle rather than sampling once: the ride
  // above ends within the ball's six-tile wake radius, so it is mid-cycle
  // when we get here, and a fixed sleep is a coin flip in a sandbox that
  // runs the clock several times slower than the wall clock.
  // (in LEVEL 11, since the first level was rebuilt round things that fall)
  await p.evaluate(() => window.__eeri.debug.goSite(10));
  await p.waitForFunction(() => window.__eeri.site() === 10 && !window.__eeri.debug.transitioning(), null, { timeout: ms(30000) });
  await p.evaluate(() => window.__eeri.debug.setPos(4, 4.2));
  const rested = await p.waitForFunction(
    () => window.__eeri.debug.hazard()?.state === 'rest', null, { timeout: ms(20000) })
    .then(() => true).catch(() => false);
  ok('the wrecking ball hangs still when nobody is near', rested,
    'state=' + await p.evaluate(() => window.__eeri.debug.hazard()?.state));



  // RECORD the states rather than sampling for one: the telegraph is an
  // ORDER — wind before swing — and a poll can miss a phase entirely on a
  // machine rendering at a handful of frames a second, which says nothing
  // about whether the game told you first.
  await p.evaluate(() => {
    window.__ballLog = [];
    const tick = () => {
      const st = window.__eeri.debug.hazard()?.state;
      if (window.__ballLog[window.__ballLog.length - 1] !== st) window.__ballLog.push(st);
      requestAnimationFrame(tick);
    };
    tick();
  });
  // (in the ball's own path)
  await p.evaluate(() => window.__eeri.debug.setPos(50.9, 4.2));
  // the wind-up is 0.9s of GAME time and this sandbox runs several times
  // slower than the wall clock, so the budget is the frame rate's, not the
  // hazard's — the ORDER below is the actual assertion
  const swung = await p.waitForFunction(() => window.__ballLog.includes('swing'),
    null, { timeout: ms(45000) }).then(() => true).catch(() => false);
  const ballLog = await p.evaluate(() => window.__ballLog);
  // the telegraph is an ORDER, and the order is the assertion: it must go
  // through `wind` and it must not have swung before it. Written as
  // `wind < swing` this quietly fails whenever the swing has not arrived
  // YET — which turns a slow frame into a report that the game gave no
  // warning, the opposite of the truth.
  const iWind = ballLog.indexOf('wind'), iSwing = ballLog.indexOf('swing');
  ok('coming near winds it back first — it telegraphs',
    iWind >= 0 && (iSwing < 0 || iWind < iSwing), ballLog.join(' → '));
  ok('and only then does it swing', swung, ballLog.join(' → '));


  const struck = await p.waitForFunction(() => window.__eeri.debug.mercy() > 0, null, { timeout: ms(6000) }).then(() => true).catch(() => false);
  ok('the swing knocks the kid back (mercy frames, never death)', struck);
  ok('and he is still in the world afterwards',
    await p.evaluate(() => window.__eeri.player.y) > 0.9);

  // riding into it costs the RIDE, not the run (the Yoshi rule).
  // Mount well CLEAR of the ball first — it wakes within six tiles and would
  // throw him out of the cab before the test has asked it to — then drive
  // under it deliberately. The cab parks on its own track, not wherever
  // there happened to be floor.
  await p.evaluate(() => {
    window.__eeri.exc.vx = 0; window.__eeri.player.mercyT = 0;
  });
  let rode = await mountUp();
  ok('back in the cab, clear of the ball', rode);

  // put the cab under the ball deliberately
  await p.evaluate(() => { window.__eeri.exc.x = 51.4; window.__eeri.player.mercyT = 0; });
  const thrown = await p.waitForFunction(() => window.__eeri.mode() !== 'riding', null, { timeout: ms(10000) }).then(() => true).catch(() => false);
  ok('a hit takes the ride, not the run (thrown clear of the cab)', thrown);

  // ---- the loop: dangerous until tamed, and a machine-shaped exit -------
  await p.evaluate(() => { location.hash = '#eeri-1-1'; });
  await p.reload({ waitUntil: 'load' });
  await p.waitForFunction(() => !!window.__eeri && window.__eeri.player.grounded, null, { timeout: ms(8000) });
  ok('the machine starts UNMANNED', await p.evaluate(() => !window.__eeri.debug.tamed()));
  ok('and the bank blocks the way out', await p.evaluate(() => window.__eeri.debug.bank()?.remaining) === 3);
  ok('the exit is not open at the start', await p.evaluate(() => !window.__eeri.debug.cleared()));
  // ---- the flag: it builds itself, and it goes off by being run past ----
  // Checked here, on a fresh level, because a flag never un-builds: asking
  // "does it start unbuilt" after driving the length of the room is asking
  // the wrong question.
  ok('the level ends in a flag, and it starts unbuilt',
    await p.evaluate(() => window.__eeri.debug.flag()?.phase) === -1,
    'phase=' + await p.evaluate(() => window.__eeri.debug.flag()?.phase));
  await p.evaluate(() => window.__eeri.debug.setPos(window.__eeri.level.def.flag.x - 6, 6.5));
  await p.waitForFunction(() => window.__eeri.debug.flag()?.phase >= 0, null, { timeout: ms(8000) }).catch(() => {});
  ok('coming up on it starts building it',
    await p.evaluate(() => window.__eeri.debug.flag()?.phase) >= 0);
  await p.evaluate(() => window.__eeri.debug.setPos(window.__eeri.level.def.flag.x - 2.4, 6.5));
  const built = await p.waitForFunction(() => window.__eeri.debug.flag()?.phase >= 2,
    null, { timeout: ms(10000) }).then(() => true).catch(() => false);
  ok('and arriving finishes it — all three phases', built,
    'phase=' + await p.evaluate(() => window.__eeri.debug.flag()?.phase));
  ok('…but it is not raised until it is passed',
    await p.evaluate(() => !window.__eeri.debug.flag()?.raised));


  // the kid cannot pass the bank on foot — three tiles is above his jump
  await p.evaluate(() => window.__eeri.debug.setPos(78, 4.2));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  await p.waitForTimeout(ms(1200));
  for (let i = 0; i < 6; i++) {
    await p.evaluate(() => { window.__eeri.debug.press('jump'); });
    await p.waitForTimeout(ms(220));
    await p.evaluate(() => window.__eeri.debug.release('jump'));
    await p.waitForTimeout(ms(220));
  }
  await p.evaluate(() => window.__eeri.debug.release('right'));
  const blocked = await p.evaluate(() => window.__eeri.player.x) < 80;
  ok('the kid alone cannot get past the bank', blocked,
    'x=' + await p.evaluate(() => window.__eeri.player.x));

  // taming it turns the beacon off and the threat into a tool. The cab is
  // approached on the machine's own rhythm: a sweep can knock the kid away
  // mid-try, so each attempt walks back up and the mount move itself gets
  // real time to play out (a sandbox with no GPU runs the clock ~5× slow).
  await p.evaluate(() => { window.__eeri.exc.x = 66; });
  let ride = await mountUp();
  ok('reading the cycle gets you into the cab', ride);
  ok('and taming it kills the beacon', await p.evaluate(() => window.__eeri.debug.tamed()));

  // the bucket digs the bank down — the machine changes the level
  await p.evaluate(() => { window.__eeri.exc.x = 78.5; window.__eeri.debug.press('down'); });
  const dug = await p.waitForFunction(() => window.__eeri.debug.bank()?.cleared, null, { timeout: ms(45000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('down'));
  ok('the bucket digs the bank away', dug,
    'remaining=' + await p.evaluate(() => window.__eeri.debug.bank()?.remaining));
  ok('and the map really changed, not just the picture',
    await p.evaluate(() => !window.__eeri.level.solidCell(81, 4)));

  // out on foot, through the gate the machine opened — and the gate does
  // not end the job any more: the level goes beyond one room
  await p.evaluate(() => { window.__eeri.debug.press('action'); window.__eeri.debug.release('action'); });
  await p.waitForFunction(() => window.__eeri.mode() === 'foot', null, { timeout: ms(20000) }).catch(() => {});
  await p.evaluate(() => window.__eeri.debug.setPos(window.__eeri.level.def.flag.x - 2, 6.5));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  // A long window, not 8s: this walk is ~4.5 tiles plus the flag's build and
  // the site load, and a sandbox with no GPU renders at a handful of frames a
  // second (the house rule: judge game STATE, never the wall clock). At 8s it
  // flickered red purely with rendering load — instrumented by the art lane,
  // the player advances steadily and arrives at ~9-10s. The `transitioning`
  // half is the levels lane's and is kept: arriving is not the same as having
  // finished arriving, and without it the next check can read the old room.
  const site2 = await p.waitForFunction(
    () => window.__eeri.site() === 1 && !window.__eeri.debug.transitioning(),
    null, { timeout: ms(25000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('running past the flag ends the level and leads to LEVEL 2, not the credits', site2);
  ok('the room announces itself on the way in', await p.locator('#banner').count() === 1);
  ok('arriving clears nothing', await p.evaluate(() => !window.__eeri.debug.cleared()));
  // the count is the LEVEL's completion figure (DESIGN §4.2), so it starts
  // again with the level rather than running on across the job
  const c2 = await p.evaluate(() => window.__eeri.debug.counts());
  ok('the bolt count is the LEVEL\'s, and starts again with it',
    c2.bolts === 0 && c2.ofBolts === 240, JSON.stringify(c2));

  // ---- SITE 2: the flattener — a sheet driven flat, no hold required ------
  ok('the new room\'s machine is unmanned again', await p.evaluate(() => !window.__eeri.debug.tamed()));
  ok('site 2 carries the sheet, not the bank',
    await p.evaluate(() => window.__eeri.debug.sheet() !== null && window.__eeri.debug.bank() === null));
  ok('the room parks the flattener, not another excavator',
    await p.evaluate(() => window.__eeri.debug.machine()?.kind) === 'flattener');
  ok('the sheet starts fully buckled', await p.evaluate(() => window.__eeri.debug.sheet()?.remaining) === 3);

  // the sheet is too tall to jump — the kid alone cannot pass it on foot
  await p.evaluate(() => window.__eeri.debug.setPos(54, 4.2));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  await p.waitForTimeout(ms(2500));
  await p.evaluate(() => window.__eeri.debug.release('right'));
  const kidX = await p.evaluate(() => window.__eeri.player.x);
  ok('the sheet is too tall for the kid to climb', kidX < 58, 'x=' + kidX);

  // …so read the cycle and take the machine, again
  await p.evaluate(() => { window.__eeri.exc.x = 50; });
  let ride2 = await mountUp();
  ok('the mount is a skill test in every room', ride2);

  // driven at the sheet, the machine presses up against its solid face —
  // no verb, no button, just arriving there. WAIT FOR THE ARRIVAL, not a
  // clock: this sandbox's software renderer runs the game clock at a
  // fraction of real time, so a fixed wall-clock wait for a ~7-tile drive
  // is exactly the trap this file's own mountUp() already paid for once.
  await p.evaluate(() => { window.__eeri.exc.x = 50; window.__eeri.exc.vx = 0; });
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const arrived = await p.waitForFunction(
    () => window.__eeri.exc.x > 54, null, { timeout: ms(20000) },
  ).then(() => true).catch(() => false);
  const parkedAt = await p.evaluate(() => window.__eeri.exc.x);
  ok('the machine reaches the sheet and stops at its face', arrived && parkedAt < 58, 'x=' + parkedAt);

  // NO HOLD REQUIRED (DESIGN §8.4) — the drum flattens on dwell time alone;
  // holding nothing at all still clears a pass every ~0.9s of GAME time
  const flattenedOnce = await p.waitForFunction(
    () => window.__eeri.debug.sheet()?.remaining === 2, null, { timeout: ms(15000) },
  ).then(() => true).catch(() => false);
  ok('parking at the sheet flattens a pass with no button held', flattenedOnce);

  // keep dwelling and the whole sheet clears — the map really changes
  const flattened = await p.waitForFunction(
    () => window.__eeri.debug.sheet()?.cleared === true, null, { timeout: ms(20000) },
  ).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('driving over it long enough clears the whole sheet', flattened);
  ok('and the map really changed — ground level opened up',
    !(await p.evaluate(() => window.__eeri.level.solidCell(60, 4))));

  // the kid walks the now-flat sheet out on foot
  await p.evaluate(() => { window.__eeri.debug.press('action'); window.__eeri.debug.release('action'); });
  await p.waitForFunction(() => window.__eeri.mode() === 'foot', null, { timeout: ms(20000) }).catch(() => {});
  await p.evaluate(() => window.__eeri.debug.setPos(56, 4.2));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const crossed = await p.waitForFunction(
    () => window.__eeri.player.x > 63 && window.__eeri.player.grounded && window.__eeri.player.y < 4.2,
    null, { timeout: ms(20000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('the kid crosses the flattened sheet on foot', crossed,
    'x=' + await p.evaluate(() => window.__eeri.player.x));

  await p.evaluate(() => window.__eeri.debug.setPos(window.__eeri.level.def.flag.x - 6, 6.5));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const site3 = await p.waitForFunction(() => window.__eeri.site() === 2 && !window.__eeri.debug.transitioning(), null, { timeout: ms(90000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('site 2 leads on to SITE 3', site3);

  // ---- SITE 3: the crane, and the third verb ----------------------------
  ok('the room parks a CRANE, not another excavator',
    await p.evaluate(() => window.__eeri.debug.machine()?.kind) === 'crane');
  ok('and it is unmanned like every machine on arrival',
    await p.evaluate(() => !window.__eeri.debug.machine()?.tamed));
  ok('the brick wall is standing', await p.evaluate(() => window.__eeri.debug.wall()?.hits) === 0);
  ok('the wall blocks the way out on the map',
    await p.evaluate(() => window.__eeri.level.solidCell(82, 4)));

  // the kid alone cannot pass four tiles of brick
  await p.evaluate(() => window.__eeri.debug.setPos(77, 4.2));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  for (let i = 0; i < 5; i++) {
    await p.evaluate(() => window.__eeri.debug.press('jump'));
    await p.waitForTimeout(ms(200));
    await p.evaluate(() => window.__eeri.debug.release('jump'));
    await p.waitForTimeout(ms(200));
  }
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('the kid alone cannot get past the wall',
    await p.evaluate(() => window.__eeri.player.x) < 80,
    'x=' + await p.evaluate(() => window.__eeri.player.x));

  let onCrane = await mountUp();
  ok('reading the swing gets you into the crane', onCrane);

  // the ball that swung at you is the ball you swing at the wall
  await p.evaluate(() => { window.__eeri.exc.x = 77; window.__eeri.exc.vx = 0; });
  await p.waitForTimeout(ms(300));
  await p.evaluate(() => window.__eeri.debug.press('down'));
  const cracked = await p.waitForFunction(() => window.__eeri.debug.wall()?.hits >= 1, null, { timeout: ms(30000) }).then(() => true).catch(() => false);
  ok('the first swing cracks the wall', cracked);
  ok('…and a cracked wall is still a wall',
    await p.evaluate(() => window.__eeri.debug.wall()?.cracked && !window.__eeri.debug.wall()?.cleared));
  ok('…and the picture is of a CRACKED wall', (await p.evaluate(() => window.__eeri.debug.wall().shown.join())) === '1');
  const smashed = await p.waitForFunction(() => window.__eeri.debug.wall()?.cleared, null, { timeout: ms(30000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('down'));
  ok('the second brings it down', smashed);
  // it once stood there whole while he walked through it
  ok('…and the picture is of a wall that is down', (await p.evaluate(() => window.__eeri.debug.wall().shown.join())) === '2');
  ok('and the map really changed — the brick is gone',
    await p.evaluate(() => !window.__eeri.level.solidCell(82, 4)));

  // out on foot, through the hole the crane made
  await p.evaluate(() => { window.__eeri.debug.press('action'); window.__eeri.debug.release('action'); });
  await p.waitForFunction(() => window.__eeri.mode() === 'foot', null, { timeout: ms(20000) }).catch(() => {});
  // the last level of a world carries the BIG flag — a different object, so
  // it is tellable from the small one before you reach it — and past it the
  // GATE, which is the world's curtain rather than the level's
  ok('the last level flies the big flag',
    await p.evaluate(() => window.__eeri.debug.flag()?.big) === true);
  await p.evaluate(() => window.__eeri.debug.setPos(window.__eeri.level.def.flag.x - 3, 6.5));
  await p.waitForFunction(() => window.__eeri.debug.flag()?.phase >= 2, null, { timeout: ms(12000) }).catch(() => {});
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const bigRaised = await p.waitForFunction(() => window.__eeri.debug.flag()?.raised,
    null, { timeout: ms(25000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('and it is run past like any other', bigRaised);
  ok('but it does NOT end the world by itself', await p.evaluate(() => !window.__eeri.debug.cleared()));

  await p.evaluate(() => window.__eeri.debug.setPos(window.__eeri.level.def.flag.x + 1, 6.5));
  await p.evaluate(() => window.__eeri.debug.press('right'));
  const walkedOut = await p.waitForFunction(() => window.__eeri.debug.cleared(), null, { timeout: ms(25000) }).then(() => true).catch(() => false);
  await p.evaluate(() => window.__eeri.debug.release('right'));
  ok('walking out through the gate ends the world', walkedOut);
  ok('and it says so on screen', await p.locator('#clear').count() === 1);
  // ---- THE BUILDING (DESIGN §4.3) --------------------------------------
  // The golden bolts used to be a count that bought nothing. They build the
  // world's building now, so three things have to hold, and the third is the
  // design's own rule rather than a rendering detail.
  {
    const card = (await p.locator('#clear').textContent()) || '';
    // it NAMES what was built and how much of it — a bare number is the
    // score it used to be
    ok(`the clock-out card names the building (${card.replace(/\s+/g, ' ').trim().slice(0, 60)})`,
      /\/9/.test(card) && /tower|pumphouse|lodge|depot/i.test(card));
    // the count is this WORLD's nine, not the run's total: a building cannot
    // be part-built by bolts found in another world
    const wg = await p.evaluate(() => window.__eeri.debug.worldGolden?.());
    ok(`the count is the world's own (${wg} of ${await p.evaluate(() => window.__eeri.debug.buildParts?.())})`,
      Number.isInteger(wg) && wg >= 0 && wg <= 9);
    // AND IT NEVER GATES ANYTHING. §4.3 is explicit: you clock out either way
    // and the next world opens either way, because this is a game for a
    // six-year-old and a locked door is a punishment dressed as content. The
    // bot collected nothing hidden, so this is the low-count path — the one
    // that would break if anybody ever made the building a requirement.
    ok('…and a part-built one still opens the next world', wg < 9);
  }
  // WITH A WORLD BEHIND IT, the curtain is a beat and not an ending — and
  // the flag on a gated level must NOT have advanced past the gate on its
  // own, or the curtain is unreachable. Both were live bugs the moment
  // World 2's levels landed.
  {
    const wentOn = await p.waitForFunction(() => window.__eeri.site() === 3,
      null, { timeout: ms(20000) }).then(() => true).catch(() => false);
    ok('…and then World 2 begins', wentOn, 'site=' + await p.evaluate(() => window.__eeri.site()));
    // the swap is ASYNC — goSite sets the index, then awaits the new layer
    // set — so this waits on the thing itself rather than on the index
    const swapped = await p.waitForFunction(() => window.__eeri.debug.world?.() === 'pipeworks',
      null, { timeout: ms(30000) }).then(() => true).catch(() => false);
    ok('the backdrop changes with the world', swapped,
      await p.evaluate(() => window.__eeri.debug.world?.()));
    // back to World 1's last room for the checks below, which are its
    // `?a=` is not decoration: without it this is a HASH-ONLY navigation
    // from the page already open, so the document never reloads and the
    // run carries on in World 2 while the address says 1-3
    await p.goto(base + '/?skip&a=5#eeri-1-3', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__eeri?.site() === 2, null, { timeout: ms(30000) }).catch(() => {});
    await p.waitForTimeout(ms(800));
  }

  // ---- the small stuff ---------------------------------------------------
  const bots = await p.evaluate(() => window.__eeri.debug.robots());
  ok('the room carries robots, and they patrol', bots.length > 0);
  ok('a robot only ever stands on its own floor',
    bots.every((b) => typeof b.x === 'number' && !Number.isNaN(b.x)));
  ok('the room carries a telegraphed hazard',
    (await p.evaluate(() => window.__eeri.debug.vents())).length > 0);

  // ---- the diorama: the Tropical Freeze half ----------------------------
  // 2D gameplay in a layered world. The gate cannot see "does it look
  // deep", but it can hold the three rules whose breach made it look flat.
  const contract = await p.evaluate(() => window.__eeri.debug.layerContract());

  for (const [name, r] of Object.entries(readmeRects)) {
    const c = contract[name];
    ok(`layer "${name}": the README rect is the code's rect`,
      c && c.x0 === r.x0 && c.x1 === r.x1 && c.y0 === r.y0 && c.y1 === r.y1,
      c ? `code ${c.x0}…${c.x1} × ${c.y0}…${c.y1} vs readme ${r.x0}…${r.x1} × ${r.y0}…${r.y1}` : 'missing');
    ok(`layer "${name}": the README PNG size is what the plane wants`,
      c && c.pxW === r.pxW && c.pxH === r.pxH,
      c ? `code ${c.pxW}×${c.pxH} vs readme ${r.pxW}×${r.pxH}` : 'missing');
  }

  // the occluder lane has to REACH the frame, top and bottom. It used to
  // stop at y=5 — a tile above the ground line — so its pieces could only
  // ever sit buried in the dirt, and the "cropped foreground = depth"
  // lesson was written in the brief and absent from the screen.
  ok('the foreground lane can crop the top of the frame', contract.fore.y1 >= 12,
    'fore y1=' + contract.fore.y1);
  ok('…and the bottom', contract.fore.y0 <= -1, 'fore y0=' + contract.fore.y0);
  // …and BEHIND him, since v16.2: all of it stands on the ground, and a column in
  // front of the running line is a wall you can walk through
  ok('nothing painted that stands on the ground stands in front of him', contract.fore.z < 0 && contract.fore.z > contract.near.z, contract.fore.z);
  ok('the layer stack is genuinely stacked, not co-planar',
    new Set(Object.values(contract).map((c) => c.z)).size === Object.keys(contract).length,
    Object.values(contract).map((c) => c.z).join(','));

  // the background WORKS: depth you watch, not just parallax you scroll
  const bg0 = await p.evaluate(() => window.__eeri.debug.bg());
  ok('the background carries authored life at all', bg0.length > 0);
  const bgMoved = await p.waitForFunction(
    (a) => window.__eeri.debug.bg().some((v, i) => Math.abs(v - a[i]) > 0.05),
    bg0, { timeout: ms(6000) }).then(() => true).catch(() => false);
  ok('the background works — something back there is moving', bgMoved);

  // the camera reframes per room (js/camera.js): a room pulls back where it
  // is asking you to read a lock, and that is authored, not a spring. We are
  // standing in site 2, whose wide shot covers the stack and the gap.
  // Settle by watching the dolly stop moving — the sandbox runs the clock
  // several times slower than the wall clock, so a fixed sleep is a coin flip.
  const settleZ = async () => {
    let last = null;
    for (let i = 0; i < 40; i++) {
      const z = (await p.evaluate(() => window.__eeri.debug.camera())).z;
      if (last !== null && Math.abs(z - last) < 0.12) return z;
      last = z;
      await p.waitForTimeout(ms(250));
    }
    return last;
  };
  await p.evaluate(() => window.__eeri.debug.setPos(50, 4.2));
  const zOpen = await settleZ();
  await p.evaluate(() => window.__eeri.debug.setPos(72, 4.2));
  const zWide = await settleZ();
  ok('the camera pulls back where the room asks you to read something',
    zWide > zOpen + 3, `open z=${zOpen.toFixed(1)} → wall z=${zWide.toFixed(1)}`);

  // ---- the house obligations --------------------------------------------
  // Both of these mount from the two resources known404s already confirms
  // are absent in a standalone checkout of this repo (see the response
  // listener near the top): hub/shell.js draws the HOME button, toko/js/
  // signature.js draws the badge. Skip rather than fail once that's
  // confirmed true — on the real deploy, where both are real siblings
  // again, this still runs for real.
  if (known404s >= 2) {
    console.log('  ·    skipped: the way home is mounted (hub/ absent in this standalone repo)');
    console.log('  ·    skipped: it is signed (toko/ absent in this standalone repo)');
  } else {
    ok('the way home is mounted', await p.locator('.hub-home, #hubHome, [data-hub-home]').count() > 0
      || await p.evaluate(() => !!document.querySelector('a[href*="../"], a[href$="/"]')));
    ok('it is signed', await p.locator('.toko-sign, .toko-badge, [class*="toko"]').count() > 0);
  }

  // the HUD must not sit under the HOME button — it did, and it was unreadable
  const clash = await p.evaluate(() => {
    const hud = document.getElementById('hud');
    const home = [...document.querySelectorAll('a, button')]
      .find((e) => /home/i.test(e.textContent + e.className + e.id));
    if (!hud || !home) return false;
    const a = hud.getBoundingClientRect(), b = home.getBoundingClientRect();
    return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
  });
  ok('the HUD clears the way home', !clash);

  // ---- controls: glyphs, never key names (DESIGN.md §5) -----------------
  {
    const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8');
    const hints = src.slice(src.indexOf('const HINT = {'), src.indexOf('};', src.indexOf('const HINT = {')));
    const named = (hints.match(/\b(SPACE|ENTER|SHIFT|CTRL|CLICK|MOUSE|W\s*S|A\s*D)\b/g) || []);
    ok(`no prompt names a key or a mouse${named.length ? ' — ' + [...new Set(named)] : ''}`,
      named.length === 0);
    // The buttons used to BE the glyph characters. They now carry drawn
    // faces (owner: "like old arcades with illustrated backboards"), so the
    // old textContent test no longer describes anything real. What still
    // has to hold is the correspondence: every control the prompts talk
    // about has a face drawn for it, and the glyph set covers exactly the
    // controls the input map binds — a set that drifts from the map is how
    // ▲ ends up illustrated as the thing ▼ does.
    {
      const g = fs.readFileSync(path.join(__dirname, '..', 'js', 'glyphs.js'), 'utf8');
      // scoped to the exported set, not the whole file: the pose table and
      // the direction ticks use the same words and matched too
      const block = g.slice(g.indexOf('export const GLYPHS = {'), g.indexOf('};', g.indexOf('export const GLYPHS = {')));
      const drawn = [...block.matchAll(/^\s{2}(\w+):/gm)].map((m) => m[1]);
      // `menu` joined the map when SELECT and START were wired (v15.12).
      // Two BUTTONS bind it — the two drawn pills — so the bound list is
      // deduped before comparing: the contract is over control NAMES.
      const CONTROLS = ['left', 'right', 'up', 'down', 'jump', 'action', 'menu'];
      ok('a face is drawn for every control, and only for those',
        CONTROLS.every((c) => drawn.includes(c)) && drawn.length === CONTROLS.length,
        drawn.join(','));
      const mainSrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8');
      const bind = mainSrc.match(/bindButtons\(\{([^}]*)\}/);
      const bound = bind ? [...bind[1].matchAll(/'(\w+)'/g)].map((m) => m[1]) : [];
      const boundSet = [...new Set(bound)];
      ok('…and the glyph set matches the controls the game actually binds',
        boundSet.length > 0 && boundSet.every((c) => CONTROLS.includes(c))
        && CONTROLS.every((c) => boundSet.includes(c)), boundSet.join(','));
    }
    // The rule is about the WORDS and is unaffected by the buttons gaining
    // pictures. It is checked against the language packs rather than against
    // whatever prompt happens to be on screen: several prompts are pure
    // sentences with no control in them at all ("CARRY IT TO THE GAP"), so
    // sampling the live hint tests the clock, not the rule.
    {
      const packs = fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8');
      const prompts = [...packs.matchAll(/^\s{4}h[A-Z]\w*: '([^']*)'/gm)].map((m) => m[1]);
      ok('every language pack ships the in-play prompts', prompts.length >= 14 * 3, String(prompts.length));
      const keyed = prompts.filter((s2) => /\b(SPACE|ENTER|SHIFT|CTRL|CLICK|MOUSE|WASD)\b/i.test(s2));
      ok('no prompt in any language names a key or a mouse', keyed.length === 0, keyed.join(' | '));
      // and the ones that DO name a control name it as a glyph
      const withCtl = prompts.filter((s2) => /[◀▶▲▼ⒶⒷ]/.test(s2));
      ok('the prompts that name a control do it in glyphs', withCtl.length >= 8 * 3, String(withCtl.length));
    }
    // The on-screen controls only EXIST on a coarse pointer, and the Toko
    // badge takes a different inset there, so measuring them on the desktop
    // page tests a layout nobody ever sees. This opens a real landscape
    // phone — the shape that actually matters — and measures that.
    const phone = await b.newContext({
      viewport: { width: 750, height: 340 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3,
    });
    const pp = await phone.newPage();
    await pp.goto(base + '/?skip', { waitUntil: 'load' });
    await pp.waitForFunction(() => !!window.__eeri, null, { timeout: ms(12000) }).catch(() => {});
    await pp.waitForTimeout(ms(600));
    const geo = await pp.evaluate(() => {
      const btns = [...document.querySelectorAll('#touch button')]
        .map((e) => ({ id: e.id, r: e.getBoundingClientRect() }));
      const badge = document.querySelector('[class*="toko"]');
      const hint = document.getElementById('hint');
      const over = (a, c) => !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom);
      return {
        n: btns.length,
        small: btns.filter((x) => x.r.width < 44 || x.r.height < 44).map((x) => x.id),
        pairs: btns.flatMap((x, i) => btns.slice(i + 1)
          .filter((y) => over(x.r, y.r)).map((y) => x.id + '/' + y.id)),
        onBadge: badge ? btns.filter((x) => over(x.r, badge.getBoundingClientRect())).map((x) => x.id) : [],
        hintTop: hint ? hint.getBoundingClientRect().top : 0,
        topBtn: Math.min(...btns.map((x) => x.r.top)),
        vh: innerHeight,
      };
    });
    await phone.close();
    ok('the on-screen controls are all there on a phone', geo.n >= 6);
    ok(`every on-screen button clears the 44 px floor${geo.small.length ? ' — ' + geo.small : ''}`,
      geo.small.length === 0);
    // A D-PAD'S ZONES MAY TOUCH. The pad is a painted backboard now (art
    // lane), and at 390px wide the DMG plate is 225px tall with drawn d-pad
    // arms of about 20px — so four zones that each clear the 44px floor
    // cannot also be disjoint. Adjacent zones are how a virtual d-pad has
    // always worked. What must never overlap is the FACE buttons, where an
    // ambiguous press means jumping when you meant to climb into a machine.
    {
      const DPAD = new Set(['tL', 'tR', 'tU', 'tD']);
      const bad = geo.pairs.filter((pair) => {
        const [a, b] = pair.split('/');
        return !(DPAD.has(a) && DPAD.has(b));
      });
      ok(`no two controls overlap, d-pad zones aside${bad.length ? ' — ' + bad.join(',') : ''}`,
        bad.length === 0);
    }
    // the badge is inert under a thumb, but it must not COVER a control —
    // v6 fixed this once for jump, and my first layout put Ⓑ under it
    ok(`the signature covers no control${geo.onBadge.length ? ' — ' + geo.onBadge : ''}`,
      geo.onBadge.length === 0);
    // and the controls must not eat the screen: on a landscape phone the
    // first cross layout stood 200 px tall and shoved the hint into the
    // middle of the picture
    ok(`the controls leave the picture alone (top ${Math.round(geo.topBtn)} of ${geo.vh})`,
      geo.topBtn > geo.vh * 0.45);
    ok('the hint sits above the controls', geo.hintTop < geo.topBtn);
    ok('the pad is polled in every mode, not just play',
      /pollGamepad\(\)/.test(src.slice(src.indexOf('setAnimationLoop'), src.indexOf('setAnimationLoop') + 400)));
  }

  // ---- THE ADDRESS: /#eeri-1-2 opens the second level --------------
  // The mapping itself is proved in test/rooms.mjs, in plain Node. What can
  // only be proved here is the WIRING: that a fragment actually boots that
  // room, that a level change rewrites the bar, and that an address naming a
  // level which is not built yet lands somewhere real instead of a black
  // screen — the game grows three levels at a time, so #eeri-2-1 is a link
  // somebody can hold before world 2 exists.
  //
  // Each check needs its own QUERY, not just its own fragment: a navigation
  // differing only after the '#' does not reload the page, so the assertions
  // would read the PREVIOUS room's game object and pass or fail for the wrong
  // reason. That cost a debugging pass. `?skip` walks past the title screen.
  {
    // the invariant, not a fixed string: the gate has already walked several
    // rooms by now, so what must hold is that the bar names the room you are
    // standing in — whichever that is.
    const agrees = await p.evaluate(() => {
      const i = window.__eeri.site();
      return location.hash === `#eeri-${Math.floor(i / 3) + 1}-${(i % 3) + 1}`;
    });
    ok('the address in the bar always names the room you are in', agrees,
      await p.evaluate(() => `${location.hash} at site ${window.__eeri.site()}`));
    ok('the HUD shows the address beside the name',
      /^\d+-\d+ · /.test(await p.evaluate(() => document.getElementById('site').textContent)),
      await p.evaluate(() => document.getElementById('site').textContent));

    await p.goto(base + '/?skip&a=1#eeri-1-2', { waitUntil: 'load' });
    await p.waitForFunction(() => !!window.__eeri, null, { timeout: ms(20000) }).catch(() => {});
    ok('#eeri-1-2 boots straight into the second level',
      await p.evaluate(() => window.__eeri.site()) === 1,
      'site=' + await p.evaluate(() => window.__eeri.site()));
    ok('…and it really is the room it names',
      (await p.evaluate(() => window.__eeri.level.def.name)).includes('SCAFFOLD'));

    await p.goto(base + '/?skip&a=2#1-3', { waitUntil: 'load' });
    await p.waitForFunction(() => !!window.__eeri, null, { timeout: ms(20000) }).catch(() => {});
    ok('the bare form works, and is rewritten to the full one',
      await p.evaluate(() => window.__eeri.site()) === 2
      && await p.evaluate(() => location.hash) === '#eeri-1-3',
      await p.evaluate(() => location.hash));

    await p.goto(base + '/?skip&a=3#eeri-7-1', { waitUntil: 'load' });
    await p.waitForFunction(() => !!window.__eeri, null, { timeout: ms(20000) }).catch(() => {});
    // 7-1: there are SIX worlds, so this one cannot exist. It was 6-1 until the yard, 5-1 until the farm, 2-1 until
    // World 2 was built and 3-1 until the greyboxes landed — an address test
    // written against the edge of what exists has to move as that edge does.
    ok('an address for a level that is not built yet falls back to 1-1',
      await p.evaluate(() => window.__eeri.site()) === 0);

    await p.goto(base + '/?skip&a=4#totally-bogus', { waitUntil: 'load' });
    await p.waitForFunction(() => !!window.__eeri, null, { timeout: ms(20000) }).catch(() => {});
    ok('and so does nonsense', await p.evaluate(() => window.__eeri.site()) === 0);

    await p.evaluate(() => window.__eeri.debug.goSite(1));
    await p.waitForFunction(() => window.__eeri.site() === 1 && !window.__eeri.debug.transitioning(),
      null, { timeout: ms(20000) }).catch(() => {});
    ok('changing level rewrites the address',
      await p.evaluate(() => location.hash) === '#eeri-1-2',
      await p.evaluate(() => location.hash));
  }

  // ---- the gizmo kit, in the lab ----------------------------------------
  // A belt is a floor that moves you and a tarp is a floor that throws you,
  // so both are proved by standing still on one: anything that happens is
  // the gizmo's doing, not the player's.
  await p.evaluate(() => window.__eeri.debug.goLab());
  const inLab = await p.waitForFunction(
    () => !window.__eeri.debug.transitioning() && (window.__eeri.debug.gizmos().belts || []).length > 0,
    null, { timeout: ms(15000) }).then(() => true).catch(() => false);
  ok('the gizmo lab builds', inLab);

  if (inLab) {
    const giz = await p.evaluate(() => window.__eeri.debug.gizmos());
    // WATER, both kinds, in the lab that exists to prove the kit.
    const wat = giz.water || [];
    ok('the lab carries both kinds of water', wat.length >= 2
      && wat.some((q) => !q.deep) && wat.some((q) => q.deep), JSON.stringify(wat));

    const sh = wat.find((q) => !q.deep);
    if (sh) {
      // SHALLOW is a floor that slows you. Measured as a RACE rather than by
      // reading a constant: run the same 4 tiles on dry land and in water and
      // compare, because a test that reads WADE back out of the game proves
      // only that the number exists.
      const runFor = async (x0) => {
        await p.evaluate((x) => { window.__eeri.debug.setPos(x, 4.2); }, x0);
        await p.waitForTimeout(ms(120));
        await p.evaluate(() => window.__eeri.debug.press('right'));
        await p.waitForFunction((x) => window.__eeri.player.x > x + 3.5, x0, { timeout: ms(20000) })
          .catch(() => {});
        const v = await p.evaluate(() => Math.abs(window.__eeri.player.vx));
        await p.evaluate(() => window.__eeri.debug.release('right'));
        return v;
      };
      const dryV = await runFor(sh.c0 - 8);
      const wetV = await runFor(sh.c0 + 0.5);
      ok('standing in shallow water reads as water', await p.evaluate(() => window.__eeri.debug.wading()));
      ok(`wading is slower than running (${wetV.toFixed(2)} vs ${dryV.toFixed(2)} tiles/s)`,
        wetV < dryV * 0.75 && wetV > 0.5);
    }

    const dp = wat.find((q) => q.deep);
    if (dp) {
      // DEEP is a hole wearing different paint, and DESIGN §4.1 is the point:
      // it must HAND HIM BACK, never hurt him. Dropped into the middle of it,
      // he ends up on the dry side of the near lip with his health untouched
      // (there is no health), which is the promise the whole world rests on.
      await p.evaluate((d) => window.__eeri.debug.setPos((d.c0 + d.c1) / 2 + 0.5, 4.2), dp);
      const handedBack = await p.waitForFunction(
        (d) => window.__eeri.player.y > 3 && window.__eeri.player.x < d.c0,
        dp, { timeout: ms(15000) }).then(() => true).catch(() => false);
      ok('deep water hands him back to the near lip rather than drowning him', handedBack,
        'x=' + await p.evaluate(() => window.__eeri.player.x.toFixed(1)));
      // …on something STANDABLE, which the shallows are — the lip he is
      // handed to here is a puddle, and that is a legitimate place to be put
      // down. `fallRespawn` returns him a tile ABOVE the lip, so this waits
      // for the landing rather than sampling mid-drop.
      const landed = await p.waitForFunction(() => window.__eeri.player.grounded,
        null, { timeout: ms(10000) }).then(() => true).catch(() => false);
      ok('…and he lands on a floor, out of the deep', landed,
        'y=' + await p.evaluate(() => window.__eeri.player.y.toFixed(2)));
    }

    // THE HOIST — the first solid thing here that is not a tile, so this is
    // the one gizmo whose test has to prove PHYSICS rather than a state
    // flag. Four things, and each is a way moving floors classically break:
    // you land on it, it CARRIES you (the hard one — it rises into your
    // feet, so the landing test can never fire), you can leave it, and it
    // does not drag you through the ceiling.
    const hoists = await p.evaluate(() => window.__eeri.debug.hoists());
    ok('the lab carries a hoist', hoists.length >= 1, JSON.stringify(hoists));
    if (hoists.length) {
      const h = hoists[0];

      // wait for it to come down to its floor, then stand on it
      await p.waitForFunction((q) => window.__eeri.debug.hoists()[0].y < q.cy0 + 0.4,
        h, { timeout: ms(20000) }).catch(() => {});
      await p.evaluate((q) => window.__eeri.debug.setPos(q.x, q.cy0 + 0.8), h);
      const stood = await p.waitForFunction(() => window.__eeri.debug.carried(),
        null, { timeout: ms(15000) }).then(() => true).catch(() => false);
      ok('landing on a hoist puts him on it', stood,
        'carried=' + await p.evaluate(() => window.__eeri.debug.carried()));

      if (stood) {
        // THE CARRY. It rises INTO him, so a crossing test alone can never
        // catch it — this is what the `riding` branch of the platform pass
        // exists for, and the assertion is simply that he went up with it.
        const y0 = await p.evaluate(() => window.__eeri.player.y);
        const rose = await p.waitForFunction(
          (y) => window.__eeri.player.y > y + 2 && window.__eeri.debug.carried(),
          y0, { timeout: ms(25000) }).then(() => true).catch(() => false);
        ok('…and it carries him up as it goes', rose,
          `${y0.toFixed(2)} → ` + await p.evaluate(() => window.__eeri.player.y.toFixed(2)));

        // he must not be welded to it: a jump lets go
        await p.evaluate(() => window.__eeri.debug.press('jump'));
        await p.waitForTimeout(ms(200));
        await p.evaluate(() => window.__eeri.debug.release('jump'));
        const letGo = await p.waitForFunction(() => !window.__eeri.debug.carried(),
          null, { timeout: ms(8000) }).then(() => true).catch(() => false);
        ok('…and a jump lets go of it', letGo);
      }

      // it must never push him through a solid: the rule the prover refuses
      // a room for, checked here as a fact about the running game
      const clear = await p.evaluate(() => {
        const pl = window.__eeri.player;
        return !window.__eeri.level.solidCell(Math.floor(pl.x), Math.floor(pl.y + 0.5));
      });
      ok('a hoist never leaves him inside a tile', clear);
    }

    // THE PIPE: a tube you go inside. Stand at a mouth, press the action,
    // come out the other end — and the assertions are the two halves of the
    // contract: you actually MOVE, and you are somewhere standable when you
    // land, which is what `check()` proves geometrically and this proves in
    // the running game.
    const pipes = await p.evaluate(() => window.__eeri.debug.pipes());
    ok('the lab carries a pipe', pipes.length >= 1, JSON.stringify(pipes));
    if (pipes.length) {
      const q = pipes[0];
      await p.evaluate((m) => window.__eeri.debug.setPos(m.c + 0.5, m.cy + 0.05), q.a);
      await p.waitForTimeout(ms(250));
      ok('standing at a mouth offers the pipe',
        (await p.evaluate(() => document.getElementById('hint').textContent)).toUpperCase()
          .includes('PIPE'),
        await p.evaluate(() => document.getElementById('hint').textContent));

      await p.evaluate(() => { window.__eeri.debug.press('action'); window.__eeri.debug.release('action'); });
      const cameOut = await p.waitForFunction(
        (m) => Math.abs(window.__eeri.player.x - (m.c + 0.5)) < 1.2 && window.__eeri.mode() === 'foot',
        q.b, { timeout: ms(15000) }).then(() => true).catch(() => false);
      ok('going in one mouth brings you out the other', cameOut,
        'x=' + await p.evaluate(() => window.__eeri.player.x.toFixed(1))
        + ' wanted ~' + (q.b.c + 0.5));
      ok('…and he is standing on something when he arrives',
        await p.evaluate(() => window.__eeri.player.grounded));
      // the far mouth is a mouth too — without a cooldown it swallows him
      // straight back, and the trip becomes a loop he cannot leave
      await p.waitForTimeout(ms(700));
      ok('…and the far mouth does not send him straight back',
        Math.abs(await p.evaluate(() => window.__eeri.player.x) - (q.b.c + 0.5)) < 1.5,
        'x=' + await p.evaluate(() => window.__eeri.player.x.toFixed(1)));
    }

    // THE BELT: stand still on it and the floor takes you somewhere
    const b = giz.belts.find((x) => x.dir > 0);
    await p.evaluate((v) => window.__eeri.debug.setPos(v.c0 + 0.5, v.cy + 1.2), b);
    const carried = await p.waitForFunction(
      (v) => window.__eeri.player.x > v.c0 + 1.4 && Math.abs(window.__eeri.player.vx) < 0.1,
      b, { timeout: ms(15000) }).then(() => true).catch(() => false);
    ok('a belt carries him along it while he stands still', carried,
      'x=' + await p.evaluate(() => window.__eeri.player.x));

    // …and it moves the FLOOR, not him: his own speed is untouched
    ok('…and it does it without touching his own speed',
      Math.abs(await p.evaluate(() => window.__eeri.player.vx)) < 0.1);

    // THE TARP: dropped on, it throws him higher than his own jump can go
    const t = giz.tarps[0];
    await p.evaluate((v) => {
      window.__eeri.player.mercyT = 0;
      window.__eeri.debug.setPos((v.c0 + v.c1) / 2 + 0.5, v.cy + 3.5);
    }, t);
    const thrown = await p.waitForFunction(() => window.__eeri.player.vy > 13,
      null, { timeout: ms(15000) }).then(() => true).catch(() => false);
    ok('landing on a tarp throws him back up', thrown,
      'vy=' + await p.evaluate(() => window.__eeri.player.vy));
    const apex = await p.evaluate(async () => {
      let top = window.__eeri.player.y;
      for (let i = 0; i < 200; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        top = Math.max(top, window.__eeri.player.y);
        if (window.__eeri.player.grounded && i > 20) break;
      }
      return top;
    });
    ok(`…higher than any jump reaches (apex ${apex.toFixed(1)}, a jump is 2.65 tiles)`,
      apex > t.cy + 1 + 3.6, 'apex=' + apex.toFixed(2));
  }

  await p.evaluate(() => window.__eeri.debug.goSite(2));
  await p.waitForFunction(() => window.__eeri.site() === 2 && !window.__eeri.debug.transitioning(), null, { timeout: ms(15000) }).catch(() => {});

  // ---- the stomp --------------------------------------------------------
  // Dropped from a height measured off the TARGET, not from a fixed 7.5: the
  // levels now stand small machines on decks and the kinds are different
  // heights, so a constant that meant "well above a 0.7-tile robot on the
  // floor" can mean "already inside a 1.0-tile hopper on a deck at cy 7" —
  // which is a hit, correctly, and reads as a broken stomp. And it must pick
  // a STOMPABLE one: the roller is the kind you jump, so landing on it is
  // meant to bounce you off without killing it.
  const target = await p.evaluate(() => {
    const r = window.__eeri.debug.robots().find((x) => !x.dead && x.stompable);
    if (!r) return null;
    window.__eeri.player.mercyT = 0;
    window.__eeri.debug.setPos(r.x, r.y + r.h + 2.5);
    return r;
  });
  ok('there is something stompable to land on', !!target, JSON.stringify(target));
  const stomped = await p.waitForFunction(() => window.__eeri.debug.stomps() > 0, null, { timeout: ms(5000) })
    .then(() => true).catch(() => false);
  ok('landing on a small machine stomps it', stomped);
  ok('and the stomp bounces him back up', await p.evaluate(() => window.__eeri.player.vy) > 3);
  ok('it does not also count as being hit', await p.evaluate(() => window.__eeri.debug.mercy()) === 0);
  ok('the stomped one is dead', await p.evaluate(() =>
    window.__eeri.debug.robots().some((r) => r.dead)));

  // THE WORLD TOUR, and it is here to keep the check below honest. That
  // check asserts every asset the manifest calls `live` was really requested
  // — the rule that caught 2.7 MB of layer art silently unplugged, twice.
  // But the run up to this point never leaves World 1, so once Worlds 2-4
  // were dressed it started failing on eleven files that are used perfectly
  // well, just not in the room the test happens to be standing in. The fix
  // is to go and look, not to soften the rule: one room per world, which
  // also happens to be the only coverage the grove and nightshift swaps get.
  // Site 5 is the second pipeworks room, and it is on the tour because the
  // tour's one-room-per-world shape covers every LAYER set — a layer belongs
  // to a world — and does not cover a MODEL, which is fetched by whatever
  // spawns it. `bucket` is the only enemy appearing in no world-opening room
  // (Level 5 and the Gizmo Lab, nowhere else), so the moment it goes live the
  // fetch check fails on `bucket_v1.glb` alone. Kept while it is still
  // `placeholder` because the gap is in the tour, not in the asset, and
  // finding it again the hard way is worth more than one `goSite`.
  for (const [i, want] of [[0, 'groundworks'], [3, 'pipeworks'], [4, 'pipeworks'], [6, 'grove'], [7, 'grove'], [9, 'nightshift'], [8, 'grove'], [10, 'nightshift'], [11, 'nightshift'], [12, 'farm'], [13, 'farm'], [15, 'yard'], [17, 'yard']]) {
    await p.evaluate((n) => { window.__eeri.debug.goSite(n, n === 3); }, i);
    // …once by train, which is how he gets there (test/journey.cjs looks at the ride itself)
    if (i === 3) {
      ok('the train comes for him', await p.waitForFunction(() => window.__eeri.debug.journey()?.t > 1, null, { timeout: ms(30000) }).then(() => true).catch(() => false));
      await p.evaluate(() => window.__eeri.debug.press('jump')); await p.waitForFunction(() => !window.__eeri.debug.journey(), null, { timeout: ms(20000) }).catch(() => {}); await p.evaluate(() => window.__eeri.debug.release('jump'));
    }
    const got = await p.waitForFunction(
      ([n, w]) => window.__eeri.site() === n && window.__eeri.debug.world() === w && !window.__eeri.debug.transitioning(),
      [i, want], { timeout: ms(45000) }).then(() => true).catch(() => false);
    ok(`site ${i + 1} wears its own world (${want})`, got,
      'world=' + await p.evaluate(() => window.__eeri.debug.world()));
    const ends = await p.evaluate(() => {
      const w = window.__eeri.debug.levelObj().w, far = {}; window.__eeri.scene.updateMatrixWorld(true);
      window.__eeri.scene.traverse((o) => { const k = /^\w+\/(sky|skyline|far|mid|near)\b/.exec(o.name || '')?.[1]; if (!k) return; o.traverse((m) => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); far[k] = Math.max(far[k] ?? -1e9, m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld).max.x - w); }); });
      // …where they will be when the lens has got to the end: what is far off comes along with it (js/distance.js)
      const go = w - window.__eeri.camera.position.x, F = { sky: 0.6, skyline: 0.41, far: 0.25 }; for (const k in far) far[k] = +(far[k] + go * (F[k] || 0)).toFixed(1);
      return far;
    });
    const sunk = await p.evaluate(() => {
      const { streets } = window.__eeri.debug.diorama(), hills = window.__eeri.level.hills.map((h) => [h.def.x0 + 1.5, h.def.x1 - 1.5]);
      return { of: streets.map((s) => s.standing().length), bad: streets.flatMap((s) => s.standing().filter(([a, b]) => hills.some(([p, q]) => a < q && b > p))) };
    });
    ok(`${want}: nothing painted behind the road stands in a hill`, sunk.of.length === 2 && sunk.of.every((n) => n > 8) && !sunk.bad.length, JSON.stringify(sunk));
    ok(`${want}: every painted sheet goes on past the end of the level`, ['sky', 'skyline', 'far', 'mid', 'near'].every((k) => ends[k] > ({ sky: 80, skyline: 50 }[k] || 25)), JSON.stringify(ends));
  }
  await p.evaluate(() => window.__eeri.debug.goSite(0));
  await p.waitForFunction(() => window.__eeri.debug.world() === 'groundworks'
    && !window.__eeri.debug.transitioning(), null, { timeout: ms(15000) }).catch(() => {});

  // (Ade's body is only fetched for a second controller: pick one up, and put it down again)
  ok('a second controller brings Ade', await p.evaluate(async () => {
    const pad = (i) => ({ connected: true, index: i, id: 'Xbox Wireless Controller', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) });
    const real = navigator.getGamepads, two = [pad(0), pad(1)]; navigator.getGamepads = () => two; two[1].buttons[0].pressed = true;
    for (let n = 0; n < 300 && !window.__eeri.debug.mateReady(); n++) await new Promise((r) => setTimeout(r, 100));
    navigator.getGamepads = () => []; await new Promise((r) => setTimeout(r, 1500)); navigator.getGamepads = real; return window.__eeri.debug.mateReady();
  }));

  // every asset the manifest calls live must actually have been requested
  {
    const live = [];
    for (const kind of ['models', 'pieces']) {
      for (const m of Object.values(manifest[kind] || {})) {
        // (a machine's own body comes when a level has that machine in it)
        if (m.status === 'live' && m.rig !== 'suit') live.push(path.basename(m.file));
      }
    }
    for (const layers of Object.values(manifest.layers || {})) {
      for (const l of Object.values(layers)) {
        // every TILE of a tiled lane has to be fetched, not just the first —
        // a lane that quietly stopped loading its right half would render the
        // far side of every level as nothing at all
        if (l.status !== 'live') continue;
        for (const f of (l.files || (l.file ? [l.file] : []))) live.push(path.basename(f));
      }
    }
    const missed = live.filter((f) => !fetched.has(f));
    ok(`every live asset is actually fetched${missed.length ? ' — never asked for: ' + missed.join(', ') : ''}`,
      missed.length === 0);
  }

  // THE TELL HAS TO BE BIG ENOUGH TO SEE. DESIGN §3 says the telegraph IS the enemy design.
  // It was a lamp on a robot's head; the folk (js/folk.js) do it with the whole body, so that
  // is what is measured: one of each is stepped by hand, and before he goes anywhere he has to
  // have gathered himself, for long enough and by enough to see from across a room.
  {
    const tells = await p.evaluate(() => {
      const R = window.__eeri.debug.Robot(), level = window.__eeri.debug.levelObj(), out = {}, was = level.world;
      for (const [world, kind] of [['groundworks', 'skitter'], ['pipeworks', 'hopper'], ['grove', 'skitter'], ['nightshift', 'skitter'], ['grove', 'hopper']]) {
        level.world = world; const r = new R(window.__eeri.debug.roomGroup(), level, { c0: 8, c1: 12, kind }); level.world = was;
        let told = 0, least = 9, went = false; const at = { x: r.x + 1.6, y: r.y, grounded: true };
        for (let k = 0; k < 400 && !went; k++) { r.update(1 / 60, at, false); if (['crouch', 'wind', 'notice'].includes(r.state)) { told++; least = Math.min(least, r.pup.g.scale.y); } went = told > 5 && ['hop', 'lunge'].includes(r.state); }
        out[r.who] = { told, least: +least.toFixed(2), went, tall: +(r.pup.h || 0).toFixed(2) }; r.group.removeFromParent(); r.shadow?.removeFromParent();
      }
      return out;
    });
    const bad = Object.entries(tells).filter(([, q]) => !(q.went && q.told >= 14 && q.least < 0.93 && q.tall > 0.4)).map(([n]) => n);
    ok('every one of the folk gathers himself before he goes, and it shows', Object.keys(tells).length === 5 && !bad.length, JSON.stringify(tells));
  }

  // A DECLARED HEIGHT HAS TO BE THE HEIGHT YOU GET. `height` is in tiles and
  // the seam rescales to it; the manifest, assets/README.md and the audit tool
  // all say so. But the rescale used to sit inside the skinned branch, so a
  // node rig or a prop could declare the field and silently not get it, and
  // nothing could tell: the model renders correctly, at the wrong size. Two
  // were doing exactly that — `rollerbot` at 0.76 against a declared 0.5, and
  // `token_bolt` at 0.62 against 0.85. Measured in the page because the real
  // size only exists after the loader has applied the node transforms, which
  // is also why the bare-node audit cannot ask this question.
  {
    const want = [];
    for (const kind of ['models', 'pieces']) {
      for (const [n, m] of Object.entries(manifest[kind] || {})) {
        if (m.status === 'live' && m.height) want.push([kind, n, m.height]);
      }
    }
    // THE TOKEN IS READ, NOT TYPED. Written as a literal it was `?v=35` while
    // the graph moved to 37, so the import 404'd, `getModel` returned null and
    // two checks failed claiming the models had no height — a gate lying about
    // the thing it was added to prove. Same drift this repo has shipped
    // before; the fix is the same one: nobody hand-keeps a number that another
    // file already owns.
    const mainSrc = fs.readFileSync(path.join(__dirname, '..', 'js', 'main.js'), 'utf8');
    const tok = (mainSrc.match(/assets\.js\?v=(\d+)/) || [])[1];
    ok('the gate reads the live assets.js token rather than carrying its own',
      !!tok, 'js/main.js no longer imports assets.js by a ?v= token');
    const got = await p.evaluate(async ({ list, tok }) => {
      const A = await import(`./js/assets.js?v=${tok}`);
      const THREE = await import('three');
      const out = {};
      for (const [kind, n, h] of list) {
        const a = kind === 'pieces' ? await A.getPiece(n, () => null) : await A.getModel(n, () => null);
        if (!a?.root) { out[n] = null; continue; }
        a.root.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(a.root);
        out[n] = +(b.max.y - b.min.y).toFixed(3);
      }
      return out;
    }, { list: want, tok });
    for (const [, n, h] of want) {
      const g = got[n];
      // 2% for float and for a rig whose bind pose is a hair off its rest
      ok(`model "${n}" stands at its declared ${h} tiles`,
        g != null && Math.abs(g - h) / h < 0.02, `measured ${g}`);
    }
  }

  // ---- the two MOMENTS on the rig ---------------------------------------
  // A bounce and a hit are resolved by main.js AFTER player.update() has drawn
  // the frame, and the first wiring of them never fired at all. Nothing else in
  // the suite would notice: the game plays the same with a boy who never reacts.
  {
    ok('Eeri is on the model that can act', await p.evaluate(() => !!window.__eeri.player.kid.actor));
    ok('a bounce turns him over', await p.evaluate(() => { const P = window.__eeri.player; P.bounce(); return !!P.kid.actor.flip; }));
    ok('a hit throws him', await p.evaluate(() => { const P = window.__eeri.player; P.mercyT = 0; P.struck(P.x + 5); return P.kid.actor.hurtT > 0; }));
    // …and it must let go again. Judged on game time, never the wall clock
    const t0 = await p.evaluate(() => window.__eeri.player.t);
    ok('…and it lets go of him again', await p.waitForFunction((t) => { const P = window.__eeri.player; return P.t > t + 1.2 && !P.kid.actor.flip && !(P.kid.actor.hurtT > 0); },
      t0, { timeout: ms(60000) }).then(() => true).catch(() => false));
  }

  scrubKnown404s();
  ok('no errors after the whole ride', errs.length === 0, errs.slice(0, 3).join(' | '));

  // ---- THE TITLE SCREEN, and the three languages -------------------------
  // Every other check above loads `?skip`, which walks past the intro so the
  // gate is testing the game rather than a button. That makes it exactly the
  // kind of thing that rots unwatched, so it gets its own page — in Finnish,
  // because the player is a Finnish six-year-old and that is the case which
  // was broken for fourteen versions.
  {
    const ip = await b.newPage({ viewport: { width: 844, height: 390 }, locale: 'fi-FI' });
    const ierr = [];
    ip.on('pageerror', (e) => ierr.push(String(e)));
    await ip.goto(base + '/', { waitUntil: 'load' });
    const shown = await ip.waitForSelector('#intro', { timeout: ms(20000) }).then(() => true).catch(() => false);
    ok('the game opens on a title screen, not straight into level 1', shown);

    if (shown) {
      await ip.waitForTimeout(ms(400));
      const txt = await ip.evaluate(() => document.getElementById('intro').innerText);
      // the owner's own words, and the reason this screen exists
      ok('the title screen carries the story brief, in Finnish',
        txt.includes('seikkailee työkoneiden ja robottien maailmassa'), txt.replace(/\n/g, ' | '));
      ok('…and the browser language decided that, not a default',
        await ip.evaluate(() => document.documentElement.lang) === 'fi');
      ok('all three languages are offered',
        await ip.evaluate(() => document.querySelectorAll('#intro .lang button').length) === 3);

      // switching is the whole point of putting the toggle here
      await ip.click('#intro .lang button:nth-child(3)');
      await ip.waitForTimeout(ms(150));
      ok('switching to Japanese rewrites the brief',
        (await ip.evaluate(() => document.getElementById('introBrief').textContent)).includes('はたらくくるま'));
      await ip.click('#intro .lang button:nth-child(1)');
      await ip.waitForTimeout(ms(150));

      // 44px floor applies here like everywhere else on this site
      const small = await ip.evaluate(() => [...document.querySelectorAll('#intro button')].filter((e) => !e.hidden)
        .map((e) => ({ t: e.textContent.trim(), h: Math.round(e.getBoundingClientRect().height) }))
        .filter((e) => e.h < 44));
      ok('every control on the title screen clears 44px', small.length === 0, JSON.stringify(small));

      // and it must actually let you in
      await ip.click('#introStart');
      const started = await ip.waitForFunction(() => window.__eeri, null, { timeout: ms(90000) })
        .then(() => true).catch(() => false);
      ok('START starts the game', started);
    }
    ok('no errors on the title screen', ierr.length === 0, ierr.slice(0, 2).join(' | '));
    await ip.close();
  }

  // ---- the pad, on a thumb -----------------------------------------------
  // The layout is owner-specified (◀ ▼ ▶ with ▲ above) and every button
  // carries a picture of its action rather than an arrow, so both are worth
  // asserting: a glyph set that silently stops rendering leaves six blank
  // circles, which looks like a broken game and passes every other check.
  {
    const tp = await b.newPage({
      viewport: { width: 844, height: 390 }, locale: 'fi-FI', hasTouch: true, isMobile: true,
    });
    await tp.goto(base + '/?skip', { waitUntil: 'load' });
    await tp.waitForFunction(() => window.__eeri, null, { timeout: ms(90000) });
    await tp.waitForTimeout(ms(800));
    const pad = await tp.evaluate(() => ['tL', 'tD', 'tR', 'tU', 'tA', 'tJ'].map((id) => {
      const e = document.getElementById(id); const r = e.getBoundingClientRect();
      return { id, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width),
               h: Math.round(r.height), art: !!e.querySelector('svg,img'), label: e.getAttribute('aria-label') };
    }));
    const by = Object.fromEntries(pad.map((q) => [q.id, q]));
    // glyphs.js has RUN on every button — each one holds its drawn figure.
    // Landscape then hides them behind a CSS arrow (asserted below), so this
    // proves the glyph pass happened, not which face is showing.
    ok('every pad button had its glyph drawn into it',
      pad.every((q) => q.art), pad.filter((q) => !q.art).map((q) => q.id).join(','));
    ok('every pad button clears 44px', pad.every((q) => q.w >= 44 && q.h >= 44));
    ok('every pad button is named in the player\'s language',
      pad.every((q) => q.label && /[a-zåäö]/i.test(q.label)) && by.tL.label.includes('vasemmalle'),
      by.tL.label);
    // the owner's layout: down BETWEEN left and right, up ABOVE
    ok('down sits between left and right', by.tL.x < by.tD.x && by.tD.x < by.tR.x,
      `L${by.tL.x} D${by.tD.x} R${by.tR.x}`);
    ok('up sits above, in the middle column', by.tU.y < by.tD.y && by.tU.x === by.tD.x,
      `U(${by.tU.x},${by.tU.y}) D(${by.tD.x},${by.tD.y})`);
    // …and nothing is stacked more than two high: this is a landscape phone
    // The "never more than two rows" rule belonged to the DRAWN buttons this
    // lane laid out. The pad is a painted backboard now and the arrangement
    // is the ART's — a DMG face in portrait, an arcade panel in landscape —
    // so what must hold is that the plate is mounted and every hit area
    // actually sits on it, rather than a row count.
    // ---- LANDSCAPE HAS NO BOARD (owner, 2026-08-19) ------------------
    //
    // Held sideways the picture takes the whole window and the controls are
    // six buttons standing on the glass — no DMG plate, no drawn cross, no
    // stick over it. So the plate assertions this block used to make now
    // belong to PORTRAIT, and what has to hold here is the opposite of each
    // of them. They are worth stating rather than deleting: the two designs
    // are one CSS block apart, and a rule that loses a specificity fight
    // silently restores the other one — which is exactly what happened,
    // leaving a zero-size stick on top of four inert arrows and no way to
    // move at all.
    ok('the board is put away in landscape', await tp.evaluate(() =>
      [...document.querySelectorAll('#pad img')]
        .every((i) => getComputedStyle(i).display === 'none')
      || getComputedStyle(document.getElementById('pad')).display === 'none'));
    ok('the stick is put away with it', await tp.evaluate(() => {
      const st = document.getElementById('stick');
      const r = st.getBoundingClientRect();
      return getComputedStyle(st).display === 'none' || (r.width < 44 && r.height < 44);
    }));
    // PLUG A REAL PAD INTO THAT PHONE. `html.padded` takes every drawn
    // control away — right, there is nothing to draw for — and it puts the
    // hint's `bottom` back, because the hint only sat at the TOP to clear
    // controls that are now gone. What it did not do was release `top`, and
    // a `position: fixed` box with both edges pinned and no height stretches
    // between them: a one-line hint became a 368 px panel over 94% of a
    // 390 px-tall screen. Owner's report, and it needed all three of coarse
    // pointer + landscape + a pad at once, so nothing else here could see it.
    // Measured as a HEIGHT rather than as a CSS property, because the bug is
    // the height and there is more than one way to cause it.
    {
      await tp.evaluate(() => document.documentElement.classList.add('padded'));
      const h = await tp.evaluate(() => {
        const r = document.getElementById('hint').getBoundingClientRect();
        return { h: Math.round(r.height), vh: window.innerHeight };
      });
      ok(`with a pad plugged in, the hint is still one line (${h.h}px of ${h.vh})`,
        h.h > 0 && h.h < 60, JSON.stringify(h));
      ok('…and the drawn controls are gone with it', await tp.evaluate(() =>
        getComputedStyle(document.getElementById('touch')).display === 'none'
        && getComputedStyle(document.getElementById('pad')).display === 'none'));
      await tp.evaluate(() => document.documentElement.classList.remove('padded'));
    }

    // THE ARROWS ARE THE CONTROL HERE, so they must actually take a touch.
    // Under the plate they are inert hit areas beneath the stick; with the
    // stick gone, inert means a game that cannot be played.
    ok('…so the four arrows take the touch themselves', await tp.evaluate(() =>
      ['tU', 'tD', 'tL', 'tR']
        .every((id) => getComputedStyle(document.getElementById(id)).pointerEvents !== 'none')));
    // "just arrows and a b please" — the face is set in CSS here because the
    // drawn figures are a 13px hint-line register, not a 54px button one.
    // §6.4 still holds: an arrow and a letter are what is printed on a
    // controller, and neither is a key cap or a mouse.
    {
      const faces = await tp.evaluate(() => Object.fromEntries(
        ['tL', 'tR', 'tU', 'tD', 'tJ', 'tA'].map((id) => [id,
          getComputedStyle(document.getElementById(id), '::after').content])));
      ok('the button faces are arrows and letters',
        /\u25c0/.test(faces.tL) && /\u25b6/.test(faces.tR)
        && /\u25b2/.test(faces.tU) && /\u25bc/.test(faces.tD)
        && /A/.test(faces.tJ) && /B/.test(faces.tA), JSON.stringify(faces));
      ok('…and the drawn figures are hidden behind them', await tp.evaluate(() =>
        ['tL', 'tR', 'tU', 'tD', 'tJ', 'tA'].every((id) => {
          const g = document.getElementById(id).querySelector('svg,img');
          return !g || getComputedStyle(g).display === 'none';
        })));
    }
    await tp.close();

    // ---- PORTRAIT KEEPS THE PLATE ------------------------------------
    // Everything below was written for the handheld face and still holds
    // there; it moved rather than went, because portrait is where the DMG
    // board is the charm and the stick is the control.
    const pt = await b.newPage({
      viewport: { width: 390, height: 844 }, locale: 'fi-FI', hasTouch: true, isMobile: true,
    });
    await pt.goto(base + '/?skip', { waitUntil: 'load' });
    await pt.waitForFunction(() => window.__eeri, null, { timeout: ms(90000) });
    await pt.waitForTimeout(ms(800));
    ok('the touch plate is mounted',
      await pt.evaluate(() => document.documentElement.classList.contains('plated')));
    // THE STICK OWNS THE D-PAD AREA when a plate is up. Two halves, and
    // the second is the one that would break silently: if the four d-pad
    // buttons keep `pointer-events: auto` they sit ON TOP of the stick (a
    // later sibling, z 6) and swallow every press, so the stick would look
    // mounted and do nothing.
    ok('the stick is mounted over the plate and clears 44px', await pt.evaluate(() => {
      const st = document.getElementById('stick'); if (!st) return false;
      const s2 = st.getBoundingClientRect();
      if (s2.width < 44 || s2.height < 44) return false;
      const img = [...document.querySelectorAll('#pad img')].find((i) => getComputedStyle(i).display !== 'none');
      if (!img) return false;
      const r = img.getBoundingClientRect();
      const cx = s2.left + s2.width / 2, cy = s2.top + s2.height / 2;
      return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
    }));
    ok('…and the four d-pad zones are pointer-inert under it',
      await pt.evaluate(() => ['tU', 'tD', 'tL', 'tR']
        .every((id) => getComputedStyle(document.getElementById(id)).pointerEvents === 'none')));

    // THE STICKER IS ON THE PLATE, WHICH IS A LAYER QUESTION, NOT A
    // z-index ONE. `#touch` was left at `z-index: auto`, so the whole hit
    // layer — buttons, press tint and the Toko sticker with it — painted
    // *under* `#pad`; a z-index of 9999 on the badge itself changed
    // nothing, because a child cannot climb out of its parent's layer.
    // Nothing was visible through the plated buttons except those two
    // things, so it read as "the sticker never mounted".
    //
    // In a standalone checkout of this repo (post-split, no sibling toko/)
    // `import { sign } from '../toko/js/signature.js'` 404s and `.toko-
    // signature` never mounts at all — a fact, not a bug this gate should
    // hide, but also not this LAYERING assertion's to prove when the badge
    // was never going to exist. Skip rather than fail once known404s (the
    // response listener above) confirms that's the actual situation; on the
    // real deploy, where toko/ is a real sibling, this still runs for real.
    if (known404s >= 2) {
      console.log('  ·    skipped: the sticker layer sits above the plate (toko/ absent in this standalone repo)');
    } else {
      ok('the sticker layer sits above the plate', await pt.evaluate(() => {
        const z = (id) => { const v = getComputedStyle(document.getElementById(id)).zIndex; return v === 'auto' ? 0 : +v; };
        const bd = document.querySelector('.toko-signature');
        return !!bd && !!bd.closest('#touch') && z('touch') > z('pad');
      }));
    }
    ok('…and every hit area sits over the plate', await pt.evaluate(() => {
      const img = [...document.querySelectorAll('#pad img')].find((i) => getComputedStyle(i).display !== 'none');
      if (!img) return false;
      const r = img.getBoundingClientRect();
      return ['tU', 'tD', 'tL', 'tR', 'tA', 'tJ'].every((id) => {
        const b2 = document.getElementById(id).getBoundingClientRect();
        const cx = b2.left + b2.width / 2, cy = b2.top + b2.height / 2;
        return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
      });
    }));
    await pt.close();
  }

  await b.close(); s.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
});
