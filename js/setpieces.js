// EERI — SET PIECES: real 3D toys standing on the back of the table.
//
// The project owned a yard full of finished models and drew them nowhere: the
// rides are three of them and the rest sat in assets/3d waiting for a level
// to be about them. Crafted World's set is dense with THINGS, so these are
// the same models cut down for scenery (art-src/tools/slim-props.mjs: a tenth
// the triangles, a tenth the bytes, folded-card facets) and placed by the
// scenery rows like every other prop.
//
// ONE RULE, and it comes from a six-year-old who could not tell which digger
// was his: SCENERY NEVER LOOKS RIDEABLE. A big machine back here is paled
// toward the sky by its depth, stands behind the painted fence line, and
// never shares a screen with the one you are meant to climb into. Small site
// kit (a generator, a cable drum) can be as bright as it likes.
import { PAL } from './palette.js?v=135';
import { lampTexture } from './light.js?v=135';

// name → what an editor calls it, its height in tiles, and how far back
export const KIT = {
  setGenerator:    { file: 'generator',    label: 'generator',      h: 1.15, z: -1.35 },
  setCableDrum:    { file: 'cabledrum',    label: 'cable drum',     h: 1.2,  z: -1.4 },
  setCompressor:   { file: 'compressor',   label: 'compressor',     h: 1.2,  z: -1.4 },
  setGasCart:      { file: 'gascart',      label: 'gas cart',       h: 1.45, z: -1.35 },
  setJackhammer:   { file: 'jackhammer',   label: 'jackhammer',     h: 1.35, z: -1.3 },
  setWheelbarrow:  { file: 'wheelbarrow',  label: 'wheelbarrow',    h: 0.95, z: -1.35 },
  setFloodlight:   { file: 'floodlight',   label: 'floodlight',     h: 3.4,  z: -3.4 },
  setDumpTruck:    { file: 'dumptruck',    label: 'dump truck',     h: 2.9,  z: -4.2 },
  setForklift:     { file: 'forklift',     label: 'forklift',       h: 2.4,  z: -3.8 },
  setRoller:       { file: 'roller',       label: 'roller',         h: 2.7,  z: -4.2 },
  setCherryPicker: { file: 'cherrypicker', label: 'cherry picker',  h: 3.8,  z: -4.2 },
  setPipeLayer:    { file: 'pipelayer',    label: 'pipe layer',     h: 3.0,  z: -4.2 },
};

const cache = new Map();      // file → Promise<Mesh|null>, shared across levels

function load(THREE, Loader, file, base) {
  if (!cache.has(file)) {
    cache.set(file, new Loader().loadAsync(new URL(`../assets/3d/set/${file}.glb?v=1`, base).href)
      .then((g) => { let m = null; g.scene.updateMatrixWorld(true); g.scene.traverse((o) => { if (o.isMesh) m = o; }); return m; })
      .catch((e) => { console.warn(`[eeri] set piece "${file}" failed to load (${e.message})`); return null; }));
  }
  return cache.get(file);
}

// THE BEAM. Lit dust from the lamp's head to the yard: one soft cone painted
// once on a canvas and shared by every stand, plus a hot spot on the lamp. It
// turns against its stand so it always faces the lens.
let coneMap = null;
function cone(THREE) {
  if (coneMap) return coneMap;
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = y / (N - 1), half = 0.05 + 0.43 * v;              // widens as it falls
    const e = Math.max(0, 1 - Math.abs(x / (N - 1) - 0.5) / half);
    const soft = e * e * (3 - 2 * e);
    const i = (y * N + x) * 4;
    img.data[i] = 255; img.data[i + 1] = 222; img.data[i + 2] = 160;
    img.data[i + 3] = 255 * soft * (0.8 * (1 - v) ** 1.2 + 0.1 * (1 - v)) * Math.min(1, v * 12 + 0.3);
  }
  g.putImageData(img, 0, 0);
  return (coneMap = new THREE.CanvasTexture(c));
}
function beam(THREE, row) {
  const top = (row.h ?? 5) * 0.9, dir = row.flood;
  const glow = (w, h, map, opacity) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
      map, transparent: true, opacity, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    }));
    m.userData.ownGeometry = true;
    return m;
  };
  const g = new THREE.Group();
  const shaft = glow(7.6, top + 0.6, cone(THREE), 0.95);
  shaft.geometry.translate(0, -(top + 0.6) / 2, 0);             // hung from the lamp
  shaft.rotation.z = dir * 0.42;
  // one glow on each panel, not one in the gap between them
  for (const x of [-0.5, 0.5]) { const hot = glow(2.9, 2.6, lampTexture(THREE), 0.42); hot.material.color.set('#ffe9bd'); hot.position.set(x, x * dir * 0.1, 0); g.add(hot); }
  g.add(shaft);
  g.position.set(0, top, 0);
  const turn = new THREE.Group();
  turn.name = 'beam'; turn.rotation.y = -(row.rot ?? 0); turn.add(g); g.position.z = 0.5;
  return turn;
}

// THE STAND. Three legs, a mast and two lamp panels, the shape of the painted
// ones in this world. Built, not loaded: the project's own floodlight model is
// a cart on wheels, and nothing on wheels may stand here that he cannot ride.
function stand(THREE, row) {
  const h = row.h ?? 5, dir = row.flood, g = new THREE.Group();
  const part = (w, t, d, colour, x, y, z, rx = 0, rz = 0, glow = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), new THREE.MeshLambertMaterial({
      color: colour, emissive: colour, emissiveIntensity: glow,
    }));
    m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.userData.ownGeometry = true;
    g.add(m);
    return m;
  };
  part(0.13, h * 0.86, 0.13, PAL.MACHINE, 0, h * 0.5, 0, 0, 0, 0.22);
  for (const [x, z] of [[-0.55, 0.25], [0.55, 0.25], [0, -0.55]]) {
    part(0.09, 1.7, 0.09, PAL.MACHINE, x * 0.72, 0.76, z * 0.72, -z * 0.62, x * 0.62, 0.22);
  }
  part(1.9, 0.12, 0.12, PAL.MACHINE, 0, h * 0.9, 0, 0, dir * 0.1, 0.22);
  for (const x of [-0.5, 0.5]) {
    const y = h * 0.9 + 0.02 + x * dir * 0.1;
    part(0.86, 0.66, 0.3, PAL.INK, x, y, 0.1, 0.25, dir * 0.1, 0.1);
    part(0.7, 0.5, 0.06, '#fff3d2', x, y - 0.03, 0.27, 0.25, dir * 0.1, 1);
  }
  return g;
}

/** One builder per piece, in the shape `placeScenery` takes. */
export function buildSetBuilders(THREE, Loader, scene, base, painted = () => {}) {
  const out = {};
  for (const [name, k] of Object.entries(KIT)) {
    out[name] = (row) => {
      const g = new THREE.Group();
      g.name = `set:${name}`;
      const z = row.z ?? k.z;
      g.position.set(row.x, row.y ?? 4, z);
      g.rotation.y = row.rot ?? 0;
      scene.add(g);
      if (row.flood) {
        g.userData.flood = { x: row.x, dir: row.flood };
        g.add(stand(THREE, row), beam(THREE, row));
        return g;
      }
      load(THREE, Loader, k.file, base).then((src) => {
        if (!src || !g.parent) return;            // gone, or the level changed
        const far = Math.min(0.24, Math.max(0, (-z - 1.6) * 0.085));
        const m = new THREE.Mesh(src.geometry, new THREE.MeshLambertMaterial({
          map: src.material.map, flatShading: true,
          color: new THREE.Color(1, 1, 1).multiplyScalar(1 - far),
          emissive: new THREE.Color(PAL.SKY_PALE).multiplyScalar(far * 0.8),
        }));
        painted(m);
        m.applyMatrix4(src.matrixWorld);
        const box = new THREE.Box3().setFromObject(m);
        const s = (row.h ?? k.h) / Math.max(0.01, box.max.y - box.min.y);
        const inner = new THREE.Group();
        inner.scale.setScalar(s);
        inner.position.y = -box.min.y * s;
        inner.add(m);
        g.add(inner);
      });
      return g;
    };
  }
  return out;
}

/** The geometry and maps are shared and cached; only the paint is ours. */
export function disposeSet(scene, made) {
  for (const g of made) {
    scene.remove(g);
    g.traverse((o) => { o.material?.dispose?.(); if (o.userData.ownGeometry) o.geometry.dispose(); });
  }
}
