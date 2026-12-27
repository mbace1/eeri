// EERI — turn a full machine/prop model into SET DRESSING.
//
// A model you ride is 30k triangles and 2 MB, and there is one of it. A prop
// standing on the back shelf is a hand's width on a phone and there are a
// dozen of them, so it gets a twelfth of the triangles and a 512 texture. One
// mesh, one material: a prop is one draw call.
//
// The game takes no dependency on any of this. Run it from a folder that has
//   npm i @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer sharp
// as:  node slim-props.mjs <eeri root> [name…]
//
// Reads assets/3d/<name>_v1.glb, writes assets/3d/set/<name>.glb, feet at 0.
import { createRequire } from 'node:module';
import { join } from 'node:path';
const req = createRequire(join(process.cwd(), 'x.js'));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const F = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer');
const sharp = req('sharp');

const [root, ...only] = process.argv.slice(2);
// name → [triangles wanted, texture px]
const WANT = {
  cabledrum: [3200, 512], compressor: [3600, 512], gascart: [3000, 512],
  generator: [3000, 512], jackhammer: [2600, 512], wheelbarrow: [3000, 512],
  dumptruck: [6000, 512], forklift: [5500, 512], roller: [6000, 512],
  cherrypicker: [6000, 512], floodlight: [4500, 512], pipelayer: [6000, 512],
};
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
const tris = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives())
  .reduce((n, p) => n + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);

for (const [name, [want, px]] of Object.entries(WANT)) {
  if (only.length && !only.includes(name)) continue;
  const doc = await io.read(join(root, 'assets/3d', `${name}_v1.glb`));
  for (const a of doc.getRoot().listAnimations()) a.dispose();
  // only the colour map survives: the game draws these matte
  for (const m of doc.getRoot().listMaterials()) {
    m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null)
      .setEmissiveFactor([0, 0, 0]).setMetallicFactor(0).setRoughnessFactor(1);
  }
  // NO NORMALS. The exports split every vertex to carry one, which leaves the
  // simplifier nothing it is allowed to collapse (measured: 12,690 → 12,668).
  // Without them the loader shades each face flat, and flat faces are what
  // FOLDED CARD looks like, so the cheap thing is also the right thing.
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('NORMAL', null);
  const before = tris(doc);
  await doc.transform(
    F.dedup(), F.flatten(), F.join({ keepNamed: false }), F.weld(),
    F.simplify({ simplifier: MeshoptSimplifier, ratio: want / before, error: 0.03 }),
    F.center({ pivot: 'below' }),
    F.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px], quality: 82 }),
    F.quantize(), F.prune(),
  );
  const out = join(root, 'assets/3d/set', `${name}.glb`);
  await io.write(out, doc);
  console.log(name, before | 0, '→', tris(doc) | 0, 'tris,', doc.getRoot().listMaterials().length, 'materials,', (await io.writeBinary(doc)).byteLength >> 10, 'KB');
}
