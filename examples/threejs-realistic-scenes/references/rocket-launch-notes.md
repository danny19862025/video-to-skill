# Rocket Launch: How It Works

A 10-second 9:16 loop: a white rocket with side boosters lifts off at dusk while its steel
launch tower breaks apart, in front of snowy mountains. Source is in
`templates/rocket-launch/`. Tested with `three` 0.188.0 and `@dimforge/rapier3d-compat`
0.21.0 at 1027x1825 on a Radeon RX 9070 XT: about 300 fps on low smoke and 210 fps on high.

```sh
cd templates/rocket-launch && npm install && npm test && npm run dev
npm run build   # writes rocket-launch.html, one file that opens with a double-click
```

Add `?t=5` to freeze a moment, `?smoke=high` for smoke quality, and `?off=smoke,physics` to
start with techniques switched off. The names are in `src/main.js`.

## Which File to Borrow

| Need | File | Idea |
|---|---|---|
| Panelled rocket, engines | `rocketDetail.js`, `shapes.js` | Curved sheets with real gaps over a dark inner body; lathed bells |
| Steel lattice | `lattice.js` | Beams merged into one mesh per breakable piece |
| Mountains and rocky ground | `noise.js`, `landscape.js` | Noise warps the coordinates of more noise; the grid is a fan shaped like the camera's view |
| Metal, paint, rust, rock | `materials.js`, `surfaceShaders.js` | Roughness, metalness and bumps worked out per pixel; details smaller than a pixel fade out |
| Shadows at two scales | `shadows.js` | One sharp map for the pad, one drawn once for kilometres of mountain |
| Dusk sky and haze | `atmosphere.js` | Rayleigh, Mie and ozone; the same maths colours the sun |
| Flame colour | `blackbody.js`, `fire.js` | Planck's law weighted by the eye's response, stored as a ramp |
| Volumetric smoke | `smokeVolume.js` | Distance to a billowed surface sets the step size; light is marched to the sun and the flame |
| Tower collapse | `collapse.js` | Bolted Rapier bodies, simulated once at load, then replayed |
| Putting it together | `pipeline.js` | HDR scene, flame and smoke targets, one final pass |

## Work in Stages

Build a plain version first and lock the camera, motion, sizes and timing in `config.js`.
Then add one technique at a time, each with a switch. With a switch off, compare the picture
with the step before it. This caught two real bugs.

## Lessons

- **Needle mountains** mean too much warp or fine noise. Measure slope angles; aim for a
  median near 45 degrees.
- **`scene.environment` also lights Lambert materials**, so detach it when comparing with
  flat ones.
- **Pink flames:** orange light added over blue sky turns pink. Let flame hide what is behind it.
- **Smoke like a fog bank** needs bigger bumps, a harder edge, darker creases and uneven lobes.
- **Small smoke pictures leak** around solid edges. Weight the upscale by depth.
- **Debris near a hero object:** measure the gap from piece corners, not centres.
- **Time the heavy moment,** frozen with `?t=`. The start of a loop is cheaper than the end.

## What Is Simplified

- Smoke is moving noise, not a fluid simulation. The rocket and debris don't stir it.
- Bolts fail mostly on a timer, with a small added jolt and exhaust push. Steel is lighter
  than real, and the swing arms don't hit the tower.
- Flame brightness is compressed to fit a screen. One light stands in for all engines and
  casts no shadows.
- The sky uses single scattering plus an approximate glow. Mountain shadows fall on the
  land only.
- Land exists only where the camera looks. A short fade hides the loop restart.
