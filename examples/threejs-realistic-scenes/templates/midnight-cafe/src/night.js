// Midnight sky and sea. Stage 4 gives the sea real reflections.
import * as THREE from "three";
import { NOISE } from "./glsl.js";
import { groundY } from "./street.js";
import { LOOP } from "./walk.js";

const MOON = new THREE.Vector3(0.045, 0.2, -1).normalize();

const skyCode = /* glsl */ `
  ${NOISE}
  uniform vec3 moon; uniform vec2 drift;
  vec3 nightSky(vec3 d) {
    float up = max(d.y, 0.0);
    vec3 color = mix(vec3(0.016, 0.026, 0.045), vec3(0.0035, 0.006, 0.014), smoothstep(0.0, 0.5, up));
    vec2 flat_ = d.xz / (up + 0.16);
    float cloud = smoothstep(0.34, 0.78, layers2(flat_ * 1.1 + drift + 4.0) * 0.7 + layers2(flat_ * 2.7 - drift * 1.6) * 0.3);
    float near = max(dot(d, moon), 0.0);
    // The moon hides behind rain cloud and lights it from behind.
    vec3 glow = vec3(0.5, 0.62, 0.85) * (smoothstep(0.9998, 0.99994, near) * 0.5 + pow(near, 2500.0) * 0.3 + pow(near, 220.0) * 0.07 + pow(near, 8.0) * 0.015);
    color += glow * (1.0 - 0.9 * cloud);
    color += vec3(0.02, 0.028, 0.042) * cloud * (0.35 + 1.6 * pow(near, 6.0));
    return color;
  }
`;

export function createNight(scene, sea) {
  const settings = { moon: { value: MOON }, drift: { value: new THREE.Vector2() }, ripple: { value: new THREE.Vector4() }, mirror: { value: 1 }, boats: { value: [] }, boatColors: { value: [] } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 24), new THREE.ShaderMaterial({
    uniforms: settings, side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 vDirection; void main() { vDirection = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `varying vec3 vDirection; ${skyCode}
      void main() { gl_FragColor = vec4(nightSky(normalize(vDirection)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);

  const water = new THREE.ShaderMaterial({
    uniforms: settings,
    vertexShader: "varying vec3 vWorld; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vWorld = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: `varying vec3 vWorld; uniform vec4 ripple; uniform float mirror; uniform vec3 boats[4]; uniform vec3 boatColors[4]; ${skyCode}
      void main() {
        vec3 look = normalize(vWorld - cameraPosition);
        float away = length(vWorld.xz - cameraPosition.xz), calm = 1.0 / (1.0 + away * 0.012);
        vec2 p = vWorld.xz * vec2(0.5, 0.22);
        vec2 slope = vec2(layers2(p + ripple.xy), layers2(p.yx * 1.3 + ripple.zw)) - 0.5;
        slope += (vec2(soft2(p * 5.0 - ripple.zw * 3.0), soft2(p * 5.0 + 9.0 + ripple.xy * 3.0)) - 0.5) * 0.5;
        vec3 n = normalize(vec3(slope.x * 0.55 * calm, 1.0, slope.y * 0.9 * calm + 0.02));
        vec3 bounce = reflect(look, n); bounce.y = abs(bounce.y);
        float shine = 0.03 + 0.97 * pow(1.0 - max(dot(-look, n), 0.0), 5.0);
        vec3 color = nightSky(bounce) * (0.35 + 0.65 * shine) * mirror + vec3(0.001, 0.003, 0.005);
        color += vec3(0.5, 0.62, 0.85) * (pow(max(dot(bounce, moon), 0.0), 600.0) * 2.6 + pow(max(dot(bounce, moon), 0.0), 60.0) * 0.045) * mirror;
        // Lamps on the boats, mirrored in the same way as the sky.
        for (int i = 0; i < 4; i++) color += boatColors[i] * pow(max(dot(bounce, normalize(boats[i] - vWorld)), 0.0), 9000.0) * 0.35 * mirror;
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const plainWater = sea.material;

  // Boats anchored offshore, as points of light.
  const boats = new THREE.Group();
  const level = groundY(-62);
  for (const [x, z, height, color] of [[-46, -900, 7, [3, 1.9, 0.8]], [-41, -900, 3, [0.3, 2, 0.6]], [64, -1250, 11, [3, 2.1, 1.1]], [12, -1500, 8, [2.6, 1.5, 0.6]]]) {
    const light = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(...color) }));
    light.position.set(x, level + height, z);
    settings.boats.value.push(light.position);
    settings.boatColors.value.push(new THREE.Vector3(...color));
    boats.add(light);
  }
  scene.add(boats);

  return {
    moon: MOON,
    setVisible(on) { sky.visible = boats.visible = on; sea.material = on ? water : plainWater; },
    setMirror(on) { settings.mirror.value = on ? 1 : 0; },
    update(t) {
      // Offsets travel in circles, so clouds and ripples return to where they began.
      const a = (t / LOOP) * Math.PI * 2;
      settings.drift.value.set(0.05 * Math.cos(a), 0.05 * Math.sin(a));
      settings.ripple.value.set(0.9 * Math.cos(a * 3), 0.9 * Math.sin(a * 3), 0.8 * Math.sin(a * 4), 0.8 * Math.cos(a * 4));
    },
  };
}
