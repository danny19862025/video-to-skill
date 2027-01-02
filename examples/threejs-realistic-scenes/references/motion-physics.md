# Motion and Physics

**Status** says how far each entry was checked, on three.js r188:
- **Run**: ran in the WebGPU and TSL lake in `templates/webgpu-lake/`, on WebGPU and on the WebGL 2 fallback.
- **Run in GLSL**: runs in a bundled WebGL example. The WebGPU route is described, not run.
- **Read**: the class and its options were read in the r188 source, not run.
- **Not verified**: general knowledge. Check it before relying on it.

**GPU cost** marked "measured" is from that lake at 1920x1080, low quality, on a Radeon RX 9070 XT
(whole frame 2.2 ms). Everything else is an estimate. Source links were checked to open. The
three.js sources were read; the articles are for background.

## Skeletal rig

- **What:** Bones move a skin of weighted vertices, so joints bend smoothly.
- **Use when:** People, animals, or anything that bends.
- **Not when:** The parts are rigid, such as robots and doors. Parent separate meshes.
- **How:** `SkinnedMesh`, `Skeleton` and `Bone`, with `AnimationMixer` for clips from a glTF file.
- **GPU cost:** Low per character. Skinning runs again in every shadow and mirror pass.
- **Common mistakes:** Weights that don't add up to 1: call `normalizeSkinWeights()`. Vanishing at the screen edge because the bounds are from the rest pose. Cloning with `.clone()`: use `SkeletonUtils.clone`. Using a model without checking its license.
- **Cheaper:** Rigid parts for distant people.
- **Source:** https://threejs.org/docs/pages/SkinnedMesh.html
- **Status:** Run in GLSL (`templates/midnight-cafe/src/body.js`).

## Procedural walk

- **What:** Works out the pose from the distance walked, with no recorded clip.
- **Use when:** One steady walk, exact loops, or uneven ground.
- **Not when:** Acting, turning or stumbling. Use clips.
- **How:** Custom code. Phase = distance / stride length. Each foot is planted for about 60% of its cycle, then swings. Add hip sway, opposite arm swing, and two small rises of the body per cycle.
- **GPU cost:** None. Very low CPU cost.
- **Common mistakes:** Driving phase from time instead of distance, so feet slide. Both feet off the ground, which is a run. Perfect symmetry, which looks robotic.
- **Cheaper:** One looping clip with its speed matched to the stride.
- **Source:** https://www.gamedeveloper.com/programming/animation-bootcamp-an-indie-approach-to-procedural-animation
- **Status:** Run in GLSL (`templates/midnight-cafe/src/walk.js`, with a test in `tests/walk.test.js`). The pose code has no shader in it.

## Two-bone IK

- **What:** Finds the knee or elbow angle that puts a foot or hand exactly on a point.
- **Use when:** Planting feet, or a hand on a handle.
- **Not when:** Chains of three or more bones. Use `CCDIKSolver` from `three/addons/animation/CCDIKSolver.js`.
- **How:** Custom code: the law of cosines for the bend, plus a pole direction for where the knee points. **Lock the foot only while it is planted.** Save the spot at heel strike, hold it in world space, and release it at toe-off with a short blend.
- **GPU cost:** None. Very low CPU cost.
- **Common mistakes:** Locking through the swing, so the leg drags. Targets further than the leg can reach: clamp to just under full length, or the result is NaN and the knee snaps. No pole direction, so the knee flips. Letting go in one frame, which pops.
- **Cheaper:** Match the stride to the speed and skip the IK on flat ground.
- **Source:** https://theorangeduck.com/page/simple-two-joint
- **Status:** Run in GLSL (`templates/midnight-cafe/src/rig.js`). No shader in it.

## Verlet cloth with a fixed timestep

- **What:** Points that remember their last position, held together by length limits.
- **Use when:** Coats, scarves, flags, curtains.
- **Not when:** Tight clothing. Skin it to the body.
- **How:** Custom code on the CPU for a few thousand points, or TSL `compute` with `instancedArray` for more. Save up real time and run whole steps of 1/60 s or smaller, with several rounds of limits per step.
- **GPU cost:** Low to medium on the GPU; on the CPU it costs frame time.
- **Common mistakes:** Using the frame's own time step, so stiffness changes with FPS and it can explode. No cap on saved-up time, so a slow frame makes the next one slower. Moving the pinned points too far in one step. Old normals: recalculate them.
- **Cheaper:** Simulate once at load and play it back, or sway the vertices with a sine.
- **Source:** https://www.cs.cmu.edu/afs/cs/academic/class/15462-s13/www/lec_slides/Jakobsen.pdf and https://gafferongames.com/post/fix_your_timestep/ and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_compute_cloth.html
- **Status:** Run in GLSL, on the CPU and replayed (`templates/midnight-cafe/src/cloth.js`). TSL compute: Read.

## Particles

- **What:** Many small cards or points: rain, dust, sparks, snow, light smoke.
- **Use when:** Lots of small things that don't touch each other.
- **Not when:** Thick smoke that the camera enters, or pieces that must collide.
- **How:** `InstancedMesh` or `Sprite` with `SpriteNodeMaterial`. Work out each position from its age, or use `instancedArray` and `compute` for thousands that react to things.
- **GPU cost:** Low for small ones. Large soft ones are expensive, because they overlap.
- **Common mistakes:** Keeping state when age alone is enough, which breaks frozen pictures. Hard lines where cards cut into the ground: fade by depth. Writing depth from see-through cards: `depthWrite: false`. Rain drawn as dots: use streaks as long as the drop falls during the exposure.
- **Cheaper:** Fewer, larger cards, or a scrolling texture for distant rain.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_compute_particles_rain.html and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_particles_soft.html
- **Status:** Run in GLSL (`templates/midnight-cafe/src/rain.js`). TSL compute: Not verified.

## Rapier rigid bodies with a fixed timestep

- **What:** A physics engine for solid things that fall, bounce, stack and break apart.
- **Use when:** Collapses, falling props, debris.
- **Not when:** One object follows a known path. Animate it.
- **How:** `@dimforge/rapier3d-compat`: `await RAPIER.init()`, set `world.timestep = 1 / 60`, and step it from saved-up time. Break things by removing joints between pre-cut pieces. Or simulate once at load and replay, as the examples do.
- **GPU cost:** None. CPU cost grows with pieces that touch.
- **Common mistakes:** `RapierPhysics.js` from three.js sets the timestep from the frame time, so it isn't a fixed step. Collider sizes are half sizes. Thin, fast pieces pass through floors: turn on CCD. Pieces that overlap at the start burst apart. Very different masses make stacks unstable.
- **Cheaper:** Record it once and replay, or move pieces along simple arcs.
- **Source:** https://rapier.rs/docs/user_guides/javascript/rigid_bodies and https://rapier.rs/docs/user_guides/javascript/integration_parameters
- **Status:** Run in GLSL examples (`templates/collapse.js`, `templates/rocket-launch/src/collapse.js`). The physics code has no shader in it.
