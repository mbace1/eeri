// EERI — the level. Design and collision live on an honest tile grid
// (ART_BRIEF §4); the dressing is drawn over it, but a standable lip is a
// tile edge, exactly. Collision never comes from artwork.
//
// World units = tiles. Cell (c, cy) spans x [c, c+1), y [cy, cy+1);
// cy counts up from the bottom of the map.
//
// v6: rooms are assembled from js/parts.js and compiled here — see rooms.js.
// each site is one room built on the same grammar: a kid-shaped obstacle,
// a machine-shaped lock, and an exit only the pair of them opens.

import * as THREE from 'three';
import { PAL, mix } from './palette.js?v=89';
import { EARTH_FOR } from './ground.js?v=89';
import { grass, grassTop } from './paper.js?v=89';
import { craftMat, craftBox, craft, cutQuad } from './craft.js?v=89';

import { shallow, bouncer, conveyor, LADDER, LADDER_RUNG } from './gizmos.js?v=89';
import { ROOMS, LAB } from './rooms.js?v=89';
import { compile, H, SOLID_CHARS, CLIMB_CHAR, BELT_CHARS, TARP_CHAR, WATER_CHAR, GROUND } from './parts.js?v=89';

export { ROOMS, LAB };
const EPS = 0.001;

// A Level is one compiled room. It compiles on construction rather than
// sharing a grid, because DIGGING AND SPANNING EDIT THE MAP — two Levels
// over one grid would have the second remember the first one's excavation.

// ---- THE GROUND'S COLOUR NOW LIVES IN `js/ground.js` ---------------------
//
// `EARTH_FOR`, `LIP_FOR` and `FRINGE_FOR` used to be right here, and being
// here is why they could not flow: this file imports `three` on its first
// line, and Node cannot resolve a bare `three` specifier without the
// browser's import map, so no exporter could ever read them. Meanwhile
// `godot/scenes/play.gd` carried retyped copies that had ALREADY DRIFTED —
// the pipeworks lip at 0.3 here against 0.2 there, the night lip with sky in
// it here and none there. `js/ground.js` records the measurements and
// `godot/tools/export-palette.mjs` now carries them across, so the numbers
// are typed once.
//
// Nothing else changed: the tables are the same tables and this file uses
// them exactly as it did.

export class Level {
  // `world` is the dressing key main.js already computes (`worldOf`), handed
  // in rather than derived here: a room does not know which world it is in —
  // that mapping is the campaign's — and guessing it from the level name
  // would put a second copy of that rule in this file.
  constructor(room = ROOMS[0], world = 'groundworks') {
    this.room = room;
    this.world = EARTH_FOR[world] ? world : 'groundworks';
    this.def = compile(room);        // fresh grid every time — see above
    this.w = this.def.w; this.h = H;
    this.map = this.def.grid;
    this.boltCells = this.def.bolts.map(([r, c]) => ({ x: c + 0.5, y: (H - 1 - r) + 0.5 - (H - 1 - r < 3 && this.solidCell(c, H - r) ? 0.3 : 0) }));       // (under a roof of earth it hangs a little lower: the edge is torn)
    // THE NON-TILE FLOORS. Empty in every room that has none, which is all
    // of them until world 2 — but it must EXIST, because the player's
    // platform pass walks it every frame and a room without the field would
    // throw on its first step. main.js fills it once the hoists are built.
    this.platforms = [];
    this.hills = [];         // floors with a slope to them (js/land-events.js)
  }

  /** Make room in the earth for something bigger (js/doodles.js). */
  clearFinds(x, y, w, h) {
    for (const { q, r } of this.finds || []) if (Math.abs(q.position.x - x) < w / 2 + r && Math.abs(q.position.y - y) < h / 2 + r) q.visible = false;
  }

  solidCell(c, cy) {
    if (c < 0 || c >= this.w) return true;          // the world has ends
    if (cy < 0) return true;
    if (cy >= H) return false;
    return SOLID_CHARS.includes(this.map[H - 1 - cy][c]);
  }

  // digging edits the map, so collision stays honest — the bank shrinks as
  // a fact about the level, not as a fact about a picture
  clearRow(c0, c1, cy) {
    for (let c = c0; c <= c1; c++) this.map[H - 1 - cy][c] = ' ';
  }

  // …and seating a girder edits it the other way: the span is a fact too
  fillRow(c0, c1, cy, ch = 'G') {
    for (let c = c0; c <= c1; c++) this.map[H - 1 - cy][c] = ch;
  }

  // A rung is NOT solid in any direction — you walk through it, fall through
  // it, and only the climb verb holds you on it. A solid ladder is a wall
  // with a picture of a ladder on it. The two samples are the feet and the
  // chest, so standing at the foot of one is enough to start.
  climbable(x, y) {
    const c = Math.floor(x);
    if (c < 0 || c >= this.w) return false;
    for (const sy of [y + 0.1, y + 0.8]) {
      const cy = Math.floor(sy);
      if (cy >= 0 && cy < H && this.map[H - 1 - cy][c] === CLIMB_CHAR) return true;
    }
    return false;
  }

  // WHICH ladder he is on, so the climb can pin him to its centre. The map
  // knows the column; nothing was asking it, so a climb drifted by up to half
  // a tile and he looked like he was holding air beside the rungs.
  ladderAt(x, y) {
    const c = Math.floor(x);
    if (c < 0 || c >= this.w) return null;
    for (const sy of [y + 0.1, y + 0.8]) {
      const cy = Math.floor(sy);
      if (cy >= 0 && cy < H && this.map[H - 1 - cy][c] === CLIMB_CHAR) return { c };
    }
    return null;
  }

  // the top of the ladder under (x, y) — the climb stops with his feet on
  // the deck rather than one rung above it, in the air
  // The tile under his feet, which is how both gizmos are read: a belt is a
  // floor that moves you and a tarp is a floor that throws you, so neither
  // needs an entity — only the character under the boot.
  underfoot(x, y) {
    const c = Math.floor(x), cy = Math.floor(y - 0.05);
    if (c < 0 || c >= this.w || cy < 0 || cy >= H) return ' ';
    return this.map[H - 1 - cy][c];
  }

  // +1 right, -1 left, 0 for anything that is not a belt
  beltAt(x, y) {
    const ch = this.underfoot(x, y);
    return BELT_CHARS.includes(ch) ? (ch === 'C' ? 1 : -1) : 0;
  }

  tarpAt(x, y) { return this.underfoot(x, y) === TARP_CHAR; }
  // …and the one on a tunnel's floor is the way out of a chase, so it does not
  // wait to be jumped on: run onto it and up you go
  springs(x) { return this.def.tarps.some((t) => t.cy === 0 && x > t.c0 + 0.5 && x < t.c1 + 1); }

  // Standing in shallow water. Same one-character read as the belt and the
  // tarp — the gizmos are all "what is under your boot", which is why they
  // cost almost nothing.
  waterAt(x, y) { return this.underfoot(x, y) === WATER_CHAR; }

  climbTop(x, y) {
    const c = Math.floor(x);
    let top = null;
    for (let cy = Math.max(0, Math.floor(y) - 1); cy < H; cy++) {
      if (this.map[H - 1 - cy][c] === CLIMB_CHAR) top = cy; else if (top !== null) break;
    }
    return top === null ? null : top + 1;
  }

  // fell past the floor: back to the near side of whichever hole took you,
  // and failing that to the last checkpoint passed — never to the start,
  // because a level is 60–90 seconds and losing all of it to one hole is the
  // cost this game promised it would never charge (DESIGN §4)
  fallRespawn(x) {
    for (const p of this.def.pits) {
      if (x > p.c0 - 1 && x < p.c1 + 2) return { x: p.backX, y: 5, to: p.c1 + 1 };
    }
    if (this.respawn) return { x: this.respawn.x, y: this.respawn.y + 1 };
    const s = this.def.spawn.kid;
    return { x: s.x, y: s.y + 1 };
  }

  // Axis-separated AABB sweep. box = {x (centre), y (feet), hw, h}.
  // Speeds here stay well under a tile per step, so single-cell checks hold.
  // WHERE HE STANDS: both feet. The sweep steps nine tenths of a tile from the
  // left edge, and he is six tenths wide, so for sixteen versions only his LEFT
  // foot was ever asked. He dropped off a ledge with half of him still on it
  // going one way, and slid down blocks he had plainly landed on going the other.
  *feet(box) {
    for (let sx = box.x - box.hw + 0.02; sx < box.x + box.hw; sx += 0.9) yield Math.floor(Math.min(sx, box.x + box.hw - 0.02));
    if (box.hw < 0.45) yield Math.floor(box.x + box.hw - 0.02);
  }

  moveX(box, dx) {
    if (dx === 0) return { x: box.x, hit: false };
    const s = Math.sign(dx);
    let nx = box.x + dx;
    const edge = nx + s * box.hw;
    const c = Math.floor(edge);
    for (let sy = box.y + 0.02; sy < box.y + box.h; sy += 0.9) {
      if (this.solidCell(c, Math.floor(Math.min(sy, box.y + box.h - 0.02)))) {
        nx = s > 0 ? c - box.hw - EPS : c + 1 + box.hw + EPS;
        return { x: nx, hit: true };
      }
    }
    return { x: nx, hit: false };
  }

  moveY(box, dy) {
    if (dy === 0) return { y: box.y, hit: false, grounded: false };
    let ny = box.y + dy;
    if (dy < 0) {
      const row = Math.floor(ny);
      for (const c of this.feet(box)) {
        if (this.solidCell(c, row)) {
          return { y: row + 1, hit: true, grounded: true };
        }
      }
      return { y: ny, hit: false, grounded: false };
    }
    const row = Math.floor(ny + box.h);
    for (const c of this.feet(box)) {
      if (this.solidCell(c, row)) {
        return { y: row - box.h - EPS, hit: true, grounded: false };
      }
    }
    return { y: ny, hit: false, grounded: false };
  }

  grounded(box) {
    const row = Math.floor(box.y - 0.05);
    for (const c of this.feet(box)) {
      if (this.solidCell(c, row)) return true;
    }
    return false;
  }

  // A machine stands on the flat: it stops where a hill begins, and does not
  // drive into it (owner, 2026-12-27: "car goes through hill"). Never traps one:
  // away from the hill is always allowed.
  foothill(x0, x1, hw, y) {
    const d = Math.sign(x1 - x0); if (!d) return false;
    for (const h of this.hills) for (const q of [0, 0.5, 1]) { const n = x1 + d * hw * (1 - q); if (h.overlaps(n, 0) && h.top(n) > y + 0.12 && h.top(n) >= h.top(n - (x1 - x0))) return true; }
    return false;
  }

  // Top of the first solid at or below y in this column — the blob shadow's
  // ground, and the mount/dismount landing check.
  groundTop(x, yFrom) {
    const c = Math.floor(x);
    let top = -4;
    for (const h of this.hills) if (h.overlaps(x, 0)) { const y = h.top(x); if (y <= yFrom + 0.7) top = Math.max(top, y); }
    for (let cy = Math.floor(yFrom - EPS); cy >= 0; cy--) {
      if (this.solidCell(c, cy)) return Math.max(top, cy + 1);
    }
    return top; // over a pit: below the world
  }

  // ---- dressing: shallow 3D slabs wearing the flat-colour read -----------
  //
  // v4: the earth is a CUT SECTION, not a fill. It was one flat brown slab
  // taking the bottom third of every frame with nothing in it — the largest
  // area on screen carrying no information, which is the one thing the
  // Tropical Freeze reference never does. It bands into strata now, wears
  // cobbles, and the standable lip casts a hard shadow onto the face below
  // it so the gameplay lane stops reading as a hairline.
  //
  // v12: …and it was STILL wallpaper, because v4, v10 and v11 all worked the
  // MATERIAL axis and none of them worked composition. Every band shared one
  // `flute` map at one density, so ~30% of the screen was an evenly-spaced
  // motif marching across 136 world units, bounded by four dead-straight
  // horizontals running the full length of the level. Machine-perfect is the
  // one thing the reference is not. Three changes, and only the first is
  // about material:
  //
  //   · each stratum takes its OWN section at its own scale (craft.js)
  //   · every band boundary INTERLOCKS instead of running straight — the
  //     bands send tongues into each other, per solid run so a dug hole is
  //     never bridged. The first attempt laid a torn-card strip along each
  //     boundary and that was worse: a straight line became a regular row of
  //     identical bumps, which is the same failure with more ink. A boundary
  //     wants to be irregular in POSITION, not dressed.
  //   · the face carries FEATURES — a pipe, a drum, a root, brick, stones —
  //     placed deterministically and sparsely. The v4 "cobbles" are
  //     dodecahedrons at a value you cannot see; these are the real thing.
  //   · the grass lip gets its FELT FRINGE, tiled at the strip's own aspect.

  buildMeshes(scene) {
    const group = new THREE.Group();
    // strata: the section gets darker and cooler with depth, in bands
    // cy 0 is the deepest of the band and cy 3 the topsoil; WHICH four colours
    // those are belongs to the world (see EARTH_FOR at the top of this file)
    const STRATA = EARTH_FOR[this.world](PAL.EARTH);
    const strata = (cy) => STRATA[Math.min(cy, STRATA.length - 1)], soft0 = this.world === 'grove' || this.world === 'farm';
    // ABOVE THE TOPSOIL EVERY ROW IS THE SAME CARD, so a two-row mound was
    // one flat rectangle with a grass strip on it (v15.50's screenshots, all
    // four worlds). A mound in a hand-built set is card layers STACKED, and
    // the read of that is that no two adjacent layers are quite the same
    // tone. Alternate rows step a little toward ink; the tongues between
    // rows, which were invisible between two identical bands, now show.
    const tone = (cy) => (this.world === 'grove' && cy >= STRATA.length ? mix(strata(3), '#d9a765', 0.4 + 0.15 * (cy % 3)) : soft0 && cy >= STRATA.length ? mix(strata(3), PAL.CLOUD, 0.12) : cy >= STRATA.length && cy % 2 ? mix(strata(cy), PAL.INK, 0.08) : strata(cy));
    const mat = {
      lip:   new THREE.MeshLambertMaterial({ color: grassTop(this.world) }),
      shade: new THREE.MeshLambertMaterial({ color: mix(STRATA[0], PAL.INK, 0.45) }),
      back:  new THREE.MeshLambertMaterial({ color: mix(STRATA[0], PAL.INK, 0.5) }),
      // a FRESH cut is lighter than the weathered face it is cut through,
      // and it has a shadow line where the corrugation turns in
      cut:   new THREE.MeshLambertMaterial({ color: mix(mix(STRATA[3], PAL.EARTH[3], 0.6), PAL.CLOUD, 0.3) }),
      // the painted top of the ground — the lit plane behind the grass lip
      top:   new THREE.MeshLambertMaterial({ color: mix(STRATA[3], PAL.SKY_PALE, 0.22) }),
      cutDk: new THREE.MeshLambertMaterial({ color: mix(STRATA[0], PAL.INK, 0.5) }),
      // THE KEY IS UPPER-LEFT (ART_BRIEF §3.1: "a single darker tone for
      // side faces, shading painted in, key from upper-left"). So the
      // right-hand cut of any mound is in its own shadow, and a mound
      // throws a shadow to its right onto whatever it stands on. Neither
      // is a cast shadow — the scene has no shadow map and the brief keeps
      // the light soft — both are painted in, and between them they are
      // what makes a rectangle read as a block standing on a floor.
      cutR:   new THREE.MeshLambertMaterial({ color: mix(mix(mix(STRATA[3], PAL.EARTH[3], 0.6), PAL.CLOUD, 0.3), PAL.INK, 0.3) }),
      tape: new THREE.MeshLambertMaterial({ color: mix(mix(STRATA[3], PAL.EARTH[3], 0.6), PAL.CLOUD, 0.5) }),
      shadow: new THREE.MeshBasicMaterial({ color: PAL.INK, transparent: true, opacity: 0.3, depthWrite: false }),
      // pressed steel in three tones: the painted body, the lit top plate,
      // and the raw edge where the paint stops — one value cannot say
      // "plate", three can
      steel:     new THREE.MeshLambertMaterial({ color: PAL.STEEL[2] }),
      steelDk:   new THREE.MeshLambertMaterial({ color: mix(PAL.STEEL[2], PAL.INK, 0.16) }),
      steelLt:   new THREE.MeshLambertMaterial({ color: PAL.STEEL[3] }),
      steelEdge: new THREE.MeshLambertMaterial({ color: PAL.STEEL[0] }),
      girder:new THREE.MeshLambertMaterial({ color: PAL.STEEL[1] }),
      bolt:  new THREE.MeshLambertMaterial({ color: PAL.DARK }),
      ladder: new THREE.MeshLambertMaterial({ color: LADDER, emissive: LADDER, emissiveIntensity: 0.18 }),
      rung:   new THREE.MeshLambertMaterial({ color: LADDER_RUNG, emissive: LADDER_RUNG, emissiveIntensity: 0.12 }),
    };
    // Every EARTH surface takes the crafted card grain; steel and bolts stay
    // clean, because one material language does not mean one material.
    // The earth is a CUT, and a cut through card shows its fluting — but a
    // cut through card also shows that the layers are not all the same card.
    // Each band names its own section; `flute` stays the fallback so a
    // missing source is a flat band, never a missing band.
    const SECTION = ['packed', 'gritty', 'strata', 'topsoil'];
    // what stands above the ground in the wood and on the farm is felt, like the trees and
    // the hills: the layered card, one row on another, was a stack of dark green stripes
    const section = (cy) => (soft0 && cy >= SECTION.length ? 'felt' : SECTION[Math.min(cy, SECTION.length - 1)]);
    const dirtMats = new Map();
    const dirtMat = (c, mat = 'flute') => {
      const k = c + '|' + mat;
      if (!dirtMats.has(k)) dirtMats.set(k, craftMat(c, mat));
      return dirtMats.get(k);
    };
    // each surface takes the material it would really be made of
    craft(mat.cut, 'flutecoarse'); craft(mat.cutR, 'flutecoarse'); craft(mat.cutDk, 'flute');
    craft(mat.top, 'topsoil');
    craft(mat.shade, 'flute'); craft(mat.back, 'card');
    craft(mat.lip, 'felt');                              // grass is felt
    for (const k of ['steel', 'steelDk', 'steelLt', 'steelEdge', 'girder']) {
      craft(mat[k], 'balsa');                            // painted wood
    }
    const box = (w, h, d, m, x, y, z) => {
      const mesh = craftBox(w, h, d, m);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    };

    // something with a life of its own: main.js runs `live` every frame
    this.live = [];
    const put = ({ g, live }, x, y, z) => { g.position.set(x, y, z); group.add(g); this.live.push(live); };

    // the deep earth below the playable band — banded, so the eye has
    // somewhere to go, and darkening downward the way a real cut does
    // …and they start from the WORLD's deepest stratum. They used to start
    // from raw PAL.EARTH[0], which is how a third of every frame — the band
    // under the play row — came out the identical brown in all four worlds
    // whatever EARTH_FOR said above it. That was most of "the earth is the
    // same everywhere", and it was one identifier.
    const DEEP = [
      { y0: -1.6, y1: 0, c: mix(STRATA[0], PAL.INK, 0.12) },
      { y0: -4.2, y1: -1.6, c: mix(STRATA[0], PAL.INK, 0.26) },
      { y0: -10, y1: -4.2, c: mix(STRATA[0], PAL.INK, 0.4) },
    ];
    const DEEP_MAT = ['packed', 'packed', 'gritty'];
    DEEP.forEach((b, i) => {
      box(this.w + 40, b.y1 - b.y0, 1.6, dirtMat(b.c, DEEP_MAT[i]), this.w / 2, (b.y0 + b.y1) / 2, 0);
    });
    // …and a back wall behind the ground band, darker than any face, so a
    // pit reads as a hole receding rather than a notch cut in a wall
    box(this.w + 40, 5.98, 0.1, mat.back, this.w / 2, 1, -0.9);   // …down past the pit's floor, or the sky shows under it

    // THE TABLETOP (js/stage.js). The ground used to stop dead a hand behind
    // the grass, so the painted lanes stood on nothing and there was nowhere
    // for a shadow to fall. It runs back to the `mid` sheet now: a sandy card
    // top that the standees and the set pieces stand on. It is a floor for
    // the EYE only; the map has no idea it is there, and it lies behind the
    // back wall so a pit is still a dark hole.
    const DEPTH = 5.4;
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(this.w + 40, DEPTH),
      craftMat(mix(mix(STRATA[3], PAL.EARTH[3], 0.7), PAL.CLOUD, 0.22), 'card'));
    const duv = deck.geometry.attributes.uv;
    for (let i = 0; i < duv.count; i++) duv.setXY(i, duv.getX(i) * (this.w + 40) / 5, duv.getY(i) * DEPTH / 5);
    deck.rotation.x = -Math.PI / 2;
    deck.position.set(this.w / 2, 3.985, -0.84 - DEPTH / 2);
    deck.name = 'tabletop';
    group.add(deck);

    // deterministic, so a screenshot of the same frame is the same picture
    // twice
    let seed = 1337;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

    // INTERLOCK, rather than decorate. The four band boundaries were four
    // dead-straight horizontals running the whole level, and the first fix
    // for that was a torn-card strip laid along each one — which replaced a
    // straight line with a REGULAR ROW OF IDENTICAL BUMPS, i.e. traded one
    // machine-perfect motif for a louder one. A boundary wants to be
    // irregular in POSITION, not dressed: each band sends tongues of itself
    // down into the band below at varying widths and depths, so the line
    // between two strata wanders the way a real cut does and costs no asset
    // at all.
    const tongues = (yBoundary, upper, lower, x0, x1, n) => {
      let x = x0 + rnd() * 3;
      for (let i = 0; i < n && x < x1; i++) {
        const w = 0.8 + rnd() * rnd() * 5;
        const d = 0.12 + rnd() * 0.42;
        // the upper band droops into the lower one, and now and then the
        // lower one pushes up instead — a cut is not a comb
        const up = rnd() < 0.3;
        const b = up ? lower : upper;
        box(Math.min(w, x1 - x), d, 1.62, b, x + Math.min(w, x1 - x) / 2,
            yBoundary + (up ? d / 2 : -d / 2), 0);
        x += w + 0.6 + rnd() * 4;
      }
    };
    // THE TONGUES ARE GONE FROM THE DEEP BOUNDARIES (v15.59, owner's green
    // ring): with a torn edge laid along the line, a tongue that rises higher
    // than the edge covers pokes out above it as a hard-cornered box in the
    // wrong band's colour — the exact "clipping" the picture showed. The edge
    // does the wandering now, and does it as card rather than as boxes.

    // A TORN EDGE ON EVERY BOUNDARY (v15.59, owner: "the land mass with
    // layers of color and some rocks is the weakest part of each scenario").
    //
    // The bands met at a ruled horizontal line, broken up by `tongues` into a
    // staircase of little boxes — and a staircase of boxes at 30 px a unit is
    // pixel art sitting under hand-painted card, which is the single most
    // machine-perfect thing left in the lane. What a cut through a stack of
    // card actually shows is a TORN edge with the stack's thickness in it, so
    // that is what is laid along each boundary now: a keyed strip, tiled at
    // its own aspect the way the grass fringe already is, sitting a hair
    // proud of the face so it wins the z outright.
    //
    // Cheap on purpose — six strips per room, no geometry, and it does not
    // touch the tongues underneath, which are still what makes the boundary
    // WANDER rather than run straight.
    // TILED WIDE AND OUT OF PHASE. The first cut tiled the strip at its own
    // aspect — fifty-five repeats of one 2.7-unit tear across the room — and
    // the boundaries came out looking like courses of brick, which is the
    // trap ART_PIPELINE names in its own words: a regular row of identical
    // bumps is a louder machine-perfect motif than the straight line it
    // replaced. Each repeat is about eleven units now (the tear stretches,
    // and a stretched tear is still a tear), the count is a different PRIME-
    // ish number per boundary, and each strip starts at its own offset — so
    // no two boundaries line up with each other anywhere along the room.
    // v15.73: a hair TALLER than its band. At exactly one unit, set high, each
    // sheet left a fifth of a tile of near-black section showing under it, and
    // five dark bars across a third of the screen read as floorboards. Now the
    // sheets overlap and what is left is the shadow under a torn lip.
    const EDGE_H = 1.16;
    const REPS = [11, 13, 9, 14, 12, 10];
    const OFFS = [0, 3.4, 6.1, 1.7, 8.3, 4.9];
    // …AND IN THE BAND'S OWN COLOUR. The first cut drew the strip in the
    // art's kraft brown, and since the strips cover most of every band the
    // whole earth came out kraft — the night shift lost the cold blue-black
    // v15.51 gave it, and §3.2's "no asset invents a colour" was broken by
    // the one asset that covers the most screen. The strip is greyscale now
    // and multiplies the colour of the band BELOW the tear, which is the
    // card the tear belongs to.
    let edgeN = 0;
    const edgeAt = (y, colour, tall = EDGE_H) => {
      const w = this.w + 40;
      const i = edgeN++;
      // lifted a little toward the sky tone: the strip multiplies, so at
      // the band's own colour it could only darken, and the night shift's
      // earth went to black. A tear catches the light; it is not a shadow.
      const strip = () => cutQuad(w, EDGE_H, 'earth_edge', { repeatX: REPS[i % REPS.length] * w / 136, mirror: true, color: this.world === 'nightshift'
        ? mix(colour, PAL.SKY_PALE, 0.22) : mix(colour, PAL.CLOUD, 0.3) });
      const mid = this.w / 2 + OFFS[i % OFFS.length];
      // …AND NEVER ACROSS A HOLE. One strip used to run the whole room, so
      // every pit had four sheets of card drawn over it and only the top
      // sliver looked open: a gap that kills you, painted as solid ground.
      // Each run of real earth gets its own piece, cut from the same strip.
      const runs = [];
      if (y < 0) runs.push([mid - w / 2, mid + w / 2]);
      else {
        for (let c = 0; c < this.w; c++) {
          if (!this.solidCell(c, y)) continue;
          let e = c;
          while (e + 1 < this.w && this.solidCell(e + 1, y)) e++;
          // held back from a cut end, so its fluted edge shows
          runs.push([c === 0 ? -20 : c + 0.36, e === this.w - 1 ? this.w + 20 : e + 0.64]);
          c = e;
        }
      }
      for (const [x0, x1] of runs) {
        const q = strip();                     // same cached material each time
        q.geometry.dispose();
        q.geometry = new THREE.PlaneGeometry(x1 - x0, tall);
        const uv = q.geometry.attributes.uv;
        for (let k = 0; k < uv.count; k++) {
          uv.setX(k, (x0 + uv.getX(k) * (x1 - x0) - (mid - w / 2)) / w);
        }
        q.position.set((x0 + x1) / 2, y - 0.2 + tall / 2, 0.86 + i * 0.004);
        group.add(q);
      }
    };
    // the deep sheets are as tall as the band they cover. An upright phone
    // shows all of them, and there they were a third of the picture.
    DEEP.forEach((b, i) => edgeAt(b.y1, b.c, (i ? DEEP[i - 1].y1 : 1) - b.y1 + 0.16));
    edgeAt(-10, DEEP[2].c, 5.96);
    for (let cy = 1; cy < STRATA.length; cy++) edgeAt(cy, tone(cy - 1));

    // FEATURES embedded in the cut face. This replaces the v4 "cobbles" —
    // ninety grey dodecahedrons at 0.12–0.38 units, mixed toward INK, on a
    // brown face: invisible, which is why the face read as empty however much
    // material was thrown at it. A buried pipe you can NAME is worth ninety
    // pebbles you cannot see. Weighted so stones are common and the drum and
    // the bottle are a find.
    const FEATURES = [
      { n: 'f_stones', w: 1.5, h: 0.75, k: 5 },
      { n: 'f_stone',  w: 0.5, h: 0.5,  k: 6 },
      { n: 'f_brick',  w: 1.7, h: 1.0,  k: 3 },
      { n: 'f_pipe',   w: 1.9, h: 0.8,  k: 3 },
      { n: 'f_root',   w: 1.8, h: 1.1,  k: 2 },
      { n: 'f_drum',   w: 1.1, h: 0.9,  k: 1 },
      { n: 'f_bottle', w: 0.4, h: 0.5,  k: 1 },
    ];
    // WHAT IS BURIED DEPENDS ON WHERE YOU ARE. A forest floor is roots and
    // stones; a pumphouse trench is pipe, brick and a drum; a depot at night
    // is drums, bottles and pipe. The bag is re-weighted per world rather
    // than re-authored — same seven cutouts, different odds — which is
    // ART_TARGET rung 6's "material identity per world" at zero asset cost.
    const FEATURE_K = ({
      pipeworks:  { f_pipe: 6, f_brick: 5, f_drum: 3, f_root: 0, f_stones: 3 },
      grove:      { f_root: 7, f_stones: 6, f_stone: 6, f_pipe: 0, f_brick: 1, f_drum: 0 },
      farm:       { f_root: 7, f_stones: 6, f_stone: 6, f_pipe: 0, f_brick: 0, f_drum: 0 },
      yard:       { f_pipe: 6, f_brick: 5, f_drum: 2, f_root: 0, f_stones: 6 },
      nightshift: { f_drum: 3, f_bottle: 3, f_pipe: 4, f_root: 1 },
    })[this.world] || {};
    const bag = FEATURES.flatMap((f) => Array(FEATURE_K[f.n] ?? f.k).fill(f));
    let placed = 0;
    for (let i = 0; i < 90 && placed < 40; i++) {
      const f = bag[(rnd() * bag.length) | 0];
      const x = rnd() * (this.w + 44) - 21;
      // IN THE VISIBLE BAND. The first cut ran y from −0.5 down to −8, which
      // is almost entirely below the bottom of the frame — forty-six cutouts
      // loaded, lit and rendered where nobody would ever see one. Biased
      // shallow: a section shows most of its history near the top, and the
      // deep bands are meant to go quiet.
      const y = 2.9 - rnd() * rnd() * 5.2;
      // …and never over a hole. A buried pipe floating in a dug pit is worse
      // than no pipe, and pits are exactly where the player is looking.
      const s = 0.8 + rnd() * 0.5, half = f.w * s / 2, up = f.h * s / 2;
      if ([-half, 0, half].some((dx) => [-up, up].some((dy) => y + dy > 0 && !this.solidCell(Math.floor(x + dx), Math.floor(y + dy))))) continue;
      // and never on top of another one: two in one place is neither
      if ((this.finds || []).some((o) => Math.hypot(o.q.position.x - x, o.q.position.y - y) < o.r + Math.max(f.w, f.h) * s / 2)) continue;
      // knocked back into the earth. At full value a keyed cutout reads as
      // pasted onto the face rather than buried in it — it is the only thing
      // in the section that was not lit by the same light.
      const q = cutQuad(f.w * s, f.h * s, f.n, { color: 0x9d8d7a });
      q.position.set(x, y, 0.9 + placed * 0.0006);        // proud of the sheets, which hid it
      q.rotation.z = (rnd() - 0.5) * 0.5;
      group.add(q); (this.finds = this.finds || []).push({ q, r: Math.max(f.w, f.h) * s / 2 });
      placed++;
    }

    // merge horizontal runs per row so the slab count stays sane
    for (let r = 0; r < H; r++) {
      let c = 0;
      while (c < this.w) {
        const ch = this.map[r][c];
        // a bank, a wall and a sheet are PIECES — they carry their own
        // states and are built by pieces.js, so the tile painter leaves
        // their cells alone
        if (ch === ' ' || ch === 'B' || ch === 'K' || ch === 'F' || ch === 'L' || ch === 'W') { c++; continue; }
        let e = c;
        // a tunnel's floor has air over it and the earth beside it has not
        const open = (k) => r > 0 && this.map[r - 1][k] === ' ';
        const cut = this.def.tunnels.length && ch === '#';
        while (e + 1 < this.w && this.map[r][e + 1] === ch && (!cut || open(e + 1) === open(c))) e++;
        const cy = H - 1 - r;
        const cx = (c + e + 1) / 2, w = e - c + 1;
        if (ch === '#') {
          // A MOUND ON A WORKSITE IS A CARTON (v15.73). Everything above the
          // table used the topsoil section squeezed into one tile, which came
          // out as a stack of dark ribs. In a set made of card, the thing you
          // step up onto is a cardboard box, with its tape on.
          const carton = cy >= STRATA.length && this.world !== 'grove';
          box(w, 1, 1.6, carton ? dirtMat(mix(tone(cy), PAL.CLOUD, this.world === 'nightshift' ? 0.06 : 0.2), 'card')
            : dirtMat(tone(cy), section(cy)), cx, cy + 0.5, 0);
          if (carton && w >= 3) box(0.52, 1, 1.612, mat.tape, cx, cy + 0.5, 0);
          // …and the boundary with the stratum below wanders, per run, so a
          // dug hole is never bridged
          // …and the same for the play rows' own boundaries — the torn edge
          // runs along those too, so a tongue here is the same clipping box

          // grass lip on tops with air above — the ACCENT GREEN "safe edge"
          // role — and a hard shadow under it. The lip is where the game is
          // played; without the shadow it was a 0.14 hairline on a flat wall.
          // nothing grows at the bottom of a tunnel
          if (cut && cy === 0 && open(c)) box(w, 0.12, 1.68, mat.top, cx, cy + 0.95, 0);
          else if (r === 0 || this.map[r - 1][c] === ' ') {
            // …and past both ends of the level, as far as the earth goes
            const gl = cy === 3 && c === 0 ? -20 : c, gr = cy === 3 && e === this.w - 1 ? this.w + 20 : e + 1, gw = gr - gl, gx = (gl + gr) / 2;
            box(gw, 0.14, 1.66, mat.lip, gx, cy + 0.94, 0);
            // THE TOP OF THE GROUND, TESTED AS THE OWNER ASKED (v15.59, the
            // red arrow): under the grass there used to be a 0.22 band of
            // shadow, and at gameplay size it read as a flat shelf — a plane
            // things could sit on if only it were a little 3D. The camera is
            // straight on, so there is no real top face to show; this is the
            // painted one — a thin strip of the TOPSOIL section, squashed and
            // lifted toward the sky tone, as the ground plane receding a
            // hand's width behind the lip — over a shadow line reduced to a
            // hairline. If it reads as a ledge rather than a shelf it stays;
            // it was made to be judged by a picture.
            box(gw, 0.16, 1.7, mat.top, gx, cy + 0.79, 0);
            box(gw, 0.06, 1.72, mat.shade, gx, cy + 0.68, 0);
            // …and the felt's own cut edge. A flat green bar with a hard
            // straight top is the last machine-perfect thing in the lane, and
            // it is the line the player's feet are on.
            // (it was a photo of felt, and its join showed every two tiles)
            group.add(grass(this.world, gl, gr, cy + 1, 0.852));
          }
          // THE CUT EDGE IS THE MATERIAL. Where a run of earth meets air on
          // its side, what you see is a section through card, and a section
          // through card shows its FLUTING and its THICKNESS. The old rim was
          // a 0.16 hairline of one tone — at 32 px a line, not an edge, which
          // is why every mound in every world's screenshot read as a brown
          // rectangle with a grass strip on it. ART_TARGET rung 1b: "where a
          // flat ends, paint its thickness." So: wider, the COARSE flute, a
          // lighter value than the face (the cut is fresh, the face is
          // weathered), and a dark line on the inside where the corrugation
          // turns into shadow. Two tones is the minimum for thickness to read.
          // THE DEPTHS ARE A LADDER, NOT A GUESS (v15.60). Owner: the sides
          // of a platform where it meets the walking part flicker, all of
          // them. Measured with the camera held still and the frame diffed:
          // a raycast into a flickering pixel returned TWO surfaces at the
          // identical distance — this cut edge at depth 1.7, whose front
          // face lands on z 0.85, and the grass fringe, a plane at exactly
          // z 0.85. Coplanar, so which one wins is down to floating-point
          // noise and changes frame to frame. The dark inner line at 1.72
          // was doing the same thing against the earth's torn edge at 0.86.
          //
          // The play lane's front faces now step: earth run 0.80, cut edge
          // 0.82, its shadow line 0.83, fringe 0.85, torn edge 0.86, painted
          // shadow 0.88. Nothing shares a plane with anything.
          const cutEdge = (x, inward) => {
            box(0.38, 1, 1.64, inward > 0 ? mat.cut : mat.cutR, x, cy + 0.5, 0);
            box(0.06, 1, 1.66, mat.cutDk, x + inward * 0.19, cy + 0.5, 0);
          };
          if (c > 0 && this.map[r][c - 1] === ' ' && cy >= 1) cutEdge(c + 0.172, 1);
          if (e < this.w - 1 && this.map[r][e + 1] === ' ' && cy >= 1) {
            cutEdge(e + 0.828, -1);
            // the painted shadow at the foot of the right-hand face, on the
            // floor it stands on — only where there IS a floor there
            if (this.solidCell(e + 1, cy - 1)) {
              const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.16), mat.shadow);
              sh.position.set(e + 1.35, cy + 0.06, 0.88);
              group.add(sh);
            }
          }

          // A RAISED PLATFORM IS A SLAB, NOT A HOLE IN THE SKY.
          //
          // Everything above dresses earth that is part of the CUT — the
          // strata read as a section because there is more section under
          // them. A run with air beneath it gets none of that: it was one
          // flat topsoil rectangle with a grass strip on top, and against
          // backdrops that are layered, hazed and lit it is the least
          // finished thing on screen. Looked at in a captured frame it reads
          // as a brown card someone slid in front of the level.
          //
          // Two bands, and between them they are the whole of §3.1's "a
          // single darker tone for side faces" and "shading painted in, key
          // from upper-left":
          //
          //   * the FACE steps down in tone below the lip, so the slab has a
          //     lit top and a shaded body instead of one value; and
          //   * the UNDERSIDE gets the darkest tone in the lane, because the
          //     bottom edge of a floating slab is the one place the eye looks
          //     for thickness and there was nothing there at all.
          //
          // Depth 1.62/1.64 rather than 1.6: these sit a hair proud of the
          // slab so they win the z-fight outright instead of shimmering.
          //
          // v15.50: the face is PANELS, not one band. One card panel per
          // ~3 tiles, each lapped 0.12 over the last, a hair proud of it and
          // a hair off in tone — a slab in a hand-built set is boards over a
          // frame, and the lap is what says so (rung 1b: "overlapping
          // panels with a visible lap, never a flush join"). The underside
          // is a cut like the ends, in the coarse flute.
          if (r + 1 < H && this.map[r + 1][c] === ' ') {
            const base = strata(cy);
            const nP = Math.max(1, Math.round(w / 3)), pw = w / nP;
            for (let i = 0; i < nP; i++) {
              const x0 = c + pw * i - (i > 0 ? 0.12 : 0), x1 = c + pw * (i + 1);
              const odd = i % 2;
              box(x1 - x0, 0.5 + odd * 0.04, 1.62 + odd * 0.02,
                  dirtMat(mix(base, PAL.INK, odd ? 0.19 : 0.14), section(cy)),
                  (x0 + x1) / 2, cy + 0.34, 0);
            }
            box(w, 0.17, 1.66, dirtMat(mix(base, PAL.INK, 0.34), 'flutecoarse'),
                cx, cy + 0.085, 0);
          }
        } else if (ch === '=') {
          // A PLATFORM IS PRESSED STEEL PLATE OVER A FRAME, and it has to
          // say so at 32 px. It was one slab of one value with a bolt at
          // each end, and in every world's screenshot it was the flattest
          // thing on screen — the one piece in the lane you could not say
          // what it was made of (ART_TARGET §2b, "made of identifiable
          // stuff", the biggest gap in either audit). Rung 1b's list,
          // applied in full: overlapping PANELS with a visible lap, a lit
          // top plate, FIXINGS along the length rather than only at the
          // ends, an honest raw CUT EDGE where the paint stops, a bracket
          // under each end holding it up, and a little imperfection — no
          // two panels sit at quite the same height.
          // on a farm it is a shelf of planks: the same build, in balsa. So is a single
          // step, anywhere: in steel, its two bolts and two brackets were a robot's face
          const one = w === 1, wood = one || this.world === 'farm' || this.world === 'grove', of = (hex, was) => (wood ? craftMat(hex, 'timber') : was);
          const nP = Math.max(1, Math.round(w / 2)), pw = w / nP, frame = of('#b98350', mat.girder);
          // in the yard it is a girder: two blue flanges, and a lattice between them
          const girder = this.world === 'yard' && !one;
          if (girder) {
            const [lit, face, deep] = ['#7fb4d6', '#4f8fb8', '#2f5f80'].map((q) => craftMat(q, 'card'));
            box(w, 0.13, 1.46, face, cx, cy + 0.9, 0); box(w, 0.08, 1.48, craftMat('#ffd23c', 'card'), cx, cy + 0.965, 0); box(w, 0.13, 1.46, face, cx, cy + 0.42, 0); box(w - 0.1, 0.4, 1.1, deep, cx, cy + 0.66, 0);
            const n = Math.round(w * 1.4), s = w / n;
            for (let i = 0; i < n; i++) { const d = box(Math.hypot(s, 0.36), 0.09, 0.1, lit, c + (i + 0.5) * s, cy + 0.66, 0.6); d.rotation.z = (i % 2 ? -1 : 1) * Math.atan2(0.36, s); }
            for (const ex of [c + 0.12, e + 0.88]) box(0.24, 0.6, 1.5, face, ex, cy + 0.67, 0);
          }
          for (let i = 0; i < nP && !girder; i++) {
            const x0 = c + pw * i - (i > 0 ? 0.1 : 0), x1 = c + pw * (i + 1);
            const odd = i % 2, j = odd * 0.025, px = (x0 + x1) / 2;
            box(x1 - x0, 0.42, 1.4 + odd * 0.03, odd ? of('#dfae72', mat.steelDk) : of('#e9bd84', mat.steel), px, cy + 0.74 + j, 0);
            box(x1 - x0, 0.07, 1.42 + odd * 0.03, of('#f6d9a8', mat.steelLt), px, cy + 0.965 + j, 0);
          }
          if (!girder) box(w, 0.1, 1.44, frame, cx, cy + 0.5, 0); // darker underside band
          // the plate's painted shadow on the ground beneath it, pushed
          // right by the upper-left key — one strip per run of floor
          for (let i = c; i <= e; i++) {
            if (!this.solidCell(i, cy - 1)) continue;
            let j = i;
            while (j < e && this.solidCell(j + 1, cy - 1)) j++;
            const sh = new THREE.Mesh(new THREE.PlaneGeometry(j - i + 1, 0.16), mat.shadow);
            sh.position.set((i + j + 1) / 2 + 0.3, cy + 0.06, 0.88);
            group.add(sh);
            i = j;
          }
          for (const ex of girder ? [] : [c + 0.06, e + 0.94]) {        // the raw edge
            box(0.12, 0.5, 1.46, of('#a5713f', mat.steelEdge), ex, cy + 0.74, 0);
          }
          for (const bx of girder ? [] : one ? [cx] : [c + 0.35, e + 0.65]) {        // angle brackets
            box(0.34, 0.12, 0.9, frame, bx, cy + 0.42, 0);
            box(0.12, 0.3, 0.9, frame, bx, cy + 0.32, 0);
          }
          // bolt heads — the shared detail motif (§3.6) — at the ends AND
          // at every lap, so the panels read as bolted down, not laid on
          const bolts = one ? [cx] : [c + 0.3, e + 0.7];
          for (let i = 1; i < nP && !girder; i++) bolts.push(c + pw * i - 0.02);
          for (const bx of bolts) {
            const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 6), mat.bolt);
            b.rotation.x = Math.PI / 2;
            b.position.set(girder ? bx + (bx < cx ? -0.18 : 0.18) : bx, cy + 0.74, 0.76);
            group.add(b);
          }
        } else if (ch === 'C' || ch === 'c') {
          // a real conveyor, and what is painted on it moves (gizmos.js)
          put(conveyor(w, ch === 'C' ? 1 : -1), cx, cy + 1, 0);
        } else if (ch === '~') {
          // SHALLOW WATER. It replaces the ground's top row, so the bed has
          // to be drawn back in underneath or the run reads as a hole with
          // a lid on it. Then the water itself: a CUT SHEET of blue-green
          // craft material sitting slightly proud, flat and matte — never a
          // transparency and never a shader (ART_BRIEF §3.2, and WORLD2 §3).
          box(w, 1, 1.6, dirtMat(strata(cy), section(cy)), cx, cy + 0.5, 0);
          const sheet = craftBox(w, 0.2, 1.5, craftMat(PAL.WATER, 'felt'));
          sheet.position.set(cx, cy + 0.94, 0);
          group.add(sheet);
          put(shallow(w), cx, cy + 0.98, 0);
        } else if (ch === 'T') {
          // it SAGS in the middle, because a flat one is a plank and reads as
          // somewhere to stand; the rest of what it says is gizmos.js's
          put(bouncer(w), cx, cy + 1, 0);
        } else if (ch === 'H') {
          // a ladder: two stiles and a rung per tile, set forward of the
          // play plane so the rungs read against the earth behind them. It
          // goes through box() like everything else, so it is painted balsa
          // rather than the flat paint craft.js exists to stop.
          for (const sx of [cx - 0.3, cx + 0.3]) {
            box(0.13, 1, 0.12, mat.ladder, sx, cy + 0.5, 0.45);
          }
          for (const ry of [0.2, 0.7]) {
            box(0.66, 0.1, 0.1, mat.rung, cx, cy + ry, 0.45);
          }
        } else if (ch === 'G') {
          const log = this.world === 'grove' || this.world === 'farm', day = this.world === 'pipeworks' || this.world === 'groundworks', beam = log ? craftMat('#c98f52', 'timber') : day ? craftMat(PAL.MACHINE, 'balsa') : mat.girder, brace = log ? craftMat('#8a5a34', 'timber') : day ? craftMat(PAL.STEEL[3], 'balsa') : mat.steel;
          if (day) box(w, 0.06, 1.24, craftMat('#fff0c0', 'card'), cx, cy + 1.0, 0);       // a floor says so: dark steel on a dark wall did not
          box(w, 0.3, 1.2, beam, cx, cy + 0.85, 0);      // top chord
          box(w, 0.3, 1.2, beam, cx, cy + 0.15, 0);      // bottom chord
          for (let i = c; i <= e; i += 2) {                    // web posts
            box(0.18, 0.7, 1.0, brace, i + 0.5, cy + 0.5, 0);
          }
        }
        c = e + 1;
      }
    }

    // ---- the pipes -------------------------------------------------------
    // Drawn AFTER the tile walk because a mouth is not a tile — it is a
    // place in front of the wall, the way a ladder's rungs are. The read it
    // has to carry is "you can go in here", and at 32 px that is one thing:
    // a DARK opening inside a bright rim. Nothing else about it matters.
    for (const q of this.def.pipes || []) {
      for (const m of [q.a, q.b]) {
        const x = m.c + 0.5, y = m.cy + 0.5;
        // BEHIND him. They stood in front, and at 2-3's crane that hid all of
        // him but his hat in the one spot he has to climb in from.
        // the collar, painted balsa like every other made thing here
        const collar = craftBox(1.15, 1.15, 0.5, craftMat(PAL.STEEL[2], 'balsa'));
        collar.position.set(x, y, -0.55); group.add(collar);
        const rim = craftBox(1.35, 1.35, 0.22, craftMat(PAL.MACHINE, 'balsa'));
        rim.position.set(x, y, -0.63); group.add(rim);
        // …and the hole, which is the whole message
        const bore = craftBox(0.78, 0.78, 0.3, craftMat(PAL.INK, 'card'));
        bore.position.set(x, y, -0.39); group.add(bore);
      }
    }

    scene.add(group);
    return group;
  }
}
