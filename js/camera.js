// EERI — the camera (ART_BRIEF §3.1, the Tropical Freeze half). "Gameplay
// stays on one plane; the camera may drift and reframe at authored
// moments, not freely."
//
// So this is not a follow function with a spring on it. It is a small
// director: a site declares SHOTS — zones of the room, each with its own
// dolly distance, height and lead — and the camera blends between them as
// you cross. A room whose lock is a three-tile bank pulls back when you
// reach it, because a lock you cannot see is not a lock; the stretch where
// an unmanned machine works its cycle pulls back too, because the whole
// point is that you read the cycle before you commit.
//
// On top of the shots sit two things the reference has and a spring does
// not: a **drift**, so the frame is never dead still, and a **punch** —
// a short dolly-in kick on heavy events, which is what weight looks like
// from behind a camera.

// v15.53: the default dolly came in from 34 to 31. Every room's authored
// shots are PULL-BACKS (37.5–45) — a lock you cannot see is not a lock —
// and with the default already at 34 there was no push-in anywhere in the
// game, so "the same room, walked end to end, produces three distinct
// compositions" (ART_TARGET rung 2) was never true: it produced one, and
// then a further one. The default IS the push-in now: ordinary running is
// the close framing, and crossing into a lock's shot is a visible move.
const BASE = { z: 31, y: 2.6, lead: 1.6, floor: 5.8 };

// THE PHONE IS HELD UPRIGHT, and the lens does not know. The camera's FOV is
// VERTICAL (24°, a long lens, chosen for a 16:9 stage), so in a portrait
// window the picture keeps its height and loses its width: at z=31 a
// 390×844 phone sees about six units of level across, and a jump is 4.85.
// The gap you are about to cross is at the edge of the frame or past it.
// So the dolly answers the ASPECT: whatever the shot asks for, the camera
// never comes closer than shows MIN_W units of level across. In landscape
// this never fires (a 16:9 stage at z=31 already shows twenty-three); in
// portrait it is the whole composition. Owner's number — see VERSIONS
// v15.53 for the three framings it was chosen from.
const MIN_W = 10;

// `minW` is that floor per SHOT. Ten units is right for running and wrong for
// a machine and its job: "you can see the reason before you do the work"
// (DESIGN §8.4) needs both in one upright picture, and that takes fourteen.
const RISE = 3.6;
// ROUND THE SET, A LITTLE. Owner, 2026-12-24: "We want Yoshi's crafted world
// quality visuals". Square on, a set built in depth looks like the drawing it
// was made to escape: no top, no sides, no distance between one sheet and the
// next. So the lens stands a few degrees to the left and looks along the run,
// and drifts as he travels, which slides every layer against the others. The
// aim does not move, so every shot frames what it always framed.
const SWING = 6, DRIFT = 3.5, DRIFT_X = 0.085;      // degrees, degrees, per tile

const DEFAULT = { ...BASE, minW: MIN_W };

const smooth = (k) => k * k * (3 - 2 * k);
export class Camera {
  constructor(camera, def) {
    this.cam = camera;
    this.x = 0; this.y = 8; this.z = DEFAULT.z;
    // the framing we are easing toward, and the one we are showing
    this.f = { ...DEFAULT };
    this.shots = [];
    this.t = 0; this.still = 0;
    this.punchT = 0; this.punchAmt = 0;
    this.reduced = false;   // set by main.js from prefers-reduced-motion
    this.setSite(def);
  }

  setSite(def) {
    this.shots = def?.shots || [];
  }

  // a heavy event: the dolly kicks in and settles. Never a rotation — a
  // rolling camera on a side-view platformer costs the player the horizon.
  punch(amount = 1) {
    this.punchAmt = Math.max(this.punchAmt, amount);
    this.punchT = 1;
  }

  // snap, for a cut between rooms — a slow pan across a rebuilt world is
  // a lie about geography
  cut(x, y) {
    this.x = x; this.y = y;
    this.z = this.f.z;
  }

  // mode: foot | mounting | riding | dismounting
  update(dt, focus, face, mode, levelW, aspect, fov) {
    this.t += dt;

    // which shot is in force — the last zone containing the focus wins, so
    // a site can lay a special framing over a general one
    let want = DEFAULT;
    for (const s of this.shots) {
      if (focus.x >= s.x0 && focus.x <= s.x1) want = { ...DEFAULT, ...s };
    }

    // the mode reframes on top of the room: climbing in is the best beat in
    // the game, so the camera leans in for it; riding pulls back, because
    // the machine is three times the kid and needs the room
    // somebody very small is looked at from nearer by
    // …and a child who has stopped to scratch his head is looked at from nearer as well: slowly in,
    // quickly out, never with reduced motion
    const lean = !this.reduced && (this.still || 0) > 2.6 ? 1 : 0; this.lean = (this.lean || 0) + (lean - (this.lean || 0)) * (1 - Math.exp(-(lean ? 0.8 : 3.5) * dt));
    const near = (mode === 'foot' ? this.near ?? 1 : 1) * (1 - 0.3 * smooth(this.lean));
    // A TABLET IS HELD CLOSER THAN A LAPTOP and shows more floor than it needs to
    // (owner, 2026-12-27: "iPad scene could be zoomed in 5-10%"). Seven per cent,
    // on that shape and nowhere else.
    // v20.4: and six per cent on every wide screen, so the child is the biggest small thing on it.
    const pad = this.tablet ? 0.9 : aspect > 1 ? 0.94 : 1;
    let z = want.z * near * pad, yOff = want.y * near;
    if (mode === 'mounting') { z -= 4.5; yOff -= 0.35; }
    else if (mode === 'riding') { z += 2.6; yOff += 0.5; }

    // the punch: a short kick toward the subject, easing out
    if (this.punchT > 0) {
      this.punchT = Math.max(0, this.punchT - dt / 0.45);
      z -= this.punchAmt * 1.6 * this.punchT * this.punchT;
      if (this.punchT === 0) this.punchAmt = 0;
    }

    // the drift: slow, small, and on both axes so it never reads as a
    // wobble on one of them
    // …and STILLED under prefers-reduced-motion, which it never was. Every
    // other decorative motion in the game is gated — the background machine,
    // the diorama's events, the particles, the chevrons — and the camera's
    // own drift was the one that kept going. It is an accessibility gap, and
    // it is also why a "hold still and look for flicker" test could not be
    // written: with the camera moving a hair every frame, every pixel in the
    // picture changes every frame and a real render fight cannot be seen.
    if (!this.reduced) z += Math.sin(this.t * 0.23) * 0.5;
    // …and the portrait floor on the dolly (MIN_W above), applied after
    // every other opinion so a punch cannot dip under it either
    z = Math.max(z, want.minW * near * pad / (2 * Math.tan((fov * Math.PI) / 360) * aspect));
    // …AND THE OTHER CHILD (js/mate.js): a little further back, so there is room for two
    const m = this.also;
    if (m) z = Math.max(z, Math.min(z * 1.22, (Math.abs(m.x - focus.x) * 0.62 + 2.5) / (Math.tan((fov * Math.PI) / 360) * aspect)));
    if (!this.reduced) yOff += Math.sin(this.t * 0.17 + 1.3) * 0.22;

    // ease the framing itself, so crossing into a shot is a move, not a cut.
    // NEVER DURING A JUMP (ART_TARGET rung 2: "Tropical Freeze is
    // disciplined about this and it is the difference between cinematic and
    // unplayable"). A shot boundary that falls mid-gap would otherwise dolly
    // while the player is judging a landing; the move waits for his feet.
    // `grounded` is the player's; a machine has none and never waits.
    // Capped at the length of a jump: a long fall (a pit, a teleport in a
    // test) is not a precision jump, and a camera that freezes for as long
    // as the ground is missing would hold the wrong framing for seconds.
    // …and it holds the DRIFT, not a reframe. v15.55: freezing the dolly for
    // any airborne frame also froze it through a SHOT CHANGE crossed in
    // mid-air, and the smoke gate caught it in the way a still camera always
    // gets caught — the check watches for the dolly to stop moving and reads
    // "stopped" as "settled", so it sampled 31 where the room asks for 43.
    // A frozen big reframe would also have to snap when the hold expired,
    // which is worse than the small movement rung 2 is protecting against.
    // So the hold covers corrections under two units and lets an authored
    // shot land whatever the feet are doing.
    const airborne = mode === 'foot' && focus.grounded === false;
    this.airT = airborne ? (this.airT || 0) + dt : 0;
    const hold = airborne && this.airT < 0.7 && Math.abs(z - this.f.z) < 2;
    if (!hold) this.f.z += (z - this.f.z) * Math.min(1, 1.6 * dt);
    this.f.lead += (want.lead - this.f.lead) * Math.min(1, 2.2 * dt);

    // follow
    const wide = 0.3 * (this.halfW || 10);
    const tx = focus.x + face * this.f.lead + (m ? Math.max(-wide, Math.min(wide, (m.x - focus.x) * 0.4)) : 0);
    const rise = m ? m.y - focus.y : 0, up = Math.sign(rise) * Math.min(3, Math.max(0, Math.abs(rise) - 3) * 0.5);     // a floor away, not a jump away
    const ty = want.aim ?? Math.max(focus.y + yOff + up, want.floor);          // (`aim`: a shot that holds still, up and down)
    this.x += (tx - this.x) * Math.min(1, 3.2 * dt);
    this.y += (ty - this.y) * Math.min(1, 2.6 * dt);

    // never show past the ends of the room
    const halfW = this.f.z * Math.tan((fov * Math.PI) / 360) * aspect;
    this.halfW = halfW;
    const cx = Math.max(halfW * 0.85, Math.min(levelW - halfW * 0.85, this.x));

    // LOOKING DOWN ONTO THE TABLE, a little. The lens used to sit level with
    // the kid's hat, which hides every horizontal surface in the set. Raised
    // and tilted back to the same aim, the play line stays where every room
    // was composed for it and the top of the table comes into view.
    const yaw = -(SWING + DRIFT * Math.sin(cx * DRIFT_X)) * Math.PI / 180;
    this.aimX = cx;
    this.cam.position.set(cx + Math.tan(yaw) * this.f.z, this.y + RISE * (this.f.z / DEFAULT.z), this.f.z);
    this.cam.lookAt(cx, this.y - 0.4, 0);
  }
}
