import * as THREE from "three";
import { ROCKET, TOWER, seeded } from "./config.js";
import { latticeGeometry } from "./lattice.js";
import { flat } from "./materials.js";
import { seededSurface } from "./shapes.js";

const GRAVITY = 9.81;
const X_AXIS = new THREE.Vector3(1, 0, 0);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const ARM_LENGTH = TOWER.x - TOWER.width / 2 - ROCKET.core.radius - 0.1;
const ARM_STOREYS = [5, 6];

// Each piece is a box of `size`, turned by `yaw`, that tumbles about its local x axis.
// `endAngle` leaves it lying flat.
function towerPieces() {
  const { x, width, storeyHeight, storeys, panelDepth, breakStart } = TOWER;
  const random = seeded(7);
  const pieces = [];
  const inset = (width - panelDepth) / 2;
  const add = (piece) => {
    const restY = (piece.size[1] * Math.abs(Math.cos(piece.endAngle)) + piece.size[2] * Math.abs(Math.sin(piece.endAngle))) / 2
      + pieces.length * 0.02;
    pieces.push({ ...piece, restY, fallTime: Math.sqrt((2 * (piece.position[1] - restY)) / GRAVITY) });
  };
  for (let storey = storeys - 1; storey >= 0; storey--) {
    const y = (storey + 0.5) * storeyHeight;
    const breakAt = breakStart + (storeys - 1 - storey) * 0.22;
    const halfTurns = () => Math.PI * (0.5 + Math.ceil(random() * 2));
    for (const side of [1, -1]) {
      add({
        size: [width - 2 * panelDepth, storeyHeight - 0.3, panelDepth], yaw: Math.PI / 2, endAngle: -halfTurns(),
        position: [x + side * inset, y, 0], velocity: [(side > 0 ? 7 : 4) + random(), 0, (random() - 0.5) * 3], breakAt,
      });
      add({
        size: [width, storeyHeight - 0.3, panelDepth], yaw: 0, endAngle: side * halfTurns(),
        position: [x, y, side * inset], velocity: [3 + random() * 3, 0, side * (3 + random() * 3)], breakAt,
      });
    }
    if (ARM_STOREYS.includes(storey)) {
      add({
        size: [1.4, 1.4, ARM_LENGTH], yaw: Math.PI / 2, endAngle: Math.PI, swings: true,
        position: [x - width / 2, y, 0], velocity: [4, 0, -3], breakAt,
      });
    }
  }
  add({
    size: [0.6, 10, 0.6], yaw: 0, endAngle: Math.PI / 2,
    position: [x, storeys * storeyHeight + 5, 0], velocity: [5, 0, 2], breakAt: breakStart,
  });
  return pieces;
}

export const pieces = towerPieces();

// Scripted ballistic fall with no collisions. Returns the piece's pose at time t.
export function pieceState(piece, t) {
  const fall = THREE.MathUtils.clamp(t - piece.breakAt, 0, piece.fallTime);
  const angle = (piece.endAngle * fall) / piece.fallTime;
  const reach = (piece.size[1] * Math.abs(Math.cos(angle)) + piece.size[2] * Math.abs(Math.sin(angle))) / 2;
  const position = new THREE.Vector3(...piece.position).addScaledVector(new THREE.Vector3(...piece.velocity), fall);
  position.y = Math.max(piece.position[1] - 0.5 * GRAVITY * fall ** 2, reach, piece.restY);
  let yaw = piece.yaw;
  if (piece.swings) {
    yaw += THREE.MathUtils.smoothstep(t, 0.1, 1.4) * -1.75;
    position.x -= (Math.sin(yaw) * ARM_LENGTH) / 2;
    position.z -= (Math.cos(yaw) * ARM_LENGTH) / 2;
  }
  const quaternion = new THREE.Quaternion().setFromAxisAngle(Y_AXIS, yaw)
    .multiply(new THREE.Quaternion().setFromAxisAngle(X_AXIS, angle));
  return { position, quaternion };
}

export function createTower() {
  const tower = new THREE.Group();
  const plain = pieces.map(({ size }, i) => seededSurface(new THREE.BoxGeometry(...size), i));
  const lattice = pieces.map((piece, i) => seededSurface(latticeGeometry(piece, i), i));
  const meshes = plain.map((geometry) => new THREE.Mesh(geometry, flat.steel));
  tower.add(...meshes);
  // `simulated` gives a piece's pose from the physics recording. Without it the scripted fall plays.
  const update = (t, simulated) => meshes.forEach((mesh, i) => {
    const { position, quaternion } = simulated && t >= TOWER.breakStart ? simulated(i, t) : pieceState(pieces[i], t);
    mesh.position.copy(position);
    mesh.quaternion.copy(quaternion);
  });
  const setDetailed = (on) => meshes.forEach((mesh, i) => { mesh.geometry = (on ? lattice : plain)[i]; });
  return { tower, update, setDetailed };
}
