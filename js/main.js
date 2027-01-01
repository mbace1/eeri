// EERI — orchestration: scene, camera, the mode machine (foot / mount /
// riding / dismount), sites, bolts, HUD. Owns no art: characters come from
// the asset seam, the environment from layers.js, the rooms from level.js.
//
// v3: the level goes beyond one room. Everything a room owns — map meshes,
// gate, bolts, the lock piece, the hazard — lives in one group built by
// buildSite() and torn down whole; the kid, the machine models and the
// diorama persist. Walking out of a site's gate loads the next one, and
// only the last gate says SITE CLEAR.

import * as THREE from 'three';
import { PAL, LAYER_Z } from './palette.js?v=138';
import { Input, PadInput, pads } from './input.js?v=138';
import { buildAde, Flight, Pillion, pick, unbury, spot, free } from './mate.js?v=138';
import { Level, ROOMS, LAB } from './level.js?v=138';
import {
  buildHeapModel, Bank, buildGirderModel, Girder, buildWallModel, Wall,
  buildSheetModel, Sheet, Flood,
} from './pieces.js?v=138';
import { JOB, POND } from './work-kinds.js?v=138';
import { buildLayers, LAYER_RECTS, PPU, layerPx } from './layers.js?v=138';
import { Camera } from './camera.js?v=138';
import { buildKidModel, Kid, Player } from './kid.js?v=138';
import { Excavator } from './excavator.js?v=138';
import { Crane } from './crane.js?v=138';
import { Cue } from './cue.js?v=138';
import { FOLLOW } from './distance.js?v=138';
import { Stage, hourOf } from './stage.js?v=138';
import { Magic } from './magic.js?v=138';
import { Breeze } from './breeze.js?v=138';
import { Magical } from './rules.js?v=138';
import { Ball } from './ball.js?v=138';
import { Near } from './near.js?v=138';
import { Buried } from './buried.js?v=138';
import { EVENTS } from './world-events.js?v=138';
import { Crates, Lid, Drum, Tower, Loose, Dominoes, Runaway } from './events.js?v=138';
import { dominoRow } from './domino-events.js?v=138';
import { Pals } from './pals.js?v=138';
import { Mood } from './mood.js?v=138';
import { Nap } from './sleep.js?v=138';
import { Picker } from './picker.js?v=138';
import { FloodTruck } from './floodtruck.js?v=138';
import { buildHayModel, overgrown } from './farm-cast.js?v=138';
import { Washer } from './washer.js?v=138';
import { Combine } from './combine.js?v=138';
import { Baler } from './baler.js?v=138';
import { Mixer } from './mixer.js?v=138';
import { CraneTruck } from './cranetruck.js?v=138';
import { TowerCrane } from './towercrane.js?v=138';
import { buildTowerCraneModel, buildCraneTruckModel, buildMixerModel, buildBalerModel, buildCombineModel, buildWashTruckModel, buildDiggerModel, buildBallCraneModel, buildRollerModel, buildLiftTruckModel, buildLampTruckModel, buildTractorModel, buildFellerModel, buildWheelLoaderModel, buildPumpTruckModel } from './toys.js?v=138';
import { SawBench, SteamVent } from './robots.js?v=138';
import { buildJourney } from './journey.js?v=138';
import { Folk } from './folk.js?v=138';
import { Life } from './life.js?v=138';
import { Clockwork } from './clockwork.js?v=138';
import { crowded } from './street.js?v=138';
import { Hoist } from './hoist.js?v=138';
import { Plank } from './plank.js?v=138';
import { Hints } from './hints.js?v=138';
import { Weather } from './weather.js?v=138';
import { Goals, picture as goalPic } from './goals.js?v=138';
import { buildFlagModel, Flag, buildCheckpointModel, Checkpoint } from './flag.js?v=138';
import { WreckingBall } from './hazards.js?v=138';
import { AudioKit } from './audio.js?v=138';
import { goldStar } from './gizmos.js?v=138';
import { buildGate } from './gate.js?v=138';
import { buildBoard } from './board.js?v=138';
import { loadManifest, stock, getModel, getPiece, uiAsset, manifestData, getTexture } from './assets.js?v=138';
import { craftMat, craftBox, setRim, setEdge } from './craft.js?v=138';
import { CAST_RIM, CAST_LAMP, buildLamp } from './light.js?v=138';
import { FXPool, attach as attachFX } from './fx.js?v=138';
import { t as tr } from './lang.js?v=138';
import { showIntro } from './intro.js?v=138';
import { toggleMenu, closeMenu, menuOpen, menuMove, menuPick } from './menu.js?v=138';
import { slugOf, labelOf, parseSlug, playOrder, BUILT } from './levelid.js?v=138';
import { save } from './save.js?v=138';
import { picture } from './costumes.js?v=138';
import { Flip } from './flip.js?v=138';
import { BACK } from './back.js?v=138';
import { COSTUMES } from './costume-parts.js?v=138';
import { Friends, PER_LEVEL as PALS } from './friends.js?v=138';
import { Doodles } from './doodles.js?v=138';
import { padCard, padCardOpen } from './padcard.js?v=138';
import { HOME_AT, homeCode, isHome } from './home-parts.js?v=138';
import { SECRET_AT, SECRETS, PICTURES, secretCode, isSecret } from './secret-parts.js?v=138';
import { ruleIn, setRule, dice, EXTRAS, EXTRA_AT, ownRoom, ownSlug, parseOwn, worldIn, setWorld as setOwnWorld, put as putPiece, pieceIn, bayX, bayMid, BAYS, BAY, ORDER } from './ownroom.js?v=138';
import { openMakerPanel, closeMakerPanel, paintMaker, makerWaits, HAMMER } from './maker.js?v=138';
import { buildWorldBuilding, PARTS as BUILD_PARTS } from './clockout.js?v=138';

// ── Toko at the table ──────────────────────────────────────────────────────
// The signature opens the counter over the game instead of leaving for the
// arcade (toko/js/table.js). Declared HERE, at module scope, and not beside
// the loop it guards: that loop is built after the title screen, and the badge
// is on screen before it — published late, the first thing a player can press
// is a table that does not know how to stop the game.
let tokoHeld = false;
window.__tokoTable = {
  pause() { tokoHeld = true; }, resume() { tokoHeld = false; },
  // where you are, from the title the game already writes (`EERI 1-2 — name`);
  // no score and no deaths — this is a game for a six-year-old
  recap() {
    const m = /^EERI (\S+) — (.+)$/.exec(document.title);
    return m ? [`YOU ARE ON ${m[1]}, ${m[2].split(" — ").pop().toUpperCase()}.`] : null;
  },
};

// A NEAR MISS IS A MISS. What can hurt him is his middle, not the brim of his hat
// or a trailing boot; what he can stand on and pick up with is all of him.
const HURT = { hw: 0.2, h: 1.2 };
const FOV = 24;   // the dolly distance is the camera director's (js/camera.js)
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function boot() {
  // THE TITLE SCREEN, first (owner direction 2026-08-14). It goes up before
  // any of the build below, so the player is looking at the game's name and
  // its one line of story while three megabytes of layer art and two GLBs
  // come down behind it. That is why it is started HERE and awaited at the
  // END: an intro shown after the loading has finished costs the player
  // time instead of hiding it.
  //
  // `?skip` walks past it, because the smoke gate and the playthrough bot
  // are not testing the title screen and would both stall on a button.
  //
  // THE MANIFEST IS READ FIRST, and that is not an optimisation — it is the
  // fix for a bug that hid the logo completely. `showIntro()` asks
  // `uiAsset('logo')` for the painted mark, and `uiAsset` reads a manifest
  // that was still null this early, so it returned null EVERY time and the
  // intro silently fell back to its code-drawn wordmark. The logo has been
  // live since PR #236 and had never once been seen. The manifest is a
  // small JSON and the heavy art still streams behind the title, so nothing
  // is lost by knowing what the assets are before drawing the first screen.
  const skipIntro = new URLSearchParams(location.search).has('skip');
  if (!skipIntro) await loadManifest();
  const introDone = skipIntro ? Promise.resolve() : showIntro(save.started());

  // renderer: clean edges, and still no post stack (ART_BRIEF §3.4).
  //
  // §3.4 LEFT ONE QUESTION OPEN — "`NoToneMapping` or ACES — whichever the
  // gate-1 shot proves, then locked" — and it was never answered; the default
  // has been NoToneMapping by omission for sixty-odd releases. v15.65 answers
  // it, and the answer is NoToneMapping, LOCKED, on a measurement rather than
  // a preference.
  //
  // ACES was tried first and it looks better: with no tone mapping a warm
  // lamp over the cold depot clips flat white the moment two lights overlap,
  // and ACES rolls that shoulder off so a bright thing gets brighter instead
  // of getting bigger and whiter. But it is a per-pixel pass over the whole
  // frame every frame, and it COSTS: with ACES on, `smoke.cjs` failed the
  // same timed walk twice in a row (site 2 → 3); with it off, and nothing
  // else changed, 433/0. That is the sandbox's software renderer rather than
  // a phone, but the direction of the finding is the one that matters —
  // this game's target is a phone, the effect is a nicety, and it is the
  // most expensive thing in this release by a distance.
  //
  // The two cheap halves shipped instead: a CSS vignette (no WebGL work at
  // all) and a halo child on bright lamps (one more additive quad, the
  // technique the lamps already use). Between them they do most of what was
  // wanted, for a cost the gate cannot even see.
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  document.getElementById('game').appendChild(renderer.domElement);

  // 16:9, ALWAYS (owner, 2026-08-15). A level is composed — the reach
  // budget, the camera pull-backs, where a hazard sits relative to the lip
  // you read it from — and all of it is composed at one shape. Letting the
  // viewport dictate the aspect means a tall phone shows less of the room
  // ahead than a laptop does, so the same jump is a different question on
  // different hardware. The stage is the picture; the rest of the window is
  // the room it hangs in, and on a phone the pad lives there.
  const STAGE = 16 / 9;
  function fitStage() {
    const vw = innerWidth;
    // THE PAD IS NOT ON THE PICTURE. If a control plate is up it owns the
    // bottom of the screen outright and the stage fits into what is left —
    // the arcade arrangement, screen above panel. A 16:9 stage that then
    // has a control strip laid over its lower third is not a 16:9 stage.
    const pad = document.getElementById('pad');
    const padH = pad && getComputedStyle(pad).display !== 'none'
      ? Math.round(pad.getBoundingClientRect().height) : 0;
    const vh = Math.max(120, innerHeight - padH);
    // 16:9 IS A LANDSCAPE RULE (owner, 2026-08-15: "aimed at horizontal
    // mobile, not vertical"). Held sideways the picture is the whole of the
    // screen and its shape is the composition, so it is pinned. Held
    // upright the picture is a WINDOW above the pad — there is no 16:9 to
    // preserve there, and letterboxing a portrait phone twice over (bars
    // beside a picture that already has the pad below it) wastes the only
    // dimension that room has.
    // HIS OWN SITE ON THE TABLE: the cards take the foot of an upright phone and
    // the side of anything wider, and the set gets everything they leave
    if (document.documentElement.classList.contains('making')) {
      const tall = innerHeight > innerWidth, mw = tall ? 0 : Math.round(Math.min(460, Math.max(350, vw * 0.45))), mh = tall ? innerWidth >= 600 ? 170 + Math.round(innerWidth * 0.41) : Math.min(436, Math.max(396, Math.round(innerHeight * 0.56))) : 0;
      document.documentElement.style.setProperty('--maker-w', mw + 'px'); document.documentElement.style.setProperty('--maker-h', mh + 'px');
      return setStage(vw - mw, innerHeight - mh, 0, 0);
    }
    let w = vw, h = Math.round(vw / STAGE);
    if (innerHeight > innerWidth || document.documentElement.classList.contains('titled')) { w = vw; h = vh; }   // portrait, or the title: fill it
    else if (h > vh) { h = vh; w = Math.round(vh * STAGE); }
    return setStage(w, h, Math.round((vw - w) / 2), Math.round((vh - h) / 2));
  }
  function setStage(w, h, left, top) {
    const el = renderer.domElement;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.left = left + 'px';
    el.style.top = top + 'px';
    renderer.setSize(w, h, false); boxAge = 99;
    document.documentElement.style.setProperty('--stage-h', h + 'px');
    document.documentElement.style.setProperty('--stage-w', w + 'px');
    document.documentElement.style.setProperty('--stage-top', el.style.top);
    // …and the left edge, for the vignette layer in index.html: it has to
    // letterbox with the picture rather than darken the bare surround.
    document.documentElement.style.setProperty('--stage-left', el.style.left);
    return { w, h };
  }
  // where the picture is on the page: asked for when it has moved, and now and then; asking every frame makes the page lay itself out every frame
  let boxNow = null, boxAge = 0;
  const stageBox = () => { if (!boxNow || ++boxAge > 30) { boxNow = renderer.domElement.getBoundingClientRect(); boxAge = 0; } return boxNow; };
  const near = new Near();
  const stage0 = fitStage();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAL.SKY);

  // the sun, its shadows, and the light each world stands in (js/stage.js)
  const stage = new Stage(renderer, scene);
  const magic = new Magic(scene, REDUCED), breeze = new Breeze(REDUCED); breeze.dress(scene);
  const works = new Clockwork(scene, REDUCED);    // …what works away behind him (js/clockwork.js)
  magic.ear = works;
  const life = new Life(scene, REDUCED);           // …and who lives there and is in nobody's way (js/life.js)
  const flip = new Flip(scene, renderer.domElement, REDUCED);      // the other side of the set
  const friends = new Friends(scene, REDUCED);     // who is hiding in this level
  let toy = new Ball(scene);                     // the ball in his pocket (js/ball.js)
  const magical = new Magical(scene, REDUCED);     // moon, snow, tiny (js/rules.js)
  const doodles = new Doodles(scene);              // drawings on the walls, finds in the earth

  // Nothing in the set is within four units of the lens, and starting to measure
  // depth at a hand's width was spending nearly all of it on empty air.
  // the camera's aspect is the STAGE's, not the window's — that is the
  // whole point of fixing it
  const camera = new THREE.PerspectiveCamera(FOV, STAGE, 4, 220);
  camera.aspect = stage0.w / stage0.h;
  const refit = () => {
    const { w, h } = fitStage();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', refit);

  // `player`, `kid`, `input` and `toy` are whoever has the machine: Eeri, but for as long
  // as Ade is driving it (js/mate.js, and THE SECOND CHILD below)
  const pad1 = new Input(), pad2 = new PadInput();
  let input = pad1;
  pad1.bindButtons({ tL: 'left', tR: 'right', tU: 'up', tD: 'down', tJ: 'jump', tA: 'action',
    tSel: 'menu', tSt: 'menu' });
  pad1.bindStick('stick');   // plated: one zone over the drawn d-pad

  // the noise waits for a gesture — browsers will not start it otherwise
  const audio = new AudioKit(); audio.on = save.pref('sound'); audio.music.set(save.pref('music'));
  const wake = () => { audio.ensure(); audio.idleStart(); };
  // every time, and not only the first: a tablet lets sound start when a finger LEAVES the glass, and goes quiet again after a phone call
  for (const k of ['keydown', 'pointerdown', 'pointerup', 'touchend']) addEventListener(k, wake, { passive: true });
  addEventListener('gamepadconnected', wake);

  // ---- the persistent world: diorama + cast -------------------------------
  // (already read above when the title screen needed the logo; harmless and
  // required on the `?skip` path, which never took that branch)
  await loadManifest();

  // THE TOUCH PLATES (art lane, PR #236). The controls are a drawn
  // backboard and the DOM buttons are transparent hit areas over it — a
  // Game Boy DMG face in portrait, an arcade control-panel strip in
  // landscape, because a handheld and a cabinet are different objects.
  //
  // `.plated` goes on <html> only once an image has actually DECODED. If
  // the art 404s or the manifest still calls it a placeholder, the drawn
  // circle buttons stay and the game is still playable — the same rule the
  // rest of the asset seam runs on.
  {
    const plates = [['padP', 'padplate_portrait'], ['padL', 'padplate_landscape']];
    let loaded = 0;
    await Promise.all(plates.map(([id, key]) => new Promise((done) => {
      const src = uiAsset(key);
      const img = document.getElementById(id);
      if (!src || !img) return done();
      img.onload = () => { loaded++; done(); };
      img.onerror = () => { console.warn(`[eeri] pad plate "${key}" did not load — keeping the drawn buttons`); done(); };
      img.src = src;
    })));
    if (loaded === plates.length) document.documentElement.classList.add('plated');
    // the plate's height is what the stage fits around, and it is only real
    // once the image has laid out — so measure again here
    requestAnimationFrame(() => { const f = fitStage(); camera.aspect = f.w / f.h; camera.updateProjectionMatrix(); });
  }
  // WHICH WORLD A LEVEL IS IN. Three levels to a world (DESIGN §4.2), so
  // this is arithmetic rather than a table — until a world wants a name
  // that is not its backdrop's, at which point it becomes one.
  const WORLDS = BUILT;                     // …as they were built; the order they are PLAYED in is js/levelid.js LINE
  /** neither his own site nor a level: a hidden room, or home. Out of both he goes back to where he was */
  const aside = () => isSecret(own.code) || isHome(own.code);
  const worldOf = (i) => (i === OWN ? WORLDS[worldIn(own.code)] : WORLDS[Math.floor(i / 3)]) || 'groundworks';

  // HIS OWN SITE (js/ownroom.js, js/maker.js) is one more room past the lab. It
  // is rebuilt from its code every time, and it is never counted in the save's
  // campaign: `real()` below says no to it.
  const OWN = ROOMS.length + 1;
  const sent = parseOwn(location.hash);
  const star = EXTRAS.indexOf(sent);            // …unless it is one of the eight that come with the game
  if (sent && star < 0) save.keep(3, sent);     // somebody sent him one: it gets the envelope
  const own = { slot: star >= 0 ? EXTRA_AT + star : sent ? 3 : 0, code: sent || save.own(0), undo: [] };

  // WHAT IS FINISHED IS WHAT THE MANIFEST HAS PAINTED. Worlds 3 and 4 are
  // built and structurally proved (`test/world34.mjs`) but UNDRESSED — no
  // layer set exists for them yet — and greybox is not something to hand a
  // six-year-old through a menu. So the game ends at the last room whose
  // world has live art, and the moment the art lane flips a world's layers
  // to `live` those rooms appear on their own. No flag to remember, and no
  // second list to keep in step: the seam already knows.
  const dressed = (w) => {
    const set = manifestData()?.layers?.[w];
    // `fore` is retired: paper things on strings hang there now (js/paper.js)
    return !!set && Object.entries(set).every(([k, e]) => k === 'fore' || e.status === 'live');
  };
  const SHOWN = (() => {
    let n = 0;
    while (n < ROOMS.length && dressed(worldOf(n))) n++;
    return Math.max(1, n);
  })();

  let diorama = await buildLayers(scene, worldOf(0), REDUCED);

  let kid = new Kid(await getModel('eeri', buildKidModel));
  scene.add(kid.group, kid.shadow); if (save.worn(0) || save.worn(1)) await getTexture('costumes'); kid.wear?.put(save.worn(0), false);           // …in what he had on last time

  // THE CAST CARRIES ITS OWN LIGHT, and it is one object for the whole game
  // rather than one per room: the kid is the only thing on screen that is
  // never rebuilt, so neither is his lamp. Off (opacity 0) in every daylight
  // world; the night shift turns it up. See light.js §3.
  // ---- SECONDARY MOTION (ART_TARGET rung 4) -----------------------------
  //
  // "Dust at footfalls and landings; a settle on every heavy stop. None of it
  // is gameplay and all of it is what makes a frame feel alive."
  //
  // `js/fx.js` has held the specs, the pool and its own gate since v15.x, and
  // its header states the rule this import finally satisfies: **an effect is
  // ported into `main.js` only once the owner has looked at it and approved
  // it.** Owner direction 2026-09-05 asked for rung 4 by name, so the two the
  // rung names are wired here — and ONLY those two. `pickup`, `brick` and
  // `clear` stay in the pack until they have been looked at in the same way.
  //
  // The pack knows nothing about the player, the level or the machine: it is
  // handed "something happened at (x, y)" and draws it. That is why this is
  // four lines here rather than a system.
  const fx = new FXPool({ cap: 220 });
  const fxView = attachFX(fx, THREE, scene, {
    EARTH1: PAL.EARTH[1], STEEL1: PAL.STEEL[1], STEEL2: PAL.STEEL[2],
    MACHINE: PAL.MACHINE, CLOUD: PAL.CLOUD, GREEN: PAL.GREEN,
  });

  const castLamp = buildLamp(THREE, { x: 0, y: 0, r: 5.4, colour: '#ffd9a0', i: 0, z: 1.1 });
  castLamp.visible = false;
  scene.add(castLamp);
  let castLampY = 0.9, lampOn = false;
  const cast = [{ kid, lamp: castLamp }];
  // Applied on boot and on every world change, beside the diorama swap that
  // is the other half of "which world are we in" — the rim answers the mood
  // and the two must never be set from different places.
  const applyCastLight = (world) => {
    const r = CAST_RIM[world] || CAST_RIM.groundworks;
    const l = CAST_LAMP[world] || { i: 0 }; lampOn = l.i > 0;
    for (const { kid: k, lamp, warm } of cast) {
      // (a white edge turns brown skin grey: hers is a warm one, and softer)
      setRim(k.group, warm || r.color, warm ? r.strength * 0.7 : r.strength, warm ? r.lift + 0.06 : r.lift);
      setEdge(k.group, r.edge || PAL.INK, r.wide);
      lamp.visible = lampOn && !warm;
      lamp.material.opacity = l.i;
      lamp.material.color.set(l.colour || '#ffd9a0');
      lamp.scale.setScalar((l.r || 5.4) / 5.4);
    }
    castLampY = l.y ?? 0.9;
  };
  applyCastLight(worldOf(0));
  stage.setWorld(worldOf(0));
  magic.setWorld(diorama.world, diorama.standing, diorama.walls);

  // the background works (§3.5): the same machine, repainted by depth,
  // digging on the FAR layer's ground line — scenery, shared by every site
  const bg = new Excavator(new Level(ROOMS[0]), 24, 3.7,
    await getModel('digger', buildDiggerModel));
  bg.group.position.z = LAYER_Z.FAR + 0.4;
  bg.shadow.visible = false;
  bg.face = -1;
  // it stands on the far sheet's ground, and that sheet travels with the lens (js/distance.js)
  const bgStand = new THREE.Group(); bgStand.name = 'distance:digger'; bgStand.add(bg.group, ...bg.puffs); scene.add(bgStand);
  // …and it has to LOOK like scenery. The live model ignores the depth tint,
  // so this one stood behind the 1-1 mount in full machine yellow, swinging a
  // bucket over the player's head: a digger that looks rideable, looks
  // dangerous and is neither. Mixed most of the way into the sky, and moved
  // off the ride (it used to work at x=58).
  bg.group.traverse((o) => {
    if (!o.isMesh || !o.material?.color) return;
    o.material = o.material.clone();
    o.material.userData.base = o.material.color.clone();
  });
  const paleWorker = (world) => {
    const k = world === 'groundworks' ? 0.62 : 0;
    bg.group.visible = k > 0; for (const p of bg.puffs || []) p.visible = k > 0;       // it works on the building site, and nowhere else
    bg.group.traverse((o) => {
      const m = o.isMesh && o.material;
      if (!m?.userData.base) return;
      m.color.copy(m.userData.base).multiplyScalar(1 - k);
      m.emissive?.set(PAL.SKY_PALE).multiplyScalar(k);
    });
  };
  paleWorker(worldOf(0));

  // ---- sites: one room at a time, built and torn down whole ---------------
  // The count is PER LEVEL and it is the level's completion figure (DESIGN
  // §4.2): a hundred bolts in a level, three golden ones hidden in it. A
  // running total across the whole game is a number nobody can finish.
  let collected = 0;          // this level's bolts
  let goldenGot = 0;          // this level's golden bolts
  let runBolts = 0;           // …and today's, for the clock-out card
  let blueprints = save.plans();     // one per world, kept for good
  let momentSeen = false;            // this room's authored camera moment
  // THE WORLD'S OWN GOLDEN COUNT (DESIGN §4.3). The save's total is the whole
  // day; this is the nine that build THIS world's building, so it banks a
  // level's find when the level ends and resets when the world does. Kept
  // separate from that because a building cannot be nine-ninths built
  // by bolts found in another world.
  //
  // …and it is READ FROM THE SAVE (js/save.js), as the set of bolts found in
  // this world, so going back for the one he missed finishes the building and
  // finding the same one twice does not. `seeded` is the dev hook's, for
  // looking at all nine states; nothing in play sets it.
  let seeded = null;
  const worldGolden = () => seeded ?? save.worldGold(Math.floor(siteIndex / 3));
  const real = (i) => i < ROOMS.length;      // the lab is not in the save

  function dispose(root) {
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) { if (m.map) m.map.dispose(); m.dispose(); }
    });
  }

  // A BOLT IS A NUT: six flat sides, a round hole, and a chamfer for the light to run along.
  // The model of it had been cut down to so few faces that it came out chewed (v20.5).
  const boltGeo = (() => {
    const s = new THREE.Shape(), hole = new THREE.Path();
    for (let k = 0; k < 6; k++) s[k ? 'lineTo' : 'moveTo'](Math.cos(k * Math.PI / 3) * 0.29, Math.sin(k * Math.PI / 3) * 0.29);
    s.closePath(); hole.absarc(0, 0, 0.13, 0, Math.PI * 2, true); s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -0.045);
  })();

  const SITES = [...ROOMS, LAB, null];           // the last one is his: see OWN
  const PLAY = playOrder(SHOWN);            // every dressed room, in the order he meets them
  const LAST_LEVEL = PLAY[PLAY.length - 1], nextOf = (i) => (PLAY.includes(i) ? PLAY[PLAY.indexOf(i) + 1] : undefined), 
    // the end parks him at the start. If a world has been built since, that is where he goes on
    back = () => (save.ended() && save.at() === PLAY[0] ? PLAY.find((i) => !save.level(i).done) : PLAY.includes(save.at()) ? save.at() : null) ?? PLAY[0];
  const inWorld = (i) => PLAY.filter((k) => worldOf(k) === worldOf(i)).length;

  async function buildSite(i) {
    // the world is the campaign's fact, not the room's — handed in so level.js
    // can tint its earth and its grass lip from it
    const level = new Level(i === OWN ? ownRoom(own.code) : SITES[i], worldOf(i));
    const def = level.def;
    const group = new THREE.Group();
    group.name = 'site';
    level.solid = level.buildMeshes(group);

    // the lock piece this room carries, through the asset seam
    // …or what another kind of machine works on (js/work-kinds.js)
    const kindOf = (p, verb) => p && def.machines.find((q) => q.verbs?.includes(verb) && (def.turn == null || (p.c0 < def.turn) === (q.x < def.turn)))?.how;
    const job = (p, verb) => JOB[kindOf(p, verb)]?.(p.rows, p.c1 - p.c0 + 1);
    const bank = def.bank
      ? new Bank(group, level, def.bank,
          job(def.bank, 'dig') || (level.world === 'farm' ? buildHayModel(def.bank.rows, def.bank.c1 - def.bank.c0 + 1) : buildHeapModel(def.bank.rows, def.bank.c1 - def.bank.c0 + 1, level.world)))
      : null;
    const buried = def.bank ? new Buried(group, def.bank, i === OWN ? own.code.charCodeAt(1) : level.world === 'farm' ? 3 : i) : null;
    const girder = def.girder
      ? new Girder(group, level, def.girder,
          await getPiece('girder', () => buildGirderModel(def.girder.spanLen)))
      : null;
    const wall = def.wall
      ? new Wall(group, level, def.wall,
          job(def.wall, 'smash') || await getPiece('wall', () => buildWallModel(def.wall.rows, def.wall.c1 - def.wall.c0 + 1)))
      : null;
    const sheet = def.sheet
      ? new Sheet(group, level, def.sheet,
          job(def.sheet, 'flatten') || await getPiece('sheet', () => buildSheetModel(def.sheet.rows, def.sheet.c1 - def.sheet.c0 + 1)))
      : null;
    // WORLD 2's OWN JOB. Built here rather than out of `getPiece` because
    // this one has no GLB behind it and never wanted one: it is water and a
    // wet wall, both of which are craft material cut to the trench it is
    // standing in, so its size comes from the room and not from an asset.
    const flooded = def.flooded ? new Flood(group, level, def.flooded, POND[kindOf(def.flooded, 'drain')]) : null;
    const ball = def.ball
      ? new WreckingBall(group, def.ball.px, def.ball.py, def.ball.len, level.groundTop(def.ball.px, def.ball.py - def.ball.len))
      : null;

    // the small stuff: robots patrol a span the kit guaranteed is floor,
    // vents breathe on their own clock
    // …and which of the folk each one is depends on whose world it is (js/folk.js)
    const robots = def.robots.map((r) => new Folk(group, level, r));
    // THE HOISTS: entities, because a moving floor cannot be a tile. They
    // register with the level so the player's platform pass can find them —
    // one list, filled here, rather than the player reaching into `site`.
    const hoists = (def.hoists || []).map((h) => new Hoist(group, level, h));
    const planks = (def.planks || []).map((p) => new Plank(group, level, p));
    level.platforms = [...hoists, ...planks, ...robots.map((r) => r.deckTop).filter(Boolean)];
    // the things that happen on their own (js/events.js)
    const lids = def.lids.map((l) => new Lid(group, level, l));
    const drums = def.lids.map((l, k) => {
      const t = l.drum && def.tarps.find((q) => q.cy === 0 && q.c0 > l.c1);
      return t && new Drum(group, { c0: l.c0, tarp: t, end: t.c1 + 1 }, lids[k]);
    }).filter(Boolean);
    const towers = def.tower ? [new Tower(group, level, def.tower)] : [];
    const events = [...def.crates.map((c) => new Crates(group, c, level.world)), ...lids, ...drums, ...towers,
      ...def.loose.map((l) => new Loose(group, level, l)), ...def.dominoes.map((d) => dominoRow(group, d)), ...def.runaways.map((q) => new Runaway(group, q)),
      ...def.events.map((e) => new EVENTS[e.type](group, level, e))];
    await Promise.all(events.map((e) => e.ready));      // the ones that are waiting for a model
    const vents = def.hazards.map((h) => (h.type === 'saw' ? new SawBench(group, level, h.x) : new SteamVent(group, level, h.x)));

    // THE MACHINE. One per room, and it is the room's own — a crane where a
    // crane is the answer. It starts UNMANNED either way: beacon turning,
    // working its own cycle, dangerous until it is yours.
    // TYPE-DRIVEN, not "crane or else excavator". That branch is why World
    // 2's pump ride was an excavator wearing the word and why Worlds 3 and 4
    // borrowed Worlds 1-2's machines: everything that was not a crane got
    // the digger. A type now names its own model, and the CLASS follows the
    // verbs rather than the name — `smash` is the crane's arc, everything
    // else is the excavator's arm — so a new machine is an entry here plus a
    // builder, and `assets.js` swaps in a real mesh on the same node names.
    const RIGS = {
      excavator: { key: 'digger', build: buildDiggerModel },
      crane: { key: 'ballcrane', build: buildBallCraneModel },
      skidder: { key: 'feller', build: buildFellerModel },
      loader: worldOf(i) === 'farm' ? { key: 'tractor', build: buildTractorModel } : { key: 'wheelloader', build: buildWheelLoaderModel },   // the farm has its own
      flattener: { key: 'roller', build: buildRollerModel },
      pump: { key: 'pumptruck', build: buildPumpTruckModel },
      cherrypicker: { key: 'lifttruck', build: buildLiftTruckModel },
      floodlight: { key: 'lamptruck', build: buildLampTruckModel },
      washer: { key: 'washtruck', build: buildWashTruckModel },
      combine: { key: 'combine', build: buildCombineModel },
      baler: { key: 'baler', build: buildBalerModel },
      mixer: { key: 'mixer', build: buildMixerModel },
      cranetruck: { key: 'cranetruck', build: buildCraneTruckModel },
      towercrane: { key: 'towercrane', build: buildTowerCraneModel },
    };
    // …and a long level has a second one, in its second half (v22.4). `turn` is where the one half
    // ends; whichever half he is in, that machine is `site.machine`, and the other one waits.
    const cabs = [];
    for (const md of def.machines) {
      let machine = null;

      const rig = RIGS[md.type] || RIGS.excavator;
      const asset = await getModel(rig.key, rig.build);
      // parts.js writes `spawn[type]` for every machine it compiles; the kid's
      // own spawn is the only fallback that cannot be wrong about the floor.
      const y = def.spawn[md.type]?.y ?? def.spawn.kid.y;
      machine = (md.verbs || []).includes('smash')
        ? new Crane(level, md.x, y, asset, false)
        : md.type === 'cherrypicker' ? new Picker(level, md.x, y, asset)
        : md.type === 'washer' ? new Washer(level, md.x, y, asset)
        : md.type === 'combine' ? new Combine(level, md.x, y, asset)
        : md.type === 'baler' ? new Baler(level, md.x, y, asset)
        : md.type === 'mixer' ? new Mixer(level, md.x, y, asset)
        : md.type === 'cranetruck' ? new CraneTruck(level, md.x, y, asset)
        : md.type === 'towercrane' ? new TowerCrane(level, md.x, y, asset)
        : md.type === 'floodlight' ? new FloodTruck(level, md.x, y, asset)
        : new Excavator(level, md.x, y, asset, false);
      const here = (p) => p && (def.turn == null || ((p.c0 ?? p.x) < def.turn) === (md.x < def.turn)) ? p : null;
      machine.track = md.track;
      machine.kind = md.type;
      // the flattener never digs — nothing ever sets `digging`, so the boom
      // and stick would just sit at the excavator's own rest pose (0.52 /
      // -1.35) instead of the flattener model's own zero-rotation carriers.
      // Pin both targets to 0 once, here, rather than teach Excavator a
      // per-kind rest pose it otherwise has no reason to know about.
      if (machine.kind === 'flattener') { machine.boomTarget = 0; machine.stickTarget = 0; }
      group.add(machine.group, machine.shadow, ...machine.puffs);
      if (md.how) machine.dress?.(md.how, { audio, reduced: REDUCED, paper: (x, y, n, k) => magic.burst(x, y, n, k), dust: (kind, x, y, k) => { if (!REDUCED) fx.burst(kind, x, y, k); } });
      if (machine.gear) machine.gear.job = here(def.bank) ? bank.kind : here(def.wall) ? wall.kind : here(def.flooded) ? flooded : null;
      machine.mood = new Mood(machine, REDUCED); machine.mood.sound = (n) => feels(machine, n);
      if (machine.beam) group.add(machine.beam);
    // WORLD 1's MACHINES ARE ASLEEP (owner, 2026-12-23: "make the digger
    // asleep and friendly"). The swinging work cycle is a World 2 lesson: the
    // first machine a player ever meets is something you wake, not dodge.
    let nap = null;
    if ((i < 3 || i === OWN || worldOf(i) === 'farm' || machine.perch || machine.kind === 'combine' || machine.kind === 'baler' || machine.kind === 'mixer' || machine.kind === 'cranetruck' || machine.kind === 'towercrane')) {   // nothing on that one swings
      machine.asleep = true;
      nap = new Nap(machine, REDUCED);
      group.add(nap.group);
    }

    // a machine whose job is on another screen has a board with its picture on
    const wood = def.events.find((e) => e.type === 'stand');
    const far = here(def.wall) || here(def.flooded) || here(def.bank) || here(def.lift) || (here(wood && { c0: wood.xs[0] }) && { c0: wood.xs[0], c1: wood.xs[wood.xs.length - 1] }) || here(def.events.find((e) => e.type === 'Harvest' && e.c0)) || here(def.events.find((e) => e.type === 'Road' && !e.how)) || here(def.events.find((e) => e.bridge || (e.type === 'Bridge' && e.how === 'spring')));
    const board = far ? buildBoard(group, i, machine.x, (far.c0 + far.c1 + 1) / 2, here(def.lift) ? -0.9 : 1.5, md.how, machine.kind) : null;      // behind the basket, which goes up where it would hang
      cabs.push({ machine, nap, board });
    }
    const { machine = null, nap = null, board = null } = cabs[0] || {};

    if (def.lift && worldOf(i) === 'grove') group.add(overgrown(def.lift));

    // the midway gate, and the level's own ending
    const checkpoints = [];
    for (const c of def.checkpoints) checkpoints.push(new Checkpoint(group, c, buildCheckpointModel()));
    const checkpoint = checkpoints[0] || null;
    const flag = def.flag
      ? new Flag(group, def.flag, buildFlagModel(def.flag.big))
      : null;

    // THE GATE is the WORLD's ending, not a level's (DESIGN §4.2) — Eeri
    // clocking out and walking through — so it is built only where a room
    // declares one, which is the last level of a world.
    const gate = def.gate ? buildGate(group, def.gate.x, def.gate.y, worldOf(i)) : null;

    // bolts: the collectable (3D slow spinners, §6). The model comes through
    // the seam like everything else — and the seam's contract is that the
    // PLACEHOLDER BUILDER RETURNS THE SAME SHAPE AS THE LIVE PATH ({root}),
    // "so game code cannot tell them apart". The first cut returned a bare
    // Group from the builder and unwrapped .root outside the call, which
    // worked on whichever path was exercised that day and crashed on the
    // other. A bolt is a PICKUP: origin at its centre, cloned per cell.
    const boltModel = (await getModel('bolt', () => {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(boltGeo, new THREE.MeshLambertMaterial({ color: PAL.MACHINE })));
      return { root: g };
    })).root;
    const bolts = level.boltCells.map((cell, bi) => {
      const g = boltModel.clone(true);
      // the collect pop fades it, and a material cloned off a GLB is opaque
      g.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();      // per-bolt, or one pop fades all
        o.material.transparent = true;
        // A PICKUP GLOWS A LITTLE. The bolt's own map is dark brass with a
        // black waist, and a hundred of them in full sun still read as brown
        // beads. It gives back some of its own colour, so it is never in shade.
        // v20.4: and no brass picture on it at all, which was mud at this size: plain bright
        // gold with a shine that runs over it as it turns.
        const lamb = new THREE.MeshPhongMaterial({ color: '#ffc21f', emissive: '#d98200', emissiveIntensity: 0.55,
          specular: '#fff3b8', shininess: 26, flatShading: true, transparent: true });
        o.material = lamb;
      });
      g.position.set(cell.x, cell.y, 0);
      g.baseY = cell.y; g.phase = bi * 0.7; g.state = 'up'; g.popT = 0;
      group.add(g);
      return g;
    });

    // …and the three that are hidden. A golden bolt has to be UNMISTAKABLY
    // not a bolt at 32 px (DESIGN §6.3), so it is a different SILHOUETTE
    // rather than a bigger one: a ring around a star, not a fatter nut.
    // It is the counter's own ✦ now (gizmos.js). The model that stood here was
    // a bolt in a brown box with its flaps up, and in a picture it was a bat.
    const goldModel = goldStar();
    // THE BLUEPRINT — one per world, a pickup for now (owner, 2026-08-21:
    // "blueprints can just be collectables for now, we can add a secret art
    // and gallery later"). A rolled sheet, so it is unmistakably not a bolt
    // at 32px: DESIGN §6.3's rule for every token.
    const bpModel = (await getPiece('blueprint', () => {
      const g = new THREE.Group();
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.72, 10),
        craftMat('#eaf2fb', 'card', { transparent: true }));
      roll.rotation.z = Math.PI / 2;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 6, 12),
        craftMat(PAL.MACHINE, 'balsa', { transparent: true }));
      band.rotation.y = Math.PI / 2;
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.08, 10),
        craftMat('#3f6ea8', 'card', { transparent: true }));
      edge.rotation.z = Math.PI / 2; edge.position.x = 0.34;
      g.add(roll, band, edge);
      return { root: g };
    })).root;
    let blueprint = null;
    if (def.blueprint) {
      const [brow, bcol] = def.blueprint;
      blueprint = bpModel.clone(true);
      blueprint.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        o.material.transparent = true;
      });
      blueprint.position.set(bcol + 0.5, (level.h - 1 - brow) + 0.5, 0);
      blueprint.baseY = blueprint.position.y; blueprint.state = 'up'; blueprint.popT = 0;
      group.add(blueprint);
    }
    for (const e of events) e.stock?.(bolts);     // what hangs in a net until he hits the lid

    const golden = def.golden.map(([row, col], gi) => {
      const g = goldModel.clone(true);
      // the collect pop fades it, and a material cloned off a GLB is OPAQUE —
      // the same trap the bolts hit one line of code above this one
      g.traverse((o) => {
        if (!o.isMesh) return;
        o.material = o.material.clone();
        o.material.transparent = true;
      });
      g.position.set(col + 0.5, (level.h - 1 - row) + 0.5, 0);
      g.baseY = g.position.y; g.phase = gi * 1.4; g.state = 'up'; g.popT = 0;
      group.add(g);
      return g;
    });

    scene.add(group);
    return {
      def, level, group, bank, buried, girder, wall, sheet, flooded, ball, bolts, golden, blueprint,
      robots, vents, machine, nap, board, cabs, checkpoint, checkpoints, flag, gate, hoists, planks, events,
    };
  }

  // The lab is buildable but NOT in the sequence: SITES is what a room index
  // means, ROOMS is what the game runs through. One derived constant rather
  // than two lists that can disagree — the whole reason the parts kit exists.
  // THE ADDRESS (js/levelid.js). `/eeri/#eeri-1-2` opens the second level of
  // the first world — Mario's scheme, because it is the one a parent already
  // reads. A fragment that names nothing lands on 1-1 rather than a black
  // screen, and so does one naming a level that is not built YET: the game
  // grows three levels at a time, so the address space is the whole twelve
  // from the start and the rooms arrive later.
  const fromHash = () => {
    if (sent) return OWN;
    const p = parseSlug(location.hash);
    if (!p) return 0;
    if (p.lab) return ROOMS.length;              // SITES[ROOMS.length] is LAB
    return p.index < ROOMS.length ? p.index : 0;
  };
  // `replaceState`, never `location.hash =` — assigning fires `hashchange`
  // back at the handler that just moved the level, and the game reloads the
  // room it is already standing in. Same trap gameoflife documents.
  const setHash = (i) => {
    const want = '#' + (i === OWN && aside() ? slugOf(own.ret?.i ?? 0, ROOMS.length) : i === OWN ? ownSlug(own.code) : slugOf(i, ROOMS.length));
    if (location.hash !== want) history.replaceState(null, '', want);
  };

  // An address wins, because somebody was sent it. With none, he carries on from
  // the level he was in when the phone was put down.
  let siteIndex = sent || parseSlug(location.hash) ? fromHash() : back();
  // THE BACKDROP HAS TO MATCH THE ROOM YOU BOOT INTO, not room 1. The
  // diorama is built above, before the address is read — which is right,
  // because it is the persistent layer — but a deep link (or the menu's
  // level jump on a reload) can start you in another world, and only
  // goSite() swaps it. `/eeri/#eeri-2-1` came up in World 1's site.
  if (worldOf(siteIndex) !== diorama.world) {
    diorama.dispose();
    diorama = await buildLayers(scene, worldOf(siteIndex), REDUCED);
    applyCastLight(diorama.world); paleWorker(diorama.world); stage.setWorld(diorama.world); stage.setFloods(diorama.floods); magic.setWorld(diorama.world, diorama.standing, diorama.walls);
  }
  let site = await buildSite(siteIndex);
  setHash(siteIndex);
  // NOTHING STANDS IN ANYTHING ELSE (owner, 2026-12-27: "lots of assets also sit on top
  // of others or move into them"). The set is laid for a world and the level is laid
  // over it, so each time a level is furnished every loose piece of set near the path is
  // looked at: one that is in a hill, or where something happens, or in a bigger piece,
  // goes back in the box. js/magic.js keeps them folded; the next level looks again.
  const box3 = new THREE.Box3(), size = (o) => {
    if (!o.userData.room) { const was = o.visible; o.visible = true; box3.setFromObject(o); o.visible = was; o.userData.room = { a: box3.min.x, b: box3.max.x, y0: box3.min.y, y1: box3.max.y, z0: box3.min.z, z1: box3.max.z }; }
    return o.userData.room;
  };
  let tidied = { of: 0, away: [] };
  const weather = new Weather(scene);                                   // js/weather.js
  const goalEl = document.createElement('span'); goalEl.id = 'goalchip'; document.getElementById('hud').append(goalEl);
  const goals = new Goals(scene, goalEl, { words: (k) => tr(`g${k}`), won: () => tr('gWon'), done: (k) => { save.goal(k); audio.friend(); magic.burst(player.x, player.y + 2.6, 60, 1.1); for (const c of both()) pals.glad(c, 2.2); } });      // js/goals.js
  const hints = new Hints(scene);                                       // js/hints.js
  // what is right in front of the lens, put there last of all (js/front.js)
  const upClose = (dt = 0) => diorama.lens?.(camera, cam.aimX, mode === 'riding' && exc ? exc.y : player.y, dt, breeze);
  const tidy = (busy) => {
    const d = site.def, kept = [], loose = [], next = [];
    scene.traverse((o) => { const r = o.userData.sceneryRow; if (o.userData.boxed) { o.userData.boxed = false; if (r.y !== 4) { o.userData.away = false; o.visible = true; } } if (r && r.prop !== 'lamp' && !o.userData.away && o.isObject3D) { const q = size(o); if (q.z1 > -5 && q.b > q.a && q.y0 < 9) loose.push([o, q, r]); } });
    // one row of the set can be several meshes, and they come and go together
    const rows = new Map(); for (const [o, q, r] of loose) { const k = rows.get(r); if (!k) rows.set(r, { r, os: [o], q: { ...q } }); else { k.os.push(o); for (const n of ['a', 'y0', 'z0']) k.q[n] = Math.min(k.q[n], q[n]); for (const n of ['b', 'y1', 'z1']) k.q[n] = Math.max(k.q[n], q[n]); } }
    const land = d.events.filter((e) => e.type === 'Hill').map((e) => [e.x0 + 0.6, e.x1 - 0.6]), road = d.machine ? [d.machine.x0 - 2, d.machine.x1 + 2] : null;
    const doing = busy.filter((k) => k && k.r < 8).map((k) => [k.x - Math.max(0.8, k.r - 1.2), k.x + Math.max(0.8, k.r - 1.2)]);
    const bare = busy.filter((k) => k?.clear).map((k) => [k.x - k.r, k.x + k.r]);      // to be looked at: nothing in front of it, and nothing close behind
    const all = [...rows.values()].sort((m, n) => (n.q.b - n.q.a) * (n.q.y1 - n.q.y0) - (m.q.b - m.q.a) * (m.q.y1 - m.q.y0));
    const share = (q, [a, b]) => (Math.min(q.b, b) - Math.max(q.a, a)) / Math.min(q.b - q.a, b - a);
    tidied = { of: all.length, away: [] };
    for (const { r, os, q } of all) {
      const wall = q.b - q.a > 5 && q.z1 - q.z0 < 0.4;         // a wall of the set is there to be stood in front of
      const near = !wall && q.y0 < 6 && q.z1 > -1.5;           // on the path, or as good as
      const why = r.prop === 'office' && d.parts.some((p) => p.kind === 'ledge' && share(q, [p.c0, p.c1 + 1]) > 0.3) ? 'deck' : r.flood && d.ball && Math.abs(r.x - d.ball.px) < 2 ? 'busy' : r.flood && land.some(([a, b]) => r.x > a + 2 && r.x < b - 2) ? 'hill'
        : q.y0 < 6 && q.z1 > -1.1 && land.some((k) => share(q, k) > 0.12) ? 'hill' : near && road && q.z1 > -1.2 && share(q, road) > 0.3 ? 'road' : near && doing.some((k) => share(q, k) > 0.3) || !wall && q.z1 > -4 && bare.some((k) => share(q, k) > 0.12) ? 'busy'
        : kept.some((k) => Math.min(k.z1, q.z1) - Math.max(k.z0, q.z0) > -0.35 && share(q, [k.a, k.b]) > 0.22 && Math.min(k.y1, q.y1) - Math.max(k.y0, q.y0) > 0.4) ? 'piece'
        : near && next.some((k) => Math.max(k.a - q.b, q.a - k.b) < 8) ? 'room' : '';                  // less is more: one thing on the path, and then some room
      for (const o of os) { o.visible = !why; if (why) o.userData.away = o.userData.boxed = true; }
      if (why) tidied.away.push([r.prop, +r.x.toFixed(1), why, +q.z0.toFixed(1), +q.z1.toFixed(1)]); else { kept.push(q); if (near) next.push(q); }
    }
    tidied.kept = kept.length;
  };
  // who is home, what is pinned up, and what he already found last time
  let laid = -1;                       // which level the pieces near the lens were laid for
  works.sound = (kind) => ({ pump: () => { audio.chuff(1); setTimeout(() => audio.chuff(0.8), 160); setTimeout(() => audio.chuff(0.6), 320); }, tower: () => audio._noise(0.7, 0.08, 1700, 0.8), tank: () => { audio._blip(520, 0.09, 'sine', 0.14, 1.7); setTimeout(() => audio._blip(700, 0.1, 'sine', 0.12, 1.6), 110); },
    crane: () => audio.clank(), plant: () => { audio._noise(0.3, 0.14, 420, 1); setTimeout(() => audio._noise(0.2, 0.1, 300, 1), 260); }, cabin: () => audio.folk({ nightshift: 'owl' }[diorama.world] || 'mixer'), lift: () => audio.folk(diorama.world === 'farm' ? 'frog' : 'owl'),
    cock: () => [1568, 1319, 1760, 1175].forEach((f, i) => setTimeout(() => audio._blip(f, 0.5, 'sine', 0.07, 1), i * 95)) })[kind]?.();
  const furnish = () => {
    const d = site.def, was = real(siteIndex) ? save.level(siteIndex) : { gold: [], friends: [] };
    const mid = (p, r = 5) => p && { x: (p.c0 + p.c1 + 1) / 2, r: (p.c1 - p.c0) / 2 + r };
    const busy = [...site.cabs.map((c) => ({ x: c.machine.x, r: 7 })), mid(d.bank), mid(d.wall), mid(d.sheet), mid(d.flooded),
      d.girder && { x: d.girder.stackX, r: 6 }, d.girder && { x: (d.girder.seat.x0 + d.girder.seat.x1) / 2, r: 6 },
      d.flag && { x: d.flag.x, r: 4 }, d.gate && { x: d.gate.x, r: 7 }, ...d.checkpoints.map((c) => ({ x: c.x, r: 3 })),
      ...(d.ladders || []).map((l) => ({ x: l.c, r: 2.5 })), ...site.vents.map((v) => ({ x: v.x, r: 2.5 })),
      ...(d.pipes || []).flatMap((q) => [{ x: q.a.c, r: 2.5 }, { x: q.b.c, r: 2.5 }]),
      ...d.crates.map((c) => ({ x: c.x, r: 2 + c.n * 0.45 })), ...d.lids.map((l) => mid(l, 2)), ...d.loose.map((l) => mid(l, 1)), ...d.runaways.map((q) => ({ x: q.x, r: 3 })), ...d.events.map((e) => e.busy), ...d.dominoes.map((q) => ({ x: q.x + (q.n - 1) * q.gap / 2, r: (q.n - 1) * q.gap / 2 + 3 })), ...d.tarps.map((q) => mid(q, 2)),
      ...site.hoists.map((h) => ({ x: h.x, r: 3.5 })), ...site.planks.map((q) => ({ x: q.x, r: 4 }))].filter(Boolean);
    // a friend's box stands on the flat: in a hill it was in to its eyes, among piglets nobody saw it
    const crowd = [...d.events.flatMap((e) => (e.type === 'Hill' ? [{ x: (e.x0 + e.x1) / 2, r: (e.x1 - e.x0) / 2 + 0.4, hard: true, hill: true }] : e.type === 'Piglets' || e.type === 'Herd' ? e.xs.map((x) => ({ x, r: 2.5 })) : [...(e.fences || []).map((x) => ({ x, r: 2.5 })), ...(e.eyes || []).map((x) => ({ x, r: 2 }))])),
      // …nor where a mole comes up, nor between the legs of a floodlight
      ...d.robots.filter((q) => q.cy == null).map((q) => ({ x: (q.c0 + q.c1 + 1) / 2, r: (q.c1 - q.c0) / 2 + 1.2 })), ...(diorama.floods || []).map((f) => ({ x: f.x, r: 2 }))];
    hints.setLevel(site.events); goals.setLevel(real(siteIndex) ? siteIndex : null, site.events);
    friends.setLevel(siteIndex, site.level, was.friends, siteIndex === OWN && isHome(own.code) ? [{ x: 0, r: 999, hard: true }] : [...busy, ...crowd]);
    for (const e of site.events) for (const q of e.flowers || []) q.f.visible = !friends.all.some((o) => Math.abs(o.x - q.x) < 1.2);     // no flower in front of the eyes in a box
    doodles.setLevel(worldOf(siteIndex), siteIndex, site.level);
    life.setLevel(worldOf(siteIndex), siteIndex, site.level, [...busy, ...crowd, ...friends.all.map((o) => ({ x: o.x, r: 1.6 })), ...d.robots.map((q) => ({ x: (q.c0 + q.c1 + 1) / 2, r: (q.c1 - q.c0) / 2 + 1 })), ...[...d.loose, ...d.lids].map((l) => ({ ...mid(l, 0.8), hard: true }))]);      // …and on no floor that falls away
    // the set belongs to the world and the holes belong to the level: nothing
    // that stands on the ground stands over one
    // …and a few plots on it are for something that works (js/clockwork.js): nothing else of the set stands there
    breeze.setWorld(diorama.world);
    const plots = works.setLevel(diorama.world, siteIndex % 3, site.level, [...busy, ...crowd, ...d.events.map((e) => e.busy && { ...e.busy, hard: true }), ...friends.all.map((o) => ({ x: o.x, r: 1.5, box: true }))].filter(Boolean), crowded(d), d.flag?.x, site.group);
    diorama.lay(d, [...plots.map((o) => [o.x - o.half, o.x + o.half]), ...d.events.filter((e) => e.coda).map((e) => [e.sky[0] + 0.6, e.sky[1] - 0.6])]);
    if (laid !== siteIndex) { diorama.vary(siteIndex % 3, d.w); laid = siteIndex; }
    stage.setWorld(diorama.world, real(siteIndex) ? hourOf(diorama.world, siteIndex % 3) : 'day'); weather.set(stage.hour);       // morning, day, evening
    // …nor does anything hang across what he is looking up at
    const shown = [...(d.ladders || []).filter((l) => l.cy1 > 9).map((l) => l.c + 0.5), ...site.hoists.map((h) => h.x), ...d.events.flatMap((e) => (e.sign ? [e.sign.x] : e.type === 'timber' ? [e.c0] : e.type === 'Zip' ? [e.x0] : e.type === 'Lorry' ? [e.x0, (e.x0 + e.x1) / 2, e.x1] : [])), ...d.golden.filter(([r]) => 17 - r > 9).map(([, c]) => c + 0.5)].filter(Number.isFinite);
    const homes = (site.def.events || []).filter((e) => e.type === 'Indoors').concat(d.events.filter((e) => e.type === 'Herd').map((e) => ({ c0: e.sty - 6, c1: e.sty + 5 })), d.events.filter((e) => e.type === 'Plot').map((e) => ({ c0: e.x + 1, c1: e.x + 12 })), d.events.filter((e) => e.sky || e.type === 'Picture').map((e) => { const [c0, c1] = e.sky || e.asks; return { c0, c1 }; }));      // …nor inside a house somebody is about to walk into
    scene.traverse((o) => { if (o.name === 'hanging') o.visible = !homes.some((e) => o.userData.x > e.c0 - 1.5 && o.userData.x < e.c1 + 2.5) && !shown.some((x) => Math.abs(x - o.userData.x) < 4.5) && !d.events.some((e) => e.type === 'Bulbs' && !e.sign && e.y > 12 && o.userData.x > e.c0 - 2 && o.userData.x < e.c1 + 2); if (o.name === 'front') { const half = o.userData.half, home = o.userData.x0 ??= o.userData.x, free = (x) => { if (doodles.finds.some(([a, b]) => a < x + half && b > x - half)) return false; for (let c = Math.floor(x - half - 1.5); c <= x + half + 1.5; c++) for (let y = 0; y < 4; y++) if (!site.level.solidCell(c, y)) return false; return true; };
      const x = [0, 2, -2, 4, -4, 6, -6, 8, -8, 10].map((k) => home + k).find(free); o.visible = x !== undefined; o.userData.x = x ?? home; } const r = o.userData.sceneryRow; if (r && r.y === 4) o.visible = !(o.userData.away = !site.level.solidCell(Math.floor(r.x), 3) || homes.some((e) => r.x > e.c0 - 3.5 && r.x < e.c1 + 4.5)); });
    // …and what there is on the other side of all this, once he has been to the end of it (js/flip.js)
    const taken = [...busy.filter((b) => b && b.x != null), ...crowd, ...friends.all.map((o) => ({ x: o.x, r: 3.4 })), ...d.robots.map((q) => ({ x: (q.c0 + q.c1 + 1) / 2, r: (q.c1 - q.c0) / 2 + 1, hard: true }))], L = site.level;
    flip.setLevel({ level: L, open: real(siteIndex) && !!was.done && !!d.flag, met: was.pups || [], flag: d.flag?.x, spawn: d.spawn.kid, seed: siteIndex,
      // on anything he can stand on, a hill too: not in front of something that is going on
      free: (x, r) => { const y = L.groundTop(x, 9); return y >= 4 && y < 8.6 && [-0.8, 0.8].every((q) => Math.abs((L.groundTop(x + q, 9) ?? 0) - y) < 0.3) && !L.def.lids.concat(L.def.loose).some((l) => x > l.c0 - 1 && x < l.c1 + 2)
        && taken.every((b) => (b.hill && r < 1.5) || Math.abs(b.x - x) > (b.hard ? b.r - 0.6 : Math.max(0.7, b.r - 3.2)) + r); } });
    tidy([...busy, ...friends.all.map((o) => ({ x: o.x, r: 3.4 })), ...plots.map((o) => ({ x: o.x, r: o.half + 0.3, clear: true }))]);
    goldenGot = was.gold.length;
    // one he already has is still there to touch, as a ghost of itself
    site.golden.forEach((g, i) => { g.had = was.gold.includes(i); if (g.had) g.traverse((o) => { if (o.isMesh) o.material.opacity = 0.35; }); });
  };
  furnish();

  let player = new Player(site.level, site.def.spawn.kid, kid);
  // `exc` is whatever machine this room parked here — an excavator, or a
  // crane. Both answer the same handful of calls, so the mode machine below
  // never asks which it got.
  let exc = site.machine;
  /** which half of a long level he is in: the machine that is there is the one that hears him */
  const half = () => (site.def.turn != null && player.x > site.def.turn ? 1 : 0);
  const half2 = () => Math.max(0, site.cabs.findIndex((c) => c.machine === exc));       // …and which one is listening
  const change = () => { const c = site.cabs[half()]; if (!c || c.machine === exc) return; Object.assign(site, c); exc = c.machine; };

  // ---- THE SECOND CHILD (js/mate.js) -------------------------------------------------
  const E = { player, kid, input: pad1, toy, on: true, fly: null, pipe: null, cool: 0, lost: 0 };
  let seat = -1, seatT = 0, A = null, lead = E, here = false, asked = false, caller = E;
  const other = () => (lead === E ? A : E);
  /** the other one, when there is one with both feet in the level */
  const second = () => { const c = other(); return c && c.on && !c.fly && !c.pipe ? c : null; };
  const any = (k) => { const a = pad1.take(k), b = pad2.take(k); return a || b; };

  // Who the machine code below means by `player`, `kid`, `input` and `toy`. Never called
  // from inside leap() or startDismount(): both write to `player` after they return.
  function use(c) {
    lead = c; ({ player, kid, input, toy } = c);
    workT = 0; leverNow = 0; E.lost = 0; if (A) { A.lost = 0; A.out = false; }
    if (c.pipe) { c.player.x = c.pipe.to.c + 0.5; c.player.y = c.pipe.to.cy; c.kid.group.visible = true; c.pipe = null; }
    for (const k of ['action', 'jump', 'up']) any(k);
  }
  function stow() {                                          // off the stage; company() floats her in again
    if (!A) return;
    if (lead !== E) use(E); A.badges.hide();
    Object.assign(A, { on: false, fly: null, pipe: null, lost: 0, drift: 0 }); A.toy.pocket(); caller = E; cam.also = null; pad2.pressed = {};
    Object.assign(A.player, { vx: 0, vy: 0, mercyT: 0, climbing: false, cart: null, carrier: null });
    scene.add(A.kid.group); for (const o of [A.kid.group, A.kid.shadow, A.lamp, A.balloon]) o.visible = false;
  }
  const lift = (x, y) => { A.fly = new Flight(A, x, y); A.pipe = null; A.lost = 0; A.drift = 0; A.toy.pocket(); };
  const getOut = () => {
    if (mode !== 'riding') return;
    if (exc.lifts) { if (!exc.busy) exc.leaving = true; } else { startDismount(); audio.dismount(); }
  };
  // before the mode chain: she gives the machine back
  function handBack() {
    if (lead === E) return;
    if (!here || A.out || E.lost > 1) getOut();
    if (mode === 'foot') use(E);
  }

  // after the mode chain: the one who is not in it
  function company(dt) {
    if (!A) return;
    const L = site.level, P = E.player; if (A.on && !A.fly) A.badges.update(dt, P, A.player, REDUCED);
    if (A.drift > 0) { A.drift -= dt; A.balloon.position.y += dt * 5; A.balloon.position.x += dt * 0.8; if (A.drift <= 0) A.balloon.visible = false; }
    if (here && !A.on) {                                     // a second pad, a new level, back from the table: one way in
      A.on = true; A.hello = true; A.player.level = L; A.player.setRule(rule()); A.player.fetched = () => { lift(A.player.x, A.player.y); return true; };
      lift(Math.max(1, Math.min(L.w - 1, P.x - 3 * E.kid.face)), P.y + 9);
    }
    const c = other(), p = c.player;
    if (!c.on) return;
    if (c === A && !here && !c.fly && !c.pipe && !p.cart) lift(p.x, p.y);
    if (c.toy.out) playBall(dt, c);
    if (c.fly) {
      c.fly.leaving = !here;
      const ready = mode === 'riding' || (mode === 'foot' && P.grounded && !P.cart && !P.climbing);
      const s = spot(P, L, mode === 'foot' || mode === 'piping' ? null : exc), ev = c.fly.step(dt, s, ready, REDUCED);
      if (ev === 'gone') return stow();
      if (ev === 'down') {
        Object.assign(p, { x: s.x, y: free(L, s.x, c.fly.y) ? Math.max(c.fly.y, s.g + 0.02) : s.g + 0.02, vx: 0, vy: 0, mercyT: 1.2, calm: true, carrier: null, climbing: false, grounded: false, falls: 0, cutJump: false });
        c.fly = null; c.drift = REDUCED ? 0.01 : 2; c.kid.group.rotation.z = 0; audio.jump(); magic.burst(p.x, p.y + 2.6, 12, 0.5); c.input.rumble(0.35, 120);
        if (c === A && A.hello) { A.hello = false; A.badges.show(); audio.friend(); }
      }
      if (c === A) pad2.pressed = {};
      return;
    }
    if (c.pipe) {
      const q = c.pipe; q.t += dt; const k = q.t / PIPE_T;
      if (k > 0.5) { p.x = q.to.c + 0.5; p.y = q.to.cy; p.vx = p.vy = 0; p.updateVisual(); }
      c.kid.group.visible = k > 0.5; c.kid.shadow.visible = k > 0.5;
      if (k >= 1) { c.pipe = null; c.cool = 0.45; audio.dismount(); }
      c.input.pressed = {}; return;
    }
    c.cool = Math.max(0, c.cool - dt);
    p.scare = site.robots.some((r) => !r.dead && Math.abs(r.x - p.x) < 2.2 && Math.abs(r.y - p.y) < 2) || fright > 0; p.party = !!ending;
    p.update(dt, c.input);
    if (c.fly) return;                                       // she fell in the hole: `fetched` has her
    if (p.justJumped) audio.jump(); slidOn(p, dt);
    // his boots, one after the other
    if (p.grounded && !p.cart && Math.abs(p.vx) > 2 && (c.pace = (c.pace || 0) + Math.abs(p.vx) * dt) > 1.55) { c.pace = 0; audio.step(); }
    if (p.justLanded) { audio.land(Math.min(1, Math.max(0, (p.landVy - 6) / 16))); if (!REDUCED) fx.burst('dirt', p.x, p.y - p.h / 2, Math.min(1.3, 0.35 + p.landVy / 14)); }
    if (Math.abs(p.vx) > 4) magic.nudge(p.x, 0.8, 0.28);
    if (mode === 'foot' && exc && unmannedStrike(p) && p.struck(exc.x)) { audio.splat(); shove(0.7, c); exc.waits = true; }

    // out of the picture, or a floor away from him while he stands still enough to say so
    const H = cam.f.z * Math.tan((camera.fov * Math.PI) / 360), mid = cam.y - 0.4;
    const gone = !p.cart && (Math.abs(p.x - cam.aimX) > (cam.halfW || 12) + 0.3 || p.y + p.h < mid - H || p.y > mid + H || (c === A && mode === 'foot' && P.grounded && Math.abs(p.y - P.y) > 8));
    c.lost = gone ? c.lost + dt : 0;
    if (c === A && c.lost > 0.8) return lift(p.x, p.y);

    if (c.input.take('action') && !p.cart) {
      if (nearExc(p) && !cleared) {
        if (c === A && mode === 'foot' && !P.cart) { use(A); startMount(); audio.mount(); return; }     // the last thing this frame does
        if (c === E && lead === A) A.out = true;             // his go
      } else {
        const q = atPipe(c);
        if (q) { site.level.sendDown(q.from); c.pipe = { to: q.to, t: 0 }; audio.mount(); } else throwBall(c);
      }
    }
    c.input.pressed = {};
  }
  // what kicks the camera for the second child kicks it less, and in that child's own hands
  const shove = (k, c) => { cam.kick(k * 0.6); if (!REDUCED) c.input.rumble(0.25 + k * 0.45, 60 + k * 90); };

  // THE MAGIC (js/rules.js). His own site carries its rule in its code. Anywhere
  // else it is whatever he picked in the menu, until he picks something else or
  // puts the phone down: a toy, and no harm if it also gets him past a hard bit.
  let chosen = '';
  const rule = () => (siteIndex === OWN ? (isSecret(own.code) ? 'm' : ruleIn(own.code)) : chosen);
  const applyRule = () => { const r = rule(); E.player.setRule(r); A?.player.setRule(r); magical.set(r, site.level); if (cam) cam.near = r === 't' ? 0.68 : 1; };

  // ---- HUD ----------------------------------------------------------------
  const hintEl = document.getElementById('hint');
  const boltsEl = document.getElementById('bolts');
  const goldEl = document.getElementById('gold');
  const siteEl = document.getElementById('site');
  const palsEl = document.createElement('span');
  palsEl.id = 'pals';
  goldEl.after(palsEl);
  const face = (on) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6V3" stroke="${on ? '#ffd64a' : '#fff'}" stroke-width="2.500" stroke-linecap="round"/><rect x="3" y="6" width="18" height="14" rx="4" fill="${on ? '#ffd64a' : 'rgba(26,20,16,0.35)'}" stroke="${on ? '#2a2018' : '#fff'}" stroke-width="2"/><g fill="${on ? '#2a2018' : '#fff'}"><circle cx="9" cy="12" r="1.800"/><circle cx="15" cy="12" r="1.800"/></g>${on ? '<path d="M9 16q3 2.500 6 0" fill="none" stroke="#2a2018" stroke-width="1.800" stroke-linecap="round"/>' : ''}</svg>`;
  const paw = (on) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${on ? '#ffd64a' : 'rgba(255,255,255,0.28)'}" stroke="#1a1410" stroke-width="1.4"><ellipse cx="12" cy="16.200" rx="5.400" ry="4.600"/><circle cx="4.800" cy="10.500" r="2.300"/><circle cx="9.300" cy="6.200" r="2.500"/><circle cx="14.700" cy="6.200" r="2.500"/><circle cx="19.200" cy="10.500" r="2.300"/></svg>`;
  const setCounts = () => {
    palsEl.innerHTML = BACK.on ? flip.pups.map((q) => paw(q.state !== 'lost')).join('') : friends.all.map((o) => face(o.state === 'out')).join('');
    boltsEl.hidden = siteIndex === OWN && isHome(own.code); document.getElementById('hud').classList.toggle('calm', boltsEl.hidden); if (boltsEl.hidden) { palsEl.innerHTML = boltsEl.textContent = goldEl.textContent = ''; return; }      // nothing to count at home
    const pics = site.events.filter((e) => e.constructor.name === 'Picture');
    boltsEl.textContent = pics.length ? `✎ ${pics.reduce((n, e) => n + e.done, 0)}/${pics.reduce((n, e) => n + e.cells.length, 0)}` : `⬡ ${collected}/${site.def.bolts.length}`;
    // BLUEPRINTS ONLY APPEAR ONCE YOU HAVE ONE. A 0/4 on the HUD from the
    // first second is a chore printed on the screen; a count that shows up
    // the moment you find the first one is a discovery that stayed.
    goldEl.textContent = (site.def.golden.length ? `✦ ${goldenGot}/${site.def.golden.length}` : '')
      + (blueprints ? `  ▤ ${blueprints}/${Math.ceil(PLAY.length / 3)}` : '');
  };
  // the address beside the name, so what is on screen is what you can paste
  // to somebody: "1-2 · LEVEL 2 — THE SCAFFOLD"
  const setSiteName = () => {
    const tag = siteIndex === OWN ? (isHome(own.code) ? '⌂' : isSecret(own.code) ? '★' : '✎') : labelOf(siteIndex, ROOMS.length);
    siteEl.textContent = `${tag} · ${nameOf(siteIndex)}`;
    document.title = `EERI ${tag} — ${nameOf(siteIndex)}`;
  };
  // `def.name` is the workshop's name for a room and stays English; what he
  // sees is the level's name in his own language
  const nameOf = (i) => (i === OWN && isHome(own.code) ? tr('mine') : i === OWN && isSecret(own.code) ? tr('secret') : i === OWN ? `${tr('own')}${own.slot < 3 ? ' ' + (own.slot + 1) : ''}` : real(i) ? tr(`n${i}`) : SITES[i].name);
  setSiteName();
  // ONE glyph set, for every input (DESIGN.md §5). A prompt never names a
  // key: a key name is no help to a thumb or a pad, and the on-screen
  // buttons are labelled with these same glyphs, so what you read is what
  // you press whichever of the three you are holding.
  // ONE glyph set, for every input (DESIGN.md §5). A prompt never names a
  // key: a key name is no help to a thumb or a pad, and the on-screen
  // buttons carry these same glyphs, so what you read is what you press
  // whichever of the three you are holding.
  //
  // The WORDS now come from `lang.js`. The player is a Finnish six-year-old
  // and read them in English for fourteen versions. The glyphs do not
  // translate — they are the same in all three.
  // Looked up when they are SHOWN, never stored: the game is built behind the
  // title screen, which is where the language gets chosen.
  const HINT = new Proxy({}, { get: (_, id) => tr('h' + String(id)[0].toUpperCase() + String(id).slice(1)) });
  const cue = new Cue(hintEl, HINT);
  const aloft = new THREE.Vector3();
  const over = (x, y) => ({ x, y }), brow = new THREE.Vector3();
  // the top of whatever this room's machine is for, or null once it is done
  const jobAt = () => {
    const d = site.def, G = 4;
    // in a level with two machines, only what the one that is listening can do
    const can = (verb) => d.turn == null || !!d.machines[half2()]?.verbs.includes(verb);
    if (site.bank && !site.bank.cleared && can('dig')) return over((d.bank.c0 + d.bank.c1 + 1) / 2, d.bank.cy0 + site.bank.remaining + 0.5);
    if (site.sheet && !site.sheet.cleared && can('flatten')) return over((d.sheet.c0 + d.sheet.c1 + 1) / 2, d.sheet.cy0 + site.sheet.remaining + 0.5);
    if (site.wall && !site.wall.cleared && can('smash')) return over((d.wall.c0 + d.wall.c1 + 1) / 2, d.wall.cy0 + d.wall.rows + 0.5);
    if (site.flooded && !site.flooded.cleared && can('drain')) return over((d.flooded.c0 + d.flooded.c1 + 1) / 2, G + 1.6);
    if (d.lift && can('rise') && (mode === 'riding' || player.x < d.lift.c0)) return over(d.lift.c0 + 0.6, d.lift.top + 0.6);
    // over the truck, not over the flower: it is the flower he has to see
    if (exc?.lights && exc.want) return over(exc.lamp().x + 0.6, exc.lamp().y + 2);
    const wood = site.events.find((e) => e.fell)?.fell; if (wood && can('fell')) return over(wood.x, G + (wood.big ? 4.4 : 3.6));
    const field = site.events.find((e) => e.reap && !e.cleared); if (field && can('reap')) return mode !== 'riding' && player.x < field.def.w0 ? over(field.def.w0 + 2, G + 3.7) : over(field.mid + 1.2, G + 3.7);
    const lane = site.events.find((e) => e.road && !e.cleared); if (lane && can('pour')) return mode !== 'riding' && player.x > lane.def.c0 - 6 ? over(lane.mid, G + 3) : lane.at;
    const home = site.events.find((e) => e.storeys && !e.cleared); if (home && can('house')) return mode !== 'riding' && player.x > home.def.c0 - 5 ? over(home.def.c0 + 5, G + 3) : home.at;
    const span = site.events.find((e) => e.bridge && !e.cleared); if (span && can('bridge')) return mode !== 'riding' && player.x > span.def.c0 - 6 ? over(span.def.c0 + 2, G + 3) : span.at;
    const pile = site.events.find((e) => e.stack && !e.cleared); if (pile && can('stack')) return mode !== 'riding' && player.x > pile.def.c0 - 6 ? over(pile.def.c0 + 3, G + 3) : pile.at;      // at the foot of the wall it is the wall
    if (site.girder && site.girder.state === 0) return over(d.girder.stackX, G + 1.6);
    if (site.girder && site.girder.state === 1) return over((d.girder.seat.x0 + d.girder.seat.x1) / 2 + 2, G + 1.6);
    return null;
  };
  // RUN AND JUMP ARE A LESSON, NOT A CAPTION. Once he has done both, the cue
  // goes, and it comes back only if he has been standing still for a while.
  let wasNapping = null, hadJob = '';
  const learned = { run: 0, jump: false, still: 0 };

  // ---- the mode machine ---------------------------------------------------
  let mode = 'foot';          // foot | mounting | riding | dismounting
  // `digT` went with the dig timer — the stroke owns that beat now
  let moveT = 0, slingT = 0, flattenT = 0, drainT = 0, hydroT = 0, cleared = false, transitioning = false;
  let stomps = 0, workT = 0;
  let leverNow = 0;
  const from = new THREE.Vector3(), mid = new THREE.Vector3(), to = new THREE.Vector3();
  const v3 = new THREE.Vector3();

  // THE PIPE (DESIGN world 2). A tube you go inside: stand at a mouth, press
  // the action, and you come out the other end. It is a scripted move like
  // the mount rather than a tile like the belt — a tile is a place, and a
  // pipe is a pair of places plus the trip between them.
  //
  // `piping` is the trip; `pipeCool` is what stops the far mouth reading as
  // a fresh entrance the instant you arrive and sending you straight back.
  let piping = null, pipeT = 0, pipeCool = 0;
  const PIPE_T = 0.55;
  const atPipe = (c = null) => {
    const p = c ? c.player : player;
    if (!p.grounded || (!c && piping) || (c ? c.cool : pipeCool) > 0) return null;
    for (const q of site.def.pipes || []) {
      for (const [m, other] of [[q.a, q.b], [q.b, q.a]]) {
        if (Math.abs(p.x - (m.c + 0.5)) < 0.7 && Math.abs(p.y - m.cy) < 0.6) {
          return { from: m, to: other };
        }
      }
    }
    return null;
  };

  // …AND IN THE AIR. It asked for both feet on the ground, so a kid hopping up
  // and down beside a digger pressed B and got something else, and the sign over the
  // cab blinked off with every hop. Beside it is beside it.
  const nearExc = (p = player) => !!exc
    && p.x > exc.x - 2.6 && p.x < exc.x + (exc.basketX ? 3.7 : 2.6) && p.y > exc.y - 1 && p.y < exc.y + 3.2;

  // the danger of an unmanned machine is its bucket, and only while it is
  // down in the sweep — that is the cycle you have to read to get aboard
  const buck = new THREE.Vector3();
  function unmannedStrike(p = player) {
    if (!exc || exc.tamed || exc.asleep || exc.waits) return false;
    if (exc.kind === 'crane') {
      if (!exc.striking) return false;
      exc.ballWorld(buck);
      return Math.abs(buck.x - p.x) < 1.4 && buck.y < p.y + p.h + 0.5;
    }
    if (!exc.swinging) return false;
    exc.bucketWorld(buck);
    return Math.abs(buck.x - p.x) < 1.2 && buck.y < p.y + p.h + 0.3;
  }

  // THE BALL. Ⓑ on foot with nothing to climb into. It used to be a whistle, and
  // a noise with something happening after it was the wrong way round.
  const hand = ({ player: p, kid: k } = lead) => ({ x: p.x + 0.35 * k.face * (p.size || 1), y: p.y + 1.05 * (p.size || 1) });
  // what is worth throwing at, the nearest first; ahead of him before behind
  let pointed = null;
  function mark(far = 9, { player, kid } = lead) {
    const list = [];
    for (const e of site.events) { const a = e.aim; if (a) list.push({ x: a.x, y: a.y, z: a.z, r: a.r || 11, what: a.what || 'lid' }); }
    const shy = friends.near(player.x, player.y, far); if (shy) list.push({ x: shy.x, y: 4.6, z: -0.7, r: far, what: 'friend' });
    if (hears(player)) list.push({ x: exc.x, y: exc.y + 1.2, r: 14, what: 'machine' });
    for (const r of site.robots) if (!r.dead) list.push({ x: r.x, y: r.y + 0.35, r: 8, what: 'robot' });
    return list.map((o) => ({ ...o, d: Math.abs(o.x - player.x) + ((o.x - player.x) * kid.face < 0 ? 5 : 0) }))
      .filter((o) => Math.abs(o.x - player.x) < o.r && Math.abs(o.y - player.y) < 6)
      // what the sign is hanging on comes first: a picture that says THROW! at one
      // thing and sends the ball to another is a lie
      .sort((a, b) => (b.what === pointed) - (a.what === pointed) || a.d - b.d)[0] || null;
  }
  function throwBall(c = lead) {
    const { player, kid, toy } = c;
    if (toy.out) return;
    const at = mark(9, c), h = hand(c);
    if (at && Math.abs(at.x - player.x) > 0.3) kid.setFace(Math.sign(at.x - player.x));
    toy.fling(h.x, h.y, kid.face, at, player.size < 1 ? 0.7 : 1);
    audio.toss(); kid.act('toss'); if (c === E) learned.threw = true;
  }
  // what a machine has to say for itself (js/mood.js)
  const pals = new Pals(), both = () => [...(mode === 'foot' ? [lead] : []), second()].filter(Boolean);
  function feels(from, what) {
    if (from !== exc) return;
    if (what === 'hello' && mode === 'foot') pals.hello(lead, exc);
    if (what === 'joy') audio.toot(); else if (what === 'hello') audio.beep?.(); else if (what === 'fright') { audio.boing(); magic.toot(from.x, from.y + 2, 6, 0.6); } else if (what === 'sag') audio.sigh?.(); else if (what === 'cough') audio.chuff(0.5);
  }
  function rouse(c = lead) { caller = c; if (exc.asleep) audio.horn(); exc.tame(); exc.coming = true; exc.squashV = 1; }
  function playBall(dt, c = lead) {
    const { player, toy } = c, ev = toy.update(dt, site.level, hand(c));
    if (ev === 'bounce') { audio.boing(); magic.nudge(toy.x, 1.5, 0.4); }
    if (ev === 'home') audio.bolt(0);
    if (!toy.flying) return;
    works.knock(toy.x, toy.y);
    for (const o of friends.call(toy.x, toy.y, 0.95)) {
      if (real(siteIndex)) save.friend(siteIndex, o.k);
      toy.knock(); audio.friend(); magic.burst(o.x, 5.4, 80, 1); cam.punch(0.6);
      banner(tr('friend'), 2000); setCounts();
    }
    if (toy.flying && exc?.mood && !hears(player) && mode !== 'riding' && Math.abs(toy.x - exc.x) < exc.hw && toy.y > exc.y && toy.y < exc.y + exc.h && exc.mood.name !== 'fright') { toy.knock(); audio.thunk(); if (exc.asleep) exc.mood.show('cough', true); else exc.mood.show('fright', true); }
    if (toy.flying && hears(player) && Math.abs(toy.x - exc.x) < exc.hw && toy.y < exc.y + exc.h) { toy.knock(); audio.thunk(); rouse(c); magic.toot(exc.x, exc.y + 2, 12, 1.1); }
    for (const r of site.robots) if (!r.dead && Math.abs(r.x - toy.x) < r.hw + 0.42 && toy.y < r.y + r.h + 0.25 && toy.y + 0.6 > r.y) {
      r.kill(true); toy.knock(); audio.stomp(); cam.punch(0.4); magic.burst(r.x, r.y + 0.6, 24, 0.7); stomps++; break;
    }
  }
  // …AND THE DIGGER IS A DOG. One he has woken, or could wake, comes when it
  // is hit with the ball: over to him, as far as its own track goes, and stops.
  const hears = (p = player) => exc && (exc.asleep || exc.tamed) && jobAt() && !nearExc(p)
    && Math.abs(p.x - exc.x) < (exc.tamed ? 30 : 14) && Math.abs(p.y - exc.y) < 3;
  function heel(dt) {
    const him = caller === A && second() === A ? A.player : player, d = him.x - exc.x, [a, b] = exc.track || [exc.x, exc.x];
    if (exc.coming && (Math.abs(d) < 2.3 || (d < 0 ? exc.x <= a + 0.1 : exc.x >= b - 0.1))) {
      exc.coming = false; exc.squashV = 1.2;
    }
    exc.update(dt, exc.coming ? { drive: Math.sign(d) } : null);
  }

  // on the seat of his trousers: the grass flies, and it can be heard (js/kid.js, sliding)
  const slidOn = (p, dt) => {
    if (!p.slide) { p.slid = 0; return; }
    if (!p.slid) { p.kid.feel('laugh', 1.2); audio.toss(); }
    const was = p.slid; p.slid += dt; if (!p.grounded || Math.floor(was / 0.13) === Math.floor(p.slid / 0.13)) return;
    audio._noise(0.17, 0.03 + Math.abs(p.vx) * 0.006, 700 + Math.abs(p.vx) * 90, 0.9); if (!REDUCED) fx.burst('dirt', p.x - Math.sign(p.vx) * 0.35, p.y + 0.05, 0.3); magic.nudge(p.x, 1.6, 0.5);
  };
  // how a thing that happens makes itself felt
  let fright = 0;
  const say = {
    struck: (x) => player.struck(x),
    scare: () => { fright = 0.9; },
    shake: (k) => { if (!REDUCED) cam.punch(k); pals.big(k, both(), player.x); },
    dust: (kind, x, y, k) => { if (!REDUCED) fx.burst(kind, x, y, k); },
    paper: (x, y, n, k) => magic.burst(x, y, n, k),
    turned: () => setCounts(), gift: (n) => { save.earn(n); for (const c of both()) pals.glad(c, 1.8); }, star: () => { if (real(siteIndex)) save.star(siteIndex); }, starred: () => real(siteIndex) && save.level(siteIndex).star,
    // the hidden room (js/secret-parts.js): is it open, and in he goes, to come out where he went in
    hidden: () => real(siteIndex) && save.stars(Math.floor(siteIndex / 3)) === 3, through: (x) => intoSecret(Math.floor(siteIndex / 3), x),
    pictured: (k) => { if (siteIndex !== OWN || !isSecret(own.code)) return; site.painted = (site.painted || new Set()).add(k); if (site.painted.size === PICTURES[worldIn(own.code)].length) save.won(own.slot - EXTRA_AT); },
    pup: (k) => { if (real(siteIndex)) save.pup(siteIndex, k); setCounts(); },
  };

  function startMount() {
    mode = 'mounting'; moveT = 0; toy.pocket();
    from.set(player.x, player.y, 0);
    exc.stepWorld(mid); mid.y += 0.9; mid.z = 0;
    if (exc.perch) mid.set((player.x + exc.perch.x) / 2, exc.perch.y + 2.6, 0);
    if (exc.asleep) audio.horn();     // …or the sleeper wakes up and says hello
    exc.tame(); exc.coming = false;   // the threat becomes the tool
    input.take('action'); input.take('jump');
  }

  // thrown = struck out of the cab. The Yoshi rule: a hazard takes the
  // RIDE, not the run — so it is the same move, thrown further and higher.
  // OUT OF THE BASKET. Wherever it is, he jumps, and from there it is an
  // ordinary jump: he steers it, and he lands on whatever he lands on.
  function leap(v = 9) {
    mode = 'foot'; scene.add(kid.group);
    player.x = exc.perch.x; player.y = exc.perch.y + 0.15;
    player.vx = input.axis() * 4.5; player.vy = v;
    player.cutJump = false; player.jumpBufT = 0; player.groundedT = 0; player.grounded = false; player.climbing = false;
    kid.setFace(input.axis() || 1); kid.shadow.visible = true;
    kid.actor?.jumped(false); audio.jump();
    input.take('action'); input.take('jump'); input.take('up');
  }
  function startDismount(thrown = false) {
    if (exc.perch) { leap(); if (thrown) player.mercyT = 1.3; return; }
    mode = 'dismounting'; moveT = 0;
    exc.seatWorld(from); from.z = 0;
    const gx = exc.x - exc.face * (thrown ? 4.2 : 2.6);
    to.set(gx, Math.max(site.level.groundTop(gx, exc.y + 2), exc.y), 0);
    mid.copy(from).lerp(to, 0.5); mid.y = Math.max(from.y, to.y) + (thrown ? 2.8 : 1.4);
    if (thrown) player.mercyT = 1.3;
    kid.setFace(-exc.face);
    scene.add(kid.group); // back to world space
    if (thrown) kid.actor?.hurt(); else { kid.actor?.jumped(false); kid.actor?.roll(1, 0.44); }   // out he goes, over the top
    exc.seatWorld(v3); kid.group.position.set(v3.x, v3.y, 0);
    input.take('action'); input.take('jump');
  }

  function bezier(t, out) {
    const u = 1 - t;
    out.set(
      u * u * from.x + 2 * u * t * mid.x + t * t * to.x,
      u * u * from.y + 2 * u * t * mid.y + t * t * to.y,
      0,
    );
  }

  // ---- moving between sites ----------------------------------------------
  let bannerT = 0, curtain = 0, ending = null;
  // the card between two levels: which one, and what he found there, as things
  // to look at rather than a line to read
  function tally() {
    banner(' ');
    document.getElementById('banner').innerHTML = `<div class="slate"><b>${nameOf(siteIndex)}</b>`
      + `<span class="bits">${Array.from({ length: site.def.golden.length }, (_, i) => `<i class="${i < goldenGot ? 'on' : ''}">✦</i>`).join('')}</span>`
      + (real(siteIndex) ? `<span class="goal${save.level(siteIndex).goal ? ' on' : ''}">${goalPic(siteIndex, 64)}</span>` : '')
      + `<span>⬡ ${collected}/${site.def.bolts.length}</span></div>`;
  }
  function banner(text, ms = 0) {
    clearTimeout(bannerT);
    document.getElementById('banner')?.remove();
    const el = document.createElement('div');
    el.id = 'banner';
    // on a card, like the level's own name: loose letters ran off both sides of an upright phone
    if (text.trim()) { const q = document.createElement('div'), b = document.createElement('b'); q.className = 'slate'; b.textContent = text; q.append(b); el.append(q); }
    document.body.appendChild(el);
    if (ms) bannerT = setTimeout(() => el.remove(), ms);
  }

  // ---- THE VEIL --------------------------------------------------------
  // Down, swap, up. `on` is the only argument because a level change is the
  // only thing that uses it, and the two durations differ on purpose: going
  // dark should be quicker than coming back, so the cut feels like an
  // ending and the new room feels like an arrival.
  //
  // It resolves on a TIMER rather than on `transitionend`. That event never
  // fires when the value does not actually change — a second call while the
  // veil is already down, a browser that folds a 0ms transition away — and a
  // promise that never settles here means a black screen forever, which is
  // the one failure this must not have. Under `prefers-reduced-motion` both
  // times are 0: the same path, run instantly, rather than a branch that
  // skips the step that brings the lights back.
  const FADE = REDUCED ? { out: 0, in: 0 } : { out: 260, in: 420 };
  function veil(on) {
    const el = document.getElementById('veil');
    const ms = on ? FADE.out : FADE.in;
    if (el) {
      el.style.transitionDuration = `${ms}ms`;
      el.classList.toggle('on', on);
    }
    // …and, going dark, until it has really been PAINTED dark: building a level is one long breath, and begun a frame too
    // early the old room stood there, frozen, until the new one was up. (A page nobody is looking at paints nothing: 250 ms.)
    const painted = () => new Promise((res) => { setTimeout(res, 250); requestAnimationFrame(() => requestAnimationFrame(res)); });
    return new Promise((res) => setTimeout(res, ms)).then(() => (on && ms ? painted() : undefined));
  }

  // ---- HIS OWN SITE ------------------------------------------------------
  // The level IS the drawing board. Making is a mode of the loop, like the
  // title: the set stands there, nothing in it can touch him, and every card he
  // taps rebuilds the room under the camera.
  let making = false, makeNext = false, bay = 0, stale = false, building = false, builtAt = 0;
  const frame = new THREE.Group();
  {
    const mat = new THREE.MeshBasicMaterial({ color: '#ffd64a' });
    for (const x of [-1, 1]) for (const [w, h, dx, dy] of [[0.16, 1.5, 0, 0.7], [1.2, 0.16, -x * 0.52, 0], [0.16, 1.5, 0, 6.1], [1.2, 0.16, -x * 0.52, 6.8]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), mat);
      m.position.set(x * (BAY / 2) + dx, 4.1 + dy, 1); frame.add(m);
    }
    frame.visible = false; scene.add(frame);
  }
  function setMaking(on) {
    making = on; frame.visible = on;
    if (!on) stock(null);
    document.documentElement.classList.toggle('making', on);
    const hammer = document.getElementById('ownBtn');
    if (on) { ending?.(); openMakerPanel(makerApi); player.x = bayX(bay); }
    else closeMakerPanel();
    if (hammer) hammer.hidden = on || siteIndex !== OWN || aside();
    refit();
    cam.setSite(on ? { shots: [{ x0: -99, x1: 999, z: 31, y: 2.4, minW: 13 }] } : site.def);
  }
  const openMaker = (slot = own.slot) => {
    if (transitioning) return;
    if (slot !== own.slot) { own.slot = slot; own.code = save.own(slot); own.undo = []; bay = 0; }
    // on the shelf before the room is, so the very first card he taps is quick too
    stock([['digger', buildDiggerModel], ['ballcrane', buildBallCraneModel], ['feller', buildFellerModel], ['wheelloader', buildWheelLoaderModel], ['pumptruck', buildPumpTruckModel], ['lifttruck', buildLiftTruckModel], ['lamptruck', buildLampTruckModel], ['washtruck', buildWashTruckModel]]);
    for (const n of ['works2', 'farm_cast', 'farm_cast2', 'forest_cast']) getTexture(n);
    makeNext = true; goSite(OWN);
  };
  /** Build what the code says NOW. Taps can outrun it, so it goes round again. */
  async function rebuild() {
    stale = true;
    if (building) return;
    building = true; makerWaits(true);
    while (stale) {
      stale = false;
      const next = await buildSite(OWN), old = site;
      if (!making) { dispose(next.group); break; }
      site = next; exc = site.machine; player.level = site.level;
      scene.remove(old.group); dispose(old.group);
      collected = 0; furnish(); applyRule();
    }
    building = false; makerWaits(false);
  }
  function write(code, undo = true) {
    if (code === own.code) return;
    if (undo) { own.undo.push([own.code, bay]); if (own.undo.length > 60) own.undo.shift(); }
    const world = worldIn(code) !== worldIn(own.code);
    own.code = code; save.keep(own.slot, code); setHash(OWN);
    if (world) { makeNext = true; goSite(OWN); } else rebuild();
  }
  const makerApi = {
    code: () => own.code, bay: () => bay, slot: () => own.slot, slots: () => (save.own(3) ? 4 : 3), canUndo: () => own.undo.length > 0,
    art: (w) => new URL('../assets/' + (manifestData()?.layers?.[WORLDS[w]]?.skyline?.file || ''), import.meta.url).href,
    setBay(k) { const n = Math.max(0, Math.min(BAYS - 1, k)); if (n !== bay) { bay = n; audio.bolt(bay); } },
    put(ch) {
      if (transitioning || pieceIn(own.code, bay) === ch) return;
      write(putPiece(own.code, bay, ch));
      audio.thunk(); cam.punch(0.5); magic.burst(bayMid(bay), 6, 40, 0.7); magic.nudge(bayMid(bay), 9, 0.5, 0.04); builtAt = t;
    },
    setWorld(w) { if (!transitioning) write(setOwnWorld(own.code, w)); },
    setRule(r) { if (!transitioning) { write(setRule(own.code, ruleIn(own.code) === r ? '' : r)); audio.gong?.(); } },
    dice() {
      if (transitioning) return;
      let c; do c = dice(worldIn(own.code)); while (c === own.code);
      write(c); audio.thunk(); cam.punch(0.7); builtAt = t;
      for (let k = -1; k < 2; k++) magic.burst(bayMid(bay) + k * 5, 7, 40, 0.8);
    },
    setSlot(k) { if (k !== own.slot) openMaker(k); },
    undo() { const last = !transitioning && own.undo.pop(); if (last) { bay = last[1]; write(last[0], false); audio.dismount(); } },
    play() { if (!transitioning) { makeNext = false; goSite(OWN); } },
    async send() {
      const url = location.origin + location.pathname + '#' + ownSlug(own.code);
      try { if (navigator.share) await navigator.share({ title: 'EERI', url }); else { await navigator.clipboard.writeText(url); banner(tr('sent'), 1600); } } catch { /* he changed his mind */ }
    },
    // one of the eight that come with the game: straight to playing it
    extra(k) { if (transitioning) return; own.slot = EXTRA_AT + k; own.code = save.own(own.slot); own.undo = []; bay = 0; makeNext = false; goSite(OWN); },
    exit() { if (!transitioning) { makeNext = false; goSite(back()); } },
  };
  {
    const b = document.createElement('button');
    b.id = 'ownBtn'; b.type = 'button'; b.hidden = siteIndex !== OWN; b.innerHTML = HAMMER; b.setAttribute('aria-label', tr('build'));
    b.addEventListener('click', () => openMaker());
    document.body.appendChild(b);
  }

  // THE TRAIN to the next world: the room is built already, and nobody has seen it yet
  let journey = null;
  // the curtain waits for the menu: nobody leaves while it is open
  const later = (fn, ms) => { curtain = setTimeout(() => (menuOpen() || padCardOpen() ? later(fn, 300) : fn()), ms); };
  async function ride(from, to) {
    if (menuOpen()) closeMenu();
    journey = await buildJourney(from, to, kid, REDUCED, BUILT.filter((w) => PLAY.some((i) => worldOf(i) === w) && PLAY.every((i) => worldOf(i) !== w || save.level(i).done)), here && A ? A.kid : null); journey.frame(camera.aspect);
    const there = new Promise((res) => { journey.there = res; });
    await veil(false); await there; await veil(true);
    const j = journey; journey = null; j.dispose(); scene.add(kid.group);
    if (A) { scene.add(A.kid.group); A.kid.group.visible = false; }
    for (const k of ['jump', 'action', 'menu']) any(k);
  }

  // …behind the paper door, and out of it again to the very spot, or to where the map was opened
  let arrive = null;
  function intoSecret(w, x = null) {
    if (transitioning || save.stars(w) < 3) return;
    own.ret = { i: real(siteIndex) ? siteIndex : back(), x: real(siteIndex) ? x : null }; own.slot = SECRET_AT + w; own.code = secretCode(w); own.undo = []; makeNext = false; goSite(OWN);
  }
  function goHome() {
    if (transitioning || siteIndex === OWN && isHome(own.code)) return;
    if (!(siteIndex === OWN && aside())) own.ret = { i: real(siteIndex) ? siteIndex : back(), x: null };
    own.slot = HOME_AT; own.code = homeCode(save.dress().length); own.undo = []; makeNext = false; goSite(OWN);
  }
  async function goSite(i, train = false) {
    transitioning = true;
    clearTimeout(curtain);
    // one thing at a time: a world's end has its own card, still up
    if (i !== OWN && siteIndex !== OWN && !document.getElementById('clear')) tally();
    audio.mount();
    // the lights go down BEFORE the old room is torn out, so the tear-out
    // and every model still in flight happen where nobody can see them
    await veil(true); flip.show(false, true);
    stow();                            // Ade first, out of a seat that is about to go
    const old = site, was = worldOf(siteIndex);
    site = await buildSite(i);
    siteIndex = i;
    scene.remove(old.group);
    dispose(old.group);

    // …and the BACKDROP, if this room is in a different world. It was built
    // once at boot while there was only one world to be in; levels 4-6
    // played in front of World 1's site until this. Taken down before the
    // new one goes up — six full-width planes left in the scene are not
    // hidden by six more, the near ones are opaque.
    // A BUILDING BELONGS TO ITS WORLD. The count resets when the world does,
    // and it is keyed on the world rather than on the level index so that a
    // deep link or a level jump into the middle of world 3 does not arrive
    // carrying world 2's nine.
    const world = worldOf(i);
    if (world !== diorama.world) seeded = null;

    const want = worldOf(i);
    if (want !== diorama.world) {
      diorama.dispose();
      diorama = await buildLayers(scene, want, REDUCED);
      applyCastLight(want); paleWorker(want); stage.setWorld(want); stage.setFloods(diorama.floods); magic.setWorld(diorama.world, diorama.standing, diorama.walls);
    }

    // the cast walks on: same kid, but each room's machine is the room's
    // own — a crane where a crane is the answer — and it is unmanned again,
    // beacon turning. Taming never carries between rooms.
    setHash(i);                        // the address follows the level
    const s = site.def.spawn;
    player.level = site.level;
    player.x = s.kid.x; player.y = s.kid.y; player.vx = 0; player.vy = 0; player.mercyT = 0;
    if (arrive !== null && real(i)) { player.x = arrive; player.y = site.level.groundTop(arrive, 6); } arrive = null;
    exc = site.machine;
    scene.add(kid.group);                    // out of the old seat, if he was in one
    mode = 'foot'; slingT = 0; flattenT = 0; workT = 0; toy.pocket();
    piping = null; pipeCool = 0; kid.group.visible = true;      // …and half way down a pipe is not a place in the next level
    player.climbing = false; player.cart = null;     // a ride belongs to the level it was in
    any('action'); any('jump');
    setSiteName();
    collected = 0;                     // the counts belong to the LEVEL
    kid.wear?.mend(); A?.kid.wear?.mend();
    furnish();                         // …and what he found here before is still found
    cleared = false; ending = null;
    document.getElementById('clear')?.remove();
    if (real(i)) save.visit(i);
    applyRule();
    setMaking(makeNext); makeNext = false;
    momentSeen = false;                // …and so does the world's one camera beat
    setCounts();

    // the camera CUTS — a slow pan across a rebuilt world is a lie about geography
    if (!making) cam.setSite(site.def);
    cam.cut(making ? bayMid(bay) : player.x, player.y + 3);
    if (train && was !== world) await ride(was, world);
    magic.fold(); player.updateVisual();          // he stands where he is going to stand before anybody sees him
    // …and the lights come up on the room already built and already framed.
    // `transitioning` is only cleared after that, because it is what the
    // flag, the pause menu and the gate all read to mean "the room change
    // is finished" — clearing it early would let a press land in the dark.
    await veil(false);
    // whatever was still held when he ran through the flag is not a card he chose
    if (making) for (const k of ['jump', 'action', 'menu', 'up', 'down', 'left', 'right']) any(k);
    // THE CARD IS TIMED FROM THE LIGHTS, not from the swap. Scheduling its
    // removal before the fade spent 420 ms of the card's 1.4 s behind a
    // rising veil — so on a slow machine the level you just finished could
    // be gone by the time you could read it. Now it gets its full beat on
    // the new room.
    setTimeout(() => document.getElementById('banner')?.remove(), 1400);
    transitioning = false;
  }

  // ---- debug handle (the smoke gate drives game state, not the clock) ----
  window.__eeri = {
    player, audio, input: pad1,
    // THREE and the scene, for the dev/FX pack (`dev/dev-menu.js`). These
    // are handles, not gameplay: the pack is peripheral by design and only
    // ever READS the game, but a particle has to be added to something, and
    // exporting the scene is how it gets a place to live without any part
    // of the game having to know effects exist. Same category as `tris` and
    // `camera` below — a debug export, kept out of `debug` only because
    // three.js wants the constructor as well as the container.
    THREE, scene, breeze, works, set: () => diorama,
    // …and the CAMERA object, for the same reason and on the same terms. The
    // pack could already add things to the scene; it could not ask "what is
    // under this pointer", because a raycast needs the camera the picture was
    // drawn with and `debug.camera()` returns a position, not the camera. The
    // level inspector is built on exactly that question. Read-only by
    // convention like the rest of this block — the pack reads the game, the
    // game never learns the pack exists.
    camera,
    // `exc` is reassigned every time a room is built, so it has to be read
    // through a getter — captured once, the handle kept pointing at the
    // machine from the room you had already left.
    get exc() { return exc; },
    get level() { return site.level; },
    get ball() { return site.ball; },
    mode: () => mode,
    site: () => siteIndex,
    collected: () => collected,
    reduced: REDUCED,
    debug: {
      tidied: () => tidied,
      press: (n) => pad1.press(n),
      release: (n) => pad1.release(n),
      // …and the second child's (js/mate.js, test/mate.cjs)
      press2: (n) => pad2.press(n), release2: (n) => pad2.release(n),
      pals: () => ({ ...pals.debug(), ready: () => { pals.wait = 0; } }),
      mate: () => (A && A.on ? { x: (A.fly || A.player).x, y: (A.fly || A.player).y, fly: !!A.fly, pipe: !!A.pipe, lead: lead === A, cart: !!A.player.cart, player: A.player, badges: A.badges.b.map((g) => g.visible) } : null),
      siteEvents: () => site.events, mateReady: () => !!A, also: () => !!cam.also,
      hidden: (w, x) => intoSecret(w, x), homeward: () => goHome(),
      setPos: (x, y, cut) => { const player = E.player; player.x = x; player.y = y; player.vx = 0; player.vy = 0; if (cut) cam.cut(x, y + 3); },
      cue: () => cue.id,
      excPos: () => (exc ? { x: exc.x, y: exc.y } : null),
      // what has happened so far, of the things that happen (js/events.js)
      events: () => {
        const of = (C) => site.events.filter((e) => e instanceof C), d = of(Drum).find((e) => !(e instanceof Runaway)), [q] = of(Runaway);
        return { crates: of(Crates).map((c) => c.hit), lid: of(Lid)[0]?.state, drum: d?.state, drumX: d?.group.position.x, tower: of(Tower)[0]?.state,
          loose: of(Loose).map((l) => l.dropped), down: of(Loose).map((l) => l.boards.filter((o) => o.state !== 'up').length), dominoes: of(Dominoes)[0]?.list.filter((o) => o.go).length, fallen: of(Dominoes)[0]?.done, run: q?.state, runX: q?.group.position.x,
          more: site.events.filter((e) => e.debug).map((e) => e.debug()) };
      },
      hazard: () => site.ball ? { state: site.ball.state, ...site.ball.ballPos() } : { state: 'none' },
      mercy: () => player.mercyT,
      // ---- the five the DEV PACK asked for (dev/README.md) --------------
      // Each is one line against something the game already does, which is
      // the whole rule for this seam: the pack reads the game, the game
      // never learns the pack exists.
      tame: () => { exc?.tame(); return !!exc?.tamed; },
      dig: () => (site.bank ? site.bank.dig() : false),
      // the tree the feller is wanted at, if there is one left standing
      fell: () => site.events.find((e) => e.fell)?.fell || null,
      // INVINCIBILITY is a mercy timer that never runs out rather than a
      // second code path through damage — a real branch here would be a
      // debugging aid that changes the thing being debugged.
      invincible: (v) => {
        god = v === undefined ? !god : !!v;
        if (!god) player.mercyT = 0;
        return god;
      },
      // the boxes the collisions actually use, so a hitbox preview draws
      // the truth instead of a guess at it
      boxes: () => [
        { tag: 'kid', x: player.x, y: player.y, hw: player.hw, h: player.h },
        ...(exc ? [{ tag: 'machine', x: exc.x, y: exc.y, hw: exc.hw, h: exc.h }] : []),
        ...site.robots.filter((r) => !r.dead)
          .map((r) => ({ tag: r.kind, x: r.x, y: r.y, hw: r.hw, h: r.h })),
      ],
      tamed: () => !!exc?.tamed,
      bank: () => site.bank ? { remaining: site.bank.remaining, cleared: site.bank.cleared } : null,
      girder: () => site.girder ? { state: site.girder.state, carrying: !!exc?.carrying } : null,
      wall: () => site.wall ? { hits: site.wall.hits, cracked: site.wall.cracked, cleared: site.wall.cleared, shown: [0, 1, 2].filter((k) => site.wall.n[`state${k}`]?.visible) } : null,
      sheet: () => site.sheet ? { remaining: site.sheet.remaining, cleared: site.sheet.cleared } : null,
      // `playthrough.cjs`'s bot has called this since it was written; until
      // World 2's pump landed there was never a room in which it answered.
      flooded: () => site.flooded ? { remaining: site.flooded.remaining, cleared: site.flooded.cleared } : null,
      audio: () => audio.debug(), kit: audio,
      cabs: () => site.cabs.map((c) => ({ kind: c.machine.kind, x: c.machine.x, asleep: c.machine.asleep, listening: c.machine === exc })),
      machine: () => exc ? { kind: exc.kind, x: exc.x, up: exc.up, swing: exc.swing ?? null, kit: exc.kit || exc.gear ? exc.debug() : null, bumped: !!exc.bumped, aim: exc.aim, lamp: exc.lamp?.() ?? null, want: exc.want ?? null, on: exc.on, track: exc.track, tamed: exc.tamed, asleep: exc.asleep, waits: !!exc.waits, board: site.board ? { x: site.board.x, y: site.board.y } : null } : null,
      // is this world point in the picture? −1…1 on both axes means yes
      onScreen: (x, y) => { const v = new THREE.Vector3(x, y, 0).project(camera); return { x: BACK.on ? -v.x : v.x, y: v.y }; }, flip: () => flip,
      job: () => jobAt(),
      near: () => near,
      fold: () => magic.fold(),            // lay the scenery flat and let it open again
      // what one frame costs to draw, shadows included
      hour: () => stage.hour,
      cost: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, high: stage.high }),
      robots: () => site.robots.map((r) => ({
        x: +r.x.toFixed(2), y: +r.y.toFixed(2), h: r.h, kind: r.kind,
        state: r.state, dead: r.dead, stompable: r.stompable,
      })),
      stomps: () => stomps,
      padSeen: () => pad1.padSeen,
      vents: () => site.vents.map((v) => ({ x: v.x, blowing: v.blowing })),
      rooms: () => ROOMS.length,
      world: () => diorama.world,
      diorama: () => diorama,
      // Two more narrow reads added for the SAME reason `camera` was: the
      // dev-page editor needs somewhere to place a live prop and something
      // to place it WITH. `lamps()` is the live list (so a spawned one can
      // be found and undone); `dressingBuilders()` is the art lane's own
      // placeable vocabulary for the current world, if it has one. Neither
      // is read by the shipping game.
      lamps: () => diorama.lamps,
      dressingBuilders: () => diorama.dressingBuilders,
      // the keyed art, for the editor's per-lane palettes (v15.57)
      artBuilders: () => diorama.artBuilders,
      artMade: () => diorama.artMade,
      // Four more, for the SAME reason and the SAME rule: the editor's
      // GAMEPLAY layer needs somewhere to place a robot or a vent, the room
      // group they have to be parented to for teardown to find them, and
      // the live arrays the update loop actually walks — `robots()` and
      // `vents()` two lines up hand back a mapped SNAPSHOT, which is right
      // for a debug readout and useless for pushing a new one in. None of
      // these four is read by the shipping game.
      robotsLive: () => site.robots,
      ventsLive: () => site.vents,
      roomGroup: () => site.group,
      levelObj: () => site.level,
      // The CLASSES themselves, not just the arrays — a fresh `import()`
      // from the dev page runs in the TOP PAGE's own module registry,
      // which is a DIFFERENT instance of robots.js (and of 'three' inside
      // it) than the one this file already has loaded. A `Robot` built
      // from that copy is still duck-type compatible with everything HERE
      // that walks `site.robots`, but it is exactly the kind of two-
      // instances trap this project keeps finding, so the working copy is
      // handed over instead of inviting the editor to load a second one.
      Robot: () => Folk,
      SteamVent: () => SteamVent,
      loadRobotAsset: async () => null,
      // a room change is not finished when the index flips — goSite() still
      // has to put the kid on the new spawn, so anything positioning him
      // must wait for this
      transitioning: () => transitioning,
      // the gizmo lab: buildable, never in the sequence (js/rooms.js)
      goLab: () => goSite(ROOMS.length),
      gizmos: () => ({ belts: site.def.belts, tarps: site.def.tarps, water: site.def.water }),
      wading: () => site.level.waterAt(player.x, player.y),
      pipes: () => site.def.pipes || [],
      hoists: () => site.hoists.map((h) => ({
        x: +h.x.toFixed(2), y: +h.y.toFixed(2), hw: h.hw,
        cy0: h.cy0, cy1: h.cy1, period: h.period,
      })),
      planks: () => site.planks.map((p) => ({
        x: +p.x.toFixed(2), hw: p.hw, cy0: p.cy0, tilt: +p.tilt.toFixed(3),
      })),
      carried: () => !!player.carrier,
      piping: () => mode === 'piping',
      // the level's own furniture, so "it is a level and not a room" is
      // something the gate can actually ask
      climbing: () => player.climbing,
      counts: () => ({
        bolts: collected, ofBolts: site.def.bolts.length,
        golden: goldenGot, ofGolden: site.def.golden.length,
      }),
      // the world's building: what the golden bolts have put up so far.
      // `setGolden` is a DEV hook and nothing in play calls it — a building
      // has nine readings and a bot that collects nothing can only ever show
      // the first, so this is how the other eight get looked at.
      worldGolden: () => worldGolden(),
      setGolden: (n) => { seeded = Math.max(0, Math.min(BUILD_PARTS, n | 0)); },
      friends: () => friends.all.map((o) => ({ k: o.k, x: o.x, state: o.state })),
      throwBall: () => throwBall(),
      ball: () => ({ state: toy.state, x: toy.x, y: toy.y }),
      buried: () => site.buried?.list.map((o) => o.state) ?? [],
      rule: () => rule(),
      life: () => life.debug(),
      jigging: () => magic.pops.filter((p) => p.jig).length,
      ending: () => !!ending,
      titled: () => titled,
      saved: () => save.level(siteIndex),
      maker: { open: (k) => openMaker(k), api: makerApi, on: () => making, busy: () => building || stale || transitioning, code: () => own.code, OWN },
      buildParts: () => BUILD_PARTS,
      checkpoint: () => site.checkpoint
        ? { x: site.checkpoint.x, lit: site.checkpoint.lit, respawn: site.level.respawn }
        : null,
      flag: () => site.flag
        ? { x: site.flag.x, big: site.flag.big, phase: site.flag.phase, raised: site.flag.raised }
        : null,
      ladders: () => site.def.ladders,
      heave: () => exc?.heave?.(),
      cleared: () => cleared,
      dig: () => site.bank?.dig(),
      flatten: () => site.sheet?.flatten(),
      asleep: () => site.events.find((e) => e.next)?.next() ?? null,
      drain: () => site.flooded?.drain(),
      goSite: (i, train) => goSite(i, train), journey: () => journey?.debug() ?? null,
      tris: () => renderer.info.render.triangles,
      // the 2D contract, computed rather than written down twice — the gate
      // checks assets/README.md (what an artist paints to) against this
      // Derived from layers.js's own layerPx() rather than recomputed here:
      // the gate compares this against assets/README.md, so if it did its own
      // arithmetic the two could agree with each other and both be wrong
      // about what the loader actually wants.
      layerContract: () => Object.fromEntries(Object.entries(LAYER_RECTS).map(([k, r]) => [k, {
        ...r, ...layerPx(k),
      }])),
      // where the camera actually is, so "it reframes" is testable
      hints: () => hints.debug(), goals: () => goals.debug(), weather: () => weather.debug(),
      camera: () => ({ x: cam?.aimX ?? camera.position.x, y: camera.position.y, z: camera.position.z }),
      // …and what the background is doing, so "it works" is too
      bg: () => diorama.positions(),
    },
  };

  setCounts();
  let cam = null;
  document.getElementById('boot').remove();

  // THE TITLE IS THE SET (v16). The level is standing by now, so the title
  // screen stops being a blue page and becomes a window on it: he is there,
  // whoever he has met is there with him, and the camera wanders. The loop
  // runs from here on and START only takes the sign down.
  let titled = !skipIntro;
  const stand = player.x + (innerWidth > innerHeight ? 5 : 0);   // clear of the sign
  if (titled) {
    document.documentElement.classList.add('titled');
    document.getElementById('intro')?.classList.add('live');
    friends.party(stand + 3.2, player.y, save.total('friends') || 1);
    refit();
    introDone.then((how) => {
      titled = false;
      if (how === 'make') setTimeout(() => openMaker(own.slot), 0);
      if (how === 'levels') setTimeout(() => toggleMenu(menuApi), 0);
      if (how === 'again' && siteIndex) setTimeout(() => goSite(0), 0);
      document.documentElement.classList.remove('titled');
      refit(); friends.dismiss(); setSiteName();
      for (const k of ['jump', 'action', 'menu', 'up', 'down', 'left', 'right']) any(k);
      cam.setSite(site.def); cam.cut(player.x, player.y + 3); magic.fold();
      if (real(siteIndex)) save.visit(siteIndex);
    });
  } else if (real(siteIndex)) save.visit(siteIndex);

  const menuApi = {
    get levels() {
      return PLAY.map((i) => [ROOMS[i], i]).map(([r, i]) => ({ i, label: labelOf(i), name: tr(`n${i}`), world: worldOf(i),
        art: manifestData()?.layers?.[worldOf(i)]?.skyline?.file, of: PALS, ...save.level(i) }));
    },
    current: () => siteIndex,
    goSite: (i) => { if (!transitioning) goSite(i); },
    restart: () => { if (!transitioning) goSite(siteIndex); },
    home: () => { location.href = '../'; },
    own: { get list() { return [0, 1, 2, 3].map((k) => ({ k, code: save.own(k), here: siteIndex === OWN && own.slot === k })).filter((o) => o.code); }, open: (k) => openMaker(k) },
    mine: { here: () => siteIndex === OWN && isHome(own.code), open: () => goHome(), n: () => ROOMS.filter((_, i) => save.level(i).goal || save.level(i).done).length, of: ROOMS.length },
    secrets: { get list() { return Array.from({ length: SECRETS }, (_, w) => ({ w, world: WORLDS[w], stars: save.stars(w), done: save.extra(SECRET_AT - EXTRA_AT + w), here: siteIndex === OWN && own.slot === SECRET_AT + w })); }, open: (w) => intoSecret(w) },
    extras: { get list() { return EXTRAS.map((_, k) => ({ k, world: WORLDS[worldIn(save.own(EXTRA_AT + k))], done: save.extra(k), here: siteIndex === OWN && own.slot === EXTRA_AT + k })); }, open: (k) => makerApi.extra(k) },
    padHelp: () => padCard(pad1.padKind),
    /** what they have to wear (js/costumes.js), and who is there to wear it */
    sound: { is: (k) => save.pref(k), flip(k) { const v = !save.pref(k); save.pref(k, v); k === 'music' ? audio.music.set(v) : audio.setOn(v); if (v) audio.bolt(3); return v; } },
    dress: { all: COSTUMES, own: () => save.dress(), two: () => !!A?.on, on: (k) => save.worn(k), picture, img: async () => (await getTexture('costumes'))?.image,
      put: (k, n) => { save.wear(k, n); (k ? A : { kid })?.kid.wear?.put(n); audio.bolt(3); } },
    relabel: () => { if (!titled) setSiteName(); },
  };

  // THE END. The last gate used to put up the world's card and then leave it
  // there for ever: twelve levels, and the game simply stopped answering. Now
  // the building he made gets its party. Everybody he found turns up and
  // dances round it, paper falls, and a button opens the map, because the best
  // thing to do after finishing is to go back for the ones he missed.
  let partyT = 0, partyFor = 0;
  function finale(card) {
    card.remove(); partyT = partyFor = 0;
    friends.party(site.def.gate.mid, site.def.gate.y, Math.max(3, save.total('friends')));
    save.finish();
    const el = document.createElement('div');
    el.id = 'finale';
    el.setAttribute('role', 'dialog');
    el.innerHTML = '<h2></h2><p></p><div class="sum"></div><button type="button" id="finaleMore"></button>';
    el.querySelector('h2').textContent = tr('theEnd');
    el.querySelector('p').textContent = tr('endLine');
    el.querySelector('.sum').innerHTML = `<b>✦ ${save.total('gold')}/${PLAY.length * 3}</b><b>${face(true)} ${save.total('friends')}/${PLAY.length * PALS}</b>`;
    const more = el.querySelector('button');
    more.textContent = tr('endMore');
    ending = () => { ending = null; el.remove(); };
    const go = (e) => { e?.preventDefault(); if (!ending) return; ending(); any('jump'); any('action'); any('menu'); toggleMenu(menuApi); };
    more.addEventListener('click', go);
    more.addEventListener('touchend', go);
    ending.go = go;
    document.body.appendChild(el);
    more.focus({ preventScroll: true });
    audio.friend();
  }

  // ---- the loop ------------------------------------------------------------
  let t = 0, titleWave = 1.2;
  let god = false;          // dev: an unexpiring mercy timer, see debug.invincible
  let padTold = false;      // the picture of the controller, once, on the front page
  let padded = false;       // a real controller is in hand — see the loop
  cam = new Camera(camera, site.def);
  // what kicks the camera is felt in the hands too, when there is a pad in them
  { const kick = cam.kick = cam.punch.bind(cam); cam.punch = (k = 1) => { kick(k); if (!REDUCED && !titled) input.rumble(0.25 + k * 0.45, 60 + k * 90); }; }
  const shape = innerWidth / innerHeight;
  cam.tablet = shape > 1 && shape < 1.6 && matchMedia('(pointer: coarse)').matches;
  cam.reduced = REDUCED;   // the drift is decoration, like everything else
  cam.cut(player.x, player.y + 3); applyRule();
  const clock = new THREE.Clock();

  // Held while Toko is at the table (see __tokoTable at the top of this file).
  // getDelta() is still CALLED: it is what consumes the elapsed time, and
  // skipping it hands the first frame back the whole conversation. The guard
  // is one line INSIDE the loop, because the smoke gate reads the loop's
  // first 400 characters for the pad poll.
  // what the band wants to know: is there somebody about who is after him, and is there a roof over him
  const GANG = ['Snapper', 'Puffer', 'Thrower'];
  const trouble = (x, y) => site.robots.some((r) => !r.dead && Math.abs(r.x - x) < 8 && Math.abs(r.y - y) < 5)
    || site.events.some((e) => GANG.includes(e.def?.type) && Math.abs(e.x - x) < 8 && !['nap', 'full'].includes(e.st));
  const indoors = (x, y) => (site.def.events || []).some((e) => e.type === 'Indoors' && x > e.c0 && x < e.c1 + 1 && y < e.top);
  renderer.setAnimationLoop(() => {
    if (tokoHeld) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.033);
    // controller first: polled in EVERY mode, not inside the play branch —
    // a pad that cannot reach the menu is a pad that cannot start the game
    pad1.pollGamepad();
    // the band: which tune, whether he is driving, and quieter behind a menu (js/music.js)
    audio.world = diorama.world; audio.music.at(dt, titled || making ? 'title' : diorama.world, siteIndex < 0 || siteIndex >= ROOMS.length || siteIndex === OWN ? 0 : siteIndex % 3, {
      driving: !titled && mode === 'riding', hushed: menuOpen() || padCardOpen(), near: !titled && trouble(player.x, player.y),
      moving: Math.abs(player.vx) > 0.4 || !player.grounded || player.climbing || transitioning, behind: BACK.on || mode === 'piping' || indoors(player.x, player.y),
    });
    // the second one is Ade's. A real pad: some report their motion sensor as another
    // controller, and some browsers list one pad twice. So she comes when a button is
    // pressed on it with nothing pressed on the first
    const [one, ...rest] = pads(), two = rest.find((g) => g.buttons.length >= 10 && g.axes.length >= 2) || null;
    if (!two || two.index !== seat) { seat = two ? two.index : -1; seatT = 0; }
    if (two && seatT < 4) seatT = [0, 1, 2, 3, 9].some((k) => two.buttons[k]?.pressed) && !one.buttons.some((k) => k.pressed) ? seatT + 1 : 0;
    here = !!two && seatT >= 4; pad2.read(here ? two : null);
    if (!here && !A) asked = false;
    if (here && !asked && !making) {
      asked = true;
      buildAde(scene, site.level, pad2, (o) => renderer.compileAsync(o, camera, scene).catch(() => {}))
        .then((c) => { if (!c) return; A = c; c.kid.isAde = true; c.kid.wear?.put(save.worn(1), false); cast.push({ kid: c.kid, lamp: c.lamp, warm: '#ffb48a' }); applyCastLight(worldOf(siteIndex)); });
    }

    // A PAD IN HAND MEANS NO ON-SCREEN CONTROLS (owner, 2026-08-15). The
    // plate is a picture of a controller; holding a real one and looking at
    // a drawn one is the same joke twice, and on a landscape phone the
    // panel is a third of the screen. So the first pad input strips it and
    // the stage takes the space back — and the first TOUCH puts it back,
    // because a pad going idle is not the same as a pad going away.
    cue.setPad(pad1.padSeen ? pad1.padKind : '');
    if (pad1.padSeen && !padTold) { padTold = true; if (titled) padCard(pad1.padKind); }
    if (pad1.padSeen !== padded) {
      padded = pad1.padSeen;
      document.documentElement.classList.toggle('padded', padded);
      requestAnimationFrame(() => {
        const f = fitStage();
        camera.aspect = f.w / f.h;
        camera.updateProjectionMatrix();
      });
    }

    if (titled) {
      const door = document.getElementById('intro');
      if (door && !padCardOpen()) {
        const side = (any('right') || any('down') ? 1 : 0) - (any('left') || any('up') ? 1 : 0);
        if (side) door.__padMove?.(side); else if (any('jump') || any('action') || any('menu')) door.__padStart?.();
      }
      t += dt;
      const wide = camera.aspect > 1;
      const look = { x: stand + (wide ? -1.2 : 1.4) + (REDUCED ? 0 : Math.sin(t * 0.16) * (wide ? 1.2 : 2.2)), y: player.y + (wide ? 0 : 1.2) };
      kid.group.position.set(stand, player.y, 0); kid.setFace(1); kid.at = null; kid.pose('idle', t);
      kid.shadow.visible = false;
      if (t > titleWave) { titleWave = t + 5.5; kid.act('wave'); if (!REDUCED) magic.nudge(stand + 4, 14, 0.5, 0.06); }
      life.update(dt, { x: -99, y: 0 }, cam.aimX);
      cam.update(dt, look, 1, 'foot', site.level.w, camera.aspect, FOV);
      camera.updateMatrixWorld();
      stage.update(dt, cam.aimX); diorama.look(cam.aimX, REDUCED ? 0 : dt); bgStand.position.x = (cam.aimX - 24) * FOLLOW.far; diorama.update(dt, mode === 'riding' ? kid.group.getWorldPosition(aloft) : player, breeze); friends.update(dt, player.x);
      site.nap?.update(dt, player.x);
      if (!REDUCED) bg.auto(dt);
      magical.update(dt, cam.aimX, player.y, player.grounded || player.climbing); breeze.update(dt, cam.aimX, player); works.update(dt, player, cam.aimX, breeze); magic.update(dt, camera, cam.aimX, stage.high);
      upClose(); near.render(renderer, scene, camera, site && [site.group, site.level.solid]);
      return;
    }

    if (journey) {
      if (any('jump') || any('action') || any('menu')) journey.skip();
      journey.frame(camera.aspect); journey.update(dt, audio);
      if (journey.over) journey.there();
      renderer.render(journey.scene, journey.camera);
      return;
    }

    if (making && !transitioning) {
      t += dt;
      // a pad builds too: along the bays, through the pieces, Ⓐ or START plays it
      if (any('left')) { makerApi.setBay(bay - 1); paintMaker(); }
      if (any('right')) { makerApi.setBay(bay + 1); paintMaker(); }
      const step = any('down') ? 1 : any('up') ? -1 : 0;
      if (step) { makerApi.put(ORDER[(ORDER.indexOf(pieceIn(own.code, bay)) + step + ORDER.length) % ORDER.length]); paintMaker(); }
      if (any('action')) { makerApi.undo(); paintMaker(); }
      if (any('jump') || any('menu')) { makerApi.play(); }
      // he walks over to have a look at whatever is being built
      const to = bayX(bay) - 0.2, d = to - player.x, far = Math.abs(d) > 0.08;
      player.x += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(7, Math.abs(d) * 3));
      kid.group.position.set(player.x, 4, 0.5); kid.setFace(far ? Math.sign(d) : 1); kid.at = { x: player.x, y: 4, ax: far ? Math.sign(d) : 0, vx: far ? 5.8 * Math.sign(d) : 0 }; kid.pose(far ? 'run' : 'idle', t, far ? 5.8 : 0);
      kid.shadow.visible = false;
      frame.position.x += (bayMid(bay) - frame.position.x) * Math.min(1, dt * 12);
      frame.scale.y = 1 + (REDUCED ? 0 : 0.05 * Math.max(0, 1 - (t - builtAt) * 3));
      cam.update(dt, { x: bayMid(bay) - 1.6, y: 4 }, 1, 'foot', site.level.w, camera.aspect, FOV);
      camera.updateMatrixWorld();
      for (const b of site.bolts) b.rotation.y += dt * 1.8;
      for (const g of site.golden) g.rotation.y = Math.sin(t * 1.9 + g.phase) * 0.7;   // never edge on: the star IS the message
      // it all moves, but nobody notices him
      if (exc) exc.work(dt);
      for (const r of site.robots) r.update(dt, { x: -99, y: 99, grounded: true }, REDUCED);
      for (const v of site.vents) v.update(dt, REDUCED);
      diorama.fore?.(0);      // nothing stands between him and what he is making
      stage.update(dt, cam.aimX); diorama.look(cam.aimX, REDUCED ? 0 : dt); bgStand.position.x = (cam.aimX - 24) * FOLLOW.far; diorama.update(dt, mode === 'riding' ? kid.group.getWorldPosition(aloft) : player, breeze); friends.update(dt, player.x); life.update(dt, { x: -99, y: 0 }, cam.aimX); site.nap?.update(dt, player.x);
      if (!REDUCED) bg.auto(dt);
      magical.update(dt, cam.aimX, player.y, player.grounded || player.climbing); breeze.update(dt, cam.aimX, player); works.update(dt, player, cam.aimX, breeze); magic.update(dt, camera, cam.aimX, stage.high); doodles.update(magic.lift || 0);
      upClose(); near.render(renderer, scene, camera, site && [site.group, site.level.solid]);
      return;
    }

    // THE MENU, and the pause is REAL. It gates the update half below —
    // not merely input — because a menu that leaves the world running is
    // how you come back to find a robot standing where you were. The clock
    // `t` does not advance either, so nothing on a timer (the hopper's
    // rhythm, the ball's wind-up, mercy frames) creeps while you read.
    if (padCardOpen()) { for (const k of ['jump', 'action', 'menu', 'up', 'down', 'left', 'right']) any(k); upClose(); near.render(renderer, scene, camera, site && [site.group, site.level.solid]); return; }
    if (any('menu')) {
      ending?.();
      toggleMenu(menuApi);
    }
    if (menuOpen()) {
      // …and the menu takes the pad too. A controller that can OPEN a menu
      // and not move inside it is worse than one that cannot open it.
      if (any('down')) menuMove(0, 1);
      if (any('up')) menuMove(0, -1);
      if (any('right')) menuMove(1, 0);
      if (any('left')) menuMove(-1, 0);
      if (any('jump') || any('action')) menuPick();
      upClose(); near.render(renderer, scene, camera, site && [site.group, site.level.solid]);
      return;
    }

    t += dt;
    workT = Math.max(0, workT - dt);
    if (ending) {
      partyT -= dt;
      if (partyT <= 0) { partyT = 1.3; magic.burst(site.def.gate.mid + (Math.random() - 0.5) * 7, site.def.gate.y + 6, 60, 1.1); }
      if ((any('jump') || any('action')) && partyFor > 1.5) { ending.go(); return; }
      partyFor += dt;
    }

    if (!transitioning) {
    handBack();
    if (mode === 'foot') {
      pipeCool = Math.max(0, pipeCool - dt);
      player.update(dt, input); change();
      if (exc) { if (exc.tamed) heel(dt); else exc.work(dt); }
      if (player.justJumped) audio.jump(); slidOn(player, dt);
      if (player.justLanded) {
        audio.land(Math.min(1, Math.max(0, (player.landVy - 6) / 16)));
        if (player.landVy > 9) magic.nudge(player.x, 4, 0.4, 0.03);
        // scaled by the fall, so a hop kicks a wisp and a drop kicks a cloud
        // — a constant puff is the tell of an effect that was not watched
        if (!REDUCED) fx.burst('dirt', player.x, player.y - player.h / 2, Math.min(1.3, 0.35 + player.landVy / 14));
      }

      // heavy and blind: stand under the working bucket and it puts you down
      if (exc && unmannedStrike() && player.struck(exc.x)) {
        audio.splat(); cam.punch(1.1);
        exc.waits = true;                 // once is a lesson. From here on it holds its arm up for him
      }

      // the set feels him go by: whatever he runs past sways
      if (Math.abs(player.vx) > 4) magic.nudge(player.x, 0.8, 0.28);
      const shy = friends.near(player.x, player.y);
      const near = !player.cart && nearExc();       // not out of a tyre or off a wire
      // what has his attention, and whether it is coming for him
      const gold = site.golden.find((g) => g.state === 'up' && Math.abs(g.position.x - player.x) < 5 && Math.abs(g.position.y - player.y) < 7);
      player.look = shy ? over(shy.x, 5) : gold ? gold.position : exc && Math.abs(exc.x - player.x) < 7 ? over(exc.x, exc.y + 2.4) : null;
      player.scare = site.robots.some((r) => !r.dead && Math.abs(r.x - player.x) < 2.2 && Math.abs(r.y - player.y) < 2)
        || (site.ball && Math.abs(site.ball.ballPos().x - player.x) < 2.4 && player.y < 6);
      if ((fright -= dt) > 0) player.scare = true;
      player.party = !!ending;
      const pipeHere = atPipe();
      learned.run += Math.abs(player.vx) * dt;
      if (player.justJumped) learned.jump = true;
      learned.still = Math.abs(player.vx) > 0.4 || !player.grounded ? 0 : learned.still + dt;
      const lidHere = !toy.out && site.events.map((e) => e.aim).find((a) => a && !a.quiet && a.x > player.x - 1 && a.x - player.x < 8);
      const job = jobAt();
      // stood at the job with the machine left behind: this is where a kid
      // gives up, so the cue points back at the one thing that can do it
      const stuckAt = exc && job && Math.abs(player.x - exc.x) > 4
        && Math.abs(player.x - job.x) < 6 && player.x > exc.x;
      const overExc = () => over(exc.x, exc.y + exc.h + 0.7);
      const point = (what, at) => { pointed = what; cue.set('toss', at); };
      pointed = null;
      if (player.cart?.cue && !player.cart.lit && !cleared) cue.set(player.cart.cue, over(player.x, player.y + 2.1));     // what works it, till he has
      else if (cleared || player.cart) cue.set(null);
      else if (site.events.some((e) => e.tells)) { const { cue: id, x, y } = site.events.find((e) => e.tells).tells; cue.set(id, over(x, y)); }     // …or something here has a word to say
      // something is coming after him: not the moment to read a sign
      else if (site.events.some((e) => e.hush || (e instanceof Drum && (e.state === 'roll' || e.state === 'drop')))) cue.set(null);
      // under the arm of one that is working: the picture must not say "climb
      // in" about the very spot where it is about to land
      else if (near && !exc.tamed && !exc.asleep && !exc.waits && (player.x - exc.x) * exc.face > 0.7) cue.set('wary', overExc());
      else if (near && (job || !exc.tamed)) cue.set('near', overExc());
      else if (pipeHere) cue.set('pipe', over(player.x, player.y + 2.1));
      else if (player.climbing) cue.set('ladder', over(player.x, player.y + 2.1));
      else if (!player.slides && !player.cart && player.grounded && Math.abs(player.slope()) > 0.3 && player.vx * player.slope() <= 0) cue.set('slide', over(player.x, player.y + 2.3));
      else if (site.flag && site.flag.phase >= 2 && !site.flag.raised
          && Math.abs(player.x - site.flag.x) < 12 && !site.events.some((e) => e.signs && e.was)) cue.set('flag', over(site.flag.x, site.flag.y + (site.flag.big ? 5.4 : 4.2)));
      else if (exc && !exc.tamed && !exc.asleep && !exc.waits && Math.abs(player.x - exc.x) < 6) cue.set('wary', overExc());
      else if (shy && player.y > 3) point('friend', over(shy.x, 6.1));
      else if (exc?.asleep && hears() && Math.abs(player.x - exc.x) < 11) point('machine', overExc());
      else if (stuckAt && hears()) point('machine', over(player.x, player.y + 2.4));
      else if (stuckAt) cue.set('fetchBack', overExc());
      else if (lidHere) point(lidHere.what || 'lid', over(lidHere.x, lidHere.y + (lidHere.high || 1.2)));
      else if (second() && nearExc(second().player) && (job || !exc.tamed)) cue.set('near', overExc());
      else if (learned.run < 8 || !learned.jump || learned.still > 7) cue.set('foot');
      else cue.set(null);
      if (near && input.take('action')) { startMount(); audio.mount(); }
      else if (!near && pipeHere && input.take('action')) {
        piping = pipeHere; pipeT = 0; mode = 'piping'; site.level.sendDown(piping.from);
        audio.mount();
        input.take('jump');
      } else if (input.take('action')) throwBall();
      playBall(dt);
    } else if (mode === 'piping') {
      // THE TRIP. He ducks out of sight and reappears at the far mouth —
      // long enough to read as travel, short enough not to take the controls
      // away for a beat that matters. He is out of the world while it runs,
      // so nothing can touch him in transit, which is the whole reason this
      // is a mode rather than a teleport.
      pipeT += dt;
      const k = Math.min(1, pipeT / PIPE_T);
      kid.group.visible = k > 0.5;
      if (k > 0.5) {                       // second half: out at the far end
        player.x = piping.to.c + 0.5;
        player.y = piping.to.cy;
        player.vx = 0; player.vy = 0;
      }
      if (k >= 1) {
        kid.group.visible = true;
        // the far mouth is a mouth too, and would swallow him straight back
        // on the next frame without this
        pipeCool = 0.45;
        piping = null;
        mode = 'foot';
        audio.dismount();
        input.take('action'); input.take('jump');
      }
      cue.set(null);
    } else if (mode === 'mounting') {
      moveT += dt / 0.55;
      cue.set(null);
      exc.update(dt, null);
      exc.seatWorld(to); to.z = 0;
      bezier(Math.min(moveT, 1), v3);
      kid.group.position.copy(v3);
      kid.pose('mount', t);
      if (moveT >= 1) {
        exc.n.seat.add(kid.group);
        // SAT IN IT, not sunk into it. The seat node is where his FEET land,
        // and with the sit clip playing that put his shoulders inside the
        // cowl — the rider "swallowed by the mount" that ART_BRIEF §1.2 says
        // never to allow. A little up and a little toward the camera puts his
        // head and shoulders clear of the machine, which is the whole read:
        // a kid too small for the seat, driving anyway.
        if (exc.perch) kid.group.position.set(0, 0, 0); else kid.group.position.set(0.04, 0.2, 0.16);
        kid.group.rotation.y = 0; kid.turn = 0;
        // drain the way IN or the same press is read again as the way OUT —
        // a player who mashes E would climb in and fall straight back out
        input.take('action'); input.take('jump');
        mode = 'riding';
      }
    } else if (mode === 'riding') {
      const boomWas = exc.n.boom.rotation.z;
      // the flattener has no boom to wrangle — ▲ ▼ do nothing for it, on
      // purpose (DESIGN §8.4: no aiming, no hold), so its own carrier chain
      // never leaves the rest pose main.js pinned it to on mount
      const hasBoom = exc.kind !== 'flattener';
      // Ⓐ DOES THE JOB (owner, 2026-12-27: "up and down digging is still boring
      // and not as clear"). It was ▼, held, which is neither a button nor a dig.
      // Now ◀ ▶ drives and Ⓐ works: one press is one whole bite, one swing, one
      // pull of the pump. Holding it, or ▼ as before, just keeps on going.
      const WORK = { dig: 0.47, fell: 0.47, smash: 0.1, drain: 0.84, pour: 0.84, sling: 1.15, seat: 0.56 }[cue.id];
      if (WORK && input.take('jump')) workT = Math.min(workT + WORK, WORK * 2);
      const works = input.down.down || (!!WORK && input.down.jump) || workT > 0;
      exc.update(dt, {
        drive: input.axis(),
        boomUp: hasBoom && input.down.up,
        boomDown: hasBoom && works,
        swing: works,
      });
      player.x = exc.perch?.x ?? exc.x; player.y = exc.perch?.y ?? exc.y + 1; player.vx = 0; player.vy = 0;
      player.mercyT = Math.max(0, player.mercyT - dt);
      if (god) player.mercyT = 9;   // dev: invincible, see debug.invincible
      // his hands are on the levers, and the levers are what it is really doing
      const did = exc.n.boom.rotation.z - boomWas;
      leverNow += (Math.max(-1, Math.min(1, did * 45)) - leverNow) * Math.min(1, dt * 10);
      Object.assign(kid.at, { lever: leverNow, drive: input.axis() * exc.face, look: null });
      if (exc.perch) { if (input.axis()) kid.setFace(input.axis()); kid.pose('idle', t); } else kid.pose('ride', t);   // he stands, in a basket or on a roof
      kid.shadow.visible = false;
      kid.group.visible = true;
      audio.idleLoad(Math.min(1, Math.abs(exc.vx) / 3.4), true);
      if (Math.abs(exc.n.boom.rotation.z - boomWas) > 0.012) audio.boom();

      let rideHint = 'ride';

      // UP. Below the edge of the cliff the picture says up, above it, it says
      // go on, and going on until the truck can go no further steps him out.
      if (exc.basketX) {
        const d = site.def.lift, near = d && d.c0 - exc.basketX < 3.4, high = d && exc.floor > d.top - 0.02;
        if (input.axis()) exc.drove = (exc.drove || 0) + dt; if (exc.up > 2.5) exc.went = true;
        rideHint = !d || (high && near) ? 'ride' : near ? 'rise' : exc.went && exc.drove > 0.8 ? null : 'basket';
        if (exc.bumped && !exc.knocked) { audio.thunk(); cam.punch(0.3); }
        exc.knocked = exc.bumped; exc.knockT = exc.bumped ? 1.5 : (exc.knockT || 0) - dt;
        if (exc.knockT > 0) rideHint = 'ride';                    // something over him: along, then
        if (!exc.kit?.speed && Math.abs(exc.rising) > 1 && (hydroT -= dt) < 0) { hydroT = 0.26; audio.boom(); }
        exc.pushT = high && near && exc.blocked > 0 && input.axis() > 0 ? exc.pushT + dt : 0;
        
      }

      // SHINE. The picture sits on whoever is asleep and says which way to tip it
      if (exc.lights) {
        const l = exc.lamp(), b = exc.want, d = b ? Math.atan2(b.y - l.y, b.x - l.x) - exc.aim : 0;
        rideHint = !b || b.x - l.x > (exc.reach || 14) ? 'ride' : exc.lights(b.x, b.y) > 0.2 ? null : `${exc.wet ? 'hose' : 'aim'}${d > 0 ? 'Up' : 'Down'}`;
        if (Math.abs(exc.aimV) > 0.5 && (hydroT -= dt) < 0) { hydroT = 0.3; audio.boom(); }
      }

      // THE SMASH: the ball that swung at you unmanned is the ball you swing
      // at the wall. It lands when the arc comes through the bottom and the
      // ball is actually over the brickwork — one strike per swing, so the
      // wall comes down in two read-able beats rather than a blur.
      exc.keep = null;
      if (site.wall && exc.kind === 'crane') {
        const wd = site.def.wall;
        exc.keep = site.wall.cleared ? null : [(wd.c0 + wd.c1) / 2, (wd.c1 - wd.c0) / 2 + 5.1];
        if (!site.wall.cleared) {
          if (exc.striking && exc.driven && !exc.struckThisSwing) {
            exc.ballWorld(buck);
            if (buck.x > wd.c0 - 1.2 && buck.x < wd.c1 + 2.2) {
              exc.struckThisSwing = true;
              site.wall.strike(); exc.gear?.hit(site.wall.cleared, buck.x, buck.y);
              audio.splat();
              cam.punch(site.wall.cleared ? 1.6 : 1.0);
            }
          }
          // SAY "SMASH" ONLY WHERE A SWING LANDS, and "drive" until then. The
          // same for every held job below: a cue that comes up six tiles early
          // is a kid holding the right button and nothing happening.
          const hang = exc.x + exc.face * 4.3;      // where the ball hangs
          rideHint = hang > wd.c0 - 1 && hang < wd.c1 + 2.2 ? 'smash' : 'ride';
        }
      }

      // THE DIG: bucket down, in the dirt, and the bank comes down a row at
      // a time. The bucket digs because it is a bucket (ART_BRIEF §1.2).
      if (site.bank && !site.bank.cleared) {
        const bk = site.def.bank;
        // IN RANGE IS A FACT ABOUT THE MACHINE, NOT ABOUT THE ARM. It used to
        // also require you to have driven the boom below 0.3 yourself — with
        // the same button that digs — so the first thing the game asked a
        // six-year-old for was to solve a control. Park next to the bank and
        // hold the verb; the machine lowers its own arm (excavator.js).
        const near = Math.abs(exc.x - (bk.c0 + bk.c1) / 2) < (bk.c1 - bk.c0) / 2 + 3.2;
        exc.digging = works && near;
        if (exc.arm) exc.keep = [(bk.c0 + bk.c1) / 2, (bk.c1 - bk.c0) / 2 + exc.arm.x + exc.arm.a * 0.86 + exc.arm.b * 0.68 - 0.3];
        exc.mark = { x: exc.face > 0 ? Math.max(bk.c0 + 0.5, exc.x + 2.1) : Math.min(bk.c1 + 0.5, exc.x - 2.1), y: bk.cy0 + site.bank.remaining };
        // THE BANK SAYS IT IS DIGGABLE before you press anything: within
        // reach it lifts and pulses, which is the indicator the owner found
        // missing. A thing you can act on has to look different from a thing
        // you cannot.
        site.bank.arm(near, t);
        if (exc.digging && exc.bit) {
          site.bank.dig(); exc.gear?.bite?.();
          const found = site.buried?.out(site.bank.remaining, -Math.sign(exc.face));
          audio.splat(); if (found) { audio.found(site.bank.dug); magic.burst(found.x, found.y, 26, 0.7); }
          cam.punch(site.bank.cleared ? 1.5 : 0.85);
        }
        if (near) rideHint = 'dig';
      }

      // THE FELLING. The same press as the dig, at the foot of a tree: the grab takes
      // hold of it, the saw goes through, and down it comes (js/world3-events.js).
      const wood = exc.kind === 'skidder' && site.events.find((e) => e.fell);      // …only its own: a long level has another machine
      if (wood) {
        const f = wood.fell, off = (f.x - exc.x) * exc.face, near = off > 0.5 && off < 4.4;
        exc.digging = works && near; exc.sawing = exc.digging;
        exc.mark = { x: f.x - exc.face * 0.35, y: f.y };
        if (exc.digging && (hydroT -= dt) < 0) { hydroT = 0.12; audio._noise(0.12, 0.07, 2600, 3); magic.toot(f.x, 4.7, 3, 0.5); }
        if (exc.digging && exc.bit) { wood.cut = true; audio.splat(); cam.punch(f.big ? 1.2 : 0.8); }
        rideHint = near ? 'fell' : 'ride';
      } else if (!site.bank || site.bank.cleared) exc.digging = exc.sawing = false;      // done is done: it does not go on scooping at the air

      // THE DRAIN (DESIGN §6.6, §8.4): World 2's own verb. Same GESTURE as
      // the dig — park at it and hold ▼ — and deliberately so: §8.4's whole
      // point is that the machines we already have get "easy puzzles… one
      // verb and no new mechanic". What differs is not the input, it is what
      // the level DOES: a bank gets shorter, a trench gets a floor. The
      // reason to drain is that the far lip is somewhere to stand.
      //
      // Reach is measured off the STRAINER, not the machine, because a hose
      // reaches past the wheels — and the trench blocks the machine (`flooded`
      // sets `blocksMachine`), so the pump can never be parked on top of its
      // own job the way the roller sits on the sheet.
      // (…and only the pump's: a long level has another machine in it as well)
      if (exc.kind === 'pump' && site.flooded && !site.flooded.cleared) {
        const fl = site.def.flooded; exc.full = site.flooded.done / site.flooded.passes;
        const tip = exc.bucketWorld(buck).x;
        const near = tip > fl.c0 - 2.2 && tip < fl.c1 + 2.2;
        exc.digging = works && near;
        if (exc.digging) {
          drainT += dt;
          if (drainT >= 0.8) {
            drainT = 0;
            site.flooded.drain(); exc.gear?.gulp?.(site.flooded.cleared); exc.full = site.flooded.done / site.flooded.passes;
            audio.splat();
            cam.punch(site.flooded.cleared ? 1.5 : 0.7);
          }
        } else {
          drainT = 0;
        }
        if (near) rideHint = 'drain';
      }

      // THE HARVEST: the reel does the eating, and at the bin the same press lets the grain go
      const field = site.events.find((e) => e.reap && !e.cleared);
      if (exc.kind === 'combine') { exc.pouring = works && exc.near && !!field; if (field) rideHint = exc.near ? 'pour' : 'ride'; }

      // THE ROAD: a press under the silo fills it, a press at the hole pours a row (js/mixer.js)
      const lane = site.events.find((e) => e.road && !e.cleared);
      if (exc.kind === 'mixer') { exc.pouring = works && !!lane; if (lane) rideHint = exc.near ? 'pour' : exc.full < 0.02 && exc.x > lane.def.silo + 4 ? 'back' : 'ride'; }

      // THE BRIDGE: a press lays a girder in front of it, and he drives out on to it (js/cranetruck.js)
      const span = site.events.find((e) => e.bridge);
      if (exc.kind === 'cranetruck') { exc.press = works && !!span; rideHint = exc.near || 'ride'; }

      // THE HOUSE: a press takes a room off the pile, a press sets it in the frame (js/towercrane.js)
      const home = site.events.find((e) => e.storeys && !e.cleared);
      if (exc.kind === 'towercrane') { exc.press = works && !!home; if (home) rideHint = exc.near || (home.held ? 'carry' : home.at.x < exc.x + 2.6 ? 'back' : 'ride'); }

      // THE BALES: one press takes one up, one press puts it down (js/baler.js)
      const pile = site.events.find((e) => e.stack && !e.cleared);
      if (exc.kind === 'baler') { exc.press = works && !!pile; if (pile) rideHint = exc.near || (pile.held ? 'carry' : pile.at.x < exc.x + 1.4 ? 'back' : 'ride'); }

      // THE GIRDER: the same gesture, the other way round — the bucket
      // takes the load off the stack, and lowers it in at the lip.
      if (site.girder) {
        const g = site.girder, gd = site.def.girder;
        if (g.state === 0) {
          const canSling = works
            && exc.n.boom.rotation.z < 0.3
            && Math.abs(exc.bucketWorld(buck).x - gd.stackX) < 2.6;
          if (canSling) {
            slingT += dt;
            if (slingT >= 0.55) { slingT = 0; g.sling(); exc.carrying = true; audio.clank(); cam.punch(0.5); }
          } else {
            slingT = 0;
          }
          if (canSling || Math.abs(exc.bucketWorld(buck).x - gd.stackX) < 2.4) rideHint = 'sling';
        } else if (g.state === 1) {
          const inWin = exc.x > gd.seat.x0 && exc.x < gd.seat.x1;
          if (inWin && works) {
            slingT += dt;
            // the heaviest thing that happens in the game
            if (slingT >= 0.5) { slingT = 0; g.seat(); exc.carrying = false; audio.thunk(); cam.punch(1.5); }
          } else {
            slingT = 0;
          }
          rideHint = inWin ? 'seat' : 'carry';
        }
      }

      // THE FLATTEN (DESIGN §8.4): no aiming, no hold — the verb is the
      // drive. As long as the drum sits over what is still buckled, dwell
      // time does the job the held ▼ button does for the bank; the moment
      // you drive off it, the clock resets rather than banking progress,
      // so parking half on and half off never quietly finishes a pass.
      if (site.sheet && !site.sheet.cleared) {
        const sh = site.def.sheet;
        const canFlatten = exc.kind === 'flattener'
          && exc.bucketWorld(buck).x > sh.c0 - 1 && buck.x < sh.c1 + 1;
        if (canFlatten) {
          flattenT += dt;
          if (flattenT >= 0.9) { flattenT = 0; site.sheet.flatten(); if (site.sheet.kit) { audio.boing(); audio._noise(0.25, 0.1, 500, 0.6); } else audio.clank(); cam.punch(0.6); }
        } else {
          flattenT = 0;
        }
        if (canFlatten || Math.abs(exc.x - sh.c0) < 6) rideHint = 'flatten';
      }

      // the job is done: say how to get out, over the cab, and only then
      const jobNow = jobAt();
      if (!jobNow && (site.bank || exc.kind === 'skidder' || site.wall || site.sheet || site.flooded || site.girder || exc.lights || exc.kind === 'combine' || exc.kind === 'baler' || exc.kind === 'mixer' || exc.kind === 'cranetruck' || exc.kind === 'towercrane')) {
        // …unless there is still a row of boards in front of him to push over
        const row = site.events.find((e) => e instanceof Dominoes && !e.gone && e.def.x > exc.x && e.def.x < exc.track[1] + 8);
        cue.set(row || span?.over(exc.x) ? 'ride' : 'hop', over(kid.group.getWorldPosition(brow).x, brow.y + 3));   // over his head, not on it
      } else if ((exc.busy && (exc.kind === 'cranetruck' || exc.kind === 'mixer' || exc.lifts)) || (exc.lifts && exc.up < 0.9)) cue.set(null);      // it is at it: nothing to press
      else if (jobNow) cue.set(rideHint, exc.basketX ? over(exc.basketX, exc.floor + 2.3) : jobNow);
      else cue.set('ride');
      // Ⓑ IS THE WAY OUT, AND Ⓐ IS THE HORN. Both used to throw him out of the
      // cab, and Ⓐ is the button a kid presses about anything: he would climb
      // in, press it, and be standing on the ground again.
      if (exc.pushT > 0.12) { exc.pushT = 0; leap(6.5); player.vx = 4.5; cue.set(null); }
      else if (exc.basketX && exc.up > 1.8 && input.take('jump')) { leap(11); cue.set(null); }   // up there, a jump is a jump
      if (mode === 'riding' && input.take('jump')) { audio.horn(); kid.act('horn'); exc.squashV = 0.9; magic.toot(exc.x, exc.y + 2, 12, 1.1); }
      // (a cab that is up a mast comes down first, and then he gets out)
      if (mode === 'riding' && exc.lifts) { if (!exc.busy && input.take('action')) exc.leaving = true; if (exc.leaving) cue.set(null); if (exc.leaving && exc.landed) { startDismount(); audio.dismount(); } }
      else if (mode === 'riding' && input.take('action')) { startDismount(); audio.dismount(); }
    } else if (mode === 'dismounting') {
      moveT += dt / 0.5;
      cue.set(null);
      exc.update(dt, null);
      bezier(Math.min(moveT, 1), v3);
      kid.group.position.copy(v3);
      kid.at.vy = (0.5 - moveT) * 20;
      kid.pose('dismount', t);
      if (moveT >= 1) {
        player.x = to.x; player.y = to.y; player.vx = 0; player.vy = 0;
        input.take('action'); input.take('jump');   // and the same at this edge
        mode = 'foot';
      }
    }
    company(dt); const m = second();

    // ---- the midway gate, and the end of the level ----------------------
    // The checkpoint costs nothing to reach and buys the middle of the level
    // back; the flag builds itself as you come up on it and goes off by
    // being run past. Neither ever stops the player moving.
    for (const c of site.checkpoints) {
      const by = c.update(dt, player.x, player.y) ? lead : m && !c.lit && c.update(0, m.player.x, m.player.y) ? m : null;
      if (!by) continue;
      if (!(site.level.respawn?.x > c.x)) site.level.respawn = { x: c.x, y: c.y };
      audio.bolt(8); banner(tr('checkpoint'), 1000); by.kid.act('fist'); for (const c2 of [lead, m]) c2?.kid.wear?.mend();
    }
    // THE FOREGROUND STANDS ASIDE FOR A CLIMB — AND FOR THE APPROACH TO ONE.
    // Fading only once `player.climbing` was already true meant the fore
    // lane could hide a ladder from someone who had not started climbing it
    // yet, which is backwards: the strip only has to get out of the way
    // once you are BEHIND it, but you have to be able to SEE a ladder to
    // know it is there in the first place. So it also fades while standing
    // within reach of one, not just while on it.
    let nearLadder = false;
    for (const l of site.def.ladders || []) {
      if ([player, m?.player].some((p) => p && Math.abs(p.x - l.c) < 3 && p.y >= l.cy0 - 1 && p.y <= l.cy1 + 2)) {
        nearLadder = true; break;
      }
    }
    // …and for a MACHINE, all the way: from the walk up to it until its job
    // is done. A post across the thing you are being asked to climb into is
    // the first thing a kid cannot read past.
    const jobOn = exc && jobAt() && Math.abs(player.x - exc.x) < 16;
    diorama.fore?.(jobOn ? 0 : player.climbing || m?.player.climbing || nearLadder ? 0.24 : 1);

    if (!REDUCED) site.gate?.update(dt, site.flag?.raised);
    if (site.flag) {
      const ev = site.flag.update(dt, Math.max(mode === 'riding' && exc ? exc.x : player.x, m ? m.player.x : -1e9), REDUCED);
      if (ev === 'phase') audio.clank();
      if (ev === 'raised') audio.music.clear();
      if (ev === 'raised' && real(siteIndex)) save.done(siteIndex);
      // he finished one he made himself: a cheer, and back to the table with it
      if (ev === 'raised' && siteIndex === OWN && aside()) {
        audio.friend(); magic.burst(site.def.flag.x - 2, 9, 70, 1.1); const to = own.ret || { i: back(), x: null };
        curtain = setTimeout(() => { if (siteIndex === OWN && !transitioning) { arrive = to.x; goSite(to.i); } }, 1500);
      } else if (ev === 'raised' && siteIndex === OWN) {
        const k = own.slot - EXTRA_AT; if (k >= 0) save.won(k);
        audio.friend(); banner(k >= 0 ? '★' : tr('ownDone'), 2400);
        for (let k = 0; k < 4; k++) setTimeout(() => magic.burst(site.def.flag.x - 4 + k * 2, 9, 70, 1.1), k * 260);
        curtain = setTimeout(() => { if (siteIndex !== OWN) return; if (k < 0) openMaker(); else if (k + 1 < EXTRAS.length) makerApi.extra(k + 1); else toggleMenu(menuApi); }, 2600);
      }
      // A LEVEL WITH A GATE DOES NOT AUTO-ADVANCE. The flag ends a level and
      // the gate ends a WORLD (DESIGN §4.2), and while three levels existed
      // those were the same moment so nothing distinguished them. With World
      // 2 built, raising World 1's big flag advanced straight to level 4 and
      // the gate — the world's whole curtain — became unreachable. On a gated
      // level the flag raises and you walk out yourself.
      if (ev === 'raised' && !transitioning && nextOf(siteIndex) !== undefined && !site.def.gate) {
        audio.mount();
        runBolts += collected;
        goSite(nextOf(siteIndex));
      }
    }

    // …and the WORLD ends at the gate: Eeri clocks out and walks through it,
    // on foot, because the machine stays on the site. Only the last level of
    // a world carries one, and its big flag has to be up first.
    // (either of them does it, and nobody waits for anybody)
    if (site.def.gate && ((mode === 'foot' && player.x > site.def.gate.x - 0.8) || (m && m.player.x > site.def.gate.x - 0.8))
        && (!site.flag || site.flag.raised) && !cleared) {
      cleared = true;
      audio.mount();
      if (real(siteIndex)) save.done(siteIndex);

      // THE BUILDING (DESIGN §4.3). Twelve levels used to go past with
      // nothing on the site ever getting finished, and the golden bolts were
      // a count that bought nothing. Now the nine hidden across a world ARE
      // the nine parts of the thing this world was working on, and clocking
      // out is where you see what you put up: nine of nine and the roof goes
      // on and the lights come on, four of nine and it stands four-ninths
      // built with the frames showing where the rest would go.
      //
      // It is built INTO THE SCENE at the gate rather than drawn on a card,
      // because a building described in text is a score and a building you
      // walk up to is a building. It is added to `site.group`, so the ordinary
      // room teardown in goSite() disposes it with everything else.
      const put = buildWorldBuilding(worldOf(siteIndex), worldGolden(), 3 * inWorld(siteIndex));
      // INSIDE THE ROOM, not past its end. The camera clamps to the level
      // width, so a building at gate + 7.5 sat in a place the camera is not
      // allowed to look at and rendered half out of frame at the right edge.
      // Three and a half tiles past the gate is where Eeri is standing when
      // he clocks out, and the camera can centre on it.
      put.root.position.set(site.def.gate.x + site.def.gate.lot, site.def.gate.y, -1.1);   // in FRONT of the painted wall (NEAR is −2), which had been hiding it
      put.root.traverse((o) => { if (o.material?.emissive) o.material.emissive.copy(o.material.color).multiplyScalar(worldOf(siteIndex) === 'nightshift' ? 0.45 : 0.12); });
      site.group.add(put.root);
      cam.cut(site.def.gate.mid, site.def.gate.y + 3.4);

      const done = document.createElement('div');
      done.id = 'clear';
      // No scolding at a low count, ever: the card says what you built and
      // how much of it, and the design's rule is that the reward for finding
      // them is seeing more of the thing — never being told off for missing.
      clearTimeout(bannerT); document.getElementById('banner')?.remove();
      done.innerHTML = `<div class="slate"><b>${tr('clockOut')}</b>`
        + `<span class="bits" aria-hidden="true">${Array.from({ length: put.parts }, (_, i) => `<i class="${i < put.got ? 'on' : ''}">✦</i>`).join('')}</span>`
        + `<span>${tr('built')} ${tr(`b${Math.floor(siteIndex / 3)}`)} — ${put.got}/${put.parts}</span>`
        + (put.got === put.parts ? `<span>${tr('builtDone')}</span>` : '') + '</div>';
      document.body.appendChild(done);
      // …and if there is another world behind this one, the curtain is a
      // BEAT rather than an ending: it holds, then the next site loads. Four
      // seconds rather than 2.6 — there is something to look at now.
      if (nextOf(siteIndex) !== undefined) {
        runBolts += collected;
        later(() => goSite(nextOf(siteIndex), true), 4000);
      } else later(() => finale(done), 4000);
    }

    // the hazard: wakes on whoever is near, and takes the ride, not the run
    if (site.ball) {
      const bx = site.ball.ballPos().x, mine = mode === 'riding' && exc ? exc.x : player.x;
      site.ball.update(dt, m && Math.abs(m.player.x - bx) < Math.abs(mine - bx) ? m.player.x : mine, audio, REDUCED);
      if (mode === 'riding') {
        if (player.mercyT <= 0 && site.ball.hits(exc.x, exc.y, exc.hw, exc.h)) {
          startDismount(true); audio.splat(); cam.punch(1.4);
        }
      } else if (mode === 'foot') {
        if (site.ball.hits(player.x, player.y + 0.1, HURT.hw, HURT.h) && player.struck(site.ball.ballPos().x)) {
          audio.splat(); cam.punch(1.2);
        }
      }
      if (m && site.ball.hits(m.player.x, m.player.y + 0.1, HURT.hw, HURT.h) && m.player.struck(site.ball.ballPos().x)) { audio.splat(); shove(1.2, m); }
    }

    // the small stuff. Robots notice, wind up, then lunge — and the cost is
    // the Yoshi rule, exactly as the wrecking ball's is: riding, it takes the
    // RIDE and throws you clear; on foot it is knockback and mercy frames.
    // Nothing here kills. A machine drives straight over one.
    const tread = (r, c) => {
      if (c.player.slide && !r.dead && !(c === lead && mode !== 'foot') && Math.abs(r.x - c.player.x) < r.hw + 0.55 && Math.abs(r.y - c.player.y) < 1.1) { bowl(r, c); return; }
      const p = c.player, hit = (k) => (c === lead ? cam.punch(k) : shove(k, c));
      // the stomp beats the lunge: if he is coming down on it, it does not
      // matter what the robot was about to do. That ordering is what makes
      // jumping AT one feel like the right answer rather than a gamble.
      if (r.stompedBy(p.x, p.y, p.hw, p.vy)) {
        p.bounce(); audio.boing(); hit(0.3); stomps++; c.kid.feel('laugh', 0.7);
      } else if (!r.stompable && r.landedOn(p.x, p.y, p.hw, p.vy)) {
        // the roller is too flat to stand on: it shoves you off instead of
        // dying, and it does not also get to hit you for it
        p.bounce(); r.shrug(); audio.land();
      } else if (r.hits(p.x, p.y + 0.1, HURT.hw, HURT.h)) {
        if (p.struck(r.x)) { audio.splat(); hit(0.9); }
      }
    };
    // sitting down and coming fast: whoever stands there goes over like a skittle
    const bowl = (r, c) => { r.kill(true); audio.stomp(); magic.burst(r.x, r.y + 0.6, 16, 0.6); stomps++; c.kid.feel('laugh', 0.9); if (c === lead) cam.punch(0.35); else shove(0.35, c); };
    const focusX = mode === 'riding' && exc ? exc.x : player.x;
    const focusY = mode === 'riding' && exc ? exc.y + 1 : player.y;
    for (const r of site.robots) {
      // `grounded` is for the bucket, which wakes on a LANDING rather than
      // on proximity — walking past a sleeping one has to stay safe
      // …and of two children it is the nearer one a robot has seen
      const was = !!r.sub; r.sub = !!m && Math.abs(r.x - m.player.x) < Math.abs(r.x - focusX) + (was ? 1 : -1);
      if (was !== r.sub) r.wasAir = false;                // a bucket wakes on a landing: not on it looking at somebody else
      r.update(dt, r.sub ? { x: m.player.x, y: m.player.y, grounded: m.player.grounded } : { x: focusX, y: focusY, grounded: player.grounded }, REDUCED);
      if (r.said) { r.said = false; audio.folk(r.who); }
      if (r.carries && mode === 'foot' && player.carrier === r.deckTop) player.x = site.level.moveX(player.box(), r.dx).x;   // a lift on his back
      if (r.carries && m && m.player.carrier === r.deckTop) m.player.x = site.level.moveX(m.player.box(), r.dx).x;
      if (mode === 'riding') {
        if (r.crush(exc.x, exc.hw)) { audio.splat(); cam.punch(0.5); }
      } else if (mode === 'foot') {
        tread(r, lead);
      }
      if (m) tread(r, m);
    }
    if (site.events.length) {
      const on = mode === 'riding';
      const w = { ...say, player, exc, stage, site, mode, reduced: REDUCED, x: player.x, y: player.y, vx: player.vx, hw: HURT.hw, grounded: player.grounded && mode === 'foot',
        riding: mode !== 'foot', level: site.level, bank: site.bank, audio, magic,
        other: m ? m.player : null, toy: m && !toy.flying && m.toy.flying ? m.toy : toy, movers: [...(mode === 'foot' ? [player.cart ? { x: player.x, y: player.y, vx: player.vx, hw: 1.3, heavy: true } : player] : []), ...(m && !m.player.cart ? [m.player] : []), ...(toy.flying ? [toy] : []), ...(m && m.toy.flying ? [m.toy] : []), ...(exc && (on || exc.coming) ? [{ x: exc.x, y: exc.y, vx: exc.vx, hw: exc.hw, heavy: true }] : [])] };
      flip.update(dt, w);
      weather.update(dt, cam.x ?? player.x, BACK.on || indoors(player.x, player.y), REDUCED);
      goals.update(dt, Math.max(player.x, m ? m.player.x : -1e9), titled || making || transitioning || menuOpen() || padCardOpen() || !!document.getElementById('banner') || !!document.getElementById('clear') || !!document.getElementById('finale'), BACK.on, REDUCED);
      hints.update(dt, [{ x: player.x }, ...(m ? [{ x: m.player.x }] : [])], BACK.on || mode !== 'foot' || !!player.cart || jobOn, REDUCED);
      if (!m) for (const e of site.events) e.update(dt, w);
      else {
        // TWO OF THEM: an event has one update a frame, and is told about whichever child it is for (js/mate.js)
        const q = m.player, wm = { ...w, player: q, other: mode === 'foot' ? player : null, mode: 'foot', riding: false, x: q.x, y: q.y, vx: q.vx, grounded: q.grounded, struck: (x) => q.struck(x) };
        const decks = [lead, m].map((c) => ({ p: c.player, h: c.player.carrier, hx: c.player.carrier?.x, x: c.player.x }));
        for (const e of site.events) e.update(dt, pick(e, lead, m, mode) === m ? wm : w);
        // a raft, a lorry, a basket carries the child it is looking at. This carries the other one
        for (const d of decks) if (d.h && d.p.carrier === d.h && d.p.x === d.x && d.h.x !== d.hx) d.p.x = site.level.moveX(d.p.box(), d.h.x - d.hx).x;
        // a ride has started, or is going past: the other one hops on
        const c = [lead, m].find((o) => o.player.cart && !(o.player.cart instanceof Pillion)), o = c && (c === m ? lead : m);
        if (o && mode === 'foot' && !o.player.cart && Math.abs(o.player.x - c.player.x) < 4 && Math.abs(o.player.y - c.player.y) < 3) { o.player.cart = new Pillion(c, o.player); o.toy.pocket(); }
        if (mode === 'foot') unbury(player, site.level);
        unbury(q, site.level);
      }
    }
    for (const v of site.vents) {
      v.update(dt, REDUCED);
      if (mode === 'riding') {
        if (player.mercyT <= 0 && v.hits(exc.x, exc.y, exc.hw, exc.h)) {
          startDismount(true); audio.splat(); cam.punch(1.2);
        }
      } else if (mode === 'foot' && v.hits(player.x, player.y + 0.1, HURT.hw, HURT.h)) {
        if (player.struck(v.x)) { audio.splat(); cam.punch(0.9); }
      }
      if (m && v.hits(m.player.x, m.player.y + 0.1, HURT.hw, HURT.h) && m.player.struck(v.x)) { audio.splat(); shove(0.9, m); }
    }

    // bolts: spin, bob, collect, pop
    const cab = mode === 'riding' && exc && !exc.basketX;     // in a basket he reaches for himself
    const cx = cab ? exc.x : player.x;
    const cy = cab ? exc.y + 1 : player.y + (mode === 'riding' ? 0.8 : 0.7);
    const cr = cab ? 2.0 : mode === 'riding' ? 1.25 : player.cart ? 1.7 : 0.95;
    const byBall = (o, r) => [lead, m].find((c) => c?.toy.flying && Math.hypot(o.position.x - c.toy.x, o.position.y - c.toy.y - 0.3) < r) || null;   // it picks things up on its way
    /** which of them has got to a thing, if either has */
    const finder = ({ position: o }, pad = 0) => {
      if (Math.abs(o.x - cx) < cr + pad && Math.abs(o.y - cy) < cr + pad) return lead;
      const q = m?.player, far = (q?.cart ? 1.7 : 0.95) + pad; return q && Math.abs(o.x - q.x) < far && Math.abs(o.y - q.y - 0.7) < far ? m : null;
    };
    for (const b of site.bolts) {
      if (b.state === 'gone' || b.netted) continue;
      if (b.state === 'up') {
        b.rotation.y += dt * 2.2;
        if (b.hop > 0) { b.hop -= dt; b.rotation.y += dt * 12; }
        b.position.y = b.baseY + Math.sin(t * 2 + b.phase) * 0.09 + (b.hop > 0 && b.hop < 0.5 ? Math.sin(b.hop * 6.283) * 0.55 : 0);
        const by = finder(b) || byBall(b, 0.6);
        if (by) {
          b.state = 'pop'; b.popT = 0;
          collected++; if (real(siteIndex)) { save.touch(); save.bolts(siteIndex, collected); } save.earn();
          audio.bolt(collected); by.kid.feel('happy', 0.45);
          magic.burst(by.player.x, by.player.y + 1.4, 3, 0.45);
          setCounts();
        }
      } else { // pop
        b.popT += dt / 0.25;
        b.rotation.y += dt * 14;
        b.scale.setScalar(1 + b.popT * 0.8);
        // fade every material in the tree, not just direct children: a live
        // GLB is Group → Object3D → Mesh, so `b.children` alone never
        // reaches the mesh and the bolt would pop without fading
        b.traverse((o) => { if (o.isMesh) o.material.opacity = 1 - b.popT; });
        if (b.popT >= 1) { b.state = 'gone'; b.visible = false; }
      }
    }

    // …the world's blueprint, if this room is the one carrying it
    if (site.blueprint && site.blueprint.state !== 'gone') {
      const bp = site.blueprint;
      if (bp.state === 'up') {
        bp.rotation.y += dt * 1.1;
        bp.position.y = bp.baseY + Math.sin(t * 1.4) * 0.16;
        const by = finder(bp, 0.3);
        if (by) {
          bp.state = 'pop'; bp.popT = 0;
          save.plan(worldOf(siteIndex)); blueprints = save.plans();
          audio.thunk(); cam.punch(0.9); by.kid.act('treasure');
          banner(tr('blueprint'), 1400);
          setCounts();
        }
      } else {
        bp.popT += dt / 0.45;
        bp.rotation.y += dt * 7;
        bp.scale.setScalar(1 + bp.popT * 0.8);
        bp.traverse((o) => { if (o.isMesh) o.material.opacity = 1 - bp.popT; });
        if (bp.popT >= 1) { bp.state = 'gone'; bp.visible = false; }
      }
    }

    // …and the three hidden ones. The same loop with its own count and its
    // own noise, because finding one is the only thing in this game that is
    // meant to feel like a discovery rather than a pickup.
    for (const g of site.golden) {
      if (g.state === 'gone') continue;
      if (g.state === 'up') {
        g.rotation.y = Math.sin(t * 1.9 + g.phase) * 0.7;   // never edge on: the star IS the message
        g.position.y = g.baseY + Math.sin(t * 1.6 + g.phase) * 0.14;
        const by = finder(g, 0.2) || byBall(g, 0.8);
        if (by) {
          g.state = 'pop'; g.popT = 0;
          if (!g.had) { goldenGot++; if (real(siteIndex)) save.gold(siteIndex, site.golden.indexOf(g)); }
          magic.burst(by.player.x, by.player.y + 1.6, 90, 1.1);
          audio.gold(); cam.punch(0.7); by.kid.act('treasure');
          setCounts();
          banner(`${tr('goldBolt')}  ✦ ${goldenGot}/${site.def.golden.length}`, 1200);
        }
      } else {
        g.popT += dt / 0.4;
        g.rotation.y += dt * 9;
        g.scale.setScalar(1 + g.popT * 0.9);
        // TRAVERSE, do not walk `children`. The code-drawn golden was a Group
        // with exactly two Mesh children, so indexing straight into them
        // worked; a GLB's root is a Group of Groups and `ch.material` is
        // undefined, which threw the moment a golden bolt was collected. The
        // ordinary bolts twenty lines up already do it this way — same shape
        // of assumption as the checkpoint lamp, and the same fix.
        g.traverse((o) => { if (o.isMesh) o.material.opacity = 1 - g.popT; });
        if (g.popT >= 1) { g.state = 'gone'; g.visible = false; }
      }
    }
    }

    const focusAt = mode === 'riding' && exc ? exc.x : player.x;
    // the cast's lamp rides with him — set from his GROUP, not from
    // `player`, so it follows him into the cab as well as along the floor
    for (const [k, q] of cast.entries()) if (lampOn && (!k || A?.on)) {
      q.kid.group.getWorldPosition(v3); q.lamp.visible = true; q.lamp.position.set(v3.x, v3.y + castLampY, k ? 1.12 : 1.1);      // (in a cab he is in the seat's space, and his lamp used to stay behind)
    }

    // the particles are decoration too, and they are stepped whatever the
    // mode is: a machine settling while you are on foot beside it is exactly
    // the beat rung 4 is asking for
    site.level.stepTubes(dt, REDUCED);
    if (!REDUCED) { fx.update(dt); fxView.sync(); }

    // the background machine is decoration — reduced motion stills it
    if (!REDUCED) bg.auto(dt);
    diorama.update(dt, mode === 'riding' ? kid.group.getWorldPosition(aloft) : player, breeze);          // the crane traverses, the depot's beam sweeps…
    // …and once per room, the one authored moment behind it gets a small
    // punch as you walk into its window — never in reduced motion, same
    // rule as every other camera reaction in this file.
    if (!momentSeen && !REDUCED && diorama.moment
      && Math.abs(player.x - diorama.moment.x) <= diorama.moment.radius) {
      momentSeen = true;
      cam.punch(0.45);
    }
    if (mode !== 'riding') audio.idleLoad(0);
    // the hoists run in EVERY mode — a lift that stopped while you were in a
    // cab would be a lift whose cycle you could not read from the cab
    for (const h of site.hoists) h.update(dt, REDUCED);
    // the plank runs in every mode too, for the same reason: it must not
    // silently settle to a different tilt than the one you left it at
    // while you were off riding something else.
    const also = second();
    for (const p of site.planks) { const on = (c) => p.overlaps(c.x, c.hw), who = also && !on(player) && on(also.player) ? also.player : player; p.update(dt, who.x, who.hw, REDUCED); }
    friends.update(dt, focusAt); life.update(dt, { x: focusAt, y: mode === 'riding' && exc ? exc.y : player.y }, cam.aimX);
    { const cs = both(); pals.update(dt, cs, { audio, magic, busy: !!ending || !!player.cart });
      // standing about for a bit: the camera comes in to see what they are up to, and is back out as soon as anybody goes anywhere
      cam.still = mode === 'foot' && !ending && !site.testing && cs.every((c) => Pals.free(c)) && (cs.length < 2 || Math.abs(cs[0].player.x - cs[1].player.x) < 5) ? cam.still + dt : 0; }
    site.nap?.update(dt, player.x); if (exc) { const m = also?.player, who = m && Math.abs(m.x - exc.x) < Math.abs(player.x - exc.x) ? m : player; exc.mood?.update(dt, who, mode === 'riding' || mode === 'mounting', jobAt()); }
    site.bank?.update(dt); site.buried?.update(dt, !!site.bank?.armed && mode === 'riding', REDUCED);
    site.wall?.update(dt);
    site.sheet?.update(dt);
    if (exc) site.girder?.update(dt, exc);

    // camera: the director picks the room's framing, the mode leans it, and
    // heavy events kick the dolly (js/camera.js)
    const focus = cleared && site.def.gate ? { x: site.def.gate.mid, y: site.def.gate.y + 1 } : (mode === 'riding' || mode === 'mounting') && exc && !exc.basketX ? exc : player;
    const face = mode === 'riding' && exc ? exc.face : kid.face;
    cam.also = also && !cleared ? also.player : null;
    cam.update(dt, focus, face, mode, site.level.w + (cleared ? (camera.aspect > 1 ? 7 : 2) : 0), camera.aspect, FOV);
    camera.updateMatrixWorld();
    stage.update(dt, cam.aimX); diorama.look(cam.aimX, REDUCED ? 0 : dt); bgStand.position.x = (cam.aimX - 24) * FOLLOW.far;
    // paper in the air for the two things worth cheering: it woke, and the
    // job is done. Watched from here, so no machine and no job has to know.
    const naps = !!exc?.asleep, jobs = site.def.name + half2() + (jobAt() ? 1 : 0);
    if (wasNapping === exc && exc && !naps) { magic.burst(exc.x + 0.5, exc.y + 3, 70, 0.8); }
    if (hadJob === site.def.name + half2() + 1 && jobs === site.def.name + half2() + 0) { magic.burst((exc?.x ?? player.x) + 3.5, 6, 120, 1.2); kid.act('fist'); }
    wasNapping = naps ? exc : null; hadJob = jobs;
    site.board?.done(!jobAt());
    if (!REDUCED) site.flooded?.update(performance.now() / 1000);
    if (!REDUCED) for (const f of site.level.live || []) f(performance.now() / 1000);
    magical.update(dt, cam.aimX, player.y, player.grounded || player.climbing); breeze.update(dt, cam.aimX, player); works.update(dt, player, cam.aimX, breeze); magic.update(dt, camera, cam.aimX, stage.high);
    doodles.update(magic.lift || 0);
    cue.place(camera, stageBox(), v3, mode === 'foot' && !player.climbing ? player : null);

    upClose(dt); near.render(renderer, scene, camera, site && [site.group, site.level.solid]);
  });
}

boot().catch((e) => {
  console.error(e);
  const at = document.getElementById('boot'); if (at) at.textContent = 'EERI — failed to start: ' + e.message;
});
