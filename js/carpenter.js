// EERI: THE CARPENTER. Puts houses together out of real materials.
//
// Owner, 2026-12-27: "Level of the barn art is not great. Either make it better in
// 3D or order 2D that can be enhanced with 3D." This is both: planks, corrugated
// card and balsa cut out of the approved farm paintings (manifest `textures`:
// siding, ribs, timber, cardedge), on beams, windows and roofs that are really there.
//
// A house is a couple of hundred pieces and must not cost a couple of hundred draws,
// so nothing goes on the stage until done(): then everything made of one material is
// one mesh, each piece carrying its own colour.
import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=106';
import { craftMat, cutMat } from './craft.js?v=106';
import { pieceGeo } from './farm-cast.js?v=106';

const TAU = Math.PI * 2, PIN = '#d6a93c';
// how much of the world one copy of each picture covers: [across, up]
const SIZE = { siding: [3.4, 3.6], ribs: [2.5, 1.9], cardedge: [0.9, 0.22], farmwall: [3.6, 3.6], farmroof: [3.6, 3.6], barnwall: [3.4, 3.4], barnroof: [3.4, 3.4], millwall: [7.6, 3.6], millroof: [3.8, 3.8], housewall: [3.4, 3.4], houseroof: [3.8, 3.8], stationwall: [3.6, 3.6], stationroof: [3.0, 3.0], depotwall: [3.0, 3.0], depotroof: [3.6, 3.6] };
const jig = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };   // the same house every time

export function carpenter() {
  const heaps = new Map(), m4 = new THREE.Matrix4(), o = new THREE.Object3D(), col = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let n = 0;
  /** one piece: its shape, what it is made of, its colour, where it goes */
  const put = (geo, tex, colour, x, y, z, rz = 0, rx = 0, lit = 0) => {
    geo = geo.index ? geo.toNonIndexed() : geo;
    o.position.set(x, y, z); o.rotation.set(rx, 0, rz, 'XYZ'); o.updateMatrix(); m4.copy(o.matrix); nm.getNormalMatrix(m4);
    const key = lit ? 'lit' + lit : tex, h = heaps.get(key) || heaps.set(key, { tex, lit, p: [], n: [], u: [], c: [] }).get(key);
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv; col.set(colour); if (tex === 'timber') col.multiplyScalar(1.14);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m4); h.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); h.n.push(v.x, v.y, v.z);
      h.u.push(U.getX(i), U.getY(i)); h.c.push(col.r, col.g, col.b);
    }
    geo.dispose(); n++;
  };
  // the picture laid on from whichever side the face looks
  const wrap = (geo, f) => {
    geo = geo.index ? geo.toNonIndexed() : geo; const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.abs(N.getX(i)), b = Math.abs(N.getY(i)), c = Math.abs(N.getZ(i));
      U.setXY(i, ...(c >= a && c >= b ? f(x, y) : b >= a ? f(x, z) : f(z, y)));
    }
    return geo;
  };
  const tile = (tex) => { const [a, b] = SIZE[tex] || [1, 1]; return (x, y) => [x / a, y / b]; };
  const boxy = (w, h, d, r) => {
    r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
    const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelThickness: r, bevelSize: r, bevelSegments: 2 }); g.translate(0, 0, -d / 2 + r); return g;
  };

  const K = {
    put,
    /** a balsa beam from one point to another, its grain along it, pinned at the ends */
    beam(x0, y0, x1, y1, { t = 0.42, d = 0.26, z = 0.1, c = PAL.CLOUD, pins = 0, r = 0.05 } = {}) {
      const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), s = jig(n + L), long = t * 18, tone = mix(c, s > 0.5 ? '#ffffff' : '#000000', 0.05 * jig(n * 3 + 1));
      put(wrap(boxy(L, t, d, r), (x, y) => [x / long + s, Math.min(0.97, Math.max(0.03, y / t + 0.5))]), 'timber', tone, (x0 + x1) / 2, (y0 + y1) / 2, z, a);
      if (pins) for (const e of pins === 1 ? [0] : [-1, 1]) K.pin((x0 + x1) / 2 + Math.cos(a) * e * (L / 2 - t * 0.5), (y0 + y1) / 2 + Math.sin(a) * e * (L / 2 - t * 0.5), z + d / 2);
    },
    /** a brass split pin */
    pin(x, y, z, r = 0.11) {
      const g = new THREE.SphereGeometry(r, 12, 6, 0, TAU, 0, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1, 1, 0.6); put(g, 'bare', PIN, x, y, z);
      const q = new THREE.CylinderGeometry(r * 1.18, r * 1.18, 0.02, 14); q.rotateX(Math.PI / 2); put(q, 'bare', '#9a7426', x, y, z);
    },
    /** a sheet of planks or corrugated card */
    sheet(x0, y0, x1, y1, { tex = 'siding', c = PAL.CLOUD, z = 0, d = 0.06, turn = false } = {}) {
      const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, d), f = tile(tex), X = (x0 + x1) / 2, Y = (y0 + y1) / 2;
      put(wrap(g, (x, y) => (turn ? f(y + Y, x + X) : f(x + X, y + Y))), tex, c, X, Y, z);
    },
    /** the same, cut to a shape that is drawn where it stands */
    cut(shape, { tex = 'siding', c = PAL.CLOUD, z = 0, d = 0.06 } = {}) { put(wrap(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }), tile(tex)), tex, c, 0, 0, z); },
    /** the cut edge of a sheet of corrugated card */
    edge(x0, x1, y, { z = 0, t = 0.16, d = 0.08 } = {}) {
      const s = jig(y + x0), L = x1 - x0; put(wrap(new THREE.BoxGeometry(L, t, d), (x, yy) => [(x + L) / SIZE.cardedge[0] / (t / 0.22) + s, Math.min(0.98, Math.max(0.02, yy / t + 0.5))]), 'cardedge', '#ffffff', (x0 + x1) / 2, y, z);
    },
    flat(w, h, c, x, y, z, rz = 0, lit = 0, tex = 'bare') { put(wrap(new THREE.BoxGeometry(w, h, 0.05), (a, b) => [a / 1.6, b / 1.6]), tex, c, x, y, z, rz, 0, lit); },
    dot(r, c, x, y, z, lit = 0, seg = 26) { const g = new THREE.CylinderGeometry(r, r, 0.05, seg); g.rotateX(Math.PI / 2); put(g, 'bare', c, x, y, z, 0, 0, lit); },
    ring(r, t, c, x, y, z, arc = TAU) { put(new THREE.TorusGeometry(r, t, 10, 34, arc), 'bare', c, x, y, z); },

    /** A window you could lean out of. `y` is its middle. */
    window(x, y, w, h, { frame = PAL.CLOUD, glass = '#ffe3a0', lit = 0.55, z = 0.1, curtain = null, box = false, shutter = null, round = false } = {}) {
      if (round) {
        K.dot(w / 2, glass, x, y, z - 0.05, lit, 34); K.ring(w / 2, 0.16, frame, x, y, z);
        K.beam(x - w / 2, y, x + w / 2, y, { t: 0.11, d: 0.08, z, c: frame }); K.beam(x, y - w / 2, x, y + w / 2, { t: 0.11, d: 0.08, z, c: frame });
        for (let k = 0; k < 8; k++) K.pin(x + Math.cos((k + 0.5) / 8 * TAU) * w / 2, y + Math.sin((k + 0.5) / 8 * TAU) * w / 2, z + 0.15, 0.07);
        return;
      }
      const a = x - w / 2, b = x + w / 2, u = y - h / 2, t = y + h / 2, f = { t: 0.24, d: 0.24, z: z + 0.04, c: frame };
      K.flat(w, h, glass, x, y, z - 0.02, 0, lit);
      if (curtain) for (const s of [-1, 1]) {
        const q = new THREE.Shape(), X = x + s * w / 2; q.moveTo(X, t); q.lineTo(x + s * w * 0.06, t); q.quadraticCurveTo(x + s * w * 0.2, y + h * 0.05, x + s * w * 0.4, u + h * 0.12); q.lineTo(X, u + h * 0.1); q.closePath();
        put(wrap(new THREE.ExtrudeGeometry(q, { depth: 0.03, bevelEnabled: false }), (p, r) => [p / 1.2, r / 1.2]), 'felt', curtain, 0, 0, z + 0.01);
      }
      K.beam(x, u, x, t, { ...f, t: 0.12, d: 0.12, z }); K.beam(a, y, b, y, { ...f, t: 0.12, d: 0.12, z });
      K.beam(a, u, a, t, f); K.beam(b, u, b, t, f); K.beam(a - 0.22, t + 0.05, b + 0.22, t + 0.05, { ...f, t: 0.28 }); K.beam(a - 0.26, u - 0.05, b + 0.26, u - 0.05, { ...f, t: 0.24, d: 0.42 });
      if (shutter) for (const s of [-1, 1]) {
        const X = x + s * (w / 2 + 0.46), S = w * 0.4; K.sheet(X - S / 2, u, X + S / 2, t, { c: shutter, z: z - 0.01, d: 0.1 });
        for (const q of [0.2, 0.8]) K.beam(X - S / 2, u + h * q, X + S / 2, u + h * q, { t: 0.16, d: 0.08, z: z + 0.07, c: mix(shutter, '#ffffff', 0.12) });
      }
      if (box) {
        K.beam(a - 0.12, u - 0.36, b + 0.12, u - 0.36, { t: 0.4, d: 0.36, z: z + 0.16, c: '#b5603c' });
        const N = Math.round(w / 0.34); for (let k = 0; k < N; k++) {
          const X = a + 0.12 + (w - 0.24) * k / (N - 1), Y = u - 0.02 + jig(k * 7 + x) * 0.18, c = ['#ff6f91', '#ffd23c', '#ffffff', '#ff8a4c'][(k + Math.round(x)) % 4];
          K.dot(0.17, '#4f9a48', X + 0.08, Y - 0.12, z + 0.3, 0, 7); for (let j = 0; j < 5; j++) K.dot(0.075, c, X + Math.cos(j / 5 * TAU) * 0.1, Y + Math.sin(j / 5 * TAU) * 0.1, z + 0.38, 0, 9); K.dot(0.06, PIN, X, Y, z + 0.41, 0, 9);
        }
      }
    },
    /** A door standing open against the wall, on brass hinges at `x`. */
    door(x, y, w, h, { c = '#5f9a3c', rail = null, z = 0.14, s = 1 } = {}) {
      const a = Math.min(x, x + s * w), b = a + w, R = rail || mix(c, '#000000', 0.12), B = PAL.CLOUD;
      K.sheet(a, y, b, y + h, { c, z, d: 0.1 });
      for (const q of [y + 0.16, y + h - 0.16]) K.beam(a, q, b, q, { t: 0.32, d: 0.12, z: z + 0.08, c: R });
      K.beam(a + 0.12, y + 0.4, b - 0.12, y + h * 0.45, { t: 0.18, d: 0.08, z: z + 0.1, c: B }); K.dot(w * 0.24, '#ffe3a0', x + s * w / 2, y + h * 0.68, z + 0.12, 0.6, 24); K.ring(w * 0.24, 0.06, B, x + s * w / 2, y + h * 0.68, z + 0.14); K.pin(s > 0 ? b - 0.2 : a + 0.2, y + h * 0.42, z + 0.14, 0.12);
      for (const q of [0.2, 0.8]) K.beam(x - 0.18, y + h * q, x + 0.18, y + h * q, { t: 0.2, d: 0.12, z: z + 0.12, c: PIN });
    },
    /** THE FRAME that holds a wall up: sole, posts, eave, and a brace in every corner.
     *  `keep(x0, y0, x1, y1)` says whether a piece would stand in a doorway. */
    frame(a, b, y0, y1, { c, step = 4.6, mid = null, keep = () => true, in0 = 0, in1 = 0, sole = [a, b], across = [a, b], brace = true } = {}) {
      const A = a + in0, B = b - in1, N = Math.max(1, Math.round((B - A) / step)), X = [];
      for (let k = 0; k <= N; k++) X.push(A + (B - A) * k / N);
      X.forEach((x, k) => { const q = x + (k === 0 ? 0.24 : k === N ? -0.24 : 0); X[k] = q; K.beam(q, y0, q, y1, { t: 0.46, d: 0.24, z: 0.12, c, pins: 0 }); });
      K.beam(sole[0], y0 + 0.2, sole[1], y0 + 0.2, { t: 0.42, d: 0.3, z: 0.14, c });
      K.beam(a - 0.1, y1 - 0.26, b + 0.1, y1 - 0.26, { t: 0.52, d: 0.34, z: 0.16, c });
      if (mid) K.beam(across[0], mid, across[1], mid, { t: 0.4, d: 0.28, z: 0.14, c });
      X.forEach((x, k) => {
        K.pin(x, y1 - 0.26, 0.34, 0.13); K.pin(x, y0 + 0.2, 0.3); if (mid) K.pin(x, mid, 0.29);
        if (brace) for (const s of [-1, 1]) if ((s < 0 ? k > 0 : k < N)) for (const y of mid ? [y1 - 0.5, mid - 0.2] : [y1 - 0.5]) if (keep(x + s * 0.2, y - 0.95, x + s * 0.95, y)) K.beam(x + s * 0.14, y - 0.86, x + s * 0.86, y - 0.1, { t: 0.24, d: 0.16, z: 0.1, c });
      });
      return X;
    },
    /** A real roof: it leans back, in rows, each lying over the one below it. */
    roof(a, b, y, { c, rise = 3, run = 1.7, z = 1.2, rows = 3, hip = 1.4, trim = PAL.CLOUD, over = 0.55, tex = 'ribs' } = {}) {
      const L = Math.hypot(rise, run), lean = -Math.atan2(run, rise), A = a - over, B = b + over, f = tile(tex), each = L / rows;
      for (let k = 0; k < rows; k++) {
        const q0 = k / rows, q1 = Math.min(1, (k + 1.12) / rows), s = new THREE.Shape(), Y0 = q0 * L, Y1 = q1 * L;
        s.moveTo(A + hip * q0 - 0.06, 0); s.lineTo(B - hip * q0 + 0.06, 0); s.lineTo(B - hip * q1, Y1 - Y0); s.lineTo(A + hip * q1, Y1 - Y0); s.closePath();
        const g = wrap(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), f), up = 0.07 * (rows - k) * 0 + 0.07;
        put(g, tex, mix(c, k % 2 ? '#ffffff' : '#000000', 0.07), 0, y + q0 * rise + up * 0.4 * k, z - q0 * run + up * k * 0.6, 0, lean);
        K.edge(A + hip * q0 - 0.06, B - hip * q0 + 0.06, y + q0 * rise + 0.04 + up * 0.4 * k, { z: z - q0 * run + 0.1 + up * k * 0.6, t: 0.15 });
      }
      // what it lies on, so that it is a house from the side as well
      const t = new THREE.Shape(); t.moveTo(a, y); t.lineTo(b, y); t.lineTo(b - hip, y + rise - 0.1); t.lineTo(a + hip, y + rise - 0.1); t.closePath();
      put(wrap(new THREE.ExtrudeGeometry(t, { depth: 0.5, bevelEnabled: false }), f), tex, mix(c, '#000000', 0.3), 0, 0, z - run - 0.62);
      K.beam(A + hip - 0.1, y + rise + 0.06, B - hip + 0.1, y + rise + 0.06, { t: 0.32, d: 0.4, z: z - run, c: trim, pins: 2 });
      K.beam(A, y - 0.16, B, y - 0.16, { t: 0.4, d: 0.2, z: z + 0.02, c: trim, pins: 2 }); K.edge(A, B, y - 0.4, { z: z - 0.02, t: 0.13 });
    },
    /** a painted piece of a building kit (js/farm-cast.js), `w` wide, its middle at x, y. A kit's name with a * after it is one with the light on */
    piece(name, w, x, y, z, rz = 0, kit = 'farm_kit') { put(pieceGeo(kit.replace('*', ''), name, w), 'cut:' + kit, '#ffffff', x, y, z, rz); },
    /** a log with its end to us */
    log(x, y, z, r) { const q = new THREE.CylinderGeometry(r, r, 0.7, 20); q.rotateX(Math.PI / 2); put(q, 'balsa', '#7a4f33', x, y, z - 0.3); K.dot(r * 0.86, '#f2d5a0', x, y, z + 0.04); K.dot(r * 0.62, '#dfb478', x, y, z + 0.05); K.dot(r * 0.46, '#f2d5a0', x, y, z + 0.06); K.dot(r * 0.16, '#c9945a', x, y, z + 0.07, 0, 12); },
    /** a chimney of thick card bricks */
    chimney(x, y, h, { c = '#c4573f', w = 1.1, z = -0.1 } = {}) {
      put(wrap(new THREE.BoxGeometry(w * 0.94, h, 0.8), (p, q) => [p / 2, q / 2]), 'balsa', mix(c, '#000000', 0.35), x, y + h / 2, z);
      for (let k = 0, q = y + 0.16; q < y + h; q += 0.32, k++) for (let j = 0; j < 3; j++) { const X = x - w / 2 + (j + (k % 2 ? 0.5 : 0)) * w / 2.5 + 0.1; if (X < x + w / 2 - 0.05) put(boxy(Math.min(w / 2.5 - 0.05, x + w / 2 - X), 0.27, 0.12, 0.03), 'bare', mix(c, '#ffffff', 0.12 * jig(k * 5 + j)), X + Math.min(w / 2.5 - 0.05, x + w / 2 - X) / 2, q, z + 0.4); }
      K.beam(x - w / 2 - 0.16, y + h + 0.1, x + w / 2 + 0.16, y + h + 0.1, { t: 0.3, d: 1.1, z, c: PAL.CLOUD });
    },
    /** on to the stage: one mesh for each material */
    done(g) {
      const made = [];
      for (const h of heaps.values()) {
        const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(h.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(h.n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(h.u, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(h.c, 3));
        const m = h.tex.startsWith('cut:') ? cutMat(h.tex.slice(4).replace('*', ''), h.tex.endsWith('*') ? { vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.6 } : { vertexColors: true }) : h.lit ? new THREE.MeshBasicMaterial({ vertexColors: true }) : craftMat('#ffffff', h.tex === 'bare' ? null : h.tex, { vertexColors: true });
        const o = new THREE.Mesh(q, m); g.add(o); made.push(o);
      }
      heaps.clear(); return made;
    },
  };
  return K;
}
