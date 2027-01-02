// node capture.mjs <name> [query] [speed]   Saves shots/<name>.jpg; "speed" also reports uncapped FPS.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";

const [name, query = "", speed] = process.argv.slice(2);
const types = { ".html": "text/html", ".js": "text/javascript" };
const server = createServer((request, response) => {
  const path = new URL(request.url, "http://x").pathname;
  readFile(join(import.meta.dirname, path === "/" ? "index.html" : path)).then(
    (body) => response.writeHead(200, { "content-type": types[extname(path)] ?? "text/html" }).end(body),
    () => response.writeHead(404).end());
}).listen(0);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
await wait(50);
const debugPort = 9300 + Math.floor(Math.random() * 500);
const chrome = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = spawn(chrome, ["--headless=new", "--disable-frame-rate-limit", "--disable-gpu-vsync", "--force-high-performance-gpu",
  "--enable-features=WebGPUDeveloperFeatures", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "lake-"))}`,
  "--window-size=1920,1080", "about:blank"], { stdio: "ignore" });
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    await wait(250);
    page = (await fetch(`http://127.0.0.1:${debugPort}/json`).then((r) => r.json(), () => [])).find((entry) => entry.type === "page");
  }
  if (!page) throw new Error("Chrome did not start.");
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  const waiting = new Map(), problems = new Map();
  const note = (text) => problems.set(text, (problems.get(text) ?? 0) + 1);
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) waiting.get(message.id)(message.result);
    if (message.method === "Runtime.exceptionThrown") note(message.params.exceptionDetails.exception?.description ?? "exception");
    if (message.method === "Runtime.consoleAPICalled" && /error|warning/.test(message.params.type)) note(message.params.args.map((a) => a.value ?? a.description).join(" "));
    if (message.method === "Log.entryAdded" && message.params.entry.level !== "info" && message.params.entry.level !== "verbose") note(message.params.entry.text);
  };
  let id = 0;
  const send = (method, params = {}) => new Promise((done) => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/?${query}` });
  for (let i = 0; i < 300 && !(await run("Boolean(window.fps)")); i++) await wait(100);
  if (!(await run("Boolean(window.fps)"))) throw new Error(`No frames drawn. ${[...problems.keys()].join("\n").slice(0, 3000)}`);
  await wait(1500);
  mkdirSync("shots", { recursive: true });
  const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 90 });
  writeFileSync(join("shots", `${name}.jpg`), Buffer.from(data, "base64"));
  const gpu = await run(`(async () => { const a = await navigator.gpu?.requestAdapter(); return a ? [a.info.vendor, a.info.architecture, a.info.description, a.info.isFallbackAdapter].join(" ") : "no WebGPU adapter"; })()`);
  console.log(name, "|", await run("lake.backend"), "|", gpu);
  if (speed) {
    const samples = [];
    for (let i = 0; i < 8; i++) { await wait(600); samples.push(await run("fps")); }
    samples.sort((a, b) => a - b);
    console.log(`  FPS median ${samples[4].toFixed(0)}, lowest ${samples[0].toFixed(0)}, draw calls ${await run("lake.renderer.info.render.drawCalls")}, triangles ${await run("lake.renderer.info.render.triangles")}`);
    const gpuTime = await run("lake.gpuMilliseconds()");
    console.log("  GPU ms per frame:", !Number.isFinite(gpuTime) ? "timer not available" : gpuTime.toFixed(2));
  }
  if (speed === "switches") {
    const before = await run("fps");
    for (let round = 0; round < 2; round++) for (const name of await run("[...document.querySelectorAll('#panel label')].map((l) => l.textContent.trim())")) {
      await run(`[...document.querySelectorAll('#panel label')].find((l) => l.textContent.trim() === "${name}").firstChild.click()`);
      await wait(700);
      if (!round) {
        const gpuTime = await run("lake.gpuMilliseconds()");
        const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
        writeFileSync(join("shots", `off-${name}.jpg`), Buffer.from(data, "base64"));
        console.log(`  without ${name}: GPU ${gpuTime.toFixed(2)} ms`);
        await run(`[...document.querySelectorAll('#panel label')].find((l) => l.textContent.trim() === "${name}").firstChild.click()`);
        await wait(400);
      }
    }
    console.log(`  FPS before ${before.toFixed(0)}, still drawing at ${(await run("fps")).toFixed(0)} with every effect off`);
  }
  for (const [text, count] of problems) console.log(`  problem x${count}: ${text.slice(0, 600)}`);
} finally {
  browser.kill();
  server.close();
}
