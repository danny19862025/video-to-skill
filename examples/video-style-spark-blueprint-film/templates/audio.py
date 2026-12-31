"""Synthesise music and effects from meta.json. audio.py meta.json out.wav [--loop] [--vo vo.wav]"""
import argparse, json, subprocess
import numpy as np

a = argparse.ArgumentParser(); a.add_argument("meta"); a.add_argument("out"); a.add_argument("--loop", action="store_true"); a.add_argument("--vo"); o = a.parse_args()
SR, TAIL, BAR = 48000, 5, 2.75
M = json.load(open(o.meta)); T = M["total"]; N = int((T + TAIL) * SR); rng = np.random.default_rng(11)
music, fx = np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32)


def add(buf, t, x, g=1.0, pan=0.0):
    i = int(t * SR); x = x[max(0, -i):]; i = max(i, 0); x = x[:max(0, N - i)]
    buf[i:i + len(x), 0] += x * g * min(1, 1 - pan); buf[i:i + len(x), 1] += x * g * min(1, 1 + pan)


tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
noise = lambda t: rng.standard_normal(len(t))


def band(x, lo=0, hi=None):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); H = np.ones_like(f)
    if hi: H /= 1 + (f / hi) ** 4
    if lo: H *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(F * H, len(x))


def shape(t, attack, release):
    return np.minimum(1, t / attack) * np.minimum(1, (t[-1] - t) / release)


def pad(notes, d):
    t = tt(d + 2.5); x = np.zeros_like(t)
    for m in notes:
        for detune in (.996, 1, 1.0045):
            x += sum(np.sin(2 * np.pi * hz(m) * detune * k * t + k * m) / k ** 1.6 for k in range(1, 6))
    return band(x, 90, 1500) * shape(t, 1.6, 2.6) / len(notes)


def pluck(m):
    t = tt(1.6); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + .1 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 12)) * np.exp(-t * 4.2) * np.minimum(1, t / .004)


def sub(m, d):
    t = tt(d); return np.sin(2 * np.pi * hz(m) * t + .35 * np.sin(2 * np.pi * hz(m) * 2 * t)) * shape(t, .03, .3)


def kick():
    t = tt(.4); return np.sin(2 * np.pi * (44 * t + 70 * (1 - np.exp(-t * 28)) / 28)) * np.exp(-t * 9)


def brush():
    t = tt(.12); return band(noise(t), 6000) * np.exp(-t * 42)


CHORDS = [(57, 60, 64, 71), (53, 57, 60, 67), (48, 55, 64, 71), (52, 59, 62, 67)]
ROOTS = [33, 29, 36, 28]
KICK, BRUSH, NOTES = kick(), brush(), {}


def level(t):
    s = next((s for s in reversed(M["scenes"]) if t >= s["start"] - 1e-6), M["scenes"][0]); e = s["energy"]
    return e if not isinstance(e, list) else next((v for at, v in reversed(e) if t - s["start"] >= at - 1e-6), e[0][1])


def compose():
    for bar in range(int(np.ceil(T / BAR - 1e-6))):
        t0, c = bar * BAR, bar // 2 % 4
        if bar % 2 == 0: add(music, t0, pad(CHORDS[c], BAR * 2), .085)
        for q in range(8):
            t = t0 + q * BAR / 8; e = level(t)
            if not o.loop and t > T - 4: continue
            if e >= 1 and q in (0, 5): add(music, t, sub(ROOTS[c], BAR * (.5 if q == 0 else .3)), .17)
            if e >= 1:
                n = CHORDS[c][(q * 3 + bar) % 4] + 12 * (1 + (q == 6)); NOTES.setdefault(n, pluck(n))
                for echo in range(3): add(music, t + echo * BAR * 3 / 16, NOTES[n], .042 * .5 ** echo, (-1) ** (q + echo) * .5)
            if e >= 2 and q % 4 == 0: add(music, t, KICK, .3)
            if e >= 2 and q % 2 == 1: add(music, t, BRUSH, .035, .25)


def whoosh(d=.9):
    t = tt(d); x = noise(t); m = np.sin(np.pi * t / d) ** 2
    return (band(x, 200, 1100) * (1 - t / d) + band(x, 1100, 4500) * t / d) * m


def boom():
    t = tt(2.2); return np.sin(2 * np.pi * (34 * t + 46 * (1 - np.exp(-t * 11)) / 11)) * np.exp(-t * 2.3) + .18 * band(noise(t), 0, 700) * np.exp(-t * 7)


def glass(notes, gap=.07, d=1.4):
    x = np.zeros(int((d + gap * len(notes)) * SR)); t = tt(d)
    for i, m in enumerate(notes):
        j = int(i * gap * SR); x[j:j + len(t)] += (np.sin(2 * np.pi * hz(m) * t) + .25 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 8)) * np.exp(-t * 4.5) * np.minimum(1, t / .003)
    return x


def click(f=1700):
    t = tt(.07); return .6 * np.sin(2 * np.pi * f * t) * np.exp(-t * 170) + band(noise(t), 2200) * np.exp(-t * 280)


def key():
    t = tt(.06); f = rng.uniform(.85, 1.2); return band(noise(t), 1100 * f, 4600 * f) * np.exp(-t * 110)


def riser(d):
    t = tt(d); p = t / d; return (band(noise(t), 600, 6000) * .4 + np.sin(2 * np.pi * (90 * t + 180 * t * p / 2)) * .25) * p ** 2.6


def shimmer(d):
    x = np.zeros(int((d + 1.5) * SR))
    for _ in range(int(d * 16)):
        g = glass([int(rng.choice([81, 84, 88, 91, 93, 96, 100]))], 0, .7); j = int(rng.uniform(0, d) * SR); x[j:j + len(g)] += g * rng.uniform(.2, .8)
    return x


CUES = {"whoosh": lambda v: (whoosh(), .24, -.12), "boom": lambda v: (boom(), .5, 0), "pop": lambda v: (glass([88], 0, .5), .055, 0), "tick": lambda v: (click(2300), .1, 0),
        "good": lambda v: (glass([76, 81, 88]), .09, 0), "riser": lambda v: (riser(v), .24, 0), "shimmer": lambda v: (shimmer(v), .05, 0), "click": lambda v: (click(), .26, 0),
        "enter": lambda v: (key(), .36, 0), "warn": lambda v: (glass([69, 63], .18, 1.1), .1, 0), "type": None}


def effects():
    for c in M["cues"]:
        if c["type"] == "type":
            t = 0
            while t < c["v"]: add(fx, c["t"] + t, key(), .16, rng.uniform(-.2, .2)); t += rng.uniform(.06, .11)
            continue
        x, g, lead = CUES[c["type"]](c["v"]); add(fx, c["t"] + lead, x, g)


def reverb(x):
    t = tt(2.6); L = 1 << int(np.ceil(np.log2(N + len(t)))); wet = np.zeros_like(x)
    for ch in (0, 1):
        ir = band(noise(t) * np.exp(-t * 2.6), 250, 4500); ir /= np.sqrt((ir ** 2).sum())
        wet[:, ch] = np.fft.irfft(np.fft.rfft(x[:, ch], L) * np.fft.rfft(ir, L), L)[:N]
    return wet


def smooth(x, seconds):
    n = int(seconds * 100); return np.convolve(np.pad(x, n, mode="edge"), np.ones(n) / n, "same")[n:-n]


compose(); effects()
wet = reverb(music * .5 + fx * .45)
if o.vo:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", o.vo, "-af", "highpass=f=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3400:t=q:w=1.2:g=1.8,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=2",
                          "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    voice = np.zeros(N, np.float32); v = np.frombuffer(raw, np.float32)[:N]; voice[:len(v)] = v
    talking = np.sqrt((voice[:N // 480 * 480].reshape(-1, 480) ** 2).mean(1)); voice *= .1 / np.sqrt((talking[talking > .01] ** 2).mean())
    duck = np.interp(np.arange(N), np.arange(len(talking)) * 480, smooth((smooth((talking > .008).astype(float), .5) > .02).astype(float), .4))
    out = (music * 1.0 + wet * .8) * (1 - .62 * duck)[:, None] + fx * (.8 - .3 * duck)[:, None] + voice[:, None] * 1.15 + reverb(np.stack([voice, voice], 1) * .5) * .035
else:
    out = music * 1.35 + wet + fx
n = int(T * SR)
if o.loop:
    out[:N - n] += out[n:]
    out = out[:n]
else:
    out = out[:n]; out *= np.minimum(1, (T - np.arange(n) / SR) / 2.5)[:, None]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", o.out], input=out.astype("<f4").tobytes(), check=True)
