// The jointed body: one skeleton, with every solid part shaped in code and bound to it.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { BIND, joints } from "./rig.js";

const NAMES = ["pelvis", "chest", "head", "thighL", "shinL", "footL", "toeL", "thighR", "shinR", "footR", "toeR",
  "upperArmL", "foreArmL", "handL", "upperArmR", "foreArmR", "handR"];
const BONE = Object.fromEntries(NAMES.map((name, i) => [name, i]));
const TAU = Math.PI * 2;
const { smoothstep, lerp, clamp } = THREE.MathUtils;
const [SHOULDER_X, SHOULDER_Y] = BIND.shoulder;
const TOE = [BIND.ankle - 0.07, -0.135];

const bindPoint = (name) => {
  const side = name.endsWith("L") ? -1 : 1;
  const points = {
    pelvis: BIND.pelvis, chest: BIND.chest, head: BIND.head,
    thigh: [side * BIND.hip, 0.875, 0], shin: [side * BIND.hip, BIND.knee, 0], foot: [side * BIND.hip, BIND.ankle, 0],
    toe: [side * BIND.hip, ...TOE], upperArm: [side * SHOULDER_X, SHOULDER_Y, 0], foreArm: [side * SHOULDER_X, BIND.elbow, 0], hand: [side * SHOULDER_X, BIND.wrist, 0],
  };
  return points[name.replace(/[LR]$/, "")];
};

// Rings of points joined into a tube. shape(s, angle) gives the point, bones(s) the weights.
function tube(rings, around, shape, bones, { closeEnd = false, uv = [1, 1] } = {}) {
  const position = [], coords = [], index = [], skinIndex = [], skinWeight = [];
  for (let r = 0; r <= rings; r++)
    for (let c = 0; c <= around; c++) {
      const s = r / rings;
      position.push(...shape(s, (c / around) * TAU));
      coords.push((c / around) * uv[0], s * uv[1]);
      const [a, b, weight] = bones(s);
      skinIndex.push(BONE[a], BONE[b ?? a], 0, 0);
      skinWeight.push(1 - (weight ?? 0), weight ?? 0, 0, 0);
      if (r < rings && c < around) {
        const i = r * (around + 1) + c, j = i + around + 1;
        index.push(i, j, i + 1, i + 1, j, j + 1);
      }
    }
  if (closeEnd) {
    const last = rings * (around + 1);
    for (let c = 1; c < around - 1; c++) index.push(last, last + c + 1, last + c);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(coords, 2));
  geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(skinIndex, 4));
  geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(skinWeight, 4));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Binds any ready-made shape to a single bone.
function rigid(geometry, bone) {
  const count = geometry.attributes.position.count;
  geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: count }, () => [BONE[bone], 0, 0, 0]).flat(), 4));
  geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: count }, () => [1, 0, 0, 0]).flat(), 4));
  return geometry;
}

const sides = [["L", -1], ["R", 1]];

function trousers() {
  return mergeGeometries(sides.map(([tag, side]) => tube(40, 24, (s, a) => {
    const y = lerp(0.86, 0.1, s);
    const width = lerp(0.088, 0.062, smoothstep(s, 0, 0.7)) + 0.004 * smoothstep(s, 0.85, 1);
    // Creases gather behind the knee and stack above the boot.
    const crease = 0.004 * Math.sin(s * 95 + Math.sin(a * 2) * 1.5) * (smoothstep(s, 0.78, 0.98) + Math.exp(-(((s - 0.56) / 0.07) ** 2)));
    const r = width + crease;
    return [side * BIND.hip + r * 0.95 * Math.sin(a), y, r * 1.06 * Math.cos(a) + 0.01 * Math.sin(s * Math.PI)];
  }, (s) => {
    const y = lerp(0.86, 0.1, s);
    return [`thigh${tag}`, `shin${tag}`, smoothstep(-y, -BIND.knee - 0.05, -BIND.knee + 0.05)];
  })));
}

function boots() {
  const parts = sides.flatMap(([tag, side]) => {
    const x = side * BIND.hip;
    const shaft = tube(10, 20, (s, a) => {
      const r = lerp(0.056, 0.039, s) * (1 + 0.04 * Math.sin(s * 20) * (1 - s));
      return [x + r * 0.9 * Math.sin(a), lerp(0.24, 0.06, s), r * 1.12 * Math.cos(a) + 0.006];
    }, (s) => [`shin${tag}`, `foot${tag}`, smoothstep(s, 0.45, 0.9)]);
    // Lofted from heel to toe; flat underneath and domed on top.
    const upper = tube(26, 20, (s, a) => {
      const z = lerp(0.062, -0.205, s);
      const round = Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 6));
      const width = lerp(0.041, 0.047, smoothstep(s, 0.3, 0.75)) * round;
      const top = lerp(0.118, 0.042, smoothstep(s, 0.22, 0.72)) * (0.3 + 0.7 * round);
      const up = Math.cos(a);
      return [x + width * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8, 0.018 + Math.max(0, up) * top, z];
    }, (s) => [`foot${tag}`, `toe${tag}`, smoothstep(s, 0.62, 0.8)], { closeEnd: true });
    const sole = tube(26, 16, (s, a) => {
      const z = lerp(0.066, -0.21, s);
      const width = lerp(0.044, 0.051, smoothstep(s, 0.3, 0.75)) * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 6));
      const lift = s > 0.3 && s < 0.5 ? 0.014 * Math.sin(((s - 0.3) / 0.2) * Math.PI) : 0;
      return [x + width * Math.sin(a), Math.cos(a) > 0 ? 0.022 : lift, z];
    }, (s) => [`foot${tag}`, `toe${tag}`, smoothstep(s, 0.62, 0.8)]);
    const heel = rigid(new THREE.CylinderGeometry(0.036, 0.034, 0.026, 18).translate(x, 0.013, 0.03).toNonIndexed(), `foot${tag}`);
    return [shaft.toNonIndexed(), upper.toNonIndexed(), sole.toNonIndexed(), heel];
  });
  return mergeGeometries(parts);
}

function sleeves() {
  return mergeGeometries(sides.map(([tag, side]) => tube(54, 26, (s, a) => {
    const y = lerp(SHOULDER_Y + 0.045, BIND.wrist - 0.005, s);
    const cap = Math.sqrt(1 - (1 - Math.min(1, s / 0.13)) ** 2); // rounds off over the shoulder
    const width = lerp(0.074, 0.054, smoothstep(s, 0.05, 0.9)) * cap;
    const nearElbow = Math.exp(-(((y - BIND.elbow) / 0.075) ** 2));
    const inner = 0.5 + 0.5 * Math.cos(a - Math.PI); // creases are deeper inside the bend
    const crease = 0.006 * nearElbow * (0.3 + inner) * Math.sin(y * 150 + Math.sin(a + side) * 2.6)
      + 0.0035 * Math.sin(y * 41 + a * 2 + side) * Math.sin(y * 17 - a + side * 2) + 0.002 * Math.sin(y * 90 + a * 3);
    const r = width + crease * cap;
    return [side * (SHOULDER_X - 0.02 * (1 - cap)) + r * Math.sin(a), y, r * 1.05 * Math.cos(a)];
  }, (s) => {
    const y = lerp(SHOULDER_Y + 0.045, BIND.wrist - 0.005, s);
    if (y > SHOULDER_Y - 0.06) return ["chest", `upperArm${tag}`, smoothstep(-y, -SHOULDER_Y - 0.045, -SHOULDER_Y + 0.06)];
    return [`upperArm${tag}`, `foreArm${tag}`, smoothstep(-y, -BIND.elbow - 0.055, -BIND.elbow + 0.055)];
  }, { uv: [0.4, 0.55] })));
}

function gloves() {
  const parts = sides.flatMap(([tag, side]) => {
    const x = side * SHOULDER_X, curl = side > 0 ? 1.55 : 0.55;
    const palm = new THREE.SphereGeometry(1, 16, 12).scale(0.022, 0.046, 0.039).translate(x, BIND.wrist - 0.052, -0.004);
    const cuff = new THREE.CylinderGeometry(0.031, 0.027, 0.05, 16).translate(x, BIND.wrist - 0.012, 0);
    const fingers = [-0.027, -0.009, 0.009, 0.026].flatMap((z, i) => [0, 1].map((joint) => {
      const geometry = new THREE.CapsuleGeometry(0.0088, 0.026, 4, 8).translate(0, -0.019, 0);
      if (joint) geometry.rotateZ(-side * curl).translate(0, -0.036, 0);
      return geometry.rotateZ(-side * curl * 0.55).translate(x, BIND.wrist - 0.088 + Math.abs(i - 1.4) * 0.004, z);
    }));
    const thumb = new THREE.CapsuleGeometry(0.0095, 0.036, 4, 8).translate(0, -0.02, 0).rotateX(0.55).rotateZ(-side * 0.5).translate(x - side * 0.008, BIND.wrist - 0.04, -0.036);
    return [palm, cuff, thumb, ...fingers].map((g) => rigid(g.toNonIndexed(), `hand${tag}`));
  });
  return mergeGeometries(parts);
}

function headAndNeck() {
  const head = new THREE.SphereGeometry(1, 28, 22).scale(0.076, 0.112, 0.092).translate(0, BIND.head[1], -0.012);
  const neck = new THREE.CylinderGeometry(0.052, 0.06, 0.16, 20).translate(0, 1.49, 0.01);
  return mergeGeometries([rigid(head.toNonIndexed(), "head"), rigid(neck.toNonIndexed(), "chest")]);
}

// Chin-length hair: overlapping tapered locks that start at the parting and follow the skull.
function hair(random) {
  const parts = [];
  const center = new THREE.Vector3(0, BIND.head[1], -0.004);
  const cap = new THREE.SphereGeometry(1, 30, 20, 0, TAU, 0, 1.95).scale(0.084, 0.108, 0.098).rotateX(0.35).translate(...center);
  cap.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: cap.attributes.position.count * 3 }, () => 0.45), 3));
  parts.push(rigid(cap.toNonIndexed(), "head"));
  const LOCKS = 620, SEGMENTS = 14;
  for (let k = 0; k < LOCKS; k++) {
    const angle = (k / LOCKS) * TAU * 0.82 - TAU * 0.41 + (random() - 0.5) * 0.1; // open at the face
    const layer = random();
    const start = 0.05 + 0.9 * random() ** 1.4, end = 1.98 + 0.24 * random();
    const width = 0.005 + 0.006 * random(), lift = 0.001 + 0.013 * layer, sway = (random() - 0.5) * 0.34;
    const shade = 0.55 + 0.9 * random(), wave = 0.004 * random();
    const position = [], index = [], coords = [];
    for (let j = 0; j <= SEGMENTS; j++) {
      const s = j / SEGMENTS, down = lerp(start, end, s);
      const a = angle + sway * s * s + Math.sin(s * 5 + k) * 0.015;
      const bulge = lift * smoothstep(s, 0, 0.3) + 0.014 * Math.sin(clamp((down - 0.8) / 1.3, 0, 1) * Math.PI) + wave * Math.sin(s * 9 + k * 1.7);
      // Past the widest point the hair hangs rather than hugging the neck.
      const out = down < 1.5 ? Math.sin(down) : lerp(Math.sin(1.5), 0.86, (down - 1.5) / 0.65);
      const drop = down < 1.5 ? Math.cos(down) : Math.cos(1.5) - (down - 1.5) * 1.55;
      const p = [(0.086 + bulge) * out * Math.sin(a), (0.109 + bulge * (down < 1.5 ? 1 : 0)) * drop, (0.1 + bulge) * out * Math.cos(a)];
      const half = width * Math.sqrt(Math.max(0, 1 - Math.max(0, (s - 0.55) / 0.45) ** 2)) * (0.5 + 0.5 * smoothstep(s, 0, 0.2));
      for (const [edge, raise] of [[-1, 0], [0, 0.0028], [1, 0]]) {
        position.push(center.x + p[0] + Math.cos(a) * half * edge + Math.sin(a) * raise, center.y + p[1], center.z + p[2] - Math.sin(a) * half * edge + Math.cos(a) * raise);
        coords.push((edge + 1) / 2, s);
      }
      if (j < SEGMENTS) { const i = j * 3; index.push(i, i + 3, i + 1, i + 1, i + 3, i + 4, i + 1, i + 4, i + 2, i + 2, i + 4, i + 5); }
    }
    const lock = new THREE.BufferGeometry();
    lock.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    lock.setAttribute("uv", new THREE.Float32BufferAttribute(coords, 2));
    lock.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: position.length }, () => shade), 3));
    lock.setIndex(index);
    lock.computeVertexNormals();
    parts.push(rigid(lock.toNonIndexed(), "head"));
  }
  return mergeGeometries(parts);
}

// Two loose turns of scarf around the neck, creased along their length.
function scarfWrap() {
  return mergeGeometries([[1.462, 0.112, 0.112, 0.043, 0.16], [1.505, 0.094, 0.098, 0.037, -0.2]].map(([y, a, b, thick, tilt], k) =>
    tube(72, 30, (s, round) => {
      const turn = s * TAU;
      const fold = 1 + 0.13 * Math.sin(round * 5 + turn * 2 + k) + 0.06 * Math.sin(round * 9 - turn * 3);
      const out = thick * 0.72 * fold * Math.cos(round), up = thick * fold * Math.sin(round);
      return [(a + out) * Math.sin(turn), y + up + tilt * 0.11 * Math.cos(turn + k * 2), (b + out) * Math.cos(turn) + 0.008];
    }, () => ["chest", "head", k ? 0.35 : 0.1], { uv: [0.24, 0.8] })));
}

export function createBody(parent, materials, random) {
  const bones = NAMES.map((name) => {
    const bone = new THREE.Bone();
    bone.position.set(...bindPoint(name));
    bone.updateMatrix();
    return bone;
  });
  const holder = new THREE.Group();
  holder.add(...bones);
  parent.add(holder);
  parent.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const shapes = { trousers: trousers(), leather: mergeGeometries([boots(), gloves()]), wool: sleeves(), skin: headAndNeck(), hair: hair(random), scarf: scarfWrap() };
  for (const [name, geometry] of Object.entries(shapes)) {
    const mesh = new THREE.SkinnedMesh(geometry, materials[name]);
    holder.add(mesh); // must come first, because binding stores the current position
    mesh.updateMatrixWorld(true);
    mesh.bind(skeleton, mesh.matrixWorld);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
  }

  const DOWN = new THREE.Vector3(0, -1, 0), direction = new THREE.Vector3(), euler = new THREE.Euler();
  const place = (name, position, turn) => { const bone = bones[BONE[name]]; bone.position.copy(position); bone.quaternion.copy(turn); };
  const aim = (name, from, to) => { bones[BONE[name]].position.copy(from); bones[BONE[name]].quaternion.setFromUnitVectors(DOWN, direction.copy(to).sub(from).normalize()); };
  const turn = new THREE.Quaternion(), ball = new THREE.Vector3();
  return {
    holder,
    update(t) {
      const body = joints(t);
      place("pelvis", body.pelvis.position, body.pelvis.turn);
      place("chest", body.chest.position, body.chest.turn);
      place("head", body.head.position, body.head.turn);
      sides.forEach(([tag], i) => {
        const leg = body.legs[i], arm = body.arms[i];
        aim(`thigh${tag}`, leg.hip, leg.knee);
        aim(`shin${tag}`, leg.knee, leg.ankle);
        place(`foot${tag}`, leg.ankle, turn.setFromEuler(euler.set(leg.pitch, 0, 0)));
        ball.set(0, TOE[0] - BIND.ankle, TOE[1]).applyQuaternion(turn).add(leg.ankle);
        place(`toe${tag}`, ball, turn.setFromEuler(euler.set(leg.toe, 0, 0)));
        aim(`upperArm${tag}`, arm.shoulder, arm.elbow);
        aim(`foreArm${tag}`, arm.elbow, arm.wrist);
        bones[BONE[`hand${tag}`]].position.copy(arm.wrist);
        bones[BONE[`hand${tag}`]].quaternion.copy(bones[BONE[`foreArm${tag}`]].quaternion);
      });
      return body;
    },
  };
}
