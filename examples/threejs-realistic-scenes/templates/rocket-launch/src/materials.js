import * as THREE from "three";
import { receiveFarShadow } from "./shadows.js";
import { addSurface } from "./surfaceShaders.js";

const flatShading = true;
const vertexColors = true;
const side = THREE.DoubleSide;

// Each entry is [flat settings, physically based settings, surface shader, shader options].
// Metalness is 1 for bare metal and 0 for everything else, with nothing in between.
const definitions = {
  paint: [{ color: "#eeeeea" }, { color: "#e9e8e3", roughness: 0.32, metalness: 0 }, "paint"],
  panelPaint: [{ color: "#eeeeea", vertexColors }, { color: "#e9e8e3", vertexColors, roughness: 0.32, metalness: 0 }, "paint"],
  seam: [{ color: "#77797b" }, { color: "#3c3d3f", roughness: 0.8, metalness: 0 }],
  composite: [{ color: "#3b3e43", side }, { color: "#1b1c1f", side, roughness: 0.48, metalness: 0 }],
  alloy: [{ color: "#3b3e43", side }, { color: "#8f857b", side, roughness: 0.34, metalness: 1 }, "alloy"],
  fittings: [{ color: "#8d9095" }, { color: "#b9bbbe", roughness: 0.3, metalness: 1 }],
  steel: [{ color: "#8a5a4a" }, { color: "#85878a", roughness: 0.42, metalness: 1 }, "steel"],
  concrete: [{ color: "#a3a29d" }, { color: "#b0ada4", roughness: 0.88, metalness: 0 }, "concrete", { world: true }],
  facetedRock: [{ color: "#6d6a68", flatShading }, { color: "#6d6a68", flatShading, roughness: 0.93, metalness: 0 }, "rock", { world: true }],
  facetedSnow: [{ color: "#f4f6f8", flatShading }, { color: "#f4f6f8", flatShading, roughness: 0.62, metalness: 0 }, "rock", { world: true }],
  land: [{ vertexColors }, { vertexColors, roughness: 0.93, metalness: 0 }, "rock", { world: true }],
  boulder: [{}, { roughness: 0.93, metalness: 0 }, "rock", { world: true }],
};

export const flat = {};
export const real = {};
const toReal = new Map();
const toFlat = new Map();
for (const [name, [flatSettings, realSettings, surface, options]] of Object.entries(definitions)) {
  flat[name] = new THREE.MeshLambertMaterial(flatSettings);
  real[name] = new THREE.MeshStandardMaterial(realSettings);
  if (surface) addSurface(real[name], surface, options);
  if (["land", "facetedRock", "facetedSnow"].includes(name)) [flat[name], real[name]].forEach(receiveFarShadow);
  toReal.set(flat[name], real[name]);
  toFlat.set(real[name], flat[name]);
}

export function setRealMaterials(root, on) {
  root.traverse((object) => {
    const partner = (on ? toReal : toFlat).get(object.material);
    if (partner) object.material = partner;
  });
}

// Sky above, ground below. Without something to reflect, bare metal renders black.
export function createReflections(renderer) {
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: "varying vec3 dir; void main() { dir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec3 dir;
      void main() {
        float up = normalize(dir).y;
        vec3 sky = mix(vec3(0.72, 0.8, 0.86), vec3(0.22, 0.34, 0.5), smoothstep(0.0, 0.8, up));
        gl_FragColor = vec4(mix(vec3(0.13, 0.12, 0.11), sky, smoothstep(-0.04, 0.05, up)), 1.0);
      }`,
  }));
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(new THREE.Scene().add(sphere));
  generator.dispose();
  return texture;
}
