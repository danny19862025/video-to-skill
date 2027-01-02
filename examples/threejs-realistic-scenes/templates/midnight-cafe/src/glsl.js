// Shader helpers shared by several materials.
export const NOISE = /* glsl */ `
  float hash1(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float soft2(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash1(i), hash1(i + vec2(1.0, 0.0)), f.x), mix(hash1(i + vec2(0.0, 1.0)), hash1(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float layers2(vec2 p) { return soft2(p) * 0.5 + soft2(p * 2.1 + 7.3) * 0.27 + soft2(p * 4.3 + 3.1) * 0.15 + soft2(p * 8.9) * 0.08; }
`;
