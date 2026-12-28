// EERI: THE SET STEPS BACK.
//
// In Worlds 2 to 4 the pipes, logs and crates stand half a tile behind the
// line he runs along, painted as sharp and as loud as he is. On a phone he was
// one more coloured thing among forty. A stage solves this with air: whatever
// is behind the actor is seen through a little of it. So every piece of
// scenery behind the play line is mixed toward its world's own air, and
// nothing you can stand on, climb, drive or pick up ever is.
//
// World 1 is not in the table. It was painted pale, and it reads.

const AIR = {
  pipeworks:  { air: [0.70, 0.80, 0.86], amount: 0.2, grey: 0.12 },
  grove:      { air: [0.62, 0.74, 0.68], amount: 0.18, grey: 0.1 },
  farm:       { air: [0.80, 0.88, 0.92], amount: 0.12, grey: 0.05 },
  yard:       { air: [0.80, 0.89, 0.96], amount: 0.14, grey: 0.03 },
  nightshift: { air: [0.07, 0.10, 0.20], amount: 0.26, grey: 0.1 },
};

/** Put air in front of everything under `root`. Safe to call twice. */
export function stepBack(root, world) {
  const a = AIR[world];
  if (!a || !root) return;
  root.traverse((o) => {
    if (!o.isMesh || o.position.z > 0.5) return;          // the cut face of the earth stays as it is
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || m.__air || m.blending === 2) continue;    // light is not scenery
      m.__air = true;
      const before = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.onBeforeCompile = (sh, r) => {
        before?.call(m, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
          gl_FragColor.rgb = mix( mix( gl_FragColor.rgb, vec3( dot( gl_FragColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), ${a.grey.toFixed(3)} ),
            vec3( ${a.air.map((v) => v.toFixed(3)).join(', ')} ), ${a.amount.toFixed(3)} );`);
      };
      m.customProgramCacheKey = () => `${key}|air:${world}`;
      m.needsUpdate = true;
    }
  });
}
