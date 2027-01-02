// Interior mapping: each pane of glass traces a ray into an imaginary room behind it, so the
// inside shifts correctly as the camera moves. No room geometry exists.
import * as THREE from "three";
import { NOISE } from "./glsl.js";

export function createRoomMaterial() {
  const settings = { rooms: { value: 1 }, glow: { value: 1 } };
  const material = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.08, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, settings);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 room; attribute vec4 look; varying vec4 vRoom; varying vec4 vLook; varying vec3 vSpot; varying vec3 vRay;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vRoom = room; vLook = look; vSpot = position;
        mat4 toWorld = modelMatrix;
        #ifdef USE_INSTANCING
          toWorld = toWorld * instanceMatrix;
        #endif
        vRay = position - (inverse(toWorld) * vec4(cameraPosition, 1.0)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform float rooms, glow;
        varying vec4 vRoom; varying vec4 vLook; varying vec3 vSpot; varying vec3 vRay;
        ${NOISE}
        // Distance to an ellipsoid, or a large number when the ray misses.
        float blob(vec3 o, vec3 d, vec3 center, vec3 size, inout vec3 n) {
          vec3 p = (o - center) / size, q = d / size;
          float a = dot(q, q), b = dot(p, q), h = b * b - a * (dot(p, p) - 1.0);
          if (h < 0.0) return 1e5;
          float t = (-b - sqrt(h)) / a;
          if (t < 0.0) return 1e5;
          n = normalize((p + q * t) / size);
          return t;
        }
        float block(vec3 o, vec3 d, vec3 low, vec3 high, inout vec3 n) {
          vec3 a = (low - o) / d, b = (high - o) / d, near = min(a, b), far = max(a, b);
          float t = max(near.x, max(near.y, near.z));
          if (t > min(far.x, min(far.y, far.z)) || t < 0.0) return 1e5;
          n = -sign(d) * step(vec3(t - 1e-4), near);
          return t;
        }
        vec3 bottles(vec2 p, float seed) {
          // Shelves of bottles and glasses on the back wall.
          float shelf = floor(p.y / 0.36), y = fract(p.y / 0.36) * 0.36;
          vec2 cell = vec2(floor(p.x / 0.085), shelf);
          float pick = hash1(cell + seed * 91.0), x = (fract(p.x / 0.085) - 0.5) * 0.085;
          float tall = 0.15 + 0.13 * pick, neck = smoothstep(tall * 0.62, tall * 0.72, y);
          float inside = step(abs(x), mix(0.03, 0.011, neck)) * step(y, tall) * step(0.12, pick);
          vec3 glass = mix(vec3(0.5, 0.22, 0.06), pick > 0.6 ? vec3(0.12, 0.32, 0.14) : vec3(0.75, 0.68, 0.5), step(0.35, pick));
          vec3 wood = vec3(0.16, 0.09, 0.05);
          float board = step(0.335, y);
          return mix(mix(wood * 0.9, glass * (0.55 + 0.9 * smoothstep(0.02, 0.0, abs(x + 0.008))), inside), wood * 2.2, board);
        }
        vec3 cafe(vec3 o, vec3 d, vec4 box, float deep, float seed) {
          vec3 low = vec3(-deep, box.z, box.x), high = vec3(0.0, box.w, box.y);
          vec3 wallDistance = (mix(low, high, step(0.0, d)) - o) / d;
          float t = min(wallDistance.x, min(wallDistance.y, wallDistance.z));
          vec3 p = o + d * t, n, color;
          float wide = high.z - low.z;
          vec3 paint = mix(mix(vec3(0.52, 0.2, 0.12), vec3(0.2, 0.34, 0.3), step(0.33, seed)), vec3(0.62, 0.46, 0.24), step(0.66, seed));
          vec3 wood = vec3(0.3, 0.16, 0.08);
          if (t == wallDistance.y) {
            n = vec3(0.0, -sign(d.y), 0.0);
            float tile = mod(floor(p.x / 0.3) + floor(p.z / 0.3), 2.0);
            color = d.y < 0.0 ? mix(vec3(0.13, 0.1, 0.09), vec3(0.55, 0.48, 0.38), tile) : vec3(0.62, 0.54, 0.42);
          } else {
            bool back = t == wallDistance.x;
            n = back ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, -sign(d.z));
            float along = back ? p.z : p.x, y = p.y - low.y;
            color = mix(wood * (0.8 + 0.3 * step(0.06, fract(along / 0.42))), paint, step(1.0, y));
            color = mix(color, wood * 1.5, step(abs(y - 1.0), 0.03));
            if (back && y > 1.2 && y < 2.28 && abs(along - (low.z + wide * 0.5)) < wide * 0.3) color = bottles(vec2(along, y - 1.2), seed);
            // Framed pictures on the side walls.
            vec2 art = vec2(fract(along / 1.15) - 0.5, (y - 1.65) / 1.15);
            if (!back && max(abs(art.x) * 1.3, abs(art.y)) < 0.25) color = max(abs(art.x) * 1.3, abs(art.y)) > 0.21 ? vec3(0.5, 0.36, 0.14) : mix(vec3(0.7, 0.62, 0.46), paint * 0.7, soft2(vec2(along, y) * 6.0));
          }
          vec3 m;
          // Counter.
          float hit = block(o, d, vec3(-deep + 0.55, low.y, low.z + wide * 0.16), vec3(-deep + 1.1, low.y + 1.08, high.z - wide * 0.16), m);
          if (hit < t) { t = hit; n = m; vec3 q = o + d * t; color = q.y > low.y + 1.03 ? vec3(0.5, 0.42, 0.32) : wood * (0.9 + 0.35 * step(0.08, fract(q.z / 0.36))); }
          // Two tables with a seated guest at some of them.
          for (int i = 0; i < 2; i++) {
            float k = float(i), where = low.z + wide * (k < 0.5 ? 0.27 : 0.73) + 0.2 * (hash1(vec2(seed, k)) - 0.5);
            float out_ = -1.05 - 0.5 * hash1(vec2(k, seed * 7.0));
            hit = blob(o, d, vec3(out_, low.y + 0.74, where), vec3(0.34, 0.025, 0.34), m);
            if (hit < t) { t = hit; n = m; color = vec3(0.72, 0.64, 0.52); }
            hit = blob(o, d, vec3(out_, low.y + 0.36, where), vec3(0.035, 0.38, 0.035), m);
            if (hit < t) { t = hit; n = m; color = vec3(0.05); }
            if (hash1(vec2(seed * 13.0, k)) < 0.7) {
              float side = k < 0.5 ? -0.5 : 0.5;
              vec3 cloth = mix(vec3(0.16, 0.2, 0.3), vec3(0.42, 0.12, 0.1), hash1(vec2(k + 3.0, seed * 5.0)));
              // Seated guest: seat, thighs, back, shoulders, forearm on the table, head and hair.
              float way = -sign(side), sit = where + side * 1.15;
              hit = block(o, d, vec3(out_ - 0.28, low.y, sit - 0.19), vec3(out_ + 0.1, low.y + 0.46, sit + 0.19), m);
              if (hit < t) { t = hit; n = m; color = vec3(0.07, 0.05, 0.04); }
              hit = blob(o, d, vec3(out_ - 0.08, low.y + 0.54, sit + way * 0.16), vec3(0.17, 0.1, 0.27), m);
              if (hit < t) { t = hit; n = m; color = vec3(0.07, 0.08, 0.11); }
              hit = blob(o, d, vec3(out_ - 0.09, low.y + 0.84, sit), vec3(0.17, 0.33, 0.125), m);
              if (hit < t) { t = hit; n = m; color = cloth; }
              hit = blob(o, d, vec3(out_ - 0.09, low.y + 1.08, sit), vec3(0.215, 0.085, 0.1), m);
              if (hit < t) { t = hit; n = m; color = cloth; }
              hit = blob(o, d, vec3(out_ + 0.08, low.y + 0.84, sit + way * 0.18), vec3(0.05, 0.055, 0.22), m);
              if (hit < t) { t = hit; n = m; color = cloth * 0.9; }
              hit = blob(o, d, vec3(out_ - 0.09, low.y + 1.31, sit + way * 0.03), vec3(0.078, 0.108, 0.09), m);
              if (hit < t) { t = hit; n = m; color = vec3(0.62, 0.4, 0.28); }
              hit = blob(o, d, vec3(out_ - 0.09, low.y + 1.345, sit - way * 0.015), vec3(0.087, 0.1, 0.095), m);
              if (hit < t) { t = hit; n = m; color = vec3(0.09, 0.05, 0.03); }
            }
          }
          p = o + d * t;
          // Three hanging lamps light the room.
          vec3 light = vec3(0.1, 0.06, 0.035);
          for (int i = 0; i < 3; i++) {
            vec3 lamp = vec3(-1.25 - 0.5 * mod(float(i), 2.0), high.y - 0.78, low.z + wide * (0.2 + 0.3 * float(i)));
            vec3 to = lamp - p; float away = dot(to, to);
            light += vec3(1.0, 0.63, 0.3) * (0.25 + 0.75 * max(0.0, dot(n, to / sqrt(away)))) / (0.45 + away) * 0.95;
            if (blob(o, d, lamp, vec3(0.085), m) < t) return vec3(5.0, 3.3, 1.7);
            if (blob(o, d, lamp + vec3(0.0, 0.1, 0.0), vec3(0.17, 0.09, 0.17), m) < t) return paint * 0.35;
          }
          return color * light;
        }
        vec3 upstairs(vec3 o, vec3 d, vec4 box, float deep, float seed, float lit) {
          vec3 low = vec3(-deep, box.z, box.x), high = vec3(0.0, box.w, box.y);
          vec3 wallDistance = (mix(low, high, step(0.0, d)) - o) / d;
          float t = min(wallDistance.x, min(wallDistance.y, wallDistance.z));
          vec3 p = o + d * t;
          vec3 color = mix(vec3(0.55, 0.45, 0.33), vec3(0.35, 0.42, 0.45), step(0.5, seed));
          if (t == wallDistance.y) color = d.y < 0.0 ? vec3(0.22, 0.13, 0.08) : vec3(0.7, 0.66, 0.58);
          else if (t == wallDistance.x && abs(p.z - mix(low.z, high.z, 0.35)) < 0.45 && p.y < low.y + 1.9) color = vec3(0.24, 0.14, 0.09);
          vec3 lamp = vec3(-deep * 0.5, high.y - 0.5, mix(low.z, high.z, 0.5)), to = lamp - p;
          color *= 0.18 + 1.5 / (0.8 + dot(to, to));
          vec3 m;
          if (blob(o, d, lamp, vec3(0.2, 0.14, 0.2), m) < t) color = vec3(2.6, 1.9, 1.1);
          // Curtains hang just inside the glass.
          float curtain = 0.16 + 0.24 * hash1(vec2(seed * 17.0, 2.0));
          float x = fract((o.z - box.x) / (box.y - box.x)), side = min(abs(o.z - box.x), abs(box.y - o.z)) - 0.45;
          if (side < curtain) color = vec3(0.74, 0.66, 0.54) * (0.5 + 0.3 * sin(o.z * 75.0 + sin(o.y * 3.0))) * (0.4 + lit);
          return color * vec3(1.0, 0.78, 0.5) * lit;
        }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        vec3 ray = normalize(vRay);
        vec3 flatGlass = vec3(0.95, 0.75, 0.36) * max(vLook.w, 0.25);
        vec3 inside = flatGlass;
        if (rooms > 0.5) inside = vLook.z < 0.5 ? cafe(vSpot, ray, vRoom, vLook.x, vLook.y) : upstairs(vSpot, ray, vRoom, vLook.x, vLook.y, vLook.w);
        float mirror = 0.04 + 0.96 * pow(1.0 - abs(ray.x), 5.0);
        totalEmissiveRadiance += inside * glow * (1.0 - mirror);`);
  };
  return { material, settings };
}
