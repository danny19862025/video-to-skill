import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { hazeShader } from "./atmosphere.js";
import { fireGlsl, fireUniforms } from "./fire.js";
import { jitter, ray } from "./raymarch.js";
import { SMOKE_QUALITY, smokeMaterialSettings, smokeUniforms, smokeUpsample } from "./smokeVolume.js";
import { noise } from "./surfaceShaders.js";

const fireFragment = /* glsl */ `
varying vec2 vUv;
${ray}${jitter}${noise}${fireGlsl}
void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
  if (thrust <= 0.0) return;
  vec4 view = viewRay(vUv);
  vec2 jets = boxSpan(eye, view.xyz, vec3(-9.0, max(0.0, nozzleY - 38.0), -5.0), vec3(9.0, nozzleY, 5.0));
  vec2 ground = nozzleY < 26.0 ? boxSpan(eye, view.xyz, vec3(-24.0, 0.0, -19.0), vec3(24.0, 6.0, 19.0)) : vec2(1.0, 0.0);
  vec2 span = jets.x < jets.y ? jets : ground;
  if (jets.x < jets.y && ground.x < ground.y) span = vec2(min(jets.x, ground.x), max(jets.y, ground.y));
  span.y = min(span.y, view.w);
  if (span.x >= span.y) return;
  float stride = (span.y - span.x) / 40.0;
  float at = span.x + stride * jitter(gl_FragCoord.xy);
  for (int i = 0; i < 40; i++, at += stride) gl_FragColor.rgb += fire(eye + view.xyz * at) * stride;
}
`;

const fullscreenVertex = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }";

// Draws the scene with unclamped light, then adds haze by distance and converts to screen colours.
export function createPipeline(renderer, scene, camera) {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  target.depthTexture = new THREE.DepthTexture(1, 1, THREE.FloatType);
  camera.updateMatrixWorld();
  const view = {
    clipToWorld: { value: camera.matrixWorld.clone().multiply(camera.projectionMatrixInverse) },
    eye: { value: camera.position },
  };
  const depth = { sceneDepth: { value: target.depthTexture } };
  const fireTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  const smokeTarget = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, count: 2 });
  const pass = (settings) => new FullScreenQuad(new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, vertexShader: fullscreenVertex, ...settings,
  }));
  const firePass = pass({ uniforms: { ...view, ...depth, ...fireUniforms }, fragmentShader: fireFragment });
  let smokeOn = false;
  let smokePass;
  let quality;
  const composite = pass({
    uniforms: {
      ...hazeShader.uniforms, ...view, ...depth,
      sceneColor: { value: target.texture },
      fireColor: { value: fireTarget.texture },
      smokeColor: { value: smokeTarget.textures[0] },
      smokeBlocked: { value: smokeTarget.textures[1] },
      smokeSize: { value: new THREE.Vector2() },
      showSmoke: { value: false },
      atmosphere: { value: false },
      exposure: { value: 0.78 },
    },
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D sceneColor, fireColor;
      uniform bool atmosphere, showSmoke;
      uniform float exposure;
      ${ray}${jitter}${smokeUpsample}${hazeShader.glsl}
      // ACES film curve, fitted by Stephen Hill.
      vec3 film(vec3 v) {
        v = mat3(0.59719, 0.076, 0.0284, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * v;
        v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
        return mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * v;
      }
      void main() {
        vec3 color = texture2D(sceneColor, vUv).rgb;
        vec4 view = viewRay(vUv);
        vec4 smoke = vec4(0.0, 0.0, 0.0, 1.0), blocked = vec4(1.0);
        if (showSmoke) readSmoke(vUv, view.w, smoke, blocked);
        color *= mix(0.42, 1.0, blocked.g);
        if (atmosphere && texture2D(sceneDepth, vUv).r < 1.0) color = addHaze(color, eye.y, view.xyz, view.w);
        vec3 fire = texture2D(fireColor, vUv).rgb * blocked.r;
        // Glowing soot hides what is behind it. Only adding its light would turn orange tips pink against the sky.
        color = (color * smoke.a + smoke.rgb) * exp(-3.5 * max(fire.r, max(fire.g, fire.b))) + fire;
        if (atmosphere) color = film(color * exposure);
        gl_FragColor = sRGBTransferOETF(vec4(clamp(color, 0.0, 1.0), 1.0));
        // Half a brightness step of fixed noise hides banding in the smooth sky.
        if (atmosphere) gl_FragColor.rgb += (jitter(gl_FragCoord.xy) - 0.5) / 255.0;
      }`,
  });
  const resizeSmoke = () => {
    const { scale } = SMOKE_QUALITY[quality];
    smokeTarget.setSize(Math.ceil(target.width * scale), Math.ceil(target.height * scale));
    composite.material.uniforms.smokeSize.value.set(smokeTarget.width, smokeTarget.height);
  };
  const setSmokeQuality = (name) => {
    quality = name;
    smokePass?.material.dispose();
    smokePass?.dispose();
    smokePass = pass({
      uniforms: { ...view, ...depth, ...smokeUniforms },
      ...smokeMaterialSettings(name),
      vertexShader: "out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",
    });
    smokeUniforms.stride.value = SMOKE_QUALITY[name].stride;
    resizeSmoke();
  };
  setSmokeQuality("low");
  return {
    resize(width, height) {
      target.setSize(width, height);
      fireTarget.setSize(width, height);
      resizeSmoke();
    },
    setSmokeQuality,
    setSmoke(on) {
      smokeOn = on;
      composite.material.uniforms.showSmoke.value = on;
    },
    setAtmosphere(on) {
      composite.material.uniforms.atmosphere.value = on;
    },
    render() {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(fireTarget);
      firePass.render(renderer);
      if (smokeOn) {
        renderer.setRenderTarget(smokeTarget);
        smokePass.render(renderer);
      }
      renderer.setRenderTarget(null);
      composite.render(renderer);
    },
  };
}
