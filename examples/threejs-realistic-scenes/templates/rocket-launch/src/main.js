import * as THREE from "three";
import { captureSky, createSky, sunlight } from "./atmosphere.js";
import { bakeCollapse, recordedState } from "./collapse.js";
import { CAMERA, LOOP, ROCKET, SUN_DIRECTION, rocketClimb } from "./config.js";
import { createFlame, createSmoke } from "./exhaust.js";
import { createReflections, setRealMaterials } from "./materials.js";
import { createPipeline } from "./pipeline.js";
import { createFireLight } from "./fire.js";
import { createRocket } from "./rocket.js";
import { castAndReceive } from "./shapes.js";
import { configureNearShadow, renderFarShadow, setShadows } from "./shadows.js";
import { SMOKE_QUALITY, smokeUniforms } from "./smokeVolume.js";
import { createTerrain } from "./terrain.js";
import { createTower } from "./tower.js";

const FADE = 0.3;
const stage = document.querySelector("#stage");
const fade = document.querySelector("#fade");
const fps = document.querySelector("#fps");

const renderer = new THREE.WebGLRenderer({ powerPreference: "high-performance" });
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const plainSky = new THREE.Color("#a9bccb");
const dome = createSky();
const sun = new THREE.DirectionalLight();
configureNearShadow(sun);
renderer.shadowMap.enabled = true;
const fill = new THREE.HemisphereLight("#dfe8ef", "#77726c", 1.4);
scene.add(dome, sun, sun.target, fill);
const plainReflections = createReflections(renderer);
const duskReflections = captureSky(renderer, dome);
scene.environmentIntensity = 0.6;

const camera = new THREE.PerspectiveCamera(CAMERA.fov, 9 / 16, CAMERA.near, CAMERA.far);
camera.position.set(...CAMERA.position);
camera.lookAt(...CAMERA.target);
const pipeline = createPipeline(renderer, scene, camera);

const { rocket, setDetailed: setRocketDetailed } = createRocket();
castAndReceive(rocket);
const { flame, update: updateFlame } = createFlame();
rocket.add(flame);
const { tower, update: updateTower, setDetailed: setTowerDetailed } = createTower();
smokeUniforms.sunRay.value.set(...SUN_DIRECTION).normalize();
castAndReceive(tower);
const { light: fireLight, update: updateFire } = createFireLight();
scene.add(fireLight);
const { smoke, update: updateSmoke } = createSmoke();
castAndReceive(smoke);
const { terrain, setNatural, farCasters } = createTerrain();
scene.add(terrain, tower, rocket, smoke);

new ResizeObserver(() => {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  pipeline.resize(renderer.domElement.width, renderer.domElement.height);
}).observe(stage);

const lighting = { pbr: true, dusk: true };
function light(change) {
  const { pbr, dusk } = Object.assign(lighting, change);
  sun.color.copy(dusk ? sunlight.color : new THREE.Color("#ffffff"));
  sun.intensity = dusk ? sunlight.intensity : 2.4;
  // Flat materials would pick up the environment too, so they get the plain fill light instead.
  scene.environment = pbr ? (dusk ? duskReflections : plainReflections) : null;
  scene.environmentIntensity = dusk ? 1 : 0.6;
  smokeUniforms.sunColor.value.copy(sun.color).multiplyScalar(sun.intensity);
  smokeUniforms.skyColor.value.set(...(dusk ? [0.2, 0.25, 0.34] : [0.42, 0.5, 0.56]));
  fill.intensity = pbr ? (dusk ? 0 : 0.35) : 1.4;
}

const params = new URLSearchParams(location.search);

// ?off=modeling starts with that technique switched off.
const startOff = (params.get("off") ?? "").split(",");
function addSwitch(name, label, apply) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = !startOff.includes(name);
  input.addEventListener("change", () => apply(input.checked));
  const row = document.createElement("label");
  row.append(input, label);
  document.querySelector("#switches").append(row);
  apply(input.checked);
}
// ?smoke=high starts with that smoke quality.
function addQualityPicker() {
  const select = document.createElement("select");
  for (const name of Object.keys(SMOKE_QUALITY)) select.add(new Option(name, name));
  if (params.get("smoke") in SMOKE_QUALITY) select.value = params.get("smoke");
  const apply = () => pipeline.setSmokeQuality(select.value);
  select.addEventListener("change", apply);
  const row = document.createElement("label");
  row.append("Smoke quality", select);
  document.querySelector("#switches").append(row);
  apply();
}

addSwitch("modeling", "1. Procedural modeling", (on) => {
  setRocketDetailed(on);
  setTowerDetailed(on);
});

addSwitch("warping", "2. Domain warping", (on) => {
  setNatural(on);
  renderFarShadow(renderer, farCasters(on));
});

addSwitch("pbr", "3. PBR materials", (on) => {
  setRealMaterials(scene, on);
  light({ pbr: on });
});

addSwitch("shadows", "4. Shadow mapping", (on) => setShadows(sun, on));

addSwitch("atmosphere", "5. Atmospheric scattering", (on) => {
  light({ dusk: on });
  dome.visible = on;
  scene.background = on ? null : plainSky;
  pipeline.setAtmosphere(on);
});

let realFire = true;
addSwitch("fire", "6. Blackbody radiation", (on) => { realFire = on; });

addSwitch("smoke", "7. Raymarched smoke", (on) => {
  smoke.visible = !on;
  pipeline.setSmoke(on);
});
addQualityPicker();

const collapse = await bakeCollapse();
let simulated = null;
addSwitch("physics", "8. Rigid-body physics", (on) => {
  simulated = on ? (i, t) => recordedState(collapse, i, t) : null;
});

// ?t=4 freezes the shot at 4 seconds, for repeatable screenshots.
const frozen = params.get("t");
const frozenTime = frozen === null ? null : THREE.MathUtils.clamp(Number(frozen) || 0, 0, LOOP);

let frames = 0;
let countedFrom = performance.now();
function countFrame(now) {
  frames++;
  if (now - countedFrom < 500) return;
  fps.value = `${Math.round((frames * 1000) / (now - countedFrom))} fps`;
  frames = 0;
  countedFrom = now;
}

fade.textContent = "";
const start = performance.now();
renderer.setAnimationLoop((now) => {
  const t = frozenTime ?? (Math.max(0, now - start) / 1000) % LOOP;
  rocket.position.y = ROCKET.nozzleY + rocketClimb(t);
  updateFlame(t);
  flame.visible &&= !realFire;
  updateFire(t, realFire);
  smokeUniforms.time.value = t;
  smokeUniforms.nozzleY.value = rocket.position.y;
  smokeUniforms.firePlace.value.copy(fireLight.position);
  smokeUniforms.fireLight.value.copy(fireLight.color).multiplyScalar(fireLight.intensity);
  updateTower(t, simulated);
  updateSmoke(t);
  fade.style.opacity = frozenTime === null ? Math.max(0, 1 - Math.min(t, LOOP - t) / FADE) : 0;
  pipeline.render();
  countFrame(now);
});
