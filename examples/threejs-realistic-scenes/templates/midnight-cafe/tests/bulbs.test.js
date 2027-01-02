import assert from "node:assert/strict";
import { test } from "node:test";
import { catenary } from "../src/bulbs.js";

test("the cable is a true catenary with the wanted sag", () => {
  const curve = catenary(2.7, 0.62);
  assert.ok(Math.abs(curve(0) + 0.62) < 1e-6);
  assert.ok(Math.abs(curve(2.7)) < 1e-9 && Math.abs(curve(-2.7)) < 1e-9);
  // For y = a cosh(x / a) + c, the second derivative equals sqrt(1 + slope^2) / a everywhere.
  const h = 1e-3, scale = (x) => Math.hypot(1, (curve(x + h) - curve(x - h)) / (2 * h)) / ((curve(x + h) - 2 * curve(x) + curve(x - h)) / h ** 2);
  for (const x of [0.5, 1.2, 2.3]) assert.ok(Math.abs(scale(x) / scale(0) - 1) < 1e-3);
});
