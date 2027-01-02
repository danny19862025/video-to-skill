import * as THREE from "three/webgpu";
import { ImprovedNoise } from "three/addons/math/ImprovedNoise.js";

const noise = new ImprovedNoise();
const { smoothstep } = THREE.MathUtils;

function fbm(x, z, octaves, seed) {
  let sum = 0;
  for (let i = 0, strength = 0.5; i < octaves; i++, strength *= 0.5, x *= 2.03, z *= 2.03)
    sum += noise.noise(x, seed, z) * strength;
  return sum;
}

// Water level is y = 0. The smooth hills are the plain version; detail adds warped ridges.
export function landHeight(x, z, detailed) {
  const shore = Math.hypot(x / 1.15, z + 15) + fbm(x / 60, z / 60, 3, 4.2) * 40;
  const away = smoothstep(shore, 50, 230);
  const bowl = -7 + 9 * smoothstep(shore, 30, 75);
  if (!detailed) return bowl + 90 * away * (0.7 + fbm(x / 130, z / 130, 1, 1.7));
  const warpX = x + 30 * fbm(x / 170, z / 170, 2, 9.1);
  const warpZ = z + 30 * fbm(x / 170, z / 170, 2, 15.6);
  let ridge = 0, rough = 1;
  // Each octave is weighted by the one before it, so valleys stay smooth and ridges get the detail.
  for (let i = 0, size = 1 / 190, strength = 0.62; i < 6; i++, size *= 2.03, strength *= 0.42) {
    const fold = (1 - Math.abs(noise.noise(warpX * size + 3.1, 7.3, warpZ * size))) ** 2;
    ridge += fold * strength * rough;
    rough = Math.min(1, fold * 1.3);
  }
  return bowl + 100 * away * ridge ** 1.7 + fbm(x / 14, z / 14, 3, 2.2) * 1.5;
}

export function landGeometry(detailed, segments) {
  const geometry = new THREE.PlaneGeometry(700, 700, segments, segments).rotateX(-Math.PI / 2).translate(0, 0, -120);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++)
    position.setY(i, landHeight(position.getX(i), position.getZ(i), detailed));
  geometry.computeVertexNormals();
  return geometry;
}
