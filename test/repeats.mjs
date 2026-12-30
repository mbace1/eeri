// EERI: THE SECOND TIME, ONLY A VARIATION. An event or a machine may come back in another level
// only if it is another kind of itself (js/site-parts.js `bridge(c0, how)` is the pattern).
// `node test/repeats.mjs [list]`. What still repeats is counted in LEFT, and that number only goes down.
const R = '../js/', all = []; for (const f of ['rooms', 'world34-rooms', 'world5-rooms', 'world6-rooms']) all.push(...Object.values(await import(`${R}${f}.js`)).find((v) => Array.isArray(v) && v[0]?.parts));
// the words of the language, not the sentences: what every level is built of
const EVERYDAY = new Set(['ground', 'start', 'exit', 'flag', 'checkpoint', 'bolts', 'golden', 'shot', 'turn', 'hill', 'ledge', 'girder', 'ladder', 'pit', 'crates', 'pile', 'robot', 'tarp', 'loose', 'hoist', 'belt', 'zip', 'hazard', 'indoors', 'deep', 'fills', 'prize', 'rest', 'row', 'prop', 'snapper', 'thrower', 'puffer', 'blueprint', 'lights', 'mound', 'spout', 'timber']);
// what a machine works on goes with the machine
const WITH = { bank: 'excavator', tower: 'excavator', wall: 'crane', sheet: 'flattener', cliff: 'cherrypicker', flooded: 'pump', garden: 'floodlight', road: 'mixer', ducks: 'washer', bridge: 'cranetruck' };
const seen = new Map(), put = (name, how, i) => { const k = `${name} · ${how}`; (seen.get(k) || seen.set(k, new Set()).get(k)).add(i); };
all.forEach((room, i) => { for (const q of room.parts.flat(3)) {
  if (!q?.kind || EVERYDAY.has(q.kind)) continue; const e = q.event || {};
  if (q.kind === 'machine') { if (q.type !== 'cranetruck') put(q.type, q.how || 'as it is', i); continue; }
  if (WITH[q.kind] && !(q.kind === 'bridge' && e.type === 'Bridge')) continue;
  put(q.kind === 'bridge' && e.type === 'Bridge' ? 'crane truck' : q.kind, e.how || q.how || q.pipe?.how || (e.ring === undefined ? 'as it is' : `ring ${e.ring}`), i);
} });
const twice = [...seen].filter(([, at]) => at.size > 1).sort((a, b) => b[1].size - a[1].size), left = twice.reduce((s, [, at]) => s + at.size - 1, 0);
if (process.argv[2]) for (const [k, at] of twice) console.log(`  ${at.size}×  ${k}  (levels ${[...at].map((i) => i + 1).join(', ')})`);
const LEFT = 0;      // how many still come back unchanged. A new one is a new kind, or it does not go in
const DONE = ['crane truck', 'marble', 'dominoes', 'cart', 'cherrypicker', 'excavator', 'crane', 'pump', 'loader', 'floodlight', 'lanterns', 'bulbs', 'hens', 'sheep', 'hay', 'dog', 'blast', 'mud', 'sprinkler', 'bubble', 'millwheel', 'whale', 'pipe', 'wave', 'washer', 'runaway', 'flattener', 'bear', 'moose', 'badger', 'skidder', 'stand', 'topple', 'catapult', 'crown', 'flume', 'button', 'kiosk', 'fireworks', 'clock', 'moon', 'bales', 'swing', 'wheat', 'popcorn', 'seesaw', 'well', 'horse', 'mixer']; let bad = 0; const ok = (n, c, more = '') => { if (!c) bad++; console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : `  → ${more}`}`); };
for (const d of DONE) ok(`${d}: another kind every time`, !twice.some(([k]) => k.startsWith(d)), twice.map(([k]) => k).join());
ok(`no new repeats: ${left}, and it may be ${LEFT}`, left === LEFT, left < LEFT ? `it is ${left} now: write that in LEFT` : left);
console.log(`\n${1 + DONE.length - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
