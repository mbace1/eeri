// EERI: ADE, the second player. She is here for as long as a second controller is.
// Her body and her steps are Kid and Player (js/kid.js), the same as his. This file is
// what only a second child needs: the balloon, sharing a ride, and which of the two an
// event is looking at. One controller: nothing in here is ever built or called.
import * as THREE from 'three';
import { Kid, Player } from './kid.js?v=119';
import { Actor } from './acting.js?v=119';
import { Ball } from './ball.js?v=119';
import { getModel } from './assets.js?v=119';
import { craftMat } from './craft.js?v=119';
import { piece } from './farm-cast.js?v=119';
import { buildLamp } from './light.js?v=119';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const Z = 0.4;                      // she walks a little nearer the lens, so the two never share a plane

// ---- a paper balloon, and a basket to stand in (art PR #39) ----------------------------
const put = (g, n, w, x, y, z, py) => { const o = piece('ade', n, w, 0.5, py); o.position.set(x, y, z); g.add(o); return o; };
const RING = 2.22, RIM = 0.72, HALF = 0.56;
function buildBalloon() {
  const g = new THREE.Group(), line = craftMat('#efe0c0'); g.name = 'balloon'; put(g, 'adeBalloon', 1.95, 0, RING, 0.05, 1); put(g, 'adeBasket', 1.24, 0, -0.1, 0.36, 1);
  for (const s of [-1, 1]) for (const z of [0.4, -0.3]) {                    // four strings, from the ring to the rim
    const l = Math.hypot(HALF, RING + 0.12 - RIM), m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, l, 6), line); m.position.set(s * HALF / 2, (RING + 0.12 + RIM) / 2, z / 2); m.rotation.z = s * Math.atan2(HALF, RING + 0.12 - RIM); g.add(m);
  }
  return g;
}

// WHO IS WHO: when she comes, a round felt face pops up over each of them, and goes again
const SHOW = 2.6;
export class Badges {
  constructor(scene) { this.t = 0; this.b = ['badgeEeri', 'badgeAde'].map((n) => { const g = new THREE.Group(); g.visible = false; g.add(piece('ade', n, 1.55, 0.5, 0.5)); scene.add(g); return g; }); }
  show() { this.t = SHOW; }
  update(dt, him, her, still) {
    if (this.t <= 0) return; this.t -= dt; const q = SHOW - this.t, up = Math.min(1, q / 0.28), out = Math.max(0, Math.min(1, this.t / 0.2)), k = still ? 1 : (up + Math.sin(up * Math.PI) * 0.22) * out;
    [him, her].forEach((p, i) => { const g = this.b[i]; g.visible = this.t > 0; g.scale.setScalar(Math.max(0.001, k)); g.position.set(p.x + (i ? -0.45 : 0.45) * (Math.abs(him.x - her.x) < 1.6 ? 1 : 0) * Math.sign(him.x - her.x || 1), p.y + 2.45 + (still ? 0 : Math.sin(q * 5 + i) * 0.05), i ? Z + 0.2 : 0.3); g.rotation.z = still ? 0 : Math.sin(q * 6 + i * 2) * 0.05; });
  }
  hide() { this.t = 0; for (const g of this.b) g.visible = false; }
}

/** Everything that is hers. null when there is no model: no Ade, and never a second Eeri. */
export async function buildAde(scene, level, pad, warm) {
  const asset = await getModel('ade', () => null);
  if (!asset?.skinned || !Actor.fits(asset.root)) { console.warn('[eeri] no model for Ade'); return null; }
  const kid = new Kid(asset, 'ade'); kid.at = {};
  const player = new Player(level, { x: 0, y: 6 }, kid); player.z0 = Z;
  const lamp = buildLamp(THREE, { x: 0, y: 0, r: 5.4, colour: '#ffd9a0', i: 0, z: 1.12 }), balloon = buildBalloon();
  await warm?.(kid.group);
  for (const o of [kid.group, kid.shadow, lamp, balloon]) { o.visible = false; scene.add(o); }
  return { player, kid, input: pad, toy: new Ball(scene, 'star'), badges: new Badges(scene), hello: false, lamp, balloon, on: false, fly: null, pipe: null, cool: 0, lost: 0, out: false, drift: 0 };
}

// ---- where she is put down ------------------------------------------------------------
export const free = (L, x, y) => [-0.28, 0.28].every((d) => [0.1, 1.1].every((h) => !L.solidCell(Math.floor(x + d), Math.floor(y + h))));
/** Beside him: behind, else in front, else right where he stands (a hoist, a raft). */
export function spot(p, L, exc) {
  const bx = exc ? exc.x : p.x, by = exc ? exc.y : p.y, f = (exc ? exc.face : p.kid.face) || 1, off = exc ? exc.hw + 1 : 1.3, vx = (exc ? exc.vx : p.vx) || 0;
  for (const x of [bx - off * f, bx + off * f]) {
    const g = L.groundTop(x, by + 1.5);
    if (Math.abs(g - by) < 1.2 && free(L, x, g)) return { x, g, vx };
  }
  return { x: bx, g: by, vx };
}

// ---- the balloon ------------------------------------------------------------------------
export class Flight {
  constructor(c, x, y) { Object.assign(this, { c, x, y, vx: 0, vy: 0, t: 0, out: 0, leaving: false }); }
  /** One frame. 'down' = she let go, 'gone' = she has floated away, else null. */
  step(dt, s, ready, still) {
    this.t += dt; const e = Math.min(1, 6 * dt);
    if (this.leaving) {
      this.out += dt; this.vx -= this.vx * e; this.vy += (9 - this.vy) * e;
    } else {
      this.out = 0; const dx = s.x - this.x, low = ready && Math.abs(dx) < 0.6;
      this.vx += (clamp(s.vx + dx * 5, -18, 18) - this.vx) * e;
      this.vy += (clamp((s.g + (low ? 0.3 : 3.2) - this.y) * 3.5, -5, 12) - this.vy) * e;
      if (this.t > 3.5 && Math.abs(dx) > 2) { this.x = s.x; this.vx = s.vx; this.y = Math.max(this.y, s.g + 3.2); }     // long enough
    }
    this.x += this.vx * dt; this.y += this.vy * dt; this.draw(still);
    if (this.leaving) return this.out > 1.6 ? 'gone' : null;
    const h = this.y - s.g;
    return ready && Math.abs(s.x - this.x) < 0.4 && (h < 0.8 || (h < 4 && this.c.input.take('jump') && free(this.c.player.level, s.x, this.y))) ? 'down' : null;
  }
  draw(still) {
    const { kid, balloon } = this.c, a = still ? 0 : Math.sin(this.t * 2.1) * 0.06 - clamp(this.vx, -8, 8) * 0.012;
    kid.setFace(Math.sign(this.vx) || 1); kid.pose('hang', this.t);
    for (const g of [kid.group, balloon]) { g.visible = true; g.position.set(this.x, this.y, Z); g.rotation.z = a; }
    kid.shadow.visible = false;
  }
}

// ---- sharing a ride: the cart, the moose, the horse, the ring, the wire -----------------
// Goes in Player.cart, which js/kid.js already hands the whole step to.
export class Pillion {
  constructor(rider, p) { this.rider = rider; this.of = rider.player.cart; this.t = 0; this.from = [p.x - rider.player.x, p.y - rider.player.y]; }
  get heavy() { return true; }
  drive(p, dt, input) {
    const r = this.rider.player, k = p.kid, g = k.group; this.t += dt;
    if (r.cart !== this.of) {                            // it is over: off they both go, the same way
      p.cart = null; g.rotation.z = 0;
      Object.assign(p, { x: r.x - 0.5, y: r.y, vx: r.vx, vy: r.vy, cutJump: false, grounded: false, justLanded: false });
      return false;
    }
    this.of.mate = input;
    if (input.take('jump') && !this.of.handle) this.rider.input.pressed.jump = true;      // either of them can make it hop (on a wire it would drop them both)
    Object.assign(p, { x: r.x - 0.75, y: r.y, vx: r.vx, vy: r.vy, grounded: r.grounded, groundedT: 0, carrier: null, climbing: false, falls: 0 });
    const e = (1 - Math.min(1, this.t / 0.25)) ** 2, at = r.kid.group.position;
    k.setFace(1); Object.assign(k.at, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, lever: 0, drive: 0.5, look: null });
    k.pose(this.of.pose || (this.of.handle ? 'hang' : 'ride'), p.t);
    g.visible = true; g.position.set(at.x - 0.75 + (this.from[0] + 0.75) * e, at.y + this.from[1] * e, at.z - 0.1); g.rotation.z = r.kid.group.rotation.z;
    k.shadow.visible = false;
    return true;
  }
}

// ---- which of the two an event is looking at ----------------------------------------------
// An event has one update a frame and knows one child. These are the ones that answer to
// whoever is nearest. Every event not named here watches the lead, as it always has.
const point = (e) => [e.x, e.x], wide = (h) => (e) => [e.x - h, e.x + h], cells = (e) => [e.def.c0, e.def.c1 + 1], ball = (e) => { const x = e.group.visible ? e.group.position.x : e.def.x ?? e.lid?.c0 ?? 0; return [x, x]; };
const SPAN = {
  Lid: (e) => [e.c0, e.c1 + 1], Loose: cells, Drum: ball, Runaway: ball,
  Sheep: wide(1.25), Bear: wide(1.45), Bales: (e) => [e.list[0].x - 1.6, e.def.c1 + 1], Indoors: cells,
  Fill: cells, Harbour: cells, Whale: cells, Kiosk: wide(1.5), Moon: point, Pail: point, Seed: point, Spout: wide(0.8), Button: wide(1.3), Lorry: point, Mill: (e) => [e.x - 7, e.x + 7],
  Hay: wide(1.6), Swing: point, Well: cells, Cart: point, Moose: point, Horse: point, Flume: point, Zip: point, Balloon: point, Bubble: (e) => [e.def.x, e.def.x],
};
// …and the ones that are stood on: how far above or below it somebody is counts as well
const TOP = { Bubble: (e) => (e.state === 'ride' ? e.y : e.cy), Hay: (e) => e.top, Sheep: (e) => e.top, Bear: (e) => e.top, Spout: (e) => e.y, Button: (e) => e.def.cy + 1 };
const has = (e, p) => p.cart === e || p.carrier === e || (!!e.raft && p.carrier === e.raft);
export function pick(e, lead, m, mode) {
  const span = SPAN[e.constructor.name]; if (!span) return lead;
  const now = e.whose === m ? m : lead, o = now === m ? lead : m;
  if (has(e, now.player) || (e.grab === true && e.whose)) return (e.whose = now);
  if (has(e, o.player)) return (e.whose = o);
  if (e.drive) {                                         // a ride starts for either, but only with both there to go
    const a = lead.player, b = m.player;
    if (mode !== 'foot' || a.cart || !a.grounded || Math.abs(a.x - b.x) > 4 || Math.abs(a.y - b.y) > 3) return (e.whose = lead);
  }
  const [a, b] = span(e), top = TOP[e.constructor.name]?.(e), d = (c) => Math.max(0, a - c.player.x, c.player.x - b) + (top === undefined ? 0 : Math.abs(c.player.y - top)), dn = d(now), od = d(o);
  return (e.whose = od < dn - 0.5 || (od === 0 && dn > 0) ? o : now);
}

/** A machine filled in the hole somebody was standing in: up on top of it. */
export function unbury(p, L) {
  if (p.climbing || p.cart) return false;
  for (const d of [-p.hw + 0.05, p.hw - 0.05]) {
    const c = Math.floor(p.x + d); let y = Math.floor(p.y + 0.3);
    if (!L.solidCell(c, y)) continue;
    while (y < 17 && (L.solidCell(c, y) || L.solidCell(c, y + 1))) y++;
    p.y = y; p.vy = 0; return true;
  }
  return false;
}
