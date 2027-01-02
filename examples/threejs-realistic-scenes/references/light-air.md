# Light and Air

**Status** says how far each entry was checked, on three.js r188:
- **Run**: ran in the WebGPU and TSL lake in `templates/webgpu-lake/`, on WebGPU and on the WebGL 2 fallback.
- **Run in GLSL**: runs in a bundled WebGL example. The WebGPU route is described, not run.
- **Read**: the class and its options were read in the r188 source, not run.
- **Not verified**: general knowledge. Check it before relying on it.

**GPU cost** marked "measured" is from that lake at 1920x1080, low quality, on a Radeon RX 9070 XT
(whole frame 2.2 ms). Everything else is an estimate. Source links were checked to open. The
three.js sources were read; the articles are for background.

## HDR lighting

- **What:** Light values well above 1, kept as they are until the last step. The sun, sky and lamps keep their real contrast.
- **Use when:** Always, in a realistic scene.
- **Not when:** A flat or unlit style.
- **How:** One strong `DirectionalLight` for the sun, `scene.environment` for the sky, exposure in `renderer.toneMappingExposure`. Set lamp output with `light.power` in lumens.
- **GPU cost:** Low. `RenderPipeline` passes already use half-float targets.
- **Common mistakes:** Adding an `AmbientLight` on top of an environment map, which flattens everything. Fixing a dark picture with more lights instead of exposure. Too much sky light: the lake needed `environmentIntensity` 0.55 to keep its shadows.
- **Cheaper:** One sun and a `HemisphereLight`.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_lights_physical.html
- **Status:** Run. Lumens: Read.

## Sky with atmospheric scattering

- **What:** Works out sky color from the sun's height: blue overhead, pale at the horizon, orange at sunset.
- **Use when:** Outdoor scenes, above all when the time of day matters.
- **Not when:** Heavy overcast, night, or views from space.
- **How:** `SkyMesh` from `three/addons/objects/SkyMesh.js`; set `sunPosition`, `rayleigh`, `mieCoefficient`. In r188 it also draws clouds: set `cloudCoverage.value = 0` for a clear sky. `turbidity` is deprecated in r188.
- **GPU cost:** Low. With clouds off, at or below the timer's smallest step, about 0.07 ms (measured).
- **Common mistakes:** A sun light from a different direction than the sky's sun. Leaving `showSunDisc` on while building the environment map. Its clouds move with real time, so frozen pictures won't match.
- **Cheaper:** A vertical color gradient, or a sky photo.
- **Source:** https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-16-accurate-atmospheric-scattering and https://threejs.org/docs/pages/SkyMesh.html
- **Status:** Run.

## Shadow maps

- **What:** A depth picture from the light decides what is in shade.
- **Use when:** Almost every scene. Shadows hold objects to the ground.
- **Not when:** Overcast light. Use soft contact shade instead.
- **How:** `light.castShadow`, `light.shadow.mapSize`, `bias`, `normalBias`, and a tight `shadow.camera`. Use `PCFShadowMap` or `VSMShadowMap`. `PCFSoftShadowMap` is removed in r188 and falls back with a warning.
- **GPU cost:** Draws the casters again for each light, and six times for a point light. Once frozen with `shadow.autoUpdate = false`, at or below the timer's smallest step, about 0.07 ms (measured).
- **Common mistakes:** Stripes: raise `normalBias`. Shadows that float away from feet: lower `bias` and `normalBias`. Blocky edges: shrink `shadow.camera` before raising `mapSize`. After moving something in a frozen map, set `shadow.needsUpdate = true`.
- **Cheaper:** Freeze the map for still scenes, let only large objects cast, or use a soft dark blob.
- **Source:** https://threejs.org/docs/pages/LightShadow.html
- **Status:** Run.

## Cascaded shadows

- **What:** Several shadow maps: sharp near the camera, coarse far away.
- **Use when:** One sun over a large area with the camera near the ground.
- **Not when:** The scene fits one map, or the light is not directional.
- **How:** `light.shadow.shadowNode = new CSMShadowNode(light, { cascades: 3, maxFar, mode: "practical" })` from `three/addons/csm/CSMShadowNode.js`. Call `updateFrustums()` when the camera's projection changes.
- **GPU cost:** Medium to high. Every cascade draws the casters again (estimate).
- **Common mistakes:** Leaving `maxFar` at its default of 100,000, which wastes the cascades. Visible seams: set `fade = true`. Using `CSM.js`, which is for `WebGLRenderer`.
- **Cheaper:** One tight map that follows the camera, moved in whole-texel steps to stop shimmer.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_shadowmap_csm.html and https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-10-parallel-split-shadow-maps-programmable-gpus
- **Status:** Read.

## Low-key lighting with practical lights

- **What:** A mostly dark picture lit by lamps the viewer can see: bulbs, signs, windows.
- **Use when:** Night, interiors, tension.
- **Not when:** The viewer must see everything clearly.
- **How:** `PointLight` and `SpotLight` placed at visible emissive shapes, with a weak cool fill. For many lamps, `ClusteredLighting` from `three/addons/lighting/ClusteredLighting.js`.
- **GPU cost:** Medium. Each light is worked out for each pixel; each shadowed point light draws six more views.
- **Common mistakes:** An emissive shape with no light beside it: emissive surfaces light nothing. Every lamp casting shadows. Pure black shadows with no fill. Every lamp the same color and brightness.
- **Cheaper:** Two or three shadow lamps, and glow cards or baked light for the rest.
- **Source:** https://en.wikipedia.org/wiki/Low-key_lighting and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_lights_clustered.html
- **Status:** Run in GLSL (`templates/midnight-cafe/src/lights.js`). Clustered lights: Not verified.

## Height fog

- **What:** Mist that is thick near the ground and thins upward, worked out with one formula and no marching.
- **Use when:** Lakes, valleys, mornings, and any scene that needs depth.
- **Not when:** You need beams or shadows inside the fog.
- **How:** `scene.fogNode = fog(color, amount)` in TSL. `exponentialHeightFogFactor(density, height)` is built in. For mist seen from above and below, use the exact formula in the source.
- **GPU cost:** Very low: at or below the timer's smallest step, about 0.07 ms (measured).
- **Common mistakes:** Gray fog under a bright sky: match the sky's brightness at the horizon, which is often above 1. Dividing by zero on level rays. Adding it after the scene is drawn, which leaves the water reflection clear: `fogNode` covers the reflection too. `SkyMesh` ignores fog, so hide the horizon.
- **Cheaper:** `scene.fog = new THREE.FogExp2(...)`.
- **Source:** https://iquilezles.org/articles/fog/ and https://github.com/mrdoob/three.js/blob/r188/src/nodes/fog/Fog.js
- **Status:** Run (custom formula). `exponentialHeightFogFactor`: Read.

## Volumetric fog

- **What:** Steps through the air and checks the shadow map at each step, so beams and dark shafts appear.
- **Use when:** Sun through trees, headlights, stage light.
- **Not when:** Height fog already does the job.
- **How:** Sun beams: `godrays(depthNode, camera, light)` from `three/addons/tsl/display/GodraysNode.js`, for directional and point lights. Lamps: a box mesh with `VolumeNodeMaterial` and `scatteringNode`.
- **GPU cost:** High, set by steps times pixels. Draw it at half size (estimate).
- **Common mistakes:** Expecting the sun to light a `VolumeNodeMaterial`: in r188 its lighting skips lights with no `distance`, which includes `DirectionalLight`. Banding: offset each ray's start with noise. Blurring over edges: upscale using depth.
- **Cheaper:** Height fog plus a few soft additive cones.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/src/nodes/functions/VolumetricLightingModel.js and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_volume_lighting.html
- **Status:** Read.

## Forward scattering near lamps

- **What:** Mist and rain send light mostly straight on, so haze is brightest when you look towards the lamp.
- **Use when:** Street lamps, headlights or a low sun in haze or rain.
- **Not when:** The air is clear.
- **How:** Multiply fog or rain brightness by a Henyey-Greenstein phase with `g` from 0.6 to 0.85. On `VolumeNodeMaterial`, set `scatteringAnisotropyNode`.
- **GPU cost:** Very low (estimate).
- **Common mistakes:** `g` at 1 or above, which breaks the formula. The wrong sign, so the glow is behind the viewer. Glow showing through walls: limit it by scene depth.
- **Cheaper:** `pow(max(dot(ray, light), 0), 6)` mixed into the fog color, as in the lake test.
- **Source:** https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-16-accurate-atmospheric-scattering
- **Status:** Run (the cheaper option). Full phase: Run in GLSL (`templates/midnight-cafe/src/rain.js`).

## Blackbody color

- **What:** Turns a temperature in Kelvin into the color and brightness of something glowing: 1,500 K deep orange, 6,500 K near white.
- **Use when:** Fire, embers, hot metal, and lamp colors.
- **Not when:** The glow isn't from heat: neon, LEDs, blue gas flames.
- **How:** Custom code. Planck's law, weighted by the eye's response, to XYZ, then to linear RGB. Work it out on the CPU once and store it as a small ramp texture.
- **GPU cost:** Very low: one texture read.
- **Common mistakes:** Treating the result as sRGB and converting twice: keep it linear (`NoColorSpace`). Negative values below about 1,900 K: clamp to 0. Dropping the brightness, when hotter should also be far brighter. Pink flames where orange is added over blue sky: let the flame hide what is behind it.
- **Cheaper:** A hand-picked ramp from dark red to orange to pale yellow.
- **Source:** https://jcgt.org/published/0002/02/01/ and https://en.wikipedia.org/wiki/Planck%27s_law
- **Status:** Run in GLSL (`templates/rocket-launch/src/blackbody.js`). That file has no shader in it, so it can be copied.

## Smoke: bounded raymarch

- **What:** Steps through smoke inside a box, adding light and hiding what is behind it.
- **Use when:** Thick smoke that fills the view, lit by a sun or flame.
- **Not when:** Small puffs or distant smoke. Use particles.
- **How:** Custom shader, or `VolumeNodeMaterial` for lamp-lit smoke. It needs all five:
  1. **Bounds:** find where the ray enters and leaves the box, and stop at scene depth.
  2. **Beer's law:** light left = `exp(-density * step)`, multiplied along the ray.
  3. **Blue-noise offset:** shift each ray's start. `interleavedGradientNoise(screenCoordinate.xy)` is built into TSL and is close, but it isn't true blue noise. For that, load a texture.
  4. **Early exit:** `Break()` once under about 1% of the light is left.
  5. **Lower resolution:** draw at half size, then upscale using depth.
- **GPU cost:** Very high. The rocket scene used 90 steps at half size on low and 220 at full size on high.
- **Common mistakes:** A fixed blend per step instead of Beer's law, so changing the step count changes the smoke. No light march, which looks like gray fog. Mipmapped noise reads in a loop that stops early: read a fixed level with `.level(0)`. In r188, `VolumeNodeMaterial` has no early exit on the WebGL 2 fallback, and its depth test is off, so set its `depthNode`.
- **Cheaper:** Soft particles, or fewer steps with more noise and temporal smoothing.
- **Source:** https://blog.demofox.org/2020/05/10/ray-marching-fog-with-blue-noise/ and https://en.wikipedia.org/wiki/Beer%E2%80%93Lambert_law
- **Status:** Run in GLSL, with gradient noise rather than blue noise (`templates/rocket-launch/src/smokeVolume.js`). `VolumeNodeMaterial`: Read.
