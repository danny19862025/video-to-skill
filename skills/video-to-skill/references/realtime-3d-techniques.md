# 3D Scene Techniques: Spot Them and Rebuild Them

Read this when a sample video shows a 3D world: landscapes, large structures,
smoke, fast camera moves, collapses, or a moving character. It covers eight
techniques that make code-built 3D look real.

---

## 1. Spot the Technique (Stage 02)

Pull `--dense-window` frames at 8 fps or more around fast or busy moments, then
log which cues you see and when.

| Technique | What you see in the frames | Record in the style skill |
|---|---|---|
| **Procedural terrain** | Irregular rock and hills with no repeated texture, facets or ridges at several sizes | Feature size, roughness, faceted or smooth, rock colors |
| **GPU instancing** | Hundreds of identical parts: beams, rivets, trees, windows | Part shape, count, spacing, variation between copies |
| **HDR lighting** | Bright sun or sky that glows while dark areas keep detail; warm key, cool fill | Sun height and side, key and fill colors, contrast, bloom |
| **Shadow mapping** | Shadows that follow moving objects; contact shadows under feet and beams | Shadow direction, length, softness, darkness |
| **Particle systems** | Smoke, steam, dust, or sparks that grow, drift, and fade | Source, rate, lifetime, growth, drift, color |
| **Motion blur** | Fast edges smear along their path while the tracked subject stays sharp | Which shots, smear length as a share of the frame |
| **Destruction physics** | Parts break loose in order, tumble, collide, and settle | Trigger, break order, chunk size, fall time, dust |
| **Character animation** | Weight shifts, arm and leg rhythm, stumbles and glances | Steps per second, stride, lean, reactions and their cause |

Pixels show the look, not the code behind it. In the generated skill, write
"rebuild with instancing", never "the video uses instancing", unless the video
says so.

---

## 2. Rules for Every 3D Scene

- **Every frame depends only on its time `t`.** Renderers such as Remotion and
  HyperFrames draw frames out of order. Never use `Math.random()`, a clock, or
  state carried over from the previous frame.
- **Build in this order:** blockout with plain boxes, camera, sun and shadows,
  terrain, instances, character, destruction, particles, motion blur. Check a
  still image after each step.
- **Use only what the sample shows.** Most styles need two or three of these.
- Use one fixed version of `three`. The snippets were tested with `three` 0.188
  and `@dimforge/rapier3d-compat` 0.21.

```js
import * as THREE from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { Sky } from "three/addons/objects/Sky.js";

// Seeded random numbers, so every render matches.
export function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}
```

---

## 3. Rebuild Recipes

### Procedural terrain

Layer noise at several sizes: large shapes first, then finer detail at half the
strength. Push a subdivided box outward with it and the box becomes rock.

```js
const noise = new SimplexNoise({ random: seeded(7) });

function layeredNoise(x, y, z, layers = 5) {
  let sum = 0;
  for (let i = 0, size = 1, strength = 0.5; i < layers; i++, size *= 2, strength /= 2)
    sum += noise.noise3d(x * size, y * size, z * size) * strength;
  return sum;
}

export function rock(width, height, depth, roughness = 0.35, detail = 24) {
  const geometry = new THREE.BoxGeometry(width, height, depth, detail, detail, detail);
  const position = geometry.attributes.position;
  const p = new THREE.Vector3();
  const scale = Math.min(width, height, depth);
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    // Push away from the center, not along normals, or the box splits at its edges.
    const push = layeredNoise(p.x / scale, p.y / scale, p.z / scale) * roughness * scale;
    p.addScaledVector(p.clone().normalize(), push);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  const faceted = geometry.toNonIndexed();
  faceted.computeVertexNormals();
  return faceted;
}

export const groundHeight = (x, z) => layeredNoise(x / 40, 0, z / 40) * 14;

export function ground(size = 200, detail = 200) {
  const geometry = new THREE.PlaneGeometry(size, size, detail, detail).rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++)
    position.setY(i, groundHeight(position.getX(i), position.getZ(i)));
  geometry.computeVertexNormals();
  return geometry;
}
```

Use `groundHeight` to place feet, pillars, and debris on the surface.

### GPU instancing

Draw all copies of one part in a single call. Vary size, angle, and color a
little so they don't look cloned.

```js
export function instances(geometry, material, transforms) {
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  const dummy = new THREE.Object3D();
  transforms.forEach(({ position, rotation = [0, 0, 0], scale = [1, 1, 1], tint = 1 }, i) => {
    dummy.position.set(...position);
    dummy.rotation.set(...rotation);
    dummy.scale.set(...scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, new THREE.Color().setScalar(tint));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
```

After moving instances, set `mesh.instanceMatrix.needsUpdate = true` and call
`mesh.computeBoundingSphere()`, or the whole group can vanish at the screen edge.

### HDR lighting and shadow mapping

Set these up together: the sun that lights the scene must also cast the shadows.
A low sun (5 to 15 degrees) gives the golden look and long shadows.

```js
export function goldenSun(renderer, scene, { elevation = 9, azimuth = 35, reach = 45 } = {}) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.6;
  renderer.shadowMap.enabled = true;

  const direction = new THREE.Vector3().setFromSphericalCoords(
    1, THREE.MathUtils.degToRad(90 - elevation), THREE.MathUtils.degToRad(azimuth));
  const sky = new Sky();
  sky.scale.setScalar(4000);
  sky.material.uniforms.mieCoefficient.value = 0.02;
  sky.material.uniforms.rayleigh.value = 2;
  sky.material.uniforms.sunPosition.value.copy(direction);

  // Light the shadows with the sky itself, so they turn blue instead of black.
  const skyScene = new THREE.Scene();
  skyScene.add(sky);
  sky.material.uniforms.showSunDisc.value = false; // the sun is its own light below
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(skyScene, 0, 0.1, 5000).texture;
  scene.environmentIntensity = 0.35;
  generator.dispose();
  sky.material.uniforms.showSunDisc.value = true;
  scene.add(sky);

  const sun = new THREE.DirectionalLight(0xffb066, 5);
  sun.position.copy(direction).multiplyScalar(150);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 300 });
  sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);
  return sun;
}
```

- **Blocky shadows:** lower `reach` so it only covers what the camera sees, and
  move `sun` and `sun.target` along with the subject.
- **Striped surfaces:** raise `normalBias`. **Shadows detached from feet:** lower it.
- **Glow:** add `UnrealBloomPass` with a threshold near 1, so only the sun and
  hot sparks bloom. Finish the pass chain with `OutputPass`.

### Particle systems

Work out each puff from its age, with no stored state. Puffs grow, slow down,
drift with the wind, and fade.

```js
export function smoke({ count = 300, life = 4, rise = 3, wind = [1.5, 0, 0], size = 260, color = 0xb8aea4, seed = 3 } = {}) {
  const random = seeded(seed);
  const geometry = new THREE.BufferGeometry();
  const rows = Array.from({ length: count }, () => [random(), random() * 2 - 1, random() * 2 - 1, random()]);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("puff", new THREE.Float32BufferAttribute(rows.flat(), 4));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      t: { value: 0 }, life: { value: life }, rise: { value: rise }, size: { value: size },
      wind: { value: new THREE.Vector3(...wind) }, color: { value: new THREE.Color(color) },
    },
    vertexShader: `
      attribute vec4 puff; uniform float t, life, rise, size; uniform vec3 wind; varying float age;
      void main() {
        age = fract(t / life + puff.x);
        float slowed = 1.0 - pow(1.0 - age, 2.0);
        vec3 p = vec3(puff.y, 0.0, puff.z) * (0.3 + 1.6 * slowed);
        p += vec3(0.0, rise * slowed * (0.6 + 0.8 * puff.w), 0.0) + wind * age * age * life;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = size * (0.35 + age) / -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform vec3 color; varying float age;
      void main() {
        float soft = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(color, soft * 0.22 * smoothstep(0.0, 0.1, age) * (1.0 - age));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.update = (t) => { material.uniforms.t.value = t; };
  return points;
}
```

Steam: lighter color, shorter `life`, faster `rise`. Dust from a collapse: brown,
low `rise`, placed where chunks land. `size` is for a 1080-pixel-high frame, so
scale it with the output height.

### Destruction physics

Build the structure from pre-cut chunks. Simulate it once before rendering, save
every chunk's position, then only play the recording back.

```js
import RAPIER from "@dimforge/rapier3d-compat";

// chunks: [{ position: [x, y, z], size: [w, h, d], breakAt: seconds }]
export async function bakeCollapse(chunks, { seconds = 6, fps = 60, floor = 0, seed = 5 } = {}) {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = 1 / fps;
  world.createCollider(RAPIER.ColliderDesc.cuboid(500, 1, 500).setTranslation(0, floor - 1, 0));
  const random = seeded(seed);
  const bodies = chunks.map(({ position, size }) => {
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(...position));
    world.createCollider(RAPIER.ColliderDesc.cuboid(...size.map((s) => s * 0.49)).setRestitution(0.1), body);
    return body;
  });
  const frames = Math.ceil(seconds * fps) + 1;
  const record = new Float32Array(frames * chunks.length * 7);
  for (let f = 0; f < frames; f++) {
    bodies.forEach((body, i) => {
      if (body.isFixed() && f / fps >= chunks[i].breakAt) {
        body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
        const spin = () => (random() - 0.5) * 2.5;
        body.setAngvel({ x: spin(), y: spin(), z: spin() }, true);
      }
      const p = body.translation(), q = body.rotation();
      record.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], (f * chunks.length + i) * 7);
    });
    world.step();
  }
  world.free();
  return { record, frames, fps, count: chunks.length };
}

export function playCollapse(mesh, chunks, { record, frames, fps, count }, t) {
  const f = THREE.MathUtils.clamp(Math.round(t * fps), 0, frames - 1);
  const matrix = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const at = (f * count + i) * 7;
    matrix.compose(p.fromArray(record, at), q.fromArray(record, at + 3), s.fromArray(chunks[i].size));
    mesh.setMatrixAt(i, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
}
```

- Use a 1 x 1 x 1 box for the instanced mesh. Each chunk's `size` scales it.
- Spread `breakAt` along the structure, 0.05 to 0.15 seconds apart, so it fails
  like a wave chasing the subject rather than all at once.
- Sell the weight with dust at each landing, a small camera shake, and a low boom.
- Bake at 60 fps or more. For slow motion, play the recording slower.

### Character animation

Use a rigged model with real run and stumble clips when you can. Blend clips by
time, so any frame can be drawn on its own.

```js
// weights: { Run: (t) => 0..1, Stumble: (t) => 0..1 }
export function character(root, clips, weights) {
  const mixer = new THREE.AnimationMixer(root);
  const actions = Object.keys(weights).map((name) => {
    const clip = THREE.AnimationClip.findByName(clips, name);
    if (!clip) throw new Error(`No animation clip named "${name}"`);
    return [mixer.clipAction(clip).play(), weights[name]];
  });
  return (t) => {
    for (const [action, weight] of actions) action.setEffectiveWeight(weight(t));
    mixer.setTime(t);
  };
}

// With no model, build a runner from simple shapes and swing its joints.
export function poseRunner({ body, hips, knees, shoulders }, t, stepsPerSecond = 3, startle = 0) {
  const phase = t * stepsPerSecond * Math.PI;
  for (const side of [0, 1]) {
    const swing = Math.sin(phase + side * Math.PI);
    hips[side].rotation.x = -swing * 0.9;
    knees[side].rotation.x = 0.35 + Math.max(0, Math.cos(phase + side * Math.PI)) * 1.3;
    shoulders[side].rotation.x = swing * 0.8 - startle * 1.4;
  }
  body.position.y = Math.abs(Math.cos(phase)) * 0.09;
  body.rotation.x = 0.18 - startle * 0.3;
}
```

- **No sliding feet:** forward speed = stride length x steps per second.
- **Reactions need a cause:** start the flinch 0.1 to 0.2 seconds after the beam
  falls. Head turns first, then shoulders, then feet.
- Check the license of any downloaded model or motion clip.

### Motion blur

Render several in-between frames for each output frame, then average them. This
blurs everything correctly, including shadows and spinning debris.

```sh
# Rendered at 240 fps. Averages 4 of every 8 frames: a 180-degree shutter at 30 fps.
ffmpeg -framerate 240 -i sub_%05d.png \
  -vf "tmix=frames=4,framestep=8" -c:v libx264 -pix_fmt yuv420p -crf 18 out.mp4
```

Rendering takes 8 times as long, so turn it on for the final render only. If
blurred edges show separate ghost copies, double both the render rate and the
frame counts. Avoid `AfterimagePass`: it leaves trails from earlier frames.

---

## 4. Checks Before Delivery

- [ ] Rendering the same frame twice, in any order, gives the same image
- [ ] Shadows point away from the visible sun and touch the objects casting them
- [ ] Bright sky and dark rock both keep detail
- [ ] Instanced parts show small differences and don't vanish at the screen edge
- [ ] Feet don't slide, and every reaction follows something visible
- [ ] Chunks break in order, land on the ground, and don't pass through it
- [ ] The subject stays readable through smoke and blur
