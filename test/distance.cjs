// EERI: the distance (js/distance.js). Every sheet goes by at its own pace, the farther the
// slower, and what is nearest the lens goes by quicker than he does.
//   node test/distance.cjs [slug …]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html'); fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
let pass = 0, fail = 0; const ok = (n, c, d) => { c ? pass++ : fail++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c || !d ? '' : ` → ${d}`}`); };
const SLUGS = process.argv.length > 2 ? process.argv.slice(2) : ['eeri-1-1', 'eeri-2-1', 'eeri-farm-1', 'eeri-forest-1', 'eeri-night-1', 'eeri-yard-1'];
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch();
  for (const slug of SLUGS) {
    const page = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(`http://127.0.0.1:${srv.address().port}/?skip#${slug}`); await page.waitForFunction(() => window.__eeri?.player?.grounded, null, { timeout: 60000 });
    // where each sheet is seen on the plane he runs in, with the lens at two places
    const at = async (x) => { await page.evaluate((x) => __eeri.debug.setPos(x, 8, true), x); let was = NaN, now = await page.evaluate(() => __eeri.debug.camera().x); for (let i = 0; i < 40 && !(Math.abs(now - was) < 0.02); i++) { was = now; await page.waitForTimeout(400); now = await page.evaluate(() => __eeri.debug.camera().x); }
      return page.evaluate(() => { const lens = __eeri.debug.camera(), out = { lens: lens.x, z: lens.z }; __eeri.scene.updateMatrixWorld(true); __eeri.scene.traverse((o) => { const k = /^\w+\/(sky|skyline|far|mid|near|high|ridge|low|row|hedge|tufts)\b/.exec(o.name || '')?.[1] || (o.name === 'front' ? 'front' : null); if (!k || out[k] || /catcher/.test(o.name)) return; const e = o.matrixWorld.elements; out[k] = k === 'front' ? [o.userData.pace, 0] : [e[12], e[14]]; }); return out; }); };
    const a = await at(40), c = await at(60), go = c.lens - a.lens, pace = {};
    for (const k of Object.keys(a)) if (Array.isArray(a[k])) pace[k] = k === 'front' ? (a[k][0] - c[k][0]) / go : (go - (c[k][0] - a[k][0])) / go * c.z / (c.z - a[k][1]);
    const order = ['sky', 'ridge', 'skyline', 'row', 'far', 'hedge', 'mid', 'tufts', 'near', 'front'], seen = order.map((k) => `${k} ${pace[k]?.toFixed(2)}`).join(', ');
    ok(`${slug}: the lens moved`, go > 8, `${go}`);
    ok(`${slug}: ten sheets, each quicker than the one behind it`, order.every((k, i) => pace[k] > 0 && (!i || pace[k] > pace[order[i - 1]])), seen);
    ok(`${slug}: the sky all but stands still, and what is nearest outruns him`, pace.sky < 0.25 && pace.front > 1.15, seen);
    ok(`${slug}: clouds hang at two depths`, pace.high < pace.low && pace.high > 0 && pace.low < 0.6, `${pace.high} ${pace.low}`);
    ok(`${slug}: no errors`, !errs.length, errs.join(' | ')); await page.close();
  }
  await b.close(); srv.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
});
