# Geometry

**Status** says how far each entry was checked, on three.js r188:
- **Run**: ran in the WebGPU and TSL lake in `templates/webgpu-lake/`, on WebGPU and on the WebGL 2 fallback.
- **Run in GLSL**: runs in a bundled WebGL example. The WebGPU route is described, not run.
- **Read**: the class and its options were read in the r188 source, not run.
- **Not verified**: general knowledge. Check it before relying on it.

**GPU cost** marked "measured" is from that lake at 1920x1080, low quality, on a Radeon RX 9070 XT
(whole frame 2.2 ms). Everything else is an estimate. Source links were checked to open. The
three.js sources were read; the articles are for background.

## fBm noise and domain warping

- **What:** Adds noise at several sizes (fBm), then shifts the noise coordinates with more noise (warping). Gives ridges and valleys that don't look repeated.
- **Use when:** Terrain, cliffs, clouds, or any large natural shape.
- **Not when:** The land must match a real place. Use height data.
- **How:** Custom code. On the CPU, `ImprovedNoise` from `three/addons/math/ImprovedNoise.js`; in TSL, `mx_fractal_noise_float(position, octaves)`. Build heights on the CPU when trees or feet must stand on them. For a ready-made one, see `three/addons/generators/TerrainGenerator.js`.
- **GPU cost:** Low. 320,000 triangles took about 0.2 ms (measured). CPU heights cost load time only.
- **Common mistakes:** Needle peaks from too much warp or strong fine noise. Saw-tooth ridges when the smallest noise is finer than the grid. Measure slopes: in the lake test a median of 42 degrees looked right and 56 looked too steep.
- **Cheaper:** Fewer octaves, no warp, and detail in the material instead.
- **Source:** https://iquilezles.org/articles/warp/ and https://iquilezles.org/articles/fbm/
- **Status:** Run.

## Displacement

- **What:** Moves real vertices, so the outline, shadows and overlaps change too.
- **Use when:** Relief is seen from the side or against the sky.
- **Not when:** Relief is tiny or only seen from above. Use a normal map or parallax.
- **How:** `material.positionNode` in TSL, or move vertices once on the CPU. `displacementMap` also works on `MeshStandardNodeMaterial`.
- **GPU cost:** Low to medium; grows with vertex count. Runs again in every shadow and mirror pass.
- **Common mistakes:** Moving vertices without new normals, so light ignores the shape: set `normalNode` or call `computeVertexNormals()`. Too few vertices. Culling by the old bounds makes the mesh vanish at the screen edge.
- **Cheaper:** Bake it once on the CPU when it doesn't move.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_materials_displacementmap.html
- **Status:** Run (CPU route). `positionNode` route: Read.

## Procedural modeling

- **What:** Builds objects from code: lathes, extrusions, lofts and merged parts.
- **Use when:** Hard-edged or repeated things: lamps, furniture, rockets, trees.
- **Not when:** Faces, animals or detailed hero props. Ask for a licensed glTF model.
- **How:** `LatheGeometry`, `ExtrudeGeometry`, `TubeGeometry`, and `mergeGeometries` from `three/addons/utils/BufferGeometryUtils.js`. Trees: `three/addons/generators/TreeGenerator.js`.
- **GPU cost:** Low if merged. Hundreds of separate meshes cost CPU time in draw calls.
- **Common mistakes:** Perfectly sharp edges, which never catch light: add small bevels. One mesh per part. `mergeGeometries` returns null when the parts have different attributes.
- **Cheaper:** Fewer segments on far objects, and bolts or seams in a normal map.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/jsm/utils/BufferGeometryUtils.js
- **Status:** Run (pines from merged cards). Lathes and lofts: Run in GLSL (rocket, cafe).

## Shape grammar

- **What:** Rules split a building into floors, then bays, then windows and doors, so each one differs but follows a style.
- **Use when:** A street or town of varied buildings.
- **Not when:** There are one or two buildings. Model them directly.
- **How:** Custom code that outputs transforms for `InstancedMesh` or `BatchedMesh`. Three.js also ships `three/addons/generators/CityGenerator.js`.
- **GPU cost:** None for the rules. Drawing cost depends on the instancing.
- **Common mistakes:** Pure randomness, which looks like noise: keep rules such as aligned windows and a taller ground floor. Unseeded random numbers, so the street changes on reload.
- **Cheaper:** Four to six fixed fronts with different colors and heights.
- **Source:** https://en.wikipedia.org/wiki/Shape_grammar and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_generator_building.html
- **Status:** Run in GLSL (`templates/midnight-cafe/src/grammar.js`). Three.js generators: Not verified, only confirmed to exist in r188.

## Catenary curves

- **What:** The true shape of a cable hanging under its own weight: `y = a * cosh(x / a)`.
- **Use when:** Power lines, string lights, ropes, chains.
- **Not when:** The cable is tight, or carries a heavy even load such as a bridge deck. That shape is a parabola.
- **How:** Custom code. Find `a` from the sag you want by bisection, then build a `TubeGeometry` along a `CatmullRomCurve3`.
- **GPU cost:** Very low.
- **Common mistakes:** Using a sine or a circle arc. The same sag on every cable. Bulbs turned with the cable when they should hang straight down.
- **Cheaper:** A parabola looks the same when the sag is small.
- **Source:** https://en.wikipedia.org/wiki/Catenary
- **Status:** Run in GLSL (`templates/midnight-cafe/src/bulbs.js`). The curve code has no shader in it, so it can be copied.

## InstancedMesh

- **What:** Draws many copies of one shape and material in one draw call.
- **Use when:** One repeated shape: trees, grass, stones, bulbs, bolts.
- **Not when:** The shapes differ (use `BatchedMesh`), or there are fewer than about 20 copies.
- **How:** `THREE.InstancedMesh`, with `setMatrixAt` and `setColorAt`.
- **GPU cost:** 1,200 pines of 420 triangles each: 0.26 ms including their reflection (measured).
- **Common mistakes:** Forgetting `instanceMatrix.needsUpdate = true`, or `computeBoundingSphere()` after moving copies, so they all vanish at once. Identical copies: vary size, turn and tint. The whole group is culled as one, so split very large areas into tiles.
- **Cheaper:** Fewer copies, simpler far shapes, or impostors.
- **Source:** https://threejs.org/docs/pages/InstancedMesh.html
- **Status:** Run.

## BatchedMesh

- **What:** Draws many different shapes that share one material, with very few draw calls.
- **Use when:** Mixed rocks, debris, building parts or street props with the same material.
- **Not when:** Every copy is the same shape (`InstancedMesh` is simpler), or materials differ.
- **How:** `new THREE.BatchedMesh(maxInstances, maxVertices, maxIndices, material)`, then `addGeometry`, `addInstance`, `setMatrixAt`.
- **GPU cost:** Low. It culls and sorts each instance on the CPU by default (`perObjectFrustumCulled`, `sortObjects`).
- **Common mistakes:** Passing a geometry id where an instance id is needed. Reserving too few vertices. Mixing indexed and non-indexed shapes. Leaving `sortObjects` on for thousands of opaque parts.
- **Cheaper:** Merge parts that never move into one mesh.
- **Source:** https://threejs.org/docs/pages/BatchedMesh.html
- **Status:** Read.
