// Draws the recorded coat and scarf as smooth surfaces, plus the belt, buttons and fringe.
import * as THREE from "three";
import { COAT, coatAtRest, playClip, SCARF, WAIST_ROW } from "./garments.js";
import { followTorso } from "./rig.js";

// Adds points between the simulated ones along smooth curves, so folds don't look faceted.
class Surface {
  constructor(columns, rows, material, uv, detail = 2) {
    this.from = [columns, rows];
    this.size = [(columns - 1) * detail + 1, (rows - 1) * detail + 1];
    this.detail = detail;
    const [wide, tall] = this.size;
    this.middle = new Float32Array(wide * rows * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(wide * tall * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(wide * tall * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const coords = [], index = [];
    for (let r = 0; r < tall; r++)
      for (let c = 0; c < wide; c++) {
        coords.push((c / (wide - 1)) * uv[0], (r / (tall - 1)) * uv[1]);
        if (r < tall - 1 && c < wide - 1) { const i = r * wide + c; index.push(i, i + wide, i + 1, i + 1, i + wide, i + wide + 1); }
      }
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(coords, 2));
    geometry.setIndex(index);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  update(points) {
    const [columns, rows] = this.from, [wide, tall] = this.size, { detail, middle } = this;
    const position = this.mesh.geometry.attributes.position.array, normal = this.mesh.geometry.attributes.normal.array;
    spline(points, columns, rows, 3, columns * 3, middle, wide, 3, wide * 3, detail);
    spline(middle, rows, wide, wide * 3, 3, position, tall, wide * 3, 3, detail);
    for (let r = 0; r < tall; r++)
      for (let c = 0; c < wide; c++) {
        const l = (r * wide + Math.max(c - 1, 0)) * 3, m = (r * wide + Math.min(c + 1, wide - 1)) * 3;
        const u = (Math.max(r - 1, 0) * wide + c) * 3, d = (Math.min(r + 1, tall - 1) * wide + c) * 3, i = (r * wide + c) * 3;
        const ax = position[m] - position[l], ay = position[m + 1] - position[l + 1], az = position[m + 2] - position[l + 2];
        const bx = position[d] - position[u], by = position[d + 1] - position[u + 1], bz = position[d + 2] - position[u + 2];
        const nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax, size = Math.hypot(nx, ny, nz) || 1;
        normal[i] = nx / size; normal[i + 1] = ny / size; normal[i + 2] = nz / size;
      }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}

// Catmull-Rom along one direction of a grid.
function spline(from, count, lines, step, lineStep, to, newCount, newStep, newLineStep, detail) {
  for (let line = 0; line < lines; line++)
    for (let n = 0; n < newCount; n++) {
      const k = Math.min(Math.floor(n / detail), count - 2), s = n / detail - k;
      const a = line * lineStep + Math.max(k - 1, 0) * step, b = line * lineStep + k * step;
      const c = b + step, d = line * lineStep + Math.min(k + 2, count - 1) * step, out = line * newLineStep + n * newStep;
      const s2 = s * s, s3 = s2 * s;
      const wa = -0.5 * s3 + s2 - 0.5 * s, wb = 1.5 * s3 - 2.5 * s2 + 1, wc = -1.5 * s3 + 2 * s2 + 0.5 * s, wd = 0.5 * s3 - 0.5 * s2;
      for (let m = 0; m < 3; m++) to[out + m] = from[a + m] * wa + from[b + m] * wb + from[c + m] * wc + from[d + m] * wd;
    }
}

export function createClothing(parent, materials, record) {
  const coat = new Surface(COAT.columns, COAT.rows, materials.coat, [1.7, 1.07]);
  const scarf = new Surface(SCARF.columns, SCARF.rows, materials.scarf, [SCARF.width, SCARF.length], 3);
  const coatPoints = new Float32Array(COAT.columns * COAT.rows * 3), scarfPoints = new Float32Array(SCARF.columns * SCARF.rows * 3);

  // Half belt across the back: a raised strip that follows the coat's own surface.
  const REACH = 9, beltColumns = REACH * 2 + 1;
  const belt = new Surface(beltColumns, 3, materials.coat, [0.45, 0.05], 3);
  const beltPoints = new Float32Array(beltColumns * 9);
  const buttons = [-1, 1].map(() => {
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.005, 18).rotateX(Math.PI / 2), materials.button);
    button.castShadow = true;
    return button;
  });

  // Twisted tassels continue the last row of the scarf.
  const TASSELS = 21;
  const fringe = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0032, 0.0018, 1, 5).translate(0, -0.5, 0), materials.scarf, TASSELS);
  fringe.frustumCulled = false;
  fringe.castShadow = true;
  const group = new THREE.Group();
  group.add(coat.mesh, scarf.mesh, belt.mesh, fringe, ...buttons);
  parent.add(group);

  const p = new THREE.Vector3(), q = new THREE.Vector3(), along = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), scale = new THREE.Vector3();
  const rest = Array.from({ length: COAT.columns * COAT.rows }, (_, i) => coatAtRest(i % COAT.columns, Math.floor(i / COAT.columns)));

  return {
    group,
    update(t, body, simulated) {
      if (simulated) {
        playClip(record.coat, t, coatPoints);
        playClip(record.scarf, t, scarfPoints);
      } else {
        // Switched off: both garments hang stiffly from the torso.
        rest.forEach((point, i) => followTorso(...point, body, p).toArray(coatPoints, i * 3));
        for (let i = 0; i < scarfPoints.length / 3; i++) {
          const c = (i % SCARF.columns) / (SCARF.columns - 1) - 0.5, r = Math.floor(i / SCARF.columns) / (SCARF.rows - 1);
          followTorso(0.035 + c * SCARF.width * 0.8, 1.475 - r * SCARF.length, 0.17 + 0.06 * r, body, p).toArray(scarfPoints, i * 3);
        }
      }
      coat.update(coatPoints);
      scarf.update(scarfPoints);

      const [wide] = coat.size, skin = coat.mesh.geometry.attributes, last = COAT.columns - 1;
      const onCoat = (column, row, out, lift) => {
        const c = ((column % last) + last) % last, i = row * 2 * wide + c * 2;
        return out.fromBufferAttribute(skin.position, i).addScaledVector(q.fromBufferAttribute(skin.normal, i), lift);
      };
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < beltColumns; c++) {
          const end = Math.abs(c - REACH) === REACH;
          onCoat(c - REACH, WAIST_ROW - 1 + r, p, end ? 0.002 : 0.013).toArray(beltPoints, (r * beltColumns + c) * 3);
        }
      belt.update(beltPoints);
      buttons.forEach((button, k) => {
        onCoat((k ? 1 : -1) * (REACH - 1.5 - 0.5), WAIST_ROW, button.position, 0.016);
        button.quaternion.setFromUnitVectors(along.set(0, 0, 1), q);
      });

      const cloth = scarf.mesh.geometry.attributes.position, [across, down] = scarf.size;
      for (let k = 0; k < TASSELS; k++) {
        const c = Math.round((k / (TASSELS - 1)) * (across - 1)), end = (down - 1) * across + c;
        p.fromBufferAttribute(cloth, end);
        along.copy(p).sub(q.fromBufferAttribute(cloth, end - across * 4)).normalize();
        along.y -= 0.35;
        fringe.setMatrixAt(k, matrix.compose(p, turn.setFromUnitVectors(DOWN, along.normalize()), scale.set(1, 0.06 + 0.012 * Math.sin(k * 7), 1)));
      }
      fringe.instanceMatrix.needsUpdate = true;
    },
  };
}
