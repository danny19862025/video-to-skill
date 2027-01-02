# 3D Nature Scenes: Spot Them and Rebuild Them

Read this when a sample shows mountains, forests, flowers, water, mist, or
glowing windows. It adds eight techniques to `realtime-3d-techniques.md`. Read
that file first: its rules apply here, and this code uses its `seeded`,
`layeredNoise`, `instances`, and `goldenSun`.

---

## 1. Spot the Technique (Stage 02)

| Technique | What you see in the frames | Record in the style skill |
|---|---|---|
| **Displacement** | Real peaks and valleys that change the skyline and hide things behind them | Peak height, ridge sharpness, valley shape |
| **Procedural textures** | Snow on high flat areas, bare rock on steep sides, moss lower down, no repeats | Colors, snow line, how sharp the borders are |
| **Alpha-cut foliage** | Branches with separate needles or leaves and sky showing through the gaps | Tree shape, density, needle color, number of trees |
| **Subsurface scattering** | Petals or leaves glow brighter and warmer when the sun is behind them | Glow color and strength, sun position |
| **Planar reflection** | An upside-down copy of the mountains and trees in still water | How clear the mirror is, water color |
| **Animated normals** | The reflection wobbles and glints move, while the water stays flat | Ripple size, speed, strength |
| **Volumetric fog** | Mist with soft patches that sits low, drifts, and hides far objects more than near ones | Height, thickness, drift speed, color |
| **Emissive + bloom** | Windows or lamps that are brighter than white with a soft halo | Light color, halo size, how many are lit |

As before, write "rebuild with", not "the video uses": frames show the look, not
the code behind it.

---

## 2. Rebuild Recipes

```js
import { Water } from "three/addons/objects/Water.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
```

### Displacement

Folding the noise with `1 - abs(noise)` turns round hills into sharp ridges. Keep
the middle low for a lake or a camera path.

```js
export function mountainHeight(x, z, { peak = 60, valley = 45 } = {}) {
  let ridge = 0;
  for (let i = 0, size = 1 / 90, strength = 0.55; i < 6; i++, size *= 2.1, strength *= 0.48)
    ridge += (1 - Math.abs(noise.noise3d(x * size, 7.3, z * size))) ** 2 * strength;
  const away = THREE.MathUtils.smoothstep(Math.hypot(x, z), valley, valley * 3);
  return -4 + ridge * (6 + peak * away);
}

export function mountains(size = 400, detail = 400, options) {
  const geometry = new THREE.PlaneGeometry(size, size, detail, detail).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++)
    position.setY(i, mountainHeight(position.getX(i), position.getZ(i), options));
  geometry.computeVertexNormals();
  return geometry;
}
```

Use `mountainHeight` to plant trees and houses on the ground. A `displacementMap`
on the material is quicker to set up, but the lighting ignores the new slopes
and nothing can be placed on them.

### Procedural textures

Choose the surface by slope and height, and let noise break up the borders.

```js
export function rockMossSnow({ snowLine = 26, mossLine = 14, rock = 0x6f675f, moss = 0x46552b, snow = 0xeef3fa } = {}) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      snowLine: { value: snowLine }, mossLine: { value: mossLine },
      rockColor: { value: new THREE.Color(rock) },
      mossColor: { value: new THREE.Color(moss) },
      snowColor: { value: new THREE.Color(snow) },
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGround; varying vec3 vGroundNormal;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vGround = (modelMatrix * vec4(position, 1.0)).xyz;
        vGroundNormal = mat3(modelMatrix) * normal;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vGround; varying vec3 vGroundNormal;
        uniform float snowLine, mossLine; uniform vec3 rockColor, mossColor, snowColor;
        float cell(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
        float grain(vec3 p) {
          vec3 i = floor(p), f = smoothstep(0.0, 1.0, fract(p)); vec2 o = vec2(0.0, 1.0);
          return mix(mix(mix(cell(i), cell(i + o.yxx), f.x), mix(cell(i + o.xyx), cell(i + o.yyx), f.x), f.y),
                     mix(mix(cell(i + o.xxy), cell(i + o.yxy), f.x), mix(cell(i + o.xyy), cell(i + o.yyy), f.x), f.y), f.z);
        }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float flatness = normalize(vGroundNormal).y;
        float patches = grain(vGround * 0.35) * 0.6 + grain(vGround * 1.7) * 0.4;
        vec3 surface = rockColor * (0.65 + 0.7 * grain(vGround * vec3(0.8, 3.0, 0.8)));
        float mossy = smoothstep(0.62, 0.82, flatness + patches * 0.25) * (1.0 - smoothstep(mossLine - 5.0, mossLine + 5.0, vGround.y + patches * 6.0));
        surface = mix(surface, mossColor * (0.6 + 0.8 * patches), mossy);
        float snowy = smoothstep(0.5, 0.68, flatness + patches * 0.15) * smoothstep(snowLine - 4.0, snowLine + 4.0, vGround.y + patches * 8.0);
        diffuseColor.rgb = mix(surface, snowColor, snowy);`);
  };
  return material;
}
```

### Alpha-cut foliage

Draw one branch as white needles on black, use it as a cut-out mask on flat
cards, and stack the cards into a tree. Plant the forest with `instances`.

```js
export function needleMask(seed = 11) {
  const canvas = Object.assign(document.createElement("canvas"), { width: 512, height: 256 });
  const pen = canvas.getContext("2d");
  const random = seeded(seed);
  pen.fillRect(0, 0, 512, 256);
  pen.strokeStyle = "#fff";
  const line = (x1, y1, x2, y2, width) => {
    pen.lineWidth = width;
    pen.beginPath(); pen.moveTo(x1, y1); pen.lineTo(x2, y2); pen.stroke();
  };
  line(0, 128, 490, 128, 7);
  for (let x = 6; x < 500; x += 9)
    for (const side of [-1, 1]) {
      const reach = (1 - x / 540) * 105 * (0.7 + 0.5 * random());
      line(x, 128, x + reach * 0.55, 128 + side * reach, 3);
    }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

export function pine({ height = 8, layers = 11, perLayer = 7, seed = 4 } = {}) {
  const random = seeded(seed);
  const cards = [];
  for (let layer = 0; layer < layers; layer++) {
    const up = layer / layers;
    const length = height * 0.34 * (1 - up) + 0.35;
    for (let i = 0; i < perLayer; i++)
      for (const roll of [0.5, -0.5])
        cards.push(new THREE.PlaneGeometry(length, length * 0.55)
          .translate(length / 2, 0, 0).rotateX(Math.PI / 2 + roll).rotateZ(-0.35)
          .rotateY(((i + random() * 0.6) / perLayer) * Math.PI * 2 + layer)
          .translate(0, height * (0.12 + 0.86 * up), 0));
  }
  return mergeGeometries(cards);
}

export const needleMaterial = (color = 0x2f4a2a) =>
  new THREE.MeshStandardMaterial({ color, alphaMap: needleMask(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
```

Use `alphaTest`, not `transparent`: cut-outs need no sorting and cast correct
needle shadows. Add a thin cylinder for the trunk. If far trees look bare, lower
`alphaTest` toward 0.25.

### Subsurface scattering

Let sunlight that hits the back of a petal come through the front. This shortcut
suits thin things such as petals, leaves, and grass. Skin and wax need a real
scattering material.

```js
export function petalMaterial({ color = 0xd8568c, glow = 0xff7a5c, strength = 1.6 } = {}) {
  const material = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.glow = { value: new THREE.Color(glow).multiplyScalar(strength) };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 glow;")
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          vec3 toSun = directionalLights[0].direction;
          float through = saturate(dot(-normal, toSun)) + 2.0 * pow(saturate(dot(normalize(vViewPosition), -toSun)), 4.0);
          reflectedLight.directDiffuse += glow * directionalLights[0].color * through * RECIPROCAL_PI;
        #endif`);
  };
  return material;
}
```

The glow shows only when the sun is behind the flower, so place the camera facing
the light. The sun must be the first directional light in the scene. The glow
ignores shadows, so keep these flowers in the open.

### Planar reflection and animated normals

`Water` draws the scene upside down for the mirror, then bends it with a ripple
texture. The texture here is made from waves that repeat with no seam.

```js
export function rippleNormals(size = 256, seed = 21) {
  const random = seeded(seed);
  const waves = Array.from({ length: 28 }, () => {
    const x = Math.round((random() - 0.5) * 24), y = Math.round((random() - 0.5) * 24);
    return { x, y, phase: random() * 6.283, strength: 0.5 / (4 + Math.hypot(x, y)) };
  });
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    let dx = 0, dy = 0;
    for (const w of waves) {
      const slope = Math.cos(((w.x * (i % size) + w.y * Math.floor(i / size)) / size) * 6.283185 + w.phase) * w.strength;
      dx += slope * w.x; dy += slope * w.y;
    }
    const n = new THREE.Vector3(-dx, -dy, 4).normalize();
    data.set([n.x * 127 + 128, n.y * 127 + 128, n.z * 127 + 128, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function lake(sun, { size = 300, ripple = 1.2, scale = 3, speed = 0.5, color = 0x0d2a30 } = {}) {
  const water = new Water(new THREE.PlaneGeometry(size, size), {
    textureWidth: 1024, textureHeight: 1024, waterNormals: rippleNormals(),
    sunDirection: sun.position.clone().normalize(), sunColor: sun.color, waterColor: color, distortionScale: ripple,
  });
  water.rotation.x = -Math.PI / 2;
  water.material.uniforms.size.value = scale;
  water.update = (t) => { water.material.uniforms.time.value = t * speed; };
  return water;
}
```

`ripple` near 0 gives a still mirror; 8 or more gives a windy lake. The mirror
draws the whole scene a second time, so use only one.

### Volumetric fog, emissive windows, and bloom

These share one finishing chain: draw the scene, add mist using its depth, add
halos, then convert to screen colors. Render with `finish(t)` instead of
`renderer.render`.

```js
// Much brighter than white, so bloom picks the windows up but not the sky.
export const windowMaterial = (color = 0xffa84a, brightness = 14) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(brightness) });

const fogShader = {
  uniforms: {
    tDiffuse: { value: null }, tDepth: { value: null }, toWorld: { value: new THREE.Matrix4() },
    eye: { value: new THREE.Vector3() }, t: { value: 0 }, base: { value: 0 }, top: { value: 5 },
    density: { value: 0.05 }, color: { value: new THREE.Color() },
  },
  vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse, tDepth; uniform mat4 toWorld; uniform vec3 eye, color;
    uniform float t, base, top, density; varying vec2 vUv;
    float cell(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
    float soft(vec3 p) {
      vec3 i = floor(p), f = smoothstep(0.0, 1.0, fract(p)); vec2 o = vec2(0.0, 1.0);
      return mix(mix(mix(cell(i), cell(i + o.yxx), f.x), mix(cell(i + o.xyx), cell(i + o.yyx), f.x), f.y),
                 mix(mix(cell(i + o.xxy), cell(i + o.yxy), f.x), mix(cell(i + o.xyy), cell(i + o.yyy), f.x), f.y), f.z);
    }
    void main() {
      vec4 scene = texture2D(tDiffuse, vUv);
      vec4 hit = toWorld * vec4(vec3(vUv, texture2D(tDepth, vUv).r) * 2.0 - 1.0, 1.0);
      vec3 ray = hit.xyz / hit.w - eye;
      float far = min(length(ray), 400.0); ray = normalize(ray);
      // March only through the layer that holds mist.
      float up = abs(ray.y) < 1e-4 ? 1e-4 : ray.y;
      float a = (base - eye.y) / up, b = (top - eye.y) / up;
      float from = max(min(a, b), 0.0), to = min(max(a, b), far);
      float clear = 1.0;
      if (to > from) {
        float stride = (to - from) / 32.0;
        float jitter = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))));
        for (int i = 0; i < 32; i++) {
          vec3 p = eye + ray * (from + (float(i) + jitter) * stride);
          float thin = 1.0 - smoothstep(base, top, p.y);
          vec3 q = p * vec3(0.07, 0.25, 0.07) + vec3(t * 0.12, 0.0, t * 0.05);
          float patches = smoothstep(0.25, 0.8, soft(q) * 0.65 + soft(q * 2.7) * 0.35);
          clear *= exp(-density * thin * patches * stride);
        }
      }
      gl_FragColor = vec4(mix(color, scene.rgb, clear), scene.a);
    }`,
};

export function finishing(renderer, scene, camera, { fog = {}, bloom = 0.35, radius = 0.5, threshold = 4 } = {}) {
  const { width, height } = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(width, height, THREE.FloatType),
  });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));

  const mist = new ShaderPass(fogShader);
  const { base = 0, top = 5, density = 0.05, color = 0xc9d3dc } = fog;
  Object.entries({ base, top, density }).forEach(([name, value]) => { mist.uniforms[name].value = value; });
  mist.uniforms.color.value.set(color);
  const render = mist.render.bind(mist);
  mist.render = (r, write, read, ...rest) => {
    mist.uniforms.tDepth.value = read.depthTexture; // the two buffers trade places between frames
    render(r, write, read, ...rest);
  };
  composer.addPass(mist);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), bloom, radius, threshold));
  composer.addPass(new OutputPass());

  return (t) => {
    camera.updateMatrixWorld();
    mist.uniforms.toWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    mist.uniforms.eye.value.setFromMatrixPosition(camera.matrixWorld);
    mist.uniforms.t.value = t;
    composer.render();
  };
}
```

- **The picture washes out when facing the sun:** lower `toneMappingExposure` to
  about 0.3, or move the sun to the side of the frame.
- **The whole sky glows:** raise `threshold` above the sky's brightness, and raise
  the window `brightness` with it.
- **Lit windows look right at dusk.** Leave some dark and vary the rest with the
  `tint` option of `instances`.
- Bloom lights nothing. Add a weak warm `PointLight` near the windows so the
  walls and water pick up the color.
- Match the mist color to the sky near the horizon, or it looks like a gray sheet.

---

## 3. Checks Before Delivery

- [ ] Trees and houses stand on the ground, not above or inside it
- [ ] Snow sits on high flat areas and steep sides stay bare
- [ ] Needles have clean edges and the tree shadows show gaps
- [ ] Petals brighten when the sun is behind them
- [ ] The reflection lines up with the shore, and ripples move between frames
- [ ] Mist hides far objects more than near ones and has no visible bands
- [ ] Only lamps, windows, and sun glints have halos
