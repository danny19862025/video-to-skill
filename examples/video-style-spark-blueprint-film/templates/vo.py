"""Speak script.py with the local Kokoro voice. vo.py TTS.py -> vo.wav, lines.json"""
import hashlib, importlib.util, json, pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from script import SCENES, FIXED

RATE, VOICE, SPEED = 24000, "am_michael", 0.96
PAUSE = {".": .26, "?": .32, "!": .1}
tts = None

def load(path):
    global tts
    spec = importlib.util.spec_from_file_location("tts", path)
    tts = importlib.util.module_from_spec(spec); spec.loader.exec_module(tts)

def speak(item):
    name, text = item
    speed = 1.32 if name == "m1" else SPEED
    cache = pathlib.Path("voice/" + hashlib.sha1(f"{text}{VOICE}{speed}2".encode()).hexdigest()[:16] + ".npy")
    if cache.exists(): return name, np.load(cache)
    parts, bits, now = [], [], ""
    for s in re.findall(r"[^.?!]+[.?!]", text):
        now = (now + s).strip() if not now else now + s
        # Very short sentences sound clipped alone, so they are spoken together.
        if len(now) > 30: bits.append(now); now = ""
    if now: bits.append(now)
    for s in bits:
        x = np.asarray(tts.speak(s, VOICE, speed), np.float32)
        loud = np.flatnonzero(np.abs(x) > .008)
        parts += [x[max(loud[0] - 360, 0): loud[-1] + 1400], np.zeros(int(RATE * PAUSE[s[-1]]), np.float32)]
    x = np.concatenate(parts[:-1]); np.save(cache, x)
    return name, x

if __name__ == "__main__":
    with ProcessPoolExecutor(6, initializer=load, initargs=(sys.argv[1],)) as pool:
        audio = dict(pool.map(speak, [(n, x) for *_, ls in SCENES for n, _, x in ls]))
    t, scenes, lines, track = 0.0, [], {}, []
    for name, pre, post, ls in SCENES:
        start = t; t += pre
        for n, gap, text in ls:
            t += gap; lines[n] = {"a": round(t, 3), "b": round(t + len(audio[n]) / RATE, 3), "text": text}
            track.append((t, audio[n])); t += len(audio[n]) / RATE
        t += post
        if name in FIXED:
            assert t - start <= FIXED[name], f"{name} speech runs {t - start:.2f}s"
            t = start + FIXED[name]
        t = round(t * 60) / 60
        scenes.append({"name": name, "start": round(start, 4), "dur": round(t - start, 4)})
    out = np.zeros(int(t * RATE) + RATE, np.float32)
    for at, x in track: i = int(at * RATE); out[i:i + len(x)] += x
    load(sys.argv[1]); tts.save("vo.wav", out, RATE)
    json.dump({"scenes": scenes, "lines": lines}, open("lines.json", "w"), indent=1)
    print(round(t, 1), "s", [(s["name"], s["start"]) for s in scenes])
