#!/bin/sh
# Turn the two recordings into frames, and add the typing speeds that music.py needs. Usage: sh frames.sh
set -eu
mkdir -p cap
ffmpeg -v error -y -i raw/1.mkv -vf "setpts=PTS-STARTPTS,fps=30" -q:v 3 cap/a%05d.jpg
ffmpeg -v error -y -i raw/2.mkv -vf "setpts=PTS-STARTPTS,trim=10:40,fps=30" -q:v 3 cap/b%05d.jpg
python3 - <<'P'
import json
r = json.load(open('rec.json'))
speeds = iter([(42, .038), (2, .16), (5, .09), (5, .09), (36, .024)])  # letters and delay of each typ() call in rec.py
for e in r['ev']:
    if e[2] == 'type' and len(e) == 5:
        e += next(speeds)
json.dump(r, open('rec.json', 'w'))
P
