// EERI: a ridden machine at phone size, with every named joint left alone.
//
// `slim-props.mjs` welds a model into one lump, which is right for a prop and
// ruins a ride: the game turns `boom` and `basket` by name. So this one thins the
// meshes where they hang and never joins or flattens.
//
// Run it from a folder that has the packages slim-props.mjs asks for:
//   node slim-rides.mjs <eeri root> [name…]
// Reads assets/3d/<name>_v1.glb, writes assets/3d/ride/<name>.glb.
import { createRequire } from 'node:module';
import { join } from 'node:path';
const req = createRequire(join(process.cwd(), 'x.js'));
const { NodeIO } = req('@gltf-transform/core');
const { ALL_EXTENSIONS } = req('@gltf-transform/extensions');
const F = req('@gltf-transform/functions');
const { MeshoptSimplifier } = req('meshoptimizer');
const sharp = req('sharp');

const [root, ...only] = process.argv.slice(2);
const WANT = {                                                          // triangles, texture px
  cherrypicker: [13000, 1024], floodlight: [9000, 1024],
  // v18.2: the machines he DRIVES, at last (js/suits.js puts them on)
  excavator: [13000, 1024], crane: [12000, 1024], roller: [12000, 1024], dumptruck: [12000, 1024], forklift: [11000, 1024],
};
const FROM = { excavator: 'excavator_v2' };
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
await MeshoptSimplifier.ready;
const names = (doc) => doc.getRoot().listNodes().map((n) => n.getName()).sort().join('|');
const tris = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives())
  .reduce((n, p) => n + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0);

for (const [name, [want, px]] of Object.entries(WANT)) {
  if (only.length && !only.includes(name)) continue;
  const doc = await io.read(join(root, 'assets/3d', `${FROM[name] ?? `${name}_v1`}.glb`));
  const was = names(doc), before = tris(doc);
  for (const m of doc.getRoot().listMaterials()) {
    m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null)
      .setEmissiveFactor([0, 0, 0]).setMetallicFactor(0).setRoughnessFactor(1);
  }
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('NORMAL', null);
  await doc.transform(F.dequantize(), F.weld(),
    F.simplify({ simplifier: MeshoptSimplifier, ratio: want / before, error: 0.01 }),
    F.normals({ overwrite: true }),
    F.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px], quality: 84 }),
    F.quantize(), F.prune({ keepLeaves: true }));
  if (names(doc) !== was) throw new Error(`${name}: a joint went missing`);
  const out = join(root, 'assets/3d/ride', `${name}.glb`);
  await io.write(out, doc);
  console.log(name, before | 0, '→', tris(doc) | 0, 'tris,', (await io.writeBinary(doc)).byteLength >> 10, 'KB');
}
