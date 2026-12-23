// EERI — THE TRAILER, part 2: captions, music, the game's own sounds, one mp4.
//
//   node cut.cjs FILMDIR OUT.mp4 [HEIGHT]
//
// Reads what film.cjs shot. Needs `playwright` on NODE_PATH and `ffmpeg`.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const [, , FILM, OUT, HEIGHT = '1080'] = process.argv;

// the order, and what each shot says: [text, from, to] in the shot's seconds
const CUT = [
  ['kid',       [['One small kid.', 0.5, 3.5]]],
  ['asleep',    [['One big digger.', 0.4, 2.0], ['Shhh…', 2.2, 3.4]]],
  ['wake',      [['TOOT TOOT!', 1.5, 2.7]]],
  ['smash',     [['Dig!', 1.0, 3.2]]],
  ['pump',      [['Slurp!', 0.7, 2.6]]],
  ['timber',    [['Build!', 0.7, 2.8]]],
  ['night',     [['Even at night.', 0.4, 2.8]]],
  ['nightride', [['Lights on!', 0.4, 2.6]]],
  ['end',       []],
];

(async () => {
  let at = 0; const cards = [], sounds = [], list = [];
  for (const [name, says] of CUT) {
    const dir = path.join(FILM, name), pics = fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).sort();
    for (const p of pics) list.push(`file '${path.resolve(dir, p)}'\nduration ${1 / 30}`);
    for (const [t, m, a] of JSON.parse(fs.readFileSync(path.join(dir, 'sound.json')))) sounds.push([+(at + t).toFixed(3), m, a]);
    for (const [text, a, b] of says) cards.push({ text, a: at + a, b: at + b });
    if (name === 'end') cards.push({ title: true, a: at + 0.9, b: at + 99 });
    at += pics.length / 30;
  }
  const total = at, tmp = path.join(FILM, 'cut'); fs.mkdirSync(tmp, { recursive: true });
  fs.writeFileSync(path.join(tmp, 'list.txt'), list.join('\n') + '\n');

  const srv = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (q.url === '/blank') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><meta charset=utf-8><body>'); }
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => console.log('PAGE', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/blank`);

  // ---- captions: the game's own speech bubble, big
  for (const [i, c] of cards.entries()) {
    await page.evaluate((c) => {
      const font = "font-family:'Baloo 2','Nunito','Arial Rounded MT Bold',Inter,system-ui,sans-serif;font-weight:900;";
      document.body.style.cssText = 'margin:0;background:transparent;width:1920px;height:1080px;display:flex;justify-content:center;' + font;
      document.body.innerHTML = c.title
        ? `<div style="margin-top:120px;text-align:center">
             <div style="font-size:300px;line-height:.9;letter-spacing:10px;color:#ffb01f;-webkit-text-stroke:34px #1a1410;paint-order:stroke fill;filter:drop-shadow(0 14px 0 rgba(26,20,16,.35))">EERI</div>
             <div style="display:inline-block;margin-top:44px;background:#fff8e4;color:#1a1410;border:8px solid #1a1410;border-radius:34px;padding:14px 44px 18px;font-size:58px">Small kid. Big machines.</div>
           </div>`
        : `<div style="align-self:flex-start;margin-top:96px;background:#fff8e4;color:#1a1410;border:9px solid #1a1410;border-radius:44px;padding:16px 58px 22px;font-size:96px;box-shadow:0 12px 0 rgba(26,20,16,.28)">${c.text}</div>`;
    }, c);
    await page.screenshot({ path: path.join(tmp, `card${i}.png`), omitBackground: true });
  }

  // ---- sound: a little tune on toy percussion, and the game's own noises
  const wav = await page.evaluate(async ({ sounds, total }) => {
    const { AudioKit } = await import('/js/audio.js');
    const SR = 44100, ctx = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
    const out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 3; out.connect(ctx.destination);
    const band = ctx.createGain(); band.gain.value = 0.5; band.connect(out);
    const hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const bar = (t, n, v = 0.3, len = 0.5) => {                 // a wooden bar
      for (const [k, a, d] of [[1, 1, len], [3.93, 0.22, 0.09], [9.2, 0.06, 0.04]]) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(n) * k;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(1e-4, t + d);
        o.connect(g).connect(band); o.start(t); o.stop(t + d + 0.02);
      }
    };
    const bass = (t, n, v = 0.34) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz(n); f.frequency.value = 500;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(1e-4, t + 0.3);
      o.connect(f).connect(g).connect(band); o.start(t); o.stop(t + 0.32);
    };
    const noise = ctx.createBuffer(1, SR, SR); { const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < SR; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } }
    const hiss = (t, freq, v, len) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(1e-4, t + len); s.connect(f).connect(g).connect(band); s.start(t, t % 0.4); s.stop(t + len);
    };
    const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(1e-4, t + 0.2); o.connect(g).connect(band); o.start(t); o.stop(t + 0.22); };

    // 120 to the minute; the cuts at 10 s and 25 s fall on the beat
    const TUNE = [76, 0, 79, 76, 72, 0, 74, 76, 77, 0, 74, 77, 79, 0, 0, 0, 81, 0, 79, 77, 76, 0, 72, 74, 76, 74, 72, 74, 72, 0, 0, 0];
    const ROOT = [48, 55, 53, 55, 53, 48, 55, 48];                // one a half-bar
    const CHORD = { 48: [60, 64, 67], 53: [60, 65, 69], 55: [59, 62, 67] };
    const play = (from, to, full, start = 0) => {
      for (let i = 0; from + i * 0.25 < to - 0.01; i++) {
        const t = from + i * 0.25, k = (i + start) % 32, r = ROOT[k >> 2];
        if (TUNE[k]) { bar(t, TUNE[k], 0.3); if (full) bar(t, TUNE[k] + 12, 0.1, 0.3); }
        if (i % 2 === 0) bass(t, i % 4 ? r + 7 - 12 : r - 12);
        else for (const n of CHORD[r]) bar(t, n, 0.07, 0.25);
        hiss(t, 6500, i % 2 ? 0.1 : 0.05, 0.05);
        if (full) { if (i % 4 === 0) kick(t); if (i % 4 === 2) { hiss(t, 1700, 0.4, 0.12); hiss(t + 0.012, 1500, 0.25, 0.1); } }
      }
    };
    play(0, 3.75, false);
    [[3.9, 72], [4.65, 67], [5.4, 69], [6.15, 64], [6.9, 65]].forEach(([t, n]) => { bar(t, n, 0.22, 1.1); bar(t, n - 12, 0.08, 1.1); });   // it is asleep
    for (let i = 0; i < 8; i++) hiss(9 + i * 0.125, 1700, 0.06 + i * 0.04, 0.09);         // a drum roll into the digging
    play(10, 25, true);
    play(25, 27.75, true, 16);
    [48, 60, 64, 67, 72, 76, 84].forEach((n, i) => bar(28 + i * 0.03, n, 0.26, 1.8)); kick(28); hiss(28, 5000, 0.3, 1.2);

    // the game's own noises, played by the game's own kit at the times it asked
    const kit = new AudioKit(), late = [];
    kit.ctx = ctx; kit.ensure = () => true;
    kit.master = ctx.createGain(); kit.master.gain.value = 0.42; kit.master.connect(out); kit.noiseBuf = noise;
    const was = window.setTimeout; let now = 0;
    window.setTimeout = (fn, ms) => { late.push([now + ms / 1000, fn]); return 0; };
    const todo = sounds.filter(([, m]) => m !== 'idleLoad').map(([t, m, a]) => [t, () => kit[m](...a)]);
    for (const [t, m] of sounds) if (m === 'horn' || m === 'warn') todo.push([t + 0.15, () => { for (const [, fn] of late.splice(0)) fn(); }]);
    const by = new Map();
    for (const [t, fn] of todo) { const q = Math.max(1, Math.round(t * SR / 128)) * 128 / SR; if (q < total) by.set(q, [...(by.get(q) || []), fn]); }
    for (const [q, fns] of by) ctx.suspend(q).then(() => { now = q; for (const f of fns) f(); ctx.resume(); });
    // the engine: one low motor that follows how hard it was working
    const eng = ctx.createOscillator(), ef = ctx.createBiquadFilter(), eg = ctx.createGain(); eng.type = 'sawtooth'; eng.frequency.value = 42; ef.frequency.value = 190; eg.gain.value = 0;
    eng.connect(ef).connect(eg).connect(out); eng.start(0);
    let last = -1;
    for (const [t, m, [load]] of sounds) if (m === 'idleLoad') {
      if (t - last > 0.2) eg.gain.setTargetAtTime(0.0, Math.max(0, last + 0.05), 0.06);
      eng.frequency.setTargetAtTime(42 + load * 30, t, 0.08); eg.gain.setTargetAtTime(load > 0 ? 0.05 + load * 0.07 : 0, t, 0.08); last = t;
    }
    eg.gain.setTargetAtTime(0, last + 0.05, 0.1);
    const buf = await ctx.startRendering(); window.setTimeout = was;
    const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, dv = new DataView(new ArrayBuffer(44 + n * 4));
    let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const s = (o, x) => [...x].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, SR, true); dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); s(36, 'data'); dv.setUint32(40, n * 4, true);
    const g = 0.9 / Math.max(peak, 0.01) * 32767, fade = SR * 0.6;
    for (let i = 0; i < n; i++) { const f = Math.min(1, (n - i) / fade); dv.setInt16(44 + i * 4, L[i] * g * f, true); dv.setInt16(46 + i * 4, R[i] * g * f, true); }
    let bin = ''; const u = new Uint8Array(dv.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768));
    return { b64: btoa(bin), peak };
  }, { sounds, total });
  fs.writeFileSync(path.join(tmp, 'sound.wav'), Buffer.from(wav.b64, 'base64'));
  await b.close(); srv.close();

  // ---- the edit. The one thing done to the pictures: a soft glow off the
  // brightest parts and a slightly darker corner, as a lens would.
  const args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-i', path.join(tmp, 'sound.wav')];
  let chain = `[0:v]fps=30,scale=1920:1080,format=gbrp,split[a][b];[b]curves=all='0/0 0.62/0 1/0.9',gblur=sigma=26[g];[a][g]blend=all_mode=screen:all_opacity=0.35,eq=saturation=1.08:contrast=1.03,vignette=PI/7,format=yuv420p[v0];`;
  cards.forEach((c, i) => {
    args.push('-i', path.join(tmp, `card${i}.png`));
    // drops in from above with a small overshoot, and is simply gone at the cut
    const k = `min((t-${c.a.toFixed(3)})/0.32,1)`;
    chain += `[v${i}][${i + 2}:v]overlay=x=0:y='-420*(1-(1+2.7*pow(${k}-1,3)+1.7*pow(${k}-1,2)))':enable='between(t,${c.a.toFixed(3)},${c.b.toFixed(3)})'[v${i + 1}];`;
  });
  chain += `[v${cards.length}]fade=in:0:8,fade=out:st=${(total - 0.5).toFixed(2)}:d=0.5,scale=-2:${HEIGHT}[v]`;
  args.push('-filter_complex', chain, '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', total.toFixed(2), '-movflags', '+faststart', OUT);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  console.log(OUT, total.toFixed(1) + ' s', (fs.statSync(OUT).size / 1e6).toFixed(1) + ' MB', 'sound peak', wav.peak.toFixed(2));
})().catch((e) => { console.error(e.message); process.exit(1); });
