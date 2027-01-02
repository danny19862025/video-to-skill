import * as THREE from "three";
import { seeded } from "./world.js";
import RAPIER from "@dimforge/rapier3d-compat";

// chunks: [{ position: [x, y, z], size: [w, h, d], breakAt: seconds }]
export async function bakeCollapse(chunks, { seconds = 6, fps = 60, floor = 0, seed = 5 } = {}) {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = 1 / fps;
  world.createCollider(RAPIER.ColliderDesc.cuboid(500, 1, 500).setTranslation(0, floor - 1, 0));
  const random = seeded(seed);
  const bodies = chunks.map(({ position, size }) => {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(...position));
    world.createCollider(RAPIER.ColliderDesc.cuboid(...size.map((s) => s * 0.49)).setRestitution(0.1), body);
    return body;
  });
  const frames = Math.ceil(seconds * fps) + 1;
  const record = new Float32Array(frames * chunks.length * 7);
  for (let f = 0; f < frames; f++) {
    bodies.forEach((body, i) => {
      if (body.isFixed() && f / fps >= chunks[i].breakAt) {
        body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
        const spin = () => (random() - 0.5) * 2.5;
        body.setAngvel({ x: spin(), y: spin(), z: spin() }, true);
      }
      const p = body.translation(), q = body.rotation();
      record.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], (f * chunks.length + i) * 7);
    });
    world.step();
  }
  world.free();
  return { record, frames, fps, count: chunks.length };
}

export function playCollapse(mesh, chunks, { record, frames, fps, count }, t) {
  const f = THREE.MathUtils.clamp(Math.round(t * fps), 0, frames - 1);
  const matrix = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const at = (f * count + i) * 7;
    matrix.compose(p.fromArray(record, at), q.fromArray(record, at + 3), s.fromArray(chunks[i].size));
    mesh.setMatrixAt(i, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}
