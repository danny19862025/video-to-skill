#!/usr/bin/env python3
"""Kokoro narration, offline. env/bin/python tts.py VOICE OUT.wav "text" [speed]   (--phonemes prints them)"""
import json, pathlib, re, subprocess, sys, wave
import numpy as np, onnxruntime as ort
D = pathlib.Path(__file__).resolve().parent / "model"
VOCAB = json.load(open(D / "tokenizer.json"))["model"]["vocab"]
SAY = {"Gentoo": "[[dZ'Entu:]]", "sudo": "[[s'u:du:]]", "amd64": "[[,eI,Emd,i:]] sixty-four", "KDE": "K D E", "Live CD": "lyve C D", "Calamares": "[[k,al@m'A:reIz]]"}
MAP = [("tʃ", "ʧ"), ("dʒ", "ʤ"), ("eɪ", "A"), ("aɪ", "I"), ("aʊ", "W"), ("ɔɪ", "Y"), ("oʊ", "O"), ("ɜːɹ", "ɜɹ"), ("ɜː", "ɜɹ"), ("ɚ", "əɹ"), ("ɐ", "ə"), ("ɾ", "T"), ("ʔ", "t"), ("r", "ɹ"), ("e", "A"), ("ː", "")]
def phonemes(text):
    for k, v in SAY.items(): text = re.sub(rf"\b{re.escape(k)}\b", v, text)
    out = ""
    for part in re.split(r"([.,!?;:](?:\s+|$))", text):
        if re.fullmatch(r"[.,!?;:]\s*", part): out += part[0] + " "; continue
        if not part.strip(): continue
        p = " ".join(subprocess.run(["espeak-ng", "-q", "--ipa", "-v", "en-us", part], capture_output=True, text=True, check=True).stdout.split())
        for a, b in MAP: p = p.replace(a, b)
        out += p
    return "".join(c for c in out if c in VOCAB).strip()
SESS = None
def speak(text, voice="af_heart", speed=1.0):
    global SESS
    SESS = SESS or ort.InferenceSession(str(D / "model.onnx"))
    ids = [VOCAB[c] for c in phonemes(text)]; assert 0 < len(ids) <= 500, "split this text"
    st = np.fromfile(D / f"{voice}.bin", dtype=np.float32).reshape(-1, 1, 256)[len(ids)]
    return SESS.run(None, {"input_ids": np.array([[0, *ids, 0]], np.int64), "style": st, "speed": np.array([speed], np.float32)})[0].squeeze()
def save(path, x, sr=24000):
    with wave.open(str(path), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
if __name__ == "__main__":
    print(phonemes(sys.argv[3]))
    if sys.argv[1] != "--phonemes": x = speak(sys.argv[3], sys.argv[1], float(sys.argv[4]) if len(sys.argv) > 4 else 1.0); save(sys.argv[2], x); print(round(len(x) / 24000, 2), "s")
