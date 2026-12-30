// EERI — manipulable world pieces (ART_BRIEF §5.1): the things a machine
// digs, lifts or breaks. 3D rather than cutouts, because they are moved and
// changed in play.
//
// Each piece ships all of its states as sibling nodes (state0/state1/…) and
// the game shows exactly one at a time. That is the whole contract, so a
// real GLB drops in behind the same seam as everything else — see
// assets/README.md. Below is the code-built placeholder.
//
// The rule the art brief states and this file obeys: draw the CHANGE. A
// half-dug bank is not a shorter bank — it has a fresh cut face and spill
// at its foot.

import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=126';
import { craftMat, craftBox, snugBox } from './craft.js?v=126';

export function buildBankModel(rows = 3, width = 5) {
  const root = new THREE.Group();
  const nodes = {};
  const M = (c) => craftMat(c, 'balsa');
  const box = (parent, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(snugBox(w, h, d), M(c));
    m.position.set(x, y, z); parent.add(m); return m;
  };

  // one state per remaining height: state0 = untouched, and each later
  // state is a shorter bank with a cut face the bucket has left behind.
  // The face BANDS, same as the level's own section (js/level.js) — a flat
  // brown rectangle is a box, and this is supposed to be earth.
  for (let s = 0; s < rows; s++) {
    const h = rows - s;                       // tiles still standing
    const g = new THREE.Group(); g.name = `state${s}`;
    for (let r = 0; r < h; r++) {             // strata, darkening downward
      const t = h === 1 ? 1 : r / (h - 1);
      box(g, width, 1, 1.6, mix(PAL.EARTH[0], PAL.EARTH[2], 0.25 + t * 0.6),
        width / 2, r + 0.5, 0);
    }
    box(g, width, 0.16, 1.66, PAL.EARTH[2], width / 2, h - 0.08, 0);   // sunlit crown
    if (s === 0) {
      box(g, width, 0.14, 1.7, PAL.GREEN, width / 2, h - 0.02, 0);     // untouched: still turfed
    } else {
      // the cut face: raw, lighter, and it spills at the foot
      box(g, width, 0.1, 1.72, PAL.EARTH[3], width / 2, h - 0.05, 0);
      for (let i = 0; i < 5 + s * 3; i++) {
        const a = (i * 2.39) % 1, b = (i * 0.77) % 1;
        const r = 0.12 + b * 0.16;
        const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), M(mix(PAL.EARTH[1], PAL.EARTH[3], b)));
        sp.position.set(a * width, r * 0.8, (b - 0.5) * 1.3);
        sp.rotation.set(a * 6, b * 6, a * 3);
        g.add(sp);
      }
    }
    // ---- READ ME AS DIGGABLE (owner, 2026-08-15) --------------------
    // CLAUDE_HANDOFF's rule stands and this obeys it: the sign labels the
    // OBSTACLE, never the machine and never the controls, and there is no
    // explanatory text beside the excavator. It goes ON the bank.
    //
    // The arrows are ▲ and ▼ because those are the two buttons that work
    // the boom — the same glyphs the hint line and the pad plate use, so
    // what you read on the dirt is what you press. They stand on the face
    // of the wall, which is the thing you are being asked to act on.
    //
    // Only on the standing states: once the bank is dug flat there is
    // nothing left to label, and a sign on a hole is a leftover.
    if (h > 0) {
      const face = 0.9;                       // just proud of the cut face
      const arrow = (up, y) => {
        const a = new THREE.Group();
        // a flat chevron, built from two bars — no text, no glyph font, and
        // it reads at 32px because it is a shape rather than a character
        for (const dir of [-1, 1]) {
          const bar = new THREE.Mesh(snugBox(0.42, 0.13, 0.08), M(PAL.MACHINE));
          bar.position.set(dir * 0.14, 0, 0);
          bar.rotation.z = dir * (up ? -0.7 : 0.7);
          a.add(bar);
        }
        a.position.set(width / 2, y, face);
        g.add(a);
        return a;
      };
      // The pair sits TOGETHER at the top and the sign goes below it: up and
      // down are one instruction ("this is the thing the boom works"), and
      // the first cut put the board between them, which hid the ▼ entirely.
      arrow(true, h - 0.45);                  // ▲ raise the boom
      if (h >= 2) arrow(false, h - 0.95);     // ▼ and dig it down

      // the sign itself: a small construction board bolted to the face
      const sign = new THREE.Group();
      const board = new THREE.Mesh(snugBox(1.5, 0.5, 0.1), M(PAL.MACHINE));
      sign.add(board);
      const edge = new THREE.Mesh(snugBox(1.56, 0.09, 0.11), M(PAL.INK));
      edge.position.y = -0.29; sign.add(edge);
      // hazard chevrons along the board, the site's own danger language
      for (let i = 0; i < 5; i++) {
        const st = new THREE.Mesh(snugBox(0.1, 0.34, 0.12), M(PAL.INK));
        st.position.set(-0.56 + i * 0.28, 0.02, 0.01);
        st.rotation.z = 0.42;
        sign.add(st);
      }
      // …and the board only while there is wall to put it on. On the last
      // standing tile there is no room, and a sign crowding a one-tile lip
      // reads as clutter rather than as an instruction.
      if (h >= 2) {
        sign.position.set(width / 2, h - 1.75, face + 0.08);
        g.add(sign);
      }
    }

    root.add(g); nodes[`state${s}`] = g;
  }
  return { root, nodes };
}

// ---- the sheet: mangled aluminium, flattened a pass at a time ------------
// The same "read the change" rule as the bank, in a different material: a
// half-flattened sheet is not a shorter bank — the buckled rows go DOWN
// under the drum, and what is left keeps its jagged, torn edges rather than
// just getting shorter and tidier.
export function buildSheetModel(rows = 3, width = 5) {
  const root = new THREE.Group();
  const nodes = {};
  const M = (c) => craftMat(c, 'balsa');

  for (let s = 0; s < rows; s++) {
    const h = rows - s;                       // passes still owed
    const g = new THREE.Group(); g.name = `state${s}`;
    for (let r = 0; r < h; r++) {
      const t = h === 1 ? 1 : r / (h - 1);
      const panelC = mix(PAL.STEEL[0], PAL.STEEL[2], 0.2 + t * 0.5);
      const plate = new THREE.Mesh(snugBox(width, 1, 1.5), M(panelC));
      plate.position.set(width / 2, r + 0.5, 0);
      // the buckle: every panel kinks at a slightly different angle, which
      // is what reads as MANGLED rather than as a tidy stacked slab
      plate.rotation.z = (((r * 7) % 5) - 2) * 0.035;
      g.add(plate);
    }
    if (s === 0) {
      // untouched: the sheet still carries its own rivet line and a hazard
      // stripe, the site's own danger language
      const top = new THREE.Mesh(snugBox(width, 0.1, 1.56), M(PAL.STEEL[3]));
      top.position.set(width / 2, h - 0.02, 0); g.add(top);
      for (let i = 0; i < Math.ceil(width / 0.7); i++) {
        const st = new THREE.Mesh(snugBox(0.32, 0.08, 1.58), M(i % 2 ? PAL.HAZARD : PAL.INK));
        st.position.set(0.35 + i * 0.7, h + 0.02, 0);
        g.add(st);
      }
    } else {
      // flattened: a duller, drum-pressed top — no stripe left to warn with
      const top = new THREE.Mesh(snugBox(width, 0.08, 1.5), M(PAL.STEEL[1]));
      top.position.set(width / 2, h - 0.01, 0); g.add(top);
    }
    // torn scrap curling off the leading edge — the tell that this is metal
    // being bent, not earth being dug
    for (let i = 0; i < 3 + s; i++) {
      const a = (i * 2.39) % 1, b = (i * 0.77) % 1;
      const curl = new THREE.Mesh(snugBox(0.4 + b * 0.3, 0.05, 0.22),
        M(mix(PAL.STEEL[0], PAL.STEEL[2], b)));
      curl.position.set(a * width, h + 0.05 + b * 0.15, (b - 0.5) * 1.5);
      curl.rotation.set(a * 3, b * 4, 0.6 + a * 0.8);
      g.add(curl);
    }
    root.add(g); nodes[`state${s}`] = g;
  }
  return { root, nodes };
}

// ---- the girder: stacked → slung → seated as a span ----------------------
// State origins are the contract (assets/README.md): state0 sits on the
// ground under the stack centre, state1 hangs from `grip` at its origin,
// state2 is the span — centre of the walked row, top face at +1 (one tile
// deep, because it is stood on).

export function buildGirderModel(len = 9.8) {
  const root = new THREE.Group();
  const nodes = {};
  const M = (c) => craftMat(c, 'balsa');
  const box = (parent, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(snugBox(w, h, d), M(c));
    m.position.set(x, y, z); parent.add(m); return m;
  };

  // one girder shape for every state — chords, web posts, and the end
  // bolt-plates, in the level's own girder language
  const girder = (parent, y) => {
    box(parent, len, 0.24, 1.0, PAL.STEEL[1], 0, y + 0.88, 0);   // top chord
    box(parent, len, 0.24, 1.0, PAL.STEEL[1], 0, y + 0.12, 0);   // bottom chord
    for (let x = -len / 2 + 0.6; x < len / 2 - 0.2; x += 1.8) {
      box(parent, 0.16, 0.62, 0.8, PAL.STEEL[2], x, y + 0.5, 0); // web posts
    }
    for (const ex of [-len / 2 + 0.14, len / 2 - 0.14]) {         // end plates
      box(parent, 0.16, 1.0, 1.02, PAL.STEEL[0], ex, y + 0.5, 0);
    }
  };

  // state0 — STACKED: waiting on two timber trestles
  const s0 = new THREE.Group(); s0.name = 'state0';
  for (const dx of [-len * 0.3, len * 0.3]) {
    box(s0, 0.9, 0.5, 1.2, PAL.EARTH[0], dx, 0.25, 0);
  }
  girder(s0, 0.5);

  // READ ME AS LIFTABLE (owner, 2026-08-27 playtest: "the girder is not
  // too readable and needs some visual guide like arrows again"). The bank
  // already wears this exact sign for the same reason — no text, a shape
  // that reads at 32px, and it stands on the thing you act ON rather than
  // near a control legend. One arrow: ▼ is the only button this puzzle
  // uses (hold it near the stack), so a matched pair would be teaching a
  // second button that does not exist here.
  {
    const chevron = new THREE.Group();
    for (const dir of [-1, 1]) {
      const bar = new THREE.Mesh(snugBox(0.42, 0.13, 0.08), M(PAL.MACHINE));
      bar.position.set(dir * 0.14, 0, 0);
      bar.rotation.z = dir * 0.7;             // both point down
      chevron.add(bar);
    }
    chevron.position.set(0, 1.55, 0.62);
    s0.add(chevron);
  }
  root.add(s0); nodes.state0 = s0;

  // state1 — SLUNG: hanging under the grip by two chains
  const s1 = new THREE.Group(); s1.name = 'state1';
  const grip = new THREE.Group(); grip.name = 'grip'; s1.add(grip); nodes.grip = grip;
  const drop = 1.6;                       // girder top rides this far under the bucket
  box(s1, 0.34, 0.16, 0.3, PAL.DARK, 0, -0.06, 0);               // the shackle
  for (const dx of [-len * 0.27, len * 0.27]) {
    // chain leg: grip (0,0) down to the top chord at (dx, -drop + 0.94)
    const ty = -drop + 0.94;
    const L = Math.hypot(dx, ty);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, L, 6), M(PAL.DARK));
    ch.position.set(dx / 2, ty / 2, 0);
    ch.rotation.z = Math.atan2(-dx, ty);
    s1.add(ch);
  }
  girder(s1, -drop);
  root.add(s1); nodes.state1 = s1;

  // state2 — SEATED: the span, flat top exactly one tile up
  const s2 = new THREE.Group(); s2.name = 'state2';
  girder(s2, 0);
  root.add(s2); nodes.state2 = s2;

  return { root, nodes };
}

export class Girder {
  // def = the site's girder block: { stackX, gap: {c0, c1, cy}, seat, spanLen }
  constructor(scene, level, def, asset) {
    this.level = level; this.def = def;
    this.state = 0;                       // 0 stacked · 1 slung · 2 seated
    this.n = asset.nodes;
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.group.position.set(def.stackX, level.groundTop(def.stackX, 8), 0);
    this.sway = 0;
    this._v = new THREE.Vector3();
    scene.add(this.group);

    // how far the slung load hangs below the grip — measured off the asset,
    // so a live GLB with its own chain length keeps the ground-rest honest
    this.group.updateWorldMatrix(true, true);
    const bb = new THREE.Box3().setFromObject(this.n.state1);
    this.n.grip.getWorldPosition(this._v);
    this.dropDepth = this._v.y - bb.min.y;

    // THE DROP TARGET. The stack's own sign says "lift here"; this says
    // "put it here" — a pair of chevrons pointing DOWN into the gap, hung
    // at seat height over the near lip, since the far lip is off toward
    // the machine's approach and the near one is what you are looking at
    // while carrying. Built once, moved never: it marks a place in the
    // LEVEL, not a state of the girder, so it does not ride the sway the
    // slung load gets. Visible only while state 1 (carrying) — a marker
    // over an empty stack or a filled gap is answering a question nobody
    // is asking any more.
    this.mark = new THREE.Group();
    const markM = craftMat(PAL.MACHINE, 'balsa');
    const markY = def.gap.cy + 2.3;
    for (const [ox, oz] of [[-0.3, 0], [0.3, 0]]) {
      for (const dir of [-1, 1]) {
        const bar = new THREE.Mesh(snugBox(0.34, 0.1, 0.07), markM);
        bar.position.set(ox + dir * 0.1, 0, oz);
        bar.rotation.z = dir * 0.7 + Math.PI;   // both pairs point down
        this.mark.add(bar);
      }
    }
    this.mark.position.set((def.gap.c0 + def.gap.c1 + 1) / 2, markY, 0);
    this.mark.visible = false;
    scene.add(this.mark);

    // dust thrown when the span lands — pooled, so the seat has weight
    this.spray = [];
    const geo = new THREE.DodecahedronGeometry(0.14, 0);
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(geo, craftMat(PAL.EARTH[2], 'card'));
      m.visible = false; m.life = 1;
      this.spray.push(m); scene.add(m);
    }
    this.show();
  }

  show() {
    for (let s = 0; s < 3; s++) this.n[`state${s}`].visible = (s === this.state);
    this.mark.visible = this.state === 1;
  }

  // off the stack and onto the hook — the machine now carries it
  sling() {
    if (this.state !== 0) return false;
    this.state = 1; this.show();
    return true;
  }

  // lowered in at the lip: the span fills the MAP row, so the bridged gap
  // is a fact about the level — the same honesty as the dig
  seat() {
    if (this.state !== 1) return false;
    const g = this.def.gap;
    this.level.fillRow(g.c0, g.c1, g.cy);
    this.state = 2; this.show();
    this.group.rotation.z = 0;
    this.group.position.set((g.c0 + g.c1 + 1) / 2, g.cy, 0);
    // dust off both lips
    let n = 0;
    for (const p of this.spray) {
      if (p.life < 1 || n >= 8) continue;
      const lip = (n % 2 === 0) ? g.c0 : g.c1 + 1;
      n++;
      p.life = 0; p.visible = true;
      p.position.set(lip + (Math.random() - 0.5) * 1.2, g.cy + 1, (Math.random() - 0.5) * 1.2);
      p.vx = (lip < this.group.position.x ? -1 : 1) * (0.8 + Math.random() * 1.6);
      p.vy = 2.6 + Math.random() * 2.2;
    }
    return true;
  }

  update(dt, exc) {
    for (const p of this.spray) {
      if (p.life >= 1) { p.visible = false; continue; }
      p.life = Math.min(1, p.life + dt / 0.9);
      p.vy -= 26 * dt;
      p.position.x += p.vx * dt;
      p.position.y += p.vy * dt;
      p.rotation.x += dt * 7; p.rotation.z += dt * 5;
      if (p.life >= 1) p.visible = false;
    }
    // the target marker bobs on its own clock — small and slow, since a
    // fast pulse this close to the ride's own camera shake would just be
    // more noise rather than a signal
    if (this.mark.visible) {
      this._bob = (this._bob || 0) + dt;
      this.mark.position.y = this.def.gap.cy + 2.3 + Math.sin(this._bob * 2.4) * 0.12;
    }
    if (this.state !== 1 || !exc) return;
    // slung: the grip rides the bucket, the load trails the drive. If the
    // bucket comes down too far the chains go slack and the load RESTS on
    // the ground — it never sinks into it. Over a gap there is no ground,
    // so it hangs free, which is exactly what lowering-in looks like.
    exc.bucketWorld(this._v);
    let y = this._v.y - 0.1;
    const gy = this.level.groundTop(this._v.x, Math.max(this._v.y, 5));
    if (gy > -3) y = Math.max(y, gy + this.dropDepth - 0.02);
    this.group.position.set(this._v.x, y, 0);
    this.sway += ((-exc.vx * 0.055) - this.sway) * Math.min(1, 3 * dt);
    this.group.rotation.z = this.sway;
  }
}

// ---- the brick wall: intact → cracked → rubble ---------------------------
// The third manipulable piece, and the ball's job. The brief's rule holds
// here more than anywhere: "rubble is a different silhouette from a wall.
// Draw the change, do not just erase." So the cracked state keeps its full
// height and loses its face, and the rubble state is a low heap that is
// nothing like a shorter wall.

export function buildWallModel(rows = 4, width = 5) {
  const root = new THREE.Group();
  const nodes = {};
  const M = (c) => craftMat(c, 'balsa');
  const box = (parent, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(snugBox(w, h, d), M(c));
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const BRICK = mix(PAL.EARTH[1], PAL.HAZARD, 0.32);
  const BRICK_DK = mix(BRICK, PAL.INK, 0.3);
  const MORTAR = mix(PAL.STEEL[3], PAL.EARTH[3], 0.4);

  // courses of brick, offset every other row — the one detail that says
  // "wall" instead of "block" at any distance
  const courses = (parent, h, skip = () => false) => {
    for (let r = 0; r < h; r++) {
      box(parent, width, 0.06, 1.62, MORTAR, width / 2, r + 0.97, 0);   // bed joint
      for (let b = 0; b < width * 2; b++) {
        if (skip(r, b)) continue;
        const off = (r % 2) * 0.25;
        const x = b * 0.5 + off;
        if (x > width - 0.1) continue;
        box(parent, 0.44, 0.86, 1.6, b % 3 === 1 ? BRICK_DK : BRICK, x + 0.25, r + 0.5, 0);
      }
    }
  };

  // state0 — INTACT
  const s0 = new THREE.Group(); s0.name = 'state0';
  courses(s0, rows);
  box(s0, width + 0.24, 0.22, 1.7, MORTAR, width / 2, rows - 0.05, 0);   // coping
  root.add(s0); nodes.state0 = s0;

  // state1 — CRACKED: full height, but the face is broken open and the top
  // course has started to go. It still blocks; it just tells you it will not
  // block for long.
  const s1 = new THREE.Group(); s1.name = 'state1';
  const gone = (r, b) => (r === rows - 1 && b > width) || (r === rows - 2 && b > width * 1.5)
    || (r === 1 && b === 3) || (r === 2 && b === 4);
  courses(s1, rows, gone);
  for (let i = 0; i < 7; i++) {                                          // fallen brick at the foot
    const a = (i * 2.39) % 1, b = (i * 0.77) % 1;
    const br = box(s1, 0.4, 0.24, 0.5, i % 2 ? BRICK_DK : BRICK, a * width, 0.12, (b - 0.5) * 1.2);
    br.rotation.z = (a - 0.5) * 0.9;
  }
  root.add(s1); nodes.state1 = s1;

  // state2 — RUBBLE: a low heap. A different silhouette, not a short wall.
  const s2 = new THREE.Group(); s2.name = 'state2';
  for (let i = 0; i < 26; i++) {
    const a = (i * 2.39) % 1, b = (i * 0.77) % 1, c = (i * 1.31) % 1;
    const h = 0.5 - Math.abs(a - 0.5) * 0.7;                             // heaped in the middle
    const br = box(s2, 0.38 + c * 0.16, 0.22, 0.46, i % 3 ? BRICK : BRICK_DK,
      a * width, 0.12 + b * h, (c - 0.5) * 1.3);
    br.rotation.set(0, c * 3, (a - 0.5) * 1.3);
  }
  box(s2, width, 0.16, 1.5, mix(BRICK_DK, PAL.INK, 0.35), width / 2, 0.06, 0);  // dust bed
  root.add(s2); nodes.state2 = s2;

  return { root, nodes };
}

export class Wall {
  // rect = { c0, c1, cy0, rows } in cells; the map is the collision
  constructor(scene, level, rect, asset) {
    this.level = level; this.rect = rect;
    this.hits = 0;
    this.n = asset.nodes; this.kind = asset.plain ? asset : null;      // js/work-kinds.js
    if (this.kind) this.kind.at = [rect.c0, rect.cy0];
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.group.position.set(rect.c0, rect.cy0, 0);
    scene.add(this.group);

    this.shake = 0;
    this.spray = [];
    const geo = snugBox(0.3, 0.18, 0.34);
    for (let i = 0; i < 22; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({
        color: mix(PAL.EARTH[1], PAL.HAZARD, 0.32),
      }));
      m.visible = false; m.life = 1;
      this.spray.push(m); scene.add(m);
    }
    this.show();
  }

  get cracked() { return this.hits === 1; }
  get cleared() { return this.hits >= 2; }

  show() {
    if (this.kind) { this.kind.show(this.hits); return; }
    for (let s = 0; s < 3; s++) {
      if (this.n[`state${s}`]) this.n[`state${s}`].visible = (s === Math.min(this.hits, 2));
    }
  }

  // one swing. The first lands and cracks it; the second brings it down and
  // takes the rows OUT OF THE MAP, so the way through is a fact about the
  // level and not about the picture — the same honesty as the dig.
  strike() {
    if (this.cleared) return false;
    this.hits++;
    if (this.cleared) {
      for (let r = 0; r < this.rect.rows; r++) {
        this.level.clearRow(this.rect.c0, this.rect.c1, this.rect.cy0 + r);
      }
    }
    // …and the PICTURE says so too. Nothing asked for this until v17: the
    // wall was gone from the map and still standing on the screen, and he
    // walked through solid brick.
    this.show();
    this.shake = 1;
    if (this.kind) return true;                  // it does its own falling down
    let n = 0;
    for (const p of this.spray) {
      if (p.life < 1 || n >= (this.cleared ? 14 : 6)) continue;
      n++;
      p.life = 0; p.visible = true;
      p.position.set(
        this.rect.c0 + Math.random() * (this.rect.c1 - this.rect.c0 + 1),
        this.rect.cy0 + Math.random() * this.rect.rows,
        (Math.random() - 0.5) * 1.2,
      );
      p.vx = (Math.random() - 0.35) * 5;
      p.vy = 2.6 + Math.random() * 4;
    }
    return true;
  }

  update(dt) {
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt / 0.35);
      this.group.position.x = this.rect.c0 + Math.sin(this.shake * 46) * 0.09 * this.shake;
    }
    for (const p of this.spray) {
      if (p.life >= 1) { p.visible = false; continue; }
      p.life = Math.min(1, p.life + dt / 1.1);
      p.vy -= 26 * dt;
      p.position.x += p.vx * dt;
      p.position.y += p.vy * dt;
      p.rotation.x += dt * 9; p.rotation.z += dt * 6;
      if (p.life >= 1) p.visible = false;
    }
  }
}

export class Bank {
  // rect = { c0, c1, cy0, rows } in cells; the map is the collision
  constructor(scene, level, rect, asset) {
    this.level = level; this.rect = rect;
    this.dug = 0;
    this.n = asset.nodes; this.kind = asset.plain ? asset : null;      // js/work-kinds.js
    if (this.kind) this.kind.at = [rect.c0, rect.cy0];
    this.states = rect.rows;
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.group.position.set(rect.c0, rect.cy0, 0);
    scene.add(this.group);

    // dirt thrown by the bucket — pooled, so a dig has weight
    this.spray = [];
    const geo = new THREE.DodecahedronGeometry(0.16, 0);
    for (let i = 0; i < 26; i++) {   // twelve a bite, and strokes overlap
      const m = new THREE.Mesh(geo, craftMat(PAL.EARTH[2], 'card'));
      m.visible = false; m.life = 1;
      this.spray.push(m); scene.add(m);
    }
    this.show();
  }

  get remaining() { return this.rect.rows - this.dug; }
  get cleared() { return this.remaining <= 0; }

  // ARMED: the machine is close enough to dig this. The bank answers by
  // lifting a little and breathing — a thing you can act on has to look
  // different from a thing you cannot, and until now nothing on screen said
  // which was which until the first row had already gone.
  arm(on, t) {
    if (this.cleared) { this.group.position.y = this.rect.cy0; return; }
    this.armed = on;
    const lift = on ? 0.06 + Math.sin(t * 7) * 0.035 : 0;
    this.group.position.y = this.rect.cy0 + lift;
  }

  show() {
    if (this.kind) { this.kind.show(this.dug); return; }
    for (let s = 0; s < this.states; s++) {
      if (this.n[`state${s}`]) this.n[`state${s}`].visible = (s === this.dug);
    }
  }

  // one bucketful: the top row leaves the MAP, so the level really did change
  dig() {
    if (this.cleared) return false;
    const cy = this.rect.cy0 + this.remaining - 1;
    this.level.clearRow(this.rect.c0, this.rect.c1, cy);
    this.dug++;
    this.show();
    // throw dirt off the cut
    if (this.kind) return true;                  // it does its own falling down
    let n = 0;
    for (const p of this.spray) {
      if (p.life < 1 || n >= 12) continue;   // a bucketful throws more than six
      n++;
      p.life = 0; p.visible = true;
      p.position.set(this.rect.c0 + Math.random() * (this.rect.c1 - this.rect.c0 + 1), cy + 1, (Math.random() - 0.5) * 1.2);
      p.vx = -1.4 - Math.random() * 2.2;
      p.vy = 3.4 + Math.random() * 2.6;
    }
    return true;
  }

  update(dt) {
    for (const p of this.spray) {
      if (p.life >= 1) { p.visible = false; continue; }
      p.life = Math.min(1, p.life + dt / 0.9);
      p.vy -= 26 * dt;
      p.position.x += p.vx * dt;
      p.position.y += p.vy * dt;
      p.rotation.x += dt * 7; p.rotation.z += dt * 5;
      if (p.life >= 1) p.visible = false;
    }
  }
}

// ---- the sheet, runtime: flattened a pass at a time, no hold required ----
// Same shape as Bank (rect, dug, remaining, cleared, show), because the map
// edit is identical — clearRow, one row at a time. What differs is who
// calls flatten() and why: main.js's own drive loop, on dwell time over the
// unflattened rows, never a held button.
export class Sheet {
  constructor(scene, level, rect, asset) {
    this.level = level; this.rect = rect;
    this.dug = 0;
    this.n = asset.nodes; this.kit = asset.press ? asset : null;      // js/work-kinds.js
    this.states = rect.rows;
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.group.position.set(rect.c0, rect.cy0, 0);
    scene.add(this.group);

    // sparks off the drum, not dirt off a bucket
    this.spray = [];
    const geo = snugBox(0.1, 0.05, 0.1);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(geo, craftMat(this.kit ? '#ffffff' : mix(PAL.MACHINE, PAL.STEEL[3], 0.4), 'balsa'));
      m.visible = false; m.life = 1;
      this.spray.push(m); scene.add(m);
    }
    this.show();
  }

  get remaining() { return this.rect.rows - this.dug; }
  get cleared() { return this.remaining <= 0; }

  show() {
    for (let s = 0; s < this.states; s++) {
      if (this.n[`state${s}`]) this.n[`state${s}`].visible = (s === this.dug);
    }
  }

  debug() { return this.kit?.debug() ?? null; }

  // one pass of the drum: the top row leaves the map, same fact as a dig
  flatten() {
    if (this.cleared) return false;
    const cy = this.rect.cy0 + this.remaining - 1;
    this.level.clearRow(this.rect.c0, this.rect.c1, cy);
    this.dug++; this.kit?.press(this.remaining);
    this.show();
    let n = 0;
    for (const p of this.spray) {
      if (p.life < 1 || n >= 5) continue;
      n++;
      p.life = 0; p.visible = true;
      p.position.set(this.rect.c0 + Math.random() * (this.rect.c1 - this.rect.c0 + 1), cy + 0.6, (Math.random() - 0.5) * 1.5);
      p.vx = (Math.random() - 0.5) * 3.4;
      p.vy = 2.6 + Math.random() * 2.4;
    }
    return true;
  }

  update(dt) {
    this.kit?.step(dt);
    for (const p of this.spray) {
      if (p.life >= 1) { p.visible = false; continue; }
      p.life = Math.min(1, p.life + dt / 0.5);
      p.vy -= 26 * dt;
      p.position.x += p.vx * dt;
      p.position.y += p.vy * dt;
      p.rotation.x += dt * 12; p.rotation.z += dt * 10;
      if (p.life >= 1) p.visible = false;
    }
  }
}

// ---- THE FLOODED TRENCH, and the pump that empties it --------------------
//
// World 2's own verb (DESIGN §6.6, §8.4), and until now the only one of the
// four that existed on paper and nowhere else. `js/parts.js`'s `flooded()`
// has been complete for months — pit, deep water, a `drained` floor for the
// prover, `clears: 'drain'` — and `js/rooms.js` says out loud in LEVEL 4
// why no level used it: *"The excavator/bank at the peak is intentionally a
// GREYBOX PROXY for the planned pump/flooded-trench ride."* This is the
// thing that proxy was standing in for.
//
// THE WATER IS NOT THE GRID'S WATER. A '~' tile is SHALLOW water — a floor
// you wade through, drawn by level.js over its own bed. A flooded trench is
// the opposite: `flooded()` stamps the rows EMPTY, so to the collision map
// it is a hole, exactly as DESIGN §6.6 requires ("water is PAINTED and never
// entered… a pit that costs a life"). Nothing was drawing anything in it.
// So the water here is this piece's own, and draining it is the one moment
// in the game where a hole becomes a floor while you are looking at it.
//
// Draw the CHANGE, per this file's rule at the top: the surface DROPS a
// step per pass rather than fading, and the wet walls it uncovers stay
// darker than the dry earth above them, because a trench that has just been
// emptied is not the same colour as one that was never full.
export class Flood {
  constructor(scene, level, rect, look = null, passes = 3) {
    this.level = level; this.rect = rect;
    this.passes = passes; this.done = 0;
    this.group = new THREE.Group();
    scene.add(this.group);

    const w = rect.c1 - rect.c0 + 1;
    const cx = (rect.c0 + rect.c1) / 2 + 0.5;

    // the wet sides, uncovered as the level falls — drawn once, always
    // there, and simply revealed by the surface dropping past them
    const wall = craftBox(w, 2.2, 1.5, craftMat(mix(PAL.WATER_DK, PAL.INK, 0.45), 'card'));
    wall.position.set(cx, rect.cy - 0.6, 0);
    this.group.add(wall);

    // THE WATER ITSELF: three sheets of blue card with a wave cut along the
    // top, one behind the other, rocking. It was one flat felt lid seen edge
    // on, and in a picture of the level it was a dark box: nobody could have
    // said what the pump was for. Blue and not the puddles' green, because
    // telling SHALLOW from DEEP is the level's real difficulty (palette.js).
    this.water = new THREE.Group();
    this.sheets = [];
    const cut = (colour, z, dy, step, high) => {
      const s = new THREE.Shape(), n = Math.round(w / step), k = w / n;
      s.moveTo(-w / 2, -2.6); s.lineTo(-w / 2, 0);
      for (let q = 0; q < n; q++) {
        const x = -w / 2 + q * k;
        s.quadraticCurveTo(x + k * 0.5, high * 2, x + k, 0);
      }
      s.lineTo(w / 2, -2.6); s.closePath();
      if (look) colour = look[this.sheets.length];
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), new THREE.MeshLambertMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.22 }));
      m.position.set(0, dy, z);
      this.water.add(m); this.sheets.push(m);
    };
    cut('#d8f4fa', 0.50, 0.17, 0.84, 0.15);
    cut('#45b4dc', 0.62, 0.05, 0.84, 0.15);
    cut('#d8f4fa', 0.70, -0.38, 1.0, 0.13);
    cut('#2f8fc4', 0.76, -0.47, 1.0, 0.13);
    cut('#2272a8', 0.82, -1.05, 1.25, 0.12);
    this.group.add(this.water);
    this.place();
  }

  get remaining() { return this.passes - this.done; }
  get cleared() { return this.remaining <= 0; }

  // where the surface sits for the number of passes done so far. Full at
  // the top of the trench, and one step lower each pass.
  place() {
    const y = this.rect.cy + 0.8 - (this.done / this.passes) * 2.0;
    this.water.position.set((this.rect.c0 + this.rect.c1) / 2 + 0.5, y, 0);
    this.water.visible = !this.cleared;
    // the bed: what is below it has gone down the pump's own hose
    const bed = this.rect.cy - 1.7;
    this.water.scale.y = Math.min(1, Math.max(0.2, (y - bed) / 2.5));
  }

  update(t) {
    for (let i = 0; i < this.sheets.length; i++) {
      this.sheets[i].position.x = Math.sin(t * 1.3 + (i >> 1) * 2.1) * 0.1;
    }
  }

  // One pass of the pump. The last one hands the floor back: the trench
  // stops being a hole in the COLLISION MAP, not merely in the picture —
  // the same honesty `Sheet.flatten()` and the girder's seat are held to
  // ("the span is a fact too", js/level.js).
  drain() {
    if (this.cleared) return false;
    this.done++;
    this.place();
    if (this.cleared) this.level.fillRow(this.rect.c0, this.rect.c1, this.rect.cy);
    return true;
  }
}
