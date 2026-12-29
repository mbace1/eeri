// EERI: THE WIND. "Make each world feel like a living handcrafted diorama" (owner,
// 2026-12-29). The set is some hundreds of painted things on a handful of sheets, and not
// one of them moved: a tree was as still as the wall beside it. Now air goes through it.
//
//   · every now and then a GUST comes in at the left and goes out at the right. What it
//     passes bends over and comes back, one thing after another, so it can be seen coming
//   · between gusts everything leafy stirs a little
//   · what grows beside the path leans the way he runs, as he goes by
//
// Only what is SOFT bends. Nobody had to list it: each sheet is asked where it is green
// (`softMap`), and the walls, pipes and girders between the leaves stay as straight as they
// were painted (owner, 2026-12-27: "too much movement when shaking buildings"). The shadows
// are drawn from the same corners, so they bend too.
//
// It is one sum in the vertex shader. A thousand leaves cost what none did.
import * as THREE from 'three';

const { sin, exp, abs, min, max, round, floor } = Math;
export const AIR = { uAir: { value: new THREE.Vector4(0, -99, 0, 0) }, uFoot: { value: new THREE.Vector3(-99, 0, 0) } };
const WIDE = 5.5;                                      // half a gust, in tiles

// `aSoft` is how far this corner goes in a full gust (tiles); a sheet without it stands still
const GLSL = `attribute float aSoft; uniform vec4 uAir; uniform vec3 uFoot;
vec3 blown( vec3 p, mat4 place ) {
  if ( aSoft <= 0.0 || uAir.w <= 0.0 ) return p;
  vec3 at = ( place * vec4( p, 1.0 ) ).xyz; float t = uAir.x, d = ( at.x - uAir.y ) / ${WIDE.toFixed(1)}, g = uAir.z * exp( - d * d );
  float w = 0.16 * sin( t * 1.15 + at.x * 0.45 ) + 0.09 * sin( t * 2.3 + at.x * 1.6 + at.y * 0.7 ) + g * ( 0.9 + 0.22 * sin( t * 8.5 + at.x * 2.4 + at.y * 1.7 ) );
  float n = ( at.x - uFoot.x ) / 1.3, m = ( at.y - uFoot.y ) / 3.2; w += uFoot.z * exp( - n * n - m * m ) * step( -4.6, at.z );
  p.x += aSoft * w * sign( place[0][0] ); p.y -= aSoft * abs( w ) * 0.16; return p;
}\n`;
/** Let the wind into a material: call it from its onBeforeCompile. */
export function blow(sh) {
  Object.assign(sh.uniforms, AIR);
  sh.vertexShader = GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = blown( transformed, modelMatrix );');
}

/** Where a picture is leafy, 0…1, asked by uv. `gold`: here yellow and orange are leaves too. */
const maps = new WeakMap();
export function softMap(img, w, h, gold = false) {
  if (maps.has(img)) return maps.get(img);
  const K = 4, W = max(2, round(w * K)), H = max(2, round(h * K)), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H);
  const a = g.getImageData(0, 0, W, H).data, raw = new Float32Array(W * H), on = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = a[i * 4], v = a[i * 4 + 1], b = a[i * 4 + 2], hi = max(r, v, b), lo = min(r, v, b), sat = hi ? (hi - lo) / hi : 0;
    if (a[i * 4 + 3] < 90) continue; on[i] = 1;
    if (sat < 0.16 || hi < 26) continue;
    const c = hi - lo, hue = 60 * (hi === r ? ((v - b) / c + 6) % 6 : hi === v ? (b - r) / c + 2 : (r - v) / c + 4);
    raw[i] = hue > 62 && hue < 166 ? 1 : gold && hue > 26 && hue <= 62 && sat > 0.5 && hi > 150 ? 1 : 0;
  }
  // …and round about it: one green screw on a machine is not a bush
  const out = new Float32Array(W * H), R = 3;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = (x + i + W) % W, Y = y + j; if (Y < 0 || Y >= H) continue; s += raw[Y * W + X]; n += on[Y * W + X]; }
    const k = n > 5 ? min(1, max(0, (s / n - 0.42) / 0.3)) : 0; out[y * W + x] = k * k * (3 - 2 * k);
  }
  const ask = (u, v) => { const X = ((floor(u * W) % W) + W) % W, Y = min(H - 1, max(0, floor((1 - v) * H))); return out[Y * W + X]; };
  maps.set(img, ask); return ask;
}
/** How far a leaf `up` tiles above its foot goes in a gust. */
export const reach = (up) => 0.42 * min(1, max(0, up) / 7) ** 1.25;

/** What blows, and when. One for the whole game. */
const LEAF = { groundworks: ['#f4ead2', '#e9b04a', '#8fbf6a'], pipeworks: ['#cfeef2', '#7fc8b4', '#f4ead2'], farm: ['#f2c14a', '#e08a3c', '#a9c25c'], grove: ['#e9a23c', '#d9742e', '#8fb04c'], nightshift: ['#6f7fc0', '#9aa6d8', '#4f5c98'], yard: ['#f4ead2', '#9cc7dc', '#e9b04a'] }, LEAVES = 18;

export class Breeze {
  /** What a gust carries along: a handful of leaves, or scraps of paper where nothing grows. */
  dress(scene) {
    const s = new THREE.Shape(); s.moveTo(-0.17, 0); s.quadraticCurveTo(0, 0.13, 0.17, 0); s.quadraticCurveTo(0, -0.13, -0.17, 0);
    this.leaves = new THREE.InstancedMesh(new THREE.ShapeGeometry(s, 5), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), LEAVES); this.leaves.name = 'breeze:leaves'; this.leaves.frustumCulled = false; this.leaves.userData.noShadow = true; this.leaves.visible = false; this.o = new THREE.Object3D(); scene.add(this.leaves);
  }
  setWorld(world) { if (!this.leaves || this.world === world) return; this.world = world; const c = new THREE.Color(), l = LEAF[world] || LEAF.groundworks; for (let i = 0; i < LEAVES; i++) this.leaves.setColorAt(i, c.set(l[i % l.length])); this.leaves.instanceColor.needsUpdate = true; }
  blowLeaves() {
    const m = this.leaves; if (!m) return; m.visible = this.k > 0; if (!m.visible) return;
    for (let i = 0; i < LEAVES; i++) {
      const r = (n) => { const v = sin((i + 1) * 91.7 + n * 47.3 + this.n * 13.1) * 43758.5; return v - floor(v); }, t = this.t * (0.7 + r(1) * 0.6), lag = 1 + r(2) * 11;
      this.o.position.set(this.x - lag + sin(t * 2.1 + i) * 0.9, 5 + r(3) * 7.5 + sin(t * 1.7 + i * 2) * 0.8 + sin(t * 3.9 + i) * 0.25, -0.8 - r(4) * 3.6); this.o.rotation.set(t * 5 + i, t * 3.3, t * 2 + i * 2); this.o.scale.setScalar(0.8 + r(5) * 0.7); this.o.updateMatrix(); m.setMatrixAt(i, this.o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }
  constructor(still = false) { this.still = still; this.t = 0; this.wait = 3.5; this.k = 0; this.x = -99; this.n = 0; AIR.uAir.value.w = still ? 0 : 1; }
  /** A gust now, from `x` on. */
  gust(x, k = 1) { if (this.still) return; this.x = x; this.k = k; this.n++; this.fresh = true; }
  update(dt, camX, who) {
    if (this.still) return;
    this.t += dt; this.fresh = false;
    if (this.k > 0) { this.x += dt * 15; if (this.x > camX + 42) { this.k = 0; this.wait = 5 + (this.n * 7 % 5); } }
    else if ((this.wait -= dt) < 0) this.gust(camX - 30, 0.65 + (this.n * 3 % 4) * 0.12);
    AIR.uAir.value.set(this.t, this.x, this.k, 1); this.blowLeaves();
    const f = AIR.uFoot.value, want = who ? max(-1, min(1, (who.vx || 0) / 7)) : 0;
    f.x = who ? who.x : -99; f.y = who ? who.y + 0.6 : 0; f.z += (want - f.z) * min(1, dt * 7);
  }
  /** The same air, for whatever hangs on a cord: about -0.25…1.1 */
  at(x, y = 8) { const t = this.t, d = (x - this.x) / WIDE, g = this.k * exp(-d * d); return 0.16 * sin(t * 1.15 + x * 0.45) + 0.09 * sin(t * 2.3 + x * 1.6 + y * 0.7) + g * (0.9 + 0.22 * sin(t * 8.5 + x * 2.4)); }
}

/** A flat piece with roots: `soft(x, y)` for each of its corners, in shares of its width and height, 0…1 from its foot. */
export function bend(geo, soft) {
  const p = geo.attributes.position, uv = geo.attributes.uv; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < p.count; i++) { x0 = min(x0, p.getX(i)); x1 = max(x1, p.getX(i)); y0 = min(y0, p.getY(i)); y1 = max(y1, p.getY(i)); }
  const a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = soft((p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0), uv.getX(i), uv.getY(i));
  geo.setAttribute('aSoft', new THREE.BufferAttribute(a, 1)); return geo;
}
/** …and its material. One program for each kind of material, however many of them there are. */
export function airy(m) { m.onBeforeCompile = blow; m.customProgramCacheKey = () => 'airy'; return m; }
