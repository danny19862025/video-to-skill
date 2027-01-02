// Plain street made of boxes, and the layout that the detailed street shares.
import * as THREE from "three";
import { PERIOD } from "./walk.js";

export const HALF_WIDTH = 2.7;
export const HOUSES = 5; // per side, per repeat
export const HOUSE = PERIOD / HOUSES;
export const FAR = 96;

// The road is level near the walker, then falls away over a hill toward the sea. New
// houses join the row behind that crest, which hides the point where the street repeats.
export const groundY = (z) => -0.0095 * Math.max(0, -z - 20) ** 2;

const COLORS = [0xb5654a, 0xd9b36c, 0x7f9a8c, 0xc98a76, 0x8a93b5, 0xd2c3a5, 0x9c5f6b, 0x6f8fa3, 0xcfa07a, 0xa9a37c];
const HEIGHTS = [7.2, 9.1, 6.4, 8.3, 7.7, 8.8, 6.9, 9.4, 7.4, 8.1];
const flat = (color) => new THREE.MeshLambertMaterial({ color });

function box(parent, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

// Built facing +x with the front wall at x = 0.
function house(index) {
  const group = new THREE.Group();
  const height = HEIGHTS[index];
  box(group, [5, height + 30, HOUSE - 0.06], [-2.5, height / 2 - 15, 0], flat(COLORS[index]));
  box(group, [5.3, 0.3, HOUSE], [-2.5, height, 0], flat(0x4a3b38));
  const glass = flat(0xf2cf7a);
  box(group, [0.08, 1.7, 2.3], [0.02, 1.35, -0.5], glass);
  box(group, [0.08, 2.1, 0.85], [0.02, 1.05, 1.5], flat(0x3d4a44));
  box(group, [0.9, 0.1, 3.0], [0.45, 2.45, -0.5], flat(index % 2 ? 0xa33b35 : 0x2f5d54));
  for (let y = 3.9; y < height - 1; y += 2.3)
    for (const z of [-1.3, 1.1]) box(group, [0.08, 1.2, 0.8], [0.02, y, z], glass);
  box(group, [0.5, 0.06, 0.5], [0.55, 0.74, -1.1], flat(0xe6e0d4));
  box(group, [0.07, 0.74, 0.07], [0.55, 0.37, -1.1], flat(0x2b2b2e));
  box(group, [0.34, 0.45, 0.34], [0.5, 0.225, -0.3], flat(0x7a4a32));
  return group;
}

export function createStreet(scene) {
  const roadShape = new THREE.PlaneGeometry(12, FAR + 12, 1, 240).rotateX(-Math.PI / 2).translate(0, 0, (12 - FAR) / 2);
  const points = roadShape.attributes.position;
  for (let i = 0; i < points.count; i++) points.setY(i, groundY(points.getZ(i)));
  roadShape.computeVertexNormals();
  const road = new THREE.Mesh(roadShape, flat(0x6a6a72));
  road.receiveShadow = true;
  scene.add(road);

  const boxes = new THREE.Group();
  scene.add(boxes);
  const houses = [];
  const repeats = Math.ceil((FAR + 12) / PERIOD);
  for (let i = 0; i < repeats * HOUSES; i++)
    for (const side of [-1, 1]) {
      const group = house(((i % HOUSES) + (side > 0 ? HOUSES : 0)) % COLORS.length);
      group.position.x = side * HALF_WIDTH;
      if (side > 0) group.rotation.y = Math.PI;
      houses.push({ group, along: i * HOUSE });
      boxes.add(group);
    }

  // Paving rows and string lights, one instanced mesh each.
  const rowStep = PERIOD / 40;
  const rowCount = Math.round((FAR + 12) / rowStep);
  const rows = new THREE.InstancedMesh(new THREE.BoxGeometry(HALF_WIDTH * 2, 0.02, 0.05), flat(0x4c4c55), rowCount);
  const perString = 15;
  const stringCount = Math.round((FAR + 12) / HOUSE);
  const bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: 0xffdf9a }), stringCount * perString);
  rows.frustumCulled = bulbs.frustumCulled = false;
  scene.add(rows, bulbs);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1500).rotateX(-Math.PI / 2), flat(0x2f6f8f));
  sea.position.set(0, groundY(-62), -62 - 750);
  scene.add(sea);

  const matrix = new THREE.Matrix4();
  const update = (walked) => {
    const length = repeats * PERIOD;
    for (const { group, along } of houses) {
      const z = 12 - ((((along - walked) % length) + length) % length);
      group.position.z = z;
      group.position.y = groundY(z);
      group.visible = z > -FAR + HOUSE;
    }
    for (let i = 0; i < rowCount; i++) {
      const z = 12 - i * rowStep + (walked % rowStep);
      rows.setMatrixAt(i, matrix.makeTranslation(0, groundY(z) + 0.005, z));
    }
    for (let s = 0; s < stringCount; s++) {
      const z = 12 - s * HOUSE + (walked % HOUSE);
      for (let b = 0; b < perString; b++) {
        const x = ((b + 0.5) / perString - 0.5) * 2 * HALF_WIDTH;
        bulbs.setMatrixAt(s * perString + b, matrix.makeTranslation(x, groundY(z) + 4.3, z));
      }
    }
    rows.instanceMatrix.needsUpdate = bulbs.instanceMatrix.needsUpdate = true;
  };
  return { road, rows, boxes, sea, cubes: bulbs, update };
}
