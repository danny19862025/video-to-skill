# Midnight Cafe: How It Works

A 22-second seamless loop: a person in a long coat walks down a cobbled cafe street in
the rain. Source is in `templates/midnight-cafe/`. Tested with `three` 0.188.0 at
1080x1920 on a Radeon RX 9070 XT: about 10 ms a frame.

```sh
cd templates/midnight-cafe && npm install && npm test && npm run build
# then open midnight-cafe-walk.html
node tests/capture.mjs screenshots 0 2.4   # stills, loop check, speed, shader errors
```

## Which File to Borrow

| Need | File | Idea |
|---|---|---|
| A walk that never slides | `walk.js`, `rig.js` | The touching heel or ball moves with the street; two-bone IK solves the knee and elbow |
| Skinned body from code | `body.js` | Rings lofted along 17 bones |
| Coat and scarf | `cloth.js`, `garments.js`, `clothing.js` | Position-based cloth, recorded at load, blended into a loop |
| Deep cobblestones | `cobbles.js` | Pattern drawn once to textures, then parallax occlusion mapping |
| Varied buildings | `grammar.js`, `facade.js` | Rules split house, storey, bay, window; one shader paints every material |
| Rooms behind glass | `rooms.js` | Interior mapping: each pane traces a ray into an imaginary room |
| Many lamps, fixed cost | `lights.js` | The street repeats, so each pixel finds its nearby lamps by arithmetic |
| Hanging bulbs | `bulbs.js` | True catenary, one instanced mesh |
| Rain and splashes | `rain.js` | Instanced streaks lit by forward scattering |
| Puddles and ripples | `wet.js` | Water level against stone height, plus a mirrored render |
| Clear umbrella | `umbrella.js` | Glass transmission; drops bend the view |
| Fog, focus, blur, glow, AgX | `film.js` | One chain of full-screen passes |

## Work in Stages

Lock the walk and camera in a plain box version first. Then build person, street, light,
rain, film. Give every effect a switch, and balance the light only after rain and film
exist, because both change it a lot.

## Lessons

- **Seamless loop:** the walker stays put and the street moves by a whole number of
  repeats. Every moving part completes whole cycles. Wrap the clock with `% 1`, or
  rounding at the end breaks the match. Hide the repeat behind a hill crest.
- **Cloth between legs tears** if each leg is its own collider. Use one shape per height
  slice that only pushes outward.
- **A blank picture can pass a comparison test.** Check `isContextLost()` and print
  shader errors before trusting any check.
- **Windows compiles shaders more strictly.** Write `vec3(0.0, 1.0, 0.0)`, never
  `vec3(0, 1, 0)`, and use `textureLod` inside loops that can stop early.
- **Shared materials:** patch each one once, and give patched materials their own
  `customProgramCacheKey`, or three.js mixes them up.
- **Mirror pass:** never sample the mirror texture in something drawn into it.

## What Is Simplified

- The walker never reaches the sea, and 10 houses repeat every 24 m.
- Cloth is a 5.5-second recording and doesn't collide with itself.
- Cobblestones are flat at the road edge. Room guests are simple shapes and don't move.
- Cafe lamps cast a soft body-shaped shade from the walker, not true shadows. Furniture
  has soft dark patches beneath it.
- The ground uses a real mirrored render at half size. The sea mirrors only the sky, moon,
  and boat lamps. Motion blur covers the moving street, not the walker's limbs.
