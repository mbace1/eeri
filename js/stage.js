// EERI — THE STAGE: a sun, a tabletop, and paper with an edge.
//
// Owner, 2026-12-23: "keep the look and start refining the visuals closer to
// Yoshi's Crafted World … you can add 3d assets and lights."
//
// The set was drawn as a hand-built diorama and LIT as a poster: no light in
// the scene touched a backdrop and nothing threw a shadow, so card, felt and
// machines sat beside each other without ever sitting ON anything. In the
// reference it is the shadows that say "this is a real object on a table".
// Three things here, and none of them repaints an asset:
//
//   1 · SUN     one shadow-casting key from the upper left. Everything built
//               in 3D throws and catches; the painted standees throw too, and
//               catch through a clear sheet laid over them (`catcher`).
//   2 · PAPER   each painted lane is a cut-out, so it shows a lit cut edge
//               toward the sun and drops a soft shadow on whatever hangs
//               behind it. Both are read off the lane's own alpha in the
//               shader that was drawing it anyway: no extra draw, no art.
//   3 · AIR     the far lanes go slightly out of focus, the way a photograph
//               of a small thing does. It is what makes a set look LITTLE.
//
// THE PHONE DECIDES. Shadows are a second pass over the scene. A device that
// cannot hold the frame rate loses the sun's shadows and keeps 2 and 3, which
// are nearly free. `?look=high|low` pins it for a picture or a test.

import { BACK, CARD } from './back.js?v=144';
import { LANES } from './distance.js?v=144';
import { blow } from './breeze.js?v=144';
import * as THREE from 'three';

// Where the sun is, from what it is shining on. Upper left and in FRONT, so a
// shadow falls right and BACK, along the table, where the camera can see it.
const SUN = new THREE.Vector3(-14, 17, 15);
const SHADOW_TILES = 21;        // half-width of the lit patch around the view
const MAP = [2048, 1024], TOP = 14, FOOT = -12;
const across = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), upward = SUN.clone().normalize().cross(across);
const TEXELS = [[across, SHADOW_TILES * 2 / MAP[0]], [upward, (TOP - FOOT) / MAP[1]]];

// The light each world is standing in: [sun colour, strength, sky, floor, fill]
const LIGHT = {
  groundworks: ['#ffeccb', 3.1, '#d6e6fa', '#c9a27c', 1.55],
  pipeworks:   ['#f6f2e6', 2.5, '#d3e0ee', '#9c948a', 1.55],
  grove:       ['#ffe6b4', 2.6, '#cfe4d6', '#8c8660', 1.45],
  farm:        ['#fff0cc', 3.0, '#d8e8fa', '#cfae78', 1.55],
  yard:        ['#fff1d8', 3.0, '#d3e6fa', '#b9b2a8', 1.6],
  nightshift:  ['#bcc8ff', 1.5, '#a9b2f2', '#7a68a0', 2.2],
};

const PIN = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('look');

export class Stage {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    this.sun = new THREE.DirectionalLight(0xffffff, 1);
    scene.add(this.hemi, this.sun, this.sun.target);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = this.sun.shadow, c = s.camera;
    s.mapSize.set(...MAP);
    c.left = -SHADOW_TILES; c.right = SHADOW_TILES;
    c.top = TOP; c.bottom = FOOT; c.near = 1; c.far = 70;
    s.bias = -0.0006; s.normalBias = 0.05; s.radius = 4;
    // FLOODLIGHTS (the night shift). Two real spotlights walk along the row
    // and stand wherever the two nearest lamps are, so a level can own as
    // many stands as it likes for the price of two. The nearest one throws
    // the shadows. Off in every other world, where they would cost for nothing.
    this.floods = [];
    this.spots = [0, 1].map((i) => {
      const s = new THREE.SpotLight('#ffd592', 0, 28, 0.8, 1, 1.0);
      s.visible = false;
      if (i === 0) {
        s.shadow.mapSize.set(1024, 1024); s.shadow.camera.near = 1; s.shadow.camera.far = 26;
        s.shadow.bias = -0.0008; s.shadow.normalBias = 0.04; s.shadow.radius = 5;
      }
      scene.add(s, s.target);
      return s;
    });
    this.markT = 0;
    this.times = [];
    this.setWorld('groundworks');
    this.setHigh(PIN ? PIN === 'high' : remembered() !== 'low');
  }

  setWorld(world, hour = 'day') {
    const h = HOURS[world]?.[hour], hue = h?.lanes || COLOUR[world] || COLOUR.groundworks;
    this.hour = HOURS[world] && hour in HOURS[world] ? hour : 'day';
    for (const { own, name } of sheets) hang(own, name, hue);
    for (const own of skies) { own.uHour.value = h ? 1 : 0; h?.sky.forEach((c, i) => own.uBand.value[i].set(...c)); }
    const [sun, k, sky, floor, fill] = h?.light || LIGHT[world] || LIGHT.groundworks;
    this.sun.color.set(sun); this.sun.intensity = k;
    this.hemi.color.set(sky); this.hemi.groundColor.set(floor); this.hemi.intensity = fill;
    for (const s of this.spots) s.visible = world === 'nightshift';
    this.markT = 0;
  }

  /** Where this level's floodlights stand: [{ x, dir }], dir = which way they lean. */
  setFloods(list) { this.floods = list || []; }

  setHigh(on) {
    this.high = on;
    this.spots[0].castShadow = on;
    this.sun.castShadow = on;
    PAPER.uHigh.value = on ? 1 : 0;
    for (const m of catchers) m.visible = on;
  }

  // x is where the camera looks. The lit patch moves in whole shadow texels, or
  // every shadow edge on screen crawls. They have to be the LIGHT's texels, along
  // the light's own two axes: it used to step in whole ones along the ground, and
  // the sun comes in at a slant, so the edges hopped at every step anyway.
  update(dt, x) {
    const to = this.sun.target.position.set(x, 5, 0);
    for (const [axis, texel] of TEXELS) to.addScaledVector(axis, Math.round(to.dot(axis) / texel) * texel - to.dot(axis));
    this.sun.position.copy(SUN).add(this.sun.target.position);
    if (this.spots[0].visible) {
      const near = this.floods.filter((f) => f.on !== 0).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
      this.spots.forEach((s, i) => {
        const f = near[i];
        // the lamp is drawn behind the lane and lights from just in front of
        // it: lit from behind, he would be a black shape in a bright pool
        s.intensity = f ? 78 * (f.on ?? 1) * THREE.MathUtils.smoothstep(26 - Math.abs(f.x - x), 0, 8) : 0;
        if (!f) return;
        s.position.set(f.x, 11.5, 5.5);
        s.target.position.set(f.x + f.dir * 3.2, 4, -0.6);
      });
    }
    // Models stream in for seconds after a level starts, and pieces are built
    // mid-play, so the marking is a slow sweep and not a call each has to make
    this.markT -= dt;
    if (this.markT <= 0) { this.markT = 0.7; this.scene.traverse(mark); }
    if (this.high && !PIN) this.judge();
  }

  // Judged on the clock, not on `dt`, which the loop clamps. Two seconds of
  // real frames after a second of loading; or a third of a second, when the
  // frames are so slow that nobody needs two seconds to know.
  judge() {
    if (this.times === null) return;
    const now = performance.now(), d = now - (this.last ?? now);
    this.last = now;
    if (d > 0 && d < 1000) this.times.push(d);       // a hidden tab is not a slow phone
    const n = this.times.length;
    const mid = (from) => this.times.slice(from).sort((x, y) => x - y)[(n - from) >> 1];
    const hopeless = n === 16 && mid(4) > 70;
    if (!hopeless && n < 180) return;
    const slow = hopeless || mid(60) > 25;
    this.times = null;
    if (slow) { this.setHigh(false); remember('low'); }
  }
}

function remembered() { try { return sessionStorage.getItem('eeriLook'); } catch { return null; } }
function remember(v) { try { sessionStorage.setItem('eeriLook', v); } catch { /* private mode */ } }

// WHAT THROWS A SHADOW: anything solid that the lights already shade. Not the
// ink shells (they are the same object again, a hair fatter), not lamps, dust
// or water sheen, and nothing that opted out with `userData.noShadow`.
function mark(o) {
  if (!o.isMesh || o.userData.staged) return;
  o.userData.staged = true;
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!m || o.userData.noShadow) return;
  if (!(m.isMeshLambertMaterial || m.isMeshStandardMaterial)) return;
  if (m.side === THREE.BackSide) return;
  o.receiveShadow = true;
  o.castShadow = !m.transparent;
}

// ---- 2 · paper -----------------------------------------------------------
const PAPER = { uHigh: { value: 1 } };
const catchers = new Set();

// per lane: how dark its drop shadow is, how far it hangs off the next sheet
// (world units), how strong the cut edge catches the light, and the blur
const SHEET = {
  skyline: { shade: 0.13, drop: 0.55, rim: 0.10, edge: 0.10, blur: 1.5 },
  far:     { shade: 0.20, drop: 0.42, rim: 0.16, edge: 0.07, blur: 0.8 },
  mid:     { shade: 0.26, drop: 0.30, rim: 0.13, edge: 0.05, blur: 0 },
  near:    { shade: 0.30, drop: 0.22, rim: 0.16, edge: 0.04, blur: 0 },
  // the sheets in between (js/distance.js), which bring their own cut edge
  high:    { shade: 0.10, drop: 0.6, rim: 0, edge: 0.1, blur: 1 },
  ridge:   { shade: 0.13, drop: 0.55, rim: 0, edge: 0.1, blur: 1.2 },
  low:     { shade: 0.14, drop: 0.5, rim: 0, edge: 0.1, blur: 0.4 },
  row:     { shade: 0.18, drop: 0.45, rim: 0, edge: 0.07, blur: 0.8 },
  hedge:   { shade: 0.24, drop: 0.34, rim: 0, edge: 0.05, blur: 0 },
  tufts:   { shade: 0.28, drop: 0.2, rim: 0, edge: 0.04, blur: 0 },
};

// COLOUR BY DISTANCE. [how much richer than painted, how far gone into the sky]
// The paintings were made pale so a small dark game could be read in front of
// them. With real shadow doing that job the near sheets can have their colour
// back, and the back of the set, a white lattice on blue that fought with
// everything, can go quiet.
//
// v20.4: the third number is a DYE. The scaffolding and the pipes behind Worlds 1 and 2 are
// painted white and grey, so no amount of "richer" found a colour in them and they read as a
// faded blueprint. Dyed, they are painted wood and painted pipe, each lane its own. Three numbers instead of a colour can also
// brighten: the yard's girders were blue in front of blue, and are painted red lead now.
export const COLOUR = {
  groundworks: { near: [1.7, 0], mid: [1.55, 0, '#ffe3b0'], far: [1.35, 0.06, '#ffb56e'], skyline: [1.1, 0.26, '#ff9f8a'], sky: '#8fd2f6' },
  pipeworks:   { near: [1.75, 0],  mid: [1.7, 0, '#fff0cf'], far: [1.25, 0.3, '#ffd9bd'], skyline: [1.2, 0.3, '#d9c8ff'], sky: '#8fd6f4' },
  grove:       { near: [1.4, 0], mid: [1.45, 0], far: [1.4, 0.08], skyline: [1.3, 0.18], sky: '#a6e2cf' },
  farm:        { near: [1.12, 0], mid: [1.1, 0.02], far: [1.08, 0.08], skyline: [1.05, 0.18], sky: '#8fd0f2' },
  yard:        { near: [1.12, 0], mid: [1.12, 0], far: [0.25, 0.3, [1.95, 1.18, 0.86]], skyline: [0.7, 0.3, [1.35, 1.0, 1.12]], sky: '#b4e2fa' },
  nightshift:  { near: [1.35, 0.06],  mid: [1.4, 0.1], far: [1.3, 0.2], skyline: [1.2, 0.34], sky: '#4546a0' },
};

// THE CLOUDS ARE COTTON, and cotton in the sun is white: photographed, they were grey. What
// has no colour of its own in a day sky is lifted; the blue stays what it was.
export function daySky(planes, bare = false) {
  const own = { uHour: { value: 0 }, uBare: { value: bare ? 1 : 0 }, uBand: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) } }; skies.push(own);
  for (const { material: m } of planes) {
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, own); sh.fragmentShader = `uniform float uHour; uniform float uBare; uniform vec3 uBand[4];\n${sh.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>
      // the sky had cotton glued to it, a dozen of the same: only the sun stays, and where they were it is the sky beside them
      if ( uBare > 0.5 && diffuseColor.r < diffuseColor.b * 1.25 ) diffuseColor = textureLod( map, vec2( 0.34, vMapUv.y ), 0.0 );
      float most = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ), least = min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) );
      float plain = 1.0 - smoothstep( 0.2, 0.36, ( most - least ) / max( most, 0.001 ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.985, 0.95 ) * sqrt( most ), plain );
      float high = clamp( ( vMapUv.y - 0.18 ) / 0.5, 0.0, 1.0 ), ink = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) );
      vec3 band = high > 0.5 ? mix( uBand[1], uBand[2], high * 2.0 - 1.0 ) : mix( uBand[0], uBand[1], high * 2.0 );
      diffuseColor.rgb = mix( diffuseColor.rgb, mix( band * ( 0.8 + 0.6 * ink ), uBand[3] * ( 0.55 + 0.5 * ink ), plain ), uHour );`); };
    m.customProgramCacheKey = () => 'daysky'; m.needsUpdate = true;
  }
}

// ---- THE HOUR ------------------------------------------------------------------
// Three levels of one world were three walks along one picture. Now they are a morning, a
// day and an evening (owner, 2026-12-28: "only some worlds"; the building site is first).
// Nothing is repainted: the sky is printed over in three bands from its foot to its top,
// the lanes are dyed again and the sun changes colour. A world that is not here has one hour.
// sky: [foot, middle, top, clouds]; between: [clouds, ridge, row, hedge] (js/distance.js)
const HOURS = {
  groundworks: {
    morning: { light: ['#fff2c8', 2.9, '#dff0f4', '#d8b48a', 1.6], sky: [[1, 0.86, 0.62], [0.62, 0.83, 0.86], [0.32, 0.68, 0.86], [1, 0.95, 0.86]],
      lanes: { near: [1.6, 0], mid: [1.5, 0.02, '#fff0c4'], far: [1.4, 0.06, '#ffc98e'], skyline: [1.1, 0.3, '#ffd0b4'], sky: '#cfeee6', between: ['#fff6e6', '#ffe8d8', '#fff0d4', '#fff4d0'] } },
    // it was a pink and purple sunset, and the boy did not like it (2027-01-01: "slightly different, but not as much"): late in the afternoon, the sky still blue
    evening: { light: ['#ffdfa8', 3, '#e6e8ec', '#d0a078', 1.55], sky: [[1, 0.88, 0.66], [0.74, 0.86, 0.86], [0.36, 0.62, 0.84], [1, 0.95, 0.86]],
      lanes: { near: [1.65, 0, '#fff0dc'], mid: [1.55, 0.02, '#ffe4b8'], far: [1.4, 0.08, '#ffd09a'], skyline: [1.1, 0.34, '#f0cfae'], sky: '#e6dcc0', between: ['#fff2e0', '#fbe0c4', '#ffe8c6', '#ffeec4'] } },
  },
  // one level of each of the others has a time or a weather of its own (js/weather.js lets it fall)
  pipeworks: {
    rain: { light: ['#e6f0f4', 2.3, '#c4dcea', '#8fb0b8', 1.75], sky: [[0.8, 0.9, 0.94], [0.56, 0.74, 0.84], [0.34, 0.52, 0.68], [0.84, 0.9, 0.94]],
      lanes: { near: [1.6, 0], mid: [1.5, 0.05, '#dcebf0'], far: [1.15, 0.34, '#c6dae8'], skyline: [1.1, 0.4, '#b9cce4'], sky: '#9cc0d4', between: ['#e4eef4', '#c8dcea', '#cfe4ea', '#d4eae4'] } },
  },
  farm: {
    evening: { light: ['#ffb06a', 3.1, '#d8b8e0', '#c98860', 1.5], sky: [[1, 0.66, 0.34], [0.93, 0.42, 0.42], [0.36, 0.26, 0.6], [1, 0.76, 0.62]],
      lanes: { near: [1.15, 0, '#ffe2c4'], mid: [1.12, 0.03, '#ffd0a0'], far: [1.08, 0.14, '#ffb080'], skyline: [1.05, 0.34, '#e090a8'], sky: '#f09a80', between: ['#ffc4a8', '#e8a0c0', '#ffb890', '#ffcc8c'] } },
  },
  grove: {
    autumn: { light: ['#ffd9a0', 3, '#f0dcc8', '#c08a58', 1.55], sky: [[1, 0.9, 0.7], [0.84, 0.86, 0.74], [0.5, 0.72, 0.76], [1, 0.95, 0.85]],
      lanes: { near: [1.4, 0, '#ffe6c8'], mid: [1.5, 0, [1.95, 0.88, 0.4]], far: [1.5, 0.06, [2.3, 0.84, 0.3]], skyline: [1.4, 0.12, [2.2, 1.0, 0.36]], sky: '#f2dcb0', between: ['#fff2dc', '#f4cf9c', '#f0b878', '#eec070'] } },
  },
  yard: {
    evening: { light: ['#ffb474', 3.1, '#d2b6e4', '#b88878', 1.5], sky: [[1, 0.66, 0.36], [0.92, 0.42, 0.46], [0.3, 0.24, 0.6], [1, 0.76, 0.66]],
      lanes: { near: [1.15, 0, '#ffe0c4'], mid: [1.15, 0.02, '#ffd2a8'], far: [0.25, 0.3, [2.1, 0.95, 0.8]], skyline: [0.7, 0.36, [1.45, 0.72, 1.05]], sky: '#f08a80', between: ['#ffc2a8', '#e8a0c8', '#ffb6a4', '#ffc48c'] } },
  },
  nightshift: { snow: null },
};
const LEVEL_HOUR = { groundworks: ['morning', 'day', 'evening'], pipeworks: ['day', 'rain', 'day'], farm: ['day', 'day', 'evening'], grove: ['day', 'day', 'autumn'], nightshift: ['day', 'day', 'snow'], yard: ['day', 'day', 'evening'] };
/** What time it is in level `k` (0, 1, 2) of a world. */
export const hourOf = (world, k) => LEVEL_HOUR[world]?.[k] || 'day';
let sheets = [], skies = [];
/** A new set is being hung: forget the old one's sheets. */
export function strikeSet() { sheets = []; skies = []; }
// a sheet the world has no colour for (js/distance.js) goes into the sky by its own depth, and is dyed by the hour
function hang(own, name, hue) {
  if (!hue[name]) hue = { [name]: [1, LANES[name][4], hue.between?.[name === 'high' || name === 'low' ? 0 : name === 'ridge' ? 1 : name === 'row' ? 2 : 3]], sky: hue.sky };
  own.uHue.value.set(hue[name][0], hue[name][1]); const dye = hue[name][2] || '#ffffff'; if (Array.isArray(dye)) own.uDye.value.setRGB(...dye); else own.uDye.value.set(dye); own.uSky.value.set(hue.sky);
}

/** Turn a painted lane's planes into sheets of cut paper. */
export function paperLane(scene, name, planes, rect, world) {
  const s = SHEET[name];
  if (!s) return [];
  const extra = [];
  const hue = COLOUR[world] || COLOUR.groundworks;
  const night = world === 'nightshift' ? 0.45 : 1;
  for (const mesh of planes) {
    const w = mesh.geometry.parameters.width, h = mesh.geometry.parameters.height;
    const mat = mesh.material;
    const own = {
      uDrop: { value: new THREE.Vector2(-s.drop / w, (s.drop * 1.1) / h) },
      uEdge: { value: new THREE.Vector2(-s.edge / w, s.edge / h) },
      uHue: { value: new THREE.Vector2() }, uDye: { value: new THREE.Color() }, uSky: { value: new THREE.Color() },
      uSheet: { value: new THREE.Vector3(s.shade, s.rim * night, s.blur) },
    };
    hang(own, name, hue); sheets.push({ own, name });
    // the ones that are cut here have their edges and shadows drawn in already: one look at the picture is enough
    if (LANES[name]) {
      mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, own); blow(sh);
        sh.uniforms.uBack = BACK.u; sh.fragmentShader = `uniform vec2 uHue; uniform vec3 uDye; uniform vec3 uSky; uniform vec3 uSheet;\n${CARD}${sh.fragmentShader}`.replace('#include <map_fragment>', `
          vec4 ink = texture2D( map, vMapUv, uSheet.z ); if ( ink.a < 0.004 ) discard;
          if ( uBack > 0.5 ) diffuseColor *= vec4( mix( backOf( ink.rgb, vMapUv, vec2( textureSize( map, 0 ) ) ), uSky, uHue.y * 0.5 ), ink.a );
          else diffuseColor *= vec4( mix( ink.rgb * uDye, uSky, uHue.y ), ink.a );`);
      };
      mat.customProgramCacheKey = () => 'cut'; mat.needsUpdate = true; continue;
    }
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, own); blow(sh);
      sh.uniforms.uBack = BACK.u; sh.fragmentShader = `${CARD}uniform vec2 uHue; uniform vec3 uDye; uniform vec3 uSky; uniform vec2 uDrop; uniform vec2 uEdge; uniform vec3 uSheet;\n${sh.fragmentShader}`
        .replace('#include <map_fragment>', `
          vec4 ink = texture2D( map, vMapUv, uSheet.z );
          float a = ink.a;
          // Two reads a pixel, never three: a pixel is either on the sheet,
          // where only the cut edge matters, or off it, where only the shadow
          // does. The lanes are most of the screen five times over.
          if ( ink.a > 0.5 ) {
            // the sheet ends facing the light: that sliver is raw, bright card
            ink.rgb += uSheet.y * clamp( ink.a - textureLod( map, vMapUv + uEdge, 1.0 ).a, 0.0, 1.0 );
          } else {
            // no sheet here. Is there one between here and the sun? Read from
            // a small mip, so the shadow is soft for one fetch.
            a += textureLod( map, vMapUv + uDrop, 4.0 ).a * uSheet.x * ( 1.0 - ink.a );
            if ( a < 0.004 ) discard;
            ink.rgb = mix( vec3( 0.10, 0.09, 0.14 ), ink.rgb, ink.a / a );
          }
          float grey = dot( ink.rgb, vec3( 0.3, 0.59, 0.11 ) );
          ink.rgb = uBack > 0.5 ? mix( backOf( ink.rgb, vMapUv, vec2( textureSize( map, 0 ) ) ), uSky, uHue.y * 0.5 ) : mix( max( mix( vec3( grey ), ink.rgb, uHue.x ), 0.0 ) * uDye, uSky, uHue.y );
          diffuseColor *= vec4( ink.rgb, a );`);
    };
    mat.customProgramCacheKey = () => 'paper';
    mat.needsUpdate = true;

    // the two closest sheets stand ON the table: they block the sun, and they
    // catch the shadow of whatever is in front of them
    if (name === 'near' || name === 'mid') {
      mesh.userData.staged = true;
      mesh.castShadow = true;
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.5, side: THREE.DoubleSide,
      });
      mesh.customDepthMaterial.onBeforeCompile = blow;
      const glass = catcher(mat.map, w, h);
      glass.position.copy(mesh.position); glass.position.z += 0.02; glass.renderOrder = mesh.renderOrder + 0.02;
      glass.name = `${mesh.name} shadow-catcher`;
      scene.add(glass);
      extra.push(glass);
    }
  }
  return extra;
}

// A clear sheet that shows only shadow, cut to the painting's own outline
function catcher(map, w, h) {
  const m = new THREE.ShadowMaterial({ color: 0x1b1626, opacity: 0.5, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCut = { value: map };
    blow(sh);
    sh.vertexShader = `varying vec2 vCut;\n${sh.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCut = uv;');
    sh.fragmentShader = `varying vec2 vCut; uniform sampler2D uCut;\n${sh.fragmentShader}`
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.a *= texture2D( uCut, vCut ).a;\n#include <tonemapping_fragment>');
  };
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  q.receiveShadow = true;
  q.userData.staged = true;
  q.visible = PAPER.uHigh.value === 1;
  catchers.add(q);
  return q;
}

export function dropCatcher(mesh) { catchers.delete(mesh); }
