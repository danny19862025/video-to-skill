import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { CAMERA, PEAKS, seeded } from "./config.js";
import { flat } from "./materials.js";
import { fbm, noise3, ridged, warp } from "./noise.js";

const { smoothstep, lerp } = THREE.MathUtils;
const [CAMERA_X, , CAMERA_Z] = CAMERA.position;

function mountainHeight(x, z) {
  const [x1, z1] = warp(x, z, 1500, 330, 3);
  const [x2, z2] = warp(x1, z1, 380, 34, 3);
  let envelope = 0;
  for (const [px, pz, height, radius] of PEAKS) {
    const reach = Math.hypot(x1 - px, z1 - pz) / (radius * 1.38);
    if (reach < 1) envelope = Math.max(envelope, height * (1 - reach) ** 1.2);
  }
  const ridges = ridged(x2 / 1250, z2 / 1250, 10);
  return envelope * (0.86 + 0.26 * ridges) + 120 * ridges;
}

// Height in metres at any point. Level under the pad, low near the camera, mountains behind.
export function groundHeight(x, z) {
  const fromPad = Math.hypot(x - 6, z);
  const open = smoothstep(fromPad, 34, 120);
  if (open === 0) return 0;
  const [x1, z1] = warp(x, z, 90, 20, 3);
  const [x2, z2] = warp(x1, z1, 24, 3, 2);
  const away = smoothstep(-z, 60, 1100);
  const rough = ridged(x2 / 85, z2 / 85, 7) - 0.45;
  const swell = fbm(x1 / 210, z1 / 210, 4);
  let height = open * (rough * lerp(3, 14, away) + swell * lerp(1.5, 60, away) + away * 22);
  const rise = smoothstep(-z, 700, 2100);
  if (rise > 0) height += rise * mountainHeight(x, z);
  return height;
}

// Rows are packed where the camera sees steep faces. [distance from camera, rows up to it]
const BANDS = [[55, 0], [420, 260], [1500, 170], [4300, 620]];
const COLUMNS = 820;
const HALF_ANGLE = THREE.MathUtils.degToRad(17);

function rowDistances() {
  const distances = [BANDS[0][0]];
  for (let band = 1; band < BANDS.length; band++) {
    const [from] = BANDS[band - 1];
    const [to, rows] = BANDS[band];
    for (let row = 1; row <= rows; row++) distances.push(from * (to / from) ** (row / rows));
  }
  return distances;
}

// Fan-shaped grid covering only what the fixed camera can see, so detail follows screen size.
function landGeometry() {
  const heading = Math.atan2(CAMERA.target[0] - CAMERA_X, CAMERA_Z - CAMERA.target[2]);
  const distances = rowDistances();
  const positions = new Float32Array(distances.length * COLUMNS * 3);
  const indices = new Uint32Array((distances.length - 1) * (COLUMNS - 1) * 6);
  let at = 0;
  let index = 0;
  distances.forEach((distance, row) => {
    for (let column = 0; column < COLUMNS; column++) {
      const angle = heading + lerp(-HALF_ANGLE, HALF_ANGLE, column / (COLUMNS - 1));
      const x = CAMERA_X + Math.sin(angle) * distance;
      const z = CAMERA_Z - Math.cos(angle) * distance;
      positions.set([x, groundHeight(x, z), z], at);
      at += 3;
      if (row === distances.length - 1 || column === COLUMNS - 1) continue;
      const a = row * COLUMNS + column;
      const b = a + COLUMNS;
      indices.set([a, a + 1, b, b, a + 1, b + 1], index);
      index += 6;
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  return geometry;
}

// Warped bands of rock, with snow on the high ground that is not too steep.
function paintLand(geometry) {
  const { position, normal } = geometry.attributes;
  const colors = new Float32Array(position.count * 3);
  const darkRock = new THREE.Color("#55504d");
  const paleRock = new THREE.Color("#857d76");
  const snow = new THREE.Color("#f4f6f8");
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const scale = y > 60 ? 140 : 24;
    const [x1, z1] = warp(x, z, scale * 1.5, scale, 2);
    const patches = fbm(x1 / scale, (z1 + y * 1.7) / scale, 3);
    color.lerpColors(darkRock, paleRock, smoothstep(patches, -0.35, 0.4));
    // High snow clings to steeper faces than low snow does.
    const bare = lerp(0.64, 0.2, smoothstep(y, 330, 720));
    const cover = smoothstep(y + patches * 170, 290, 430) * smoothstep(normal.getY(i) + patches * 0.1, bare, bare + 0.12);
    color.lerp(snow, cover).toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

// A ball sliced by random planes, which gives the flat faces and edges of broken rock.
function boulderGeometry(seed) {
  const random = seeded(seed);
  const cuts = Array.from({ length: 16 }, () => ({
    normal: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
    distance: 0.55 + random() * 0.35,
  }));
  const geometry = new THREE.IcosahedronGeometry(1, 12);
  geometry.deleteAttribute("uv");
  geometry.deleteAttribute("normal");
  const welded = mergeVertices(geometry, 1e-4);
  const { position } = welded.attributes;
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    let radius = 1;
    for (const { normal, distance } of cuts) {
      const facing = normal.dot(p);
      if (facing > 0) radius = Math.min(radius, distance / facing);
    }
    const wobble = noise3(p.x * 1.7, p.y * 1.7 + seed, p.z * 1.7);
    const chips = Math.abs(noise3(p.x * 4 + wobble, p.y * 4 + seed, p.z * 4 + wobble));
    p.multiplyScalar(radius * (1 + wobble * 0.07 - chips * 0.07));
    position.setXYZ(i, p.x, p.y, p.z);
  }
  welded.computeVertexNormals();
  return welded;
}

// Coarse land outside the picture, seen only by the sun, so unseen peaks still cast shadows into view.
function offscreenLand() {
  const geometry = new THREE.PlaneGeometry(6600, 4400, 264, 176).rotateX(-Math.PI / 2).translate(-700, 0, -2250);
  const { position } = geometry.attributes;
  const heading = Math.atan2(CAMERA.target[0] - CAMERA_X, CAMERA_Z - CAMERA.target[2]);
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const inView = Math.abs(Math.atan2(x - CAMERA_X, CAMERA_Z - z) - heading) < HALF_ANGLE - 0.01
      && Math.hypot(x - CAMERA_X, z - CAMERA_Z) < 4250;
    position.setY(i, inView ? -500 : groundHeight(x, z) - 15);
  }
  return new THREE.Mesh(geometry);
}

const BOULDER_SHAPES = 6;
const BOULDERS_PER_SHAPE = 130;

function boulders() {
  const group = new THREE.Group();
  const random = seeded(3);
  const color = new THREE.Color();
  const dummy = new THREE.Object3D();
  for (let shape = 0; shape < BOULDER_SHAPES; shape++) {
    const mesh = new THREE.InstancedMesh(boulderGeometry(shape + 1), flat.boulder, BOULDERS_PER_SHAPE);
    for (let i = 0; i < BOULDERS_PER_SHAPE; i++) {
      // Spread across the camera's view, kept off the pad and its debris.
      let x, z;
      do {
        const distance = 80 + random() ** 1.4 * 480;
        const angle = (random() - 0.5) * 0.62 + 0.27;
        x = CAMERA_X + Math.sin(angle) * distance;
        z = CAMERA_Z - Math.cos(angle) * distance;
      } while (Math.hypot(x - 6, z) < 52);
      const size = 0.2 + random() ** 6 * 2.8;
      dummy.position.set(x, groundHeight(x, z) + size * 0.15, z);
      dummy.rotation.set(random() * 0.6, random() * 6.3, random() * 0.6);
      dummy.scale.set(size * (1 + random() * 0.5), size * (0.6 + random() * 0.4), size);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.set("#6f6863").multiplyScalar(0.8 + random() * 0.45));
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

export function createLandscape() {
  const landscape = new THREE.Group();
  const geometry = landGeometry();
  paintLand(geometry);
  const land = new THREE.Mesh(geometry, flat.land);
  land.receiveShadow = true;
  landscape.add(land, boulders());
  return { landscape, casters: [land, offscreenLand()] };
}
