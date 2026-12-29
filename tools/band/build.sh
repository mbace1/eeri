#!/bin/bash
# Plays the tunes and the sound effects into assets/audio. Needs python with numpy, scipy and soundfile, ffmpeg, and
# LIB=<a clone of github.com/sgossner/VSCO-2-CE>/ (CC0).
set -e; cd "$(dirname "$0")"; mkdir -p out enc; python3 tunes.py clear; for n in site pipes farm forest night yard title; do python3 stems.py $n; done; python3 kit.py; python3 enc.py
