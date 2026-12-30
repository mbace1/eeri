// EERI: how muddy a child is. One number from 0 (clean) to 1, and the model gets blots of mud
// painted on in its own space, so that they go where the legs go: boots first, then upwards.
import * as THREE from 'three';
const FUNC = `
  float mudAt(vec3 p, float k) {
    vec3 q = p * 21.0;
    float n = sin(q.x * 1.3 + sin(q.y * 1.1) * 1.6) * sin(q.y * 1.2 + q.z * 1.4 + sin(q.x * 0.9) * 1.3) * 0.5 + 0.5;
    n = n * 0.82 + 0.18 * (sin(q.x * 2.9 + q.z * 2.3) * sin(q.y * 2.7 + 1.0) * 0.5 + 0.5);
    return smoothstep(0.0, 0.03, k * 1.5 - p.y * 0.62 - n * 0.95);
  }`;
export function muddy(root) {
  const u = { uMud: { value: 0 }, uMudA: { value: new THREE.Color(0.17, 0.082, 0.036) }, uMudB: { value: new THREE.Color(0.105, 0.048, 0.02) } };
  root.traverse((o) => {
    if (!o.isSkinnedMesh || o.userData.__outline || !o.material || Array.isArray(o.material)) return;
    o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, h = 1 / Math.max(1e-6, b.max.y - b.min.y), lo = b.min.y, m = o.material, was = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => {
      was?.call(m, sh, r); Object.assign(sh.uniforms, u); const f = (n) => Number(n).toFixed(6);
      sh.vertexShader = 'varying vec3 vMud;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n\tvMud = (position - vec3(0.0, ${f(lo)}, 0.0)) * ${f(h)};`);
      sh.fragmentShader = `varying vec3 vMud;\nuniform float uMud; uniform vec3 uMudA, uMudB;\n${FUNC}\n` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (uMud > 0.001) { float a = mudAt(vMud, uMud), c = mudAt(vMud, uMud - 0.16); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uMudA, uMudB, c), a); }`);
    };
    m.customProgramCacheKey = () => `${key}|mud`; m.needsUpdate = true;
  });
  u.uMud.tint = (a, b) => { a ? (u.uMudA.value.set(a), u.uMudB.value.set(b)) : (u.uMudA.value.setRGB(0.17, 0.082, 0.036), u.uMudB.value.setRGB(0.105, 0.048, 0.02)); };      // foam, paint (js/bath-kinds.js), or mud
  return u.uMud;
}
