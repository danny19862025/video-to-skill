// Cobblestones: the pattern is drawn once into textures, then parallax occlusion mapping
// walks each view ray down through the height map so stones hide the gaps behind them.
import * as THREE from "three";
import { NOISE } from "./glsl.js";
import { WET } from "./wet.js";

export const TILE = 2.4; // meters; ten tiles fit the repeating street
const DEPTH = 0.034;
const SIZE = 2048;

const pattern = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float mode;
  const float ROWS = 20.0, COLUMNS = 17.0;
  float hash1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float tiled(vec2 p, float period) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    #define H(o) hash1(mod(i + o, period) + period)
    return mix(mix(H(vec2(0)), H(vec2(1, 0)), f.x), mix(H(vec2(0, 1)), H(vec2(1, 1)), f.x), f.y);
  }
  // height 0..1, stone id, and how far inside the stone this point is
  vec3 stone(vec2 uv) {
    float bend = 1.0 - pow(2.0 * fract(uv.x * 2.0) - 1.0, 2.0);
    vec2 wobble = (vec2(tiled(uv * 34.0, 34.0), tiled(uv * 34.0 + 11.0, 34.0)) - 0.5) * 0.2;
    float v = uv.y * ROWS + bend * 1.5 + wobble.y, row = mod(floor(v), ROWS), fy = fract(v);
    float u = uv.x * COLUMNS + hash1(vec2(row, 5.0)) * COLUMNS + wobble.x, column = floor(u);
    #define EDGE(c) ((hash1(vec2(mod(c, COLUMNS), row + 40.0)) - 0.5) * 0.5)
    if (u < column + EDGE(column)) column -= 1.0; else if (u > column + 1.0 + EDGE(column + 1.0)) column += 1.0;
    float left = column + EDGE(column), right = column + 1.0 + EDGE(column + 1.0);
    vec2 cell = vec2(2.4 / COLUMNS, 2.4 / ROWS), id = vec2(mod(column, COLUMNS), row);
    vec2 edge = vec2(min(u - left, right - u) * cell.x, min(fy, 1.0 - fy) * cell.y);
    float corner = 0.026 + 0.012 * hash1(id + 9.0);
    float inside = corner - length(max(corner - edge, 0.0));
    vec2 local = vec2((u - left) / (right - left), fy) * 2.0 - 1.0;
    float top = smoothstep(0.003, 0.021, inside);
    vec2 tilt = (vec2(hash1(id + 2.0), hash1(id + 4.0)) - 0.5) * 0.2;
    float worn = tiled(uv * 90.0, 90.0) * 0.6 + tiled(uv * 210.0, 210.0) * 0.4;
    float height = top * (0.74 + 0.16 * hash1(id + 1.0) - 0.13 * dot(local, local) + dot(local, tilt)) + 0.055 * worn + (1.0 - top) * 0.07 * tiled(uv * 120.0, 120.0);
    return vec3(clamp(height, 0.0, 1.0), hash1(id + 7.0), top);
  }
  void main() {
    vec3 here = stone(vUv);
    if (mode < 0.5) {
      float e = 1.0 / ${SIZE}.0, scale = ${DEPTH} / (2.0 * e * ${TILE});
      vec2 slope = vec2(stone(vUv + vec2(e, 0)).x - stone(vUv - vec2(e, 0)).x, stone(vUv + vec2(0, e)).x - stone(vUv - vec2(0, e)).x) * scale;
      gl_FragColor = vec4(normalize(vec3(-slope, 1.0)).xy * 0.5 + 0.5, here.x, here.z);
      return;
    }
    float id = here.y, speck = tiled(vUv * 420.0, 420.0), patches = tiled(vUv * 26.0, 26.0);
    vec3 color = mix(vec3(0.19, 0.195, 0.215), vec3(0.36, 0.34, 0.325), id);
    color = mix(color, vec3(0.33, 0.26, 0.22), step(0.86, id));
    color *= 0.82 + 0.22 * patches + 0.18 * (speck - 0.5);
    vec3 dirt = mix(vec3(0.075, 0.066, 0.055), vec3(0.09, 0.11, 0.045), smoothstep(0.5, 0.75, tiled(vUv * 9.0, 9.0)));
    gl_FragColor = vec4(mix(dirt, color, here.z), mix(0.95, 0.62 + 0.2 * patches, here.z));
  }`;

function drawTextures(renderer) {
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new THREE.ShaderMaterial({
    uniforms: { mode: { value: 0 } }, fragmentShader: pattern,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  const textures = [0, 1].map((mode) => {
    const target = new THREE.WebGLRenderTarget(SIZE, SIZE, {
      wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false,
      minFilter: THREE.LinearMipmapLinearFilter, anisotropy: renderer.capabilities.getMaxAnisotropy(),
    });
    material.uniforms.mode.value = mode;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    return target.texture;
  });
  renderer.setRenderTarget(null);
  material.dispose();
  return textures;
}

export function createCobbleMaterial(renderer, rain) {
  const [shape, paint] = drawTextures(renderer);
  const settings = { shapeMap: { value: shape }, paintMap: { value: paint }, walked: { value: 0 }, parallax: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, settings, rain.settings);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGround;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vGround;
        uniform sampler2D shapeMap, paintMap; uniform float walked, parallax;
        vec2 streetUv(vec3 p) { return vec2(p.x, walked - p.z) / ${TILE}; }
        // Steps down the view ray until it meets a stone, then refines between the last two steps.
        vec2 findStone(vec2 uv, vec3 view, vec2 gx, vec2 gy, float strength) {
          float steps = mix(44.0, 14.0, view.y), layer = 1.0 / steps, depth = 0.0;
          vec2 move = -vec2(view.x, -view.z) / max(view.y, 0.08) * ${DEPTH} / ${TILE} * strength * layer;
          float below = 1.0 - textureGrad(shapeMap, uv, gx, gy).b, before = below;
          for (int i = 0; i < 44; i++) {
            if (depth >= below) break;
            before = below - depth; uv += move; depth += layer;
            below = 1.0 - textureGrad(shapeMap, uv, gx, gy).b;
          }
          float after = depth - below;
          return uv - move * clamp(after / max(after + before, 1e-4), 0.0, 1.0);
        }`)
      .replace("#include <map_fragment>", `
        vec2 streetAt = streetUv(vGround), gradX = dFdx(streetAt), gradY = dFdy(streetAt);
        vec3 toEye = normalize(cameraPosition - vGround);
        float away = distance(cameraPosition, vGround), strength = parallax * (1.0 - smoothstep(12.0, 20.0, away));
        if (strength > 0.01) streetAt = findStone(streetAt, toEye, gradX, gradY, strength);
        vec4 shape = textureGrad(shapeMap, streetAt, gradX, gradY), painted = textureGrad(paintMap, streetAt, gradX, gradY);
        float wide = layersWide(vec2(vGround.x, walked - vGround.z));
        diffuseColor.rgb = painted.rgb * (0.82 + 0.36 * wide) * mix(0.55, 1.0, smoothstep(0.1, 0.7, shape.b));
        // Water fills the gaps everywhere and rises over whole stones in the puddles.
        vec2 streetMeters = vec2(vGround.x, walked - vGround.z);
        soaked = rainState.x;
        float level = mix(0.2, 1.04, ponds(streetMeters)) * soaked;
        pond = smoothstep(shape.b - 0.02, shape.b + 0.12, level);
        diffuseColor.rgb *= mix(1.0, 0.42, soaked) * mix(1.0, 0.45, pond);
        if (pond > 0.01) ringSlope = rings(streetMeters) * (1.0 - smoothstep(5.0, 16.0, away));`)
      .replace("void main() {", `
        ${NOISE}
        // Broad stains, repeating with the street.
        float layersWide(vec2 p) { float s = fract(p.y / 24.0) * 24.0, k = smoothstep(20.0, 24.0, s); return mix(layers2(vec2(p.x, s) * 0.7), layers2(vec2(p.x, s - 24.0) * 0.7), k); }
        ${WET}
        float pond = 0.0, soaked = 0.0; vec2 ringSlope = vec2(0.0); vec3 groundNormal = vec3(0.0, 1.0, 0.0);
        void main() {`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(mix(painted.a, 0.26 + 0.2 * painted.a, soaked), 0.05, pond);")
      .replace("#include <normal_fragment_maps>", `
        vec2 bump = shape.rg * 2.0 - 1.0;
        vec3 stoneNormal = vec3(bump.x, sqrt(max(0.0, 1.0 - dot(bump, bump))), -bump.y);
        vec3 waterNormal = normalize(vec3(ringSlope.x * 0.35, 1.0, -ringSlope.y * 0.35));
        groundNormal = normalize(mix(stoneNormal, waterNormal, pond));
        normal = normalize(mat3(viewMatrix) * groundNormal);`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        {
          float facing = max(dot(groundNormal, toEye), 0.0), shine = mix(0.055, 0.03, pond) + 0.95 * pow(1.0 - facing, 5.0);
          float blur = mix(0.5, 0.05, pond);
          reflectedLight.indirectSpecular += mirrored(vGround, groundNormal.xz * mix(0.55, 1.0, pond), blur) * shine * soaked * mix(1.1, 1.35, pond) * mix(0.35, 1.0, smoothstep(0.1, 0.5, shape.b + pond));
        }`);
  };
  return { material, settings };
}
