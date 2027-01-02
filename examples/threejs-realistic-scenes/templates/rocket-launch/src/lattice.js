import * as THREE from "three";
import { beam, merge } from "./shapes.js";

const plate = (x, y, size, depth) => new THREE.BoxGeometry(size, size, depth).translate(x, y, 0);

// Tower wall: legs, girts, X braces in two bays, gusset plates, handrail and an optional ladder.
function wall([width, height, depth], ladder) {
  const leg = 0.5;
  const x = (width - leg) / 2;
  const y = (height - 0.36) / 2;
  const parts = [beam([-x, -height / 2, 0], [-x, height / 2, 0], leg), beam([x, -height / 2, 0], [x, height / 2, 0], leg)];
  for (const level of [-y, 0, y]) parts.push(beam([-x, level, 0], [x, level, 0], 0.36));
  for (const [low, high] of [[-y, 0], [0, y]]) {
    parts.push(beam([-x, low, 0.1], [x, high, 0.1], 0.22), beam([x, low, -0.1], [-x, high, -0.1], 0.22));
    parts.push(plate(0, (low + high) / 2, 0.7, 0.46));
    parts.push(beam([-x, low + 1.2, 0], [x, low + 1.2, 0], 0.1));
    for (const side of [-x, x]) parts.push(plate(side * 0.94, low + 0.2, 0.9, 0.56));
  }
  if (ladder) {
    const rail = depth / 2 - 0.05;
    for (const side of [-0.35, 0.35]) parts.push(beam([1.6 + side, -height / 2, rail], [1.6 + side, height / 2, rail], 0.1));
    for (let rung = -height / 2 + 0.3; rung < height / 2; rung += 0.45) parts.push(beam([1.25, rung, rail], [1.95, rung, rail], 0.07));
  }
  return merge(parts);
}

// Square box truss along z (arms) or y (mast), with zigzag bracing on all four sides.
function boxTruss([width, height, depth], chord, bays) {
  const alongZ = depth > height;
  const length = Math.max(height, depth);
  const half = (width - chord) / 2;
  const at = (u, v, s) => (alongZ ? [u, v, s] : [u, s, v]);
  const corners = [[-half, -half], [half, -half], [half, half], [-half, half]];
  const parts = corners.map(([u, v]) => beam(at(u, v, -length / 2), at(u, v, length / 2), chord));
  const inner = length / 2 - chord / 2;
  const step = (inner * 2) / bays;
  for (let bay = 0; bay <= bays; bay++) {
    const s = -inner + bay * step;
    corners.forEach(([u, v], i) => {
      const [u2, v2] = corners[(i + 1) % 4];
      parts.push(beam(at(u, v, s), at(u2, v2, s), chord * 0.7));
      if (bay < bays) parts.push(beam(at(u, v, s), at(u2, v2, s + step), chord * 0.6));
    });
  }
  return merge(parts);
}

// Fills the same box as the plain piece, so motion and outline do not change.
export function latticeGeometry({ size, swings }, index) {
  if (swings) return boxTruss(size, 0.2, 5);
  if (size[0] < 1) return boxTruss(size, 0.12, 12);
  return wall(size, index % 2 === 1);
}
