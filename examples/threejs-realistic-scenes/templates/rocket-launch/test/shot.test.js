import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { blackbody } from "../src/blackbody.js";
import { bakeCollapse, recordedState } from "../src/collapse.js";
import { CAMERA, LOOP, ROCKET, rocketClimb } from "../src/config.js";
import { groundHeight } from "../src/landscape.js";
import { latticeGeometry } from "../src/lattice.js";
import { flat, real, setRealMaterials } from "../src/materials.js";
import { createRocket } from "../src/rocket.js";
import { createTerrain } from "../src/terrain.js";
import { createTower, pieces, pieceState } from "../src/tower.js";

function bounds(piece, t) {
  const { position, quaternion } = pieceState(piece, t);
  const half = new THREE.Vector3(...piece.size).multiplyScalar(0.5);
  return new THREE.Box3(half.clone().negate(), half).applyMatrix4(new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(1, 1, 1)));
}

test("tower pieces never sink into the ground and all land before the loop ends", () => {
  for (const piece of pieces) {
    for (let t = 0; t <= LOOP; t += 0.05) assert.ok(bounds(piece, t).min.y > -0.01, `below ground at ${t}`);
    assert.ok(piece.breakAt + piece.fallTime < LOOP - 1);
    assert.ok(bounds(piece, LOOP).min.y < 1, "left floating");
  }
});

test("the rocket never touches a tower piece after liftoff", () => {
  const { core, booster, nozzleY, engineHeight } = ROCKET;
  const box = (x, { radius, height, noseHeight }, y) => new THREE.Box3(
    new THREE.Vector3(x - radius, y, -radius), new THREE.Vector3(x + radius, y + engineHeight + height + noseHeight, radius));
  for (let t = 1.5; t <= LOOP; t += 0.05) {
    const y = nozzleY + rocketClimb(t);
    const stages = [box(0, core, y), box(booster.offsetX, booster, y)];
    for (const piece of pieces) {
      const hit = stages.some((stage) => stage.intersectsBox(bounds(piece, t)));
      assert.ok(!hit, `collision at ${t.toFixed(2)}`);
    }
  }
});

test("detailed models keep the plain outline", () => {
  const assertSame = (a, b, tolerance, label) => {
    for (const end of ["min", "max"]) {
      const gap = a[end].distanceTo(b[end]);
      assert.ok(gap < tolerance, `${label} ${end} differs by ${gap.toFixed(3)} m`);
    }
  };
  const [plain, detailed] = createRocket().rocket.children.map((model) => new THREE.Box3().setFromObject(model, true));
  assertSame(plain, detailed, 0.25, "rocket");
  pieces.forEach((piece, i) => {
    const half = new THREE.Vector3(...piece.size).multiplyScalar(0.5);
    const lattice = new THREE.Box3().setFromBufferAttribute(latticeGeometry(piece, i).attributes.position);
    assertSame(new THREE.Box3(half.clone().negate(), half), lattice, 0.2, `piece ${i}`);
  });
});

test("the land is level under the pad, stays below the camera and rises into mountains", () => {
  for (let x = -20; x <= 32; x += 4) for (let z = -20; z <= 20; z += 4) assert.equal(groundHeight(x, z), 0);
  const [cameraX, cameraY, cameraZ] = CAMERA.position;
  for (let x = -60; x <= 60; x += 3) for (let z = 20; z <= cameraZ; z += 3) assert.ok(groundHeight(cameraX + x, z) < cameraY - 5);
  const skyline = Array.from({ length: 60 }, (_, i) => groundHeight(-800 + i * 30, -3400));
  assert.ok(Math.max(...skyline) > 600);
});

test("the material switch covers every part, goes back cleanly and keeps metalness at 0 or 1", () => {
  const root = new THREE.Group().add(createRocket().rocket, createTower().tower, createTerrain().terrain);
  const used = () => {
    const found = new Set();
    root.traverse((object) => object.material && found.add(object.material));
    return found;
  };
  const before = used();
  setRealMaterials(root, false);
  assert.deepEqual(used(), before, "starting switched off must change nothing");
  setRealMaterials(root, true);
  for (const material of used()) assert.ok(Object.values(real).includes(material));
  setRealMaterials(root, false);
  assert.deepEqual(used(), before);
  for (const material of before) assert.ok(Object.values(flat).includes(material));
  for (const { metalness } of Object.values(real)) assert.ok(metalness === 0 || metalness === 1);
});

test("hotter gas glows brighter and shifts from red towards white", () => {
  let last = blackbody(1200);
  for (let kelvin = 1500; kelvin <= 6500; kelvin += 500) {
    const next = blackbody(kelvin);
    assert.ok(next[0] > last[0] && next[1] / next[0] > last[1] / last[0], `${kelvin} K`);
    last = next;
  }
  const [r, g, b] = blackbody(6500);
  assert.ok(Math.max(r, g, b) / Math.min(r, g, b) < 1.1, "6500 K is close to white");
});

test("the simulated collapse repeats exactly, starts in place, settles low and misses the rocket", async () => {
  const [first, second] = [await bakeCollapse(), await bakeCollapse()];
  assert.deepEqual(first.record, second.record);
  pieces.forEach((piece, i) => {
    assert.ok(recordedState(first, i, 3).position.distanceTo(pieceState(piece, 3).position) < 1e-3);
    const end = recordedState(first, i, LOOP).position;
    assert.ok(end.y > -6 && end.y < 14, `piece ${i} ends at ${end.y.toFixed(1)} m`);
    for (let t = 3; t <= LOOP; t += 0.05) {
      const { position, quaternion } = recordedState(first, i, t);
      const nozzle = ROCKET.nozzleY + rocketClimb(t);
      for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) for (const c of [-0.5, 0.5]) {
        const point = new THREE.Vector3(...piece.size).multiply(new THREE.Vector3(a, b, c)).applyQuaternion(quaternion).add(position);
        const beside = point.y > nozzle && Math.abs(point.z) < ROCKET.core.radius;
        assert.ok(!beside || point.x > ROCKET.booster.offsetX + ROCKET.booster.radius + 1, `piece ${i} is within 1 m of the rocket at ${t.toFixed(2)} s`);
      }
    }
  });
});
