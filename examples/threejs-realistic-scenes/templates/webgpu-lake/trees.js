import * as THREE from "three/webgpu";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { landHeight } from "./land.js";

// Same numbers on every load, so two screenshots can be compared.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// White needles on black, used as the cut-out mask of a flat card.
function needleMask() {
  const canvas = Object.assign(document.createElement("canvas"), { width: 512, height: 256 });
  const pen = canvas.getContext("2d");
  const random = seeded(11);
  pen.fillRect(0, 0, 512, 256);
  pen.strokeStyle = "#fff";
  const line = (x1, y1, x2, y2, width) => {
    pen.lineWidth = width;
    pen.beginPath(); pen.moveTo(x1, y1); pen.lineTo(x2, y2); pen.stroke();
  };
  line(0, 128, 490, 128, 9);
  for (let x = 6; x < 500; x += 8)
    for (const side of [-1, 1]) {
      const reach = (1 - x / 540) * 105 * (0.7 + 0.5 * random());
      line(x, 128, x + reach * 0.55, 128 + side * reach, 4);
    }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

function pine(height, layers, perLayer) {
  const random = seeded(4);
  const cards = [];
  for (let layer = 0; layer < layers; layer++) {
    const up = layer / layers;
    const length = height * 0.3 * (1 - up) + 0.35;
    for (let i = 0; i < perLayer; i++)
      for (const roll of [0.5, -0.5])
        cards.push(new THREE.PlaneGeometry(length, length * 0.6)
          .translate(length / 2, 0, 0).rotateX(Math.PI / 2 + roll).rotateZ(-0.35)
          .rotateY(((i + random() * 0.6) / perLayer) * Math.PI * 2 + layer)
          .translate(0, height * (0.1 + 0.88 * up), 0));
  }
  return mergeGeometries(cards);
}

export function forest(count) {
  const random = seeded(7);
  const between = (low, high) => low + (high - low) * random();
  const spots = [];
  for (let tries = 0; tries < 200000 && spots.length < count; tries++) {
    const x = between(-190, 190), z = between(-230, 70), y = landHeight(x, z, true);
    const slope = Math.hypot(landHeight(x + 1, z, true) - y, landHeight(x, z + 1, true) - y);
    const nearCamera = Math.hypot(x, z - 62) < 16;
    if (y < 1 || y > between(10, 36) || slope > 0.9 || nearCamera) continue;
    spots.push({ x, y, z, size: between(0.55, 1.35), turn: between(0, 6.28), tint: between(0.6, 1.3) });
  }
  const needles = new THREE.MeshStandardNodeMaterial({ color: 0x2b4023, alphaMap: needleMask(), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9 });
  const bark = new THREE.MeshStandardNodeMaterial({ color: 0x4a3526, roughness: 1 });
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const tint = new THREE.Color();
  const group = new THREE.Group();
  for (const [geometry, material] of [[pine(9, 15, 7), needles], [new THREE.CylinderGeometry(0.04, 0.2, 8.6, 6).translate(0, 4.1, 0), bark]]) {
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
    spots.forEach((spot, i) => {
      matrix.compose(new THREE.Vector3(spot.x, spot.y - 0.25, spot.z), turn.setFromAxisAngle(up, spot.turn), new THREE.Vector3().setScalar(spot.size));
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, tint.setScalar(spot.tint));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
