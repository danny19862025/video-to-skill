// A mountain lake at golden hour. Open lake.html through a local web server.
// Add ?t=4 to the address to freeze one moment, which is how to render frames.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { goldenSun, instances, rock, seeded } from "./world.js";
import {
  finishing, lake, mountainHeight, mountains, needleMaterial, petalMaterial, pine, rockMossSnow, windowMaterial,
} from "./nature.js";

const WATER = 1.2;
const random = seeded(9);
const between = (low, high) => low + (high - low) * random();

const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 5000);
const sun = goldenSun(renderer, scene, { azimuth: 112, elevation: 13, reach: 95 });
renderer.toneMappingExposure = 0.42;
scene.environmentIntensity = 0.8;

const land = new THREE.Mesh(mountains(), rockMossSnow());
land.castShadow = land.receiveShadow = true;
const water = lake(sun);
water.position.y = WATER;
scene.add(land, water);

// Forest: trees share trunk and needle positions.
const trees = [];
for (let tries = 0; tries < 12000 && trees.length < 900; tries++) {
  const x = between(-110, 110), z = between(-120, 30), y = mountainHeight(x, z);
  if (y < WATER + 0.7 || y > 24 || Math.hypot(x - 12, z + 66) < 12) continue;
  const size = between(0.6, 1.3);
  trees.push({ position: [x, y - 0.2, z], rotation: [0, between(0, 6), 0], scale: [size, size, size], tint: between(0.7, 1.4) });
}
const trunk = new THREE.CylinderGeometry(0.05, 0.16, 7.6, 6).translate(0, 3.8, 0);
scene.add(instances(pine({ layers: 15, perLayer: 8 }), needleMaterial(0x3d5c33), trees));
scene.add(instances(trunk, new THREE.MeshStandardMaterial({ color: 0x4a3526 }), trees));

// Cabin on the far shore.
const cabin = new THREE.Group();
const logs = new THREE.MeshStandardMaterial({ color: 0x5a3a26, roughness: 0.9 });
const walls = new THREE.Mesh(new THREE.BoxGeometry(9, 4, 6), logs);
walls.position.y = 2;
const roof = new THREE.Mesh(
  new THREE.CylinderGeometry(4.4, 4.4, 10.5, 3).rotateZ(Math.PI / 2).rotateX(Math.PI / 6).scale(1, 0.55, 1),
  new THREE.MeshStandardMaterial({ color: 0x33241d, roughness: 1 }));
roof.position.y = 5;
const windows = instances(new THREE.PlaneGeometry(1.1, 1.3), windowMaterial(),
  [[-3, 1], [-1, 0.5], [3, 0.8]].map(([x, tint]) => ({ position: [x, 2.1, 3.02], tint })));
windows.castShadow = false;
const glow = new THREE.PointLight(0xff9a45, 60, 18);
glow.position.set(0, 2.2, 5);
cabin.add(walls, roof, windows, glow);
cabin.traverse((part) => { if (part.isMesh && part !== windows) part.castShadow = part.receiveShadow = true; });
cabin.position.set(12, 2.2, -66);
const plinth = new THREE.Mesh(rock(16, 4, 12, 0.25), rockMossSnow({ snowLine: 90 }));
plinth.position.set(12, 0.6, -66);
plinth.receiveShadow = true;
scene.add(cabin, plinth);

// Near bank with grass and backlit flowers.
const bank = new THREE.Vector3(0, 0.2, 47);
const bankHeight = (x, z) =>
  bank.y + 3.2 * Math.sqrt(Math.max(0, 1 - ((x - bank.x) / 34) ** 2 - ((z - bank.z) / 11) ** 2));
const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32).scale(34, 3.2, 11), rockMossSnow({ snowLine: 90 }));
mound.position.copy(bank);
mound.receiveShadow = true;
const onBank = () => {
  const x = between(-20, 20), z = between(38, 50);
  return [x, bankHeight(x, z) - 0.03, z];
};
const blade = new THREE.ConeGeometry(0.018, 0.7, 3).translate(0, 0.35, 0);
const grass = instances(blade, petalMaterial({ color: 0x5f7a30, glow: 0xa8c040, strength: 0.5 }),
  Array.from({ length: 24000 }, () => ({
    position: onBank(), rotation: [between(-0.4, 0.4), between(0, 6), between(-0.4, 0.4)],
    scale: [1, between(0.5, 1.3), 1], tint: between(0.6, 1.3),
  })));
const petal = new THREE.CircleGeometry(0.055, 8).scale(0.8, 1, 1).translate(0, 0.05, 0);
const spike = mergeGeometries(Array.from({ length: 90 }, (_, i) => {
  const up = i / 90;
  return petal.clone().scale(1.15 - up, 1.15 - up, 1).rotateX(0.7).translate(0, 0, 0.1 * (1.1 - up))
    .rotateY(i * 2.4).translate(0, 0.5 + up * 0.9, 0);
}));
const flowers = instances(spike, petalMaterial({ color: 0x8a3fb0, glow: 0xff6aa0, strength: 0.9 }),
  Array.from({ length: 70 }, () => {
    const size = between(0.7, 1.2);
    const [x, y, z] = onBank();
    return { position: [x < 0 ? x - 1 : x + 1, y, Math.min(z, 45)], rotation: [0, between(0, 6), between(-0.1, 0.1)], scale: [size, size, size], tint: between(0.7, 1.3) };
  }));
scene.add(mound, grass, flowers);

const finish = finishing(renderer, scene, camera, {
  fog: { base: WATER, top: 6.5, density: 0.03, color: 0xb9a79c },
});

function draw(t) {
  water.update(t);
  camera.position.set(Math.sin(t * 0.12) * 2.5, 5.4, 51);
  camera.lookAt(4, 7, -30);
  finish(t);
}

const frozen = new URLSearchParams(location.search).get("t");
if (frozen !== null) draw(Number(frozen));
else renderer.setAnimationLoop((ms) => draw(ms / 1000));
