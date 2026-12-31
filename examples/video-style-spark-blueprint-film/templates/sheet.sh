#!/bin/sh
# sheet.sh OUT.jpg COLS T... : contact sheet of stills
out=$1; cols=$2; shift 2; d=$(mktemp -d); cd "$(dirname "$0")" && python3 render.py stills "$d" --times "$@" && ffmpeg -v error -y -pattern_type glob -i "$d/*.png" -vf "scale=${SW:-900}:-1,tile=${cols}x$(( ($# + cols - 1) / cols )):padding=6" -frames:v 1 "$out"; rm -rf "$d"
