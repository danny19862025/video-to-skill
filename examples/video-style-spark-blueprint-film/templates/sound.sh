#!/bin/sh
# sound.sh OUT.wav : meta, synthesis, then master to -14 LUFS
cd "$(dirname "$0")" && python3 render.py meta meta.json && python3 audio.py meta.json raw.wav --vo vo.wav && python3 master.py raw.wav "$1" && rm raw.wav
