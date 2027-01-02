// Checks the land: median mountain slope in a believable range, and a lake that stays below water level.
import assert from "node:assert";
globalThis.self = globalThis;
const { landHeight } = await import("./land.js");
const slopes = [];
for (let x = -250; x < 250; x += 7) for (let z = -400; z < -130; z += 7) {
  const dx = landHeight(x + 1, z, true) - landHeight(x - 1, z, true), dz = landHeight(x, z + 1, true) - landHeight(x, z - 1, true);
  slopes.push(Math.atan(Math.hypot(dx, dz) / 2) * 57.3);
}
slopes.sort((a, b) => a - b);
const at = (share) => slopes[Math.floor(slopes.length * share)];
console.log("slope degrees, 25/50/75/95%:", [0.25, 0.5, 0.75, 0.95].map((s) => at(s).toFixed(0)).join(" "));
assert(at(0.5) > 25 && at(0.5) < 55, "mountain slopes look wrong");
assert(landHeight(0, -10, true) < -2, "no lake");
for (let x = -3; x <= 3; x++) assert(landHeight(x, 62, true) < 3.2, "camera is inside the land");
