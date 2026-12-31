// EERI: WHAT THE FOLK DO. Owner, 2026-12-27: "Robot workers are a bit boring, maybe more
// enemy types". Every world has its own now, busy with something of their own and a
// little in the way: the mole pops up, the frog hops, the mixer gives you a ride.
//
// The CLOCK is still the robots' (js/robots.js): the same rhythms, spans and telegraphs
// the levels are proved against. What is new is who it is, how that looks, and that
// nobody is ever flattened: land on one and he bounces you, goes off for a while with
// his eyes shut, and is back when you have gone on.
import * as THREE from 'three';
import { Robot } from './robots.js?v=134';
import { FolkPuppet } from './folk-cast.js?v=134';

const WHO = {
  groundworks: { skitter: 'paint', hopper: 'mole', roller: 'mixer', bucket: 'paint' },
  pipeworks: { skitter: 'drip', hopper: 'frog', roller: 'crab', bucket: 'drip' },
  grove: { skitter: 'beaver', hopper: 'owl', roller: 'hedgehog', bucket: 'hedgehog' },
  nightshift: { skitter: 'bat', hopper: 'moth', roller: 'forklift', bucket: 'bat' },
  farm: { skitter: ['barrow', 'crow'], hopper: 'churn', roller: 'mower', bucket: 'can' },
  yard: { skitter: 'paint', hopper: 'mole', roller: 'mixer', bucket: 'forklift' },
};
/** `n` tells two of a kind apart, where a world has two who do the same */
export const whoIs = (world, kind, n = 0) => { const w = (WHO[world] || WHO.groundworks)[kind] || 'paint'; return Array.isArray(w) ? w[Math.floor(n) % w.length] : w; };

const HIGH = { mixer: 1.3, forklift: 1.36, mower: 1.1 };          // whose back is a floor, and how high it is
const AWAY = 3.2, BIG = 1.22, { sin, cos, PI, min, max, abs } = Math;
const ease = (v, to, k) => v + (to - v) * min(1, k);

export class Folk extends Robot {
  constructor(scene, level, span) {
    const who = whoIs(level.world, span.kind || 'skitter', span.c0), pup = new FolkPuppet(who, who === 'hedgehog' ? 1.6 : BIG);
    super(scene, level, span, { folk: () => ({ group: new THREE.Group(), eye: { material: { color: new THREE.Color() } }, legs: [] }) });
    this.who = who; this.pup = pup; this.group.add(pup.g); this.scene = scene;
    this.a = 0; this.s = 1; this.v = 0; this.turn = 1; this.wasX = this.x; this.home = this.x; this.gait = 0; this.balled = 0; this.dx = 0;
    if (this.kind === 'hopper') this.t = (span.c0 * 0.37) % 1.3;                    // two of them never go up together
    if (HIGH[who]) {
      // HOP ON AND HE CARRIES YOU: his back is a floor like any other (js/hoist.js)
      const me = this; this.carries = true; this.high = HIGH[who] * BIG; this.stompable = false;
      this.deckTop = { vy: 0, get y() { return me.y + me.high; }, overlaps: (x, hw) => !me.dead && abs(x - me.x) < 0.9 + hw, top: () => me.y + me.high };
    }
    if (this.deck === null) this.y = this.baseY = level.groundTop(this.x, 5.9);        // on the ground, not on the shelf over it
    if (who === 'mole') {                                                           // the earth he comes up out of
      this.group.add(this.hole = new THREE.Group()); this.hole.add(pup.earth()); this.hole.position.z = 0.2;
    }
    if (who === 'paint' || who === 'drip' || who === 'can') { this.trail = []; this.trailT = 0; }
    this.pose(0, false);
  }

  // riding on his back, or rolled up and pushed along, or underground: none of it hurts
  hits(x, y, hw, h) {
    if (this.carries) return false;
    if (this.who === 'hedgehog' && this.balled > 0.5) { const d = this.x - x; if (abs(d) < hw + 0.42 && y < this.y + 0.7) this.shove = (d < 0 ? -1 : 1) * 5.5; return false; }
    if (this.who === 'mole' && this.hop < 0.35) return false;
    return super.hits(x, y, hw, h);
  }
  landedOn(x, y, hw, vy) { return !this.carries && !(this.who === 'mole' && this.hop < 0.25) && super.landedOn(x, y, hw, vy); }
  shrug() { super.shrug(); this.v -= 7; }
  kill(squash) { this.dead = true; this.away = AWAY; this.v -= squash ? 9 : 3; this.squashT = 0; }

  update(dt, target, reduced) {
    const x0 = this.x, was = this.dead ? 'away' : this.state, ball = this.balled > 0.5;
    if (this.dead) {
      this.away -= dt;
      // caught in the air, down he comes: he used to stay up there, as he was, till somebody had gone
      if (this.kind === 'hopper') { this.hop = max(0, (this.hop || 0) - dt * 7); this.y = (this.deck !== null ? this.deck : this.level.groundTop(this.x, this.baseY + 1.2)) + this.hop; }
      if (this.away <= 0 && abs(target.x - this.x) > 3.4) { this.dead = false; this.v = 5; this.go(this.kind === 'bucket' ? 'sleep' : 'patrol'); }
    } else {
      super.update(dt, target, reduced);
      const hopper = this.kind === 'hopper', up = hopper && this.state === 'hop';
      if (this.who === 'hedgehog') {                                                // somebody is coming: into a ball
        const near = abs(target.x - this.x) < 2.6 && abs(target.y - this.y) < 2.4; this.balled = ease(this.balled, near ? 1 : 0, dt * 9);
        if (this.balled > 0.5 && this.state !== 'lunge') this.x = x0;
        if (this.shove) { this.x += this.shove * dt; this.shove *= Math.exp(-dt * 2.2); if (abs(this.shove) < 0.2) this.shove = 0; }
        this.x = max(this.c0 - 0.4, min(this.c1 + 1.4, this.x));
      } else if (up && (this.who === 'frog' || this.who === 'moth' || this.who === 'owl')) {     // a hop takes him somewhere
        this.x += this.way * dt * (this.who === 'frog' ? 2.6 : 1.1); this.face = this.way;
        if (this.x < this.c0 + 0.4) this.way = 1; if (this.x > this.c1 + 0.6) this.way = -1; this.x = max(this.c0 + 0.3, min(this.c1 + 0.7, this.x));
      }
    }
    // a word from him, when it is near enough to be to somebody
    const now = this.dead ? 'away' : this.state;
    if (((now !== was && ['hop', 'notice', 'wake', 'away'].includes(now)) || (this.balled > 0.5) !== ball) && abs(target.x - this.x) < 6 && (this.hush = (this.hush || 0) - 1) < 0) { this.said = true; this.hush = now === 'hop' ? 2 : 0; }
    this.dx = this.x - x0; if (dt) this.gait = ease(this.gait, abs(this.dx) / dt, dt * 10);
    this.pose(dt, reduced, target);
  }
  get way() { return this._way ??= (this.c0 % 2 ? 1 : -1); }
  set way(v) { this._way = v; }

  fade() {}

  pose(dt, reduced, target) {
    const { pup, who } = this, p = pup.p, go = reduced ? 0.35 : 1; this.a += dt; const a = this.a, w = min(1, this.gait / 1.5), step = a * (5 + this.gait * 3.4), off = this.dead;
    this.v += ((1 - this.s) * 260 - this.v * 13) * min(dt, 0.03); this.s = max(0.5, min(1.4, this.s + this.v * min(dt, 0.03)));
    this.turn = ease(this.turn, this.face, dt * 14); if (abs(this.turn) < 0.12) this.turn = 0.12 * (this.face || 1);
    const tell = this.state === 'crouch' ? 0.86 : this.state === 'wind' ? 0.84 : this.state === 'notice' ? 1.08 : 1, k = this.s * (off ? 0.8 : tell), wink = off || (a * 0.27 + this.c0) % 1 > 0.965;
    this.group.position.set(this.x, this.y, this.carries ? -0.15 : 0); this.group.rotation.y = 0; this.group.scale.set(1, 1, 1);
    pup.g.scale.set(this.turn * (1 + (1 - k) * 0.5), k, 1); pup.g.position.set(0, 0, 0); pup.it.rotation.z = 0; pup.it.position.y = pup.foot;
    const face = (n, i = 1) => pup.look(n, wink ? i : 0), swing = (n, f, r) => { p[n].rotation.z = sin(step + f) * r * w * go; };
    const bob = abs(sin(step)) * 0.05 * w * go; pup.it.position.y += bob;

    if (off) pup.it.rotation.z = sin(a * 8) * 0.13 * go;                              // …and his head goes round
    if (who === 'mole') {
      // `hop` is how far he is up out of the ground, and the ground hides the rest
      const up = off ? 0 : min(1, this.hop / 0.75); this.y -= this.hop; this.group.position.y = this.y; this.shadow.visible = false;
      if (this.deck === null) pup.g.position.y = -1.45 * BIG * (1 - up); else { pup.g.scale.y *= max(0.02, up); } this.h = 0.35 + up * 0.75;
      this.hole.position.x = sin(a * 40) * (this.state === 'crouch' ? 0.03 : 0) * go;
      face('head'); p.head.rotation.z = sin(a * 3) * 0.1 * go; p.hand.rotation.z = 0.5 + sin(a * 9) * 0.35 * go; p.farhand.rotation.z = -0.6 - sin(a * 9) * 0.3 * go;
    } else if (who === 'paint') {
      face('body'); swing('leg', 0, 0.7); swing('farleg', PI, 0.7); pup.it.rotation.z = sin(step) * 0.07 * w * go;
      p.lid.rotation.z = this.state === 'notice' ? 0.7 : 0.06 + abs(sin(step)) * 0.12 * w + (off ? -0.02 : 0); p.brush.rotation.z = this.state === 'wind' ? 1.1 : this.state === 'lunge' ? -0.5 + sin(a * 30) * 0.3 * go : sin(a * 2.6) * 0.18 * go;
    } else if (who === 'mixer') {
      p.drum.rotation.z = -a * 2.2 * go; for (const n of ['wheel1', 'wheel2']) p[n].rotation.z -= this.dx * this.face / 0.27; pup.show('face', wink);
      pup.it.rotation.z = sin(a * 18) * 0.008 * go;
    } else if (who === 'frog') {
      const air = this.hop > 0.06; pup.show('lids', wink); pup.show('throat', false);
      if (this.state === 'crouch') { pup.show('throat', true); const q = min(1, this.t % 1.35 / 0.3); p.throat.scale.set(0.35 + q * 0.4, 0.3 + q * 0.5, 1); }
      for (const n of ['kick', 'farkick']) { pup.show(n, air); p[n].rotation.z = 0.35 + (this.hop < 0.5 ? 0 : 0.15); } pup.show('fold', !air);
      p.front.rotation.z = p.farfront.rotation.z = air ? 0.7 : 0; pup.it.rotation.z = air ? 0.16 : off ? sin(a * 8) * 0.13 * go : 0;
    } else if (who === 'crab') {
      for (let i = 0; i < 6; i++) { const n = 'leg' + (i + 1), out = [0.75, 0.4, 0.1][i % 3] * (i < 3 ? 1 : -1); p[n].rotation.z = out + sin(step * 1.3 + i * 2.1) * 0.3 * w * go; }
      const snap = (a * 0.7 + this.c0) % 1; pup.look('claw', snap > 0.86 && snap < 0.93 ? 1 : 0); p.claw.rotation.z = 0.35 + sin(a * 2.4) * 0.14 * go; p.small.rotation.z = 2.6 + sin(a * 2.9) * 0.2 * go;
      p.eye1.rotation.z = 0.12 + sin(a * 2) * 0.06 * go; p.eye2.rotation.z = -0.14 + sin(a * 2 + 1) * 0.06 * go; pup.it.rotation.z = sin(step) * 0.04 * go * w;
    } else if (who === 'drip') {
      const flat = off || this.state === 'sleep' || this.state === 'wind' || this.state === 'settle', long = this.state === 'lunge' || this.state === 'chase';
      pup.look('body', flat ? 1 : 0); pup.show('foot1', !flat); pup.show('foot2', !flat); swing('foot1', 0, 0.8); swing('foot2', PI, 0.8);
      if (flat) pup.it.position.y = pup.foot * 0.46; pup.it.rotation.z = (long ? -0.22 : 0) + sin(step) * 0.06 * w * go;
    } else if (who === 'owl') {
      const f = this.hop > 0.05 ? sin(a * 17) * 0.75 * go - 0.9 : sin(a * 1.6) * 0.03; p.wing.rotation.z = f; p.farwing.rotation.z = -f * 0.8;
      pup.look('head', wink ? 2 : (a * 0.22) % 1 > 0.6 ? 1 : 0); p.head.rotation.z = sin(a * 1.1) * 0.12 * go; if (this.state === 'crouch') p.head.position.y = pup.home.head.y - 0.05; else p.head.position.y = pup.home.head.y;
    } else if (who === 'beaver') {
      face('head'); swing('leg', 0, 0.7); swing('farleg', PI, 0.7); p.tail.rotation.z = sin(a * (this.state === 'wind' ? 26 : 3)) * 0.25 * go; p.head.rotation.z = sin(a * 1.9) * 0.05 * go;
      const lift = this.state === 'wind' ? 0.5 : this.state === 'lunge' ? -0.05 : sin(step) * 0.05 * w; p.arm.rotation.z = p.fararm.rotation.z = lift; p.plank.rotation.z = lift * 0.6; p.plank.position.y = pup.home.plank.y + lift * 0.2;
    } else if (who === 'hedgehog') {
      const ball = this.balled > 0.5 || off || this.state === 'lunge'; for (const n of Object.keys(p)) if (n !== 'body') pup.show(n, (n === 'ball') === ball); pup.many.body[0].visible = !ball;
      ['back', 'front2', 'far1'].forEach((n) => swing(n, 0, 0.55)); ['back2', 'front', 'far2'].forEach((n) => swing(n, PI, 0.55)); p.head.rotation.z = sin(a * 2.2) * 0.07 * go;
      if (ball) p.ball.rotation.z -= this.dx * this.face / 0.4; else p.ball.rotation.z = 0;
    } else if (who === 'moth') {
      const f = sin(a * 13) * 0.55 * go; p.wing.rotation.z = -0.25 + f; p.farwing.rotation.z = 0.15 + f * 0.8; p.hind.rotation.z = -f * 0.5; face('head'); pup.it.position.y += 0.25 + sin(a * 2.3) * 0.08 * go; pup.it.rotation.z = sin(a * 1.7) * 0.09 * go;
    } else if (who === 'bat') {
      const f = sin(a * (this.state === 'lunge' ? 22 : 11)) * 0.55 * go; p.wing.rotation.z = f; p.farwing.rotation.z = -f; p.farwing.scale.x = -1; face('head'); p.head.rotation.z = sin(a * 2) * 0.08 * go; pup.it.position.y += this.state === 'lunge' ? 0.15 : 0.5 + sin(a * 2.6) * 0.1 * go;
    } else if (who === 'forklift') {
      face('body'); for (const n of ['wheel1', 'wheel2']) p[n].rotation.z -= this.dx * this.face / 0.27; const l = (0.5 + sin(a * 1.3) * 0.5) * 0.28 * go; p.fork.position.y = pup.home.fork.y + l; p.box.position.y = pup.home.box.y + l;
    } else if (who === 'barrow') {                                                   // the handles go up and down with nobody holding them
      p.wheel.rotation.z -= this.dx * this.face / 0.32; face('face'); const tip = this.state === 'wind' ? 0.3 : this.state === 'lunge' ? -0.26 : sin(step * 0.5) * 0.06 * w * go;
      this.tip = ease(this.tip || 0, tip, dt * 12); pup.it.rotation.z = this.tip; p.arm.rotation.z = sin(step) * 0.05 * w * go; p.fararm.rotation.z = -p.arm.rotation.z; p.hay.scale.set(1, 1 + (this.state === 'notice' ? 0.35 : abs(sin(step)) * 0.08 * w * go), 1);
    } else if (who === 'crow') {                                                     // one wheel, and never quite straight on it
      p.wheel.rotation.z -= this.dx * this.face / 0.4; this.tip = ease(this.tip || 0, this.state === 'wind' ? 0.3 : this.state === 'lunge' ? -0.32 : sin(a * 2.3) * 0.1 * go, dt * 10); pup.it.rotation.z = this.tip;
      pup.it.position.x = -sin(this.tip) * -pup.foot * 0.55; face('head'); p.head.rotation.z = -this.tip * 0.9 + sin(a * 1.7) * 0.07 * go; p.hat.rotation.z = 0.14 + (this.state === 'notice' ? 0.3 : 0); p.hat.position.y = pup.home.hat.y + (this.state === 'notice' ? 0.16 : 0);
    } else if (who === 'churn') {                                                    // the spring does all of it
      const q = this.state === 'crouch' ? 0.62 : this.hop > 0.05 ? 1.15 : 1; this.coil = ease(this.coil ?? 1, off ? 0.8 : q, dt * 18); p.spring.scale.y = this.coil; pup.it.position.y = pup.foot - (1 - this.coil) * 0.5;
      const up = min(1, max(0, this.hop - 0.25) * 1.6); p.lid.position.y = pup.home.lid.y + up * 0.3; p.lid.rotation.z = up * 0.35; pup.show('milk', up > 0.3); p.milk.scale.setScalar(max(0.01, up)); p.milk.rotation.z = 0.7; face('eyes'); pup.it.rotation.z = sin(a * 5) * 0.03 * go;
    } else if (who === 'mower') {
      for (const n of ['wheel1', 'wheel2']) p[n].rotation.z -= this.dx * this.face / 0.33; face('eyes'); p.box.rotation.z = sin(a * 9) * 0.03 * go; pup.it.rotation.z = sin(a * 17) * 0.008 * go;
      const g = (a * 1.7) % 1; p.grass.scale.setScalar(max(0.01, w * sin(g * PI) * 0.8 * go)); p.grass.position.set(pup.home.grass.x - g * 0.35, pup.home.grass.y + sin(g * PI) * 0.2, pup.home.grass.z);
    } else if (who === 'can') {                                                      // asleep with his spout on the ground until somebody lands beside him
      const zz = off || this.state === 'sleep', pour = this.state === 'chase'; pup.look('face', zz || wink ? 1 : 0); swing('leg', 0, 0.7); swing('farleg', PI, 0.7);
      this.tip = ease(this.tip || 0, zz ? -0.16 : pour ? -0.2 : this.state === 'wake' ? 0.2 : 0, dt * 9); pup.it.rotation.z = this.tip + (zz ? sin(a * 1.8) * 0.02 * go : 0); p.spout.rotation.z = zz ? -0.35 : pour ? sin(a * 14) * 0.12 * go : 0.15;
      pup.show('wet', pour); p.wet.scale.setScalar(0.8 + sin(a * 22) * 0.2 * go);
    }
    if (this.trail) this.paintOn(dt, reduced);
  }

  // what they leave behind them: a stripe of paint, or wet
  paintOn(dt) {
    if ((this.trailT -= dt) < 0 && this.gait > 0.8 && !this.dead) {
      this.trailT = 0.16; let m = this.trail.length < 14 ? null : this.trail.shift();
      if (!m) { m = new THREE.Mesh(Folk.blob ??= new THREE.CircleGeometry(0.24, 14).scale(1, 0.32, 1), new THREE.MeshLambertMaterial({ color: this.who === 'paint' ? '#1a5fc4' : '#5cc3ee', transparent: true, depthWrite: false })); m.userData.noShadow = true; this.scene.add(m); }
      m.position.set(this.x - this.face * 0.25, this.y + 0.045, 0.82); m.life = 1; this.trail.push(m);
    }
    for (const m of this.trail) { m.life -= dt * 0.35; m.material.opacity = max(0, min(0.85, m.life * 1.6)); }
  }
}
