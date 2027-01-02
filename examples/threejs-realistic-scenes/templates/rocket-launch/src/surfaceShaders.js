// GLSL added to MeshStandardMaterial. Each surface sets colour, roughness, metalness and bumps per pixel.

// Gradient noise returning (value, derivative), after Inigo Quilez.
export const noise = /* glsl */ `
vec3 hash3(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx) * 2.0 - 1.0;
}
vec4 noised(vec3 x) {
  vec3 i = floor(x), w = x - i;
  vec3 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * w * w * (w * (w - 2.0) + 1.0);
  vec3 ga = hash3(i), gb = hash3(i + vec3(1, 0, 0)), gc = hash3(i + vec3(0, 1, 0)), gd = hash3(i + vec3(1, 1, 0));
  vec3 ge = hash3(i + vec3(0, 0, 1)), gf = hash3(i + vec3(1, 0, 1)), gg = hash3(i + vec3(0, 1, 1)), gh = hash3(i + vec3(1, 1, 1));
  float va = dot(ga, w), vb = dot(gb, w - vec3(1, 0, 0)), vc = dot(gc, w - vec3(0, 1, 0)), vd = dot(gd, w - vec3(1, 1, 0));
  float ve = dot(ge, w - vec3(0, 0, 1)), vf = dot(gf, w - vec3(1, 0, 1)), vg = dot(gg, w - vec3(0, 1, 1)), vh = dot(gh, w - vec3(1, 1, 1));
  float k4 = va - vb - vc + vd, k5 = va - vc - ve + vg, k6 = va - vb - ve + vf, k7 = -va + vb + vc - vd + ve - vf - vg + vh;
  float v = va + u.x * (vb - va) + u.y * (vc - va) + u.z * (ve - va) + u.x * u.y * k4 + u.y * u.z * k5 + u.z * u.x * k6 + u.x * u.y * u.z * k7;
  vec3 d = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.z * (ge - ga) + u.x * u.y * (ga - gb - gc + gd) + u.y * u.z * (ga - gc - ge + gg)
    + u.z * u.x * (ga - gb - ge + gf) + u.x * u.y * u.z * (-ga + gb + gc - gd + ge - gf - gg + gh)
    + du * (vec3(vb - va, vc - va, ve - va) + u.yzx * vec3(k4, k5, k6) + u.zxy * vec3(k6, k4, k5) + u.yzx * u.zxy * k7);
  return vec4(v, d);
}
`;

// Octaves smaller than a pixel fade out, so distant rock does not shimmer.
const rock = /* glsl */ `
void surface(vec3 p, float footprint, inout vec3 color, inout float rough, inout float metal, out vec3 bump) {
  float snow = smoothstep(0.35, 0.75, color.b);
  vec3 q = p + 5.0 * noised(p / 31.0).yzw;
  float cavity = 0.0, seen = 0.0, size = 36.0;
  bump = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float visible = 1.0 - smoothstep(0.2, 0.6, footprint / size);
    if (visible <= 0.0) break;
    vec4 n = noised(q / size + float(i) * 7.3);
    float crease = n.x / sqrt(n.x * n.x + 0.004);
    bump -= visible * crease * n.yzw;
    cavity += visible * (0.22 - abs(n.x));
    seen += visible;
    size *= 0.5;
  }
  float shade = cavity / max(seen, 1.0);
  float bands = noised(vec3(q.x * 0.006, q.y * 0.07, q.z * 0.006)).x;
  vec3 stone = color * clamp(1.0 + shade * 3.0, 0.35, 1.5) * mix(vec3(0.93, 0.95, 0.98), vec3(1.07, 1.0, 0.92), smoothstep(-0.35, 0.35, bands));
  color = mix(stone, color * clamp(1.0 + shade * 0.5, 0.8, 1.05), snow);
  rough = mix(0.93 - shade * 0.3, 0.62, snow);
  bump *= mix(0.5, 0.13, snow);
}
`;

const paint = /* glsl */ `
void surface(vec3 p, float footprint, inout vec3 color, inout float rough, inout float metal, out vec3 bump) {
  float streaks = noised(vec3(p.x * 2.6, p.y * 0.16, p.z * 2.6)).x * 0.6 + noised(vec3(p.x * 6.0, p.y * 0.3, p.z * 6.0)).x * 0.4;
  float dirt = smoothstep(0.02, 0.5, streaks + noised(p * 0.35).x * 0.4);
  float soot = smoothstep(9.0, 2.5, p.y + streaks * 5.0);
  color *= mix(vec3(1.0), vec3(0.74, 0.71, 0.66), dirt * 0.6);
  color *= mix(vec3(1.0), vec3(0.42, 0.39, 0.36), soot * 0.55);
  rough = clamp(0.3 + dirt * 0.22 + soot * 0.3, 0.05, 1.0);
  // Thin sheet metal is never quite flat, which breaks up its reflections.
  bump = noised(p * 0.9).yzw * 0.035;
}
`;

// Rust is an oxide, not a metal, so metalness drops to 0 wherever it covers the steel.
const steel = /* glsl */ `
void surface(vec3 p, float footprint, inout vec3 color, inout float rough, inout float metal, out vec3 bump) {
  float patches = noised(p * vec3(0.3, 0.16, 0.3)).x + 0.4 * noised(p * vec3(1.4, 0.6, 1.4) + 4.0).x + 0.2 * noised(p * 4.1).x;
  float rust = smoothstep(0.08, 0.34, patches);
  float speckle = noised(p * 7.0).x * (1.0 - smoothstep(0.05, 0.15, footprint));
  vec3 oxide = mix(vec3(0.095, 0.042, 0.024), vec3(0.19, 0.08, 0.038), smoothstep(-0.3, 0.4, speckle + patches * 0.5));
  color = mix(color * (0.92 + 0.2 * patches), oxide, rust);
  metal = 1.0 - rust;
  rough = mix(0.42 + 0.14 * speckle, 0.9, rust);
  bump = noised(p * 3.0).yzw * 0.05 * (1.0 - smoothstep(0.1, 0.3, footprint));
}
`;

// Nozzle alloy, straw to blue heat tint towards the hot throat.
const alloy = /* glsl */ `
void surface(vec3 p, float footprint, inout vec3 color, inout float rough, inout float metal, out vec3 bump) {
  float heat = clamp(p.y / 2.0 + noised(p * 1.5).x * 0.3, 0.0, 1.0);
  color *= mix(vec3(1.0), mix(vec3(1.12, 0.9, 0.66), vec3(0.72, 0.8, 1.05), smoothstep(0.45, 0.8, heat)), smoothstep(0.1, 0.5, heat));
  rough += noised(p * vec3(5.0, 1.0, 5.0)).x * 0.14;
  bump = vec3(0.0);
}
`;

const concrete = /* glsl */ `
void surface(vec3 p, float footprint, inout vec3 color, inout float rough, inout float metal, out vec3 bump) {
  float stains = noised(p * 0.14).x + 0.5 * noised(p * 0.5).x + 0.3 * noised(p * 1.9).x;
  vec2 joint = abs(fract(p.xz / 6.5) - 0.5) * 6.5;
  float gap = 1.0 - smoothstep(0.05, 0.05 + footprint, 3.25 - max(joint.x, joint.y));
  color *= clamp(0.9 + stains * 0.55, 0.45, 1.25) * (1.0 - 0.45 * gap * step(abs(p.y), 0.35));
  rough = 0.88;
  bump = noised(p * 2.2).yzw * 0.06 * (1.0 - smoothstep(0.1, 0.35, footprint));
}
`;

const surfaces = { rock, paint, steel, alloy, concrete };

// `world` keys the pattern to world position. Otherwise it is fixed to the object and moves with it.
export function addSurface(material, name, { world = false } = {}) {
  material.onBeforeCompile = (shader) => {
    const place = world
      ? "vec4 placed = vec4(position, 1.0);\n#ifdef USE_INSTANCING\nplaced = instanceMatrix * placed;\n#endif\nvSurface = (modelMatrix * placed).xyz;"
      : "vSurface = position + pieceSeed * vec3(13.7, 5.1, 9.3);";
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float pieceSeed;\nvarying vec3 vSurface;\nvarying mat3 vToView;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${place}\nvToView = ${world ? "mat3(viewMatrix)" : "normalMatrix"};`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vSurface;\nvarying mat3 vToView;\n${noise}\n${surfaces[name]}`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
        vec3 surfaceBump;
        float footprint = max(length(dFdx(vSurface)), length(dFdy(vSurface)));
        surface(vSurface, footprint, diffuseColor.rgb, roughnessFactor, metalnessFactor, surfaceBump);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        vec3 viewBump = vToView * surfaceBump;
        normal = normalize(normal - (viewBump - dot(viewBump, normal) * normal));`);
  };
  material.customProgramCacheKey = () => `${name}-${world}`;
  return material;
}
