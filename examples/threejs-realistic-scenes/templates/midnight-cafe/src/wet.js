// Rain on the ground: what is wet, where puddles lie, ripples, and the mirrored street.
import * as THREE from "three";

export const WET = /* glsl */ `
  uniform sampler2D mirrorMap; uniform mat4 mirrorMatrix;
  uniform vec4 rainState; // wetness, ripples, mirror, share of the loop
  // Puddle depth, repeating with the street every 24 m. s runs along the street.
  float ponds(vec2 p) {
    float s = fract(p.y / 24.0) * 24.0, k = smoothstep(20.0, 24.0, s);
    vec2 q = vec2(p.x * 0.85, s * 0.5);
    float wide = mix(layers2(q + 31.0), layers2(vec2(q.x, q.y - 12.0) + 31.0), k);
    float gutter = smoothstep(0.42, 0.05, abs(abs(p.x) - 1.62)) * 0.16; // water runs to the kerbs
    return smoothstep(0.5, 0.7, wide + gutter);
  }
  // Rings from falling drops, as a slope. Every cell drops a whole number of times per loop.
  vec2 rings(vec2 p) {
    vec2 slope = vec2(0.0);
    for (int k = 0; k < 3; k++) {
      float size = k == 0 ? 0.24 : k == 1 ? 0.16 : 0.3;
      vec2 q = p / size + float(k) * 0.37, cell = floor(q);
      vec2 id = vec2(cell.x, mod(cell.y, 24.0 / size)) + float(k) * 57.0;
      float life = fract(rainState.w * (k == 1 ? 31.0 : 24.0) + hash1(id));
      vec2 center = 0.3 + 0.4 * vec2(hash1(id + 3.0), hash1(id + 8.0)), to = (q - cell - center) * size;
      float d = length(to), wave = d - life * 0.1;
      slope += to / max(d, 1e-3) * sin(wave * 210.0) * smoothstep(0.02, 0.0, abs(wave)) * (1.0 - life) * (1.0 - life) * smoothstep(0.0, 0.05, life);
    }
    return slope * rainState.y;
  }
  // The mirrored street. Rough, wet stone smears it into long vertical streaks.
  vec3 mirrored(vec3 p, vec2 tilt, float blur) {
    vec4 at = mirrorMatrix * vec4(p.x, 0.0, p.z, 1.0);
    vec2 uv = at.xy / at.w + tilt * vec2(0.1, 0.16);
    vec3 sum = vec3(0.0); float total = 0.0;
    for (int i = -3; i <= 3; i++) {
      float k = float(i) / 3.0, w = exp(-k * k * 2.0);
      sum += min(textureLod(mirrorMap, uv + vec2(0.0, k * blur * 0.085), blur * 4.5).rgb, vec3(7.0)) * w; total += w;
    }
    return sum / total * rainState.z;
  }
`;

export function createRainState() {
  const target = new THREE.WebGLRenderTarget(540, 960, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  return {
    target,
    settings: { mirrorMap: { value: target.texture }, mirrorMatrix: { value: new THREE.Matrix4() }, rainState: { value: new THREE.Vector4(1, 1, 1, 0) } },
  };
}

// Draws the scene from below the ground, as if the street were glass.
export function createMirror(renderer, scene, { target, settings }, lights) {
  const view = new THREE.PerspectiveCamera();
  const plane = new THREE.Vector4(), corner = new THREE.Vector4(), ground = new THREE.Plane();
  return (camera, walked, hidden) => {
    view.position.copy(camera.position).setY(-camera.position.y);
    const ahead = camera.getWorldDirection(new THREE.Vector3());
    view.up.set(0, -1, 0);
    view.lookAt(view.position.x + ahead.x, view.position.y - ahead.y, view.position.z + ahead.z);
    view.projectionMatrix.copy(camera.projectionMatrix);
    view.updateMatrixWorld();
    settings.mirrorMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(view.projectionMatrix).multiply(view.matrixWorldInverse);

    // Tilt the near plane onto the ground so nothing below the street is drawn.
    ground.setComponents(0, 1, 0, -0.004).applyMatrix4(view.matrixWorldInverse);
    plane.set(ground.normal.x, ground.normal.y, ground.normal.z, ground.constant);
    const p = view.projectionMatrix.elements;
    corner.set((Math.sign(plane.x) + p[8]) / p[0], (Math.sign(plane.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    plane.multiplyScalar(2 / plane.dot(corner));
    p[2] = plane.x; p[6] = plane.y; p[10] = plane.z + 1; p[14] = plane.w;
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert();

    const shown = hidden.map((object) => object.visible);
    hidden.forEach((object) => { object.visible = false; });
    lights.update(walked, view);
    renderer.setRenderTarget(target);
    renderer.render(scene, view);
    renderer.setRenderTarget(null);
    hidden.forEach((object, i) => { object.visible = shown[i]; });
    lights.update(walked, camera);
  };
}
