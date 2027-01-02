// The camera and film stage: fog, depth of field, motion blur, halation, AgX and grain.
import * as THREE from "three";
import { NOISE } from "./glsl.js";
import { HALF_WIDTH, HOUSE, HOUSES } from "./street.js";
import { LOOP, SPEED } from "./walk.js";

const WIDTH = 1080, HEIGHT = 1920;
const GLOW_LEVELS = 6;
const full = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

const space = /* glsl */ `
  varying vec2 vUv; uniform sampler2D picture, depthMap; uniform mat4 toWorld, toScreen; uniform vec3 eye; uniform vec2 pixel;
  vec3 worldAt(vec2 uv) { vec4 p = toWorld * vec4(vec3(uv, texture2D(depthMap, uv).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
  float speckle(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

const fogCode = /* glsl */ `
  ${space} ${NOISE}
  uniform vec4 cafeLamp[${HOUSES * 2}]; uniform vec3 cafeColor[${HOUSES * 2}]; uniform vec2 streetState; uniform vec2 drift;
  // Light scattered toward the eye along a ray past a lamp, solved exactly for clear fog.
  float haze(vec3 ray, float far, vec3 lamp) {
    vec3 q = eye - lamp; float b = dot(ray, q), s = 1.0 / sqrt(max(dot(q, q) - b * b, 0.012));
    return s * (atan((far + b) * s) - atan(b * s));
  }
  void main() {
    vec4 here = texture2D(picture, vUv); vec3 p = worldAt(vUv), ray = p - eye; float far = length(ray); ray /= far;
    float reach = min(far, 190.0), stride = reach / 18.0, clear = 1.0, jitter = speckle(gl_FragCoord.xy); vec3 mist = vec3(0.0);
    for (int i = 0; i < 18; i++) {
      vec3 at = eye + ray * (float(i) + jitter) * stride;
      float patchy = 0.45 + 1.1 * layers2(at.xz * vec2(0.13, 0.05) + drift * 3.0 + at.y * 0.15);
      // Thick and low over the sea, thinning as it creeps up the street.
      float thick = 0.017 * exp(-max(at.y + 6.0, 0.0) * 0.26) * smoothstep(-8.0, -60.0, at.z) * patchy + 0.0015;
      float stop = exp(-thick * stride);
      float town = smoothstep(-70.0, -15.0, at.z) * exp(-max(at.y, 0.0) * 0.16);
      mist += clear * (1.0 - stop) * (vec3(0.012, 0.02, 0.033) + vec3(0.03, 0.017, 0.008) * town * streetState.y);
      clear *= stop;
    }
    vec3 halo = vec3(0.0);
    float first = floor((streetState.x + 12.0 - 2.0) / ${HOUSE.toFixed(4)});
    for (int k = 0; k < 9; k++) {
      float number = first + float(k), middle = 12.0 + streetState.x - number * ${HOUSE.toFixed(4)}, d = max(0.0, -middle - 20.0);
      int place = int(mod(number, ${HOUSES}.0) + 0.5);
      for (int side = 0; side < 2; side++) {
        int id = place + side * ${HOUSES}; float out_ = side == 0 ? 1.0 : -1.0;
        halo += cafeColor[id] * cafeLamp[id].w * haze(ray, far, vec3(out_ * (cafeLamp[id].x - ${HALF_WIDTH.toFixed(3)}), cafeLamp[id].y - 0.0095 * d * d, middle + out_ * cafeLamp[id].z)) * smoothstep(0.0, 2.0, float(k)) ;
      }
    }
    gl_FragColor = vec4(here.rgb * clear + mist + halo * 0.0011, here.a);
  }`;

const focusCode = /* glsl */ `
  ${space} uniform float focus;
  // The walker and the umbrella glass are always sharp.
  float blurAt(vec2 uv, out float away) {
    vec4 p = toWorld * vec4(vec3(uv, textureLod(depthMap, uv, 0.0).r) * 2.0 - 1.0, 1.0);
    away = distance(p.xyz / p.w, eye);
    return textureLod(picture, uv, 0.0).a < 0.75 ? 0.0 : clamp(abs(1.0 / focus - 1.0 / away) * focus * 4.6, 0.0, 8.0);
  }
  void main() {
    float away, blur = blurAt(vUv, away); vec4 here = texture2D(picture, vUv); vec3 sum = here.rgb; float total = 1.0, radius = 0.7;
    float spin = 2.39996323;
    // Spiral outward. A neighbor counts only if its own blur reaches this pixel.
    for (float a = 0.0; radius < 8.0; a += spin) {
      vec2 uv = vUv + vec2(cos(a), sin(a)) * radius * pixel; float other, size = blurAt(uv, other);
      if (other > away) size = min(size, blur * 2.0);
      float w = smoothstep(radius - 0.6, radius + 0.6, size);
      sum += mix(sum / total, min(textureLod(picture, uv, 0.0).rgb, vec3(16.0)), w); total += 1.0; radius += 0.6 / radius;
    }
    gl_FragColor = vec4(sum / total, here.a);
  }`;

const motionCode = /* glsl */ `
  ${space} uniform float shutter;
  void main() {
    vec4 here = texture2D(picture, vUv); vec3 p = worldAt(vUv);
    // The street slides past at walking pace, so the smear at each pixel follows from its depth.
    vec4 then = toScreen * vec4(p - vec3(0.0, 0.0, shutter), 1.0);
    vec2 path = vUv - (then.xy / then.w * 0.5 + 0.5); float still = step(here.a, 0.75);
    if (still > 0.5 || p.z < -100.0) { gl_FragColor = here; return; }
    vec3 sum = vec3(0.0); float total = 0.0, jitter = speckle(gl_FragCoord.xy) - 0.5;
    for (int i = -4; i <= 4; i++) {
      vec4 c = textureLod(picture, vUv + path * (float(i) + jitter) / 8.0, 0.0); float w = step(0.75, c.a) + 1e-3; sum += c.rgb * w; total += w;
    }
    gl_FragColor = vec4(sum / total, here.a);
  }`;

const shrinkCode = /* glsl */ `
  varying vec2 vUv; uniform sampler2D picture; uniform vec2 pixel; uniform float firstPass;
  vec3 take(vec2 o) { vec3 c = texture2D(picture, vUv + o * pixel).rgb; if (firstPass > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.55, 2.4, l); c = min(c, vec3(14.0)); } return c; }
  void main() {
    vec3 a = take(vec2(0.0)) * 4.0 + take(vec2(-1.0)) + take(vec2(1.0)) + take(vec2(1.0, -1.0)) + take(vec2(-1.0, 1.0));
    gl_FragColor = vec4(a / 8.0, 1.0);
  }`;
const growCode = /* glsl */ `
  varying vec2 vUv; uniform sampler2D picture, smaller; uniform vec2 pixel; uniform vec3 tint; uniform float keep;
  void main() {
    vec3 s = vec3(0.0);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) s += texture2D(smaller, vUv + vec2(x, y) * pixel).rgb * float((2 - abs(x)) * (2 - abs(y)));
    gl_FragColor = vec4(texture2D(picture, vUv).rgb * keep + s / 16.0 * tint, 1.0);
  }`;

const printCode = /* glsl */ `
  varying vec2 vUv; uniform sampler2D picture, glowMap; uniform vec2 pixel; uniform float halation, agx, moment, filmOn;
  #include <common>
  #include <tonemapping_pars_fragment>
  ${NOISE}
  void main() {
    vec3 c = texture2D(picture, vUv).rgb;
    // Light that passes through film bounces off its back and returns as an orange-red glow.
    c += texture2D(glowMap, vUv).rgb * halation;
    vec2 q = vUv - 0.5;
    if (agx > 0.5) {
      c *= 1.0 - 0.62 * dot(q, q);
      c = AgXToneMapping(c);
      c = pow(c, vec3(1.3)); // AgX is flat by design; this is the usual contrast lift
      c = max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 0.98), 0.0);
    } else if (filmOn > 0.5) { c *= toneMappingExposure; c = c / (1.0 + c); }
    c = sRGBTransferOETF(vec4(clamp(c, 0.0, 1.0), 1.0)).rgb;
    if (agx > 0.5) {
      float grain = hash1(gl_FragCoord.xy + moment * 61.7) + hash1(gl_FragCoord.xy * 0.5 + moment * 17.3) - 1.0;
      c += grain * 0.022 * (1.0 - 0.6 * c.g);
    }
    gl_FragColor = vec4(c, 1.0);
  }`;

export function createFilm(renderer, lights) {
  const target = (width, height, options = {}) => new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, depthBuffer: false, ...options });
  const main = target(WIDTH, HEIGHT, { depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(WIDTH, HEIGHT, THREE.FloatType) });
  const pages = [target(WIDTH, HEIGHT), target(WIDTH, HEIGHT)];
  const small = Array.from({ length: GLOW_LEVELS }, (_, i) => target(WIDTH >> (i + 1), HEIGHT >> (i + 1)));
  const grown = small.map(({ width, height }) => target(width, height));

  const shared = {
    depthMap: { value: main.depthTexture }, toWorld: { value: new THREE.Matrix4() }, toScreen: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() },
    pixel: { value: new THREE.Vector2(1 / WIDTH, 1 / HEIGHT) },
  };
  const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: full, fragmentShader, uniforms: { picture: { value: null }, ...uniforms }, depthTest: false, depthWrite: false, toneMapped: false });
  const fog = pass(fogCode, { ...shared, drift: { value: new THREE.Vector2() }, cafeLamp: lights.settings.cafeLamp, cafeColor: lights.settings.cafeColor, streetState: lights.settings.streetState });
  const focus = pass(focusCode, { ...shared, focus: { value: 6.35 } });
  const motion = pass(motionCode, { ...shared, shutter: { value: SPEED / 48 } }); // open for 1/48 s, as in cinema
  const shrink = pass(shrinkCode, { pixel: { value: new THREE.Vector2() }, firstPass: { value: 0 } });
  const grow = pass(growCode, { smaller: { value: null }, pixel: { value: new THREE.Vector2() }, tint: { value: new THREE.Color() }, keep: { value: 1 } });
  const print = pass(printCode, {
    glowMap: { value: null }, pixel: shared.pixel, halation: { value: 0.3 }, agx: { value: 1 }, filmOn: { value: 1 }, moment: { value: 0 }, toneMappingExposure: { value: 1.3 },
  });

  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fog), stage = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  page.frustumCulled = false;
  stage.add(page);
  const run = (material, picture, to) => { page.material = material; material.uniforms.picture.value = picture; renderer.setRenderTarget(to); renderer.render(stage, flat); };

  const on = { fog: true, focus: true, motion: true };
  // Wider rings of the glow turn steadily redder, as they do on film.
  const TINTS = [[1, 0.92, 0.84], [1, 0.84, 0.68], [1, 0.72, 0.48], [1, 0.58, 0.32], [1, 0.46, 0.22]];
  return {
    on, print: print.uniforms,
    draw(scene, camera, t) {
      renderer.setRenderTarget(main);
      renderer.render(scene, camera);
      shared.toWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
      shared.toScreen.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      shared.eye.value.copy(camera.position);
      const a = (t / LOOP) * Math.PI * 2;
      fog.uniforms.drift.value.set(0.5 * Math.cos(a), 0.5 * Math.sin(a));
      let picture = main.texture, turn = 0;
      for (const [name, material] of [["fog", fog], ["focus", focus], ["motion", motion]])
        if (on[name]) { run(material, picture, pages[turn]); picture = pages[turn].texture; turn = 1 - turn; }

      small.forEach((level, i) => {
        const from = i ? small[i - 1] : { texture: picture, width: WIDTH, height: HEIGHT };
        shrink.uniforms.pixel.value.set(1 / from.width, 1 / from.height);
        shrink.uniforms.firstPass.value = i ? 0 : 1;
        run(shrink, from.texture, level);
      });
      let last = small[GLOW_LEVELS - 1];
      for (let i = GLOW_LEVELS - 2; i >= 0; i--) {
        grow.uniforms.smaller.value = last.texture;
        grow.uniforms.pixel.value.set(1 / last.width, 1 / last.height);
        grow.uniforms.tint.value.setRGB(...TINTS[i]);
        grow.uniforms.keep.value = i ? 0.9 : 0.55;
        run(grow, small[i].texture, grown[i]);
        last = grown[i];
      }
      print.uniforms.glowMap.value = last.texture;
      print.uniforms.moment.value = Math.round(t * 24) % 24;
      run(print, picture, null);
    },
  };
}
