// EERI: ONLY WHAT IS NEAR THE PICTURE IS GOT READY FOR IT.
//
// A level is some four thousand parts on a strip four hundred tiles long, and the camera sees thirty. Profiled, more
// than a third of a frame went on working out where the rest had got to, three times over (the picture and its shadows).
//
// So for the length of one render call, and no longer, the set hands over a SHORT LIST of its children. Nothing in the
// game ever sees it: `children`, `visible` and `parent` are what they always were, everything goes on updating, and a
// thing that comes this way is back on the list before it is in the picture.
//
//   · how far a thing reaches is measured from its real shape, and again every second or so
//   · every part's place is looked at every frame: one that has gone somewhere is measured there and then (in turns, a drop of
//     water that is used again somewhere else was three frames late)
//   · never left out: anything with a light in it (the shaders would be made again), and anything that says it must not
//     be culled, because its shape is not where its parts are
import * as THREE from 'three';

const BOX = new THREE.Box3(), ONE = new THREE.Box3(), V = new THREE.Vector3(), MARGIN = 7, TURNS = 1;

class Entry {
  constructor(o) { this.o = o; this.measure(); }
  measure() {
    const o = this.o; o.updateWorldMatrix(true, true);
    const nodes = []; BOX.makeEmpty(); this.always = false;
    o.traverse((n) => {
      nodes.push(n); if (n.isLight || ((n.isMesh || n.isPoints || n.isLine || n.isSprite) && n.frustumCulled === false)) this.always = true;
      if (!n.geometry) { if (n.isSprite) BOX.expandByPoint(V.setFromMatrixPosition(n.matrixWorld)); return; }
      if (n.isInstancedMesh) { n.computeBoundingBox(); ONE.copy(n.boundingBox); } else { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); ONE.copy(n.geometry.boundingBox); }
      if (!ONE.isEmpty()) BOX.union(ONE.applyMatrix4(n.matrixWorld));
    });
    this.none = BOX.isEmpty(); this.x0 = BOX.min.x; this.x1 = BOX.max.x; this.z0 = BOX.min.z;
    this.nodes = nodes; this.at = new Float32Array(nodes.length * 3); this.look(0, 1, true);
  }
  /** has anything in it gone somewhere since it was measured? (one part in `step`, starting at `k`) */
  look(k, step, all = false) {
    const { nodes, at } = this; let far = nodes[0].children.length !== this.kids; this.kids = nodes[0].children.length;
    for (let i = k; i < nodes.length; i += step) {
      const p = nodes[i].position, j = i * 3; if (Math.abs(p.x - at[j]) > 1.5 || Math.abs(p.z - at[j + 2]) > 3) far = true;
      if (all) { at[j] = p.x; at[j + 2] = p.z; }
    }
    return far;
  }
}

export class Near {
  constructor() { this.seen = new WeakMap(); this.rows = new WeakMap(); this.turn = 0; this.off = false; this.short = 0; this.whole = 0; }

  /** the short list for one box of things, given where the camera is */
  pick(box, camera) {
    const all = box.children, list = [], half = Math.tan(camera.fov * Math.PI / 360) * camera.aspect, cx = camera.position.x, cz = camera.position.z, turn = this.turn;
    let row = this.rows.get(box); if (!row) this.rows.set(box, row = []);
    row.length = all.length;
    for (let i = 0; i < all.length; i++) {
      const o = all[i]; let e = row[i]; if (e?.o !== o) e = row[i] = this.seen.get(o);
      if (!e) { e = row[i] = new Entry(o); this.seen.set(o, e); }
      else if (!e.always && ((turn + i) % 90 === 0 || e.look((turn + i) % TURNS, TURNS))) e.measure();
      if (e.always || e.none) { list.push(o); continue; }
      const w = Math.max(4, cz - e.z0) * half * 1.15 + MARGIN;
      if (e.x1 > cx - w && e.x0 < cx + w) list.push(o);
    }
    this.short += list.length; this.whole += all.length; return list;
  }

  /** draw, with everything far away left out of `boxes` while it is done */
  render(renderer, scene, camera, boxes) {
    this.last = [renderer, scene, camera, boxes];
    if (this.off || !boxes?.length) { renderer.render(scene, camera); return; }
    this.turn++; this.short = this.whole = 0; const kept = boxes.map((b) => b.children);
    const lists = boxes.map((b) => this.pick(b, camera));
    boxes.forEach((b, i) => { b.children = lists[i]; });
    try { renderer.render(scene, camera); } finally { boxes.forEach((b, i) => { b.children = kept[i]; }); }
  }
  /** the same moment drawn short and whole: how many pixels are not the same (test/near.cjs) */
  compare(w = 480, h = 270) {
    const [renderer, scene, camera, boxes] = this.last, was = renderer.getRenderTarget(), rt = new THREE.WebGLRenderTarget(w, h), shots = [];
    for (const off of [false, true]) { this.off = off; const px = new Uint8Array(w * h * 4); renderer.setRenderTarget(rt); this.render(renderer, scene, camera, boxes); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); shots.push(px); }
    this.off = false; renderer.setRenderTarget(was); rt.dispose(); let n = 0, box = [w, h, 0, 0];
    for (let i = 0; i < shots[0].length; i += 4) if (Math.abs(shots[0][i] - shots[1][i]) + Math.abs(shots[0][i + 1] - shots[1][i + 1]) + Math.abs(shots[0][i + 2] - shots[1][i + 2]) > 12) { n++; const x = (i / 4) % w, y = h - 1 - Math.floor(i / 4 / w); box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; }
    return { n, box: n ? box : null, ...this.debug() };
  }
  debug() { return { off: this.off, short: this.short, whole: this.whole }; }
}
