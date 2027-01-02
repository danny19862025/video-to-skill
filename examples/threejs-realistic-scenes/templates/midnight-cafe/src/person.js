// Plain person made of boxes, and the umbrella both versions carry.
import * as THREE from "three";
import { FOOT, pose } from "./walk.js";

const UP = new THREE.Vector3(0, 1, 0);
const flat = (color) => new THREE.MeshLambertMaterial({ color });

function part(parent, size, material, offset = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size).translate(...offset), material);
  parent.add(mesh);
  return mesh;
}

const from = new THREE.Vector3(), to = new THREE.Vector3();
function span(mesh, a, b) {
  from.set(...a);
  to.set(...b);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.scale.set(1, from.distanceTo(to), 1);
  mesh.quaternion.setFromUnitVectors(UP, to.sub(from).normalize());
}

export function createPerson(scene) {
  const person = new THREE.Group();
  person.position.x = -0.22;
  scene.add(person);
  const boxes = new THREE.Group();
  person.add(boxes);
  const coat = flat(0x39415a), trousers = flat(0x24262e), skin = flat(0xd9a78a), red = flat(0xc8242c), dark = flat(0x1c1c20);

  const legs = [0, 1].map(() => ({
    thigh: part(boxes, [0.14, 1, 0.15], trousers),
    shin: part(boxes, [0.11, 1, 0.12], trousers),
    foot: part(boxes, [0.09, 0.08, 0.27], dark, [0, -FOOT.ankle + 0.04, -0.07]),
  }));
  const hips = part(boxes, [0.36, 0.62, 0.27], coat, [0, -0.2, 0]);
  const chest = part(boxes, [0.42, 0.52, 0.25], coat);
  const head = part(boxes, [0.17, 0.23, 0.2], skin);
  part(head, [0.19, 0.17, 0.2], dark, [0, 0.06, 0.02]);
  const scarf = part(chest, [0.26, 0.12, 0.27], red, [0, 0.29, 0]);
  part(scarf, [0.13, 0.55, 0.04], red, [0.05, 0.02, 0.16]);

  const arms = [0, 1].map(() => ({ upper: part(boxes, [0.11, 1, 0.12], coat), lower: part(boxes, [0.09, 1, 0.1], coat) }));
  const hand = part(boxes, [0.08, 0.1, 0.09], skin);

  const umbrella = new THREE.Group(), plainUmbrella = new THREE.Group();
  person.add(umbrella);
  umbrella.add(plainUmbrella);
  part(plainUmbrella, [0.018, 0.92, 0.018], dark, [0, 0.4, 0]);
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 12, 4, 0, Math.PI * 2, 0, 1.05).translate(0, 0.19, 0),
    new THREE.MeshLambertMaterial({ color: 0xcfe4ee, transparent: true, opacity: 0.35, side: THREE.DoubleSide, flatShading: true, depthWrite: false }));
  plainUmbrella.add(canopy);

  const update = (t) => {
    const p = pose(t);
    p.legs.forEach((leg, i) => {
      span(legs[i].thigh, leg.hip, leg.knee);
      span(legs[i].shin, leg.knee, leg.ankle);
      legs[i].foot.position.set(...leg.ankle);
      legs[i].foot.rotation.x = leg.pitch;
    });
    hips.position.set(p.pelvis.x, p.pelvis.y, p.pelvis.z);
    hips.rotation.set(0, p.pelvis.yaw, p.pelvis.roll);
    chest.position.set(p.chest.x, p.chest.y - 0.1, p.chest.z);
    chest.rotation.set(-0.05, p.chest.yaw, p.chest.roll);
    head.position.set(p.head.x, p.head.y, p.head.z);

    const shoulder = (side) => [p.chest.x + side * 0.25, p.chest.y + 0.1, p.chest.z - side * 0.25 * Math.sin(p.chest.yaw)];
    const left = shoulder(-1), right = shoulder(1);
    const elbow = [left[0] - 0.03, left[1] - 0.28, left[2] - 0.28 * Math.sin(p.armSwing)];
    span(arms[0].upper, left, elbow);
    span(arms[0].lower, elbow, [elbow[0], elbow[1] - 0.24, elbow[2] - 0.24 * Math.sin(p.armSwing + 0.3)]);
    const grip = [p.chest.x + 0.2, p.chest.y - 0.02, p.chest.z - 0.27];
    const bent = [right[0] + 0.05, right[1] - 0.27, right[2] - 0.03];
    span(arms[1].upper, right, bent);
    span(arms[1].lower, bent, grip);
    hand.position.set(...grip);
    umbrella.position.set(...grip);
    umbrella.rotation.set(0.06, 0, 0.16);
  };
  return { person, boxes, umbrella, plainUmbrella, update };
}
