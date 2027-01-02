import * as THREE from "three/webgpu";
import {
  cameraPosition, color, dot, float, max, mix, mx_noise_float, positionWorld, pow, reflect, reflector, uniform, vec2, vec3,
} from "three/tsl";

// A flat lake. The mirror draws the scene a second time, so keep one per scene.
export function lake({ clock, sunDirection, mirrorScale }) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2));
  const rippleStrength = uniform(1);
  const mirror = reflector({ resolutionScale: mirrorScale, bounces: false });
  // The reflector faces along its local +z, so it needs its own turn: the geometry was rotated, not the mesh.
  mirror.target.rotation.x = -Math.PI / 2;
  // Mirroring a little above the surface pushes the reflected shore past the real one. At the same
  // height, ripples near the shore read past the clipped waterline and show white specks of sky.
  mirror.target.position.y = 0.5;
  mesh.add(mirror.target);

  const toCamera = cameraPosition.sub(positionWorld);
  const distance = toCamera.length();
  // Height of the ripples. Two layers drift in different directions so no pattern repeats.
  const ripple = (at) => mx_noise_float(vec3(at.mul(vec2(0.35, 0.9)).add(vec2(clock.mul(0.25), clock.mul(0.4))), clock.mul(0.3)))
    .add(mx_noise_float(vec3(at.mul(vec2(1.1, 2.3)).sub(vec2(clock.mul(0.3), clock.mul(0.2))), clock.mul(0.5))).mul(0.4));
  const at = positionWorld.xz;
  const step = 0.15;
  const here = ripple(at).toVar();
  // Far ripples are smaller than a pixel, so they flatten out instead of sparkling.
  const calm = float(1).div(distance.mul(0.03).add(1)).mul(rippleStrength);
  const slope = vec2(ripple(at.add(vec2(step, 0))).sub(here), ripple(at.add(vec2(0, step))).sub(here)).div(step).mul(0.035).mul(calm).toVar();
  const normal = vec3(slope.x.negate(), 1, slope.y.negate()).normalize();

  // Screen y grows downwards, so abs() only ever reads lower, away from that shoreline.
  mirror.uvNode = mirror.uvNode.add(vec2(slope.x, slope.y.abs()).mul(0.55));
  const view = toCamera.normalize();
  const fresnel = pow(max(dot(view, normal), 0).oneMinus(), 5).mul(0.98).add(0.02);
  const glint = pow(max(dot(reflect(view.negate(), normal), vec3(sunDirection)), 0), 900).mul(30);

  const material = new THREE.MeshBasicNodeMaterial();
  material.colorNode = mix(color(0x0a1c20), mirror.rgb, fresnel).add(color(0xffd9a8).mul(glint).mul(fresnel));
  return { mesh, material, rippleStrength };
}
