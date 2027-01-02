import * as THREE from "three";
import { SUN_DIRECTION } from "./config.js";

const SUN_IRRADIANCE = 20;
const RAYLEIGH = [5.8e-6, 13.5e-6, 33.1e-6];
const OZONE = [0.65e-6, 1.88e-6, 0.085e-6];
const MIE = 4.4e-6;
const EARTH = 6371e3;
const sunDirection = new THREE.Vector3(...SUN_DIRECTION).normalize();

// Share of sunlight left after crossing the whole atmosphere. A low sun crosses far more air, which reddens it.
function sunTransmittance() {
  const origin = new THREE.Vector3(0, EARTH + 50, 0);
  const point = new THREE.Vector3();
  const steps = 400;
  const reach = 500e3;
  const depth = [0, 0, 0];
  for (let i = 0; i < steps; i++) {
    const height = point.copy(origin).addScaledVector(sunDirection, ((i + 0.5) / steps) * reach).length() - EARTH;
    const rayleigh = Math.exp(-height / 8000);
    const mie = Math.exp(-height / 1200);
    const ozone = Math.max(0, 1 - Math.abs(height - 25e3) / 15e3);
    for (let c = 0; c < 3; c++) depth[c] += (RAYLEIGH[c] * rayleigh + OZONE[c] * ozone + MIE * mie) * (reach / steps);
  }
  return depth.map((d) => Math.exp(-d));
}

const transmitted = sunTransmittance();
const strongest = Math.max(...transmitted);
export const sunlight = {
  color: new THREE.Color(...transmitted.map((t) => t / strongest)),
  intensity: SUN_IRRADIANCE * strongest,
};

const uniforms = {
  sunDirection: { value: sunDirection },
  sunAtGround: { value: new THREE.Vector3(...transmitted).multiplyScalar(SUN_IRRADIANCE) },
};

const constants = /* glsl */ `
uniform vec3 sunDirection;
uniform vec3 sunAtGround;
const float PI_A = 3.14159265;
float henyeyGreenstein(float mu, float g) {
  return (1.0 - g * g) / (4.0 * PI_A * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
}
`;

// Ground haze that thins with height, integrated exactly along the ray.
const haze = /* glsl */ `
const float HAZE = 2.3e-4;
const float HAZE_HEIGHT = 380.0;
const vec3 HAZE_SKYLIGHT = vec3(0.30, 0.40, 0.58);
vec3 addHaze(vec3 color, float startHeight, vec3 dir, float distance) {
  float rise = abs(dir.y) < 1e-4 ? 1e-4 : dir.y;
  float optical = HAZE * exp(-startHeight / HAZE_HEIGHT) * HAZE_HEIGHT / rise * (1.0 - exp(-distance * rise / HAZE_HEIGHT));
  float mu = dot(dir, sunDirection);
  vec3 glow = sunAtGround * (0.75 * henyeyGreenstein(mu, 0.62) + 0.25 * henyeyGreenstein(mu, -0.1)) + HAZE_SKYLIGHT * 0.55;
  // Blue scatters a little more than red, so distance also cools what it hides.
  vec3 through = exp(-optical * vec3(0.9, 1.0, 1.18));
  return color * through + glow * (1.0 - through);
}
`;

const sky = /* glsl */ `
const vec3 RAYLEIGH = vec3(${RAYLEIGH.join(", ")});
const vec3 OZONE = vec3(${OZONE.join(", ")});
const float MIE = ${MIE};
const float EARTH = ${EARTH}.0;
const float AIR_TOP = 6451e3;

float exitDistance(vec3 origin, vec3 dir, float radius) {
  float b = dot(origin, dir);
  return -b + sqrt(max(0.0, b * b - dot(origin, origin) + radius * radius));
}
vec3 air(vec3 p) {
  float height = length(p) - EARTH;
  return vec3(exp(-height / 8000.0), exp(-height / 1200.0), max(0.0, 1.0 - abs(height - 25e3) / 15e3));
}
vec3 extinction(vec3 amount) { return RAYLEIGH * amount.x + OZONE * amount.z + MIE * amount.y; }

// Single scattering: at each step along the view ray, how much sunlight arrives and bends towards the eye.
vec3 skyLight(vec3 dir) {
  vec3 origin = vec3(0.0, EARTH + 60.0, 0.0);
  float reach = exitDistance(origin, dir, AIR_TOP);
  float mu = dot(dir, sunDirection);
  float rayleighPhase = 3.0 / (16.0 * PI_A) * (1.0 + mu * mu);
  float miePhase = henyeyGreenstein(mu, 0.76);
  vec3 viewDepth = vec3(0.0), total = vec3(0.0);
  float previous = 0.0;
  for (int i = 1; i <= 20; i++) {
    float edge = reach * pow(float(i) / 20.0, 2.0);
    float width = edge - previous;
    vec3 p = origin + dir * (previous + width * 0.5);
    previous = edge;
    vec3 here = air(p) * width;
    vec3 sunDepth = vec3(0.0);
    float sunReach = exitDistance(p, sunDirection, AIR_TOP);
    for (int j = 0; j < 8; j++) {
      float a = pow(float(j) / 8.0, 2.0), b = pow(float(j + 1) / 8.0, 2.0);
      sunDepth += air(p + sunDirection * sunReach * (a + b) * 0.5) * sunReach * (b - a);
    }
    vec3 arriving = exp(-extinction(viewDepth + here * 0.5 + sunDepth));
    total += arriving * (RAYLEIGH * here.x * rayleighPhase + MIE * 0.9 * here.y * miePhase);
    // Light scattered more than once, approximated as an even glow.
    total += exp(-extinction(viewDepth + here * 0.5 + sunDepth * 0.45)) * RAYLEIGH * here.x * 0.022;
    viewDepth += here;
  }
  return total * ${SUN_IRRADIANCE}.0;
}
`;

export const hazeShader = { uniforms, glsl: constants + haze };

export function createSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { ...uniforms, groundLight: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 place;
      void main() {
        place = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(place, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 place;
      uniform float groundLight;
      ${constants}${haze}${sky}
      void main() {
        vec3 dir = normalize(place - cameraPosition);
        vec3 up = normalize(vec3(dir.x, max(dir.y, 0.004), dir.z));
        vec3 color = addHaze(skyLight(up), 10.0, up, 1e6);
        // Below the horizon the reflections see sunlit rock instead of sky.
        vec3 ground = vec3(0.17, 0.15, 0.135) * (sunAtGround * sunDirection.y + 1.1) / PI_A;
        gl_FragColor = vec4(mix(color, ground, groundLight * smoothstep(0.01, -0.03, dir.y)), 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 32), material);
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  return dome;
}

export function captureSky(renderer, dome) {
  const probe = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 32), dome.material);
  dome.material.uniforms.groundLight.value = 1;
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(new THREE.Scene().add(probe));
  generator.dispose();
  dome.material.uniforms.groundLight.value = 0;
  return texture;
}
