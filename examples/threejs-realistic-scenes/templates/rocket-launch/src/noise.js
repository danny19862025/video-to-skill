import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { seeded } from "./config.js";

const simplex = new SimplexNoise({ random: seeded(5) });

export function fbm(x, y, octaves) {
  let sum = 0;
  let amplitude = 0.5;
  for (let i = 0; i < octaves; i++) {
    sum += amplitude * simplex.noise(x, y);
    // Rotating each octave hides the noise grid.
    [x, y] = [1.6 * x + 1.2 * y + 17.3, -1.2 * x + 1.6 * y + 9.1];
    amplitude *= 0.5;
  }
  return sum;
}

// Sharp crests, 0 to 1. Fine detail gathers on the crests and leaves valleys smoother, like erosion.
export function ridged(x, y, octaves) {
  let sum = 0;
  let amplitude = 0.55;
  let weight = 1;
  for (let i = 0; i < octaves; i++) {
    const crest = (1 - Math.abs(simplex.noise(x, y))) ** 2 * weight;
    sum += amplitude * crest;
    weight = Math.min(1, crest * 1.6);
    [x, y] = [1.6 * x + 1.2 * y + 17.3, -1.2 * x + 1.6 * y + 9.1];
    amplitude *= 0.5;
  }
  return sum;
}

// Domain warping: noise moves the coordinates before they are used to look up more noise.
export function warp(x, y, scale, strength, octaves) {
  const u = x / scale;
  const v = y / scale;
  return [x + strength * fbm(u, v, octaves), y + strength * fbm(u + 5.2, v + 31.3, octaves)];
}

export const noise3 = (x, y, z) => simplex.noise3d(x, y, z);
