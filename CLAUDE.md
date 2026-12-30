# Working rules — Eeri

> **START HERE IF YOU ARE A NEW SESSION: read `SESSION_HANDOFF.md` first.**
> Its current shipping plan and implementation section supersede the preserved
> September historical handoff. Read the current source/test/deploy status;
> never infer completion from the old version numbers or test counts.
> `godot/tools/export-levels.mjs` still has an explicit field allow-list, so
> new content must be represented there and in `scripts/level_data.gd`.

Read this before every session. These rules outrank convenience, speed, and
your own judgment about what would be tidier. If a rule blocks you, stop and
ask — do not route around it.

A Mario 3 / Yoshi's Crafted World-shaped platformer for a six-year-old: Eeri
on a Tonka x Cat worksite he can run, jump, stomp and climb across, boarding
machines for short authored rides. Split out of the Suds-Jack monorepo on
2026-08-23 with its full history intact (`git-filter-repo`, same method used
for `mbace1/piritori-eden` on 2026-08-21).

**This repo carries two builds, and as of 2026-08-27 BOTH ARE LIVE WORK —
but in an ORDER: the browser build leads and Godot follows it.**
The browser build (`index.html`, `js/`, `assets/`) is the finished game — all
twelve levels across four worlds — and is the **phone build, played portrait
with the drawn touch pad**. `godot/` is the port, and is the **tablet build,
played landscape on an M2 iPad with a DualSense**.

**This supersedes the 2026-08-24 direction** that the browser build was
"frozen, not dead… do not start co-developing features in both". That rule
existed to stop two lineages drifting, which this repo has already suffered
three times. It is replaced rather than ignored, because the situation that
justified it changed: **the Godot build cannot render on the owner's phone**
(Pixel 10, PowerVR D-Series — `EERI_GODOT_HANDOFF.md` §14 records the
thirty-nine builds that established this, and it is almost certainly an
engine/driver bug, see godotengine/godot#121005). A frozen browser build is
not a yardstick when it is the only thing that runs on a phone.

Godot is still the future. It is now the future of the TABLET first, and of
everything once the renderer question is settled.

### The order of work: JS FIRST, GODOT FOLLOWS

**Owner direction, 2026-08-27.** The browser build is the **upstream**. New
gameplay, new levels, new mechanics are developed there first and the version
number keeps climbing past v15.37. The Godot build then **follows** it, and
its own work is the part the browser build cannot do: **landscape framing and
controller feel**.

So neither build is frozen, but they are not equal partners either:

- **js/ leads.** It is where a feature is designed, played and proved.
- **godot/ follows.** It ports what landed, then finesses for tablet —
  landscape composition, DualSense handling, 3D presentation.
- A feature does NOT get designed twice. If it is new, it goes to js/ first,
  even when the Godot build is the one being looked at that week.

This is what keeps the two from becoming two games. The old fear was drift
between co-developed features; the answer is not to freeze one build but to
give them an ORDER.

### The rule that carries it, and it is what keeps the lineages safe

**CONTENT IS AUTHORED ONCE AND FLOWS. CODE IS NOT SHARED.**

Every content pipeline already runs one way, JS → Godot, generated rather
than copied — so a level, a string or a painting cannot drift by
construction:

| authored in | reaches Godot via |
|---|---|
| `js/rooms.js` (the twelve rooms) | `godot/tools/export-levels.mjs` |
| `js/scenery.js` + `js/artprops.js` (all placed art) | `godot/tools/export-scenery.mjs` |
| `js/lang.js` (fi / en / ja) | `godot/tools/export-locale.mjs` |
| `js/glyphs.js` | `godot/tools/export-glyphs.mjs` |
| `js/audio.js` | `godot/tools/export-audio.mjs` |
| `js/palette.js` + `js/ground.js` (every colour, and the ground's per-world tint) | `godot/tools/export-palette.mjs` |
| `assets/**` | `godot/tools/sync-data.mjs` |

So:

- **Level design, art, translations and audio** — author in the JS/assets
  source. Both builds get it. Never hand-edit `godot/data/`; it is generated
  and git-ignored.
- **Browser build** — bug fixes and PORTRAIT/touch polish. It is the shipping
  game and the one a six-year-old actually plays today.
- **Godot build** — the port, 3D, and LANDSCAPE/controller work.
- **THE HARD LINE: never implement the same gameplay feature twice.** If
  something new is needed in both, it goes into the shared JS source so the
  Godot side inherits it. Two implementations of one verb is exactly the
  drift the old rule was protecting against, and it is the only thing here
  that can still cause it.

What this costs, stated plainly: two sets of gates stay green (6 browser, 18
Godot), and the browser build is no longer a frozen reference for parity
comparisons. Both are acceptable; a second divergent implementation of the
same mechanic is not.

---

## 1. One part per prompt

Do the one thing asked. Not the thing asked plus the refactor you noticed,
not the adjacent file that looked wrong, not the "while I was in there."

If you spot something else worth doing, name it in your summary rather than
acting on it.

**Commit after each step.** Small, single-purpose commits with a message
that says what changed in plain language.

---

## 2. No new dependencies

Do not add Godot addons, plugins, GDExtensions, npm packages or CDN imports.
The engine, the JS test scripts and a handful of Node tools are the whole
toolchain and that is deliberate — the browser build has run this way for
37 versions without a build step, and the Godot port starts the same way.

If you believe a dependency is genuinely required, stop and ask before
writing any code.

**The one exception, taken 2026-08-24:** `@gltf-transform/cli`, installed
globally and used by `godot/tools/sync-data.mjs` to dequantize models Godot
cannot otherwise import. It is a *restoration* — `art-src/tools/compress-
models.mjs` already documents and shells out to the same tool — it runs only
at sync time, and it never ships with either build. Same shape as Piritori's
`fontTools`.

---

## 3. Lanes — who owns which files

Carried over from the browser build's own convention (it predates the split
and nothing about the split changes it):

| Lane | Owns |
|---|---|
| **Art** | `assets/**`, `art-src/**`, `js/craft.js`, `js/layers.js` paintings, `PAL` colour values, `ASSET_PLAN.md`, `ART_BRIEF.md` |
| **Design/Level** | `js/rooms.js`, `js/parts.js`, `js/level.js`, `js/kid.js`, `js/acting.js`, `js/input.js`, `js/robots.js`, `js/events.js`, `js/flag.js`, `test/**`, `DESIGN.md` |
| **Engine (Godot)** | `godot/autoload/`, `godot/scenes/` logic, `godot/tools/`, `godot/tests/` |
| **Shared — coordinate first** | `js/main.js`, `js/assets.js`, `js/palette.js` (structure), `assets/manifest.json`, `index.html`, `godot/project.godot` |

`godot/scenes/` art (the diorama, materials) is Art's; the state machine
behind it is Engine's — same split the browser build draws between
`js/layers.js` (Art) and `js/main.js` (Shared).

If a task needs another lane, finish yours and name the handoff. Do not
reach across.

---

## 4. Canon, in authority order

1. Direct instruction in this session
2. `PHASING.md` — current phase, its exit gates, and the tool-reality table.
   **Newest owner direction; wins where it disagrees with anything below.**
3. `DESIGN.md` — what the game does, esp. §4 (level shape, locked counts) and
   §8 (the ordered plan)
4. `ART_BRIEF.md` — the look: Crafted World 80 / Tropical Freeze 20
5. `ART_PIPELINE.md` + `ART_TARGET.md` — the method and the quality bar.
   **Vendored copies** (see the note at the top of each) — the canonical
   originals are shared with Kindling and live in the old Suds-Jack monorepo;
   re-sync by hand if the method changes there.
6. `assets/README.md` + `assets/manifest.json` — the seam
7. `EERI_GODOT_HANDOFF.md` — Godot-specific coordination; creates no new
   canon of its own
8. `VERSIONS.md` — what shipped, and the traps

Newer owner direction beats older docs. If two canon docs disagree, say so
and ask — do not pick one silently.

---

## 5. Debug affordances are features

When adding a system, add the means to test it in the same step:

- URL params for state in the browser build (it already has `?skip` for the
  intro and `#eeri-W-L` level addressing — extend this pattern, don't
  replace it)
- A way to jump straight to a level/state in the Godot port once it has
  levels to jump to
- Never require a console, a keyboard, or a desktop browser to verify
  something works — this game is played on a phone or tablet by a
  six-year-old, and needs to be *testable* the same way

---

## 6. Never touch

- Git history — no rebase, no force push, no amend of pushed commits
- `main` directly for Eeri-only experiments — branch, per
  `EERI_GODOT_HANDOFF.md` §11's account of three separate accidental forks
  this exact project has already produced
- `.godot/` and `godot/data/` — both git-ignored and regenerated
  (`node godot/tools/sync-data.mjs`); never hand-edit or commit either

---

## 7. When stuck

Two failed attempts at the same problem means stop. Do not try a third
angle, do not add a dependency, do not rewrite the surrounding system.

Report: what you tried, what happened, what you think is actually wrong.
The `KHR_mesh_quantization` failure (`EERI_GODOT_HANDOFF.md` §3) is the
worked example: named and measured before it was fixed, which is why the fix
was three lines of tooling rather than a re-export that would have quietly
changed canon art.

---

## 8. The gates

**Browser build** (unchanged from the monorepo; still the comparison
source):

Paths moved up one level in the split — anything copied from the old
monorepo saying `eeri/test/...` means `test/...` here, run from the repo root:

```sh
node test/rooms.mjs                                 # the room prover
node test/fx-smoke.mjs                              # the FX spec, pool, inference
node test/dev-menu.mjs                              # the dev pack's contract
NODE_PATH=$(npm root -g) node test/smoke.cjs        # the game
NODE_PATH=$(npm root -g) node test/body.cjs         # his size, hands and feet
NODE_PATH=$(npm root -g) node test/playthrough.cjs  # a bot finishes every level
NODE_PATH=$(npm root -g) node test/readable.cjs     # World 1, for a kid who can almost read
NODE_PATH=$(npm root -g) node test/clockout.cjs     # a WORLD plays to clock-out (Gate C)
NODE_PATH=$(npm root -g) node test/distance.cjs     # ten sheets in every world, each at its own pace
NODE_PATH=$(npm root -g) node test/life.cjs         # small animals, the farm's five workers, the six gates
NODE_PATH=$(npm root -g) node test/farm-toys.cjs    # hay, the tyre swing, the well, the sawmill, the seesaw, the hay lift, the hot-air balloon (hay|swing|well|mill|seesaw|lift|balloon)
NODE_PATH=$(npm root -g) node test/bath.cjs         # the Pipes: mud, the car wash, the soap bubble, the sprinkler and the mill (mud|bubble|scenery)
NODE_PATH=$(npm root -g) node test/harbour.cjs      # the harbour in 2-2: the boat, the horn, the lock and the waterfall (trip|wait|swim)
NODE_PATH=$(npm root -g) node test/whale.cjs        # the whale in 2-1 and 2-3: over on her back, thrown up, out of the water, and with Ade (trip|swim|two)
NODE_PATH=$(npm root -g) node test/night.cjs        # a night out in 5-1, 5-2 and 5-3: the lanterns, the clock, the moon and the kiosk (lanterns|clock|moon|kiosk)
NODE_PATH=$(npm root -g) node test/treetop.cjs      # the village up in the trees at the end of 4-1 (mushrooms|pail|climb|bridge|seed|hut)
NODE_PATH=$(npm root -g) node test/costume.cjs      # the prize machine, the costumes, the bumps they take, the dressing-up row (machine|bumps|menu|ade|old)
NODE_PATH=$(npm root -g) node test/foes.cjs         # the craft box gang: the pile, the snapper, the cloud, whoever throws, and all of them in every level (pile|snap|puff|throw|all|ade)
NODE_PATH=$(npm root -g) node test/diorama.cjs      # the set is alive: wind, what works behind him, what hangs, who looks over the front hills (wind|works|front|all)
NODE_PATH=$(npm root -g) node test/mood.cjs         # what a machine is like: wakes, leans, dips, jumps, is pleased, looks after him (all|ball|still)
NODE_PATH=$(npm root -g) node test/marble.cjs       # the marble run: the first one, and the six other kinds of it (play|pass|ball|still|kinds|kindsmore)
NODE_PATH=$(npm root -g) node test/domino.cjs       # the rows that fall over: every kind, from both ends, from the wire, and Ade (kinds|kindsmore|wire|two)
NODE_PATH=$(npm root -g) node test/carkinds.cjs     # the cars that are another kind of car: what jump does in each, a second go, and Ade (tub|hens|rocket|ghosts|stomp|two)
NODE_PATH=$(npm root -g) node test/liftkinds.cjs    # the cherry pickers that are another kind of lift: up and out, half way, a second go, and Ade (plain|fruit|squeeze|balloon|two)
NODE_PATH=$(npm root -g) node test/workkinds.cjs    # the diggers, wrecking balls and pumps that are another kind: the job, what is left, and Ade (plain|magnet|leaves|duck|pins|fish|cone|two)
NODE_PATH=$(npm root -g) node test/nightkinds.cjs   # the loaders, light trucks, things to land on and strings of lights that are another kind (loader|lamp|strings|lights)
NODE_PATH=$(npm root -g) node test/farmkinds.cjs   # who takes the place of the hens, sheep, hay and dog in 3-2 and 3-3 (flock|backs|springs|pals)
NODE_PATH=$(npm root -g) node test/bathkinds.cjs   # World 1's and the Pipes' other kinds, and 3-3's bubble cannon (pools|spray|lifts|sea|rides|tubes|dough|tyre|soap)
NODE_PATH=$(npm root -g) node test/woodkinds.cjs   # the forest's other kinds (tulips|caterpillar|frog|mole|mallet|blossom|toadstools|acorn)
NODE_PATH=$(npm root -g) node test/laterkinds.cjs  # the night's, the farm's and the yard's other kinds (bell|icecream|presents|wheel|bed|cheese|nest|sunflowers|gumballs|pumpkin|honey|ostrich|gravel)
NODE_PATH=$(npm root -g) node test/stars.cjs       # the star runs, all eighteen climbed for real, and Ade (0..17|rules|two)
NODE_PATH=$(npm root -g) node test/secret.cjs      # the hidden rooms: the door, the map, all twelve pictures (door|shut|map|0..5)
NODE_PATH=$(npm root -g) node test/popcorn.cjs      # the popcorn machine in 3-1 and 3-2: filling, falling in first, and with Ade (trip|fall|two)
NODE_PATH=$(npm root -g) node test/flume.cjs        # the log ride in 4-1 and 4-3: up, over, the splash, out, again, and with Ade (trip|two)
NODE_PATH=$(npm root -g) node test/fireworks.cjs    # the fireworks in 5-1 and 5-3: walking by, one after another, all at once, and Ade (trip|two)
NODE_PATH=$(npm root -g) node test/blast.cjs        # the old block in the yard: walking by, three jumps, the count, the stair that is left, and Ade (trip|two)
NODE_PATH=$(npm root -g) node test/row.cjs          # the row on the second calm hill: eight notes there, eight back, quiet again, and Ade (run|two)
NODE_PATH=$(npm root -g) node test/girders.cjs      # the crane truck: the bridge it builds, and every kind of it (yard|kinds)
node test/repeats.mjs                               # THE SECOND TIME, ONLY A VARIATION: no event or machine comes back unchanged (list)
NODE_PATH=$(npm root -g) node test/long.cjs         # a level of two halves: which machine listens, waking, driving and leaving both (0 … 17)
NODE_PATH=$(npm root -g) node test/sound.cjs        # the band and the toy box: tunes, arrangements, parts that come and go, switches, no files (band|worlds|kit|menu|none|resting)
NODE_PATH=$(npm root -g) node test/face.cjs         # the children's faces, and what they do about each other (moods|eyes|pair|still)
NODE_PATH=$(npm root -g) node test/flip.cjs         # the other side of the set: the turntable, left and right, the puppies, their mother (turn|pups|all|ade|leave)
NODE_PATH=$(npm root -g) node test/raise.cjs        # the house he nails together in 1-1, and the girders in 1-2 (nails|build|ball|tip|crane|under)
```

`playthrough.cjs` and `clockout.cjs` ask different questions and neither
covers the other. The playthrough jumps to each of the twelve levels in
turn and proves each is finishable; `clockout.cjs` calls `goSite` **once**
and then makes the game carry a whole world by itself — three levels, the
golden bolts banking between them, out through the gate at the end. That is
PHASING §3's **Gate C**, and it is also the only thing guarding the rule
that a gated level does not auto-advance, which this project has already
shipped broken once. Both drive the same bot, which lives in
`test/bot.cjs` so that there is one copy of it.

**Godot port:**

```sh
node godot/tools/verify.mjs                 # seven drift checks + every test scene
EERI_EDITOR_SMOKE=1 "$GODOT" --headless --editor --path godot  # real dock commands
```

The verifier records source commit/tree, dirty state, engine and full outputs
in ignored `build/verification.json`. Generate data and install the existing
dev tools first as described in `godot/README.md`. The editor smoke owns and
removes its fixture. Godot may rewrite `project.godot` formatting/features when
opening the editor with a different engine; review and exclude such automatic
changes unless an engine migration is the task.

`NODE_PATH` is how `sync-data.mjs` finds the global `gltf-transform` without
shelling out. To re-test the glTF import honestly, delete **both** `.godot/`
and `data/` first — stale `.import` sidecars once hid three of seven failures.

Set `$GODOT` to the console executable. The current integration was checked
on 4.6.3; old 4.7.2 references are historical, not a compatibility claim.
Keep the browser comparison gates; runtime gameplay tests now exist in Godot.
