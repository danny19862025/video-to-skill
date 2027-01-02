# Technique Notes

What each function does, how to tune it, and how to fix common faults. The code is
in `templates/`.

## Procedural terrain

Layer noise at several sizes: large shapes first, then finer detail at half the
strength. Push a subdivided box outward with it and the box becomes rock.

**Code:** `templates/world.js` (`rock`, `groundHeight`, `ground`)

Use `groundHeight` to place feet, pillars, and debris on the surface.

## GPU instancing

Draw all copies of one part in a single call. Vary size, angle, and color a
little so they don't look cloned.

**Code:** `templates/world.js` (`instances`)

After moving instances, set `mesh.instanceMatrix.needsUpdate = true` and call
`mesh.computeBoundingSphere()`, or the whole group can vanish at the screen edge.

## HDR lighting and shadow mapping

Set these up together: the sun that lights the scene must also cast the shadows.
A low sun (5 to 15 degrees) gives the golden look and long shadows.

**Code:** `templates/world.js` (`goldenSun`)

- **Blocky shadows:** lower `reach` so it only covers what the camera sees, and
  move `sun` and `sun.target` along with the subject.
- **Striped surfaces:** raise `normalBias`. **Shadows detached from feet:** lower it.
- **Glow:** use `finishing` from `nature.js`, covered at the end of this file.

## Particle systems

Work out each puff from its age, with no stored state. Puffs grow, slow down,
drift with the wind, and fade.

**Code:** `templates/world.js` (`smoke`)

Steam: lighter color, shorter `life`, faster `rise`. Dust from a collapse: brown,
low `rise`, placed where chunks land. `size` is for a 1080-pixel-high frame, so
scale it with the output height.

## Destruction physics

Build the structure from pre-cut chunks. Simulate it once before rendering, save
every chunk's position, then only play the recording back.

**Code:** `templates/collapse.js` (`bakeCollapse`, `playCollapse`)

- Use a 1 x 1 x 1 box for the instanced mesh. Each chunk's `size` scales it.
- Spread `breakAt` along the structure, 0.05 to 0.15 seconds apart, so it fails
  like a wave chasing the subject rather than all at once.
- Sell the weight with dust at each landing, a small camera shake, and a low boom.
- Bake at 60 fps or more. For slow motion, play the recording slower.

## Character animation

Use a rigged model with real run and stumble clips when you can. Blend clips by
time, so any frame can be drawn on its own.

**Code:** `templates/world.js` (`character`, `poseRunner`)

- **No sliding feet:** forward speed = stride length x steps per second.
- **Reactions need a cause:** start the flinch 0.1 to 0.2 seconds after the beam
  falls. Head turns first, then shoulders, then feet.
- Check the license of any downloaded model or motion clip.

## Motion blur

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

## Displacement

Folding the noise with `1 - abs(noise)` turns round hills into sharp ridges. Keep
the middle low for a lake or a camera path.

**Code:** `templates/nature.js` (`mountainHeight`, `mountains`)

Use `mountainHeight` to plant trees and houses on the ground. A `displacementMap`
on the material is quicker to set up, but the lighting ignores the new slopes
and nothing can be placed on them.

## Procedural textures

Choose the surface by slope and height, and let noise break up the borders.

**Code:** `templates/nature.js` (`rockMossSnow`)

## Alpha-cut foliage

Draw one branch as white needles on black, use it as a cut-out mask on flat
cards, and stack the cards into a tree. Plant the forest with `instances`.

**Code:** `templates/nature.js` (`needleMask`, `pine`, `needleMaterial`)

Use `alphaTest`, not `transparent`: cut-outs need no sorting and cast correct
needle shadows. Add a thin cylinder for the trunk. If far trees look bare, lower
`alphaTest` toward 0.25.

## Subsurface scattering

Let sunlight that hits the back of a petal come through the front. This shortcut
suits thin things such as petals, leaves, and grass. Skin and wax need a real
scattering material.

**Code:** `templates/nature.js` (`petalMaterial`)

The glow shows only when the sun is behind the flower, so place the camera facing
the light. The sun must be the first directional light in the scene. The glow
ignores shadows, so keep these flowers in the open.

## Planar reflection and animated normals

`Water` draws the scene upside down for the mirror, then bends it with a ripple
texture. The ripple texture is made from waves that repeat with no seam.

**Code:** `templates/nature.js` (`rippleNormals`, `lake`)

`ripple` near 0 gives a still mirror; 8 or more gives a windy lake. The mirror
draws the whole scene a second time, so use only one.

## Volumetric fog, emissive windows, and bloom

These share one finishing chain: draw the scene, add mist using its depth, add
halos, then convert to screen colors. Render with `finish(t)` instead of
`renderer.render`.

**Code:** `templates/nature.js` (`windowMaterial`, `finishing`)

- **The picture washes out when facing the sun:** lower `toneMappingExposure` to
  about 0.3, or move the sun to the side of the frame.
- **The whole sky glows:** raise `threshold` above the sky's brightness, and raise
  the window `brightness` with it.
- **Lit windows look right at dusk.** Leave some dark and vary the rest with the
  `tint` option of `instances`.
- Bloom lights nothing. Add a weak warm `PointLight` near the windows so the
  walls and water pick up the color.
- Match the mist color to the sky near the horizon, or it looks like a gray sheet.
