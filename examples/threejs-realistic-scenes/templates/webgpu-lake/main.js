// A small mountain lake on WebGPURenderer, TSL and RenderPipeline.
// ?quality=low|medium|high  ?off=name,name  ?t=4 freezes time  ?webgl=1 forces the WebGL 2 backend
import * as THREE from "three/webgpu";
import { pass, uniform } from "three/tsl";
import { rockMossSnow } from "./surface.js";
import { lake } from "./water.js";
import { heightFog } from "./mist.js";
import { forest } from "./trees.js";
import { SkyMesh } from "three/addons/objects/SkyMesh.js";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import { landGeometry } from "./land.js";

const query = new URLSearchParams(location.search);
const QUALITY = {
  low: { pixelRatio: 1, land: 400, shadow: 2048, trees: 1200, mirror: 0.5 },
  medium: { pixelRatio: 1, land: 560, shadow: 3072, trees: 2000, mirror: 0.75 },
  high: { pixelRatio: 1.5, land: 760, shadow: 4096, trees: 3500, mirror: 1 },
};
const qualityName = query.get("quality") in QUALITY ? query.get("quality") : "low";
const quality = QUALITY[qualityName];
const frozen = query.get("t");

const renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL: query.has("webgl") });
renderer.toneMapping = THREE.AgXToneMapping;
renderer.setPixelRatio(quality.pixelRatio);
document.body.append(renderer.domElement);
await renderer.init();
const backend = renderer.backend.isWebGPUBackend ? "WebGPU" : "WebGL 2";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fb6c9);
const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 3000);
const clock = uniform(0);
const sunDirection = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(74), THREE.MathUtils.degToRad(118));

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.copy(sunDirection).multiplyScalar(300);
const fill = new THREE.HemisphereLight(0xbcd3ea, 0x59604a, 1.5);
scene.add(sun, sun.target, fill);

const land = new THREE.Mesh(landGeometry(false, quality.land), new THREE.MeshStandardNodeMaterial({ color: 0x8a8a86, roughness: 1 }));
const plainWater = new THREE.MeshStandardNodeMaterial({ color: 0x35566b, roughness: 0.4 });
const { mesh: water, material: mirrorWater, rippleStrength } = lake({ clock, sunDirection, mirrorScale: quality.mirror });
scene.add(land, water);

const scenePass = pass(scene, camera);
// The pass stays in linear HDR. RenderPipeline applies AgX and sRGB once, after the last effect.
const pipeline = new THREE.RenderPipeline(renderer, scenePass);
// The threshold sits above the sky, which reaches about 2.5 near the sun. Lower, it cuts an arc across it.
const scenePlusBloom = scenePass.add(bloom(scenePass, 0.35, 0.5, 4));

const smoothLand = land.geometry;
const ridgedLand = landGeometry(true, quality.land);

const sky = new SkyMesh();
sky.scale.setScalar(2500);
sky.sunPosition.value.copy(sunDirection);
sky.cloudCoverage.value = 0;
sky.rayleigh.value = 1.6;
// The environment map leaves out the sun disc: the directional light already stands for it.
sky.showSunDisc.value = 0;
const skyOnly = new THREE.Scene().add(sky);
const skyLight = new THREE.PMREMGenerator(renderer).fromScene(skyOnly, 0, 1, 5000).texture;
sky.showSunDisc.value = 1;

// Nothing that casts a shadow moves, so the map is drawn once and kept.
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
sun.target.position.set(0, 0, -100);
sun.position.copy(sun.target.position).addScaledVector(sunDirection, 400);
Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 130, bottom: -130, near: 50, far: 800 });
sun.shadow.mapSize.setScalar(quality.shadow);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.25;
sun.shadow.autoUpdate = false;
land.castShadow = land.receiveShadow = true;

const trees = forest(quality.trees);
scene.add(trees);

const mist = heightFog({ sunDirection });

const greyLand = land.material;
const surfacedLand = rockMossSnow();

const effects = {
  terrain(on) { land.geometry = on ? ridgedLand : smoothLand; sun.shadow.needsUpdate = true; },
  surface(on) { land.material = on ? surfacedLand : greyLand; },
  sky(on) {
    if (on) scene.add(sky); else sky.removeFromParent();
    scene.environment = on ? skyLight : null;
    fill.visible = !on;
    sun.color.set(on ? 0xffdcb4 : 0xffffff);
    sun.intensity = on ? 8 : 3;
    scene.environmentIntensity = 0.55;
    renderer.toneMappingExposure = on ? 0.7 : 1;
  },
  // Trees stand on the ridged land, so they go away with it.
  trees(on) { trees.visible = on && land.geometry === ridgedLand; sun.shadow.needsUpdate = true; },
  shadows(on) { sun.castShadow = on; sun.shadow.needsUpdate = true; },
  reflection(on) { water.material = on ? mirrorWater : plainWater; },
  ripples(on) { rippleStrength.value = on ? 1 : 0; },
  mist(on) { scene.fogNode = on ? mist : null; },
  bloom(on) { pipeline.outputNode = on ? scenePlusBloom : scenePass; pipeline.needsUpdate = true; },
};

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener("resize", resize);
resize();

const panel = document.getElementById("panel");
const stats = document.getElementById("stats");
const off = (query.get("off") ?? "").split(",");
const switches = {};
for (const [name, apply] of Object.entries(effects)) {
  const box = Object.assign(document.createElement("input"), { type: "checkbox", checked: !off.includes(name) });
  const label = document.createElement("label");
  label.append(box, ` ${name}`);
  box.onchange = () => { apply(box.checked); if (name === "terrain") effects.trees(switches.trees.checked); };
  switches[name] = box;
  panel.append(label);
  apply(box.checked);
}
const picker = document.createElement("select");
picker.ariaLabel = "Quality";
for (const name in QUALITY) picker.append(new Option(name, name, false, name === qualityName));
picker.onchange = () => { query.set("quality", picker.value); location.search = query; };
panel.append(picker);
if (query.has("bare")) panel.hidden = true;

// Median GPU milliseconds. Times the loop's own render: pass() and reflector() redraw once per
// animation frame, so an extra render() in the same frame would time only the final quad.
const gpuTimer = new THREE.GPUTimer(renderer);
let gpuTimes = null;
async function gpuMilliseconds(count = 90) {
  gpuTimes = [];
  while (gpuTimes.length < count) await new Promise(requestAnimationFrame);
  const sorted = gpuTimes.sort((a, b) => a - b);
  gpuTimes = null;
  return sorted[sorted.length >> 1];
}

let frames = 0, since = performance.now();
renderer.setAnimationLoop((ms) => {
  const t = frozen === null ? ms / 1000 : Number(frozen);
  clock.value = t;
  camera.position.set(Math.sin(t * 0.15) * 2, 4.2, 62);
  camera.lookAt(-4, 15, -60);
  if (gpuTimes) gpuTimer.begin();
  pipeline.render();
  if (gpuTimes) gpuTimer.end().then((result) => gpuTimes?.push(result ? result.delta : NaN));
  frames++;
  const now = performance.now();
  if (now - since > 500) {
    window.fps = frames * 1000 / (now - since);
    stats.textContent = `${Math.round(fps)} FPS, ${(1000 / fps).toFixed(1)} ms, ${backend}`;
    frames = 0;
    since = now;
  }
});

window.lake = { renderer, backend, scene, pipeline, gpuMilliseconds };
