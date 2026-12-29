// EERI: what the two of them make of things, and of each other. acting.js and face.js know what is
// happening to one child. This is the rest of it: something big has just gone off, a machine has said
// hello, the other one has found a golden bolt, the other one has been knocked over. And when they
// are standing side by side with nothing to do, they clap hands on it.
//
// None of it ever takes the controls from anybody: a child who is moving only does it with his face
// and his arms, and a high five is over the moment either of them is off somewhere.
const { abs, min, sign } = Math;
const GAP = 1.02;                        // how far apart two hands meet

export class Pals {
  constructor() { this.t = 0; this.wait = 2.5; this.idle = 0; this.five = null; this.fives = 0; this.was = new Map(); this.waved = -9; }
  // …and not on something that carries him: a boat goes the way he faces, and would turn round with him
  static free(c) { const p = c.player; return p.grounded && !p.carrier && !p.climbing && !p.cart && p.mercyT <= 0 && abs(p.vx) < 0.4 && !p.ax && !p.blocked && !p.ducks; }
  /** Glad, all of him: arms up if they are his to put up. */
  glad(c, secs = 1.2) { const A = c.kid.actor; c.kid.feel('laugh', secs, 2); if (A && !A.act && !A.holds) c.kid.act('cheer'); }
  /** Something big has gone off near (k: how hard the ground shook). */
  big(k, cs, x) { if (k < 0.45) return; for (const c of cs) if (abs(c.player.x - x) < 14) { c.kid.feel('wow', 0.7 + min(0.7, k * 0.5), 1); } }
  /** A machine has said hello. */
  hello(c, at) { if (this.t - this.waved < 9) return; this.waved = this.t; c.kid.look?.see(at.x, at.y + 1.8, 0, 1.6); c.kid.feel('grin', 1.4); if (Pals.free(c) && !c.kid.actor?.act) { c.kid.setFace(sign(at.x - c.player.x) || 1); c.kid.act('wave'); } }

  /** One frame. `cs`: whoever is on foot, one or two of { player, kid }. */
  update(dt, cs, { audio, magic, busy = false } = {}) {
    this.t += dt;
    for (const c of cs) {
      const A = c.kid.actor; if (!A) continue;
      const w = this.was.get(c) || {}, act = A.act && A.act.name !== 'cheer' ? A.act.name + A.act.at : null, hurt = A.hurtT > 0, o = cs.find((b) => b !== c);
      if (o && abs(o.player.x - c.player.x) < 11) {
        if (hurt && !w.hurt) { o.kid.look?.see(c.player.x, c.player.y + 1, 0, 1.4); o.kid.feel('scared', 0.9, 2); if (Pals.free(o)) { o.kid.setFace(sign(c.player.x - o.player.x) || 1); o.kid.act('gasp'); } }
        if (act && act !== w.act && /^(treasure|fist)/.test(act)) { o.kid.look?.see(c.player.x, c.player.y + 1.4, 0, 1.4); this.glad(o); }
      }
      this.was.set(c, { act, hurt });
    }
    const [a, b] = cs; if (!b || !a.kid.actor || !b.kid.actor) { this.five = null; return; }
    const dx = b.player.x - a.player.x, d = abs(dx), s = sign(dx) || 1, by = d < 2.6 && abs(a.player.y - b.player.y) < 0.1, free = Pals.free(a) && Pals.free(b) && !busy;
    // side by side: now and then they look at each other, and that is a smile
    for (const [c, o] of [[a, b], [b, a]]) { const L = c.kid.look; if (L) { L.mood = by ? 'smile' : null; if (by && free && !this.five && this.t % 5 > 3.4) L.see(o.player.x, o.player.y + 1.1, 0, 0.2); } }
    if (this.five) {
      const f = this.five; f.t += dt; if (!free || !by) { this.five = null; this.wait = 8; return; }
      const e = min(1, 9 * dt) * (d - GAP) * 0.5; if (f.t < 0.36 && abs(e) > 0.001) { a.player.x += s * e; b.player.x -= s * e; }
      if (!f.hit && f.t > 0.4) { f.hit = true; this.fives++; audio?.clap?.(); magic?.burst((a.player.x + b.player.x) / 2, a.player.y + 1.25, 16, 0.5); for (const c of cs) c.kid.feel('laugh', 1.1, 2); }
      if (f.t > 1.1) { this.five = null; this.wait = 14; } return;
    }
    this.wait -= dt; this.idle = free && by && d > 0.55 && d < 2.2 ? this.idle + dt : 0;
    if (this.idle > 0.9 && this.wait <= 0 && !a.kid.actor.asleep && !b.kid.actor.asleep) {
      // both on the same bit of floor, or somebody is pulled off a ledge
      const L = a.player.level, y = a.player.y; for (let x = min(a.player.x, b.player.x) - 0.3; x < Math.max(a.player.x, b.player.x) + 0.3; x += 0.3) if (abs(L.groundTop(x, y + 0.1) - y) > 0.05 && !a.player.carrier) return;
      this.five = { t: 0 }; this.idle = 0; a.kid.setFace(s); b.kid.setFace(-s); for (const c of cs) { c.kid.act('five'); c.kid.feel('grin', 0.4, 2); }
      a.kid.look?.see(b.player.x, y + 1.2, 0, 1); b.kid.look?.see(a.player.x, y + 1.2, 0, 1);
    }
  }
  debug() { return { five: this.five && +this.five.t.toFixed(2), fives: this.fives, wait: +this.wait.toFixed(1), idle: +this.idle.toFixed(1) }; }
}
