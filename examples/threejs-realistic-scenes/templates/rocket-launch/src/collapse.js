import RAPIER from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import { LOOP, ROCKET, TOWER, rocketClimb } from "./config.js";
import { groundHeight } from "./landscape.js";
import { padBlocks } from "./terrain.js";
import { pieces, pieceState } from "./tower.js";

const START = TOWER.breakStart;
const FPS = 60;
const SUBSTEPS = 2;
const STEEL_DENSITY = 900;
// Exhaust strength. Much more and the base kicks out so far that the top swings into the rocket.
const PUSH = 110;
const TOWER_PARTS = 0x0001;
const ARMS = 0x0002;
const SURROUNDINGS = 0x0004;
// Arms rest against the tower wall, so they only collide with the ground and the rocket.
const TOWER_GROUPS = (TOWER_PARTS << 16) | TOWER_PARTS | SURROUNDINGS;
const ARM_GROUPS = (ARMS << 16) | SURROUNDINGS;
const SURROUNDING_GROUPS = (SURROUNDINGS << 16) | 0xffff;
const UP = new THREE.Vector3(0, 1, 0);

// [from, to, thickness] for each bar that matters when pieces hit each other.
function wallBars([width, height]) {
  const x = (width - 0.5) / 2;
  const y = (height - 0.36) / 2;
  const bars = [[[-x, -height / 2], [-x, height / 2], 0.5], [[x, -height / 2], [x, height / 2], 0.5]];
  for (const level of [-y, 0, y]) bars.push([[-x + 0.25, level], [x - 0.25, level], 0.36]);
  for (const [low, high] of [[-y, 0], [0, y]]) bars.push([[-x, low], [x, high], 0.24], [[x, low], [-x, high], 0.24]);
  return bars;
}

function addColliders(world, body, { size, swings }) {
  const add = (shape) => world.createCollider(shape.setDensity(STEEL_DENSITY).setFriction(0.7).setRestitution(0.12)
    .setCollisionGroups(swings ? ARM_GROUPS : TOWER_GROUPS), body);
  if (size[2] !== TOWER.panelDepth || size[0] < 1) {
    add(RAPIER.ColliderDesc.cuboid(...size.map((s) => s / 2)));
    return;
  }
  for (const [from, to, thickness] of wallBars(size)) {
    const along = new THREE.Vector3(to[0] - from[0], to[1] - from[1], 0);
    const length = along.length();
    const turn = new THREE.Quaternion().setFromUnitVectors(UP, along.normalize());
    add(RAPIER.ColliderDesc.cuboid(thickness / 2, length / 2, thickness / 2)
      .setTranslation((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0).setRotation(turn));
  }
}

function addSurroundings(world) {
  const fixed = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
  const add = (shape) => world.createCollider(shape.setFriction(0.9).setCollisionGroups(SURROUNDING_GROUPS), fixed);
  for (const [size, position] of padBlocks) add(RAPIER.ColliderDesc.cuboid(...size.map((s) => s / 2)).setTranslation(...position));
  add(RAPIER.ColliderDesc.cuboid(26, 5, 20).setTranslation(6, -4.98, 0));
  const cells = 44;
  const spacing = 4;
  const vertices = [];
  const triangles = [];
  for (let row = 0; row <= cells; row++) for (let column = 0; column <= cells; column++) {
    const x = (column - cells / 2) * spacing + 20;
    const z = (row - cells / 2) * spacing;
    vertices.push(x, groundHeight(x, z), z);
    if (row === cells || column === cells) continue;
    const a = row * (cells + 1) + column;
    triangles.push(a, a + cells + 1, a + 1, a + 1, a + cells + 1, a + cells + 2);
  }
  add(RAPIER.ColliderDesc.trimesh(new Float32Array(vertices), new Uint32Array(triangles)));
  return fixed;
}

function addRocket(world) {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());
  const stage = (x, { radius, height, noseHeight }) => {
    const half = (ROCKET.engineHeight + height + noseHeight * 0.5) / 2;
    world.createCollider(RAPIER.ColliderDesc.cylinder(half, radius).setTranslation(x, half, 0).setCollisionGroups(SURROUNDING_GROUPS), body);
  };
  stage(0, ROCKET.core);
  for (const side of [-1, 1]) stage(side * ROCKET.booster.offsetX, ROCKET.booster);
  return body;
}

// Which pieces are bolted together, where, and when each bolt gives way on its own.
function bolts() {
  const { x, width, storeyHeight, storeys } = TOWER;
  const walls = Array.from({ length: storeys }, () => []);
  pieces.forEach((piece, i) => {
    if (piece.size[2] === TOWER.panelDepth && piece.size[0] > 1) walls[Math.floor(piece.position[1] / storeyHeight)].push(i);
  });
  const found = [];
  const reach = width / 2 - 0.3;
  walls.forEach((storey, level) => {
    const [east, south, west, north] = storey;
    const middle = (level + 0.5) * storeyHeight;
    const gives = START + 0.7 + (storeys - level) * 0.15;
    for (const [a, sx] of [[east, 1], [west, -1]]) for (const [b, sz] of [[south, 1], [north, -1]]) {
      found.push({ a, b, at: [x + sx * reach, middle, sz * reach], gives: level < 2 ? START + 0.15 : gives + (sx + sz) * 0.09 });
    }
    storey.forEach((wall, side) => {
      const { position } = pieces[wall];
      // The base lets go first, rocket side last, so the tower leans away as it drops.
      if (level === 0) found.push({ a: wall, b: null, at: [position[0], 0, position[2]], gives: START + [0, 0.08, 0.22, 0.08][side] });
      else found.push({ a: wall, b: walls[level - 1][side], at: [position[0], level * storeyHeight, position[2]], gives: level < 3 ? START + 0.1 : gives + side * 0.07 });
    });
  });
  pieces.forEach((piece, i) => {
    if (piece.swings) found.push({ a: i, b: walls[Math.floor(piece.position[1] / storeyHeight)][2], at: piece.position, gives: START + 0.9 });
    else if (piece.size[0] < 1) found.push({ a: i, b: walls[storeys - 1][3], at: [x, storeys * storeyHeight, 0], gives: START + 1.2 });
  });
  return found;
}

const vector = ({ x, y, z }) => new THREE.Vector3(x, y, z);
const turn = ({ x, y, z, w }) => new THREE.Quaternion(x, y, z, w);

function fasten(world, bodies, ground, { a, b, at, gives }) {
  const first = bodies[a];
  const second = b === null ? ground : bodies[b];
  const point = new THREE.Vector3(...at);
  const local = (body) => {
    const back = turn(body.rotation()).invert();
    return [point.clone().sub(vector(body.translation())).applyQuaternion(back), back];
  };
  const [anchorA, frameA] = local(first);
  const [anchorB, frameB] = local(second);
  const joint = world.createImpulseJoint(RAPIER.JointData.fixed(anchorA, frameA, anchorB, frameB), first, second, true);
  // Distance and twist between the two halves of the bolt show how badly it is overloaded.
  const strained = () => {
    const [qa, qb] = [turn(first.rotation()), turn(second.rotation())];
    const gap = anchorA.clone().applyQuaternion(qa).add(vector(first.translation()))
      .distanceTo(anchorB.clone().applyQuaternion(qb).add(vector(second.translation())));
    return gap > 0.3 || qa.multiply(frameA).angleTo(qb.multiply(frameB)) > 0.2;
  };
  // A bolt under load lets go with a jolt, which is what sets the freed walls spinning.
  const pop = () => {
    const apart = vector(first.translation()).sub(vector(second.translation())).normalize();
    for (const [body, way] of [[first, 1], [second, -1]]) {
      if (!body.isDynamic()) continue;
      const jolt = apart.clone().multiplyScalar(way * body.mass() * 1.5);
      body.applyImpulseAtPoint(jolt, anchorA.clone().applyQuaternion(turn(first.rotation())).add(vector(first.translation())), true);
      body.applyTorqueImpulse(jolt.cross(UP).multiplyScalar(1.6), true);
    }
  };
  return { joint, gives, strained, pop };
}

// Exhaust shoves anything beside the plume outwards, harder when closer.
function blast(body, nozzle, seconds) {
  const { x, y, z } = body.translation();
  const below = nozzle - y;
  if (below < -4 || below > 34) return;
  const away = Math.hypot(x, z);
  const push = (body.mass() * PUSH * seconds) / (away + 4);
  body.applyImpulse({ x: (x / away) * push, y: push * 0.12, z: (z / away) * push }, true);
}

// Simulates the whole collapse once and records it, so any moment can be replayed exactly.
export async function bakeCollapse() {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = 1 / (FPS * SUBSTEPS);
  world.numSolverIterations = 8;
  const ground = addSurroundings(world);
  const rocket = addRocket(world);
  const bodies = pieces.map((piece) => {
    const { position, quaternion } = pieceState(piece, START);
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z).setRotation(quaternion).setAngularDamping(0.15).setCcdEnabled(true));
    addColliders(world, body, piece);
    return body;
  });
  let holding = bolts().map((bolt) => fasten(world, bodies, ground, bolt));
  const frames = Math.round((LOOP - START) * FPS) + 1;
  const record = new Float32Array(frames * pieces.length * 7);
  rocket.setTranslation({ x: 0, y: ROCKET.nozzleY + rocketClimb(START), z: 0 }, true);
  for (let frame = 0; frame < frames; frame++) {
    bodies.forEach((body, i) => {
      const p = body.translation();
      const q = body.rotation();
      record.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], (frame * pieces.length + i) * 7);
    });
    for (let step = 1; step <= SUBSTEPS; step++) {
      const t = START + (frame + step / SUBSTEPS) / FPS;
      const nozzle = ROCKET.nozzleY + rocketClimb(t);
      rocket.setNextKinematicTranslation({ x: 0, y: nozzle, z: 0 });
      holding = holding.filter(({ joint, gives, strained, pop }) => {
        if (t < gives && !strained()) return true;
        pop();
        world.removeImpulseJoint(joint, true);
        return false;
      });
      for (const body of bodies) blast(body, nozzle, world.timestep);
      world.step();
    }
  }
  world.free();
  return { record, frames };
}

const nextPosition = new THREE.Vector3();
const nextTurn = new THREE.Quaternion();

export function recordedState({ record, frames }, i, t) {
  const exact = THREE.MathUtils.clamp((t - START) * FPS, 0, frames - 1);
  const frame = Math.min(Math.floor(exact), frames - 2);
  const at = (frame * pieces.length + i) * 7;
  const then = at + pieces.length * 7;
  return {
    position: new THREE.Vector3().fromArray(record, at).lerp(nextPosition.fromArray(record, then), exact - frame),
    quaternion: new THREE.Quaternion().fromArray(record, at + 3).slerp(nextTurn.fromArray(record, then + 3), exact - frame),
  };
}
