// EERI: World 4, the lights going out. See js/events.js for how one of these is written.
//
//   Lights  a row of lamps on a wire, one every eight tiles, and the dark. The
//           dark is two sheets of night-blue card, one behind him and one in
//           front of the ground, that are only there where a lamp is off. His
//           helmet lamp (or the cab's) keeps a hole in both. The edges of the
//           floor are taped and the tape shows up. Belts and hoists stop where
//           it is dark. What looks back at him is a cone with eyes on.
//   Button  big, red, in the way. Jump on it: lamp by lamp it all comes back.
//           The last one but one sets the dark running after him.
//   Bulbs   a string that comes on bulb by bulb as he passes under it, and the
//           big gold bolt at the end of the world.
//
// Nothing here can hurt him, and nothing stays shut if he misses it. The lamps
// change half a second apart, eased, so it never flashes.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=142';
import { craftMat, craftBox } from './craft.js?v=142';
import { BUTTONS } from './late-kinds.js?v=142';
import { BEDS, STRINGS } from './night-kinds.js?v=142';
import { buildLamp } from './light.js?v=142';
import { arrowCard } from './gizmos.js?v=142';

const M = (c, k = 'balsa') => craftMat(c, k);
const add = (g, w, h, d, m, x, y, z = 0, r = 0) => { const b = craftBox(w, h, d, m); b.position.set(x, y, z); b.rotation.z = r; g.add(b); return b; };
const flat = (color, more = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...more });

const CELL = 2, N = 88, LAMP = 8, BEAT = 0.55, HEEL = 4;      // cells of light, lamps, and the gap between two of them changing
const WARM = '#ffd592';
const lamp = (k) => k * LAMP + LAMP / 2;             // where lamp k hangs

// how lit it is at x, from the row of cells
const SHADE = `
  uniform float uB[${N}]; uniform vec3 uHim; uniform vec4 uBeam; varying vec2 vAt;
  // the floodlight's beam: how far along it, how far off the middle
  float beam() {
    vec2 d = vAt - uBeam.xy, a = vec2( cos( uBeam.z ), sin( uBeam.z ) ); float u = dot( d, a ), v = abs( a.x * d.y - a.y * d.x );
    return uBeam.w * step( 0.0, u ) * ( 1.0 - smoothstep( 0.6, 1.25, v / ( 0.5 + u * 0.151 ) ) ) * ( 1.0 - smoothstep( 13.0, 17.0, u ) );
  }
  float lit() {
    float c = clamp( vAt.x / ${CELL}.0 - 0.5, 0.0, ${N - 1}.0 ), i = floor( c );
    return mix( uB[int( i )], uB[min( int( i ) + 1, ${N - 1} )], smoothstep( 0.0, 1.0, c - i ) );
  }`;
const AT = 'varying vec2 vAt; void main() { vec4 p = modelMatrix * vec4( position, 1.0 ); vAt = p.xy; gl_Position = projectionMatrix * viewMatrix * p; }';
const shader = (uniforms, body) => new THREE.ShaderMaterial({ uniforms, vertexShader: AT, fragmentShader: `${SHADE}\nvoid main() {${body}}`, transparent: true, depthWrite: false, toneMapped: false });

export class Lights {
  constructor(scene, level, def) {
    this.group = scene; this.level = level; this.def = def; this.cut = false; this.chase = null; this.t = 0; this.clock = 0;
    const L = Math.ceil(level.w / LAMP);
    this.on = Array(L).fill(!def.dark); this.queue = []; this.spots = new Map();
    this.now = new Float32Array(N).fill(def.dark ? 0 : 1);
    const u = this.u = { uB: { value: this.now }, uHim: { value: new THREE.Vector3(4, 5, 4) }, uBeam: { value: new THREE.Vector4(0, 0, 0, 0) } };

    const sheet = (z, order, body) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(level.w + 54, 46), shader(u, `
        float d = length( ( vAt - uHim.xy ) * vec2( 0.86, 1.0 ) );
        float open = max( lit(), 1.0 - smoothstep( uHim.z * 0.55, uHim.z * 1.45, d ) ); open = max( open, beam() );
        ${body}`));
      m.position.set(level.w / 2, 10, z); m.renderOrder = order; m.userData.noShadow = m.userData.staged = true; m.name = 'dark'; m.visible = false;
      scene.add(m); return m;
    };
    this.sheets = [
      sheet(-0.24, -0.2, 'gl_FragColor = vec4( 0.018, 0.03, 0.085, 0.74 * ( 1.0 - open ) );'),
      // the ground goes darker than what is standing on it
      sheet(0.9, 2.5, 'gl_FragColor = vec4( 0.018, 0.03, 0.085, mix( 0.58, 0.12, smoothstep( 3.7, 4.15, vAt.y ) ) * ( 1.0 - open ) );'),
    ];

    // THE TAPE on every edge he can stand on, and red at the lip of a hole
    // (laid on the first frame: the hills are put up after this is, and over a hill it goes with him)
    const geo = new THREE.BufferGeometry();
    this.lay = () => { this.lay = null;
    const at = [], hue = [], quad = (x0, y0, x1, y1, c, up = 0, z = 0) => {
      at.push(x0, y0, z, x1, y0 + up, z, x1, y1 + up, z, x0, y0, z, x1, y1 + up, z, x0, y1, z);
      for (let k = 0; k < 6; k++) hue.push(...c);
    };
    const pale = [1, 0.86, 0.4], red = [1, 0.34, 0.24], tape = (c, cy) => c >= 0 && c < level.w && '#=GFCc'.includes(level.map[17 - cy][c]);
    for (let cy = 0; cy < 17; cy++) for (let c = 0; c < level.w; c++) {
      if (!tape(c, cy) || ' ' !== level.map[16 - cy][c] && level.map[16 - cy][c] !== 'L' && level.map[16 - cy][c] !== 'H') continue;
      const y = cy + 1, hill = (level.hills || []).find((h) => c + 0.5 > h.def.x0 && c + 0.5 < h.def.x1 && h.top(c + 0.5) > y - 0.01);
      if (hill) { const a = hill.top(c + 0.12), b = hill.top(c + 0.88); quad(c + 0.12, a - 0.17, c + 0.88, a - 0.05, pale, b - a, 0.14); continue; }
      quad(c + 0.12, y - 0.17, c + 0.88, y - 0.05, pale);
      for (const s of [-1, 1]) if (c + s >= 0 && c + s < level.w && level.map[17 - cy][c + s] === ' ' && level.map[17][c + s] === ' ') { const x = c + 0.5 + s * 0.42; quad(x - 0.08, y - 0.75, x + 0.08, y - 0.2, red); }
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geo.setAttribute('hue', new THREE.Float32BufferAttribute(hue, 3));
    };
    const mat = shader(u, 'gl_FragColor = vec4( vHue, 0.95 * ( 1.0 - lit() ) );');
    mat.vertexShader = 'attribute vec3 hue; varying vec3 vHue;\n' + AT.replace('vAt = p.xy;', 'vAt = p.xy; vHue = hue;'); mat.fragmentShader = 'varying vec3 vHue;\n' + mat.fragmentShader;
    this.tape = new THREE.Mesh(geo, mat); this.tape.position.z = 0.93; this.tape.renderOrder = 2.6; this.tape.userData.staged = true; this.tape.frustumCulled = false; this.tape.visible = false;
    scene.add(this.tape);

    // the lamps on their wire
    const dk = M(PAL.STEEL[3]), shade = M(PAL.MACHINE), wire = M(PAL.DARK);
    this.lamps = [];
    for (let k = 0; k < L; k++) {
      const g = new THREE.Group(), glass = flat(WARM);
      add(g, 0.08, 1, 0.08, dk, 0, 0.62); add(g, 1.1, 0.16, 0.5, shade, 0, 0.12); add(g, 0.66, 0.24, 0.42, shade, 0, 0.28);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), glass); bulb.position.y = -0.04; g.add(bulb);
      const glow = buildLamp(THREE, { x: 0, y: -0.2, r: 2.6, colour: WARM, i: 0.34, z: 0.3 }); g.add(glow);
      g.position.set(lamp(k), 12.2, -0.62); scene.add(g);
      g.visible = !(level.def.events || []).some((e) => e.type === 'Indoors' && lamp(k) > e.c0 - 1 && lamp(k) < e.c1 + 2);       // a house has its own
      this.lamps.push({ g, glass, glow, b: def.dark ? 0 : 1 });
      for (const s of [-1, 1]) add(scene, LAMP / 2 + 0.05, 0.05, 0.05, wire, lamp(k) + s * LAMP / 4, 13.15, -0.62, s * 0.11);
    }

    // his own light, and the eyes
    this.beam = buildLamp(THREE, { x: 0, y: 0, r: 6.4, colour: '#ffcf8a', i: 0.01, z: -0.16 }); this.beam.visible = false; scene.add(this.beam);
    this.eyes = [];
    const pair = (size) => {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const e = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), flat('#fff6d8', { transparent: true, depthWrite: false })), p = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), flat('#15131c', { transparent: true, depthWrite: false }));
        e.position.x = p.position.x = s * 0.2; p.position.z = 0.01; e.renderOrder = 3; p.renderOrder = 3.1; g.add(e, p);
      }
      g.scale.setScalar(size); g.visible = false; scene.add(g); return g;
    };
    this.pair = pair;
    this.cones = (def.eyes || []).map((x) => {
      const g = new THREE.Group(), o = M(PAL.HAZARD).clone(), w = M(PAL.CLOUD, 'card').clone(), paint = [o, w];
      add(g, 0.95, 0.12, 0.7, o, 0, 0.06);
      for (const [r0, r1, h, y, m] of [[0.36, 0.27, 0.42, 0.33, o], [0.27, 0.2, 0.3, 0.69, w], [0.2, 0.09, 0.42, 1.05, o]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 16), m); c.position.y = y; g.add(c); }
      const e = pair(0.95); scene.remove(e); e.position.set(0, 0.74, 0.42); g.add(e);
      g.position.set(x, 4, -0.1); g.scale.setScalar(1.15); scene.add(g);
      return { g, e, x, hop: -1, seen: false, paint, hue: paint.map((m) => m.color.clone()), k: 1 };
    });
    scene.addEventListener('removed', () => this.restore());
  }

  // what the rest of the set was, so that it can be put back
  borrow(w) {
    this.set = [];
    const root = this.group.parent;
    for (const o of root?.children || []) {
      if (o.name === 'lamp') this.set.push({ o, x: o.position.x, i: o.userData.i0 ?? o.material.opacity, far: o.position.z < -10 });
      const f = o.userData.flood;
      if (f) o.traverse((m) => { const a = m.material; if (a && (a.blending === THREE.AdditiveBlending || a.emissiveIntensity === 1)) this.set.push({ a, x: f.x, i: a.blending === THREE.AdditiveBlending ? a.opacity : 1, f }); });
    }
    // and a real light on him, borrowed from the floodlights
    this.torch = { x: w.x, dir: 0.4, on: 0 }; this.stands = w.stage.floods; this.stands.push(this.torch);
    // belts and hoists run off the same wire
    const belt = this.level.beltAt.bind(this.level);
    this.level.beltAt = (x, y) => belt(x, y) * this.power(x);
    this.level.live = this.level.live.map((run) => () => run(this.clock));
    for (const h of w.site.hoists) { const up = h.update.bind(h); h.update = (dt, still) => up(dt * this.power(h.x), still); }
    this.robots = w.site.robots.filter((r) => !r.who).map((r) => ({ r, e: this.pair(1.05) }));
  }

  restore() {
    for (const s of this.set || []) this.dim(s, 1);
    this.set = [];
    const k = this.stands ? this.stands.indexOf(this.torch) : -1; if (k >= 0) this.stands.splice(k, 1);
  }

  dim(s, k) {
    if (s.f) { s.f.on = k; if (s.a.blending === THREE.AdditiveBlending) s.a.opacity = s.i * k; else s.a.emissiveIntensity = s.i * (0.12 + 0.88 * k); return; }
    s.o.material.opacity = s.i * k; if (s.o.userData.i0 !== undefined) s.o.userData.i0 = s.i * k;
    const halo = s.o.children[0]; if (halo) halo.visible = k > 0.5;
  }

  at(x) { const c = Math.max(0, Math.min(N - 1, x / CELL - 0.5)), i = Math.floor(c); return this.now[i] + (this.now[Math.min(N - 1, i + 1)] - this.now[i]) * (c - i); }
  power(x) { return Math.max(0, Math.min(1, (this.at(x) - 0.45) * 3)); }

  // ---- off, one after another, from behind him and past him
  off(w) {
    this.cut = true; this.queue = [];
    const from = Math.floor((w.x - 14) / LAMP);
    this.on.forEach((was, k) => { if (was) this.queue.push({ k, on: false, t: Math.max(0, k - from) * BEAT }); });
    w.audio.clank(); w.audio.warn(); w.scare();
  }

  // ---- and back, from where he is standing, outwards
  back(w, [x0, x1] = [0, 1e3]) {
    const mid = Math.floor(w.x / LAMP);
    this.queue = this.queue.filter((q) => lamp(q.k) < x0 || lamp(q.k) > x1);
    const c = this.chase;                              // the one the dark is halfway past turns round at once
    this.on.forEach((was, k) => { if (!was && lamp(k) >= x0 && lamp(k) <= x1) this.queue.push({ k, on: true, t: c && c.out[k] && c.x < lamp(k) + LAMP / 2 ? 0 : Math.abs(k - mid) * BEAT }); });
    this.chase = null;
  }

  // it starts just off the picture; what is further back is out already, unseen
  run(w, x1) {
    const x = w.x - 14, gone = this.on.map((on, k) => lamp(k) + LAMP / 2 < x + 2);
    gone.forEach((g, k) => { if (g) { this.on[k] = false; this.queue = this.queue.filter((q) => q.k !== k); } });
    this.chase = { x, to: x1, gone, out: [], gap: 0 };
  }

  // one bulb's worth, on the ground under it
  spot(x, k = 0.8) { for (const d of [-1, 0, 1]) { const c = Math.floor(x / CELL) + d; if (c >= 0 && c < N) this.spots.set(c, Math.max(this.spots.get(c) || 0, d ? k * 0.75 : k)); } }

  flip(k, on, w) {
    if (this.on[k] === on) return;
    this.on[k] = on; this.turns = (this.turns || 0) + 1;
    if (!on) for (let c = k * LAMP / CELL; c < (k + 1) * LAMP / CELL; c++) this.spots.delete(c);
    if (Math.abs(lamp(k) - w.x) > 20) return;
    if (on) { w.audio.bolt(4 + k % 6); w.audio.clank(); } else w.audio.thunk();
  }

  update(dt, w) {
    this.lay?.();
    if (!this.set) this.borrow(w);
    this.t += dt;
    if (!this.cut && this.def.cut !== null && w.x > this.def.cut) this.off(w);
    this.queue = this.queue.filter((q) => { if ((q.t -= dt) > 0) return true; this.flip(q.k, q.on, w); return false; });

    // THE DARK RUNS AFTER HIM: a lamp at a time, and never quite past him
    const c = this.chase;
    if (c) {
      c.x += (w.x - c.x > 5.5 ? 12.5 : 4.9) * dt;
      if (c.x > w.x - HEEL && Math.abs(w.vx) > 1) c.x = Math.max(c.x - 4.9 * dt, w.x - HEEL);
      if ((c.gap -= dt) <= 0) { const k = this.on.findIndex((on, n) => on && lamp(n) + 1 < c.x); if (k >= 0) { this.flip(k, false, w); c.out[k] = true; c.gap = BEAT; } }
      if (c.x > c.to) this.chase = null;
    }

    // ease every cell toward its lamp
    const pace = Math.min(1, dt * (w.reduced ? 1.6 : 6));
    let dark = 0;
    for (let i = 0; i < N; i++) {
      const k = Math.floor(i * CELL / LAMP), edge = this.chase;
      // in the chase the dark is an edge that rolls along, not a lamp's worth at a time
      const want = edge && !edge.gone[k] ? Math.max(0, Math.min(1, (i * CELL + 1 - edge.x) / 2.5)) * (this.on[k] || edge.out[k] ? 1 : 0) : Math.max(this.on[k] ? 1 : 0, this.spots.get(i) || 0);
      this.now[i] += (want - this.now[i]) * pace; if (Math.abs(want - this.now[i]) < 0.004) this.now[i] = want;
      dark = Math.max(dark, 1 - this.now[i]);
    }
    for (const q of this.sheets) q.visible = dark > 0.002;
    this.tape.visible = dark > 0.002;
    this.clock += dt * this.power(w.x + 2);
    this.lamps.forEach((l, k) => { l.b += ((this.on[k] ? 1 : 0) - l.b) * pace; l.glass.color.set(mix('#3a3a48', '#fff1c8', l.b)); l.glow.material.opacity = 0.34 * l.b; l.glow.visible = l.b > 0.01; });
    for (const s of this.set) this.dim(s, s.far ? 1 - 0.6 * dark : this.at(s.x));

    // the hole he carries about with him; the cab's is bigger and looks ahead
    const truck = w.exc?.lights && !w.exc.wet ? w.exc : null, cab = w.riding && w.exc && !truck, him = this.u.uHim.value, x = cab ? w.exc.x + 2.5 : w.x + Math.sign(w.vx) * Math.min(1, Math.abs(w.vx) / 5) * 0.9, k = Math.min(1, dt * 6);
    him.x += (x - him.x) * (Math.abs(x - him.x) > 12 ? 1 : k); him.y += ((cab ? 5.6 : w.y + 1.1) - him.y) * Math.min(1, dt * 9); him.z += ((cab ? 9 : 5.4) - him.z) * k;
    if (truck) { const l = truck.lamp(); this.u.uBeam.value.set(l.x, l.y, truck.aim, truck.on); }
    const here = 1 - this.at(w.x);
    this.beam.visible = here > 0.02; this.beam.material.opacity = 0.55 * here; this.beam.position.set(him.x, him.y, -0.16); this.beam.scale.setScalar(him.z / 5);
    this.torch.x = him.x - 1.2; this.torch.on = dark > 0.02 ? Math.max(0.85 * here, 0.7 * dark) : 0;      // on for as long as any lamp is out
    // no button hints while he is busy being in the dark, unless the machine is right there
    // (and none while the lamps are going, or while he is running)
    this.hush = !w.riding && (!!this.chase || this.queue.some((q) => !q.on) && !(w.exc && Math.abs(w.exc.x - w.x) < 4) || (this.def.dark || here > 0.5) && !(w.exc && Math.abs(w.exc.x - w.x) < 11));

    // eyes: they open in the dark, they follow him, and they blink
    const look = (e, ex, ey, open, near) => {
      e.visible = open > 0.03; if (!e.visible) return;
      const dx = Math.max(-1, Math.min(1, (w.x - ex) / 5)), dy = Math.max(-1, Math.min(1, (w.y + 1 - ey) / 4));
      const wink = (this.t * 0.31 + ex * 0.37) % 1 > 0.965 ? 0.1 : 1;
      e.children.forEach((m, n) => { m.material.opacity = open; if (n % 2) { m.position.x = (n === 1 ? -0.2 : 0.2) + dx * 0.07; m.position.y = dy * 0.06; } });
      e.scale.y = e.scale.x * wink * (near ? 1.15 : 1);
    };
    for (const { r, e } of this.robots) { const d = Math.abs(r.x - w.x); e.position.set(r.x, r.y + r.h * 0.62, 0.94); look(e, r.x, r.y + 0.5, r.dead ? 0 : (1 - this.at(r.x)) * Math.max(0, Math.min(1, (d - 2.6) / 1.4))); }
    for (const n of this.cones) {
      // in the light it is a cone. In the dark it is a pair of eyes, until he is next to it
      const near = Math.abs(n.x - w.x) < 2.6, d = 1 - this.at(n.x);
      look(n.e, n.x, 4.8, d, near);
      n.k += ((near ? 1 : 1 - 0.72 * d) - n.k) * Math.min(1, dt * 7); n.paint.forEach((m, i) => m.color.copy(n.hue[i]).multiplyScalar(n.k));
      if (near && d > 0.5 && !n.seen) { n.seen = true; n.hop = 0; w.audio.jump(); }           // it was only a cone, and it jumped too
      if (n.hop >= 0) { n.hop += dt; const u = Math.min(1, n.hop / 0.5); n.g.position.y = 4 + Math.sin(u * Math.PI) * (w.reduced ? 0.15 : 0.7); n.g.rotation.z = Math.sin(u * Math.PI * 2) * 0.12; if (u >= 1) n.hop = -1; }
    }
  }

  debug() { return { type: 'Lights', cut: this.cut, on: this.on.map((q) => (q ? 1 : 0)).join(''), turns: this.turns || 0, chase: !!this.chase, now: [...this.now].map((q) => +q.toFixed(2)), eyes: this.cones.filter((c) => c.seen).length }; }
}

// ---- jump on it ------------------------------------------------------------------
export class Button {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.x = def.c + 1; this.down = false; this.k = 0; this.t = 0;
    const g = this.group = new THREE.Group(), yel = M(PAL.MACHINE), ink = M(PAL.INK), dk = M(PAL.STEEL[3]);
    if (def.how) this.kind = BUTTONS[def.how](this, g); else {
    add(g, 2.3, 0.3, 1.6, yel, 0, 0.15);
    for (let n = 0; n < 5; n++) add(g, 0.2, 0.28, 0.04, ink, -0.92 + n * 0.46, 0.15, 0.81, -0.45);
    add(g, 1.75, 0.16, 1.3, dk, 0, 0.36);
    this.red = new THREE.MeshLambertMaterial({ color: '#f0392b', emissive: '#e02a1c', emissiveIntensity: 0.55 });
    const cap = this.cap = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.84, 0.62, 28), this.red); cap.position.y = 0.7; g.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 8, 28), flat('#ffb9a8')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.31; cap.add(rim); }
    // what it does, on a post: a bolt of lightning. And what to do with it.
    add(g, 0.12, 2.9, 0.12, yel, 1.5, 1.45, -0.5); const box = add(g, 1.05, 1.25, 0.22, dk, 1.5, 3, -0.5); add(g, 1.2, 0.12, 0.3, yel, 1.5, 3.66, -0.5); box.name = 'button:sign';
    const z = new THREE.Shape(); [[0.1, 0.46], [-0.26, -0.06], [-0.02, -0.06], [-0.1, -0.46], [0.26, 0.1], [0.02, 0.1]].forEach(([x, y], n) => (n ? z.lineTo(x, y) : z.moveTo(x, y)));
    this.zap = new THREE.Mesh(new THREE.ShapeGeometry(z), flat('#8d8a80')); this.zap.position.set(1.5, 3, -0.37); g.add(this.zap);
    this.arrow = arrowCard(1.0, '#ffffff', PAL.HAZARD); this.arrow.rotation.z = Math.PI; g.add(this.arrow);
    this.arrow.traverse((o) => { if (o.material?.emissive) o.material.emissiveIntensity = 0.9; });
    this.glow = buildLamp(THREE, { x: 0, y: 1, r: 2.4, colour: '#ff7a5c', i: 0.34, z: 1 }); g.add(this.glow);
    g.position.set(this.x, def.cy, 0); scene.add(g);
  }

  update(dt, w) {
    this.t += dt;
    const top = this.def.cy + 1;
    if (!this.down) {
      const beat = w.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(this.t * 3.2);
      this.arrow.position.set(0, 2.15 + beat * 0.35, 0.1); this.glow.material.opacity = 0.26 + beat * 0.14;
      const on = !w.riding && Math.abs(w.x - this.x) < 1 + w.hw && w.grounded && Math.abs(w.y - top) < 0.12;
      // sailed clean over it? Then it goes down by itself: nothing here is a lock
      if (!on && Math.max(w.x, w.other ? w.other.x : -1e9) < this.x + 3.2) return;
      this.down = true; this.t = 0; this.level.clearRow(this.def.c, this.def.c + 1, this.def.cy);
      if (on) w.player.bounce();
      if (this.kind) this.kind.ding(w.audio, this.def.c); else w.audio.stomp(); w.audio.thunk(); w.shake(1.1); w.magic.nudge(this.x, 9, 1); w.paper(this.x, top + 0.6, 60, 0.9);
      const l = w.site.events.find((e) => e instanceof Lights);
      l?.back(w, this.def.to); if (this.def.chase) l?.run(w, this.def.to[1]);
      this.zap.material.color.set('#ffd23c'); this.arrow.visible = false; this.red.emissiveIntensity = 0.18;
    }
    this.k += (1 - this.k) * Math.min(1, dt * 14);
    if (this.kind) this.kind.step(this.k, dt, w.reduced); else { this.cap.scale.y = 1 - this.k * 0.72; this.cap.position.y = 0.7 - this.k * 0.2; }
    this.glow.material.opacity = 0.3 * Math.max(0, 1 - this.t * 1.5);
  }

  debug() { return { type: 'Button', down: this.down, x: this.x }; }
}

// ---- he lights them himself ----------------------------------------------------------
const PAINT = ['#ffd23c', '#ff6b4a', '#7fe0c8', '#fff0c0', '#ff9ec0'];
const STAR = (() => { const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? 0.4 : 1; p.push([Math.sin(a) * d, Math.cos(a) * d]); } return p; })();
export class Bulbs {
  constructor(scene, level, def) {
    this.def = def; this.list = []; this.lit = 0; this.done = false; this.gap = 0;
    const s = def.sign, wire = M(PAL.DARK), post = M(PAL.MACHINE);
    const put = (x, y, z, r, c) => {
      const g = new THREE.Group(), glass = flat('#4b4a58'), b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), glass); b.scale.y = 1.15; g.add(b);
      add(g, r * 0.9, r * 0.8, r * 0.9, wire, 0, r * 1.25);
      const glow = buildLamp(THREE, { x: 0, y: 0, r: r * 6.5, colour: c, i: 0.3, z: 0.1 }); glow.visible = false; g.add(glow);
      g.position.set(x, y, z); scene.add(g); this.list.push({ g, glass, glow, x, c, k: 0, on: false });
    };
    if (s) {
      const back = new THREE.Shape(); STAR.forEach(([x, y], n) => (n ? back.lineTo(x * s.r * 1.14, y * s.r * 1.14) : back.moveTo(x * s.r * 1.14, y * s.r * 1.14)));
      const card = new THREE.Mesh(new THREE.ExtrudeGeometry(back, { depth: 0.16, bevelEnabled: false }), this.card = new THREE.MeshLambertMaterial({ color: '#6d5320', emissive: '#ffb81c', emissiveIntensity: 0.05 }));
      card.position.set(s.x, s.y, -0.75); scene.add(card);
      for (const d of [-1, 1]) add(scene, 0.16, s.y - 4, 0.16, post, s.x + d * s.r * 0.38, 4 + (s.y - 4) / 2, -0.85);
      const n = 4;
      STAR.forEach(([x, y], i) => { const [u, v] = STAR[(i + 1) % 8]; for (let q = 0; q < n; q++) put(s.x + (x + (u - x) * q / n) * s.r, s.y + (y + (v - y) * q / n) * s.r, -0.45, 0.15, '#fff0c0'); });
    } else if (def.how) this.kind = this.list = STRINGS[def.how](scene, def, level);      // js/night-kinds.js
    else {
      const w = def.c1 - def.c0, n = Math.max(3, Math.round(w / 1.6)), y = (x) => def.y - Math.sin(((x - def.c0) / w * 2 % 1) * Math.PI) * 0.55;
      for (let q = 0; q <= n; q++) { const x = def.c0 + q * w / n; put(x, y(x) - 0.3, -0.05, 0.2, PAINT[q % 5]); }
      for (let q = 0; q < n * 2; q++) { const x = def.c0 + q * w / n / 2, u = x + w / n / 2, d = y(u) - y(x); add(scene, Math.hypot(u - x, d) + 0.03, 0.05, 0.05, wire, (x + u) / 2, (y(x) + y(u)) / 2 + 0.03, -0.05, Math.atan2(d, u - x)); }
      for (const x of [def.c0, def.c0 + w / 2, def.c1]) add(scene, 0.14, def.y - 4 + 0.2, 0.14, post, x, 4 + (def.y - 4) / 2, -0.5);
    }
  }

  update(dt, w) {
    this.gap -= dt;
    const l = w.site.events.find((e) => e instanceof Lights), b = this.list[this.lit];
    if (b && this.gap <= 0 && (this.def.sign ? w.site.wall?.cleared || w.x > this.def.at : w.x > b.x - 0.5 && w.y > (this.def.up || 0))) {
      b.on = true; b.pop = 1; this.gap = this.def.sign ? 0.07 : 0.09;
      if (!this.def.sign || this.lit % 3 === 0) w.audio.bolt(this.def.sign ? this.lit / 3 : this.lit);
      if (!this.def.sign) l?.spot(b.x, 0.85);
      if (++this.lit === this.list.length) {
        this.done = true; w.paper(b.x, this.def.sign ? this.def.sign.y : this.def.y, 90, 1.1);
        if (this.def.to) { l?.back(w, this.def.to); w.audio.clank(); }
        if (this.def.sign) { w.audio.friend(); w.shake(0.8); }
      }
    }
    if (this.kind) for (const q of this.list) q.step(dt, w);
    else for (const q of this.list) {
      if (!q.on || q.k >= 1 && q.pop <= 0) continue;
      q.k = Math.min(1, q.k + dt * (w.reduced ? 2 : 6)); q.pop = Math.max(0, q.pop - dt * 3);
      q.glass.color.set(mix('#4b4a58', q.c, q.k)); q.glow.visible = true; q.glow.material.opacity = 0.34 * q.k; q.g.scale.setScalar(1 + (w.reduced ? 0 : Math.sin(q.pop * Math.PI) * 0.5));
    }
    if (this.card) { const k = this.lit / this.list.length; this.card.emissiveIntensity += (0.05 + k * 0.75 - this.card.emissiveIntensity) * Math.min(1, dt * 3); this.card.color.set(mix('#6d5320', '#ffc21a', k)); }
  }

  debug() { return { type: 'Bulbs', lit: this.lit, of: this.list.length, sign: !!this.def.sign }; }
}

// ---- the ones who are asleep ------------------------------------------------------------
// A flower a head: shut and hanging in the dark, wide open and something to stand
// on once the floodlight has been on it for about half a second.
const NEED = 0.45, EYE = PAL.INK;
export class Garden {
  constructor(scene, level, def) {
    this.level = level; this.def = def; this.t = 0;
    const green = M(PAL.GREEN_DK, 'card'), lime = M(PAL.GREEN, 'felt'), pot = M(PAL.HAZARD), rim = M(mix(PAL.HAZARD, PAL.CLOUD, 0.25)), ink = flat(EYE);
    this.list = def.heads.map(([c, top], i) => {
      if (def.how) { const f = BEDS[def.how](scene, c + 1, def.foot, top - def.foot, i); return { c, top, x: c + 1, tall: top - def.foot, k: 0, v: 0, up: 0, awake: false, ...f }; }      // js/night-kinds.js
      const x = c + 1, tall = top - def.foot, g = new THREE.Group(); g.position.set(x, def.foot, -0.35); scene.add(g);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.46, 0.8, 18), pot); p.position.y = 0.4; g.add(p);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 18), rim); r.position.y = 0.8; g.add(r);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 1, 10), green); stem.geometry.translate(0, 0.5, 0); stem.position.y = 0.75; g.add(stem);
      const leaves = [-1, 1].map((s) => { const l = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), lime); m.scale.set(1.25, 0.16, 0.6); m.position.x = s * 0.5; l.add(m); l.rotation.z = s * 0.35; g.add(l); return { l, s }; });
      // the head: a cup with a face on it, and the petals round the top
      const head = new THREE.Group(); g.add(head);
      const hue = PAINT[(i * 2 + 1) % 5], petal = M(hue, 'felt'), back = M(mix(hue, PAL.INK, 0.28), 'card'), gold = M(PAL.MACHINE, 'felt');
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), gold); cup.scale.set(1.12, 1.15, 1); head.add(cup);
      const top_ = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.69, 0.16, 24), gold); top_.position.y = -0.02; head.add(top_);
      const petals = [];
      for (let k = 0; k < 9; k++) {
        const a = new THREE.Group(), b = new THREE.Group(); a.rotation.y = k * Math.PI * 2 / 9; a.add(b); b.position.x = 0.6; b.position.y = -0.03;
        for (const [m, y, q] of [[petal, 0, 1], [back, -0.05, 1.1]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), m); f.scale.set(1.15 * q, 0.13, 0.72 * q); f.position.set(0.42, y, 0); b.add(f); }
        head.add(a); petals.push(b);
      }
      const eyes = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.CircleGeometry(0.085, 14), ink); e.position.set(s * 0.2, -0.27, 0.6); head.add(e); return e; });
      const grin = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 14, Math.PI), ink); grin.rotation.z = Math.PI; grin.position.set(0, -0.4, 0.55); head.add(grin);
      return { c, top, x, tall, g, stem, leaves, head, petals, eyes, grin, k: 0, v: 0, up: 0, awake: false, bow: i % 2 ? 1 : -1 };
    });
    for (const f of this.list) this.lay(f);
  }

  /** The next one that is still asleep, and where its head hangs. */
  next() { const f = this.list.find((q) => !q.awake); return f ? this.bud(f) : null; }
  bud(f) { return { x: f.x - 0.35, y: this.def.foot + this.height(f, 0) - 0.3 }; }
  height(f, up) { return f.tall * (0.62 + 0.38 * up); }

  lay(f) {
    if (f.show) { f.show(f, this.height(f, f.up), this.t); return; }
    const u = f.up, o = Math.max(0, Math.min(1, u)), y = this.height(f, u), still = 1 - o;
    f.stem.scale.y = Math.max(0.1, y - 0.75 - 0.55 * o - 0.1); f.head.position.set(-0.42 * still, y - 0.08 * o, 0.1);
    f.head.rotation.z = still * (1.15 + Math.sin(this.t * 1.5 + f.x) * 0.05) - f.k * 0.5 * still;       // it lifts its head as the light warms it
    for (const { l, s } of f.leaves) { l.position.y = 0.75 + (y - 0.75) * 0.45; l.rotation.z = s * (0.35 - 0.9 * still); }
    for (const p of f.petals) p.rotation.z = still * 1.35 + 0.06;
    for (const e of f.eyes) e.scale.y = f.awake ? ((this.t * 0.35 + f.x) % 1 > 0.96 ? 0.15 : 1) : 0.16;
    f.grin.scale.setScalar(0.5 + o * 0.5);
  }

  update(dt, w) {
    this.t += dt;
    const truck = w.exc?.lights && !w.exc.wet ? w.exc : null;
    if (truck) truck.want = this.next();
    this.list.forEach((f, i) => {
      if (!f.awake) {
        const b = this.bud(f), lit = truck && w.riding ? truck.lights(b.x, b.y) : 0;
        f.k = Math.max(0, Math.min(1, f.k + (lit > 0.15 ? dt / NEED : -dt * 0.7)));
        if (f.k >= 1) {
          f.awake = true; truck?.kit?.woke?.(f); f.v = w.reduced ? 0 : 3; for (let cy = this.def.climb ? this.def.foot : f.top - 1; cy < f.top; cy++) this.level.fillRow(f.c, f.c + 1, cy, this.def.climb ? 'L' : 'G');
          w.audio.bolt(3 + i * 3); w.audio.friend(); w.shake(0.5); w.paper(f.x, f.top, 70, 1);
        }
      } else if (f.up !== 1 || f.v) {
        if (w.reduced) f.up = Math.min(1, f.up + dt * 3);
        else { f.v += ((1 - f.up) * 130 - f.v * 13) * dt; f.up += f.v * dt; if (Math.abs(f.v) < 0.02 && Math.abs(1 - f.up) < 0.004) { f.up = 1; f.v = 0; } }
      }
      if (f.awake) {
        w.site.events.find((e) => e instanceof Lights)?.spot(f.x, 0.9);
        // it gives a little when he lands on it
        const on = !w.riding && w.grounded && Math.abs(w.x - f.x) < 1.3 && Math.abs(w.y - f.top) < 0.15;
        if (on && !f.on && !w.reduced) { f.v = -1.1; w.audio.land(); } f.on = on;
      }
      this.lay(f);
    });
  }

  debug() { return { type: 'Garden', awake: this.list.filter((f) => f.awake).length, of: this.list.length }; }
}

export const WORLD4 = { Lights, Button, Bulbs, Garden };
