# The trailer

Filmed from the running game, never drawn. Change the game, run it again.

    export NODE_PATH=$(npm root -g)              # needs playwright, and ffmpeg
    node art-src/trailer/film.cjs OUT 480 night  # one shot, small, to look at
    node art-src/trailer/film.cjs OUT            # all nine, 1920 wide
    node art-src/trailer/cut.cjs OUT eeri.mp4    # captions, music, edit

`film.cjs` steps the game's clock by hand, so slow machines still film even
motion, and writes down every sound the game asked for. `cut.cjs` plays those
back through `js/audio.js` under a small tune at 120 to the minute; the digging
starts at 10 s and the title at 25 s, both on the beat, so keep those two times
if you change a shot's length.

The story, in order: small kid, big sleeping digger, *shhh*, toot, dig, slurp,
build, even at night, lights on, EERI.

Films and frames stay out of the repo.
