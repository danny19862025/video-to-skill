---
name: threejs-realistic-scenes
description: >-
  Build realistic, cinematic or procedural three.js scenes from code: mountains, lakes,
  forests, streets, rain, smoke, fire, cloth, walking people, and film-style post-processing.
  Uses WebGPURenderer, TSL and RenderPipeline by default, adds one technique at a time with a
  screenshot, an on/off switch and an FPS check, and covers about 40 techniques with their GPU
  cost, common mistakes and cheaper options. Use whenever the user asks for a realistic,
  cinematic or procedural three.js, WebGPU or WebGL scene, or says their three.js scene looks
  flat, plastic or like a toy. Not for 2D graphics, video editing, or simple 3D demos such as a
  spinning cube, a product viewer or a chart.
---

# Three.js Realistic Scenes

Start plain, lock the shot, then add one technique at a time and look at a picture after each.

## Workflow

1. **Check the version, then the docs.** Run `npm ls three`. Read the class in
   `node_modules/three/src` or `examples/jsm`, or its page at
   `https://threejs.org/docs/pages/<ClassName>.html`. Never guess an API. These notes were
   checked against three.js r188, and names change between releases.
2. **Build a plain version.** Simple shapes, one light, flat colors. Set the camera, motion,
   sizes and timing, show the user, and lock them.
3. **Add one technique,** then: screenshot, check, fix, show the user, **wait for their OK**,
   `git commit`. Commits stay local. Never push unless the user says so.
4. **Use only what the scene needs.** Pick from the table below, and read that technique's entry
   before you write it.
5. **Keep control in the page.** Every effect has an on/off switch. Show FPS. Offer low, medium
   and high quality, starting on low.
6. **Say what is faked.** Tell the user whenever an effect is simplified or not physically right.

If the user asks for the whole scene in one go, keep one commit and one screenshot per
technique, and show them all together at the end.

## Renderer

| Project | Use |
|---|---|
| New scene | `WebGPURenderer` + TSL + `RenderPipeline`, from `three/webgpu` and `three/tsl` |
| Existing GLSL project | `WebGLRenderer` + `EffectComposer` |

**Never mix them.** `ShaderMaterial`, `onBeforeCompile` and `EffectComposer` belong to the second
row only. For a WebGPU scene, take the idea from a GLSL example and rewrite it in TSL.

**Test the WebGL 2 fallback too:** `new WebGPURenderer({ forceWebGL: true })`. Show
`renderer.backend.isWebGPUBackend` on the page, because the fallback is otherwise easy to miss.

## Which Technique When

| The scene needs | Technique | Details |
|---|---|---|
| Hills, mountains | fBm noise + domain warping | `references/geometry.md` |
| Relief that changes the outline | Displacement | `references/geometry.md` |
| Objects with no model file | Procedural modeling | `references/geometry.md` |
| Streets of varied buildings | Shape grammar | `references/geometry.md` |
| Hanging cables, string lights | Catenary curves | `references/geometry.md` |
| Many copies of one shape | `InstancedMesh` | `references/geometry.md` |
| Many different shapes, one material | `BatchedMesh` | `references/geometry.md` |
| Believable metal, paint, stone | PBR + environment map | `references/materials.md` |
| Natural ground | Procedural rock, moss, snow | `references/materials.md` |
| Needles, leaves, grass | Alpha-tested foliage | `references/materials.md` |
| Deep cobbles on a flat road | Parallax occlusion mapping | `references/materials.md` |
| Rooms behind many windows | Interior mapping | `references/materials.md` |
| Backlit leaves, petals | Subsurface scattering | `references/materials.md` |
| One hero glass object | Transmission | `references/materials.md` |
| Any outdoor light | HDR lighting + sky scattering | `references/light-air.md` |
| Grounded objects | Shadow maps; cascades if large | `references/light-air.md` |
| Night, interiors, drama | Low-key light + practical lamps | `references/light-air.md` |
| Mist, depth, distance | Height fog | `references/light-air.md` |
| Light beams | Volumetric fog | `references/light-air.md` |
| Glow around lamps in haze | Forward scattering | `references/light-air.md` |
| Fire, embers, hot metal | Blackbody color | `references/light-air.md` |
| Thick smoke | Bounded raymarch | `references/light-air.md` |
| Calm lake, wet mirror floor | Planar reflection | `references/water-rain.md` |
| Moving water surface | Animated normals | `references/water-rain.md` |
| Wet ground | Wetness map | `references/water-rain.md` |
| Rain landing in puddles | Rain ripples | `references/water-rain.md` |
| Drops on glass | Droplet refraction | `references/water-rain.md` |
| People, animals | Skeletal rig | `references/motion-physics.md` |
| Walking without clips | Procedural walk + two-bone IK | `references/motion-physics.md` |
| Coats, flags, scarves | Verlet cloth | `references/motion-physics.md` |
| Rain, dust, sparks, snow | Particles | `references/motion-physics.md` |
| Things that fall and break | Rapier rigid bodies | `references/motion-physics.md` |
| Any bright-to-dark range | Linear HDR + AgX, once, last | `references/post.md` |
| Camera focus | Depth of field | `references/post.md` |
| Speed | Motion blur from velocity | `references/post.md` |
| Glowing lights | Bloom, subtle halation | `references/post.md` |

Good order: land, surface, sky and light, shadows, plants, water, people, air, rain, post.
Set exposure and bloom last, because fog and water change the brightness.

## Checks Before Showing a Picture

- No errors or warnings in the browser console, on WebGPU and on WebGL 2.
- The real graphics card is in use: `adapter.info`, and `isFallbackAdapter` is false.
- A frozen time (`?t=4`) gives the same picture twice. Drive motion from one clock uniform, not
  from TSL `time`, and use seeded random numbers.
- Turning each effect off and on again works, and nothing floats or disappears with it.
- FPS is given with the resolution, quality, backend and graphics card. A screen caps FPS, so
  measure GPU time too (see `references/post.md`, "Measuring speed").

## Starter Scene (WebGPU and TSL)

`templates/webgpu-lake/` is a mountain lake with nine switchable effects, FPS, quality levels and a
capture script. Copy it for a new outdoor scene, or to start from its page, switches and tests.

```sh
cd templates/webgpu-lake && npm install && npm test
python -m http.server 8000              # then open http://localhost:8000
node capture.mjs shot "t=4" speed       # picture, FPS and GPU time; add &webgl=1 for the fallback
```

Address options: `?quality=high`, `?off=mist,bloom`, `?t=4`, `?webgl=1`. Simplified: ripples only bend
the light, mist casts no shadows, and the shadow map is drawn once. Bloom shows nothing in this
shot, because nothing in it is bright enough.

## Example Scenes (WebGL and GLSL)

These three run as they are and are good for ideas. They use `WebGLRenderer`, so copy their code
only into an existing GLSL project.

| Scene | Folder | Read first |
|---|---|---|
| Golden-hour mountain lake | `templates/lake.html`, `lake.js` | `references/technique-notes.md` |
| Rainy midnight cafe street with a walker | `templates/midnight-cafe/` | `references/midnight-cafe-notes.md` |
| Dusk rocket launch with smoke and a collapse | `templates/rocket-launch/` | `references/rocket-launch-notes.md` |

---
*First learned from two Reels that named techniques but showed no code:
`https://www.instagram.com/reel/Dhiu1jTA4r5/` (`velauni.`) and
`https://www.instagram.com/reel/DhYAcN0BPSK/` (`aipractically`). The technique list in the
references was later set by the user's own brief.*
