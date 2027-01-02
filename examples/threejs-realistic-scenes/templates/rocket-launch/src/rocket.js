import * as THREE from "three";
import { ROCKET } from "./config.js";
import { flat } from "./materials.js";
import { createDetailedRocket } from "./rocketDetail.js";

function stage({ radius, height, noseHeight }, engineHeight) {
  const group = new THREE.Group();
  const add = (geometry, material, y) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    group.add(mesh);
  };
  add(new THREE.CylinderGeometry(radius * 0.45, radius * 0.8, engineHeight, 20), flat.alloy, engineHeight / 2);
  add(new THREE.CylinderGeometry(radius, radius, height, 32), flat.paint, engineHeight + height / 2);
  add(new THREE.ConeGeometry(radius, noseHeight, 32), flat.paint, engineHeight + height + noseHeight / 2);
  return group;
}

function createPlainRocket() {
  const { core, booster, engineHeight } = ROCKET;
  const rocket = new THREE.Group();
  const coreStage = stage(core, engineHeight);
  const interstage = new THREE.Mesh(new THREE.CylinderGeometry(core.radius + 0.02, core.radius + 0.02, 2.5, 32), flat.composite);
  interstage.position.y = 33;
  coreStage.add(interstage);
  rocket.add(coreStage);
  for (const side of [-1, 1]) {
    const boosterStage = stage(booster, engineHeight);
    boosterStage.position.x = side * booster.offsetX;
    rocket.add(boosterStage);
  }
  return rocket;
}

// Origin is the nozzle exit plane.
export function createRocket() {
  const rocket = new THREE.Group();
  const plain = createPlainRocket();
  const detailed = createDetailedRocket();
  rocket.add(plain, detailed);
  const setDetailed = (on) => {
    plain.visible = !on;
    detailed.visible = on;
  };
  return { rocket, setDetailed };
}
