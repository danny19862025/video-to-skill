// The detailed street: grown houses, traced rooms, cobblestones and kerbs. It shares the
// layout of the plain street, so switching between them never moves anything.
import * as THREE from "three";
import { createCobbleMaterial } from "./cobbles.js";
import { createFacadeMaterial } from "./facade.js";
import { growHouse, KIND, NAMES } from "./grammar.js";
import { seeded } from "./random.js";
import { createRoomMaterial } from "./rooms.js";
import { createStreetLights } from "./lights.js";
import { FAR, groundY, HALF_WIDTH, HOUSE, HOUSES } from "./street.js";
import { PERIOD } from "./walk.js";

const KERB = { wide: 1.02, high: 0.07, long: PERIOD / 25 };

function paintSigns() {
  const canvas = Object.assign(document.createElement("canvas"), { width: 1024, height: NAMES.length * 108 });
  const pen = canvas.getContext("2d");
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  NAMES.forEach((name, i) => {
    pen.font = i % 2 ? "600 66px Georgia, serif" : "italic 68px Georgia, serif";
    pen.fillStyle = "#e9d6a4";
    pen.fillText(name, 512, i * 108 + 56, 980);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function toGeometry(lists, sizes) {
  const geometry = new THREE.BufferGeometry();
  for (const [name, size] of Object.entries(sizes)) geometry.setAttribute(name, new THREE.Float32BufferAttribute(lists[name], size));
  return geometry;
}

export function createCafes(scene, renderer, road, rain) {
  const houses = Array.from({ length: HOUSES * 2 }, (_, index) => growHouse(index, HOUSE));
  const lights = createStreetLights(houses);
  const facadeLook = createFacadeMaterial();
  const facade = lights.light(facadeLook.material);
  const rooms = createRoomMaterial();
  const cobbles = createCobbleMaterial(renderer, rain);
  lights.light(cobbles.material);
  lights.light(rooms.material);
  const letters = paintSigns();
  const signs = lights.light(new THREE.MeshStandardMaterial({
    map: letters, emissiveMap: letters, emissive: 0xffc070, emissiveIntensity: 0, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1,
  }));
  const shade = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vUv; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.62 * smoothstep(1.0, 0.1, length(vUv))); }",
  });
  const group = new THREE.Group();
  scene.add(group);

  const repeats = Math.ceil((FAR + 12) / PERIOD), length = repeats * PERIOD;
  const rows = [];
  for (let index = 0; index < HOUSES * 2; index++) {
    const house = houses[index];
    const shapes = [
      [toGeometry(house.solid, { position: 3, normal: 3, color: 3, kind: 1 }), facade],
      [toGeometry(house.glass, { position: 3, normal: 3, room: 4, look: 4 }), rooms.material],
      [toGeometry(house.sign, { position: 3, normal: 3, uv: 2 }), signs],
      [toGeometry(house.shade, { position: 3, uv: 2 }), shade],
    ];
    const meshes = shapes.map(([geometry, material]) => {
      const mesh = new THREE.InstancedMesh(geometry, material, repeats);
      mesh.frustumCulled = false;
      mesh.castShadow = material === facade;
      mesh.receiveShadow = material !== shade;
      group.add(mesh);
      return mesh;
    });
    rows.push({ meshes, side: index < HOUSES ? -1 : 1, along: (index % HOUSES) * HOUSE });
  }

  // Granite kerb stones, each a little different.
  const random = seeded(77);
  const slab = new THREE.BoxGeometry(KERB.wide, 0.3, KERB.long - 0.012).translate(0, KERB.high - 0.15, 0).toNonIndexed();
  const corners = slab.attributes.position.count;
  slab.setAttribute("kind", new THREE.Float32BufferAttribute(Array(corners).fill(KIND.stone), 1));
  slab.setAttribute("color", new THREE.Float32BufferAttribute(Array(corners * 3).fill(1), 3));
  const perSide = Math.ceil((FAR + 12) / KERB.long);
  const kerbLook = createFacadeMaterial(rain);
  const kerbs = new THREE.InstancedMesh(slab, lights.light(kerbLook.material), perSide * 2);
  kerbs.frustumCulled = false;
  kerbs.receiveShadow = true;
  const tones = Array.from({ length: 50 }, () => ({ shade: 0.24 + 0.1 * random(), sink: 0.008 * random(), lean: (random() - 0.5) * 0.008 }));
  for (let i = 0; i < perSide * 2; i++) kerbs.setColorAt(i, new THREE.Color());
  group.add(kerbs);

  const plainRoad = lights.light(road.material);
  const matrix = new THREE.Matrix4(), turn = new THREE.Matrix4().makeRotationY(Math.PI), tone = new THREE.Color(), lean = new THREE.Matrix4();
  return {
    group, rooms, lights, kerbs,
    setWet(on) { rain.settings.rainState.value.x = facadeLook.settings.soaked.value = kerbLook.settings.soaked.value = on ? 1 : 0; },
    setLamps(on) {
      lights.setCafes(on);
      facadeLook.settings.lampsOn.value = on ? 1 : 0;
      rooms.settings.glow.value = on ? 1 : 0.02;
      signs.emissiveIntensity = on ? 0.35 : 0;
    },
    setCobbles(on) { road.material = on ? cobbles.material : plainRoad; },
    update(walked) {
      cobbles.settings.walked.value = walked;
      for (const { meshes, side, along } of rows)
        for (let i = 0; i < repeats; i++) {
          const z = 12 - ((((along + i * PERIOD - walked) % length) + length) % length);
          matrix.makeTranslation(side * HALF_WIDTH, z < -FAR + HOUSE ? -500 : groundY(z), z);
          if (side > 0) matrix.multiply(turn);
          for (const mesh of meshes) { mesh.setMatrixAt(i, matrix); mesh.instanceMatrix.needsUpdate = true; }
        }
      const first = Math.floor(walked / KERB.long), shift = walked - first * KERB.long;
      for (let i = 0; i < perSide; i++)
        for (const side of [0, 1]) {
          const z = 12 - i * KERB.long + shift, { shade, sink, lean: tilt } = tones[(((i + 50 - (first % 25)) % 25) + side * 25) % 50];
          matrix.makeTranslation((side ? 1 : -1) * (HALF_WIDTH - KERB.wide / 2), groundY(z) - sink, z).multiply(lean.makeRotationZ(tilt));
          kerbs.setMatrixAt(i * 2 + side, matrix);
          kerbs.setColorAt(i * 2 + side, tone.setRGB(shade, shade * 0.99, shade * 0.97));
        }
      kerbs.instanceMatrix.needsUpdate = kerbs.instanceColor.needsUpdate = true;
    },
  };
}
