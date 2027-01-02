// Falling rain and splashes. Water scatters light mostly straight on, so a streak is bright
// when a lamp is behind it and nearly invisible elsewhere. All streaks are one instanced mesh.
import * as THREE from "three";
import { seeded } from "./random.js";
import { HALF_WIDTH, HOUSE, HOUSES } from "./street.js";
import { LOOP } from "./walk.js";

const STREAKS = 16000, SPLASHES = 2600;
const BOX = { deep: 24, tall: 8.5 }; // the depth equals the street's repeat

const glow = /* glsl */ `
  uniform vec4 cafeLamp[${HOUSES * 2}]; uniform vec4 cafeWindow[${HOUSES * 2}]; uniform vec3 cafeColor[${HOUSES * 2}]; uniform vec2 streetState;
  // Henyey-Greenstein: how much light carries on in nearly the same direction.
  float forward(vec3 lamp, vec3 p, float g) {
    float c = dot(normalize(p - lamp), normalize(cameraPosition - p));
    return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
  }
  vec3 lampLight(vec3 p) {
    vec3 sum = vec3(0.0);
    float here = floor((streetState.x + 12.0 - p.z) / ${HOUSE.toFixed(4)} + 0.5);
    for (int k = -1; k <= 1; k++) {
      float number = here + float(k), middle = 12.0 + streetState.x - number * ${HOUSE.toFixed(4)};
      int place = int(mod(number, ${HOUSES}.0) + 0.5);
      for (int side = 0; side < 2; side++) {
        int id = place + side * ${HOUSES};
        float out_ = side == 0 ? 1.0 : -1.0;
        vec3 lamp = vec3(out_ * (cafeLamp[id].x - ${HALF_WIDTH.toFixed(3)}), cafeLamp[id].y, middle + out_ * cafeLamp[id].z), to = lamp - p;
        sum += cafeColor[id] * cafeLamp[id].w * forward(lamp, p, 0.78) / (dot(to, to) + 0.12);
        lamp = vec3(-out_ * ${HALF_WIDTH.toFixed(3)}, 1.6, middle + out_ * (cafeWindow[id].x + cafeWindow[id].y) * 0.5); to = lamp - p;
        sum += cafeColor[id] * cafeWindow[id].w * 1.1 * forward(lamp, p, 0.5) / (dot(to, to) + 1.5);
      }
      vec3 string = vec3(clamp(p.x, -2.0, 2.0), 4.2, middle), to = string - p;
      sum += vec3(1.0, 0.6, 0.27) * streetState.y * 2.2 * forward(string, p, 0.72) / (dot(to, to) + 0.15);
    }
    return sum;
  }
`;

// Adds light without touching the picture's alpha channel, which the film stage uses.
const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export function createRain(scene, lights) {
  const random = seeded(31);
  const clock = { value: 0 }, umbrella = { value: new THREE.Vector3() };
  const uniforms = { ...Object.fromEntries(["cafeLamp", "cafeWindow", "cafeColor", "streetState"].map((name) => [name, lights.settings[name]])), clock, umbrella };
  const seeds = (count, per) => new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * per }, random), per);
  const group = new THREE.Group();
  scene.add(group);

  const quad = new THREE.InstancedBufferGeometry();
  quad.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  quad.setIndex([0, 1, 2, 0, 2, 3]);
  quad.instanceCount = STREAKS;
  quad.setAttribute("seed", seeds(STREAKS, 4));
  const streaks = new THREE.Mesh(quad, new THREE.ShaderMaterial({
    ...ADD, side: THREE.DoubleSide, uniforms,
    vertexShader: `attribute vec4 seed; uniform float clock; uniform vec3 umbrella; varying vec3 vLight; varying vec2 vAt; ${glow}
      void main() {
        float falls = 20.0 + floor(seed.w * 5.0); // whole number of falls per loop
        float y = ${BOX.tall.toFixed(2)} * (1.0 - fract(seed.y + clock * falls));
        float z = 5.6 - mod(seed.z * ${BOX.deep}.0 - streetState.x + ${BOX.deep * 4}.0, ${BOX.deep}.0);
        vec3 p = vec3((seed.x - 0.5) * 6.0 + (y - 3.0) * 0.05, y, z + (y - 3.0) * -0.07);
        vec3 down = normalize(vec3(-0.05, -1.0, 0.07));
        float shelter = step(length(p.xz - umbrella.xz), 0.62) * step(p.y, umbrella.y);
        float away = distance(cameraPosition, p);
        // Thinner than a pixel would flicker, so widen it and dim it by the same amount.
        float thin = 0.0011, wide = max(thin, away * 0.00042), longer = 0.13 + 0.09 * seed.w;
        vLight = lampLight(p) * (thin / wide) * 0.055 * (1.0 - shelter) * smoothstep(0.7, 1.8, away) + vec3(0.0016, 0.0022, 0.0034) * (thin / wide);
        vAt = vec2(position.x, position.y);
        vec3 side = normalize(cross(down, cameraPosition - p));
        gl_Position = projectionMatrix * viewMatrix * vec4(p + side * position.x * wide - down * position.y * longer, 1.0);
      }`,
    fragmentShader: "varying vec3 vLight; varying vec2 vAt; void main() { float soft = (1.0 - vAt.x * vAt.x) * smoothstep(0.0, 0.2, vAt.y) * smoothstep(1.0, 0.5, vAt.y); gl_FragColor = vec4(vLight * soft, 0.0); }",
  }));

  // Each splash is a tiny crown that jumps and fades where a drop lands.
  const spot = new THREE.InstancedBufferGeometry();
  spot.setAttribute("position", new THREE.Float32BufferAttribute([-1, -0.15, 0, 1, -0.15, 0, 1, 1, 0, -1, 1, 0], 3));
  spot.setIndex([0, 1, 2, 0, 2, 3]);
  spot.instanceCount = SPLASHES;
  spot.setAttribute("seed", seeds(SPLASHES, 4));
  const splashes = new THREE.Mesh(spot, new THREE.ShaderMaterial({
    ...ADD, uniforms,
    vertexShader: `attribute vec4 seed; uniform float clock; uniform vec3 umbrella; varying vec3 vLight; varying vec2 vAt; varying float vLife; ${glow}
      void main() {
        float beat = clock * (60.0 + floor(seed.w * 20.0)) + seed.y, turn = floor(beat);
        vLife = fract(beat) * 2.2;
        float x = (fract(seed.x + turn * 0.618) - 0.5) * 5.2;
        float z = 5.6 - mod(seed.z * ${BOX.deep}.0 - streetState.x + ${BOX.deep * 4}.0, ${BOX.deep}.0);
        vec3 p = vec3(x, abs(x) > 1.68 ? 0.074 : 0.004, z);
        float shelter = step(length(p.xz - umbrella.xz), 0.6), size = 0.012 + 0.03 * vLife * (0.5 + seed.w);
        vLight = lampLight(p + vec3(0.0, 0.03, 0.0)) * 0.05 * (1.0 - shelter) * step(vLife, 1.0);
        vAt = position.xy;
        vec4 view = viewMatrix * vec4(p, 1.0);
        view.xy += position.xy * size * vec2(1.0, 0.8);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `varying vec3 vLight; varying vec2 vAt; varying float vLife;
      void main() {
        float crown = 0.0;
        for (int i = 0; i < 6; i++) { float a = float(i) * 0.55 - 1.38, r = 0.35 + 0.55 * vLife; vec2 at = vec2(sin(a) * r, cos(a) * r * (1.25 - 0.9 * vLife * vLife)); crown += smoothstep(0.17, 0.0, length(vAt - at)); }
        gl_FragColor = vec4(vLight * crown * (1.0 - vLife), 0.0);
      }`,
  }));
  for (const mesh of [streaks, splashes]) { mesh.frustumCulled = false; mesh.renderOrder = 5; group.add(mesh); }
  return { group, update(t, top) { clock.value = (t / LOOP) % 1; umbrella.value.copy(top); } };
}
