// EERI: WHAT FALLS. One level of a few worlds has a weather of its own (js/stage.js, LEVEL_HOUR): a shower over the pipes,
// a leaf or two in the autumn wood, snow on the last night. All of it cut out of paper, little of it, and none of it
// does anything to anybody. It falls where the camera is, so a whole level costs one handful.
import * as THREE from 'three';

const { sin, cos, PI } = Math;
const drop = () => { const s = new THREE.Shape(); s.moveTo(0, 0.3); s.quadraticCurveTo(0.12, 0, 0, -0.1); s.quadraticCurveTo(-0.12, 0, 0, 0.3); return new THREE.ShapeGeometry(s, 6); };
const flake = () => new THREE.CircleGeometry(0.115, 14);      // round: cut with points it looked like a star to be picked up
const leaf = () => { const s = new THREE.Shape(); s.moveTo(-0.24, 0); s.quadraticCurveTo(0, 0.2, 0.24, 0); s.quadraticCurveTo(0, -0.2, -0.24, 0); return new THREE.ShapeGeometry(s, 6); };
// how many, how fast, how far it wanders, whether it turns over, its colours
const KINDS = {
  rain: { n: 64, big: 1.75, geo: drop, fall: 8.5, sway: 0, slant: -0.12, spin: 0, ink: ['#f4fbff', '#6fb8e4', '#4a9ad0'] },
  snow: { n: 64, big: 1.7, geo: flake, fall: 1.25, sway: 0.55, slant: 0, spin: 0.7, ink: ['#ffffff', '#e4ecff', '#c8d6ff'] },
  autumn: { n: 26, big: 1.7, geo: leaf, fall: 1.5, sway: 1.1, slant: 0.3, spin: 1.6, ink: ['#e8862e', '#d9552e', '#f2b63c', '#b9442e'] },
};
const WIDE = 46, HIGH = 22, M = new THREE.Object3D(), C = new THREE.Color(), wrap = (v, n) => ((v % n) + n) % n;

export class Weather {
  constructor(scene) { this.scene = scene; this.kind = null; this.m = null; this.t = 0; }
  set(name) {
    if (name === this.kind) return; if (this.m) { this.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); this.m.dispose(); this.m = null; }
    const K = KINDS[name]; this.kind = K ? name : null; if (!K) return;
    const m = this.m = new THREE.InstancedMesh(K.geo(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), K.n); m.name = 'weather'; m.frustumCulled = false; m.userData.noShadow = true;
    for (let i = 0; i < K.n; i++) m.setColorAt(i, C.set(K.ink[i % K.ink.length])); this.scene.add(m); this.place(0);
  }
  place(x) {
    const K = KINDS[this.kind], t = this.t;
    for (let i = 0; i < K.n; i++) {
      const a = (i * 0.618034) % 1, b = (i * 0.754878) % 1, far = i % 3, v = K.fall * (0.8 + 0.4 * b), down = wrap(b * HIGH + t * v, HIGH), y = 21 - down;
      const X = x - WIDE / 2 + wrap(a * WIDE + K.slant * down + sin(t * 0.9 + i * 2.1) * K.sway - x, WIDE);
      M.position.set(X, y, [-1.9, -3.4, -1.3][far]); M.rotation.set(K.spin > 1 ? sin(t * 1.9 + i) * 0.9 : 0, K.spin > 1 ? cos(t * 1.4 + i * 2) * 0.7 : 0, K.spin ? t * K.spin * (i % 2 ? 1 : -1) + i : K.slant);
      // it lies down on the ground and is gone, it does not go through it
      M.scale.setScalar(K.big * (0.8 + 0.5 * a) * Math.min(1, Math.max(0, (y - 4.1) * 2))); M.updateMatrix(); this.m.setMatrixAt(i, M.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
  /** `hide`: indoors, or behind the set, nothing falls. Standing still it hangs in the air */
  update(dt, x, hide, still) { if (!this.m) return; this.m.visible = !hide; if (hide) return; if (!still) this.t += dt; this.place(x); }
  debug() { return { kind: this.kind, n: this.m?.count || 0, on: !!this.m?.visible }; }
}
