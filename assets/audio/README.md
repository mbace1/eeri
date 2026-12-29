# `assets/audio/` — the band and the toy box

**The audio direction changed on purpose** (owner, 2026-12-29: music and sounds may be recordings). Until v22.5 this
folder was empty and a test kept it that way.

- One tune for each world and one for the title, in parts that are the same length and loop together:
  `*-bed` (piano, bass, drums), `*-lead1`, `2`, `3` (the melody, arranged for each of the world's three levels),
  `*-drive` (comes in while he is driving) and `*-sneak` (a robot is near). `js/music.js` mixes them.
- `clear.mp3`: the end of a level.
- `kit.mp3`: every sound effect in one file. `js/audio-kit.js` says where each one starts.

**The tunes are our own.** They are written as notes in `tools/band/tunes.py`, and so are the sound effects
(`tools/band/kit.py`). A small sampler plays them with single notes from the
**VS Chamber Orchestra: Community Edition** (Versilian Studios, recorded by Sam Gossner and Simon Dalzell),
which is **CC0 1.0**: free for anything, no credit needed. We say thank you anyway.

To change a tune: get that library, edit the notes, run `tools/band/build.sh`, bump the `?v=` token.
Do not add recordings from anywhere else without a licence note here.

Every file starts with a click at 0.05 s. The player looks for it, to find out how far a browser's decoder has moved
everything, and never plays it.
