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
import { PAL } from './palette.js?v=66';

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

/** One builder per piece, in the shape `placeScenery` takes. */
export function buildSetBuilders(THREE, Loader, scene, base) {
  const out = {};
  for (const [name, k] of Object.entries(KIT)) {
    out[name] = (row) => {
      const g = new THREE.Group();
      g.name = `set:${name}`;
      const z = row.z ?? k.z;
      g.position.set(row.x, row.y ?? 4, z);
      g.rotation.y = row.rot ?? 0;
      scene.add(g);
      load(THREE, Loader, k.file, base).then((src) => {
        if (!src || !g.parent) return;            // gone, or the level changed
        const far = Math.min(0.24, Math.max(0, (-z - 1.6) * 0.085));
        const m = new THREE.Mesh(src.geometry, new THREE.MeshLambertMaterial({
          map: src.material.map, flatShading: true,
          color: new THREE.Color(1, 1, 1).multiplyScalar(1 - far),
          emissive: new THREE.Color(PAL.SKY_PALE).multiplyScalar(far * 0.8),
        }));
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
    g.traverse((o) => o.material?.dispose?.());
  }
}
