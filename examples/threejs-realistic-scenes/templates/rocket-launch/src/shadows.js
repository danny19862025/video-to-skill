import * as THREE from "three";
import { SUN_DIRECTION } from "./config.js";

const sunDirection = new THREE.Vector3(...SUN_DIRECTION).normalize();
const FAR_SIZE = 4096;

const farUniforms = {
  farShadowMap: { value: null },
  farShadowMatrix: { value: new THREE.Matrix4() },
  farShadowOn: { value: false },
  farSunDirection: { value: sunDirection },
};

const farShadowGlsl = /* glsl */ `
uniform sampler2D farShadowMap;
uniform mat4 farShadowMatrix;
uniform bool farShadowOn;
uniform vec3 farSunDirection;
varying vec3 vFarPlace;
float farShadow() {
  if (!farShadowOn) return 1.0;
  // Stepping towards the sun stops the coarse map from shading the slope it was made from.
  vec3 at = (farShadowMatrix * vec4(vFarPlace + farSunDirection * 7.0, 1.0)).xyz;
  if (any(lessThan(at, vec3(0.0))) || any(greaterThan(at, vec3(1.0)))) return 1.0;
  float lit = 0.0;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
    lit += step(at.z, textureLod(farShadowMap, at.xy + vec2(x, y) * 1.3 / ${FAR_SIZE}.0, 0.0).r);
  }
  return lit / 25.0;
}
`;

// Lets a material receive the kilometre-scale mountain shadows on top of three.js's own.
export function receiveFarShadow(material) {
  const before = material.onBeforeCompile;
  const beforeKey = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    Object.assign(shader.uniforms, farUniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFarPlace;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFarPlace = (modelMatrix * vec4(position, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${farShadowGlsl}`)
      .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replace(
        "getDirectionalLightInfo( directionalLight, directLight );",
        "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= farShadow();",
      ));
  };
  material.customProgramCacheKey = () => `far-shadow-${beforeKey}`;
}

// Sharp map that only covers the pad, the climb and the ground the long shadows cross.
export function configureNearShadow(sun) {
  sun.target.position.set(22, 20, 0);
  sun.position.copy(sun.target.position).addScaledVector(sunDirection, 300);
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -95, right: 95, bottom: -42, top: 130, near: 1, far: 800 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 2;
}

// Draws the mountains once, as seen from the sun. They never move, so it is not redrawn per frame.
export function renderFarShadow(renderer, casters) {
  const camera = new THREE.OrthographicCamera(-2700, 2700, 950, -950, 1, 14000);
  const centre = new THREE.Vector3(-300, 350, -2300);
  camera.position.copy(centre).addScaledVector(sunDirection, 7000);
  camera.lookAt(centre);
  camera.updateMatrixWorld();
  const target = new THREE.WebGLRenderTarget(FAR_SIZE, FAR_SIZE, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  target.depthTexture = new THREE.DepthTexture(FAR_SIZE, FAR_SIZE, THREE.FloatType);
  const scene = new THREE.Scene();
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  for (const caster of casters) {
    caster.updateWorldMatrix(true, false);
    const copy = new THREE.Mesh(caster.geometry, material);
    copy.matrixAutoUpdate = false;
    copy.matrix.copy(caster.matrixWorld);
    scene.add(copy);
  }
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  farUniforms.farShadowMap.value?.renderTarget.dispose();
  farUniforms.farShadowMap.value = target.depthTexture;
  farUniforms.farShadowMatrix.value = new THREE.Matrix4()
    .makeTranslation(0.5, 0.5, 0.5).scale(new THREE.Vector3(0.5, 0.5, 0.5))
    .multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);
}

export function setShadows(sun, on) {
  sun.castShadow = on;
  farUniforms.farShadowOn.value = on;
}
