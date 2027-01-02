// Address options: ?t=4 freezes one moment, ?panel=0 hides the controls.
import * as THREE from "three";
import { createBulbs } from "./bulbs.js";
import { createCafes } from "./cafes.js";
import { createNight } from "./night.js";
import { createFilm } from "./film.js";
import { createFpsCounter, createPanel } from "./panel.js";
import { createPerson } from "./person.js";
import { createRain } from "./rain.js";
import { createStreet } from "./street.js";
import { createUmbrella } from "./umbrella.js";
import { createMirror, createRainState } from "./wet.js";
import { createWalker } from "./walker.js";
import { cameraAt, distance, LOOP } from "./walk.js";

function start() {
  const options = new URLSearchParams(location.search);
  const renderer = new THREE.WebGLRenderer({ powerPreference: "high-performance", preserveDrawingBuffer: options.has("t") });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  document.body.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fb4cc);
  const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 3000);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(3, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: -20, far: 40 });
  sun.shadow.normalBias = 0.012;
  renderer.shadowMap.enabled = true;
  const sky = new THREE.HemisphereLight(0xffffff, 0x8a8a90, 1.6);
  scene.add(sky, sun);

  const street = createStreet(scene);
  const rainState = createRainState();
  const cafes = createCafes(scene, renderer, street.road, rainState);
  const plain = createPerson(scene);
  const walker = createWalker(plain.person, cafes.lights);
  const night = createNight(scene, street.sea);
  const bulbs = createBulbs(scene, cafes.lights);
  const umbrella = createUmbrella(plain.umbrella, cafes.lights);
  const rain = createRain(scene, cafes.lights);
  const mirror = createMirror(renderer, scene, rainState, cafes.lights);
  const film = createFilm(renderer, cafes.lights);
  const weather = rainState.settings.rainState.value;
  for (const group of [street.boxes, plain.boxes, plain.plainUmbrella])
    group.traverse((part) => { if (part.isMesh) cafes.lights.light(part.material, { isWalker: group !== street.boxes }); });
  const daylight = scene.background;
  const effects = {
    "Detailed body": (on) => { walker.setVisible(on); plain.boxes.visible = !on; },
    "Parallax cobblestones": (on) => { cafes.setCobbles(on); street.rows.visible = !on; },
    "Varied buildings": (on) => { cafes.group.visible = on; street.boxes.visible = !on; },
    "Rooms behind windows": (on) => { cafes.rooms.settings.rooms.value = on ? 1 : 0; },
    "Night lighting": (on) => {
      night.setVisible(on);
      scene.background = on ? null : daylight;
      film.print.filmOn.value = on ? 1 : 0;
      sun.color.set(on ? 0x8fb0e8 : 0xffffff);
      sun.intensity = on ? 0.28 : 2;
      sun.position.copy(night.moon).multiplyScalar(14).add({ x: on ? -9 : 0, y: on ? 7 : 0, z: 0 });
      if (!on) sun.position.set(3, 8, 6);
      sky.color.set(on ? 0x35507c : 0xffffff);
      sky.groundColor.set(on ? 0x0b0d14 : 0x8a8a90);
      sky.intensity = on ? 0.14 : 1.6;
    },
    "Cafe lights": (on) => cafes.setLamps(on),
    "String bulbs": (on) => { bulbs.group.visible = on; street.cubes.visible = !on; cafes.lights.setBulbs(on); },
    "Rain": (on) => { rain.group.visible = on; },
    "Glass umbrella": (on) => { umbrella.group.visible = on; plain.plainUmbrella.visible = !on; },
    "Umbrella droplets": (on) => { umbrella.settings.drops.value = on ? 1 : 0; },
    "Wet surfaces": (on) => cafes.setWet(on),
    "Rain ripples": (on) => { weather.y = on ? 1 : 0; },
    "Puddle and sea reflections": (on) => { weather.z = on ? 1 : 0; night.setMirror(on); },
    "Sea fog": (on) => { film.on.fog = on; },
    "Depth of field": (on) => { film.on.focus = on; },
    "Motion blur": (on) => { film.on.motion = on; },
    "Halation": (on) => { film.print.halation.value = on ? 0.3 : 0; },
    "AgX tone mapping": (on) => { film.print.agx.value = on ? 1 : 0; },
    "Cloth simulation": (on) => { walker.state.simulated = on; },
  };
  createPanel(effects);
  for (const apply of Object.values(effects)) apply(true);
  document.getElementById("panel").hidden = options.get("panel") === "0";

  const shelter = new THREE.Vector3();
  function draw(t) {
    street.update(distance(t));
    cafes.update(distance(t));
    bulbs.update(distance(t), t);
    night.update(t);
    plain.update(t);
    walker.update(t);
    const view = cameraAt(t);
    camera.position.set(...view.position);
    camera.fov = view.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(...view.target);
    camera.updateMatrixWorld();
    cafes.lights.settings.walker.value.set(plain.person.position.x, 0, 1);
    cafes.lights.update(distance(t), camera);
    umbrella.update(t);
    plain.person.updateMatrixWorld(true);
    rain.update(t, umbrella.top(shelter));
    weather.w = (t / LOOP) % 1; // must return to exactly 0, or the rain would not loop
    const mirrored = Boolean(weather.z && weather.x);
    if (mirrored) mirror(camera, distance(t), [street.road, street.rows, cafes.kerbs, rain.group, umbrella.canopy]);
    // The mirror pass has already drawn this frame's shadows.
    renderer.shadowMap.autoUpdate = !mirrored;
    film.draw(scene, camera, t);
    renderer.shadowMap.autoUpdate = true;
  }

  if (options.has("t")) {
    draw(Number(options.get("t")));
  } else {
    const count = createFpsCounter();
    renderer.setAnimationLoop((ms) => {
      draw((ms / 1000) % LOOP);
      count();
    });
  }
  window.midnightWalk = { draw, renderer, effects, scene, camera };
}

// Lets the page show its loading message before the cloth simulation takes over.
setTimeout(start, 50);
