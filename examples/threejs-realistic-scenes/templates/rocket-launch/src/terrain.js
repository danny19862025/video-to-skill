import * as THREE from "three";
import { PEAKS, ROCKET, seeded } from "./config.js";
import { createLandscape } from "./landscape.js";
import { flat } from "./materials.js";
import { castAndReceive } from "./shapes.js";

function peak([x, z, height, radius], index) {
  const group = new THREE.Group();
  const snowline = 0.62;
  const capRadius = radius * (1 - snowline);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(capRadius, radius, height * snowline, 7), flat.facetedRock);
  base.position.y = (height * snowline) / 2;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(capRadius, height * (1 - snowline), 7), flat.facetedSnow);
  cap.position.y = height * (1 + snowline) / 2;
  group.add(base, cap);
  group.position.set(x, 0, z);
  group.rotation.y = index * 1.3;
  return group;
}

function boulders() {
  const group = new THREE.Group();
  const random = seeded(3);
  const geometry = new THREE.DodecahedronGeometry(1);
  for (let i = 0; i < 70; i++) {
    const mesh = new THREE.Mesh(geometry, flat.facetedRock);
    const angle = random() * Math.PI * 2;
    const distance = 60 + random() * 260;
    const size = 0.6 + random() ** 3 * 4;
    mesh.position.set(Math.cos(angle) * distance, size * 0.3, Math.sin(angle) * distance);
    mesh.scale.set(size * 1.3, size * 0.8, size);
    mesh.rotation.y = random() * 6;
    group.add(mesh);
  }
  return group;
}

// [size, centre] of each concrete block: the slab, then the launch stand.
export const padBlocks = [
  [[52, 0.6, 40], [6, -0.28, 0]],
  ...[-3.6, 3.6].flatMap((z) => [
    [[17, 1, 1.4], [0, ROCKET.nozzleY + 0.5, z]],
    ...[-7.4, 7.4].map((x) => [[1.4, ROCKET.nozzleY, 1.4], [x, ROCKET.nozzleY / 2, z]]),
  ]),
];

function pad() {
  const group = new THREE.Group();
  for (const [size, position] of padBlocks) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), flat.concrete);
    mesh.position.set(...position);
    group.add(mesh);
  }
  return group;
}

export function createTerrain() {
  const terrain = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), flat.facetedRock);
  const plain = new THREE.Group();
  const peaks = PEAKS.map(peak);
  const plainBoulders = boulders();
  castAndReceive(plainBoulders);
  ground.receiveShadow = true;
  plain.add(ground, ...peaks, plainBoulders);
  const { landscape: natural, casters } = createLandscape();
  const plainCasters = peaks.flatMap((group) => group.children);
  const padBlocks = pad();
  castAndReceive(padBlocks);
  terrain.add(plain, natural, padBlocks);
  const setNatural = (on) => {
    plain.visible = !on;
    natural.visible = on;
  };
  return { terrain, setNatural, farCasters: (on) => (on ? casters : plainCasters) };
}
