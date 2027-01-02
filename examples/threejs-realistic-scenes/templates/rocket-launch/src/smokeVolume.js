import * as THREE from "three";
import { IGNITION, LIFTOFF, ROCKET, seeded } from "./config.js";
import { jitter, ray } from "./raymarch.js";

export const SMOKE_QUALITY = {
  low: { scale: 0.5, steps: 90, stride: 1.0, sunSteps: 3 },
  medium: { scale: 0.75, steps: 140, stride: 0.7, sunSteps: 5 },
  high: { scale: 1, steps: 220, stride: 0.45, sunSteps: 7 },
};

// Distance to the nearest of a set of scattered points, repeating at the edges. 1 at a point, falling to 0.
function cellNoise(cells, random) {
  const points = Float32Array.from({ length: cells ** 3 * 3 }, random);
  return (x, y, z) => {
    const [px, py, pz] = [x * cells, y * cells, z * cells];
    const [ix, iy, iz] = [Math.floor(px), Math.floor(py), Math.floor(pz)];
    let nearest = 1;
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const at = 3 * (((ix + dx + cells) % cells) + cells * (((iy + dy + cells) % cells) + cells * ((iz + dz + cells) % cells)));
      const ox = ix + dx + points[at] - px;
      const oy = iy + dy + points[at + 1] - py;
      const oz = iz + dz + points[at + 2] - pz;
      nearest = Math.min(nearest, ox * ox + oy * oy + oz * oz);
    }
    return 1 - Math.sqrt(nearest);
  };
}

// Red holds the large billows, green the small ones.
function billowTexture() {
  const size = 64;
  const random = seeded(17);
  const [large, middle, small, tiny] = [4, 8, 16, 21].map((cells) => cellNoise(cells, random));
  const data = new Uint8Array(size ** 3 * 2);
  let at = 0;
  for (let k = 0; k < size; k++) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const p = [i / size, j / size, k / size];
    const mid = middle(...p);
    data[at++] = 255 * (large(...p) * 0.68 + mid * 0.32);
    data[at++] = 255 * (small(...p) * 0.65 + tiny(...p) * 0.35);
  }
  const texture = new THREE.Data3DTexture(data, size, size, size);
  texture.format = THREE.RGFormat;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export const smokeUniforms = {
  billow: { value: billowTexture() },
  time: { value: 0 },
  nozzleY: { value: 0 },
  sunRay: { value: new THREE.Vector3() },
  sunColor: { value: new THREE.Color() },
  skyColor: { value: new THREE.Color() },
  firePlace: { value: new THREE.Vector3() },
  fireLight: { value: new THREE.Color() },
  stride: { value: 1 },
};

const shape = /* glsl */ `
uniform mediump sampler3D billow;
uniform float time, nozzleY, stride;
uniform vec3 sunRay, sunColor, skyColor, firePlace, fireLight;

const float START = ${(IGNITION + 0.15).toFixed(2)};

vec3 cloudSize() {
  float age = max(0.0, time - START);
  return vec3(70.0, 15.0, 40.0) * (1.0 - exp(-age * vec3(0.42, 0.5, 0.42))) + 0.01;
}

// Cloud pushed out along the ground by the jets. Its noise stretches as it grows, so billows swell rather than slide.
float groundCloud(vec3 p, bool detailed) {
  vec3 size = cloudSize();
  p.x -= 5.0;
  // Uneven lobes: the jets do not push the same distance in every direction.
  vec2 way = normalize(p.xz + 0.01);
  float lobe = textureLod(billow, vec3(way * 0.21 + 0.5, time * 0.008), 0.0).r;
  size *= vec3(1.0, 0.75, 1.0) * (0.52 + 0.85 * lobe) + vec3(0.0, 0.25, 0.0);
  vec3 k = p / size;
  float ratio = length(k);
  float edge = ratio * (ratio - 1.0) / max(length(k / size), 1e-4);
  if (edge > 9.0) return edge - 8.0;
  float swell = 30.0 / (size.x * 0.5 + 9.0);
  vec3 q = p * vec3(1.0, 1.1, 1.0) * swell;
  q.y -= time * 1.5;
  float grow = min(1.0, size.y / 11.0);
  float bumps = (0.6 - textureLod(billow, q * 0.0115, 0.0).r) * 25.0 + (0.58 - textureLod(billow, q * 0.029 + 0.3, 0.0).r) * 13.0;
  edge += bumps * grow;
  if (detailed) edge += (0.55 - textureLod(billow, q * 0.05 + 0.7, 0.0).g) * 5.5 * grow;
  return edge;
}

// Column left behind in the air. Each height remembers how long ago the engines passed it.
float trail(vec3 p, bool detailed) {
  float passed = ${LIFTOFF.toFixed(2)} + sqrt(max(0.0, p.y + 27.0 - ${ROCKET.nozzleY}.0) / 3.0);
  float age = time - passed;
  float top = nozzleY - 27.0;
  if (age <= 0.0) return max(length(p.xz) - 1.0, p.y - top) + 0.5;
  p.x -= age * 0.9;
  p.xz += (vec2(textureLod(billow, vec3(0.1, p.y * 0.006, 0.4), 0.0).r, textureLod(billow, vec3(0.6, p.y * 0.006, 0.2), 0.0).r) - 0.55) * 9.0 * min(1.0, age * 0.5);
  float edge = length(p.xz) - (0.5 + 4.6 * sqrt(age));
  if (edge > 7.0) return edge - 5.0;
  vec3 q = vec3(p.x, p.y + age * 1.2, p.z) / (1.0 + 0.16 * age);
  float grow = min(1.0, 0.25 + age * 0.45);
  edge += (0.62 - textureLod(billow, q * 0.024, 0.0).r) * 12.0 * grow;
  if (detailed) edge += (0.55 - textureLod(billow, q * 0.066, 0.0).g) * 4.2 * grow;
  return edge;
}

// Roughly the distance to the smoke surface, negative inside.
float smokeEdge(vec3 p, bool detailed) { return min(groundCloud(p, detailed), trail(p, detailed)); }

float density(float edge, vec3 p) {
  float thin = mix(1.0, 0.45, smoothstep(12.0, 70.0, p.y));
  return smoothstep(0.2, -1.3, edge) * 0.8 * thin;
}

// How much smoke lies between a point and a light, in optical depth.
float towards(vec3 p, vec3 dir, float reach, int steps) {
  float depth = 0.0, from = 0.0;
  for (int i = 1; i <= steps; i++) {
    float to = reach * pow(float(i) / float(steps), 1.7);
    vec3 at = p + dir * (from + to) * 0.5;
    depth += density(smokeEdge(at, false), at) * (to - from);
    from = to;
  }
  return depth;
}

float bend(float mu, float g) { return (1.0 - g * g) / (12.566 * pow(1.0 + g * g - 2.0 * g * mu, 1.5)); }

// Each bounce spreads light more evenly and lets it reach deeper, so thick smoke is not black inside.
float scattered(float depth, float mu) {
  float total = 0.0, strength = 1.0, reach = 1.0, g = 0.55;
  for (int i = 0; i < 4; i++) {
    total += strength * exp(-depth * reach) * mix(bend(mu, -0.2), bend(mu, g), 0.7);
    strength *= 0.52;
    reach *= 0.42;
    g *= 0.5;
  }
  return total;
}
`;

const smokeFragment = /* glsl */ `
precision highp sampler3D;
layout(location = 0) out vec4 smoke;
layout(location = 1) out vec4 blocked;
in vec2 vUv;
${ray}${jitter}${shape}
void main() {
  smoke = vec4(0.0, 0.0, 0.0, 1.0);
  blocked = vec4(1.0);
  if (time <= START) return;
  vec4 view = viewRay(vUv);
  vec3 dir = view.xyz;
  vec3 size = cloudSize() + vec3(9.0, 11.0, 9.0);

  // Smoke also throws a shadow on the ground, rocks and wreckage.
  vec3 surface = eye + dir * view.w;
  if (view.w < 420.0 && abs(surface.x) < 190.0) {
    blocked.g = exp(-0.8 * towards(surface + sunRay * 0.5, sunRay, 70.0, 6));
  }

  vec2 span = boxSpan(eye, dir, vec3(5.0 - size.x, -5.0, -size.z), vec3(5.0 + size.x, size.y, size.z));
  vec2 column = boxSpan(eye, dir, vec3(-15.0, 0.0, -16.0), vec3(23.0, max(0.0, nozzleY - 20.0), 16.0));
  if (span.x >= span.y) span = column;
  else if (column.x < column.y) span = vec2(min(span.x, column.x), max(span.y, column.y));
  span.y = min(span.y, view.w);
  if (span.x >= span.y) return;

  // Where the view ray passes the flames, to know how much smoke is in front of them.
  float flames = -dot(eye.xz, dir.xz) / dot(dir.xz, dir.xz);
  float mu = dot(dir, sunRay);
  float at = span.x + stride * jitter(gl_FragCoord.xy);
  float clear = 1.0;
  vec3 light = vec3(0.0);
  for (int i = 0; i < STEPS; i++) {
    if (at >= span.y || clear < 0.015) break;
    vec3 p = eye + dir * at;
    float edge = smokeEdge(p, true);
    float step = clamp(edge * 0.6, stride, 14.0);
    if (at < flames) blocked.r = clear;
    float thick = density(edge, p);
    if (thick > 0.002) {
      float sun = scattered(towards(p, sunRay, 26.0, SUN_STEPS), mu);
      vec3 toFire = firePlace - p;
      float gap = length(toFire);
      float fireDepth = towards(p, toFire / gap, min(gap, 14.0), 2);
      vec3 fire = fireLight / (gap * gap + 18.0) * scattered(fireDepth, dot(dir, toFire / gap));
      // Creases between billows see little sky.
      float above = smokeEdge(p + vec3(0.0, 4.5, 1.5), false);
      float open = mix(0.3, 1.0, smoothstep(0.0, 14.0, p.y)) * (0.22 + 0.78 * smoothstep(-4.0, 3.5, above));
      vec3 glow = (sunColor * sun + fire) * vec3(0.96, 0.95, 0.93) + skyColor * open;
      float passed = exp(-thick * step);
      light += clear * (1.0 - passed) * glow;
      clear *= passed;
    }
    at += step;
  }
  smoke = vec4(light, clear);
}
`;

export function smokeMaterialSettings(quality) {
  const { steps, sunSteps } = SMOKE_QUALITY[quality];
  return { glslVersion: THREE.GLSL3, defines: { STEPS: steps, SUN_STEPS: sunSteps }, fragmentShader: smokeFragment };
}

// Blends the smaller smoke picture up to full size without leaking across the edges of solid objects.
export const smokeUpsample = /* glsl */ `
uniform sampler2D smokeColor, smokeBlocked;
uniform vec2 smokeSize;
void readSmoke(vec2 at, float solid, out vec4 smoke, out vec4 blocked) {
  vec2 corner = at * smokeSize - 0.5;
  vec2 whole = floor(corner), part = corner - whole;
  float total = 0.0;
  smoke = vec4(0.0);
  blocked = vec4(0.0);
  for (int y = 0; y <= 1; y++) for (int x = 0; x <= 1; x++) {
    vec2 uv = (whole + vec2(x, y) + 0.5) / smokeSize;
    vec2 near = mix(1.0 - part, part, vec2(x, y));
    float weight = (near.x * near.y + 0.001) / (0.5 + abs(min(viewRay(uv).w, 500.0) - min(solid, 500.0)));
    smoke += textureLod(smokeColor, uv, 0.0) * weight;
    blocked += textureLod(smokeBlocked, uv, 0.0) * weight;
    total += weight;
  }
  smoke /= total;
  blocked /= total;
}
`;
