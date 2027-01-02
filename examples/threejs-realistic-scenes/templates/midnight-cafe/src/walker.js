// The finished walker for Stage 1, with its materials and switches.
import * as THREE from "three";
import { createBody } from "./body.js";
import { createClothing } from "./clothing.js";
import { recordGarments } from "./garments.js";
import { seeded } from "./random.js";

// A small repeating normal map of woven threads, with fuzz for wool.
function weave(random, { threads, slant, fuzz, perMeter }) {
  const size = 256, height = new Float32Array(size * size), data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x / size) * threads, w = (y / size) * threads;
      height[y * size + x] = Math.sin(Math.PI * 2 * (u + (slant ? w : 0))) * 0.5 + Math.sin(Math.PI * 2 * (slant ? w * 2 : w)) * 0.25 + (random() - 0.5) * fuzz * 4;
    }
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  const normal = new THREE.Vector3();
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      normal.set(at(x - 1, y) - at(x + 1, y), at(x, y - 1) - at(x, y + 1), 3).normalize();
      data.set([normal.x * 127 + 128, normal.y * 127 + 128, normal.z * 127 + 128, 255], (y * size + x) * 4);
    }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(perMeter, perMeter);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createWalker(parent, lights) {
  const random = seeded(12);
  const wool = { color: 0x262b3a, roughness: 0.94, side: THREE.DoubleSide, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(0x5b6580) };
  const twill = weave(random, { threads: 16, slant: true, fuzz: 0.35, perMeter: 6 });
  const coat = new THREE.MeshPhysicalMaterial({ ...wool, normalMap: twill });
  const materials = {
    coat, wool: coat,
    scarf: new THREE.MeshPhysicalMaterial({
      color: 0x7d2528, roughness: 0.92, side: THREE.DoubleSide, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xe0525a),
      normalMap: weave(random, { threads: 10, slant: false, fuzz: 0.3, perMeter: 7 }),
    }),
    trousers: new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.9 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x1a1411, roughness: 0.42 }),
    button: new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: 0.35 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xc08c70, roughness: 0.6 }),
    hair: new THREE.MeshPhysicalMaterial({ color: 0x2a1910, vertexColors: true, roughness: 0.55, specularIntensity: 0.35, side: THREE.DoubleSide }),
  };
  for (const material of new Set(Object.values(materials))) lights.light(material, { isWalker: true });
  const body = createBody(parent, materials, random);
  const clothing = createClothing(parent, materials, recordGarments());
  const state = { simulated: true };
  return {
    state,
    setVisible(on) { body.holder.visible = clothing.group.visible = on; },
    update(t) { clothing.update(t, body.update(t), state.simulated); },
  };
}
