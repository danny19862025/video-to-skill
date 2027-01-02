import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { Sky } from "three/addons/objects/Sky.js";

// Seeded random numbers, so every render matches.
export function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}

export const noise = new SimplexNoise({ random: seeded(7) });

export function layeredNoise(x, y, z, layers = 5) {
  let sum = 0;
  for (let i = 0, size = 1, strength = 0.5; i < layers; i++, size *= 2, strength /= 2)
    sum += noise.noise3d(x * size, y * size, z * size) * strength;
  return sum;
}

export function rock(width, height, depth, roughness = 0.35, detail = 24) {
  const geometry = new THREE.BoxGeometry(width, height, depth, detail, detail, detail);
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  const scale = Math.min(width, height, depth);
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    // Push away from the center, not along normals, or the box splits at its edges.
    const push = layeredNoise(p.x / scale, p.y / scale, p.z / scale) * roughness * scale;
    p.addScaledVector(p.clone().normalize(), push);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  const faceted = geometry.toNonIndexed();
  faceted.computeVertexNormals();
  return faceted;
}

export const groundHeight = (x, z) => layeredNoise(x / 40, 0, z / 40) * 14;

export function ground(size = 200, detail = 200) {
  const geometry = new THREE.PlaneGeometry(size, size, detail, detail).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++)
    position.setY(i, groundHeight(position.getX(i), position.getZ(i)));
  geometry.computeVertexNormals();
  return geometry;
}

export function instances(geometry, material, transforms) {
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  const dummy = new THREE.Object3D();
  transforms.forEach(({ position, rotation = [0, 0, 0], scale = [1, 1, 1], tint = 1 }, i) => {
    dummy.position.set(...position);
    dummy.rotation.set(...rotation);
    dummy.scale.set(...scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, new THREE.Color().setScalar(tint));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function goldenSun(renderer, scene, { elevation = 9, azimuth = 35, reach = 45 } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.shadowMap.enabled = true;

  const direction = new THREE.Vector3().setFromSphericalCoords(
    1, THREE.MathUtils.degToRad(90 - elevation), THREE.MathUtils.degToRad(azimuth));
  const sky = new Sky();
  sky.scale.setScalar(4000);
  sky.material.uniforms.mieCoefficient.value = 0.02;
  sky.material.uniforms.rayleigh.value = 2;
  sky.material.uniforms.sunPosition.value.copy(direction);

  // Light the shadows with the sky itself, so they turn blue instead of black.
  const skyScene = new THREE.Scene();
  skyScene.add(sky);
  sky.material.uniforms.showSunDisc.value = false; // the sun is its own light below
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(skyScene, 0, 0.1, 5000).texture;
  scene.environmentIntensity = 0.35;
  generator.dispose();
  sky.material.uniforms.showSunDisc.value = true;
  scene.add(sky);

  const sun = new THREE.DirectionalLight(0xffb066, 5);
  sun.position.copy(direction).multiplyScalar(150);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 300 });
  sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);
  return sun;
}

export function smoke({ count = 300, life = 4, rise = 3, wind = [1.5, 0, 0], size = 260, color = 0xb8aea4, seed = 3 } = {}) {
  const random = seeded(seed);
  const geometry = new THREE.BufferGeometry();
  const rows = Array.from({ length: count }, () => [random(), random() * 2 - 1, random() * 2 - 1, random()]);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("puff", new THREE.Float32BufferAttribute(rows.flat(), 4));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      t: { value: 0 }, life: { value: life }, rise: { value: rise }, size: { value: size },
      wind: { value: new THREE.Vector3(...wind) }, color: { value: new THREE.Color(color) },
    },
    vertexShader: `
      attribute vec4 puff; uniform float t, life, rise, size; uniform vec3 wind; varying float age;
      void main() {
        age = fract(t / life + puff.x);
        float slowed = 1.0 - pow(1.0 - age, 2.0);
        vec3 p = vec3(puff.y, 0.0, puff.z) * (0.3 + 1.6 * slowed);
        p += vec3(0.0, rise * slowed * (0.6 + 0.8 * puff.w), 0.0) + wind * age * age * life;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * (0.35 + age) / -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform vec3 color; varying float age;
      void main() {
        float soft = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(color, soft * 0.22 * smoothstep(0.0, 0.1, age) * (1.0 - age));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.update = (t) => { material.uniforms.t.value = t; };
  return points;
}

// weights: { Run: (t) => 0..1, Stumble: (t) => 0..1 }
export function character(root, clips, weights) {
  const mixer = new THREE.AnimationMixer(root);
  const actions = Object.keys(weights).map((name) => {
    const clip = THREE.AnimationClip.findByName(clips, name);
    if (!clip) throw new Error(`No animation clip named "${name}"`);
    return [mixer.clipAction(clip).play(), weights[name]];
  });
  return (t) => {
    for (const [action, weight] of actions) action.setEffectiveWeight(weight(t));
    mixer.setTime(t);
  };
}

// With no model, build a runner from simple shapes and swing its joints.
export function poseRunner({ body, hips, knees, shoulders }, t, stepsPerSecond = 3, startle = 0) {
  const phase = t * stepsPerSecond * Math.PI;
  for (const side of [0, 1]) {
    const swing = Math.sin(phase + side * Math.PI);
    hips[side].rotation.x = -swing * 0.9;
    knees[side].rotation.x = 0.35 + Math.max(0, Math.cos(phase + side * Math.PI)) * 1.3;
    shoulders[side].rotation.x = swing * 0.8 - startle * 1.4;
  }
  body.position.y = Math.abs(Math.cos(phase)) * 0.09;
  body.rotation.x = 0.18 - startle * 0.3;
}
