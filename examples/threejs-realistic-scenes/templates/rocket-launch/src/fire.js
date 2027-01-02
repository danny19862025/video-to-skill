import * as THREE from "three";
import { blackbody } from "./blackbody.js";
import { IGNITION, LIFTOFF, ROCKET, rocketClimb } from "./config.js";

const COOLEST = 900;
const HOTTEST = 3600;
const LIGHT_KELVIN = 2500;
const LIGHT_CANDELA = 9000;

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// Real brightness spans a range of about 100,000 here. The fifth root keeps the order but fits on a screen.
function temperatureRamp() {
  const size = 256;
  const data = new Float32Array(size * 4);
  const brightest = luminance(blackbody(HOTTEST));
  for (let i = 0; i < size; i++) {
    const rgb = blackbody(COOLEST + (i / (size - 1)) * (HOTTEST - COOLEST));
    const bright = luminance(rgb);
    data.set([...rgb.map((v) => (v / bright) * (bright / brightest) ** 0.2), 1], i * 4);
  }
  const texture = new THREE.DataTexture(data, size, 1, THREE.RGBAFormat, THREE.FloatType);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export const thrustAt = (t) => THREE.MathUtils.smoothstep(t, IGNITION, LIFTOFF);

const flicker = (t) => 1 + 0.07 * Math.sin(t * 47) + 0.05 * Math.sin(t * 83 + 1) + 0.04 * Math.sin(t * 131 + 2);

export const fireUniforms = {
  ramp: { value: temperatureRamp() },
  nozzleY: { value: 0 },
  thrust: { value: 0 },
  time: { value: 0 },
};

// Needs noised() from the surface shaders, plus sceneDepth, clipToWorld and eye from the pipeline.
export const fireGlsl = /* glsl */ `
uniform sampler2D ramp;
uniform float nozzleY, thrust, time;

vec3 glow(float kelvin) {
  return textureLod(ramp, vec2((kelvin - ${COOLEST}.0) / ${HOTTEST - COOLEST}.0, 0.5), 0.0).rgb;
}

// One exhaust jet: hottest on its axis by the nozzle, cooling outwards and downstream.
vec3 jet(vec3 p, float offsetX, float radius, float reach, float core) {
  float down = (nozzleY - p.y) / (reach * max(thrust, 0.05));
  if (down < 0.0 || down > 1.0) return vec3(0.0);
  vec3 q = vec3(p.x - offsetX, p.y, p.z);
  float metres = nozzleY - p.y;
  vec3 flow = vec3(q.x * 0.55, (metres - time * 85.0) * 0.16, q.z * 0.55) + offsetX;
  vec3 churn = noised(flow).yzw * 0.5 + noised(flow * 2.3).yzw * 0.24;
  q.xz += churn.xz * (0.15 + 2.1 * down) * radius;
  float width = radius * (0.92 + 1.05 * sqrt(down)) * (1.0 - 0.55 * smoothstep(0.55, 1.0, down));
  float across = length(q.xz) / width;
  float body = exp(-2.6 * across * across) * (1.0 - smoothstep(0.35, 1.0, down + churn.y * 0.22));
  // Standing shock pattern just below the nozzle.
  float shocks = 1.0 + 0.45 * sin(metres * 2.6 / radius) * exp(-metres / (7.0 * radius));
  float kelvin = mix(3550.0, 1250.0, clamp(0.62 * across + 0.95 * down - 0.14 + churn.y * 0.12, 0.0, 1.0));
  return glow(kelvin) * body * core * shocks;
}

// Where the jets hit the pad the gas turns sideways and runs out along the ground.
vec3 splash(vec3 p) {
  float reach = smoothstep(26.0, 6.0, nozzleY) * thrust;
  if (reach <= 0.0 || p.y > 6.0) return vec3(0.0);
  float away = length(p.xz * vec2(0.75, 1.0));
  vec3 flow = vec3(p.x, p.y * 1.5 + time * 3.0, p.z) * 0.38 - vec3(normalize(p.xz + 0.001) * time * 9.0, 0.0).xzy * 0.38;
  float churn = noised(flow).x + 0.5 * noised(flow * 2.2).x;
  float body = exp(-p.y * (0.55 + away * 0.05)) * (1.0 - smoothstep(4.0, 17.0, away + churn * 7.0));
  return glow(mix(2900.0, 1200.0, clamp(away / 15.0 + churn * 0.5, 0.0, 1.0))) * body * reach * 1.6;
}

vec3 fire(vec3 p) {
  return jet(p, 0.0, ${ROCKET.core.radius * 0.78}, 30.0, 1.7)
    + jet(p, -${ROCKET.booster.offsetX}, ${ROCKET.booster.radius * 0.8}, 38.0, 2.1)
    + jet(p, ${ROCKET.booster.offsetX}, ${ROCKET.booster.radius * 0.8}, 38.0, 2.1)
    + splash(p);
}
`;

export function createFireLight() {
  const colour = blackbody(LIGHT_KELVIN);
  const strongest = Math.max(...colour);
  const light = new THREE.PointLight(new THREE.Color(...colour.map((v) => v / strongest)), 0, 0, 2);
  const update = (t, on) => {
    const thrust = thrustAt(t);
    const nozzle = ROCKET.nozzleY + rocketClimb(t);
    fireUniforms.nozzleY.value = nozzle;
    fireUniforms.thrust.value = on ? thrust : 0;
    fireUniforms.time.value = t;
    light.position.set(0, Math.max(3, nozzle - 9), 0);
    light.intensity = on ? LIGHT_CANDELA * thrust * flicker(t) : 0;
  };
  return { light, update };
}
