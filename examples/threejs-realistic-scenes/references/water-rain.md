# Water and Rain

**Status** says how far each entry was checked, on three.js r188:
- **Run**: ran in the WebGPU and TSL lake in `templates/webgpu-lake/`, on WebGPU and on the WebGL 2 fallback.
- **Run in GLSL**: runs in a bundled WebGL example. The WebGPU route is described, not run.
- **Read**: the class and its options were read in the r188 source, not run.
- **Not verified**: general knowledge. Check it before relying on it.

**GPU cost** marked "measured" is from that lake at 1920x1080, low quality, on a Radeon RX 9070 XT
(whole frame 2.2 ms). Everything else is an estimate. Source links were checked to open. The
three.js sources were read; the articles are for background.

## Planar reflection

- **What:** Draws the scene a second time from below the water to make a true mirror.
- **Use when:** One flat lake, pool or wet floor.
- **Not when:** The surface is curved, or there are several at different heights.
- **How:** `reflector({ resolutionScale: 0.5, bounces: false })` from `three/tsl`. Add `mirror.target` to the mesh, facing along its local +z, and mix it in with Fresnel. Ready-made: `WaterMesh` from `three/addons/objects/WaterMesh.js`.
- **GPU cost:** Medium: the scene is drawn again. 0.46 ms at half size, mirror and ripples together (measured).
- **Common mistakes:** White specks along the shore, where ripples read past the clipped waterline: raise the mirror plane slightly (0.5 m worked) and only shift downwards on screen. Lowering it makes them worse. Rotating the geometry but not the target. Mirror strength with no Fresnel, so water looks like metal. Forgetting that fog must be in the reflection too.
- **Cheaper:** `resolutionScale` 0.25, hide small objects from the mirror, or reflect only the environment map.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/src/nodes/utils/ReflectorNode.js
- **Status:** Run. `WaterMesh`: Read.

## Animated normals

- **What:** Tilts the light on a flat surface with moving ripples. No vertex moves.
- **Use when:** Calm to lightly windy water.
- **Not when:** Waves are tall enough to change the outline. Displace the mesh.
- **How:** Two layers of noise, or a tiling normal map, drifting in different directions. Use the slope to shift the mirror lookup and the sun glint.
- **GPU cost:** Low (estimate). Not measured alone: see planar reflection.
- **Common mistakes:** One layer, which visibly slides. Ripples smaller than a pixel sparkle far away: weaken them with distance. The ripples' scale not matching the scene, so a lake looks like a puddle. TSL `time` inside `WaterMesh` can't be frozen for matching pictures.
- **Cheaper:** One normal map read twice at different scales.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/examples/jsm/objects/WaterMesh.js
- **Status:** Run.

## Wetness map

- **What:** A mask of where it is wet. Wet stone gets darker and smoother, and water fills the low places first.
- **Use when:** Rain, shores, washed floors.
- **Not when:** The material doesn't soak: metal, glass and glazed tile get smoother but not darker.
- **How:** TSL: multiply `colorNode` by about 0.5 to 0.7 and move `roughnessNode` towards 0.1 by wetness. In puddles, also flatten the normal.
- **GPU cost:** Very low (estimate).
- **Common mistakes:** Lowering roughness without darkening, which looks like plastic. The same wetness everywhere: use height, so puddles sit between stones. Raising `metalness`.
- **Cheaper:** One wetness number for the whole ground.
- **Source:** https://seblagarde.wordpress.com/2013/03/19/water-drop-3a-physically-based-wet-surfaces/
- **Status:** Run in GLSL (`templates/midnight-cafe/src/wet.js`). The dark wet shoreline in the lake: Run.

## Rain ripples

- **What:** Rings that grow and fade where drops land.
- **Use when:** Puddles or still water in rain, seen from near.
- **Not when:** Far away, or on ground with no standing water.
- **How:** Custom shader. Split the ground into cells. Each has a random drop time and place, and adds a ring to the normal.
- **GPU cost:** Low to medium: several cells and layers per pixel (estimate).
- **Common mistakes:** All rings in time with each other: give each cell its own start. Rings cut off at cell edges: also check neighbor cells, or keep rings inside. Rings on dry stone: multiply by the puddle mask.
- **Cheaper:** A small looping ripple normal texture.
- **Source:** https://seblagarde.wordpress.com/2013/01/03/water-drop-2b-dynamic-rain-and-its-effects/
- **Status:** Run in GLSL (`templates/midnight-cafe/src/wet.js`).

## Droplet refraction

- **What:** Each drop acts as a tiny lens that shows the scene behind it upside down.
- **Use when:** Close-ups of a wet window, lens or umbrella.
- **Not when:** Drops are only a few pixels wide.
- **How:** Custom shader. Build drop normals from cells, then read `viewportSharedTexture(screenUV.add(normal.xy.mul(strength)))`.
- **GPU cost:** Low to medium: one copy of the picture plus one read (estimate).
- **Common mistakes:** Shifting the picture without flipping it inside the drop. Equal drops in a grid: vary the size and skip cells. Reading past the screen edge: clamp. Drops that bring foreground objects into the background.
- **Cheaper:** Small bright highlights with no refraction.
- **Source:** https://github.com/mrdoob/three.js/blob/r188/src/nodes/display/ViewportSharedTextureNode.js
- **Status:** Run in GLSL (`templates/midnight-cafe/src/umbrella.js`). `viewportSharedTexture`: Read.
