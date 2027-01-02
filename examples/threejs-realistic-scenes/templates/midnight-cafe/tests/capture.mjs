// node tests/capture.mjs <folder> <time...>   Saves frames, then reports loop match, speed and errors.
// Set FRAMES_ONLY=1 to save quick JPEG frames for a clip and skip the report.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [folder, ...times] = process.argv.slice(2);
const quick = Boolean(process.env.FRAMES_ONLY);
const kind = quick ? "jpeg" : "png";
const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome"].find((p) => p && existsSync(p));
if (!chrome) throw new Error("Chrome not found. Set the CHROME environment variable.");
const port = 9300 + Math.floor(Math.random() * 500);
const browser = spawn(chrome, ["--headless=new", "--disable-frame-rate-limit", "--disable-gpu-vsync", "--force-high-performance-gpu",
  `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "walk-"))}`, "--window-size=900,1000", "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

try {
  let page;
  for (let i = 0; i < 40 && !page; i++) {
    await wait(250);
    const list = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json(), () => []);
    page = list.find((entry) => entry.type === "page");
  }
  if (!page) throw new Error("Chrome did not start.");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  const waiting = new Map(), problems = [];
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) waiting.get(message.id)(message.result);
    if (message.method === "Runtime.exceptionThrown") problems.push(message.params.exceptionDetails.exception?.description ?? "exception");
    if (message.method === "Runtime.consoleAPICalled" && /error|warning/.test(message.params.type)) problems.push(message.params.args.map((a) => a.value).join(" "));
  };
  let id = 0;
  const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const open = async (query) => {
    await send("Page.navigate", { url: pathToFileURL(resolve("midnight-cafe-walk.html")).href + query });
    for (let i = 0; i < 80 && !(await run("Boolean(window.midnightWalk)")); i++) await wait(100);
  };
  await send("Runtime.enable");
  await open("?t=0&panel=0");
  // A lost graphics context draws blank frames that would pass every comparison.
  const alive = async () => { if (await run("midnightWalk.renderer.getContext().isContextLost()")) throw new Error(`Graphics context lost. ${problems.join(" ")}`); };
  const frame = (t) => run(`(midnightWalk.draw(${t}), midnightWalk.renderer.domElement.toDataURL("image/${kind}", 0.95))`);
  await alive();
  for (const t of times) writeFileSync(join(folder, `t${t}.${kind}`), Buffer.from((await frame(t)).split(",")[1], "base64"));
  if (!quick) {
  for (const name of await run("Object.keys(midnightWalk.effects)")) {
    await run(`midnightWalk.effects[${JSON.stringify(name)}](false)`);
    writeFileSync(join(folder, `off-${name.toLowerCase().replaceAll(" ", "-")}.png`), Buffer.from((await frame(Number(times[0]))).split(",")[1], "base64"));
    await run(`midnightWalk.effects[${JSON.stringify(name)}](true)`);
  }
  await alive();
  // Share of pixels that differ by more than 2 of 255 levels, and the largest difference.
  const compare = (from, to) => run(`(async () => { const { draw, renderer } = midnightWalk, { width, height } = renderer.domElement;
    const shot = (t) => { draw(t); const c = new OffscreenCanvas(width, height).getContext("2d"); c.drawImage(renderer.domElement, 0, 0); return c.getImageData(0, 0, width, height).data; };
    const a = shot(${from}); draw(7.3); const b = shot(${to}); let off = 0, most = 0;
    for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d > 2) off++; if (d > most) most = d; }
    return { share: off / a.length, most }; })()`);
  const show = ({ share, most }) => `${share < 1e-4 ? "yes" : "NO"} (${(share * 100).toFixed(4)}% of pixels differ, by up to ${most} of 255)`;
  console.log("same frame in any order:", show(await compare(0, 0)));
  console.log("loop closes:", show(await compare(0, 22)));
  console.log("GPU:", await run(`(() => { const gl = midnightWalk.renderer.getContext(); const info = gl.getExtension("WEBGL_debug_renderer_info"); return gl.getParameter(info.UNMASKED_RENDERER_WEBGL); })()`));
  // readPixels makes the CPU wait for the GPU, so this is the full cost of a frame.
  const ms = await run(`(() => { const { draw, renderer } = midnightWalk, gl = renderer.getContext(), px = new Uint8Array(4);
    const one = (i) => { draw(i / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    for (let i = 0; i < 30; i++) one(i); const from = performance.now(); for (let i = 0; i < 180; i++) one(i); return (performance.now() - from) / 180; })()`);
  console.log(`frame cost: ${ms.toFixed(2)} ms (60 FPS needs under 16.7)`, "| draw calls:", await run("midnightWalk.renderer.info.render.calls"));
  await open("");
  await wait(2500);
  console.log("live counter:", await run("document.getElementById('fps').textContent"));
  }
  console.log("problems:", problems.length ? problems : "none");
} finally {
  browser.kill();
}
