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

  setWorld(world) {
    const [sun, k, sky, floor, fill] = LIGHT[world] || LIGHT.groundworks;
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
};

// COLOUR BY DISTANCE. [how much richer than painted, how far gone into the sky]
// The paintings were made pale so a small dark game could be read in front of
// them. With real shadow doing that job the near sheets can have their colour
// back, and the back of the set, a white lattice on blue that fought with
// everything, can go quiet.
//
// v20.4: the third number is a DYE. The scaffolding and the pipes behind Worlds 1 and 2 are
// painted white and grey, so no amount of "richer" found a colour in them and they read as a
// faded blueprint. Dyed, they are painted wood and painted pipe, each lane its own.
const COLOUR = {
  groundworks: { near: [1.7, 0], mid: [1.55, 0, '#ffe3b0'], far: [1.35, 0.06, '#ffb56e'], skyline: [1.1, 0.26, '#ff9f8a'], sky: '#8fd2f6' },
  pipeworks:   { near: [1.75, 0],  mid: [1.7, 0, '#fff0cf'], far: [1.4, 0.06, '#ffc49a'], skyline: [1.2, 0.3, '#d9c8ff'], sky: '#8fd6f4' },
  grove:       { near: [1.4, 0], mid: [1.45, 0], far: [1.4, 0.08], skyline: [1.3, 0.18], sky: '#a6e2cf' },
  farm:        { near: [1.12, 0], mid: [1.1, 0.02], far: [1.08, 0.08], skyline: [1.05, 0.18], sky: '#8fd0f2' },
  yard:        { near: [1.12, 0], mid: [1.12, 0], far: [1.35, 0.04], skyline: [1.3, 0.22, '#e6dcff'], sky: '#a4dcfa' },
  nightshift:  { near: [1.35, 0.06],  mid: [1.4, 0.1], far: [1.3, 0.2], skyline: [1.2, 0.34], sky: '#4546a0' },
};

// THE CLOUDS ARE COTTON, and cotton in the sun is white: photographed, they were grey. What
// has no colour of its own in a day sky is lifted; the blue stays what it was.
export function daySky(planes) {
  for (const { material: m } of planes) {
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float most = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ), least = min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) );
      float plain = 1.0 - smoothstep( 0.2, 0.36, ( most - least ) / max( most, 0.001 ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.985, 0.95 ) * sqrt( most ), plain );`); };
    m.customProgramCacheKey = () => 'daysky'; m.needsUpdate = true;
  }
}

/** Turn a painted lane's planes into sheets of cut paper. */
export function paperLane(scene, name, planes, rect, world) {
  const s = SHEET[name];
  if (!s) return [];
  const extra = [];
  const hue = COLOUR[world] || COLOUR.groundworks;
  const sky = new THREE.Color(hue.sky);
  const night = world === 'nightshift' ? 0.45 : 1;
  for (const mesh of planes) {
    const w = mesh.geometry.parameters.width, h = mesh.geometry.parameters.height;
    const mat = mesh.material;
    const own = {
      uDrop: { value: new THREE.Vector2(-s.drop / w, (s.drop * 1.1) / h) },
      uEdge: { value: new THREE.Vector2(-s.edge / w, s.edge / h) },
      uHue: { value: new THREE.Vector2(hue[name][0], hue[name][1]) }, uDye: { value: new THREE.Color(hue[name][2] || '#ffffff') }, uSky: { value: sky },
      uSheet: { value: new THREE.Vector3(s.shade, s.rim * night, s.blur) },
    };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, own);
      sh.fragmentShader = `uniform vec2 uHue; uniform vec3 uDye; uniform vec3 uSky; uniform vec2 uDrop; uniform vec2 uEdge; uniform vec3 uSheet;\n${sh.fragmentShader}`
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
          ink.rgb = mix( max( mix( vec3( grey ), ink.rgb, uHue.x ), 0.0 ) * uDye, uSky, uHue.y );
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
  const m = new THREE.ShadowMaterial({ color: 0x1b1626, opacity: 0.42, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCut = { value: map };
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
