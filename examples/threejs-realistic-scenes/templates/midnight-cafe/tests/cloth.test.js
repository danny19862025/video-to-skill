import assert from "node:assert/strict";
import { test } from "node:test";
import { COAT, FRAMES, recordGarments, SCARF } from "../src/garments.js";

const started = performance.now();
const record = recordGarments();
console.log(`recorded in ${Math.round(performance.now() - started)} ms, gap before blending ${record.gaps.map((g) => (g * 1000).toFixed(1))} mm`);

const sizes = { coat: COAT.columns * COAT.rows, scarf: SCARF.columns * SCARF.rows };
for (const name of ["coat", "scarf"])
  test(`${name}: stays whole, moves smoothly, and closes the loop`, () => {
    const clip = record[name], size = sizes[name] * 3, links = record.links[name];
    assert.ok(clip.every(Number.isFinite));
    let worst = 0, jump = 0, loose = 0, checked = 0;
    for (let f = 0; f < FRAMES; f += 11)
      for (let k = 0; k < links.length; k += 4) {
        if (links[k + 3] < 0.9 || links[k + 2] === 0) continue;
        const [a, b] = [f * size + links[k] * 3, f * size + links[k + 1] * 3];
        const stretch = Math.hypot(clip[a] - clip[b], clip[a + 1] - clip[b + 1], clip[a + 2] - clip[b + 2]) / links[k + 2];
        worst = Math.max(worst, stretch);
        checked++;
        if (stretch > 1.1) loose++;
      }
    for (let f = 0; f < FRAMES; f++)
      for (let i = 0; i < size; i += 3) {
        const a = f * size + i, b = ((f + 1) % FRAMES) * size + i;
        jump = Math.max(jump, Math.hypot(clip[a] - clip[b], clip[a + 1] - clip[b + 1], clip[a + 2] - clip[b + 2]));
      }
    console.log(name, "most stretched link", worst.toFixed(3), "| fastest move per frame", (jump * 1000).toFixed(1), "mm");
    assert.ok(worst < 1.35, `stretched ${worst}`);
    assert.ok(loose / checked < 0.005, `${((loose / checked) * 100).toFixed(2)}% of links stretched over 10%`);
    assert.ok(jump < 0.08, `jumped ${jump}`);
  });
