import { cameraPosition, color, exp, float, fog, max, mix, positionWorld, pow, vec3 } from "three/tsl";

// Mist that thins out with height, worked out exactly along the ray, with no marching.
// It brightens towards the sun (forward scattering). Nothing casts shadows into it.
export function heightFog({ sunDirection, density = 0.0022, falloff = 0.1 }) {
  const ray = positionWorld.sub(cameraPosition);
  const distance = ray.length();
  const climb = ray.y.mul(falloff).toVar();
  // The formula divides by the climb, so a level ray needs a tiny one.
  const safeClimb = climb.abs().lessThan(0.001).select(float(0.001), climb);
  const start = exp(max(cameraPosition.y, 0).mul(-falloff));
  const depth = distance.mul(density).mul(start).mul(exp(safeClimb.negate()).oneMinus().div(safeClimb));
  const towardsSun = pow(max(ray.normalize().dot(vec3(sunDirection)), 0), 6);
  return fog(mix(color(0xa9c0d8), color(0xffe0b8), towardsSun).mul(1.9), exp(depth.negate()).oneMinus());
}
