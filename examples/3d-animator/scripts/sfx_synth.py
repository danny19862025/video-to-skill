"""Original synthesized SFX (no samples): train rumble, whip whoosh, riser, sub hit,
thread snap, glitch, tunnel whoosh. Deterministic (fixed seeds). Writes <out_dir>/*.wav (48 kHz stereo).
    python3 sfx_synth.py out_dir   (needs numpy)
"""
import numpy as np

SR = 48000


import sys, wave
from pathlib import Path
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "sfx")


def write(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def t(sec):
    return np.arange(int(sec * SR)) / SR


def lowpass(x, cutoff):
    # one-pole low-pass, cutoff may be an array (sweeps)
    a = np.exp(-2 * np.pi * np.broadcast_to(cutoff, x.shape) / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def norm(x, peak=0.9):
    return x / max(np.abs(x).max(), 1e-9) * peak


def stereo(x, width=0.0, seed=0):
    if width == 0:
        return np.stack([x, x], 1)
    d = int(0.004 * SR * width)
    return np.stack([x, np.concatenate([np.zeros(d), x[:-d]])], 1)


def env(n, attack, release):
    e = np.ones(n)
    a, r = int(attack * SR), int(release * SR)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] *= np.linspace(1, 0, r)
    return e


def rumble():
    # 70 s low train rumble: brown noise + rail clacks every ~0.55 s with jitter
    rng = np.random.default_rng(1)
    n = int(70 * SR)
    brown = np.cumsum(rng.standard_normal(n))
    brown -= lowpass(brown, 2.0)
    bed = lowpass(brown, 140.0)
    clack = np.zeros(n)
    pos = 0.3
    while pos < 69:
        for off in (0.0, 0.09):
            i = int((pos + off) * SR)
            k = t(0.06)
            clack[i:i + len(k)] += np.sin(2 * np.pi * 95 * k) * np.exp(-k * 55) * 0.8
        pos += 0.55 + rng.uniform(-0.02, 0.02)
    x = norm(bed) * 0.8 + norm(clack) * 0.35
    return stereo(norm(x, 0.8), 1)


def whoosh(sec=0.6, f0=300, f1=3000, seed=2):
    rng = np.random.default_rng(seed)
    n = int(sec * SR)
    noise = rng.standard_normal(n)
    sweep = np.geomspace(f0, f1, n // 2)
    cut = np.concatenate([sweep, sweep[::-1]])[:n]
    if len(cut) < n:
        cut = np.pad(cut, (0, n - len(cut)), mode="edge")
    x = lowpass(noise, cut) * np.sin(np.linspace(0, np.pi, n)) ** 2
    return stereo(norm(x), 2)


def riser(sec=2.2):
    rng = np.random.default_rng(3)
    k = t(sec)
    n = len(k)
    noise = lowpass(rng.standard_normal(n), np.geomspace(200, 7000, n))
    tone = np.sin(2 * np.pi * np.cumsum(np.geomspace(110, 880, n)) / SR)
    x = (norm(noise) * 0.7 + tone * 0.3) * (k / sec) ** 2.2
    return stereo(norm(x), 1)


def sub_hit():
    k = t(1.4)
    f = 38 + 70 * np.exp(-k * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 3.2)
    rng = np.random.default_rng(4)
    click = rng.standard_normal(len(k)) * np.exp(-k * 120) * 0.4
    return stereo(norm(body + click))


def snap():
    rng = np.random.default_rng(5)
    k = t(0.5)
    twang = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-k * 9) + 120) / SR) * np.exp(-k * 9)
    crack = rng.standard_normal(len(k)) * np.exp(-k * 70)
    return stereo(norm(twang * 0.6 + crack), 1)


def glitch():
    rng = np.random.default_rng(6)
    parts = []
    for i in range(9):
        k = t(rng.uniform(0.025, 0.06))
        f = rng.choice([180, 420, 1300, 2600])
        sq = np.sign(np.sin(2 * np.pi * f * k)) * 0.6 + rng.standard_normal(len(k)) * 0.3
        parts += [sq, np.zeros(int(rng.uniform(0.005, 0.03) * SR))]
    x = np.concatenate(parts)
    return stereo(norm(x, 0.7), 1)


def tunnel():
    x = whoosh(1.6, 120, 1400, seed=7)[:, 0]
    k = t(1.6)
    x = x * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * k) ** 2)
    return stereo(norm(x), 3)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("rumble", rumble), ("whip", whoosh), ("riser", riser), ("sub_hit", sub_hit),
                     ("snap", snap), ("glitch", glitch), ("tunnel", tunnel)]:
        x = fn().astype(np.float32)
        write(OUT / f"{name}.wav", x)
        print(name, f"{len(x) / SR:.2f}s")


if __name__ == "__main__":
    main()
