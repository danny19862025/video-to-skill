# Materials

**Status** says how far each entry was checked, on three.js r188:
- **Run**: ran in the WebGPU and TSL lake in `templates/webgpu-lake/`, on WebGPU and on the WebGL 2 fallback.
- **Run in GLSL**: runs in a bundled WebGL example. The WebGPU route is described, not run.
- **Read**: the class and its options were read in the r188 source, not run.
- **Not verified**: general knowledge. Check it before relying on it.

**GPU cost** marked "measured" is from that lake at 1920x1080, low quality, on a Radeon RX 9070 XT
(whole frame 2.2 ms). Everything else is an estimate. Source links were checked to open. The
three.js sources were read; the articles are for background.

## PBR with an environment map

- **What:** Physically based materials lit by a picture of the surroundings. Most of what makes metal, paint and stone look real is what they reflect.
- **Use when:** Nearly always.
- **Not when:** The style is flat, or the object is unlit (sky, screens).
- **How:** `MeshStandardNodeMaterial` or `MeshPhysicalNodeMaterial`, and `scene.environment` from `new THREE.PMREMGenerator(renderer).fromScene(...)` or an HDR file.
- **GPU cost:** Low per pixel. Building the map is a one-time cost; don't rebuild it every frame.
- **Common mistakes:** No environment, so metal is black. Half-metal values: use 0 or 1. The same roughness everywhere. Leaving the sun in the map as well as adding a sun light counts it twice. Color textures need `SRGBColorSpace`; roughness and normal maps must not have it.
- **Cheaper:** `RoomEnvironment` for interiors, or a `HemisphereLight`.
- **Source:** https://google.github.io/filament/Filament.md.html and https://threejs.org/docs/pages/PMREMGenerator.html
- **Status:** Run.

## Procedural rock, moss and snow

- **What:** Chooses the surface from slope and height, with noise breaking up the borders.
- **Use when:** Terrain or large rocks with no textures.
- **Not when:** The camera is close to a small area. Scanned textures look better.
- **How:** TSL: `normalWorldGeometry.y` for slope, `positionWorld.y` for height, `mx_fractal_noise_float` for patches, `smoothstep` and `mix` into `colorNode` and `roughnessNode`.
- **GPU cost:** Medium. 0.8 ms, the largest single cost in the lake test (measured).
- **Common mistakes:** Straight snow lines: add noise to the height. Detail smaller than a pixel sparkles: fade it with distance. Snow on cliffs. Calling the same noise again and again: store it with `.toVar()`.
- **Cheaper:** Bake the noise into one tiling texture, or use fewer octaves.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_tsl_procedural_terrain.html
- **Status:** Run.

## Alpha-tested foliage

- **What:** Cuts needles or leaves out of flat cards with a mask. Each pixel is fully there or not.
- **Use when:** Trees, grass, hedges, in large numbers.
- **Not when:** Seen very close. Model the leaves.
- **How:** `alphaMap` or `opacityNode` with `alphaTest`, `side: DoubleSide`, on an `InstancedMesh`. `alphaToCoverage` smooths edges when MSAA is on.
- **GPU cost:** Low to medium. Overlapping cards draw the same pixel many times.
- **Common mistakes:** Using `transparent: true`, which brings sorting faults and slow blending. Far trees going bald as the mask shrinks: lower `alphaTest`. Color fringes: fill the card's color right to its edges.
- **Cheaper:** Fewer, larger cards, and impostors far away.
- **Source:** https://threejs.org/docs/pages/InstancedMesh.html and https://github.com/mrdoob/three.js/blob/r188/src/materials/nodes/NodeMaterial.js
- **Status:** Run (`alphaTest`). `alphaToCoverage`: Read.

## Parallax occlusion mapping

- **What:** Steps along the view ray through a height map, so a flat surface shows deep gaps that hide each other.
- **Use when:** Cobbles, brick or gravel seen at an angle on a flat surface.
- **Not when:** The edge is visible, because the outline stays flat; or relief is under a few millimetres.
- **How:** Custom shader. TSL's `parallaxUV(uv, scale)` is only a single shift, not occlusion mapping: write the stepping with `Loop` and `Break`.
- **GPU cost:** Medium to high: 16 to 48 texture reads per pixel (estimate).
- **Common mistakes:** Letting the GPU pick mipmaps inside the loop: read a fixed level with `.level(0)` or `textureLod`. Too few steps at low angles gives slices. Shadows still fall on a flat plane.
- **Cheaper:** `parallaxUV`, a normal map alone, or real geometry near the camera.
- **Source:** https://en.wikipedia.org/wiki/Parallax_occlusion_mapping and https://github.com/mrdoob/three.js/blob/r188/src/nodes/accessors/AccessorsUtils.js
- **Status:** Run in GLSL (`templates/midnight-cafe/src/cobbles.js`, 44 steps). `parallaxUV`: Read.

## Interior mapping

- **What:** Each window pixel traces a ray into an imaginary box room, so flat glass seems to have a room behind it.
- **Use when:** Many lit windows, seen from the street.
- **Not when:** The camera goes inside, or there is one hero window. Build that room.
- **How:** Custom shader: a ray against box walls in window space. Pick the room's colors from a hash of the window number.
- **GPU cost:** Low. One box test per pixel, no extra geometry (estimate).
- **Common mistakes:** Every room the same or all lights on. Forgetting the reflection on the glass, which makes the window look like a hole. Wrong scale, so rooms look like shoeboxes.
- **Cheaper:** An emissive color with a soft gradient for distant windows.
- **Source:** https://www.proun-game.com/Oogst3D/CODING/InteriorMapping/InteriorMapping.pdf
- **Status:** Run in GLSL (`templates/midnight-cafe/src/rooms.js`).

## Subsurface scattering

- **What:** Light entering the back of something thin comes out of the front, so leaves and petals glow.
- **Use when:** Leaves, petals, grass or ears with the light behind them.
- **Not when:** The light is in front, or the object is solid and opaque.
- **How:** `MeshSSSNodeMaterial`. It only works once `thicknessColorNode` is set. Others: `thicknessDistortionNode`, `thicknessPowerNode`, `thicknessScaleNode`.
- **GPU cost:** Low: a few operations per light (estimate).
- **Common mistakes:** This is a fake, not light travelling through the object, so say so. Glowing in shadow when the light has none. Too strong, like a lamp.
- **Cheaper:** Add a little of the back light: `max(dot(-normal, light), 0)` times a warm color.
- **Source:** https://www.alanzucconi.com/2017/08/30/fast-subsurface-scattering-1/ and https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_materials_sss.html
- **Status:** Read. The cheaper option: Run in GLSL (`templates/nature.js`, `petalMaterial`).

## Transmission

- **What:** Real-looking glass that bends and blurs what is behind it.
- **Use when:** One or two hero objects: a glass, a bottle, a clear umbrella.
- **Not when:** Ordinary windows or many objects.
- **How:** `MeshPhysicalNodeMaterial` with `transmission: 1`, `ior: 1.5`, `thickness`, and low `roughness`.
- **GPU cost:** High. It needs a copy of the picture behind it, and double-sided glass can be drawn twice (estimate).
- **Common mistakes:** Setting `opacity` below 1 as well. Leaving `thickness` at 0, so nothing bends. Expecting glass to show through other glass, which may be missing from the copy (not verified on WebGPU).
- **Cheaper:** `transparent: true` with low opacity, a strong environment reflection and low roughness.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/webgpu_materials_transmission.html
- **Status:** Run in GLSL (`templates/midnight-cafe/src/umbrella.js`). WebGPU route: Read.
