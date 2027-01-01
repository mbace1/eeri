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
import { LINE } from './levelid.js?v=142';
import { PAL, mix } from './palette.js?v=142';
import { craftMat, craftBox, cutMat, cutCopy } from './craft.js?v=142';
import { getLayerTexture, manifestData } from './assets.js?v=142';
import { LAYER_RECTS } from './layers.js?v=142';
import { FolkPuppet } from './folk-cast.js?v=142';
import { piece, HERS } from './farm-cast.js?v=142';
import { paperRow } from './distance.js?v=142';
import { COLOUR } from './stage.js?v=142';
import { sheet, printOn, hang as cutEdge } from './crust.js?v=142';
import { groundPalette } from './ground.js?v=142';
import { grass } from './paper.js?v=142';

const STEP = 100 / (LINE.length - 1);      // from one station to the next, in % of the line
const OF = {
  //            the sky, who rides along, its landmark, how rich a green the hills by the line are
  groundworks: { sky: '#8fd0f2', folk: ['mole', 'paint'], mark: 'site' },
  pipeworks: { sky: '#8fd6f4', folk: ['frog', 'crab'], mark: 'pipes' },
  farm: { sky: '#ffd9b0', folk: ['churn', 'crow'], mark: 'farm' },
  grove: { sky: '#a6dcea', folk: ['beaver', 'owl'], mark: 'forest' },
  nightshift: { sky: '#3a3f96', folk: ['bat', 'moth'], mark: 'night' },
  yard: { sky: '#b4e2fa', folk: ['mixer', 'forklift'], mark: 'yard' },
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

// the wagons and what is on them, and the landmarks, off art-src/tools/build-train2.py
const WAGON = [[2048, 1024], { bell: [1739, 606, 77, 92], bricks: [679, 606, 464, 143], car: [681, 8, 665, 304], coach: [8, 373, 666, 225], door: [1280, 606, 81, 120], flat: [1122, 373, 539, 204], hay: [1521, 606, 210, 101], lamp: [1824, 606, 58, 86], logs: [682, 373, 432, 211], pen: [1354, 8, 667, 286], puffA: [1369, 606, 144, 106], puffB: [1890, 606, 100, 78], puffC: [8, 776, 78, 60], tank: [8, 8, 665, 357], tub: [8, 606, 663, 162], valve: [1151, 606, 121, 125] }];
const MARKS = [[2048, 1792], { farm: [596, 678, 580, 533], forest: [596, 1252, 580, 415], go: [1184, 678, 201, 484], night: [8, 678, 580, 566], pipes: [8, 1252, 580, 463], site: [1184, 1252, 580, 358], station: [8, 8, 880, 662], stop: [1393, 678, 191, 470], yard: [896, 8, 580, 652] }];
/** one piece of either, `w` wide, standing on (0, 0) */
const stand = (mat, [size, at], name, w, py = 0) => {
  const [x, y, a, b] = at[name], g = new THREE.PlaneGeometry(w, w * b / a).translate(0, w * b / a * (0.5 - py), 0), u = g.attributes.uv;
  for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * a) / size[0], 1 - (y + (1 - u.getY(i)) * b) / size[1]);
  return new THREE.Mesh(g, mat);
};
// what each world sends to the next: [its wagon, where its wheels are, what is on it: name, how wide, x, y, z]
const LOAD = {
  groundworks: ['tub', 0.2, [['bricks', 5, 0, 0.75, -0.1]]],
  pipeworks: ['tank', 0.2, [['valve', 1.25, 1.05, 2.05, 0.1]]],
  farm: ['pen', 0.23, [['hay', 2.3, -1.25, 0.95, -0.2], ['hay', 2.1, 1.35, 0.95, -0.2]]],
  grove: ['flat', 0.21, [['logs', 5.4, 0.1, 0.85, -0.1]]],
  nightshift: ['car', 0.19, [['lamp', 0.62, -2.1, 2.3, 0.1], ['lamp', 0.62, -0.7, 2.3, 0.1], ['lamp', 0.62, 0.7, 2.3, 0.1], ['lamp', 0.62, 2.1, 2.3, 0.1]]],
  yard: ['coach', 0.2, [['door', 0.85, 2.33, 0.6, -0.05]]],
};
const HOOKS = 6.98;                          // from one hook to the next: how long a wagon is

// whoever is on it, as a felt badge over the small engine (assets/2d/ade_v1.webp)
const face = (n, w = 34) => { const [x, y, p, q] = HERS[n], f = w / p; return `<s style="width:${w}px;height:${q * f}px;background-size:${1024 * f}px auto;background-position:${-x * f}px ${-y * f}px"></s>`; };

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
    this.shut = []; s.background = new THREE.Color(OF[from].sky); this.sky = [new THREE.Color(OF[from].sky), new THREE.Color(OF[to].sky)];
    s.add(this.hemi = new THREE.HemisphereLight('#ffffff', '#e8d8c4', 2.5)); const sun = new THREE.DirectionalLight('#fff4de', 1.5); sun.position.set(-5, 9, 12); s.add(sun);
    this.land = new THREE.Group(); s.add(this.land);

    // THE LINE IT RUNS ON: the ground every level has, sheet on sheet (js/crust.js), then ballast, sleepers, two rails
    const run = 150;
    for (const [w, x0, x1] of [[from, JOIN - run, JOIN], [to, JOIN, JOIN + run]]) {
      const earth = [...groundPalette(w).earth].reverse(), foot = (k) => 3 - k * 1.05, runs = [[x0, x1]];
      box(this.land, run, 12, 1.5, craftMat(earth[earth.length - 1], 'packed'), (x0 + x1) / 2, 3.86 - 6, 0.2);
      for (let k = 0; k < 6; k++) { const c = earth[min(k, earth.length - 1)], hi = k ? foot(k - 1) + 0.12 : 3.86; sheet(this.land, w, k, c, runs, () => hi, (x) => foot(k) - cutEdge(w, k, x), 1.02 - k * 0.004); printOn(this.land, w, k, c, runs, () => hi, () => foot(k), 1.021 - k * 0.004); }
      if (w !== 'yard') this.land.add(grass(w, x0, x1, 3.88, 1.05)); else box(this.land, run, 0.3, 1.7, craftMat('#c3cbd0', 'felt'), (x0 + x1) / 2, 3.8, 0.2);
    }
    box(this.land, run * 2, 0.2, 1.75, craftMat('#a99a86', 'felt'), JOIN, 3.94, 0);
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
    // what each world is known by goes by behind the line, and the next one's station is where he gets off
    const marks = this.markMat = cutMat('map'), show = (name, w, x, z) => { const m = stand(marks, MARKS, name, w); m.position.set(x, 3.86, z); this.land.add(m); return m; };
    show(OF[from].mark, 11, 14, -2.6); show('go', 1.9, JOIN - 15, -1.4); show(OF[to].mark, 11, JOIN + 19, -2.6); this.stop = 74.8; this.plate(show('station', 12, this.stop - 4.6, -2.4)); show('stop', 1.9, this.stop + 10.6, -1.4);

    // THE TRAIN stands still and the land goes by
    const paint = this.paint = cutMat('train'), T = this.train = new THREE.Group(); T.position.y = RAIL; s.add(T); this.wheels = [];
    const engine = this.engine = new THREE.Group(); engine.position.x = 4.2; T.add(engine);
    const at = (px, py) => [(px - 500) / 100, (502 - py) / 100];
    const whole = off(paint, [0, 0, 1024, HIGH], 10); whole.position.set(0, 5.02 - 10 * HIGH / 1024 / 2 - 0.02 + 0.06, 0.6); engine.add(whole);
    const wheel = (parent, x, y, r, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(off(paint, [8, 552, 200, 200], r * 2)); parent.add(g); this.wheels.push({ g, r }); return g; };
    this.big = [224, 430, 634, 839].map((px) => wheel(engine, ...at(px, 426), WHEEL, 0.66));
    const brass = craftMat('#d9a441'); this.rod = box(engine, 6.5, 0.2, 0.08, brass, 0, 0, 0.78); this.pins = this.big.map(() => rod(engine, 0.13, 0.12, craftMat('#f3cf74'), 0, 0, 0.84, 'z'));
    box(engine, 2.7, 0.3, 0.9, craftMat('#24507f', 'card'), ...at(258, 292), 0.05);            // the floor he stands on
    engine.add(kid.group); kid.group.scale.setScalar(1.42); kid.group.position.set(-2.35, 1.42, -0.3); kid.group.rotation.set(0, 0, 0); if (kid.shadow) kid.shadow.visible = false; kid.setFace(1); kid.at = null;
    if (kid2) { engine.add(kid2.group); kid2.group.scale.setScalar(1.42); kid2.group.position.set(-3.25, 1.42, -0.12); kid2.group.rotation.set(0, 0, 0); kid2.group.visible = true; kid2.shadow.visible = false; kid2.setFace(1); kid2.at = null; }

    this.cars = []; this.riders = []; this.spin = []; this.sway = []; const cut2 = cutMat('train2');
    const car = (x, name, wide, load) => {
      const g = new THREE.Group(), body = new THREE.Group(); g.position.x = x; T.add(g); this.cars.push(g); body.position.y = 0.56; g.add(body);
      body.add(stand(cut2, WAGON, name, HOOKS)); for (const k of [-1, 1]) wheel(g, k * wide * HOOKS, 0.66, 0.66, 0.24);
      for (const [n, w, px, py, z] of load) { const swings = n === 'lamp', o = stand(cut2, WAGON, n, w, swings ? 1 : n === 'valve' ? 0.5 : 0); o.position.set(px, py + (swings ? 0.9 : 0), z); body.add(o); if (n === 'valve') this.spin.push(o); if (swings) this.sway.push(o); }
      return body;
    };
    const [name, wide, load] = LOAD[from]; const first = -3.75; car(first, name, wide, load); const open = name === 'flat' ? 'tub' : 'flat', seats = new THREE.Group(); seats.position.set(0, 0.85, -0.2); car(first - HOOKS * 2 + 0.7, open, 0.2, []).add(seats);
    // tree trunks go along on every trip (he asked for them, 2027-01-01)
    car(first - HOOKS + 0.35, ...LOAD.grove);
    OF[from].folk.forEach((who, k) => {
      const p = new FolkPuppet(who, 1.35); for (const n of Object.keys(p.many)) if (p.many[n].length > 1) p.look(n, 0);
      p.g.position.set(k ? 1.55 : -1.55, 0, 0); seats.add(p.g); this.riders.push({ p, x: p.g.position.x, k });
    });
    // cotton out of the chimney
    this.puffs = Array.from({ length: 9 }, (_, k) => { const m = stand(cutCopy(cut2), WAGON, ['puffA', 'puffB', 'puffC'][k % 3], 1.5, 0.5); m.material.alphaTest = 0.02; m.material.depthWrite = false; this.shut.push(m.material); m.visible = false; m.life = 0; s.add(m); return m; });
    this.sign();
    if (reduced) { this.d = this.stop; this.v = 0; }
    this.place();
  }

  // the two worlds, end to end
  async hang() {
    // the far sheets are the levels' own (js/distance.js), each at its own pace. Both worlds' hang
    // there, and one gives way to the other while the big hill goes by
    this.rows = [];
    for (const [w, late] of [[this.from, 0], [this.to, 1]]) for (const [name, share] of [['high', 0.9], ['ridge', 0.8], ['low', 0.7], ['row', 0.55], ['hedge', 0.2]]) {
      const m = paperRow(w, name); m.material.opacity = late; m.renderOrder = m.position.z + late * 0.1; m.position.z += late * 0.05; this.scene.add(m); this.textures.push(m.material.map); this.shut.push(m.material); this.rows.push({ m, late, share, x: m.position.x - 90 });
    }
    const jobs = [];
    for (const [side, w] of [[-1, this.from], [1, this.to]]) for (const [name, z] of [['mid', -5.2], ['near', -3.4]]) jobs.push(getLayerTexture(w, name).then((t) => {
      if (!t) return; const R = LAYER_RECTS[name], one = (R.x1 - R.x0) / t.length, h = R.y1 - R.y0, [rich, , dye] = (COLOUR[w] || COLOUR.groundworks)[name]; this.textures.push(...t);
      const list = side < 0 ? [...t].reverse() : t;                       // the join is the old one's last sheet and the new one's first
      list.slice(0, 2).forEach((tex, k) => {
        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: '#ffffff' }); this.shut.push(mat);
        mat.onBeforeCompile = (sh) => { sh.uniforms.uRich = { value: rich }; sh.uniforms.uDye = { value: Array.isArray(dye) ? new THREE.Color(...dye) : new THREE.Color(dye || '#ffffff') }; sh.fragmentShader = `uniform float uRich; uniform vec3 uDye;\n${sh.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = max( vec3( 0.0 ), mix( vec3( dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), diffuseColor.rgb, uRich ) ) * uDye;'); }; mat.customProgramCacheKey = () => 'journey-rich';
        const m = new THREE.Mesh(new THREE.PlaneGeometry(one, h), mat); m.position.set(JOIN + side * (k + 0.5) * one, R.y0 + h / 2, z); m.renderOrder = z; this.land.add(m);
      });
    }));
    await Promise.all(jobs); this.place();
  }

  /** the station's board: the number of the world he gets off at, between two hex bolts */
  plate(house) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 104; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#c23a36'; g.font = '900 104px system-ui, sans-serif'; g.fillText(LINE.indexOf(this.to) + 1, 256, 58);
    for (const x of [134, 378]) { g.fillStyle = '#e9a21f'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + cos(k * PI / 3) * 34, 52 + sin(k * PI / 3) * 34); g.fill(); g.fillStyle = '#efe0c2'; g.beginPath(); g.arc(x, 52, 14, 0, PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.textures.push(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.79), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0.045, 4.71, 0.02); m.renderOrder = house.renderOrder + 1; house.add(m);
  }

  // THE LINE: a station for each world, what is behind him lit, and an engine on the way
  sign() {
    if (!document.getElementById('lineCss')) { const c = document.createElement('style'); c.id = 'lineCss'; c.textContent = CSS; document.head.appendChild(c); }
    const el = this.el = document.createElement('div'); el.id = 'line'; el.setAttribute('aria-hidden', 'true'); const a = LINE.indexOf(this.from), b = LINE.indexOf(this.to);
    el.innerHTML = `<div class="rail"><i class="done"></i></div>${LINE.map((w, k) => { const [x, y, p, q] = MARKS[1][OF[w].mark], f = 66 / Math.max(p, q); return `<span class="stop${k <= a || this.been.includes(w) ? ' been' : ''}" style="left:${k * STEP}%"><u style="width:${p * f}px;height:${q * f}px;background-size:${MARKS[0][0] * f}px auto;background-position:${-x * f}px ${-y * f}px"></u><b>${k <= a ? '✓' : k + 1}</b></span>`; }).join('')}<div class="engine">${this.kid2 ? face('badgeEeri') + face('badgeAde') : face('badgeEeri')}</div>`;
    document.body.appendChild(el); document.documentElement.classList.add('travelling');
    this.at = (k) => { const v = (a + (b - a) * k) * STEP; el.querySelector('.engine').style.left = `${v}%`; el.querySelector('.done').style.width = `${v}%`; if (k >= 1) el.children[b + 1].classList.add('here'); };
    for (const n of [new URL('../assets/2d/', import.meta.url).href]) { el.querySelector('.engine').style.backgroundImage = `url("${n}train_v1.webp?v=${manifestData()?.v}")`; el.querySelectorAll('s').forEach((u) => { u.style.backgroundImage = `url("${n}ade_v1.webp?v=${manifestData()?.v}")`; }); el.querySelectorAll('u').forEach((u) => { u.style.backgroundImage = `url("${n}map_v1.webp?v=${manifestData()?.v}")`; }); }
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
    for (const r of this.rows || []) { r.m.position.x = r.x - this.d * (1 - r.share); r.m.material.opacity = r.late ? k : 1 - smooth(k * 2 - 1); r.m.visible = r.m.material.opacity > 0.01; }
    for (const o of this.spin) o.rotation.z -= dt * v * 2; this.sway.forEach((o, i) => { o.rotation.z = sin(this.d * 0.6 + i) * 0.16 * v * go; });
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
    const c = this.camera, wide = aspect > 1.15; c.aspect = aspect; const need = wide ? 31.6 : 12.6, tall = max(12.5, need / aspect), z = tall / 2 / Math.tan(15 * PI / 180);
    c.position.set(wide ? -5.5 : 3.6, 4 + tall * 0.34, z); c.lookAt(c.position.x, 4 + tall * 0.31, 0); c.updateProjectionMatrix();
  }

  debug() { return { from: this.from, to: this.to, t: +this.t.toFixed(2), d: +this.d.toFixed(1), v: +this.v.toFixed(1), over: this.over, been: this.el.querySelectorAll('.been').length, stop: this.stop, wagons: this.cars.length, shown: !!this.markMat.map, engine: this.el.querySelector('.engine').style.left }; }

  dispose() {
    removeEventListener('pointerdown', this.tap); this.el.remove(); document.documentElement.classList.remove('travelling'); this.kid.group.scale.setScalar(1); this.engine.remove(this.kid.group);
    if (this.kid2) { this.kid2.group.scale.setScalar(1); this.engine.remove(this.kid2.group); }
    this.scene.traverse((o) => { o.geometry?.dispose(); }); this.textures.forEach((t) => t.dispose()); this.shut.forEach((m) => m.dispose()); this.scene.clear();
  }
}

const CSS = `
html.travelling #hud, html.travelling #hint, html.travelling #menuBtn, html.travelling #banner, html.travelling #clear, html.travelling .touch { visibility: hidden !important; }
#line { position: fixed; z-index: 30; left: 50%; top: max(20px, calc(var(--stage-top, 0px) + 22px)); width: min(620px, 68vw); height: 96px; transform: translateX(-50%); pointer-events: none; font: 800 13px/1 system-ui, sans-serif; }
#line::before { content: ''; position: absolute; inset: -12px -56px -14px; background: #fff6e2; border: 3px solid #1a1410; border-radius: 26px; box-shadow: 0 6px 0 #1a141033; }
#line .rail { position: absolute; left: -18px; right: -18px; bottom: 6px; height: 8px; border-radius: 4px; background: repeating-linear-gradient(90deg, #cdb48a 0 6px, #efe0c0 6px 12px); }
#line .done { position: absolute; left: 0; top: 0; bottom: 0; width: 0; border-radius: 4px; background: #ffb01f; }
#line .stop { position: absolute; bottom: 14px; width: 70px; height: 70px; margin-left: -35px; }
#line .stop u { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); background-repeat: no-repeat; filter: saturate(0.35) opacity(0.55); }
#line .stop b { position: absolute; right: 0; bottom: -12px; min-width: 20px; height: 20px; border-radius: 10px; background: #1a1410; color: #fff; display: grid; place-items: center; }
#line .been u, #line .here u { filter: none; } #line .been b { background: #2a9a44; } #line .here b { background: #d9480f; } #line .here u { transform: translateX(-50%) scale(1.16); transform-origin: 50% 100%; transition: transform 0.3s; }
#line .engine { position: absolute; bottom: 2px; width: 62px; height: 32px; margin-left: -31px; background-size: 62px auto; background-repeat: no-repeat; display: flex; justify-content: center; align-items: flex-end; }
#line .engine s { flex: none; margin: 0 -3px 25px; background-repeat: no-repeat; filter: drop-shadow(0 2px 0 #1a141055); }
@media (max-width: 560px) { #line { width: 66vw; height: 66px; } #line .stop { transform: scale(0.62); transform-origin: 50% 100%; } #line .engine { transform: scale(0.8); transform-origin: 50% 100%; } }
`;
