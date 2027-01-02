// One material for every solid part of a house. Each point knows what it is made of, and the
// shader works out bricks, plaster, slates and awning stripes from its position in meters.
import * as THREE from "three";
import { NOISE } from "./glsl.js";
import { WET } from "./wet.js";

// Pass the rain state for ground-level parts that should mirror the street.
export function createFacadeMaterial(rain) {
  const settings = { lampsOn: { value: 1 }, soaked: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, settings, rain?.settings);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float kind; varying float vKind; varying vec3 vSpot; varying vec3 vFace;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvKind = kind; vSpot = position; vFace = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying float vKind; varying vec3 vSpot; varying vec3 vFace; uniform float lampsOn, soaked;
        ${NOISE}
        ${rain ? WET : ""}
        float surfaceRough = 0.9, surfaceMetal = 0.0;
        // Returns color strength in rgb and height in meters in a.
        vec4 surface(vec2 p, int kind) {
          vec4 result = vec4(1.0, 1.0, 1.0, 0.0);
          float stain = layers2(p * vec2(0.9, 0.35)), grit = soft2(p * 90.0);
          if (kind == 0) { // plaster: patchy, streaked under ledges, darker near the ground
            float damp = smoothstep(1.3, 0.0, p.y + stain * 0.9) * step(-0.5, p.y);
            float streak = smoothstep(0.55, 0.8, soft2(vec2(p.x * 7.0, p.y * 0.4)));
            result = vec4(vec3(0.78 + 0.4 * stain - 0.22 * damp - 0.07 * streak) * vec3(1.0, 1.0 - 0.02 * damp, 1.0 - 0.05 * damp), 0.003 * layers2(p * 14.0) + 0.0006 * grit);
          } else if (kind == 1) { // brick
            vec2 size = vec2(0.22, 0.072); float row = floor(p.y / size.y);
            vec2 q = vec2(p.x / size.x + 0.5 * mod(row, 2.0), p.y / size.y), cell = floor(q), f = fract(q);
            vec2 edge = min(f, 1.0 - f) * size;
            float face = smoothstep(0.003, 0.009, min(edge.x, edge.y) + (soft2(p * 60.0) - 0.5) * 0.004);
            float shade = 0.72 + 0.5 * hash1(cell + 3.0);
            vec3 tone = mix(vec3(1.25, 1.3, 1.35) * 0.95, vec3(shade, shade * (0.92 + 0.12 * hash1(cell)), shade * 0.95), face);
            result = vec4(tone * (0.8 + 0.35 * stain), 0.006 * face + 0.001 * grit);
          } else if (kind == 2) { // dressed stone blocks
            vec2 size = vec2(0.62, 0.3); float row = floor(p.y / size.y);
            vec2 q = vec2(p.x / size.x + 0.5 * mod(row, 2.0), p.y / size.y), f = fract(q);
            vec2 edge = min(f, 1.0 - f) * size;
            float face = smoothstep(0.002, 0.008, min(edge.x, edge.y));
            result = vec4(vec3((0.8 + 0.24 * hash1(floor(q)) + 0.18 * (stain - 0.5)) * mix(0.62, 1.0, face)), 0.004 * face + 0.002 * layers2(p * 22.0));
          } else if (kind == 3) { // painted wood, worn in places
            float grain = soft2(vec2(p.x * 130.0, p.y * 6.0));
            surfaceRough = 0.55 + 0.25 * stain;
            result = vec4(vec3(0.84 + 0.18 * grain + 0.12 * (stain - 0.5)), 0.0005 * grain);
          } else if (kind == 4) { surfaceRough = 0.42; surfaceMetal = 0.75; result = vec4(vec3(0.9 + 0.3 * stain), 0.0003 * grit); } else if (kind == 5) { // striped canvas
            float band = smoothstep(0.47, 0.53, abs(fract(p.x / 0.44) - 0.5) * 2.0);
            surfaceRough = 0.95;
            result = vec4(mix(vec3(1.0), vec3(-1.0), band) + 0.12 * (stain - 0.5), 0.0006 * soft2(p * vec2(400.0)));
          } else if (kind == 6) { // slates
            vec2 size = vec2(0.26, 0.19); float row = floor(p.y / size.y);
            vec2 q = vec2(p.x / size.x + 0.5 * mod(row, 2.0), p.y / size.y), f = fract(q);
            float gap = smoothstep(0.0, 0.03, min(f.x, 1.0 - f.x)) * smoothstep(0.0, 0.08, f.y);
            surfaceRough = 0.6;
            result = vec4(vec3((0.7 + 0.5 * hash1(floor(q))) * mix(0.45, 1.0, gap)), 0.012 * (1.0 - f.y) * gap);
          } else surfaceRough = 0.75;
          return result;
        }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 facing = abs(vFace);
        // Flat directions of this face, in meters. Roof slopes use the distance up the slope.
        vec2 spot = facing.x > 0.5 ? vec2(vSpot.z, vSpot.y) : facing.z > 0.5 ? vec2(vSpot.x, vSpot.y) : vec2(vSpot.z, vSpot.x);
        int kind = int(vKind + 0.5);
        vec4 finish = surface(spot, kind);
        // Detail finer than a pixel would sparkle, so it fades out with distance.
        float sharp = 1.0 - smoothstep(0.008, 0.05, fwidth(spot.x) + fwidth(spot.y));
        if (kind == 5 && finish.r < 0.0) diffuseColor.rgb = vec3(0.78, 0.73, 0.64) * -finish.rgb;
        else diffuseColor.rgb *= mix(vec3(0.92), max(finish.rgb, 0.0), kind == 5 ? 1.0 : 0.35 + 0.65 * sharp);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        if (kind == 8) totalEmissiveRadiance += vec3(1.0, 0.58, 0.24) * mix(0.02, 7.0, lampsOn) * (1.15 - 2.2 * abs(fract(vSpot.y * 2.0) - 0.5));
        // Canvas lets some of the cafe's light through from below.
        if (kind == 5) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.55, 0.25) * 0.3 * lampsOn;`)
      .replace("#include <roughnessmap_fragment>", `
        // Rain darkens and polishes whatever faces the sky, and the foot of the walls.
        float rained = soaked * clamp(smoothstep(0.3, 0.9, vFace.y) + 0.55 * smoothstep(1.4, 0.0, vSpot.y) + 0.25, 0.0, 1.0);
        if (kind == 8) rained = 0.0;
        diffuseColor.rgb *= mix(1.0, 0.55, rained);
        float roughnessFactor = mix(surfaceRough, max(0.12, surfaceRough * 0.34), rained);`)
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = surfaceMetal;")
      .replace("#include <normal_fragment_maps>", `
        vec3 across = dFdx(-vViewPosition), down = dFdy(-vViewPosition);
        vec3 sideA = cross(down, normal), sideB = cross(normal, across);
        float spread = dot(across, sideA);
        float rise = finish.a * sharp;
        normal = normalize(abs(spread) * normal - sign(spread) * (dFdx(rise) * sideA + dFdy(rise) * sideB));`);
    if (rain) shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      if (vFace.y > 0.5) {
        vec3 onGround = (inverse(viewMatrix) * vec4(-vViewPosition, 1.0)).xyz, bent = normalize(transpose(mat3(viewMatrix)) * normal);
        float facing = max(dot(bent, normalize(cameraPosition - onGround)), 0.0);
        reflectedLight.indirectSpecular += mirrored(onGround, bent.xz * 0.6, 0.42) * (0.02 + 0.98 * pow(1.0 - facing, 5.0)) * soaked * 0.85;
      }`);
  };
  return { material, settings };
}
