#!/bin/sh
# Join the rendered segments with the soundtrack. Usage: sh assemble.sh output.mp4
set -eu
ffmpeg -v error -y -f concat -i segs.txt -i music.wav -af loudnorm=I=-15:TP=-1.5,aresample=48000,alimiter=limit=0.75:level=false \
  -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$1"
