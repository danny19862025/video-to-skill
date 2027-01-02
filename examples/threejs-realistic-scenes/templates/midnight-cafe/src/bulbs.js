// Strings of bulbs hanging in catenary curves, the shape a loose cable takes under its own
// weight: y = a * cosh(x / a). All bulbs are one instanced mesh, and so are all cables.
import * as THREE from "three";
import { STRING } from "./lights.js";
import { seeded } from "./random.js";
import { FAR, groundY, HALF_WIDTH, HOUSE } from "./street.js";
import { LOOP, PERIOD } from "./walk.js";

const PER_STRING = 17;

// Finds the curve that sags by the wanted amount between two walls.
export function catenary(half, sag) {
  let low = 0.05, high = 1e4;
  for (let i = 0; i < 80; i++) {
    const a = Math.sqrt(low * high);
    if (a * (Math.cosh(Math.min(half / a, 700)) - 1) > sag) low = a; else high = a;
  }
  const a = Math.sqrt(low * high);
  return (x) => a * (Math.cosh(x / a) - Math.cosh(half / a)); // 0 at the walls, -sag in the middle
}

export function createBulbs(scene, lights) {
  const curve = catenary(HALF_WIDTH, STRING.sag);
  const group = new THREE.Group();
  scene.add(group);

  const path = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => {
    const x = -HALF_WIDTH + (i / 40) * HALF_WIDTH * 2;
    return new THREE.Vector3(x, curve(x), 0);
  }));
  const count = Math.round((FAR + 12) / HOUSE), perRepeat = Math.round(PERIOD / HOUSE);
  const dark = lights.light(new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.6 }));
  const cables = new THREE.InstancedMesh(new THREE.TubeGeometry(path, 60, 0.0065, 5), dark, count);

  const outline = [[0, -0.047], [0.016, -0.044], [0.028, -0.033], [0.033, -0.016], [0.03, 0.002], [0.02, 0.02], [0.013, 0.032]];
  const glass = new THREE.LatheGeometry(outline.map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const bulbs = new THREE.InstancedMesh(glass, new THREE.MeshBasicMaterial({ color: 0xffffff }), count * PER_STRING);
  const sockets = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.016, 0.045, 8).translate(0, 0.052, 0), dark, count * PER_STRING);

  const random = seeded(5);
  const looks = Array.from({ length: perRepeat * PER_STRING }, () => {
    const warmth = random(), strength = random() < 0.04 ? 0.25 : 0.8 + 0.4 * random();
    return new THREE.Color(1, 0.55 + 0.12 * warmth, 0.2 + 0.12 * warmth).multiplyScalar(9 * strength);
  });
  for (const mesh of [cables, bulbs, sockets]) { mesh.frustumCulled = false; group.add(mesh); }
  for (let i = 0; i < count * PER_STRING; i++) bulbs.setColorAt(i, looks[i % looks.length]);

  const string = new THREE.Matrix4(), turn = new THREE.Matrix4(), place = new THREE.Matrix4(), spin = new THREE.Matrix4();
  return {
    group,
    update(walked, t) {
      const first = Math.floor(walked / HOUSE + 1e-9), shift = walked - first * HOUSE;
      for (let s = 0; s < count; s++) {
        const number = (((s - first) % perRepeat) + perRepeat) % perRepeat;
        const z = 12 - s * HOUSE + shift;
        // The breeze swings each string a whole number of times per loop, so the loop closes.
        const swing = 0.09 * Math.sin((t / LOOP) * Math.PI * 2 * (9 + number) + number * 2.1) + 0.05;
        string.makeTranslation(0, groundY(z) + STRING.high, z).multiply(turn.makeRotationX(-swing));
        cables.setMatrixAt(s, string);
        for (let b = 0; b < PER_STRING; b++) {
          const x = ((b + 0.5) / PER_STRING - 0.5) * 2 * HALF_WIDTH, i = s * PER_STRING + b;
          place.makeTranslation(x, curve(x) - 0.075, 0).multiply(spin.makeRotationX(swing * 0.6)).premultiply(string);
          bulbs.setMatrixAt(i, place);
          sockets.setMatrixAt(i, place);
          bulbs.setColorAt(i, looks[number * PER_STRING + b]);
        }
      }
      cables.instanceMatrix.needsUpdate = bulbs.instanceMatrix.needsUpdate = sockets.instanceMatrix.needsUpdate = bulbs.instanceColor.needsUpdate = true;
    },
  };
}
