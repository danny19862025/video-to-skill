import assert from "node:assert/strict";
import { test } from "node:test";
import { CYCLE, LEG, LOOP, pose, SPEED } from "../src/walk.js";

const DT = 1 / 240;
const moments = Array.from({ length: Math.round(CYCLE / DT) }, (_, i) => i * DT);

test("the touching part of each foot moves exactly with the street", () => {
  for (const t of moments)
    pose(t).legs.forEach((leg, i) => {
      const next = pose(t + DT).legs[i];
      // The contact point hands over from heel to ball while the foot is flat.
      const handover = Math.abs(next.pivot - leg.pivot) > 0.1;
      if (!leg.down || !next.down || handover) return;
      assert.ok(Math.abs(next.pivot - leg.pivot - SPEED * DT) < 1e-9, `slides at ${t}`);
    });
});

test("legs never stretch and ankles never sink or jump", () => {
  for (const t of moments)
    pose(t).legs.forEach((leg, i) => {
      assert.ok(Math.abs(Math.hypot(...leg.hip.map((v, k) => v - leg.knee[k])) - LEG.thigh) < 1e-6);
      assert.ok(Math.abs(Math.hypot(...leg.ankle.map((v, k) => v - leg.knee[k])) - LEG.shin) < 1e-3, `stretched at ${t}`);
      assert.ok(leg.ankle[1] > 0.08, `sinks at ${t}`);
      const next = pose(t + DT).legs[i];
      assert.ok(Math.hypot(...leg.ankle.map((v, k) => v - next.ankle[k])) < 0.03, `jumps at ${t}`);
    });
});

test("at least one foot is always down and the loop closes", () => {
  for (const t of moments) assert.ok(pose(t).legs.some((leg) => leg.down));
  const numbers = (t) => JSON.stringify(pose(t), (_, v) => (typeof v === "number" ? Math.round(v * 1e6) / 1e6 + 0 : v));
  assert.equal(numbers(0.3), numbers(0.3 + LOOP));
});
