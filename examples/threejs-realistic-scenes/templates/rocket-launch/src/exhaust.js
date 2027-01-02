import * as THREE from "three";
import { IGNITION, LIFTOFF, ROCKET, rocketClimb, seeded } from "./config.js";

// Placeholder flame: unlit cones, hung from the nozzle plane.
export function createFlame() {
  const flame = new THREE.Group();
  const outer = new THREE.MeshBasicMaterial({ color: "#ff8a2a" });
  const inner = new THREE.MeshBasicMaterial({ color: "#fff0b8" });
  const cone = (x, radius, length, material) => {
    const mesh = new THREE.Mesh(new THREE.ConeGeometry(radius, length, 20).rotateX(Math.PI).translate(0, -length / 2, 0), material);
    mesh.position.x = x;
    flame.add(mesh);
  };
  const { core, booster } = ROCKET;
  cone(0, core.radius * 0.7, 20, inner);
  for (const side of [-1, 1]) cone(side * booster.offsetX, booster.radius * 0.95, 26, outer);
  const update = (t) => {
    const thrust = THREE.MathUtils.smoothstep(t, IGNITION, LIFTOFF);
    flame.visible = thrust > 0;
    flame.scale.set(1, Math.max(0.001, thrust * (1 + 0.06 * Math.sin(t * 47))), 1);
  };
  return { flame, update };
}

const GROUND_PUFFS = 90;
const TRAIL_PUFFS = 60;

function smokePuffs() {
  const random = seeded(11);
  const ground = Array.from({ length: GROUND_PUFFS }, (_, i) => ({
    birth: IGNITION + 0.2 + (i / GROUND_PUFFS) * 4,
    angle: random() * Math.PI * 2, reach: 18 + random() * 34, size: 4 + random() * 5, trail: false,
  }));
  const trail = Array.from({ length: TRAIL_PUFFS }, (_, i) => ({
    birth: LIFTOFF + 1.4 + (i / TRAIL_PUFFS) * 5,
    angle: random() * Math.PI * 2, reach: 1 + random() * 3, size: 2.5 + random() * 2, trail: true,
  }));
  return [...ground, ...trail];
}

// Placeholder smoke: opaque grey balls whose position depends only on their age.
export function createSmoke() {
  const puffs = smokePuffs();
  const material = new THREE.MeshLambertMaterial({ color: "#c9c6c1", flatShading: true });
  const smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), material, puffs.length);
  smoke.frustumCulled = false;
  const matrix = new THREE.Matrix4();
  const update = (t) => {
    puffs.forEach(({ birth, angle, reach, size, trail }, i) => {
      const age = Math.max(0, t - birth);
      const radius = size * (1 - Math.exp(-age * 1.1));
      const distance = reach * (1 - Math.exp(-age * 0.8));
      const y = trail ? ROCKET.nozzleY + rocketClimb(birth) - 22 : radius * 0.5 + age * 0.5;
      matrix.makeScale(radius, radius * 0.85, radius)
        .setPosition(Math.cos(angle) * distance, y, Math.sin(angle) * distance);
      smoke.setMatrixAt(i, matrix);
    });
    smoke.instanceMatrix.needsUpdate = true;
  };
  return { smoke, update };
}
