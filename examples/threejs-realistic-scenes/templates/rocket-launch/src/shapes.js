import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const merge = (geometries) => mergeGeometries(geometries.map((g) => (g.index ? g.toNonIndexed() : g)));

const UP = new THREE.Vector3(0, 1, 0);

// Square steel section running from one point to another.
export function beam(from, to, thickness) {
  const a = new THREE.Vector3(...from);
  const along = new THREE.Vector3(...to).sub(a);
  const length = along.length();
  return new THREE.BoxGeometry(thickness, length, thickness)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, along.normalize()))
    .translate(...a.addScaledVector(along, length / 2));
}

export function pipe(points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 16, radius, 8);
}

// Flat-wound ring around the y axis.
export const hoop = (radius, tube, y) => new THREE.TorusGeometry(radius, tube, 6, 40).rotateX(Math.PI / 2).translate(0, y, 0);

function filled(geometry, name, itemSize, value) {
  const values = new Float32Array(geometry.attributes.position.count * itemSize).fill(value);
  return geometry.setAttribute(name, new THREE.BufferAttribute(values, itemSize));
}

export const tinted = (geometry, shade) => filled(geometry, "color", 3, shade);

// Shifts the surface pattern, so copies of a part do not share the same rust.
export const seededSurface = (geometry, seed) => filled(geometry, "pieceSeed", 1, seed);

export const castAndReceive = (root) => root.traverse((object) => {
  object.castShadow = true;
  object.receiveShadow = true;
});
