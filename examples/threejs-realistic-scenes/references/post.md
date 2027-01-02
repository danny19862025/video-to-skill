# Post-Processing

**Status** says how far each entry was checked, on three.js r188:
- **Run**: ran in the WebGPU and TSL lake in `templates/webgpu-lake/`, on WebGPU and on the WebGL 2 fallback.
- **Run in GLSL**: runs in a bundled WebGL example. The WebGPU route is described, not run.
- **Read**: the class and its options were read in the r188 source, not run.
- **Not verified**: general knowledge. Check it before relying on it.

**GPU cost** marked "measured" is from that lake at 1920x1080, low quality, on a Radeon RX 9070 XT
(whole frame 2.2 ms). Everything else is an estimate. Source links were checked to open. The
three.js sources were read; the articles are for background.

**Order:** scene in linear HDR, then depth of field, motion blur, bloom and halation, then AgX and
the sRGB conversion once. Film grain goes last.

```js
import * as THREE from "three/webgpu";
import { pass } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";

renderer.toneMapping = THREE.AgXToneMapping;
const scenePass = pass(scene, camera);
const pipeline = new THREE.RenderPipeline(renderer, scenePass.add(bloom(scenePass, 0.35, 0.5, 4)));
renderer.setAnimationLoop(() => pipeline.render());
// To switch an effect: pipeline.outputNode = ...; pipeline.needsUpdate = true;
```

## Linear HDR workflow

- **What:** Every effect works on real light amounts, and the conversion for the screen comes once at the end.
- **Use when:** Any scene with post-processing.
- **Not when:** There are no effects. Render straight to the screen, and the renderer converts for you.
- **How:** `RenderPipeline` with its default `outputColorTransform = true`.
- **GPU cost:** Low: half-float targets use twice the memory of 8-bit ones.
- **Common mistakes:** 8-bit targets, which cut off everything above 1. Blurring after tone mapping, so highlights turn gray. Effects that need screen colors, such as FXAA: set `outputColorTransform = false` and place `renderOutput()` before them yourself.
- **Cheaper:** Skip post-processing.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/src/renderers/common/RenderPipeline.js
- **Status:** Run. The FXAA route: Read.

## Depth of field

- **What:** Blurs what is nearer or further than the focus distance.
- **Use when:** Close-ups, portraits, guiding the eye.
- **Not when:** Wide landscapes: it makes them look like miniatures.
- **How:** `dof(color, scenePass.getViewZNode(), focusDistance, focalLength, bokehScale)` from `three/addons/tsl/display/DepthOfFieldNode.js`. Here `focalLength` is the distance in world units to full blur, not a lens length in mm.
- **GPU cost:** Medium to high (estimate).
- **Common mistakes:** Too strong. Focus set on a fixed number while the subject moves. Glass and smoke write no depth, so they blur with what is behind them. Blurring after tone mapping, which loses bright bokeh.
- **Cheaper:** `boxBlur` or `hashBlur` mixed in by depth.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_postprocessing_dof.html
- **Status:** Read. A custom version: Run in GLSL (`templates/midnight-cafe/src/film.js`).

## Motion blur from velocity

- **What:** Smears each pixel along the way it moved since the last frame.
- **Use when:** Fast subjects or camera moves, and video.
- **Not when:** Still shots, or games where sharpness matters more.
- **How:** `scenePass.setMRT(mrt({ output, velocity }))`, then `motionBlur(color, velocityTexture.mul(amount))` from `three/addons/tsl/display/MotionBlur.js`.
- **GPU cost:** Medium: 16 reads per pixel by default, plus an extra target.
- **Common mistakes:** Using the raw value: velocity is a clip-space difference, and the screen is 2 wide there, so 0.5 is a full frame of blur and about 0.25 is a 180-degree shutter. Blur length changing with FPS: scale it by frame time. Vertices moved in a custom shader report no movement unless you also set their previous position. Blur stops at the edge of moving objects.
- **Cheaper:** Fewer samples. For rendered video, average several frames instead (see `references/technique-notes.md`).
- **Source:** https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-27-motion-blur-post-processing-effect and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_postprocessing_motion_blur.html
- **Status:** Read. The shutter numbers are worked out from the source, not run.

## Bloom

- **What:** Bright light spills softly over its surroundings, as in a lens.
- **Use when:** Lamps, fire, sun glints, neon.
- **Not when:** Nothing is brighter than white.
- **How:** `bloom(color, strength, radius, threshold)` from `three/addons/tsl/display/BloomNode.js`, added to the scene color.
- **GPU cost:** Low to medium. 0.26 ms (measured).
- **Common mistakes:** A threshold below the sky's brightness, which draws a hard arc across the sky. In the lake, 1.4 drew the arc and 4 removed it, but then nothing in that shot was bright enough to bloom. Compare on and off, and drop bloom if the pictures match. A high strength to make up for dim lamps: raise the lamps. Bloom lights nothing, so add a real light.
- **Cheaper:** A soft glow card on each lamp.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/jsm/tsl/display/BloomNode.js
- **Status:** Run.

## Subtle halation

- **What:** A faint red-orange ring around highlights, from light bouncing back through film.
- **Use when:** A film look, mainly at night.
- **Not when:** A clean digital look, or broad daylight.
- **How:** Custom. A second narrow bloom, multiplied by a red-orange such as `vec3(1, 0.25, 0.08)`, added at 5 to 15%.
- **GPU cost:** Same as another bloom. Reuse the first bloom's blur to make it almost free.
- **Common mistakes:** Strong enough to notice. Tinting the highlight itself instead of the ring. Adding it after tone mapping.
- **Cheaper:** Tint the existing bloom slightly warm.
- **Source:** https://en.wikipedia.org/wiki/Halation
- **Status:** Run in GLSL (`templates/midnight-cafe/src/film.js`). The TSL version and the percentages: Not verified.

## AgX tone mapping, once

- **What:** Fits bright light into what a screen can show. Strong colors fade towards white instead of turning neon.
- **Use when:** Realistic scenes with a wide range of brightness.
- **Not when:** Brand or product colors must match exactly. Use `NeutralToneMapping`.
- **How:** `renderer.toneMapping = THREE.AgXToneMapping`. `RenderPipeline` applies it and the sRGB conversion at the end, after your `outputNode`.
- **GPU cost:** Very low.
- **Common mistakes:** Doing it twice: don't also call `toneMapping()` or `renderOutput()` in the chain while `outputColorTransform` is true. Calling AgX too flat and changing the lights: it is flat by design, so add a little contrast. Setting exposure before fog and water are in.
- **Cheaper:** None needed.
- **Source:** https://github.com/sobotka/AgX and https://github.com/mrdoob/three.js/blob/r188/src/nodes/display/ToneMappingFunctions.js
- **Status:** Run.

## Measuring speed

- FPS stops at the screen's refresh rate. For tests, run Chrome with `--disable-gpu-vsync --disable-frame-rate-limit`, and say that you did.
- `GPUTimer` from `three/webgpu` gives GPU milliseconds: `timer.begin()`, render, `await timer.end()`. It returns null when the browser has no timer. In Chrome here it moved in steps of about 0.07 ms, so smaller costs can't be read from it. `resolveTimestampsAsync()` is removed in r188.
- Time the loop's own render. `pass()` and `reflector()` redraw once per animation frame, so an extra `render()` in the same frame measures only the final quad and reads close to 0.
- Turn effects off one at a time to find what each one costs. A switch that only sets a strength to 0 saves nothing: swap the material or the node.
- **Status:** Run.
