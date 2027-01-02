// Evenly spread per-pixel offset that hides the gaps between ray steps.
export const jitter = "float jitter(vec2 pixel) { return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715)))); }";

export const ray = /* glsl */ `
uniform sampler2D sceneDepth;
uniform mat4 clipToWorld;
uniform vec3 eye;
// Direction in xyz, distance to the nearest solid surface in w.
vec4 viewRay(vec2 at) {
  vec4 hit = clipToWorld * vec4(vec3(at, textureLod(sceneDepth, at, 0.0).r) * 2.0 - 1.0, 1.0);
  vec3 along = hit.xyz / hit.w - eye;
  return vec4(normalize(along), length(along));
}
// Entry and exit distances for an axis-aligned box.
vec2 boxSpan(vec3 from, vec3 dir, vec3 low, vec3 high) {
  vec3 a = (low - from) / dir, b = (high - from) / dir;
  vec3 near = min(a, b), far = max(a, b);
  return vec2(max(0.0, max(near.x, max(near.y, near.z))), min(far.x, min(far.y, far.z)));
}
`;
