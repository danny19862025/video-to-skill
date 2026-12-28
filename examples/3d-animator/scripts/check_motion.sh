#!/usr/bin/env bash
# Motion check for a rendered video: static-frame %, mean motion (YDIF), hard cuts per 10 s.
# Targets (measured on top-performing reels): static < 10%, YDIF >= ~2, cuts ~0.7 per 10 s.
#   bash check_motion.sh out.mp4
set -euo pipefail
F="${1:?usage: check_motion.sh video.mp4}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
CUTS=$(ffmpeg -v error -i "$F" -vf "select='gt(scene,0.3)',metadata=print:file=-" -an -f null - 2>/dev/null | grep -c pts_time || true)
ffmpeg -v error -i "$F" -vf "signalstats,metadata=print:key=lavfi.signalstats.YDIF:file=-" -an -f null - 2>/dev/null \
 | python3 -c "
import sys,re
v=[float(x) for x in re.findall(r'YDIF=([\d.]+)',sys.stdin.read())]
dur=float('$DUR'); cuts=int('$CUTS')
st=100*sum(x<0.6 for x in v)/len(v)
print(f'duration {dur:.1f}s | static frames {st:.1f}% (target <10) | mean YDIF {sum(v)/len(v):.2f} | hard cuts {cuts} = {10*cuts/dur:.2f}/10s (target ~0.7)')
bad=[f'{s}s' for s in range(int(dur)+1) if sum(x<0.6 for x in v[s*30:(s+1)*30])>15]
print('mostly-static seconds:', ', '.join(bad) or 'none')"
