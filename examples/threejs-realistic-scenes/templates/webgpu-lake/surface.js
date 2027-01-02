import * as THREE from "three/webgpu";
import {
  cameraPosition, cameraViewMatrix, color, mix, mx_fractal_noise_float, mx_noise_float, mx_noise_vec3, normalView, normalWorldGeometry, positionWorld, smoothstep, vec3,
} from "three/tsl";

// Rock everywhere, moss on gentle low ground, snow on gentle high ground. Noise breaks up the borders.
export function rockMossSnow() {
  const material = new THREE.MeshStandardNodeMaterial();
  const up = normalWorldGeometry.y;
  const height = positionWorld.y;
  const patches = mx_fractal_noise_float(positionWorld.mul(0.06), 4).toVar();
  const grain = mx_fractal_noise_float(positionWorld.mul(vec3(0.5, 1.4, 0.5)), 3).toVar();

  const strata = mx_noise_float(vec3(patches.mul(2), height.mul(0.35), 0)).mul(0.5).add(0.5);
  const rock = mix(color(0x4d4a47), color(0x857c72), strata).mul(grain.mul(0.5).add(0.9));
  const moss = mix(color(0x2c3a1a), color(0x5a6330), patches.add(0.5).saturate()).mul(grain.mul(0.4).add(0.9));
  const mossy = smoothstep(0.66, 0.82, up.add(patches.mul(0.2))).mul(smoothstep(20, 34, height.add(patches.mul(22))).oneMinus());
  const snowy = smoothstep(0.55, 0.68, up.add(grain.mul(0.12))).mul(smoothstep(30, 44, height.add(patches.mul(26)))).toVar();
  const shore = smoothstep(0.1, 0.9, height.add(grain.mul(0.5)));

  material.colorNode = mix(mix(rock, moss, mossy), color(0xe9eff6), snowy).mul(mix(0.45, 1, shore));
  material.roughnessNode = mix(mix(0.95, 0.6, snowy), 0.35, shore.oneMinus());

  // Bumps smaller than a pixel would sparkle, so they fade out with distance.
  const near = smoothstep(40, 260, positionWorld.distance(cameraPosition)).oneMinus();
  const bumps = mx_noise_vec3(positionWorld.mul(0.9)).mul(near.mul(0.16).add(0.12)).add(mx_noise_vec3(positionWorld.mul(3.7)).mul(near).mul(0.25));
  const tilt = bumps.mul(snowy.mul(0.8).oneMinus());
  material.normalNode = normalView.add(cameraViewMatrix.transformDirection(tilt).mul(tilt.length())).normalize();
  return material;
}
