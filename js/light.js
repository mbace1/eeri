// EERI — LIGHT, and the reason it is a prop and not a system.
//
// The diorama is UNLIT. `layers.js` mounts every lane as a
// `MeshBasicMaterial` with a texture map, so no light in the scene touches
// a backdrop; the kid and the machines are the only things under the
// `DirectionalLight`. That is the fact that decides what "add light
// sources" can mean here, and it turns out to be good news: the two
// cheapest options are also the two that need no new art, which matters
// because the art lane is the queue everything else is waiting behind.
//
// **1 · MOOD** — a `MeshBasicMaterial`'s `.color` MULTIPLIES its map, and
// it is white by default. So tinting a lane costs one assignment and no
// draw call: warm toward the camera, cool into the distance, and a night
// world can be a night world without a single repainted PNG. This is the
// thing that stops "dusk" being a palette swap.
//
// **2 · LAMPS** — one radial-gradient quad, additively blended, sitting at
// a z BETWEEN two lanes. Occlusion comes for free from the layer order: a
// lamp behind the near lane is behind it. This is the oldest trick in 2D
// lighting and it is the right one here, because it gives a light an
// (x, y) — which is exactly what the editor needs in order to place one.
//
// What is deliberately NOT here: normal maps. They are the correct answer
// for a light that moves across a surface, and they cost a new authored
// map per lane before one pixel changes — and normal-maps-on-parallax is a
// known rough edge in engines that do it natively, so it is also the
// option that would cost the Godot port a week. Rim-from-alpha is the
// next step up and it comes after there are lights worth rimming.

import { mix } from './palette.js?v=121';

// ---- 1 · mood -----------------------------------------------------------
// Per world: what the lanes are multiplied by, from the far end of the
// diorama to the near end. `null` is daylight — the lane keeps its own
// colour, which is what worlds 1 and 2 were authored for.
//
// The ramp is read by DEPTH, not by lane name, so a lane added later gets
// the right tint without this table knowing it exists.
export const MOOD = {
  groundworks: null,
  pipeworks: null,
  grove: { far: '#9fb8c9', near: '#fff2d8', amount: 0.35 },
  // The night shift is the whole reason this exists: far lanes go deep and
  // cold so that a work lamp has something to be brighter THAN.
  farm: null,
  yard: null,
  nightshift: { far: '#8085dc', near: '#cdd2f6', amount: 1 },
};

// ---- 3 · THE CAST ------------------------------------------------------
//
// The mood above dims the WORLD. Doing that and nothing else makes the kid
// harder to find, not easier — he is a small mid-toned figure and the night
// ramp pulls the backdrop toward his own value rather than away from it.
// Two dials answer that, and they belong here beside the mood they answer:
//
//   rim    — the fresnel edge on the cast (`craft.js`'s `rimLight`). Its
//            COLOUR is the world's own key light: a warm yard, a cold
//            trench, a green-lit grove, a blue night. Strength is what the
//            backdrop's business demands, not a constant.
//   lamp   — an optional work lamp that FOLLOWS the cast. Only the night
//            shift gets one, and it is the honest reading of that world:
//            everyone on a night shift is carrying a light. It is the same
//            additive quad `buildLamp` already makes for a fixed lamp, so
//            it costs one more draw call and no new concept.
//
// `i: 0` means no follow lamp, which is every daylight world — the entry is
// still written out so the table reads as a set rather than a special case.
export const CAST_RIM = {
  groundworks: { color: '#fff3dc', strength: 0.26, lift: 0.34, edge: null, wide: 1 },
  // A white edge round him was tried here and read as white lines drawn on him
  // (owner, 2026-12-27). He is told from a dark set by being BRIGHTER than it.
  pipeworks:   { color: '#fff3dc', strength: 0.26, lift: 0.42, edge: null, wide: 1 },
  grove:       { color: '#fff3dc', strength: 0.26, lift: 0.42, edge: null, wide: 1 },
  // at 0.72 the cold rim covered him: a small round figure is nearly all
  // edge, so he turned grey. His own colours, given off, are what say Eeri.
  farm:        { color: '#fff3dc', strength: 0.24, lift: 0.36, edge: null, wide: 1 },
  yard:        { color: '#fff3dc', strength: 0.24, lift: 0.36, edge: null, wide: 1 },
  nightshift:  { color: '#ffe2b4', strength: 0.2, lift: 0.5, edge: null, wide: 1 },
};

export const CAST_LAMP = {
  groundworks: { i: 0 },
  pipeworks:   { i: 0 },
  grove:       { i: 0 },
  farm:        { i: 0 },
  yard:        { i: 0 },
  nightshift:  { i: 0.2, r: 5.4, colour: '#ffd9a0', y: 0.9 },
};

// z of the far and near lanes, so the ramp can be read off a position
// rather than hard-coded per lane.
const Z_FAR = -46, Z_NEAR = 3.4;

export function applyMood(world, meshes) {
  const m = MOOD[world];
  if (!m) return 0;
  let n = 0;
  for (const mesh of meshes) {
    if (!mesh.material || !('color' in mesh.material)) continue;
    const t = Math.min(1, Math.max(0, (mesh.position.z - Z_FAR) / (Z_NEAR - Z_FAR)));
    // Depth also DARKENS: a far lane at night is not merely bluer, it is
    // further from every lamp in the picture.
    const lit = mix(m.far, m.near, t);
    const dim = mix('#2a2860', lit, 0.35 + 0.65 * t);
    mesh.material.color.set(mix('#ffffff', dim, m.amount));
    if (world === 'nightshift' && mesh.position.z < -40) mesh.material.color.multiplyScalar(2.6);   // a night sky is deep blue, not black
    n++;
  }
  return n;
}

// ---- 2 · lamps ----------------------------------------------------------
// One gradient texture for every lamp in the game, built once. It is a
// texture rather than a shader because a lamp has to work on the phone
// this build is judged on, and an additive quad is free there.
let LAMP_TEX = null;
export function lampTexture(THREE) {
  if (LAMP_TEX) return LAMP_TEX;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  // Two stops in the middle, not one: a single linear falloff reads as a
  // flat disc with a hard rim, which is the tell of a fake light.
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.18, 'rgba(255,255,255,0.62)');
  r.addColorStop(0.52, 'rgba(255,255,255,0.16)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  LAMP_TEX = new THREE.CanvasTexture(cv);
  LAMP_TEX.colorSpace = THREE.SRGBColorSpace;
  return LAMP_TEX;
}

// A lamp is a quad, so it is one draw call and it cannot cast anything —
// which is the honest limit and also why it is affordable at six lamps a
// level on a phone.
// THE HALO — bloom without a post stack (v15.65).
//
// ART_BRIEF §3.4 says "no bloom, no post stack", and the owner approved
// revisiting it. This is the smallest honest reading of that permission: a
// real bloom means vendoring EffectComposer and running two more full-screen
// passes a frame on a phone, for an effect that on this art is only ever
// wanted around the LAMPS. A lamp here is already an additive quad, so a
// wider, dimmer copy of one behind it IS the bloom — same technique, one
// more draw call, nothing new shipped and nothing new to go wrong.
//
// It is only fitted to lamps bright enough to earn it, and it is what makes
// the night shift's work lamps read as glare rather than as stickers.
// AND IT IS CAPPED IN WORLD UNITS, which the first cut was not. A scale
// alone gave the night shift's big lamps (r 7.5–9.5) halos 38 to 46 units
// across against a frame that sees about 23 — one lamp washed twice the
// screen and the picture read as fogged. A glare is LOCAL to its lamp; the
// cap is what keeps it that way whatever radius a room asks for.
const HALO_SCALE = 1.6, HALO_ALPHA = 0.18, HALO_MAX = 15;

export function buildLamp(THREE, { x, y, r = 6, colour = '#ffd9a0', i = 1, z = -1.2 }) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2, r * 2),
    new THREE.MeshBasicMaterial({
      map: lampTexture(THREE),
      color: colour,
      transparent: true,
      opacity: Math.min(1, i),
      blending: THREE.AdditiveBlending,
      depthWrite: false,          // never occlude what is behind it
      toneMapped: false,          // a light is not a surface
    }),
  );
  mesh.name = 'lamp';
  mesh.position.set(x, y, z);
  mesh.renderOrder = z;          // order is depth (mountLayer in layers.js)
  // the halo rides as a CHILD, so every existing thing that moves, dims,
  // flickers or disposes a lamp carries it along without knowing it exists
  if (i >= 0.35) {
    const hw = Math.min(r * 2 * HALO_SCALE, HALO_MAX);
    const halo = new THREE.Mesh(
      new THREE.PlaneGeometry(hw, hw),
      new THREE.MeshBasicMaterial({
        map: lampTexture(THREE),
        color: colour,
        transparent: true,
        opacity: Math.min(1, i) * HALO_ALPHA,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    halo.name = 'halo';
    halo.position.z = -0.01;      // a hair behind its own lamp
    halo.renderOrder = z - 0.01;
    mesh.add(halo);
  }
  return mesh;
}

// The flicker is opt-in and tiny. A work lamp that pulses like a candle is
// a campfire; one that barely moves is electric, which is what a worksite
// runs on. Frozen entirely under prefers-reduced-motion by the caller.
export function flicker(mesh, t, amount = 0.06) {
  if (!mesh.userData.i0) mesh.userData.i0 = mesh.material.opacity;
  const n = Math.sin(t * 7.3 + mesh.position.x) * 0.5 + Math.sin(t * 11.9) * 0.5;
  mesh.material.opacity = mesh.userData.i0 * (1 + n * amount);
}
