#!/usr/bin/env python3
"""Render index.html to video through headless Chrome. Standard library only.
  render.py stills OUT_DIR T [T ...]      PNG at given seconds
  render.py meta OUT.json                 scene times and sound cues
  render.py video OUT.mp4 [--fps 60] [--workers 12] [--from S --to S] [--audio a.wav]
"""
import argparse, base64, json, os, pathlib, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
W, H = map(int, os.environ.get("VIDEO_SIZE", "1920x1080").split("x"))
HERE = pathlib.Path(__file__).resolve().parent
CHROME = next((p for p in map(shutil.which, ("google-chrome-stable", "google-chrome", "chromium", "chromium-browser")) if p), None)

class Page:
    """One Chrome driven over --remote-debugging-pipe."""
    def __init__(self, html):
        self.dir = tempfile.mkdtemp(prefix="vid-")
        r_in, self.w = os.pipe(); self.r, w_out = os.pipe()
        # Chrome reads commands on fd 3 and answers on fd 4; lift ours clear of those first.
        import fcntl
        a = fcntl.fcntl(r_in, fcntl.F_DUPFD, 20); b = fcntl.fcntl(w_out, fcntl.F_DUPFD, 20)
        self.p = subprocess.Popen(["bash", "-c", f'exec 3<&{a} 4>&{b}; exec "$@"', "x", CHROME, "--headless=new",
            "--remote-debugging-pipe", f"--user-data-dir={self.dir}", "--no-first-run", "--hide-scrollbars",
            "--force-device-scale-factor=1", f"--window-size={W},{H}", "--allow-file-access-from-files",
            "--ignore-gpu-blocklist", "--enable-gpu", "--use-angle=gl-egl", "--mute-audio", "--disable-extensions", "--disable-background-networking", "about:blank"],
            pass_fds=(a, b), stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
        for fd in (r_in, w_out, a, b): os.close(fd)
        self.buf = b""; self.n = 0; self.sid = None; self.errors = []
        tid = self.call("Target.createTarget", url="about:blank")["targetId"]
        self.sid = self.call("Target.attachToTarget", targetId=tid, flatten=True)["sessionId"]
        self.call("Page.enable"); self.call("Runtime.enable")
        self.call("Emulation.setDeviceMetricsOverride", width=W, height=H, deviceScaleFactor=1, mobile=False)
        self.call("Page.navigate", url=pathlib.Path(html).resolve().as_uri())
        for _ in range(300):
            if self.js("window.READY===true"): break
            if self.errors: raise SystemExit("page error: " + "\n".join(self.errors))
            time.sleep(.1)
        else: raise SystemExit("page never became ready: " + "\n".join(self.errors))
    def call(self, method, **params):
        self.n += 1; m = {"id": self.n, "method": method, "params": params}
        if self.sid: m["sessionId"] = self.sid
        data = json.dumps(m).encode() + b"\0"
        while data: data = data[os.write(self.w, data):]
        while True:
            while b"\0" not in self.buf:
                c = os.read(self.r, 1 << 20)
                if not c: raise SystemExit("Chrome exited")
                self.buf += c
            raw, self.buf = self.buf.split(b"\0", 1); r = json.loads(raw)
            if r.get("method") == "Runtime.exceptionThrown":
                d = r["params"]["exceptionDetails"]; self.errors.append(str(d.get("exception", {}).get("description", d["text"])))
            if r.get("id") == self.n:
                if "error" in r: raise SystemExit(f"{method}: {r['error']}")
                return r["result"]
    def js(self, src):
        r = self.call("Runtime.evaluate", expression=src, returnByValue=True, awaitPromise=True)
        if "exceptionDetails" in r: raise SystemExit("JS: " + r["exceptionDetails"].get("exception", {}).get("description", "?"))
        return r["result"].get("value")
    def shot(self, t, fmt="jpeg"):
        self.js(f"seek({t})")
        o = {"format": fmt, "optimizeForSpeed": True}
        if fmt == "jpeg": o["quality"] = 96
        return base64.b64decode(self.call("Page.captureScreenshot", **o)["data"])
    def close(self):
        self.p.terminate(); self.p.wait(); os.close(self.w); os.close(self.r); shutil.rmtree(self.dir, ignore_errors=True)

def main():
    a = argparse.ArgumentParser(); a.add_argument("mode", choices=["stills", "meta", "video"]); a.add_argument("out"); a.add_argument("--times", nargs="*", type=float, default=[])
    a.add_argument("--fps", type=int, default=60); a.add_argument("--workers", type=int, default=12)
    a.add_argument("--from", dest="a", type=float, default=0); a.add_argument("--to", dest="b", type=float); a.add_argument("--audio"); a.add_argument("--crf", default="17")
    a.add_argument("--html", default=str(HERE / "index.html")); o = a.parse_args()
    if not CHROME: raise SystemExit("Chrome or Chromium is needed")
    first = Page(o.html)
    if o.mode == "meta":
        pathlib.Path(o.out).write_text(json.dumps(first.js("META"), indent=1)); print("total", first.js("META.total")); return first.close()
    if o.mode == "stills":
        d = pathlib.Path(o.out); d.mkdir(parents=True, exist_ok=True)
        for t in o.times: (d / f"{t:07.2f}.png").write_bytes(first.shot(t, "png"))
        return first.close()
    end = o.b or first.js("META.total"); first.close()
    n0, n1 = round(o.a * o.fps), round(end * o.fps); tmp = pathlib.Path(tempfile.mkdtemp(prefix="seg-", dir=pathlib.Path(o.out).resolve().parent)); k = o.workers
    edges = [n0 + (n1 - n0) * i // k for i in range(k + 1)]; done = [0] * k; began = time.time()
    def work(i):
        pg = Page(o.html)
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(o.fps), "-i", "-",
            "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", o.crf, "-threads", "2",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(tmp / f"{i:03}.mp4")], stdin=subprocess.PIPE)
        for f in range(edges[i], edges[i + 1]): ff.stdin.write(pg.shot(f / o.fps)); done[i] += 1
        ff.stdin.close(); assert ff.wait() == 0; pg.close()
    with ThreadPoolExecutor(k) as ex:
        fs = [ex.submit(work, i) for i in range(k)]
        while not all(f.done() for f in fs):
            time.sleep(10); print(f"{sum(done)}/{n1-n0} frames, {time.time()-began:.0f}s", flush=True)
        [f.result() for f in fs]
    (tmp / "l.txt").write_text("".join(f"file '{i:03}.mp4'\n" for i in range(k)))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "concat", "-i", str(tmp / "l.txt")]
    if o.audio: cmd += ["-ss", str(o.a), "-i", o.audio, "-c:a", "aac", "-b:a", "256k", "-shortest"]
    subprocess.run(cmd + ["-c:v", "copy", "-movflags", "+faststart", o.out], check=True); shutil.rmtree(tmp); print("wrote", o.out)
main()
