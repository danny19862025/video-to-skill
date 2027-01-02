// Lights that belong to the street: a lantern and a glowing window per cafe, and the strings
// of bulbs. The street repeats, so each pixel finds the lamps around it by arithmetic and
// only adds up those. The cost stays the same however long the street is.
import * as THREE from "three";
import { HALF_WIDTH, HOUSE, HOUSES } from "./street.js";

export const STRING = { high: 4.75, sag: 0.62 };

const code = /* glsl */ `
  uniform vec4 cafeLamp[${HOUSES * 2}];   // distance from wall, height, place along the house, strength
  uniform vec4 cafeWindow[${HOUSES * 2}]; // from, to, top, strength
  uniform vec3 cafeColor[${HOUSES * 2}];
  uniform mat4 eyeToWorld;
  uniform vec3 walker;                    // x, z, and 1 when it casts shade
  uniform vec2 streetState;               // meters walked, strength of the bulbs
  uniform float shopFill;

  float hillY(float z) { float d = max(0.0, -z - 20.0); return -0.0095 * d * d; }

  // Soft shade from the walker: how near the line to the lamp passes to their body.
  float walkerShade(vec3 p, vec3 toLamp, float reach) {
    if (walker.z < 0.5) return 1.0;
    vec2 gap = walker.xy - p.xz;
    float flatLength = max(dot(toLamp.xz, toLamp.xz), 1e-4);
    float t = clamp(dot(gap, toLamp.xz) / flatLength, 0.0, reach);
    vec3 near = p + toLamp * t;
    float blur = 0.03 + 0.11 * t, away = length(near.xz - walker.xy);
    float body = smoothstep(0.2 - blur, 0.2 + blur, away);
    return mix(body, 1.0, smoothstep(1.35, 1.8, near.y));
  }
  float fadeOut(float d, float range) { float k = clamp(1.0 - pow(d / range, 4.0), 0.0, 1.0); return k * k; }
`;

const loop = /* glsl */ `
  #if defined(RE_Direct)
  {
    vec3 worldAt = (eyeToWorld * vec4(-vViewPosition, 1.0)).xyz;
    vec3 worldNormal = normalize(mat3(eyeToWorld) * geometryNormal);
    float here = (streetState.x + 12.0 - worldAt.z) / ${HOUSE.toFixed(4)};
    IncidentLight lamp;
    lamp.visible = true;
    for (int step_ = -2; step_ <= 2; step_++) {
      float number = floor(here + 0.5) + float(step_), middle = 12.0 + streetState.x - number * ${HOUSE.toFixed(4)};
      float base = hillY(middle);
      int place = int(mod(number, ${HOUSES}.0) + 0.5);
      for (int side = 0; side < 2; side++) {
        int id = place + side * ${HOUSES};
        float out_ = side == 0 ? 1.0 : -1.0, wall = -out_ * ${HALF_WIDTH.toFixed(3)};
        vec3 tint = cafeColor[id];

        vec4 info = cafeLamp[id];
        vec3 to = vec3(wall + out_ * info.x, base + info.y, middle + out_ * info.z) - worldAt;
        float far = length(to); to /= far;
        float power = info.w * fadeOut(far, 9.0) / (far * far + 0.06);
        power *= mix(1.0, 0.22, smoothstep(0.0, 0.55, -to.y)); // the lid throws light down
        if (power > 0.002) {
          lamp.color = tint * power * walkerShade(worldAt, to, far);
          lamp.direction = normalize(mat3(viewMatrix) * to);
          RE_Direct(lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
        }

        // The window is a glowing rectangle; aim at the nearest part of it.
        info = cafeWindow[id];
        float a = middle + (side == 0 ? info.x : -info.y), b = middle + (side == 0 ? info.y : -info.x);
        vec3 spot = vec3(wall, base + clamp(worldAt.y - base, 0.7, info.z), clamp(worldAt.z, a, b));
        spot.yz = mix(spot.yz, vec2(base + 1.5, (a + b) * 0.5), 0.45);
        to = spot - worldAt; far = length(to); to /= max(far, 1e-3);
        float area = (b - a) * 1.6, leaving = max(0.0, -to.x * out_);
        power = info.w * area * leaving * fadeOut(far, 9.0) / (3.1416 * far * far + area);
        if (power > 0.002) {
          lamp.color = tint * power * walkerShade(worldAt, to, far);
          lamp.direction = normalize(mat3(viewMatrix) * to);
          RE_Direct(lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
        }
      }
      // A string of bulbs acts as one long lamp; use its nearest stretch.
      float x = clamp(worldAt.x, -2.2, 2.2), edge = x / ${HALF_WIDTH.toFixed(3)};
      vec3 to = vec3(x * 0.75, hillY(middle) + ${(STRING.high - STRING.sag - 0.08).toFixed(3)} + ${STRING.sag.toFixed(3)} * edge * edge, middle) - worldAt;
      float far = length(to); to /= far;
      float power = streetState.y * fadeOut(far, 9.5) / (far * far * 0.6 + far + 0.15);
      if (power > 0.002) {
        lamp.color = vec3(1.0, 0.6, 0.27) * power * walkerShade(worldAt, to, far);
        lamp.direction = normalize(mat3(viewMatrix) * to);
        RE_Direct(lamp, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
      }
    }
    // Light bounced between the fronts, warm and low, gone above the shops.
    irradianceFill = vec3(1.0, 0.56, 0.28) * shopFill * exp(-max(0.0, worldAt.y - hillY(worldAt.z)) * 0.45) * (0.7 + 0.3 * worldNormal.y);
  }
  #endif
`;

export function createStreetLights(houses) {
  const settings = {
    cafeLamp: { value: houses.map(() => new THREE.Vector4()) },
    cafeWindow: { value: houses.map(() => new THREE.Vector4()) },
    cafeColor: { value: houses.map((house) => new THREE.Color(...house.glow)) },
    eyeToWorld: { value: new THREE.Matrix4() },
    walker: { value: new THREE.Vector3(0, 0, 1) },
    streetState: { value: new THREE.Vector2() },
    shopFill: { value: 0 },
  };
  const setCafes = (on) => houses.forEach(({ lantern, view, strength }, i) => {
    settings.cafeLamp.value[i].set(lantern[0], lantern[1], lantern[2], on ? 5.6 * strength : 0);
    settings.cafeWindow.value[i].set(view.z0, view.z1, view.top, on ? 5 * strength : 0);
    settings.shopFill.value = on ? 0.018 : 0;
  });

  let serial = 0;
  const done = new WeakSet();
  return {
    settings, setCafes,
    setBulbs(on) { settings.streetState.value.y = on ? 0.5 : 0; },
    // Lets a material receive these lights. The walker's own clothes skip the walker's shade.
    light(material, { isWalker = false } = {}) {
      if (done.has(material)) return material; // parts can share a material
      done.add(material);
      const before = material.onBeforeCompile;
      // Materials with no shader changes of their own can share one compiled program.
      const key = before === THREE.Material.prototype.onBeforeCompile ? `street-light-${material.type}-${isWalker}` : `street-light-${serial++}`;
      material.onBeforeCompile = (shader, renderer) => {
        before.call(material, shader, renderer);
        Object.assign(shader.uniforms, settings);
        if (isWalker) shader.uniforms.walker = { value: new THREE.Vector3() };
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", `#include <common>\nvec3 irradianceFill = vec3(0.0);\n${code}`)
          .replace("#include <lights_fragment_begin>", `#include <lights_fragment_begin>\n${loop}`)
          .replace("#include <opaque_fragment>", `#include <opaque_fragment>\n${isWalker ? "gl_FragColor.a = 0.5; // tells the film stage that this pixel belongs to the walker" : ""}`)
          .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += irradianceFill * diffuseColor.rgb;");
      };
      material.customProgramCacheKey = () => key; // wrapped functions look alike to three.js
      return material;
    },
    update(walked, camera) {
      settings.streetState.value.x = walked;
      settings.eyeToWorld.value.copy(camera.matrixWorld);
    },
  };
}
