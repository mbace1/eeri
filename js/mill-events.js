// EERI: THE WINDMILL. It turns by itself, and a basket hangs on the end of every sail: step
// into one at the bottom and it takes him up, over the top and down the other side. Missing
// one costs nothing, the hill is right under it and the next one is on its way.
import * as THREE from 'three';
import { craftMat, craftBox } from './craft.js?v=116';
import { piece } from './farm-cast.js?v=116';
import { GROUND } from './parts.js?v=116';
import { slab } from './land-events.js?v=116';
import { rise } from './land-parts.js?v=116';
import { groundPalette } from './ground.js?v=116';
import { grassOver } from './paper.js?v=116';
import { mix, PAL } from './palette.js?v=116';
import { MILL } from './yard-parts.js?v=116';

const at = (g, n, w, x, y, z, px = 0.5, py = 0.5, h) => { const o = piece('farm_cast3', n, w, px, py, h); o.position.set(x, y, z); g.add(o); return o; };
const HANG = 1.95, BASKET = 2.25;                 // from the hook to the floor of the basket, and how wide it is

// one basket: a floor that goes round
class Basket {
  constructor(scene, mill, k) {
    this.mill = mill; this.a = k * Math.PI / 2; this.hw = 0.92; this.vy = 0; this.scoops = true; this.sw = 0; this.sv = 0;
    const g = this.group = new THREE.Group(); scene.add(g);
    // the woven side of it is in front of his feet and behind him: he stands IN it
    at(g, 'basket', BASKET, 0, HANG, -0.42, 0.5, 0.045);
    const M = (c) => craftMat(c, 'balsa'), floor = craftBox(2.0, 0.14, 0.86, M('#c98a4a')); floor.position.y = -0.07; floor.castShadow = true; g.add(floor);
    const lip = craftBox(2.06, 0.2, 0.08, M('#e0a860')); lip.position.set(0, -0.06, 0.45); g.add(lip);
    this.place();
  }

  place() { const m = this.mill; this.x = m.x + Math.sin(this.a) * MILL.r; this.y = m.y - Math.cos(this.a) * MILL.r - HANG; this.group.position.set(this.x, this.y, 0); this.group.rotation.z = this.sw; }
  top() { return this.y; }
  overlaps(x, hw) { return Math.abs(x - this.x) < this.hw + hw * 0.5; }

  update(da, dt, w) {
    const x = this.x, y = this.y, p = w.player, on = p.carrier === this;
    this.a -= da; this.place(); this.vy = dt > 0 ? (this.y - y) / dt : 0;
    if (on && !this.on) { this.sv += Math.max(-1.6, Math.min(1.6, p.vx * 0.25)); w.audio.clank(); }
    this.on = on; this.sv += (-this.sw * 26 - this.sv * 2.4) * Math.min(dt, 0.03); this.sw += this.sv * Math.min(dt, 0.03);
    if (!on) return;
    // …and once he stands still he slides to the middle of it, where it does not tip him out
    const mid = Math.abs(p.vx) < 0.8 ? (this.x - p.x) * Math.min(1, dt * 3) : 0;
    p.x = w.level.moveX(p.box(), this.x - x + mid).x; p.y = this.y; p.kid.group.position.x = p.x; p.kid.group.position.y = p.y;
    if (Math.cos(this.a) < -0.97 && !this.mill.seen) { this.mill.seen = true; w.paper(this.x, this.y + 2, 24, 0.8); w.audio.chime?.(); }
  }
}

export class Mill {
  constructor(scene, level, def) {
    this.x = def.x; this.y = def.y; this.seen = false;
    const g = this.group = new THREE.Group(); g.name = 'mill'; scene.add(g);
    // the tower stands on a mound of its own behind the hill, or its foot was in the ground;
    // the sails turn in front of it on an axle of brass
    const up = 2.5, h = (def.y - GROUND - up) / 0.78, w = h * 386 / 776 * 1.12, pts = [[def.x - 7, 0], [def.x - 3.4, up], [def.x + 3.4, up], [def.x + 7.4, 0]], top = (x) => GROUND + rise(pts, x), s = new THREE.Shape();
    s.moveTo(def.x - 7, GROUND - 0.3); for (let k = 0; k <= 48; k++) { const x = def.x - 7 + 14.4 * k / 48; s.lineTo(x, top(x)); } s.lineTo(def.x + 7.4, GROUND - 0.3); s.closePath();
    slab(g, s, 0.8, craftMat(mix(groundPalette(level.world).earth[3], PAL.CLOUD, 0.3), 'felt'), -3.1); g.add(grassOver(level.world, def.x - 7, def.x + 7.4, top, -2.26));
    at(g, 'tower', w, def.x, GROUND + up - 0.06, -2.1, 0.5, 1, h);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.3, 18), craftMat('#c9962f', 'card')); axle.rotation.x = Math.PI / 2; axle.position.set(def.x, def.y, -1.5); g.add(axle);
    this.sails = new THREE.Group(); this.sails.position.set(def.x, def.y, -0.95); g.add(this.sails); at(this.sails, 'sails', MILL.r * 2.14, 0, 0, 0);
    // a cloth behind the slats of each, so that the four of them can be told from the tower and from each other
    ['#2f86c9', '#ffc22e', '#e8542e', '#4fa04a'].forEach((c, k) => { const s = new THREE.Group(), o = craftBox(1.0, MILL.r * 0.62, 0.05, craftMat(c, 'felt')); o.position.set(0, MILL.r * 0.74, -0.09); s.add(o); s.rotation.z = Math.PI / 4 + k * Math.PI / 2; this.sails.add(s); });
    this.baskets = [0, 1, 2, 3].map((k) => new Basket(scene, this, k));
    for (const b of this.baskets) level.platforms.push(b);
  }

  update(dt, w) {
    const da = dt * Math.PI * 2 / MILL.turn; this.sails.rotation.z = this.baskets[0].a + Math.PI / 4;
    for (const b of this.baskets) b.update(da, dt, w);
  }

  debug() { return { type: 'Mill', baskets: this.baskets.map((b) => [+b.x.toFixed(2), +b.y.toFixed(2), !!b.on]), seen: this.seen }; }
}
export const MILLS = { Mill };
