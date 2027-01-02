---
name: threejs-realistic-scenes
description: >-
  Build realistic 3D scenes in three.js from code alone, with no downloaded
  models: mountains, rock, snow, pine forests, grass, flowers, mirror lakes,
  mist, golden sunlight, shadows, smoke, collapsing bridges, rainy night streets,
  wet cobblestones, cafe windows, walking people with moving clothes, and rocket
  launches with volumetric smoke. Includes three ready-to-run scenes: a mountain lake,
  a midnight cafe street, and a rocket launch. Use whenever the user asks for a realistic three.js or WebGL
  landscape, lake, forest, sunset, chase, city street, rain, launch, or night scene, or says
  their three.js scene looks flat, blocky, plastic, or like a toy. Not for product
  shots, charts, UI animation, flat or cartoon styles, or Blender and game engines.
---

# Three.js Realistic Scenes

Turn a plain scene of boxes and flat colors into a believable place by adding
techniques one at a time and checking a picture after each.

**Where this comes from:** two Reels named the techniques and showed the results.
They did not show any code. The code here was written from the three.js and Rapier
libraries and tested with `three` 0.188.0 and `@dimforge/rapier3d-compat` 0.21.0.

## When to Use

- "Build a realistic mountain lake in three.js"
- "My three.js landscape looks like a toy. Make it realistic."
- "Make a bridge collapse behind a running character"
- "Build a rainy night street with a person walking, as a seamless loop"
- "Build a rocket launch with real smoke and a collapsing tower"

## The 16 Techniques

Times point to the source Reels: **A** is the train chase, **B** is the valley.

| # | Technique | What it adds | Code | Seen at |
|---|---|---|---|---|
| 1 | Procedural terrain | Boxes become rock | `world.js`: `rock`, `ground` | A `[00:06]` |
| 2 | GPU instancing | Thousands of beams, trees, grass blades | `world.js`: `instances` | A `[00:08]`, B `[00:16]` |
| 3 | HDR lighting | Low golden sun, detail in bright and dark | `world.js`: `goldenSun` | A `[00:09]` |
| 4 | Shadow mapping | Depth; cliffs block the sun | `world.js`: `goldenSun` | A `[00:10]`, B `[00:20]` |
| 5 | Particle systems | Smoke, steam, dust | `world.js`: `smoke` | A `[00:11]` |
| 6 | Motion blur | Speed | ffmpeg command in the notes | A `[00:12]` |
| 7 | Destruction physics | Things break and fall in order | `collapse.js`: `bakeCollapse`, `playCollapse` | A `[00:13]` |
| 8 | Character animation | Runs, reacts, shows fear | `world.js`: `character`, `poseRunner` | A `[00:14]` |
| 9 | Displacement | Smooth hills become mountains | `nature.js`: `mountains`, `mountainHeight` | B `[00:06]` |
| 10 | Procedural textures | Rock, moss, and snow | `nature.js`: `rockMossSnow` | B `[00:09]` |
| 11 | Alpha-cut foliage | Branches with separate needles | `nature.js`: `pine`, `needleMaterial` | B `[00:13]` |
| 12 | Subsurface scattering | Light shines through petals | `nature.js`: `petalMaterial` | B `[00:23]` |
| 13 | Planar reflection | The lake becomes a mirror | `nature.js`: `lake` | B `[00:26]` |
| 14 | Animated normals | The water moves | `nature.js`: `lake`, then `water.update(t)` | B `[00:29]` |
| 15 | Volumetric fog | Mist over the lake | `nature.js`: `finishing` | B `[00:31]` |
| 16 | Emissive + bloom | Windows and lamps glow | `nature.js`: `windowMaterial`, `finishing` | B `[00:34]` |

For rain, streets, people, cloth, and film effects, use the second example scene in
`templates/midnight-cafe/`. Read `references/midnight-cafe-notes.md` first: it says which
file holds each technique. That scene was made from the user's own brief, not the Reels.

For rockets, flame, volumetric smoke, lattice steel, dusk skies, and bolted structures
that break, use the third scene in `templates/rocket-launch/`. Read
`references/rocket-launch-notes.md` first. It also came from the user's own brief.

## Step-by-Step Workflow

Tags: `[DO]` the agent runs it, `[ASK]` the user decides first, `[USER]` only the
user can do it.

1. `[ASK]` **Settle the scene.** Place, time of day, main subject, and whether it
   is a web page or a rendered video. If the request already says, don't ask.
2. `[DO]` **Start from the example when it fits.** For any lake, valley, or
   forest, copy `templates/*.js` and `lake.html`, then edit `lake.js`. For a street, rain,
   or a walking person, copy `templates/midnight-cafe/`. For a launch, smoke, flame, or a
   collapse, copy `templates/rocket-launch/`. Otherwise copy only the
   files you need. `collapse.js` and `nature.js` both need `world.js`.
3. `[DO]` **Run it.** Modules don't load from a double-clicked file:
   ```sh
   python -m http.server 8000   # then open http://localhost:8000/lake.html
   ```
   `lake.html` loads three.js from a public CDN, so it needs internet access. In a
   project with npm, install `three@0.188.0` and remove the import map.
4. `[DO]` **Block out the shot with plain boxes.** Set the camera first. A good
   landscape has something near, a middle, and a far skyline.
5. `[DO]` **Add techniques in this order:** sun and shadows, land shape, surface,
   trees and grass, water, character, collapse, particles, mist and glow, motion
   blur. Use only what the scene needs.
6. `[DO]` **Look at a picture after every step.** Add `?t=4` to the address to
   freeze a moment, take a screenshot, and inspect it before continuing.
7. `[DO]` **Tune with** `references/technique-notes.md`, which covers each
   function's settings and the usual faults.
8. `[USER]` **Provide a character model** if the person must look realistic: a
   rigged glTF file with run and reaction clips, and a license that allows the
   use. Without one, build a simple figure and pose it with `poseRunner`.

## Decision Rules & Pitfalls to Avoid

- **Everything depends only on time `t`.** Use `seeded()` instead of
  `Math.random()`, or trees jump between frames and videos flicker.
- **Render through `finish(t)`** once `finishing` is used, never `renderer.render`.
- **If the picture washes out**, turn the camera away from the sun or lower
  `renderer.toneMappingExposure` toward 0.3.
- **If shadows are black**, raise `scene.environmentIntensity` toward 1.
- **If it runs slowly**, lower these in order: lake mirror size, shadow map size,
  grass count, mountain detail. Keep one mirror lake per scene.
- **Put things on the ground** with `mountainHeight(x, z)`. Never guess a height.
- **Realism is mostly light and variety.** Before adding more objects, vary the
  size, angle, and `tint` of the ones already there.

## Verification Checklist

- [ ] The page opens with no errors or warnings in the browser console
- [ ] Screenshots at two different `?t=` values differ only where things move
- [ ] The same `?t=` value twice gives the same picture
- [ ] Nothing floats above or sinks into the ground
- [ ] Shadows point away from the visible sun
- [ ] Bright sky and dark rock both keep detail
- [ ] Only windows, lamps, and sun glints have halos
- [ ] The finished picture was inspected, not assumed

---
*Learned from video: `https://www.instagram.com/reel/Dhiu1jTA4r5/` (A, `velauni.`) and `https://www.instagram.com/reel/DhYAcN0BPSK/` (B, `aipractically`)*
