// EERI — THE FRIENDS. Three little cardboard robots hide in every level, each
// in a box of its own, and they come out when his ball hits the box.
//
// This is the smallest honest answer to "Crafted World's gameplay": the set
// behind him has somebody IN it. A box shuffles, two eyes blink through the
// slot; he throws his ball at it (Ⓑ), the lid flies off and somebody he has not met
// climbs out and dances. Nothing is lost by walking past, nothing needs
// reading, and every one he has met turns up for the party at the very end.
//
// They are not the site robots (js/robots.js), which lunge, and they must
// never be mistaken for one: these are pastel, big-eyed, have a bobble on a
// wire, stand BEHIND the lane and never touch it.
import * as THREE from 'three';

const TINT = ['#ff7f6e', '#46b7a8', '#ffc63f', '#8f7be0', '#ff8fb8', '#5fb0e8', '#9ccb4f', '#f59a43', '#e9e2d0'];
const INK = '#2a2018';
const Z = -1.15, TABLE = 4;
const STEP = 0.12;                      // how finely his trail is kept, in tiles
export const PER_LEVEL = 3;

const lam = (c, glow = 0.12) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: glow });
const part = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

function eyes(parent, y, z, r = 0.12, gap = 0.15) {
  const g = new THREE.Group(); g.position.set(0, y, z); parent.add(g);
  const w = new THREE.MeshBasicMaterial({ color: '#fffaf0' }), k = new THREE.MeshBasicMaterial({ color: INK });
  for (const s of [-1, 1]) {
    part(new THREE.CircleGeometry(r, 20), w, s * gap, 0, 0, g);
    part(new THREE.CircleGeometry(r * 0.52, 16), k, s * gap + 0.02, -0.01, 0.01, g);
    part(new THREE.CircleGeometry(r * 0.18, 10), w, s * gap + 0.05, 0.04, 0.02, g);
  }
  return g;
}

/** One robot, feet at 0, about 1.35 tall. `n` picks its colour and its hat. */
export function buildFriend(n) {
  const g = new THREE.Group(), c = lam(TINT[n % TINT.length]), d = lam('#6b5a4c'), pale = lam('#fff2d8');
  g.name = 'friend';
  const body = new THREE.Group(); g.add(body);
  part(new THREE.BoxGeometry(0.56, 0.46, 0.42), c, 0, 0.46, 0, body);
  part(new THREE.BoxGeometry(0.3, 0.2, 0.03), pale, 0, 0.47, 0.22, body);
  part(new THREE.CircleGeometry(0.055, 12), lam('#e8473f', 0.6), 0, 0.47, 0.245, body);
  const head = new THREE.Group(); head.position.y = 0.72; body.add(head);
  if (n % 3 === 1) { const m = part(new THREE.CylinderGeometry(0.34, 0.34, 0.44, 20), c, 0, 0.22, 0, head); m.rotation.y = 0.4; }
  else part(new THREE.BoxGeometry(0.72, 0.46, 0.46), c, 0, 0.23, 0, head);
  const look = eyes(head, 0.26, n % 3 === 1 ? 0.35 : 0.24);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14, Math.PI), new THREE.MeshBasicMaterial({ color: INK }));
  smile.rotation.z = Math.PI; smile.position.set(0, 0.12, n % 3 === 1 ? 0.35 : 0.24); head.add(smile);
  if (n % 2) { // a bobble on a wire…
    part(new THREE.CylinderGeometry(0.018, 0.018, 0.3), d, 0, 0.6, 0, head);
    part(new THREE.SphereGeometry(0.09, 12, 10), lam('#ffd64a', 0.5), 0, 0.78, 0, head);
  } else {     // …or a hard hat, like his
    part(new THREE.SphereGeometry(0.3, 16, 8, 0, 6.3, 0, 1.57), lam('#ffb01f'), 0, 0.45, 0, head).scale.y = 0.75;
    part(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18), lam('#ffb01f'), 0, 0.46, 0.04, head);
  }
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.3, 0.62, 0); body.add(a);
    part(new THREE.BoxGeometry(0.11, 0.36, 0.12), d, 0, -0.17, 0, a); part(new THREE.SphereGeometry(0.09, 10, 8), c, 0, -0.38, 0, a); return a; });
  const legs = [-1, 1].map((s) => part(new THREE.BoxGeometry(0.16, 0.26, 0.2), d, s * 0.15, 0.13, 0, g));
  return { g, body, head, look, arms, legs, n };
}

/** The dance: hops, waves, looks about. `t` seconds, `k` how excited 0…1. */
export function dance(f, t, k = 1) {
  const b = Math.abs(Math.sin(t * 5 + f.n));
  f.body.position.y = b * 0.2 * k;
  f.body.rotation.z = Math.sin(t * 5 + f.n) * 0.13 * k;
  f.head.rotation.z = Math.sin(t * 2.5 + f.n * 2) * 0.14;
  f.arms[0].rotation.z = -0.35 - (1.4 + Math.sin(t * 10 + f.n) * 0.5) * k;
  f.arms[1].rotation.z = 0.35 + (1.4 + Math.sin(t * 10 + f.n + 1.5) * 0.5) * k;
  f.legs.forEach((l, i) => { l.position.y = 0.13 + (i ? b : 1 - b) * 0.09 * k; });
  f.look.scale.y = (t + f.n * 1.7) % 3.4 < 0.13 ? 0.1 : 1;
}

function buildBox(n) {
  const g = new THREE.Group(), kraft = lam('#cf9f63'), dark = lam('#8a6236'), tape = lam('#f3e2b8');
  g.name = 'friend:box';
  const b = new THREE.Group(); g.add(b);
  part(new THREE.BoxGeometry(1.24, 0.98, 0.96), kraft, 0, 0.49, 0, b);
  part(new THREE.BoxGeometry(0.2, 0.985, 0.97), tape, 0.36, 0.49, 0, b);
  const slot = part(new THREE.PlaneGeometry(0.72, 0.3), new THREE.MeshBasicMaterial({ color: '#22170f' }), -0.1, 0.6, 0.485, b);
  const look = eyes(b, 0.6, 0.49, 0.1, 0.13); look.position.x = -0.1;
  const lid = new THREE.Group(); lid.position.y = 0.98; b.add(lid);
  part(new THREE.BoxGeometry(1.34, 0.09, 1.04), dark, 0, 0.045, 0, lid);
  part(new THREE.BoxGeometry(0.2, 0.1, 1.05), tape, 0.36, 0.05, 0, lid);
  g.rotation.y = n % 2 ? 0.22 : -0.18;
  return { g, b, look, slot, lid };
}

export class Friends {
  constructor(scene, reduced) { this.scene = scene; this.reduced = reduced; this.t = 0; this.all = []; this.guests = []; this.trail = []; this.line = []; }

  /** Put this level's three on the table, clear of anything he has to read. */
  setLevel(i, level, met, busy = []) {
    this.clear();
    const w = level.w, open = (x) => x > 9 && x < w - 13
      && [-1, 0, 1].every((d) => level.solidCell(Math.floor(x + d), TABLE - 1) && !level.solidCell(Math.floor(x + d), TABLE))
      && busy.every((b) => Math.abs(b.x - x) > (b.r ?? 3.5))
      && this.all.every((o) => Math.abs(o.x - x) > 12);
    for (let k = 0; k < PER_LEVEL; k++) {
      const want = w * (0.2 + 0.27 * k) + ((i * 7 + k * 5) % 11) - 4;
      let x = null;
      for (let d = 0; d < w && x === null; d += 0.5) x = open(want + d) ? want + d : open(want - d) ? want - d : null;
      if (x === null) continue;                                  // no honest place: two is fine
      const n = i * PER_LEVEL + k, box = buildBox(n), f = buildFriend(n);
      box.g.position.set(x, TABLE, Z); f.g.position.set(x, TABLE, Z);
      f.g.visible = false;
      this.scene.add(box.g, f.g);
      const o = { k, n, x, box, f, state: 'box', t: 0 };
      this.all.push(o);
      if (met.includes(k)) this.open(o, true);
    }
  }

  open(o, already = false) {
    o.state = 'out'; o.t = already || this.reduced ? 9 : 0;
    o.f.g.visible = true; o.box.look.visible = false;
  }

  /** The nearest one still hiding, if he is close enough to hear it giggle. */
  near(x, y, r = 3.2) {
    return this.all.find((o) => o.state === 'box' && Math.abs(o.x - x) < r && Math.abs(TABLE - y) < 3.5) || null;
  }

  /** The ball is at (x, y). Whoever's box that is comes out; returns who did. */
  call(x, y, r) {
    const out = this.all.filter((o) => o.state === 'box' && Math.abs(o.x - x) < r && y < TABLE + 1.5 && y > TABLE - 1);
    out.forEach((o) => { o.side = x < o.x ? 1 : -1; this.open(o); });      // out on the far side, not on his head
    return out;
  }

  /** Everyone he has met, on the last screen, round the finished building. */
  party(x, y, count) {
    const n = Math.min(16, count);
    for (let k = 0; k < n; k++) {
      const f = buildFriend(k * 5 % 36);
      f.g.position.set(x + (k - (n - 1) / 2) * 0.85, y, k % 2 ? 0.05 : 0.6);
      this.scene.add(f.g); this.guests.push(f);
    }
  }

  // THEY COME ALONG. Whoever is out falls in behind him, one after the other,
  // and does exactly what he did, a moment later: jumps where he jumped, climbs
  // where he climbed. It is his own trail they walk, so nobody ever needs a way
  // round anything. `him`: { x, y, big } (`big` when he is in a machine).
  follow(dt, him) {
    const T = this.trail, last = T.at(-1);
    if (!last || Math.hypot(him.x - last.x, him.y - last.y) > 2.5) { T.length = 0; T.push({ x: him.x, y: him.y }); }
    else if (Math.hypot(him.x - last.x, him.y - last.y) > STEP) { T.push({ x: him.x, y: him.y }); if (T.length > 90) T.shift(); }
    for (const o of this.all) {
      if (o.state !== 'out' || o.t < 1.1) continue;
      const g = o.f.g;
      if (!o.with) {
        if (Math.hypot(g.position.x - him.x, g.position.y - him.y) > 3) continue;
        o.with = true; o.go = 0; this.line.push(o);
      }
      const back = Math.round(((him.big ? 2.2 : 0) + (this.line.indexOf(o) + 1) * 0.95) / STEP), at = T[T.length - 1 - back];
      o.go = Math.max(0, o.go - dt * 3);
      if (!at) continue;                                        // not his turn to set off yet
      const p = g.position, dx = at.x - p.x, k = Math.min(1, dt * 13);
      if (Math.abs(dx) > 0.02) { o.go = 1; o.side = Math.sign(dx); }
      p.x += dx * k; p.y += (at.y - p.y) * k; p.z += (-0.62 - p.z) * Math.min(1, dt * 5);
      g.rotation.y += ((o.go > 0.4 ? o.side * 1.05 : 0.15) - g.rotation.y) * Math.min(1, dt * 10);
    }
  }

  update(dt, px, him = null) {
    if (him) this.follow(dt, him);
    this.t += dt;
    const t = this.reduced ? 0.6 : this.t;
    for (const o of this.all) {
      const { box, f } = o;
      if (o.state === 'box') {
        const close = Math.max(0, 1 - Math.abs(px - o.x) / 7);
        const beat = (t + o.k * 0.9) % 2.4, shake = beat < 0.5 ? Math.sin(beat * 38) * (0.5 - beat) : 0;
        box.b.rotation.z = shake * (0.12 + 0.24 * close);
        box.lid.position.y = 0.98 + (beat < 0.5 ? Math.sin(beat * 6.28) * 0.12 * (0.3 + close) : 0);
        box.look.position.x = -0.1 + Math.max(-1, Math.min(1, (px - o.x) / 4)) * 0.1;
        box.look.scale.y = (t + o.n) % 2.9 < 0.12 ? 0.1 : 1;
        continue;
      }
      o.t += dt;
      if (o.with) { dance(f, t * 1.6, o.go ? 0.5 : 0.12); continue; }
      const a = Math.min(1, o.t / 0.75);                         // up, over, and down in front
      box.b.rotation.z = 0; box.lid.visible = o.t < 1.2;
      box.lid.position.set(o.t * 2.2, 0.98 + o.t * 5.5 - o.t * o.t * 7, -o.t); box.lid.rotation.z = -o.t * 7;
      f.g.position.set(o.x + (o.side || 1) * 1.15 * a, TABLE + Math.sin(a * Math.PI) * 1.9 + (1 - a) * 0.4, Z + 0.35 * a);
      f.g.scale.setScalar(0.35 + 0.75 * a);
      f.g.rotation.y = a < 1 ? a * 6.283 * (o.side || 1) : Math.max(-0.6, Math.min(0.6, (px - o.x) * 0.16));
      dance(f, t, a < 1 ? 1 : Math.max(0.12, 1 - Math.max(0, Math.abs(px - o.x) - 2.5) / 6));
    }
    for (const f of this.guests) dance(f, t, 1);
  }

  /** The guests go home; the ones who live here stay. */
  dismiss() { const mine = this.all; this.all = []; this.clear(); this.all = mine; }

  clear() {
    for (const g of [...this.all.flatMap((o) => [o.box.g, o.f.g]), ...this.guests.map((f) => f.g)]) {
      this.scene.remove(g);
      g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    this.all = []; this.guests = []; this.trail = []; this.line = [];
  }
}
