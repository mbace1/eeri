// EERI — the kid (ART_BRIEF §3.7). Toy-figure proportions (~2.5 heads),
// machine-yellow hard hat as the silhouette key, expression in pose and
// timing, not face.
//
// The visual is an ASSET behind the seam: buildKidModel() is the code-built
// placeholder, and a live eeri_vN.glb replaces it by exposing the same
// contracted nodes (hipL hipR armL armR body head — see assets/README.md).
// Kid poses whatever it is handed; it never knows which side of the seam
// the model came from.

import * as THREE from 'three';
import { PAL } from './palette.js?v=144';
// The silhouette line lives in craft.js, not here: robots.js needs the same
// one, and two copies of a silhouette rule is how two silhouettes start.
import { outlineShell, rimLight } from './craft.js?v=144';
import { muddy } from './mud.js?v=144';
import { Face } from './face.js?v=144';
import { Wear } from './costumes.js?v=144';
import { Actor } from './acting.js?v=144';

const FACE_TURN = 0.42 * Math.PI; // 3/4 view: forward ±x, tipped toward camera

export function buildKidModel() {
  const root = new THREE.Group(); // origin at the feet, facing +x
  const nodes = {};
  const M = (c) => new THREE.MeshLambertMaterial({ color: c });
  const box = (parent, w, h, d, c, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c));
    m.position.set(x, y, z); parent.add(m); return m;
  };

  // legs: pivot groups at the hip so the run swings from the right joint
  for (const [name, dz] of [['hipL', 0.11], ['hipR', -0.11]]) {
    const hip = new THREE.Group(); hip.name = name;
    hip.position.set(0, 0.56, dz);
    box(hip, 0.17, 0.42, 0.19, PAL.PANTS, 0, -0.24, 0);
    // machine-yellow wellies: the one bright note on him, and what keeps a
    // navy-and-olive kid readable against brown dirt at gameplay distance
    box(hip, 0.2, 0.16, 0.24, PAL.BOOT, 0.03, -0.49, 0);
    box(hip, 0.21, 0.05, 0.25, PAL.BOOT_DK, 0.03, -0.55, 0);   // sole
    root.add(hip); nodes[name] = hip;
  }

  // body: the navy dino tee from the photograph
  const body = new THREE.Group(); body.name = 'body'; body.position.y = 0.56;
  box(body, 0.4, 0.5, 0.3, PAL.TEE, 0, 0.25, 0);
  box(body, 0.42, 0.08, 0.32, PAL.TEE, 0, 0.05, 0);     // hem, a touch wider
  // the dino print: a body, a tail and a row of back plates. Tiny, but it is
  // HIS shirt — and at 32 px it still reads as a green shape on navy, which
  // is the only job a print has at that size.
  // he faces +x, so the print goes on the +x FACE — put it on +z and it
  // sits on his ribs where the camera never looks
  box(body, 0.02, 0.14, 0.13, PAL.DINO, 0.205, 0.26, 0);      // body
  box(body, 0.02, 0.05, 0.09, PAL.DINO, 0.205, 0.20, -0.11);  // tail
  box(body, 0.02, 0.08, 0.07, PAL.DINO, 0.205, 0.34, 0.10);   // head
  box(body, 0.02, 0.05, 0.03, PAL.DINO, 0.205, 0.16, 0.06);   // leg
  for (const pz of [-0.03, 0.02]) {                            // back plates
    box(body, 0.02, 0.04, 0.03, PAL.DINO, 0.205, 0.35, pz);
  }
  root.add(body); nodes.body = body;

  // Arms: pivot at the shoulder, children of the body so the lean carries
  // them — and each one has an ELBOW. A child runs with its arms bent; a
  // straight arm swinging from the shoulder is a soldier's march, and it was
  // the single thing most obviously wrong with the run. The sleeve stays on
  // the shoulder and the forearm and hand hang off `elbowL`/`elbowR`, so the
  // bend is one angle rather than a redrawn limb.
  for (const [name, elbow, dz] of [['armL', 'elbowL', 0.24], ['armR', 'elbowR', -0.24]]) {
    const sh = new THREE.Group(); sh.name = name;
    sh.position.set(0, 0.44, dz);
    // A SHORT sleeve — a cap at the shoulder, then bare skin down to the
    // elbow. Running the navy the full length of the upper arm put a navy
    // limb against a navy torso, so the arm vanished and the forearm read as
    // a plank floating at the waist.
    box(sh, 0.13, 0.10, 0.13, PAL.TEE, 0, -0.05, 0);    // sleeve cap
    box(sh, 0.115, 0.13, 0.115, PAL.SKIN, 0, -0.15, 0); // bare upper arm
    const el = new THREE.Group(); el.name = elbow;
    el.position.set(0, -0.21, 0);                      // the joint, at the cuff
    box(el, 0.115, 0.2, 0.115, PAL.SKIN, 0, -0.09, 0); // bare forearm
    box(el, 0.12, 0.1, 0.12, PAL.SKIN, 0, -0.23, 0);   // hand
    sh.add(el); nodes[elbow] = el;
    body.add(sh); nodes[name] = sh;
  }

  // head + THE CAP: the silhouette key (ART_BRIEF §3.7). The hard hat is
  // gone — this is the owner's kid, so it is his olive dinosaur cap: a
  // rounded crown, a forward brim, and three soft spikes down the middle.
  // The spikes ARE the silhouette; nothing else here survives 32 px.
  const head = new THREE.Group(); head.name = 'head'; head.position.y = 1.12;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), M(PAL.SKIN));
  skull.position.y = 0.22; head.add(skull);
  // hair showing under the cap at the back and sides
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.295, 12, 8, 0, Math.PI * 2, 0, 1.1), M(PAL.HAIR));
  hair.position.y = 0.2; hair.rotation.z = 0.12; head.add(hair);
  for (const dz of [0.11, -0.11]) { // dot eyes on the +x face
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), M(PAL.INK));
    eye.position.set(0.26, 0.24, dz); head.add(eye);
  }
  box(head, 0.05, 0.015, 0.09, PAL.INK, 0.28, 0.12, 0);   // the line mouth

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.315, 12, 8, 0, Math.PI * 2, 0, 1.3), M(PAL.CAP));
  cap.position.y = 0.27; head.add(cap);
  // The peak rides on the cap's lower edge, NOT at eye height — at 0.30 it
  // cut straight across the eyes and read as one heavy eyebrow.
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.035, 12, 1, false, -0.85, 1.7), M(PAL.CAP_DK));
  brim.position.set(0.19, 0.375, 0);
  brim.rotation.z = -0.12;          // tipped down at the front, as a peak sits
  head.add(brim);
  // three spikes along the crown, front to back, tallest in the middle
  // Four soft spikes running front-to-back along the crown. They are the
  // silhouette key, so they are DELIBERATELY oversized — at 32 px the cap is
  // six pixels tall and a subtle spike is no spike at all.
  // Four SOFT spikes front-to-back along the crown — fabric, not a mohawk.
  // Rounded (a squashed sphere, never a cone) and oversized on purpose: they
  // are the silhouette key, and at 32 px the whole cap is six pixels tall.
  const spikes = [[0.20, 0.085], [0.07, 0.115], [-0.07, 0.105], [-0.20, 0.075]];
  for (const [sx, h] of spikes) {
    const t = sx / 0.315;
    const domeY = 0.30 + Math.sqrt(Math.max(0, 1 - t * t)) * 0.315;
    const sp = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), M(PAL.SPIKE));
    sp.scale.set(0.085, h * 1.5, 0.075);      // taller than wide: a soft nub
    sp.position.set(sx, domeY + h * 0.55, 0);
    sp.rotation.z = -Math.asin(Math.min(1, Math.max(-1, t))) * 0.6;
    head.add(sp);
  }
  root.add(head); nodes.head = head;

  return { root, nodes };
}

// The live Eeri is a SKINNED mesh and `acting.js` moves his bones. This is the
// whole of the difference between him and the code-built stand-in above, and it
// stays here so `main.js` never learns which it got: it keeps calling
// `pose(state, t, speed)` either way. That is the asset seam's entire point.

// FACING, and the trap in it. A rotation of θ about Y sends +z to
// (sin θ, 0, cos θ). The Meshy rig is modelled facing +Z, and the game's
// own `FACE_TURN` is 0.42π ≈ 75.6° — which already sends +z to
// (0.97, 0, 0.25): screen-right, tipped a little toward the camera, which
// is exactly the 3/4 view the placeholder is posed for. So a skinned rig
// needs NO extra yaw at rest; the -90 degrees it used to carry was added on
// top and swung him round to face the camera, which is what he did while
// running. The same -90 left him backwards in the cab, because riding zeroes
// the turn and he was then facing +z on the nose. One cause, two symptoms.
const SKIN_YAW = 0;
// his back to us and his face to the ladder, with a little of one cheek
const CLIMB_YAW = Math.PI - 0.3;

// riding, the machine owns the facing and the turn goes to zero -- so a
// +z-forward rig needs the +z->+x quarter turn put back by hand
const SKIN_RIDE_YAW = Math.PI / 2;

export class Kid {
  constructor(asset, who = 'eeri') {
    this.group = new THREE.Group();
    this.group.add(asset.root);
    this.n = asset.nodes;

    if (asset.skinned && Actor.fits(asset.root)) {
      this.actor = new Actor(asset.root, matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      asset.root.rotation.y = SKIN_YAW; this.mud = muddy(asset.root); this.wear = new Wear(this);
    }
    // remember rest offsets so a GLB with its own base positions poses right
    this.baseBodyY = this.n.body ? this.n.body.position.y : 0;

    // HE HAS TO READ. Captured frames of all four worlds say the same thing:
    // the kid is a small mid-toned figure against backdrops that are busy,
    // pale and — in Nightshift — nearly the same value he is. For the
    // six-year-old this is built for, losing your own character is the worst
    // failure on the list, worse than any of the scenery being plain.
    //
    // The shell itself lives in craft.js — it is the same line the enemies
    // wear, and it pushes along the normal rather than scaling, which is what
    // makes it survive a pose. See the note there.
    outlineShell(this.group, undefined, true);
    // …and the rim, which is the other half of the same job: the outline
    // says where he ends, the rim says he is in FRONT of what is behind
    // him. Built at the groundworks setting; `main.js` retunes it per world
    // through `setRim` as he walks in (light.js's CAST_RIM).
    rimLight(this.group);
    if (this.actor) { this.look = new Face(asset.root, who, this.actor.still); this.actor.who = who; }

    // blob shadow — the landing aid (no shadow maps anywhere)
    this.shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.34, 20),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 }),
    );
    this.shadow.rotation.x = -Math.PI / 2;

    this.face = 1;
    this.turn = FACE_TURN;
  }

  setFace(f) { if (f) this.face = f; }

  // state: 'idle' | 'run' | 'air' | 'ride' | 'climb'
  //
  // SIGN: a limb hangs along −y, so rotation.z = θ swings its tip to
  // x = +sin(θ) — POSITIVE IS FORWARD, for arms and legs alike. The ride,
  // air and climb poses were authored with the arms negative, which drove
  // the machine with his hands behind his back and climbed the step
  // reaching backwards over his own shoulder. Check a new pose by where the
  // tip lands, not by whether the number looks right.
  /** A moment rather than a state: 'toss', 'fist', 'wave'… (acting.js ACTS) */
  act(name) { this.actor?.play(name); }
  /** A face for a moment (face.js FACES): 'wow', 'laugh', 'worried'… */
  feel(name, secs, rank) { this.look?.feel(name, secs, rank); }

  pose(state, t, speed = 0) {
    // the turn is animated, not mirrored — a 3D cast's free win.
    // riding, the pose is local to the seat and the machine owns the facing.
    // THE TWO RIGS MIRROR DIFFERENTLY, and this is the third symptom of the
    // same +z/+x confusion. `π − θ` is the mirror for the code-built kid,
    // who is modelled facing +x: it sends +x to −x and keeps the tip toward
    // the camera. It is NOT the mirror for the skinned rig, which is
    // modelled facing +z — and sin(π − θ) = sin θ, so his x component never
    // changes sign and he stays pointed screen-RIGHT while walking left.
    // That is the moon-walk: the run clip playing forwards on a body facing
    // the wrong way. For a +z-forward rig the mirror is simply −θ, which
    // sends +z to (−sin θ, 0, cos θ) — screen-left, same tip toward camera.
    const target = state === 'climb' && this.actor ? CLIMB_YAW * (this.face > 0 ? 1 : -1)
      : state === 'ride' ? (this.actor ? SKIN_RIDE_YAW : 0)
      : this.face > 0 ? FACE_TURN
      : this.actor ? -FACE_TURN : Math.PI - FACE_TURN;
    this.turn += (target - this.turn) * 0.18;
    this.group.rotation.y = this.turn;

    // he acts; the facing above still applies
    if (this.actor) {
      const at = this.at || (this.at = { x: 0, y: 0 });
      at.face = state === 'ride' || state === 'mount' ? 1 : this.face;
      this.actor.holds = !!this.wear?.holds; const was = this.actor.now, r = this.actor.update(state, t, speed, at); this.look?.update(this.actor.now - was, this.actor, state, at, speed); this.wear?.update(state, at); return r;
    }

    const n = this.n;
    const lerp = (o, k, v) => { o.rotation.z += (v - o.rotation.z) * k; };
    if (state === 'run') {
      const ph = t * 11;
      const sw = 0.55 + 0.45 * Math.min(1, speed / 6);
      n.hipL.rotation.z = Math.sin(ph) * sw;
      n.hipR.rotation.z = Math.sin(ph + Math.PI) * sw;
      // ARMS COUNTER THE LEGS: each arm is half a cycle out of phase with the
      // hip on its own side, so the leg that is forward has the arm on that
      // side driving back. That is what a run is; swing them together and you
      // get a toy soldier.
      n.armL.rotation.z = Math.sin(ph + Math.PI) * sw * 0.8;
      n.armR.rotation.z = Math.sin(ph) * sw * 0.8;
      // The elbows stay BENT the whole way round and pump a little — a child
      // runs with their forearms up, and the bend is what stops the swing
      // reading as a march. It never straightens: the pump rides on top of a
      // deep held bend rather than opening and closing.
      n.elbowL.rotation.z = 1.15 + Math.sin(ph + Math.PI) * 0.34;
      n.elbowR.rotation.z = 1.15 + Math.sin(ph) * 0.34;
      lerp(n.body, 0.2, -0.22);                 // the run leans forward
      n.body.position.y = this.baseBodyY + Math.abs(Math.sin(ph)) * 0.04;
      lerp(n.head, 0.2, 0.1);
    } else if (state === 'air') {
      lerp(n.hipL, 0.15, 0.8); lerp(n.hipR, 0.15, -0.5);
      lerp(n.armL, 0.15, 1.0); lerp(n.armR, 0.15, 0.75);
      lerp(n.elbowL, 0.15, 1.3); lerp(n.elbowR, 0.15, 1.5);
      lerp(n.body, 0.15, -0.1); lerp(n.head, 0.15, 0);
    } else if (state === 'ride') {
      // seated: legs forward, hands to the levers, all business. The shoulder
      // barely moves and the ELBOW does the reaching, which is how anyone
      // actually holds a set of controls.
      lerp(n.hipL, 0.25, 1.35); lerp(n.hipR, 0.25, 1.2);
      lerp(n.armL, 0.25, 0.15); lerp(n.armR, 0.25, 0.1);
      lerp(n.elbowL, 0.25, 1.15); lerp(n.elbowR, 0.25, 1.05);
      lerp(n.body, 0.25, 0.06); lerp(n.head, 0.25, -0.06);
      n.body.position.y = this.baseBodyY;
    } else if (state === 'climb') {
      // HAND OVER HAND (owner playtest, 2026-08-27: "kid animations for
      // climbing aren't working"). This was a fixed pose — arms and legs
      // settle into a climbing hold and then never move again, which reads
      // as broken rather than as climbing. A slower cadence than the run
      // cycle above (11 there, 7 here: hands find a rung, they do not
      // pump), and each side runs a HALF cycle behind the other, the same
      // "one side reaches while the other holds" shape a real climb has.
      const ph = t * 7;
      n.armL.rotation.z = 1.7 + Math.sin(ph) * 0.5;
      n.armR.rotation.z = 1.7 + Math.sin(ph + Math.PI) * 0.5;
      n.elbowL.rotation.z = 0.6 - Math.sin(ph) * 0.35;
      n.elbowR.rotation.z = 0.6 - Math.sin(ph + Math.PI) * 0.35;
      n.hipL.rotation.z = 0.6 + Math.sin(ph + Math.PI) * 0.4;
      n.hipR.rotation.z = 0.6 + Math.sin(ph) * 0.4;
      lerp(n.body, 0.3, -0.15);
    } else { // idle: a kid's idle — breath, small sway, never frozen
      lerp(n.hipL, 0.1, 0); lerp(n.hipR, 0.1, 0);
      lerp(n.armL, 0.1, Math.sin(t * 1.7) * 0.06);
      lerp(n.armR, 0.1, -Math.sin(t * 1.7) * 0.06);
      // even at rest the arms are not planks — a small bend, breathing
      lerp(n.elbowL, 0.1, 0.22 + Math.sin(t * 1.7) * 0.05);
      lerp(n.elbowR, 0.1, 0.22 - Math.sin(t * 1.7) * 0.05);
      lerp(n.body, 0.1, 0);
      n.body.scale.y = 1 + Math.sin(t * 2.1) * 0.015;
      n.body.position.y = this.baseBodyY;
      lerp(n.head, 0.1, Math.sin(t * 0.9) * 0.04);
    }
  }
}

// ---- the platforming body (Mario grammar: snappy, committed) -------------

// v15.60, owner direction: "aim movement features closer to Mario Wonder,
// fluid but not as fast action." Wonder's body is slower along the ground
// than this one was, but it is not sluggish — the difference is that speed
// is EASED INTO rather than switched on, the apex of a jump is long, the
// fall is quicker than the rise, and the game forgives a late input.
//
// THE ONE NUMBER THAT MAY NOT MOVE is the reach: 4.85 tiles of jump. Levels
// are authored against it (Level 4's trench is 7 tiles precisely so it CANNOT
// be jumped, which is what the plank is for), so a change that quietly
// lengthened or shortened it would re-tune twelve rooms by accident. It is
// held by arithmetic rather than by hope:
//
//   rise   t = JUMP_V / GRAV                 = 12.0 / 26   = 0.462 s
//   height h = JUMP_V^2 / (2 * GRAV)         = 144 / 52    = 2.77 tiles
//   fall   t = sqrt(2h / (GRAV * FALL_X))    = sqrt(5.54/39) = 0.377 s
//   reach    = RUN * (0.462 + 0.377)         = 5.8 * 0.839 = 4.87 tiles
//
// — the same 4.85 the rooms were built to, inside a twentieth of a tile.
//
// AND THE HEIGHT MUST STAY UNDER THREE. The dig bank is three tiles and the
// whole of World 1's lock is that the kid cannot jump it; at 2.77 he still
// cannot, with room to spare. A floatier jump that cleared it would delete
// the puzzle without touching a line of puzzle code.
const HELP = 1.8;   // see helped(): how much further he carries after two falls
// "GAME PLAY COULD BE MORE PRECISE" (playtest, v16.2), measured on a bare floor
// (scratch test, real Player). Let go of the stick in the air and he sailed on for 4.7
// tiles, so there was no aiming a landing; turning round took 0.40 s and carried
// him half a tile the wrong way; stopping took 0.6 of a tile. TURN and TURN_AIR
// are the push against the way he is going, DRAG is the air once you let go.
// None of them touches a jump with the stick held, which is what rooms are
// proved against.
const RUN = 5.8, ACC = 30, ACC_AIR = 24, FRIC = 40, TURN = 62, TURN_AIR = 44, DRAG = 10;
const GRAV = 26, FALL_X = 1.5, JUMP_V = 12.0;
// A stomp bounces you 80% of a jump: enough to feel like a reward and to
// chain along a row of them, never enough to reach somewhere a jump cannot,
// so no level's reach budget is quietly broken by an enemy standing there.
const BOUNCE_V = JUMP_V * 0.8;
// More forgiving, because the player is six: a step off an edge and a press
// a moment early both still count. Wonder is generous here and it is the
// cheapest kindness in a platformer.
//
// v15.72, after he got stuck: both a little wider (0.12/0.15 before), and two
// more kindnesses. TAP_V is what is left of the rise when the button is let
// go: a quick TAP used to be a 0.3-tile twitch that cleared nothing, and a
// tap is how a six-year-old jumps. Now a tap clears a one-tile step (~1.35)
// and holding still gives the full jump. LIP is the toe over the edge, see
// hoistOver(). Neither touches the full jump's height or its reach.
const COYOTE = 0.15, BUFFER = 0.2;
const TAP_V = 6.4, LIP = 0.18;
// THE CLIMB (DESIGN §2). Slower than the run, both ways, so a ladder reads
// as a decision rather than a lift.
const CLIMB_V = 3.6, GRAB = 0.32;
// THE GIZMOS (DESIGN §2). A belt carries you while you stand on it — a drift,
// not a change of speed, so you keep full control and only your ground
// disagrees with you. A tarp throws you about twice as high as a jump.
const BELT = 2.6, TARP_V = 17.5;
// WADING (DESIGN world 2). Shallow water is a floor that slows you — the
// belt's idea turned down instead of sideways. 0.55 is chosen so a wade
// still feels like running rather than like being stuck: at RUN it is 3.4
// tiles/s, which is above the excavator's 3.4 only by rounding, so the
// slowest thing on foot is still about as quick as the machinery.
// It does NOT touch the jump: DESIGN §4.1 says every jump is proved with a
// full tile of slack, and a jump that got shorter in water would break that
// silently for every room the prover has already passed.
const WADE = 0.55;
// THE SLIDE: down on a hill, and he sits down and goes. It goes on along the flat until it runs out
const SLIDE = { steep: 0.2, pull: 30, drag: 4.6, top: 9.2, off: 1.5 };

export class Player {
  constructor(level, spawn, kid) {
    this.level = level;
    this.kid = kid;
    this.x = spawn.x; this.y = spawn.y;
    this.vx = 0; this.vy = 0;
    this.hw = 0.3; this.h = 1.5;
    this.groundedT = 0; this.jumpBufT = 0;
    this.grounded = false;
    this.t = 0;
    this.mercyT = 0;
    this.climbing = false;
    this.cutJump = false;
    this.riseT = 0;
    // the hoist under his feet, if any — kept across frames so RIDING can be
    // told from LANDING (see the platform pass in update)
    this.carrier = null;
    // one-frame events for the noise to hang off
    this.justJumped = false; this.justLanded = false;
    this.justStomped = false; this.justStruck = false;
  }

  // Bounced off something he landed on. Higher than a step, lower than a
  // full jump, and it does NOT need the ground — that is the whole appeal:
  // a chain of small machines is a staircase.
  bounce() {
    this.vy = BOUNCE_V;
    this.cutJump = false;             // the game gave him this one
    this.jumpBufT = 0;
    this.justStomped = true;
    this.kid?.actor?.bounced();       // …and he goes over, once, for the joy of it
  }

  // knocked back by a hazard: the cost is never death (ART_BRIEF hazards)
  struck(fromX) {
    if (this.mercyT > 0) return false;
    if (this.kid?.wear?.bump(fromX > this.x === (this.kid.face > 0) ? -1 : 1)) { this.mercyT = 1.3; this.calm = false; return true; }      // the box takes it (js/costumes.js)
    this.mercyT = 1.3; this.calm = false; this.slide = 0;
    this.vx = (this.x < fromX ? -1 : 1) * 7.5;
    this.vy = 7;
    this.justStruck = true;
    this.kid?.actor?.hurt();
    return true;
  }

  /** The site's own rule (js/rules.js): '' or 'm'oon, 's'now, 't'iny. */
  setRule(r) {
    this.rule = r; const small = r === 't';
    this.size = small ? 0.5 : 1; this.hw = small ? 0.17 : 0.3; this.h = small ? 0.8 : 1.5;
  }

  box() { return { x: this.x, y: this.y, hw: this.hw, h: this.h }; }

  update(dt, input) {
    this.t += dt;
    this.justJumped = false; this.justLanded = false; this.justStomped = false;
    this.landVy = 0;
    this.justBounced = false;
    this.mercyT = Math.max(0, this.mercyT - dt);
    if (this.mud > 0) { this.dried = (this.dried || 0) + dt; if (this.dried > 16) this.mud = Math.max(0, this.mud - dt * 0.04); }      // mud dries, and falls off
    const wasGrounded = this.grounded;
    const preLandVy = this.vy;
    const ax = this.ax = input.axis();
    this.ducks = !!input.down.down;
    if (this.cart?.drive(this, dt, input)) return;                 // he is in something with wheels (js/cart-events.js)

    // ---- THE CLIMB ------------------------------------------------------
    // A ladder is a place where gravity is off and up/down is a speed. You
    // get ON by pressing up or down while standing at one, and OFF three
    // ways — jumping, walking off, or topping out.
    let onRungs = this.level.climbable(this.x, this.y);
    // near enough is on it: a hand's width past the rail, pressing up used to jump
    if (!onRungs && !this.climbing && (input.down.up || input.down.down)) {
      for (const d of [GRAB, -GRAB]) {
        if (!this.level.climbable(this.x + d, this.y)) continue;
        this.x += d; onRungs = true; break;
      }
    }
    if (!onRungs) this.climbing = false;
    else if (input.down.up || input.down.down) this.climbing = true;
    if (this.climbing && this.mercyT <= 0) {
      // a jump lets go, and it is a real jump: a ladder is never a trap
      if (input.take('jump')) {
        this.climbing = false;
        this.vy = JUMP_V * 0.85;
        this.jumpBufT = 0; this.groundedT = 0;
        this.justJumped = true;
        this.cutJump = true;
      } else {
        const up = (input.down.up ? 1 : 0) - (input.down.down ? 1 : 0);
        // STEPPING OFF is not a special move: hold a direction with no
        // up/down and the ladder lets go, which is what puts him on the deck
        // he has just climbed to. Without it, the top of a ladder is a place
        // you can only leave by jumping — a trap with rungs.
        if (up === 0 && ax !== 0) {
          this.climbing = false;
          // …and near enough to the top IS the top: he used to slide back
          // down the ladder he had just climbed, for want of half a rung
          const deck = this.level.climbTop(this.x, this.y);
          if (deck !== null && deck > this.y && deck - this.y < 0.7
            && this.level.solidCell(Math.floor(this.x) + Math.sign(ax), deck - 1)) this.y = deck;
        } else {
          // drain the up EDGE while it is being held as a climb, or the
          // stale press is read as a jump the moment he steps off the top —
          // the same double-consume trap the mount already pays for
          input.take('up');
          this.vy = up * CLIMB_V;
          this.vx = 0;
          // …and PINNED to the rungs. He was within half a tile, which is
          // close enough to look like he is holding air beside the ladder
          // rather than holding the ladder.
          const lad = this.level.ladderAt?.(this.x, this.y);
          if (lad) this.x += ((lad.c + 0.5) - this.x) * 0.35;
          const mid = Math.floor(this.x) + 0.5;   // climb straight
          this.x += (mid - this.x) * Math.min(1, 12 * dt);
          const top = this.level.climbTop(this.x, this.y);
          this.y = this.level.moveY(this.box(), this.vy * dt).y;
          // top out with the feet ON the deck, never a rung above it
          if (top !== null && this.y > top) { this.y = top; this.vy = 0; }
          this.grounded = this.level.grounded(this.box());
          this.groundedT = this.grounded ? COYOTE : 0;
          this.updateVisual();
          return;
        }
      }
    }

    const slid = this.sliding(dt, ax, input);
    // horizontal: accelerate hard, stop hard — tap = a step, hold = a run
    const against = ax * this.vx < 0;
    const ice = this.rule === 's' && this.grounded ? 0 : 1;       // he gets there, and then he goes on a bit
    const acc = (this.grounded ? (against ? TURN : ACC) : against ? TURN_AIR : ACC_AIR) * (ice < 1 ? 0.5 : 1);
    // …and wading caps the RUN, not the acceleration: you get up to speed as
    // sharply as ever and simply cannot go as fast, which reads as heavy
    // water rather than as sluggish controls.
    const top = (this.grounded && this.level.waterAt(this.x, this.y)) ? RUN * WADE : RUN * (this.helped() ? HELP : 1);
    if (this.grounded && !slid) this.zoom = 0;                  // …what is left of a slide, while he is still in the air from it
    const cap = Math.max(top, this.zoom || 0);
    if (slid) { /* the hill does it */ } else if (ax !== 0) {
      this.vx += ax * acc * dt;
      this.vx = Math.max(-cap, Math.min(cap, this.vx));
      this.kid.setFace(ax);
    } else if (this.vx) {
      const s = Math.sign(this.vx);
      this.vx -= s * (this.grounded ? FRIC * (ice < 1 ? 0.16 : 1) : DRAG) * dt;
      if (Math.sign(this.vx) !== s) this.vx = 0;
    }

    // jump: buffered + coyote, variable height on release
    if (input.take('jump') || input.take('up')) this.jumpBufT = BUFFER;
    else this.jumpBufT -= dt;
    if (this.jumpBufT > 0 && this.groundedT > 0) {
      this.slide = 0;
      this.vy = JUMP_V; this.jumpBufT = 0; this.groundedT = 0; this.riseT = 0;
      this.justJumped = true;
      this.cutJump = true;            // his jump, so his to cut short
    }
    if (this.cutJump && !input.down.jump && !input.down.up && this.vy > TAP_V
      && this.riseT > 0.05) this.vy = TAP_V;
    this.riseT = this.vy > 0 ? this.riseT + dt : 0;

    // on the moon a jump of his OWN hangs. What throws him (a tarp, a geyser)
    // was built to throw him just so far, and still does
    this.vy -= GRAV * (this.vy < 0 ? FALL_X : 1) * (this.rule === 'm' && this.cutJump ? 0.48 : 1) * dt;
    this.vy = Math.max(this.vy, -22);

    const mx = this.level.moveX(this.box(), this.vx * dt);
    this.x = mx.x;
    this.blocked = false;
    if (mx.hit && !this.hoistOver(ax)) { this.vx = 0; this.slide = 0; this.blocked = !!ax; }
    const wasAt = this.y;                       // …for the platform pass
    let my = this.level.moveY(this.box(), this.vy * dt);
    // THE CORNER OF A CEILING. Clipping the last quarter tile of a deck with the
    // side of his hat is not a bonk: he slips round it and keeps his jump.
    if (my.hit && !my.grounded && this.vy > 0) {
      for (const slip of [0.14, -0.14, 0.28, -0.28]) {
        const box = { ...this.box(), x: this.x + slip };
        const up = this.level.moveY(box, this.vy * dt);
        if (up.hit || this.level.moveX(this.box(), slip).hit) continue;
        this.x = box.x; my = up; break;
      }
    }
    this.y = my.y;
    if (my.hit) {
      // a tarp answers a landing with a bigger one, and it is checked BEFORE
      // the landing is zeroed, because the bounce IS the landing
      if (my.grounded && this.level.tarpAt(this.x, my.y) && (this.vy < -1 || this.level.springs(this.x)
        // …and so does standing on it a moment, wondering what it is for
        || (this.still = Math.abs(this.vx) < 0.5 ? (this.still || 0) + dt : 0) > 0.6)) {
        this.still = 0;
        this.vy = this.level.springV(this.x) || TARP_V;
        this.cutJump = false;         // …and this one
        this.justBounced = true;
        this.kid?.actor?.flung();
      } else {
        this.vy = 0;
      }
    }
    this.grounded = my.grounded || this.level.grounded(this.box());

    // THE TOP RUNG IS A FLOOR. There was nothing under him between the ladder
    // and its deck, so whoever stopped to look and then pressed right went all
    // the way back down. Down still lets him onto the rungs again.
    if (!this.grounded && this.vy <= 0 && !input.down.down) {
      const rung = this.level.climbTop(this.x, wasAt);
      if (rung !== null && wasAt >= rung - 0.02 && this.y <= rung) { this.y = rung; this.vy = 0; this.grounded = true; }
    }

    // ---- THE PLATFORM PASS -------------------------------------------
    // The one place in this game where the floor is not a tile. It runs
    // AFTER the tile pass, so a tile always wins: standing on solid ground
    // is never overridden by a hoist passing underneath.
    //
    // Two ways to be on one, and they are genuinely different questions:
    //
    //   LANDING — falling, and the feet crossed the deck between last frame
    //   and this one. Tested as a crossing rather than as an overlap, or a
    //   fast fall tunnels straight through a platform one tile thick.
    //
    //   RIDING — already carried, still over it, not jumping. This is what
    //   a rising hoist needs: it comes UP into the feet, so the crossing
    //   test above can never fire, and without this branch the player sinks
    //   through a lift that is travelling towards them.
    //
    // `carrier` is kept across frames because that is the only way to tell
    // the two apart.
    let onDeck = null;
    for (const h of this.level.platforms) {
      if (!h.overlaps(this.x, this.hw)) continue;
      const top = h.top(this.x);
      const landing = h.hill ? this.y <= top + (this.vy <= 0 ? 0.02 : -0.05) : this.vy <= 0 && wasAt >= top - 0.02 && this.y <= top + 0.02;   // nobody is ever inside a hill
      const riding = this.carrier === h && this.vy <= 0.01 && Math.abs(this.y - top) < 0.7;
      // SCOOPED UP — he is standing on the floor and the lift comes out of it.
      // It is only level with his feet for an instant, and a frame can miss
      // that; then it used to go up straight through him.
      const scoop = h.scoops && h.vy > 0 && this.grounded && top > this.y && top - this.y < 0.4;
      if (landing || riding || scoop) { onDeck = h; break; }
    }
    if (onDeck) {
      this.y = onDeck.top(this.x);
      this.vy = 0;
      this.grounded = true;
    }
    this.carrier = onDeck;

    // the belt: it moves the FLOOR, so it is applied after the move and does
    // not touch vx — you still run at your own speed, on ground that
    // disagrees with you
    if (this.grounded) {
      const belt = this.level.beltAt(this.x, this.y);
      if (belt) this.x = this.level.moveX(this.box(), belt * BELT * dt).x;
    }
    this.groundedT = this.grounded ? COYOTE : this.groundedT - dt;
    if (this.grounded && !wasGrounded) {
      this.justLanded = true;
      // HOW HARD, not just that it happened. The landing sound and the squash
      // both already scale with the fall; the dust in main.js needs the same
      // number and there was nowhere to read it from — `vy` is zeroed by the
      // ground contact a few lines above this. Captured before it is lost.
      this.landVy = Math.abs(preLandVy);
    }

    // fell in the pit (its floor is dressing, not ground): back to the near side
    // …and the level says where he comes back, not a number left here by a
    // debugging session. `x = 43` is a LEVEL 2 coordinate — it sits at that
    // room's third ladder — so every fall in every level landed there,
    // skipping checkpoints and sometimes whole sections. `fallRespawn` was
    // written for exactly this and was simply never called.
    if (this.y < 0.9 && !this.fetched?.()) {        // (a balloon comes for Ade: js/mate.js)
      const r = this.level.fallRespawn(this.x);
      // THE HELPING HAND. The same hole twice running, and from then on he
      // carries further through the air, just as far as the other side. Nothing says so:
      // it is simply the time he makes it. (A fall leaves him so near the lip
      // that a jump from standing lands short, which is how a hole turns into
      // the place somebody stops playing.)
      this.falls = this.fellAt === r.x ? (this.falls || 0) + 1 : 1;
      this.fellAt = r.x; this.helpTo = r.to && !(r.pit && this.level.helping?.locked(r.pit)) ? r.to + 0.5 : -1; if (r.pit) this.level.helping?.fell(r.pit, this.falls);      // …and the third time he can see it (js/helping.js)
      this.x = r.x; this.y = r.y; this.vx = 0; this.vy = 0;
    }

    this.updateVisual();
  }

  /** which way the hill under him goes: up to the right is more than nothing */
  slope() { const h = this.carrier; return h?.hill ? (h.top(this.x + 0.15) - h.top(this.x - 0.15)) / 0.3 : 0; }

  /** Is he on the seat of his trousers? Then the hill says how fast, and he only says when it is over. */
  sliding(dt, ax, input) {
    const s = this.slope();
    if (!this.slide) {
      if (!input.down.down || !this.grounded || this.climbing || this.mercyT > 0.9 || Math.abs(s) < SLIDE.steep) return false;
      this.slide = 1; this.slides = (this.slides || 0) + 1; this.vx = -Math.sign(s) * Math.max(2.6, this.vx * -Math.sign(s));
    }
    if (this.climbing || this.mercyT > 0.9) { this.slide = 0; return false; }
    if (this.grounded) {
      const d = Math.sign(this.vx) || -Math.sign(s) || 1; this.vx += (-s * SLIDE.pull - d * SLIDE.drag) * dt;
      this.vx = Math.max(-SLIDE.top, Math.min(SLIDE.top, this.vx)); this.zoom = Math.abs(this.vx);
      const flat = Math.abs(s) < SLIDE.steep;
      // the other way, or no more push: up he gets
      if (Math.abs(this.vx) < SLIDE.off && flat || flat && ax * d < 0 || this.level.waterAt(this.x, this.y)) { this.slide = 0; return false; }
      // a hole: he hops it by himself, if he is fast enough, and otherwise he stops in time
      if (flat && this.level.groundTop(this.x + d * 0.75, this.y + 0.2) < this.y - 1.5) { if (Math.abs(this.vx) > 5) this.jumpBufT = BUFFER; else { this.slide = 0; this.vx = 0; return false; } }
    }
    this.kid.setFace(Math.sign(this.vx) || this.kid.face); return true;
  }

  // in the air, short of the far side of the hole that has had him twice
  helped() { return this.falls >= 2 && !this.grounded && this.x > this.fellAt - 4 && this.x < this.helpTo; }

  // THE TOE OVER THE EDGE. A jump that arrives a hair low used to scrape down
  // the face of the block it had, to every eye watching, landed on. So a foot
  // within LIP of the top, moving into the block and no longer rising fast,
  // is put on top of it. LIP is small on purpose: 2.77 + 0.18 is still under
  // three tiles, so a bank stays the digger's job and never the kid's.
  hoistOver(ax) {
    if (!ax || this.grounded || this.climbing || this.vy > 3) return false;
    const ahead = this.x + ax * (this.hw + 0.12);
    // …and not onto the far side of a flooded trench: at five tiles it is the
    // pump's job, and this is the one place a kinder edge would undo a lock.
    const wet = this.level.def?.flooded;
    if (wet && Math.floor(ahead) === wet.c1 + 1) return false;
    const top = this.level.groundTop(ahead, this.y + LIP);
    if (!(top > this.y && top - this.y <= LIP)) return false;
    if (this.level.solidCell(Math.floor(ahead), Math.floor(top + 0.5))
      || this.level.solidCell(Math.floor(ahead), Math.floor(top + 1.3))) return false;
    this.y = top + 0.001; this.x += ax * 0.06; this.vy = 0;
    return true;
  }

  updateVisual() {
    const k = this.kid;
    // ON the ladder, not behind it (owner, 2026-08-21: "climbing in general
    // clips and isn't as attached to the ladder as it could"). The rungs are
    // drawn at z 0.35 — in front of the wall they are bolted to — and the kid
    // was at z 0, so he climbed BEHIND them: the rails crossed his body and
    // his head was the only part of him not cut in half by a bar. He rides a
    // little in front of the ladder now, which is where a person on a ladder
    // is, and eases there so stepping on and off is not a jump in depth.
    const wantZ = this.climbing ? 0.82 : (this.z0 || 0);
    this.visZ = (this.visZ ?? 0) + (wantZ - (this.visZ ?? 0)) * 0.35;
    k.group.position.set(this.x, this.y, this.visZ);
    this.lie = this.slide ? (this.lie || 0) + (Math.atan(this.slope()) - (this.lie || 0)) * 0.25 : 0; k.group.rotation.z = this.lie; if (k.mud) k.mud.value = this.mud || 0;
    // mercy flicker — the one place the kid is allowed to disappear
    k.group.visible = this.mercyT <= 0 || this.calm || Math.floor(this.mercyT * 18) % 2 === 0;
    const speed = Math.abs(this.vx), A = k.actor;
    const state = this.climbing ? 'climb'
      : this.slide ? 'slide'
      : !this.grounded ? 'air'
      : speed > 0.4 || this.blocked ? 'run' : 'idle';
    // ---- WHAT HE KNOWS. acting.js decides how it looks; this is only the
    // truth about the moment: how hard he landed, what he is leaning on, what
    // his toes are over. `look`, `scare` and `party` are main.js's to say.
    if (A && this.justLanded) A.landed(this.landVy || 0);
    if (A && this.justJumped) A.jumped(speed > 2.5);     // after: down and up again can be one frame
    const ahead = this.x + (k.face || 1) * 0.6, still = state === 'idle';
    const at = k.at || (k.at = {});
    Object.assign(at, {
      x: this.x, y: this.y, z: this.visZ, vx: this.vx, vy: this.vy, ax: this.ax || 0,
      blocked: this.blocked, duck: this.ducks && this.grounded && !this.climbing && !this.slide,
      wade: this.grounded && !!this.level.waterAt?.(this.x, this.y),
      edge: still && this.y - this.level.groundTop(ahead, this.y + 0.1) > 1.6,
      look: this.look || null, scare: still && this.scare, party: this.party,
    });
    k.pose(state, this.t, speed);
    // squash and stretch, on a spring: a landing sinks and comes back up
    const q = A?.sq || 0;
    const z = this.size || 1;
    k.group.scale.set((1 - q * 0.5) * z, (1 + q) * z, (1 - q * 0.5) * z);
    const gy = this.level.groundTop(this.x, this.y + 0.1);
    k.shadow.position.set(this.x, gy + 0.04, this.z0 || 0);
    const drop = Math.max(0, this.y - gy);
    k.shadow.scale.setScalar(Math.max(0.35, 1 - drop * 0.12) * z);
    k.shadow.material.opacity = Math.max(0.08, 0.28 - drop * 0.03);
    k.shadow.visible = gy > -3;
  }
}
