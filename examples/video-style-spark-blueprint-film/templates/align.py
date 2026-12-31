"""Word times for each narration line: align.py -> timing.js. Prints what the recogniser heard for a pronunciation check."""
import difflib, json, re, subprocess
import numpy as np
from faster_whisper import WhisperModel

data = json.load(open("lines.json"))
model = WhisperModel("small.en", compute_type="int8", cpu_threads=16)
pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "vo.wav", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
for name, l in data["lines"].items():
    a, b = l["a"], l["b"]
    seg, _ = model.transcribe(pcm[int(a * 16000):int((b + .25) * 16000)], beam_size=5, word_timestamps=True, initial_prompt="Still, Flip, Rust, Homebrew.")
    heard = [w for s in seg for w in s.words]
    words = l["text"].split(); starts = [None] * len(words)
    for m in difflib.SequenceMatcher(None, [norm(w) for w in words], [norm(w.word) for w in heard], autojunk=False).get_matching_blocks():
        for k in range(m.size): starts[m.a + k] = a + heard[m.b + k].start
    missed = [w for w, s in zip(words, starts) if s is None]
    # Unmatched words sit between their neighbours, spaced by length.
    known = [(-1, a)] + [(i, s) for i, s in enumerate(starts) if s is not None] + [(len(words), b)]
    for (i, s), (j, e) in zip(known, known[1:]):
        gap = words[max(i, 0):j]; total = sum(map(len, gap)) or 1; run = 0
        for k in range(i + 1, j): run = sum(len(w) for w in words[max(i, 0):k]); starts[k] = s + (e - s) * run / total
    starts[0] = a
    for k in range(1, len(starts)): starts[k] = max(starts[k], starts[k - 1] + .06)
    l["words"] = [[w, round(s, 3)] for w, s in zip(words, starts)]
    print(name, " ".join(w.word.strip() for w in heard), "| MISSED", missed if missed else "-")
open("timing.js", "w").write("const TL = " + json.dumps(data) + ";\n")
