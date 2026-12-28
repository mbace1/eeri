// EERI: THE TRAIN (owner, 2026-12-27: "A train should carry from one world to another,
// maybe a world progress view"). A world is done, its gate is behind him, and the train is
// standing there: he rides out of the set he has just finished and into the next one, with
// what that world makes on the first wagon and a few of those who live there on the second.
// Over it hangs the whole line, five stations long, and a small engine moving along it.
//
// The painted sheets are the worlds' own (js/layers.js), hung end to end, and the join is
// behind a hill. It is its own small scene: nothing of the level is touched, and it runs on
// the game's clock (`update`), never on a timer. Ⓐ, or a finger, and he is there.
import * as THREE from 'three';
import { LINE } from './levelid.js?v=92';
import { PAL, mix } from './palette.js?v=92';
import { craftMat, craftBox, cutMat } from './craft.js?v=92';
import { getLayerTexture, manifestData } from './assets.js?v=92';
import { LAYER_RECTS } from './layers.js?v=92';
import { FolkPuppet } from './folk-cast.js?v=92';
import { RESIDENTS, piece } from './farm-cast.js?v=92';

const STEP = 100 / (LINE.length - 1);      // from one station to the next, in % of the line
const OF = {
  //            the sky        the earth in front, the grass on it, who rides along, who is on the sign
  groundworks: { sky: '#8fd0f2', earth: '#a5764c', lip: '#58b54a', folk: ['mole', 'paint'], face: 'mole' },
  pipeworks: { sky: '#9fdcf0', earth: '#7d8b99', lip: '#2f9f9a', folk: ['frog', 'crab'], face: 'frog' },
  grove: { sky: '#86c6d8', earth: '#7c5638', lip: '#4c9a45', folk: ['beaver', 'owl'], face: 'owl' },
  nightshift: { sky: '#1c2a5c', earth: '#39405c', lip: '#2c6f74', folk: ['bat', 'moth'], face: 'bat' },
  farm: { sky: '#ffd9b0', earth: '#a0693e', lip: '#6cbb4a', folk: ['hedgehog', 'frog'], face: 'hedgehog' },
  yard: { sky: '#8fd0f2', earth: '#9aa3aa', lip: '#c3cbd0', folk: ['mixer', 'forklift'], face: 'mixer' },
};
const { sin, cos, PI, min, max, abs } = Math, smooth = (k) => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
const RAIL = 4.32, JOIN = 31, FAST = 9.2, WHEEL = 0.775, SHEET = [1024, 768], HIGH = 521;

// a piece of the train's sheet, w wide, its middle at the origin
const off = (mat, [x, y, a, b], w) => {
  const g = new THREE.PlaneGeometry(w, w * b / a), u = g.attributes.uv;
  for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * a) / SHEET[0], 1 - (y + (1 - u.getY(i)) * b) / SHEET[1]);
  return new THREE.Mesh(g, mat);
};
const box = (parent, w, h, d, m, x, y, z) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); parent.add(b); return b; };
const rod = (parent, r, len, m, x, y, z, along = 'x') => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 20), m); c.rotation[along === 'x' ? 'z' : 'x'] = PI / 2; c.position.set(x, y, z); parent.add(c); return c; };

// what this world sends to the next one
const LOAD = {
  groundworks(g) { const a = craftMat('#c95f3c', 'card'), b = craftMat('#e07a4c', 'card'); for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - r; k++) box(g, 0.78, 0.4, 1, (k + r) % 2 ? a : b, (k - (5 - r) / 2) * 0.84, 0.21 + r * 0.42, 0); },
  pipeworks(g) { const a = craftMat(PAL.STEEL[3], 'card'), o = craftMat('#ff9a3c', 'card'), dark = craftMat('#2b3640'); for (const [x, y] of [[-1.7, 0], [0, 0], [1.7, 0], [-0.85, 1.32], [0.85, 1.32]]) { rod(g, 0.8, 1.3, a, x, 0.8 + y, 0, 'z'); rod(g, 0.84, 0.2, o, x, 0.8 + y, 0.5, 'z'); rod(g, 0.55, 0.02, dark, x, 0.8 + y, 0.67, 'z'); } },
  grove(g) {
    const bark = craftMat(PAL.EARTH[1], 'flutecoarse'), pale = craftMat(mix(PAL.EARTH[3], PAL.CLOUD, 0.45), 'card'), ring = craftMat(PAL.EARTH[3], 'card');
    for (const [y, z, d] of [[0.42, -0.42, 0], [0.42, 0.42, 0.12], [1.12, 0, -0.1]]) { rod(g, 0.42, 5.1, bark, d, y, z); for (const s of [-1, 1]) { rod(g, 0.38, 0.03, pale, d + s * 2.57, y, z); rod(g, 0.2, 0.03, ring, d + s * 2.59, y, z); } }
    const post = craftMat(PAL.MACHINE); for (const x of [-1.7, 1.7]) for (const z of [-0.95, 0.95]) box(g, 0.16, 1.5, 0.12, post, x, 0.75, z);
  },
  nightshift(g) { const a = craftMat('#3d63ae', 'card'), y = craftMat(PAL.MACHINE, 'card'), glow = new THREE.MeshBasicMaterial({ color: '#ffe9a0' }); for (const [x, h, m] of [[-1.7, 1.3, a], [0, 0.95, y], [1.6, 1.5, a]]) { box(g, 1.45, h, 1.1, m, x, h / 2, 0); box(g, 1.5, 0.14, 1.15, m === a ? y : a, x, h * 0.7, 0); } rod(g, 0.3, 0.3, glow, 0, 1.3, 0.2, 'z'); },
  yard(g) { const a = craftMat('#4f8fb8', 'card'), b = craftMat('#7fb4d6', 'card'); for (let r = 0; r < 3; r++) for (const z of [-0.45, 0.45]) { box(g, 5, 0.42, 0.5, r % 2 ? a : b, 0, 0.24 + r * 0.48, z); } },
  farm(g) { const h = craftMat('#e5b545', 'flutecoarse'); for (const x of [-1.6, 0, 1.6]) rod(g, 0.75, 1.1, h, x, 0.75, 0, 'z'); },
};

export async function buildJourney(from, to, kid, reduced = false, been = [], kid2 = null) {
  const j = new Journey(from, to, kid, reduced, been, kid2);
  await j.hang(); return j;
}

class Journey {
  constructor(from, to, kid, reduced, been, kid2) {
    this.kid2 = kid2;                       // Ade, when she is along (js/mate.js)
    this.been = been;                       // every world he has finished, wherever it is on the line
    this.from = from; this.to = to; this.kid = kid; this.reduced = reduced; this.t = 0; this.d = 0; this.v = 0; this.over = false; this.turn = 0; this.toot = 0; this.puffT = 0; this.textures = [];
    // standing still, for anybody the moving is not good for: there already, and the line says so
    this.long = reduced ? 3.2 : 9.4;
    const s = this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(30, 1.6, 0.5, 120);
    s.background = new THREE.Color(OF[from].sky); this.sky = [new THREE.Color(OF[from].sky), new THREE.Color(OF[to].sky)];
    s.add(this.hemi = new THREE.HemisphereLight('#ffffff', '#e8d8c4', 2.5)); const sun = new THREE.DirectionalLight('#fff4de', 1.5); sun.position.set(-5, 9, 12); s.add(sun);
    this.land = new THREE.Group(); s.add(this.land);

    // THE LINE IT RUNS ON: earth, grass, ballast, sleepers, two rails
    const run = 150;
    for (const [w, x] of [[from, JOIN - run / 2], [to, JOIN + run / 2]]) {
      box(this.land, run, 12, 2.6, craftMat(OF[w].earth, 'packed'), x, 3.86 - 6, 0.2); box(this.land, run, 0.22, 2.9, craftMat(OF[w].lip, 'felt'), x, 3.84, 0.2);
    }
    box(this.land, run * 2, 0.2, 1.9, craftMat('#8d8378', 'packed'), JOIN, 4, 0.1);
    const st = craftMat(PAL.STEEL[1]); for (const z of [-0.6, 0.75]) box(this.land, run * 2, 0.13, 0.12, st, JOIN, RAIL - 0.07, z);
    const tie = craftBox(0.34, 0.14, 2.1, craftMat(PAL.EARTH[0], 'flutecoarse')), ties = this.ties = new THREE.InstancedMesh(tie.geometry, tie.material, 46), M = new THREE.Matrix4();
    for (let k = 0; k < 46; k++) ties.setMatrixAt(k, M.makeTranslation(k * 1.15 - 26, RAIL - 0.2, 0.12)); ties.frustumCulled = false; s.add(ties);

    // THE HILL in front of the join: round, felt, sewn down
    const hill = (x, w, h, z, c) => {
      const sh = new THREE.Shape(); sh.moveTo(-w, 0); sh.bezierCurveTo(-w * 0.8, h * 0.9, -w * 0.42, h, 0, h); sh.bezierCurveTo(w * 0.45, h, w * 0.78, h * 0.8, w, 0);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 26 }), craftMat(c, 'felt')); m.position.set(x, 3.5, z); this.land.add(m);
      const p = sh.getSpacedPoints(Math.round(w * 5)), white = new THREE.MeshLambertMaterial({ color: '#fff4dc' }), dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.07, 0.04), white, p.length), q = new THREE.Object3D();
      p.forEach(([a, b], k) => { q.position.set(a * 0.955, b * 0.955, 0); const n = p[min(p.length - 1, k + 1)], o = p[max(0, k - 1)]; q.rotation.z = Math.atan2(n.y - o.y, n.x - o.x); q.updateMatrix(); dash.setMatrixAt(k, q.matrix); });
      dash.position.set(x, 3.5, z + 0.43); this.land.add(dash);
    };
    hill(JOIN, 9.4, 9.2, 1.9, '#4f9e4c'); hill(JOIN - 5.2, 5.2, 4.6, 2.6, '#79bf58'); hill(JOIN + 6.2, 4.6, 3.6, 2.8, '#63b052');
    // …with a wood on it, and flowers along the line
    const grow = (name, x, y, w, z) => { const p = piece('trees', name, w, 0.5, 1); p.position.set(x, y, z); this.land.add(p); };
    grow('spruceTop', JOIN - 1.6, 8.4, 2.6, 2.4); grow('birchTop', JOIN + 2.4, 8, 3, 2.42); grow('bush0', JOIN - 4.6, 6.9, 2.4, 3.1); grow('bush1', JOIN + 5.6, 5.6, 2.2, 3.3); grow('spruceTop', JOIN + 0.6, 5.2, 2.2, 2.46);
    for (let k = 0; k < 30; k++) { const x = -14 + k * 4.1 + (k * 7 % 5) * 0.5; if (abs(x - JOIN) > 11) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.17, 12), new THREE.MeshLambertMaterial({ color: ['#ffd64a', '#ff8fb0', '#ffffff'][k % 3] })); f.position.set(x, 3.95, 1.75); this.land.add(f); box(this.land, 0.05, 0.4, 0.03, st, x, 3.75, 1.7); } }

    // THE TRAIN stands still and the land goes by
    const paint = this.paint = cutMat('train'), T = this.train = new THREE.Group(); T.position.y = RAIL; s.add(T); this.wheels = [];
    const engine = this.engine = new THREE.Group(); engine.position.x = 4.2; T.add(engine);
    const at = (px, py) => [(px - 500) / 100, (502 - py) / 100];
    const whole = off(paint, [0, 0, 1024, HIGH], 10); whole.position.set(0, 5.02 - 10 * HIGH / 1024 / 2 - 0.02 + 0.06, 0.6); engine.add(whole);
    const wheel = (parent, x, y, r, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(off(paint, [8, 552, 200, 200], r * 2)); parent.add(g); this.wheels.push({ g, r }); return g; };
    this.big = [224, 430, 634, 839].map((px) => wheel(engine, ...at(px, 426), WHEEL, 0.66));
    const brass = craftMat('#d9a441'); this.rod = box(engine, 6.5, 0.2, 0.08, brass, 0, 0, 0.78); this.pins = this.big.map(() => rod(engine, 0.13, 0.12, craftMat('#f3cf74'), 0, 0, 0.84, 'z'));
    box(engine, 2.7, 0.3, 0.9, craftMat('#24507f', 'card'), ...at(258, 292), 0.05);            // the floor he stands on
    engine.add(kid.group); kid.group.scale.setScalar(1.42); kid.group.position.set(-2.35, 1.42, 0.12); kid.group.rotation.set(0, 0, 0); if (kid.shadow) kid.shadow.visible = false; kid.setFace(1); kid.at = null;
    if (kid2) { engine.add(kid2.group); kid2.group.scale.setScalar(1.42); kid2.group.position.set(-3.25, 1.42, 0.3); kid2.group.rotation.set(0, 0, 0); kid2.group.visible = true; kid2.shadow.visible = false; kid2.setFace(1); kid2.at = null; }

    this.cars = []; this.riders = [];
    const car = (x, c) => {
      const g = new THREE.Group(); g.position.x = x; T.add(g); this.cars.push(g); const m = craftMat(c, 'flute'), dark = craftMat(mix(c, PAL.INK, 0.35), 'card'), cream = craftMat('#f4e3c0', 'card');
      box(g, 6.1, 0.5, 1.5, m, 0, 1.28, 0.1); box(g, 6.3, 0.16, 1.62, cream, 0, 1.56, 0.1); box(g, 5.2, 0.32, 0.9, dark, 0, 0.9, 0.1);
      for (const k of [-2.7, -0.9, 0.9, 2.7]) rod(g, 0.09, 0.06, brass, k, 1.28, 0.88, 'z');
      for (const k of [-2, 2]) wheel(g, k, 0.66, 0.66, 0.92);
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 20), craftMat(PAL.EARTH[1])); hook.position.set(3.32, 1.05, 0.2); g.add(hook); box(g, 0.5, 0.14, 0.12, craftMat(PAL.EARTH[1]), 3.05, 1.05, 0.2);
      const top = new THREE.Group(); top.position.set(0, 1.65, 0.1); g.add(top); return top;
    };
    LOAD[from](car(-4.1, '#f0b52c')); const seats = car(-10.9, '#3f8fd0');
    OF[from].folk.forEach((who, k) => {
      const p = new FolkPuppet(who, 1.35); for (const n of Object.keys(p.many)) if (p.many[n].length > 1) p.look(n, 0);
      p.g.position.set(k ? 1.35 : -1.35, 0, 0.35); seats.add(p.g); this.riders.push({ p, x: p.g.position.x, k });
    });
    // cotton out of the chimney
    this.puffs = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(this.ball ??= new THREE.IcosahedronGeometry(0.5, 2), new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#6d6a64', transparent: true })); m.visible = false; m.life = 0; s.add(m); return m; });
    this.sign();
    if (reduced) { this.d = JOIN + 27; this.v = 0; }
    this.place();
  }

  // the two worlds, end to end
  async hang() {
    const jobs = [];
    for (const [side, w] of [[-1, this.from], [1, this.to]]) for (const [name, z, dim] of [['skyline', -20, 1], ['far', -11, 1], ['mid', -4.2, 1], ['near', -1.7, 1]]) jobs.push(getLayerTexture(w, name).then((t) => {
      if (!t) return; const R = LAYER_RECTS[name], one = (R.x1 - R.x0) / t.length, h = R.y1 - R.y0; this.textures.push(...t);
      const list = side < 0 ? [...t].reverse() : t;                       // the join is the old one's last sheet and the new one's first
      list.slice(0, 2).forEach((tex, k) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(one, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: new THREE.Color(dim, dim, dim) }));
        m.position.set(JOIN + side * (k + 0.5) * one, R.y0 + h / 2, z); m.renderOrder = z; this.land.add(m);
      });
    }));
    await Promise.all(jobs);
  }

  // THE LINE: a station for each world, what is behind him lit, and an engine on the way
  sign() {
    if (!document.getElementById('lineCss')) { const c = document.createElement('style'); c.id = 'lineCss'; c.textContent = CSS; document.head.appendChild(c); }
    const el = this.el = document.createElement('div'); el.id = 'line'; el.setAttribute('aria-hidden', 'true'); const a = LINE.indexOf(this.from), b = LINE.indexOf(this.to);
    el.innerHTML = `<div class="rail"><i class="done"></i></div>${LINE.map((w, k) => { const [x, y, p, q] = RESIDENTS[OF[w].face], f = 34 / q; return `<span class="stop${k <= a || this.been.includes(w) ? ' been' : ''}" style="left:${k * STEP}%;background-color:${OF[w].sky}"><u style="width:${p * f}px;height:34px;background-size:${2048 * f}px auto;background-position:${-x * f}px ${-y * f}px"></u><b>${k <= a ? '✓' : k + 1}</b></span>`; }).join('')}<div class="engine"></div>`;
    document.body.appendChild(el); document.documentElement.classList.add('travelling');
    this.at = (k) => { const v = (a + (b - a) * k) * STEP; el.querySelector('.engine').style.left = `${v}%`; el.querySelector('.done').style.width = `${v}%`; if (k >= 1) el.children[b + 1].classList.add('here'); };
    for (const n of [new URL('../assets/2d/', import.meta.url).href]) { el.querySelector('.engine').style.backgroundImage = `url("${n}train_v1.webp?v=${manifestData()?.v}")`; el.querySelectorAll('u').forEach((u) => { u.style.backgroundImage = `url("${n}residents_v1.webp?v=${manifestData()?.v}")`; }); }
    this.tap = () => { if (this.t > 0.7) this.over = true; }; addEventListener('pointerdown', this.tap);
  }

  skip() { if (this.t > 0.7) this.over = true; }

  update(dt, audio) {
    this.t += dt; const T = this.t, left = this.long - T;
    if (!this.reduced) {
      const want = left < 1.7 ? FAST * max(0.12, left / 1.7) : FAST; this.v += (want - this.v) * min(1, dt * (T < 1.6 ? 1.5 : 4)); this.d += this.v * dt;
    }
    if (!this.toot && T > 0.15) { this.toot = 1; audio?.toot(); } if (this.toot === 1 && left < 1.4) { this.toot = 2; audio?.toot(); }
    this.at(smooth((T - 0.6) / (this.long - 1.6)));
    if (T >= this.long) this.over = true;
    this.place(dt, audio);
  }

  place(dt = 0, audio = null) {
    const T = this.t, go = this.reduced ? 0 : 1, v = this.v / FAST; this.land.position.x = -this.d; this.ties.position.x = -(this.d % 1.15);
    const k = smooth((this.d - JOIN + 9) / 18); this.scene.background.lerpColors(this.sky[0], this.sky[1], k);
    const night = (this.from === 'nightshift' ? 1 - k : 0) + (this.to === 'nightshift' ? k : 0); this.hemi.intensity = 2.5 - night * 0.75;
    this.turn -= this.v * dt; for (const w of this.wheels) w.g.rotation.z = -this.d / w.r;
    const a = -this.d / WHEEL, ox = cos(a) * 0.4, oy = sin(a) * 0.4; this.big.forEach((w, i) => this.pins[i].position.set(w.position.x + ox, w.position.y + oy, 0.84)); this.rod.position.set((this.big[0].position.x + this.big[3].position.x) / 2 + ox, this.big[0].position.y + oy, 0.78);
    // every car has its own little bounce, and the engine nods
    this.engine.position.y = abs(sin(this.d * 0.7)) * 0.05 * v * go; this.engine.rotation.z = sin(this.d * 0.7) * 0.006 * go;
    this.cars.forEach((c, i) => { c.position.y = abs(sin(this.d * 0.7 + i * 1.3 + 0.8)) * 0.07 * v * go; c.rotation.z = sin(this.d * 0.5 + i * 2) * 0.008 * v * go; });
    for (const { p, k: i } of this.riders) { p.g.position.y = max(0, sin(T * 5.2 + i * 2.2)) * 0.22 * go; p.g.rotation.z = sin(T * 2.6 + i * 1.7) * 0.07 * go; if (p.p.head) p.p.head.rotation.z = sin(T * 3 + i) * 0.1 * go; for (const n of ['wing', 'farwing']) if (p.p[n]) p.p[n].rotation.z = (n === 'wing' ? 1 : -1) * sin(T * 8) * 0.3 * go; }
    if (!this.waved && T > 0.5) { this.waved = 1; this.kid.act('wave'); } if (this.waved === 1 && T > 5.4) { this.waved = 2; this.kid.act('wave'); }
    this.kid.pose('idle', T);
    if (this.kid2) { if (!this.waved2 && T > 0.9) { this.waved2 = 1; this.kid2.act('wave'); } this.kid2.pose('idle', T + 0.7); }
    if (dt && go && (this.puffT -= dt * (0.4 + v)) < 0) { this.puffT = 0.42; const p = this.puffs.find((q) => q.life <= 0); if (p) { p.life = 1; p.visible = true; p.position.set(this.engine.position.x + 3.55, RAIL + 5.1, 0.4); p.size = 0.75 + (this.puffN = ((this.puffN || 0) + 1) % 3) * 0.2; audio?.chuff(v); } }
    for (const p of this.puffs) if (p.life > 0) { p.life -= dt * 0.55; const u = 1 - p.life; p.position.x -= dt * (0.6 + this.v * 0.42); p.position.y += dt * (2.2 - u * 1.5); p.scale.setScalar(p.size * (0.5 + u * 1.5)); p.material.opacity = min(1, p.life * 2.4); if (p.life <= 0) p.visible = false; }
  }

  /** wide: the whole train. Upright: the engine, and him in it */
  frame(aspect) {
    const c = this.camera, wide = aspect > 1.15; c.aspect = aspect; const need = wide ? 25.5 : 12.6, tall = max(12.5, need / aspect), z = tall / 2 / Math.tan(15 * PI / 180);
    c.position.set(wide ? -2.2 : 3.6, 4 + tall * 0.34, z); c.lookAt(c.position.x, 4 + tall * 0.31, 0); c.updateProjectionMatrix();
  }

  debug() { return { from: this.from, to: this.to, t: +this.t.toFixed(2), d: +this.d.toFixed(1), v: +this.v.toFixed(1), over: this.over, been: this.el.querySelectorAll('.been').length, engine: this.el.querySelector('.engine').style.left }; }

  dispose() {
    removeEventListener('pointerdown', this.tap); this.el.remove(); document.documentElement.classList.remove('travelling'); this.kid.group.scale.setScalar(1); this.engine.remove(this.kid.group);
    if (this.kid2) { this.kid2.group.scale.setScalar(1); this.engine.remove(this.kid2.group); }
    this.scene.traverse((o) => { o.geometry?.dispose(); }); this.textures.forEach((t) => t.dispose()); this.scene.clear();
  }
}

const CSS = `
html.travelling #hud, html.travelling #hint, html.travelling #menuBtn, html.travelling #banner, html.travelling #clear, html.travelling .touch { visibility: hidden !important; }
#line { position: fixed; z-index: 30; left: 50%; top: max(20px, calc(var(--stage-top, 0px) + 22px)); width: min(560px, 66vw); height: 64px; transform: translateX(-50%); pointer-events: none; font: 800 13px/1 system-ui, sans-serif; }
#line::before { content: ''; position: absolute; inset: -14px -50px -16px; background: #fff6e2; border: 3px solid #1a1410; border-radius: 26px; box-shadow: 0 6px 0 #1a141033; }
#line .rail { position: absolute; left: 0; right: 0; top: 38px; height: 8px; border-radius: 4px; background: repeating-linear-gradient(90deg, #cdb48a 0 6px, #efe0c0 6px 12px); }
#line .done { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 4px; background: #ffb01f; }
#line .stop { position: absolute; top: 14px; width: 48px; height: 48px; margin-left: -27px; border-radius: 50%; border: 3px solid #1a1410; filter: saturate(0.55) opacity(0.8); }
#line .stop u { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) scale(0.92); background-repeat: no-repeat; }
#line .stop b { position: absolute; right: -8px; bottom: -8px; min-width: 20px; height: 20px; border-radius: 10px; background: #1a1410; color: #fff; display: grid; place-items: center; }
#line .been, #line .here { filter: none; } #line .been b { background: #2a9a44; } #line .here { box-shadow: 0 0 0 5px #ffb01f; }
#line .engine { position: absolute; top: -13px; width: 74px; height: 38px; margin-left: -37px; background-size: 74px auto; background-repeat: no-repeat; }
@media (max-width: 560px) { #line { width: 66vw; } #line .stop { width: 40px; height: 40px; margin-left: -23px; top: 18px; } }
`;
