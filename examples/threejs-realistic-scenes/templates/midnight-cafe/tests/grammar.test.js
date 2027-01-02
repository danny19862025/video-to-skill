import assert from "node:assert/strict";
import { test } from "node:test";
import { growHouse } from "../src/grammar.js";

const houses = Array.from({ length: 10 }, (_, i) => growHouse(i, 4.8));

test("houses are valid, distinct, and the same on every load", () => {
  for (const { solid, glass, sign } of houses) {
    for (const list of [solid.position, solid.normal, solid.color, glass.position, glass.room, sign.position]) assert.ok(list.every(Number.isFinite));
    assert.equal(solid.position.length / 3, solid.kind.length);
    assert.ok(glass.position.length >= 6 * 3 * 5, "has windows");
  }
  assert.equal(new Set(houses.map((h) => h.solid.kind.length)).size, 10);
  assert.deepEqual(growHouse(4, 4.8).solid.position, houses[4].solid.position);
  console.log("triangles per house:", houses.map((h) => Math.round(h.solid.kind.length / 3)).join(" "));
});

test("no terrace or awning reaches the walker's path", () => {
  for (const { solid } of houses)
    for (let i = 0; i < solid.position.length; i += 3) assert.ok(solid.position[i] < 1.35, `reaches ${solid.position[i]}`);
});
