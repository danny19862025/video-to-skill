"""master.py in.wav out.wav   fixed gain to -14 LUFS, then a -1.5 dB limiter"""
import re, subprocess, sys

FILTERS = "volume={:.2f}dB,aresample=192000,alimiter=limit=0.8:level=false:attack=3:release=60,aresample=48000"


def measure(path):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    end = log[log.rindex("Summary"):]
    return float(re.search(r"I:\s+(\S+)", end)[1]), float(re.search(r"Peak:\s+(\S+)", end)[1])


def render(gain):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-af", FILTERS.format(gain), "-c:a", "pcm_s16le", sys.argv[2]], check=True)
    return measure(sys.argv[2])


gain = -14 - measure(sys.argv[1])[0]
loudness, peak = render(gain)
if loudness < -14.4:
    loudness, peak = render(gain - 14 - loudness)
print(f"{sys.argv[2]}: {loudness} LUFS, peak {peak} dBTP")
