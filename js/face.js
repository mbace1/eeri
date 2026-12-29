// EERI: faces. Eeri and Ade are models with a face painted on, and it was the same small smile
// whatever happened to them. This draws a living one in the same place and the same style: eyes
// that look at things, lids, a mouth that opens, brows, warm cheeks.
//
//   · it is drawn by formula on the model's own skin, in the pose he was modelled in, so it is
//     sharp at any size and goes wherever his head goes
//   · a FACE is a short list of numbers a person can read, like the poses in acting.js, and every
//     number chases it on a spring. There is no cut from one face to the next
//   · nobody has to ask for one. It comes from what acting.js already knows is happening to him.
//     `kid.feel('wow', 1)` is for the moments it cannot know
import * as THREE from 'three';

const { sin, max, min, abs, exp } = Math, clamp = (v, lo = 0, hi = 1) => max(lo, min(hi, v));
const lin = (r, g, b) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

// where each face is, in parts of how tall the child is (measured off the models), and the skin round it
const WHO = {
  eeri: { eyes: [-0.078, 0.0765, 0.705], r: 0.0335, was: 0.030, pupil: [0.72, 0.86], mouth: [0, 0.6475], w: 0.024, wasW: 0.019, brow: [1.3, 0.0062], skin: [lin(240, 200, 173), lin(241, 201, 172), lin(242, 200, 170)], ink: lin(70, 36, 22), hair: lin(96, 40, 16), glow: lin(243, 138, 120) },
  ade: { eyes: [-0.0898, 0.0885, 0.691], r: 0.0365, was: 0.036, pupil: [0.78, 0.84], mouth: [0, 0.622], w: 0.0275, wasW: 0.027, brow: [1.42, 0.0062], skin: [lin(165, 105, 67), lin(166, 105, 68), lin(159, 101, 64)], ink: lin(62, 28, 22), hair: lin(44, 30, 26), glow: lin(196, 86, 66) },
};

//   open  0 shut, 1 as he always was, over 1 wide     bend  shut eyes: 1 laughing, -1 asleep
//   slant lids: 1 cross, -1 worried    x  1 screwed up tight    pup  how big the black is
//   smile 1 up, -1 down    jaw  how far open    wide  how wide a mouth    teeth    wob  a wobbly lip
//   brow  up or down       glow  cheeks
const NAMES = ['open', 'bend', 'slant', 'x', 'pup', 'smile', 'jaw', 'wide', 'teeth', 'wob', 'brow', 'glow'], N = NAMES.length;
const F = (o) => ({ open: 1, bend: 1, slant: 0, x: 0, pup: 1, smile: 0.8, jaw: 0, wide: 1, teeth: 0, wob: 0, brow: 0, glow: 0.25, ...o });
export const FACES = {
  calm: F({}),
  smile: F({ smile: 1.1, wide: 1.25, brow: 0.15, glow: 0.5 }),
  grin: F({ smile: 1, jaw: 0.95, wide: 1.6, teeth: 0.35, brow: 0.3, glow: 0.6 }),
  laugh: F({ open: 0, bend: 1, smile: 1, jaw: 1.25, wide: 1.7, teeth: 0.3, brow: 0.5, glow: 1 }),
  happy: F({ open: 0, bend: 1, smile: 1.2, wide: 1.4, brow: 0.35, glow: 0.9 }),
  wow: F({ open: 1.18, pup: 1.12, smile: -0.35, jaw: 1.6, wide: 0.8, brow: 0.8, glow: 0.4 }),
  scared: F({ open: 1.2, slant: -0.7, pup: 0.62, smile: -0.9, jaw: 0.6, wide: 1.5, teeth: 0.9, wob: 1, brow: 0.6, glow: 0 }),
  worried: F({ open: 1.02, slant: -0.65, pup: 0.9, smile: -0.7, wide: 0.9, brow: 0.45, glow: 0 }),
  ouch: F({ open: 0, x: 1, smile: -0.7, jaw: 1.0, wide: 1.5, teeth: 0.5, brow: -0.3, glow: 0.5 }),
  strain: F({ open: 0.5, slant: 0.5, pup: 0.9, smile: -0.25, jaw: 0.5, wide: 1.5, teeth: 1, brow: -0.35, glow: 0.9 }),
  heave: F({ open: 0, x: 1, smile: -0.2, jaw: 0.5, wide: 1.5, teeth: 1, brow: -0.35, glow: 1 }),
  keen: F({ open: 0.8, slant: 0.42, smile: 0.7, wide: 1.1, brow: -0.1, glow: 0.3 }),
  oo: F({ open: 1.08, smile: -0.2, jaw: 1.1, wide: 0.55, brow: 0.5 }),
  yawn: F({ open: 0, bend: -0.6, smile: -0.4, jaw: 1.7, wide: 0.85, brow: 0.7, glow: 0.4 }),
  sleepy: F({ open: 0.42, smile: 0.35, wide: 0.8, brow: 0.1 }),
  asleep: F({ open: 0, bend: -0.8, smile: 0.3, jaw: 0.25, wide: 0.45, glow: 0.7 }),
  dizzy: F({ open: 0.7, slant: -0.4, pup: 0.7, smile: -0.4, wide: 1.1, wob: 0.8, brow: 0.3 }),
};
// the face that goes with each act in acting.js
const ACTED = { treasure: 'laugh', toss: 'keen', fist: 'grin', horn: 'laugh', wave: 'grin', stretch: 'yawn', peek: 'keen', kick: 'smile', hops: 'grin', poke: 'oo', cap: 'smile', shake: 'dizzy', start: 'wow', five: 'grin', cheer: 'laugh', gasp: 'scared', dance: 'happy', scoop: 'keen' };

const GLSL = `
varying vec3 vFace;
uniform vec4 uEyeA;            // left x, right x, y, how big
uniform vec4 uEyeB;            // pupil w, pupil h, look x, look y
uniform vec4 uLid;             // open, bend, slant, screwed up
uniform vec4 uMouthA;          // x, y, half width, how thick a line
uniform vec4 uMouthB;          // smile, jaw, teeth, wobble
uniform vec4 uBrow;            // how high, how thick, cheeks, pupil
uniform vec2 uWas;             // the painted eye and mouth underneath
uniform vec3 uSkinL, uSkinR, uSkinM, uInk, uHair, uGlow;
float fEdge(float d) { float w = max(fwidth(d), 1e-5) * 0.75; return 1.0 - smoothstep(-w, w, d); }
vec3 faceEye(vec3 col, vec2 p, vec2 c, float side, vec3 skin) {
  float r = uEyeA.w; vec2 q = (p - c) / r;
  // the painted eye goes, and the skin round it is there instead
  col = mix(col, skin, 1.0 - smoothstep(uWas.x * 1.2, uWas.x * 1.36, length(p - c)));
  if (uLid.w > 0.5) {                                   // screwed up: > <
    vec2 k = vec2(q.x * side + 0.55, abs(q.y)); float d = abs(k.y - max(0.0, k.x) * 0.55) * 0.876;
    d = max(d - 0.15, max(-k.x - 0.12, k.x - 1.25)); return mix(col, uInk, fEdge(d * r));
  }
  float o = clamp(uLid.x, 0.0, 1.0), big = max(1.0, uLid.x), line = uLid.y * (0.34 - 0.62 * q.x * q.x);
  float up = mix(line, 1.12, o) - uLid.z * q.x * -side * 0.62 * (1.0 - 0.15 * o) - abs(uLid.z) * 0.26, low = mix(line, -1.12, sqrt(o));
  float ball = length(q) - big, seen = max(ball, max(q.y - up, low - q.y));
  if (o > 0.04) {
    col = mix(col, vec3(0.95), fEdge(seen * r));
    vec2 l = uEyeB.zw, u = q - l; float pup = length(u / (uEyeB.xy * uBrow.w)) - 1.0;
    float a = fEdge(max(seen, pup * uEyeB.x) * r); col = mix(col, vec3(0.008), a);
    col = mix(col, vec3(1.0), a * fEdge((length(u - vec2(0.24, 0.34) * uBrow.w) - 0.2) * r));
    col = mix(col, vec3(0.75), a * fEdge((length(u + vec2(0.26, 0.36) * uBrow.w) - 0.09) * r));
  }
  // the lid's own line, once it has come down far enough to be a lid
  float lid = abs(q.y - up) - 0.13 * (1.0 - 0.35 * q.x * q.x), ends = abs(q.x) - mix(1.0, sqrt(max(0.0, 1.0 - min(up * up, 1.0))) + 0.08, o);
  float drawn = max(1.0 - smoothstep(0.0, 0.25, o), smoothstep(0.02, 0.3, abs(uLid.z)) + (1.0 - smoothstep(0.82, 0.95, o)));
  return mix(col, uInk, clamp(drawn, 0.0, 1.0) * fEdge(max(lid, ends) * r));
}
vec3 faceOn(vec3 col, vec3 v) {
  if (v.z < 0.03 || abs(v.x) > 0.175 || v.y < 0.57 || v.y > 0.79) return col;
  vec2 p = v.xy; vec3 was = col;
  float bare = 1.0 - smoothstep(0.09, 0.2, distance(col / max(0.02, max(col.r, max(col.g, col.b))), uSkinM / max(uSkinM.r, max(uSkinM.g, uSkinM.b))));
  // cheeks
  for (int i = 0; i < 2; i++) { vec2 c = vec2((i == 0 ? uEyeA.x : uEyeA.y) * 1.3, uMouthA.y + 0.014); col = mix(col, uGlow, bare * 0.55 * uBrow.z * (1.0 - smoothstep(0.006, 0.03, length((p - c) * vec2(0.85, 1.0))))); }
  // the painted mouth goes
  vec2 m = p - uMouthA.xy; col = mix(col, uSkinM, 1.0 - smoothstep(0.75, 1.0, length(m / vec2(uWas.y * 1.55, uWas.y * 0.75 + 0.008))));
  float W = uMouthA.z, T = uMouthA.w, t = m.x / W, k = clamp(t, -1.0, 1.0), arc = sqrt(max(0.0, 1.0 - k * k));
  float wave = uMouthB.w * sin(m.x * 300.0) * 0.0026, mid = uMouthB.x * W * 0.42, top = mid * (k * k - 0.5) + wave + uMouthB.y * W * 0.16 * arc * (1.0 - max(0.0, uMouthB.x)), bot = top - uMouthB.y * W * 0.95 * pow(arc, 0.8);
  float inside = max(max(m.y - top, bot - m.y), abs(m.x) - W);
  if (uMouthB.y > 0.03) {
    float a = fEdge(inside); vec3 in_ = vec3(0.16, 0.012, 0.016);
    in_ = mix(in_, vec3(0.72, 0.14, 0.15), fEdge(length((m - vec2(0.0, bot * 0.72 + top * 0.28 - W * 0.42)) / vec2(1.0, 0.8)) - W * 0.52));
    float tooth = (top - m.y) - (top - bot) * uMouthB.z; in_ = mix(in_, vec3(0.94), step(0.01, uMouthB.z) * fEdge(tooth));
    if (uMouthB.z > 0.8) in_ = mix(in_, vec3(0.3, 0.1, 0.1), fEdge(abs(m.y - (top + bot) * 0.5) - T * 0.28));
    col = mix(col, in_, a);
  }
  vec2 end = vec2(max(0.0, abs(m.x) - W), 0.0); float lip = min(abs(m.y - top), uMouthB.y > 0.03 ? abs(m.y - bot) : 9.0);
  col = mix(col, uInk, fEdge(length(vec2(lip, end.x)) - T));
  col = faceEye(col, p, vec2(uEyeA.x, uEyeA.z), -1.0, uSkinL); col = faceEye(col, p, vec2(uEyeA.y, uEyeA.z), 1.0, uSkinR);
  // brows, on skin only: his cap and her hair are in front of them
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1.0 : 1.0; vec2 b = p - vec2(i == 0 ? uEyeA.x : uEyeA.y, uEyeA.z + uEyeA.w * uBrow.x); float r = uEyeA.w, x = b.x * s / r;
    float y = r * (0.1 - 0.24 * x * x) + uLid.z * r * 0.42 * x; float d = max(abs(b.y - y) - uBrow.y * (0.62 - 0.25 * x), (abs(x) - 0.72) * r);
    col = mix(col, uHair, bare * fEdge(d));
  }
  return col;
}
`;

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), v = V(), v2 = V(), q = Q(), Z1 = new THREE.Vector3(0, 0, 1);
export class Face {
  constructor(root, who = 'eeri', still = false) {
    const W = this.W = WHO[who] || WHO.eeri, u = this.u = {
      uEyeA: { value: new THREE.Vector4(W.eyes[0], W.eyes[1], W.eyes[2], W.r) }, uEyeB: { value: new THREE.Vector4(...W.pupil, 0, 0) }, uLid: { value: new THREE.Vector4(1, 1, 0, 0) },
      uMouthA: { value: new THREE.Vector4(...W.mouth, W.w, 0.0021) }, uMouthB: { value: new THREE.Vector4(0.8, 0, 0, 0) }, uBrow: { value: new THREE.Vector4(W.brow[0], W.brow[1], 0.25, 1) }, uWas: { value: new THREE.Vector2(W.was, W.wasW) },
      uSkinL: { value: W.skin[0] }, uSkinR: { value: W.skin[1] }, uSkinM: { value: W.skin[2] }, uInk: { value: W.ink }, uHair: { value: W.hair }, uGlow: { value: W.glow },
    };
    root.traverse((o) => {
      if (o.isBone && o.name === 'Head') this.head = o;
      if (!o.isSkinnedMesh || o.userData.__outline || !o.material || Array.isArray(o.material)) return;
      o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, h = 1 / max(1e-6, b.max.y - b.min.y), m = o.material, was = m.onBeforeCompile, key = m.customProgramCacheKey(), f = (n) => Number(n).toFixed(6);
      m.onBeforeCompile = (sh, r) => {
        was?.call(m, sh, r); Object.assign(sh.uniforms, u);
        sh.vertexShader = 'varying vec3 vFace;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n\tvFace = vec3(position.x, position.y - (${f(b.min.y)}), position.z) * ${f(h)};`);
        // straight on to the skin, so mud and light go over it as they do over him
        sh.fragmentShader = `${GLSL}\n` + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb = faceOn(diffuseColor.rgb, vFace);');
      };
      m.customProgramCacheKey = () => `${key}|face|${who}`; m.needsUpdate = true;
    });
    this.rest = Q(); if (this.head) { root.updateWorldMatrix(true, true); this.head.getWorldQuaternion(this.rest); root.getWorldQuaternion(q); this.rest.premultiply(q.invert()).invert(); }
    this.still = still; this.x = Float32Array.from(NAMES, (n) => FACES.calm[n]); this.v = new Float32Array(N); this.lx = this.ly = 0; this.t = 0; this.next = 1.5; this.shut = 0; this.name = 'calm'; this.said = null; this.gaze = null; this.glance = 0;
  }

  /** A face for a moment, over whatever he would be wearing. A stronger one is not cut short by a weaker. */
  feel(name, secs = 0.8, rank = 1) { if (FACES[name] && (!this.said || this.said.until < this.t || rank >= this.said.rank)) this.said = { name, until: this.t + secs, rank }; }
  /** Something for him to look at, for a moment. */
  see(x, y, z = 0, secs = 1) { this.gaze = { x, y, z, until: this.t + secs }; }

  /** What his face does about what is happening to him. `A` is his actor (acting.js). */
  choose(A, state, at, speed) {
    if (A.hurtT > 0) return 'ouch';
    const s = this.said; if (s && s.until > this.t) return s.name;
    if (A.act && ACTED[A.act.name]) return ACTED[A.act.name];
    if (at.party) return 'laugh';
    if (state === 'air' || state === 'dismount') { if (A.fallT > 0.25) return 'scared'; const vy = at.vy ?? 0; return A.flip || vy > 13 ? 'laugh' : vy > 3 ? 'grin' : vy < -6 ? 'oo' : 'smile'; }
    if (state === 'hang') return 'laugh';
    if (state === 'mount') return 'grin';
    if (state === 'ride') return abs(at.vx ?? 0) > 6 ? 'laugh' : (at.lever ?? 0) ? 'keen' : abs(at.drive ?? 0) > 0.1 ? 'grin' : 'smile';
    if (state === 'climb') return 'keen';
    if (at.duck) return 'worried';
    if (at.blocked) return sin(this.t * 4) > 0 ? 'heave' : 'strain';
    const down = A.now - (A.landedAt ?? -9); if (down < 0.22 && A.hard > 13) return 'heave';
    if (state === 'run') { const vx = at.vx ?? 0; if (vx * (at.ax || 0) < -1) return 'strain'; if (!at.ax && speed > 2) return 'oo'; return A.joy > 1.5 ? 'laugh' : speed > 4.5 ? 'grin' : 'smile'; }
    if (at.scare) return 'scared'; if (at.edge) return A.since % 4.2 < 1.5 ? 'scared' : 'oo';
    if (A.asleep) return 'asleep'; if (A.still4 > 16) return 'sleepy';
    return this.mood || (at.look ? 'smile' : 'calm');
  }

  update(dt, A, state, at = {}, speed = 0) {
    dt = clamp(dt, 0, 0.1); this.t += dt; const name = this.name = this.choose(A, state, at, speed), to = FACES[name], w = name === 'ouch' || name === 'wow' || name === 'scared' || name === 'heave' ? 34 : 22;
    for (let left = dt; left > 1e-5; left -= 1 / 120) { const h = min(left, 1 / 120); for (let i = 0; i < N; i++) { this.v[i] = (this.v[i] + w * w * (to[NAMES[i]] - this.x[i]) * h) / (1 + 2 * 0.62 * w * h + w * w * h * h); this.x[i] += this.v[i] * h; } }
    // a blink: often one, now and then two. With reduced motion as well: a stare is not calmer
    if (this.t > this.next) { this.shut = 0.13; this.next = this.t + (Math.random() < 0.2 ? 0.28 : 2 + Math.random() * 3); }
    this.shut = max(0, this.shut - dt); const lids = this.shut > 0 ? 1 - sin(this.shut / 0.13 * Math.PI) : 1;
    // where he looks: what he has been told to see, then what matters near him, then where he is going, and now and then at whoever is playing
    let gx = 0, gy = 0; const g = this.gaze && this.gaze.until > this.t ? this.gaze : at.look && state !== 'climb' ? { x: at.look.x, y: at.look.y, z: at.look.z ?? 0 } : null;
    if (this.head) {
      this.head.getWorldPosition(v); const going = state === 'run' || state === 'air' || (state === 'ride' && at.drive);
      if (g) v2.set(g.x - v.x, g.y - v.y, (g.z ?? 0) - v.z + 0.6); else if (going) v2.set(at.face ?? 1, state === 'air' ? clamp((at.vy ?? 0) / 12, -0.8, 0.7) : 0, 0.5); else if (this.t % 7 < 3.2) v2.set(0, 0.05, 1); else v2.set((at.face ?? 1) * 0.7 * sin(this.t * 0.55), 0.12 * sin(this.t * 0.9), 0.8);
      v2.normalize(); this.head.getWorldQuaternion(q).multiply(this.rest).invert(); v2.applyQuaternion(q); const side = v2.z < 0.2 ? 0.2 : v2.z; gx = clamp(v2.x / side * 0.34, -0.3, 0.3); gy = clamp(v2.y / side * 0.34, -0.22, 0.24);
    }
    const e = 1 - exp(-16 * dt); this.lx += (gx - this.lx) * e; this.ly += (gy - this.ly) * e;
    this.draw(lids);
  }

  g(n) { return this.x[NAMES.indexOf(n)]; }
  draw(lids = 1) {
    const u = this.u, W = this.W, G = (n) => this.g(n);
    u.uLid.value.set(clamp(G('open'), 0, 1.25) * lids, G('bend'), G('slant'), G('x')); u.uEyeB.value.set(W.pupil[0], W.pupil[1], this.lx, this.ly); u.uMouthA.value.z = W.w * max(0.25, G('wide'));
    u.uMouthB.value.set(G('smile'), max(0, G('jaw')), clamp(G('teeth')), G('wob')); u.uBrow.value.set(W.brow[0] + G('brow') * 0.34, W.brow[1], clamp(G('glow')), max(0.4, G('pup')));
  }
}
