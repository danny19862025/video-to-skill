// Turns the walk into a full set of joints: legs from walk.js, arms from two-bone IK.
import * as THREE from "three";
import { CYCLE, pose } from "./walk.js";

export const BIND = {
  pelvis: [0, 0.875, 0], chest: [0, 1.345, 0], head: [0, 1.597, 0],
  hip: 0.095, knee: 0.435, ankle: 0.085, shoulder: [0.178, 1.395], elbow: 1.125, wrist: 0.88,
};
const ARM = { upper: 0.27, lower: 0.245 };
const v = (x, y, z) => new THREE.Vector3(x, y, z);

function elbowFor(shoulder, wrist, pole) {
  const line = wrist.clone().sub(shoulder);
  const length = Math.min(line.length(), ARM.upper + ARM.lower - 1e-3);
  line.normalize();
  const along = (ARM.upper ** 2 - ARM.lower ** 2 + length ** 2) / (2 * length);
  const out = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
  const elbow = shoulder.clone().addScaledVector(line, along).addScaledVector(out, Math.sqrt(Math.max(0, ARM.upper ** 2 - along ** 2)));
  return { elbow, wrist: shoulder.clone().addScaledVector(line, length) };
}

const frame = (position, x, y, z) => ({ position: v(...position), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ")) });

export function joints(t) {
  const p = pose(t);
  const pelvis = frame([p.pelvis.x, p.pelvis.y, p.pelvis.z], 0, p.pelvis.yaw, p.pelvis.roll);
  const chest = frame([p.chest.x, p.chest.y, p.chest.z], -0.06, p.chest.yaw, p.chest.roll);
  const head = frame([p.head.x, p.head.y, p.head.z], -0.03, p.chest.yaw * 0.25, 0);
  const shoulders = [-1, 1].map((side) =>
    v(side * BIND.shoulder[0], BIND.shoulder[1] - BIND.chest[1], 0).applyQuaternion(chest.turn).add(chest.position));

  // The left hand trails the arm swing a little, which makes the arm feel heavy.
  const late = pose(t - 0.07).armSwing;
  const leftHand = v(shoulders[0].x - 0.06, shoulders[0].y - 0.49 + 0.05 * late ** 2, shoulders[0].z - 0.03 - 0.44 * Math.sin(late));
  const grip = v(p.chest.x + 0.2, p.chest.y - 0.02, p.chest.z - 0.27);
  const arms = [
    { shoulder: shoulders[0], ...elbowFor(shoulders[0], leftHand, v(-0.25, 0, 1)) },
    { shoulder: shoulders[1], ...elbowFor(shoulders[1], grip, v(0.45, -1, 0.3)) },
  ];

  const legs = p.legs.map((leg, i) => {
    // Toes stay flat while the heel peels up, then straighten early in the swing.
    const phase = (((t / CYCLE + (i ? 0.5 : 0)) % 1) + 1) % 1;
    const swing = THREE.MathUtils.smoothstep(phase, 0.62, 0.74);
    return { hip: v(...leg.hip), knee: v(...leg.knee), ankle: v(...leg.ankle), pitch: leg.pitch, toe: leg.pitch < 0 ? leg.pitch * swing : leg.pitch };
  });
  return { pelvis, chest, head, arms, legs, grip };
}

// Moves a point of the standing body to where the torso is now.
const a = v(0, 0, 0), b = v(0, 0, 0);
export function followTorso(x, y, z, { pelvis, chest }, out) {
  const upper = THREE.MathUtils.smoothstep(y, 0.95, 1.25);
  a.set(x, y - BIND.pelvis[1], z).applyQuaternion(pelvis.turn).add(pelvis.position);
  b.set(x, y - BIND.chest[1], z).applyQuaternion(chest.turn).add(chest.position);
  return out.lerpVectors(a, b, upper);
}
