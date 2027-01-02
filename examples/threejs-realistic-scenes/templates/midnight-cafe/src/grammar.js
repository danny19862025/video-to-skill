// Shape grammar for the houses. Each rule splits a part of the front into smaller parts:
//   house  -> shop + storey... + roof
//   shop   -> pillar + (door | cafe window)... + sign + awning? + terrace
//   storey -> bay...
//   bay    -> wall with a real opening + frame + room + (shutters | balcony | flower box | nothing)
// Fronts face +x. y is up and z runs along the street.
import * as THREE from "three";
import { seeded } from "./random.js";

export const KIND = { plaster: 0, brick: 1, stone: 2, wood: 3, metal: 4, awning: 5, tiles: 6, leaves: 7, flame: 8 };
const NAMES = ["Café de la Mer", "Le Petit Phare", "Osteria Luna", "Bistro Minuit", "La Lanterne", "Café Corail", "Il Vecchio Molo", "Chez Odette", "Boulangerie", "Vino & Sale"];
const WALLS = [0xc9a27a, 0xb8674c, 0x8fa08e, 0xd4c3a0, 0x9a8f86, 0xc78f7d, 0x8694a6, 0xd0b483, 0xa86a58, 0xb9b09c];
const TRIMS = [0xe4dccb, 0xd8cfc0, 0xefe8da, 0x6b5a4c];
const PAINTS = [0x24423d, 0x5a2326, 0x27364d, 0x3c3a2e, 0x6a3f24, 0x2e4a33, 0x48303f];
const IRON = 0x1c1d20;
const BACK = 5;

class Parts {
  constructor() {
    this.solid = { position: [], normal: [], color: [], kind: [] };
    this.glass = { position: [], normal: [], room: [], look: [] };
    this.sign = { position: [], normal: [], uv: [] };
    this.shade = { position: [], uv: [] };
    this.tint = new THREE.Color();
  }

  add(geometry, color, kind) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    const { position, normal } = flat.attributes;
    this.tint.set(color);
    for (const value of position.array) this.solid.position.push(value);
    for (const value of normal.array) this.solid.normal.push(value);
    for (let i = 0; i < position.count; i++) {
      this.solid.color.push(this.tint.r, this.tint.g, this.tint.b);
      this.solid.kind.push(kind);
    }
  }

  box(x0, x1, y0, y1, z0, z1, color, kind) {
    this.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), color, kind);
  }

  // Four corners, listed counter-clockwise as seen from the front.
  quad(a, b, c, d, color, kind) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
    geometry.computeVertexNormals();
    this.add(geometry, color, kind);
  }

  wall(x, y0, y1, z0, z1, color, kind) {
    if (y1 - y0 < 1e-4 || z1 - z0 < 1e-4) return;
    this.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], color, kind);
  }

  bar(from, to, radius, color, kind, sides = 6) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const geometry = new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), sides, 1);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
    this.add(geometry.translate(...a.add(b).multiplyScalar(0.5)), color, kind);
  }

  pane(x, y0, y1, z0, z1, room, look) {
    this.glass.position.push(x, y0, z1, x, y0, z0, x, y1, z0, x, y0, z1, x, y1, z0, x, y1, z1);
    for (let i = 0; i < 6; i++) { this.glass.normal.push(1, 0, 0); this.glass.room.push(...room); this.glass.look.push(...look); }
  }

  // A soft dark patch on the pavement where furniture blocks the light.
  patch(x, z, radius) {
    const y = 0.074;
    this.shade.position.push(x - radius, y, z + radius, x + radius, y, z + radius, x + radius, y, z - radius, x - radius, y, z + radius, x + radius, y, z - radius, x - radius, y, z - radius);
    this.shade.uv.push(-1, 1, 1, 1, 1, -1, -1, 1, 1, -1, -1, -1);
  }

  label(x, y0, y1, z0, z1, row) {
    const v0 = 1 - (row + 1) / NAMES.length, v1 = 1 - row / NAMES.length;
    this.sign.position.push(x, y0, z1, x, y0, z0, x, y1, z0, x, y0, z1, x, y1, z0, x, y1, z1);
    this.sign.uv.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1);
    for (let i = 0; i < 6; i++) this.sign.normal.push(1, 0, 0);
  }
}

// A stretch of wall with a hole in it, optionally arched, and the sides of the hole.
function opening(parts, cell, hole, { x, deep, color, kind, arch = 0 }) {
  const { y0, y1, z0, z1 } = cell, spring = hole.y1 - arch;
  parts.wall(x, y0, hole.y0, z0, z1, color, kind);
  parts.wall(x, hole.y0, y1, z0, hole.z0, color, kind);
  parts.wall(x, hole.y0, y1, hole.z1, z1, color, kind);
  const steps = arch ? 10 : 1, middle = (hole.z0 + hole.z1) / 2, half = (hole.z1 - hole.z0) / 2;
  const top = (z) => spring + arch * Math.sqrt(Math.max(0, 1 - ((z - middle) / half) ** 2));
  for (let i = 0; i < steps; i++) {
    const a = hole.z0 + ((hole.z1 - hole.z0) * i) / steps, b = hole.z0 + ((hole.z1 - hole.z0) * (i + 1)) / steps;
    parts.quad([x, top(b), b], [x, top(a), a], [x, y1, a], [x, y1, b], color, kind);
    parts.quad([x - deep, top(a), a], [x, top(a), a], [x, top(b), b], [x - deep, top(b), b], color, kind);
  }
  parts.quad([x, hole.y0, hole.z0], [x - deep, hole.y0, hole.z0], [x - deep, spring, hole.z0], [x, spring, hole.z0], color, kind);
  parts.quad([x - deep, hole.y0, hole.z1], [x, hole.y0, hole.z1], [x, spring, hole.z1], [x - deep, spring, hole.z1], color, kind);
  parts.quad([x - deep, hole.y0, hole.z1], [x - deep, hole.y0, hole.z0], [x, hole.y0, hole.z0], [x, hole.y0, hole.z1], color, kind);
}

function frame(parts, hole, x, color, columns, bars, thick = 0.05) {
  const { y0, y1, z0, z1 } = hole, kind = KIND.wood;
  parts.box(x - 0.04, x + 0.02, y0, y0 + thick, z0, z1, color, kind);
  parts.box(x - 0.04, x + 0.02, y1 - thick, y1, z0, z1, color, kind);
  for (let i = 0; i <= columns; i++) {
    const z = z0 + ((z1 - z0) * i) / columns, w = i === 0 || i === columns ? thick : thick * 0.7;
    const at = Math.min(Math.max(z, z0 + w / 2), z1 - w / 2);
    parts.box(x - 0.04, x + 0.02, y0, y1, at - w / 2, at + w / 2, color, kind);
  }
  for (const share of bars) {
    const y = y0 + (y1 - y0) * share;
    parts.box(x - 0.035, x + 0.012, y - thick * 0.3, y + thick * 0.3, z0, z1, color, kind);
  }
}

function leaves(parts, random, x, y, z, spread, count, flowers) {
  for (let i = 0; i < count; i++) {
    const size = 0.014 + 0.016 * random();
    const bloom = flowers && random() < 0.3;
    const leaf = new THREE.CircleGeometry(1, 6).scale(size, size * (bloom ? 1 : 2.1), 1).rotateX((random() - 0.5) * 2.4).rotateY(random() * 6.3);
    leaf.translate(x + (random() - 0.5) * spread[0], y + random() ** 0.8 * spread[1], z + (random() - 0.5) * spread[2]);
    parts.add(leaf, bloom ? flowers : new THREE.Color(0x3d5a2c).multiplyScalar(0.6 + random() * 0.8), KIND.leaves);
  }
}

function bay(parts, random, cell, style, x) {
  const { z0, z1, y0, y1 } = cell, middle = (z0 + z1) / 2, tall = style.window === "french";
  const half = Math.min(0.52, (z1 - z0) * 0.3);
  const hole = { z0: middle - half, z1: middle + half, y0: y0 + (tall ? 0.12 : 0.78), y1: y1 - 0.42 };
  const arch = style.window === "arched" ? half * 0.75 : 0;
  opening(parts, cell, hole, { x, deep: 0.2, color: style.wall, kind: style.wallKind, arch });
  frame(parts, hole, x - 0.16, style.trim, 2, tall ? [0.35, 0.7] : [0.62]);
  const lit = random() < 0.42 ? 0.6 + 0.4 * random() : 0.04;
  parts.pane(x - 0.17, hole.y0, hole.y1, hole.z0, hole.z1, [z0 + 0.1, z1 - 0.1, y0 + 0.05, y1 - 0.15], [3, random(), 1, lit]);

  // Stone surround and sill.
  const edge = 0.1, out = x + 0.035;
  if (!arch) parts.box(x - 0.02, out + 0.02, hole.y1, hole.y1 + 0.14, hole.z0 - edge, hole.z1 + edge, style.trim, KIND.stone);
  parts.box(x - 0.02, out, hole.y0, hole.y1 - arch, hole.z0 - edge, hole.z0, style.trim, KIND.stone);
  parts.box(x - 0.02, out, hole.y0, hole.y1 - arch, hole.z1, hole.z1 + edge, style.trim, KIND.stone);
  parts.box(x - 0.18, x + 0.09, hole.y0 - 0.07, hole.y0, hole.z0 - edge, hole.z1 + edge, style.trim, KIND.stone);

  if (style.shutters)
    for (const side of [-1, 1]) {
      const near = side < 0 ? hole.z0 - edge : hole.z1 + edge, far = near + side * half * 0.92;
      const [a, b] = [Math.min(near, far), Math.max(near, far)];
      if (a < z0 || b > z1) continue;
      parts.box(x + 0.01, x + 0.045, hole.y0, hole.y1, a, b, style.paint, KIND.wood);
      for (let y = hole.y0 + 0.08; y < hole.y1 - 0.08; y += 0.055)
        parts.box(x + 0.04, x + 0.06, y, y + 0.032, a + 0.05, b - 0.05, style.paint, KIND.wood);
    }

  if (tall) {
    const wide = half + 0.28, depth = 0.5;
    parts.box(x, x + depth, y0 + 0.02, y0 + 0.12, middle - wide, middle + wide, style.trim, KIND.stone);
    for (const z of [middle - wide + 0.12, middle + wide - 0.12]) parts.box(x, x + depth * 0.7, y0 - 0.16, y0 + 0.02, z - 0.06, z + 0.06, style.trim, KIND.stone);
    const rail = (from, to) => parts.bar(from, to, 0.0085, IRON, KIND.metal, 4);
    const x1 = x + depth - 0.04, low = y0 + 0.18, high = y0 + 1.02;
    for (const y of [low, high]) {
      rail([x1, y, middle - wide + 0.03], [x1, y, middle + wide - 0.03]);
      for (const z of [middle - wide + 0.03, middle + wide - 0.03]) rail([x, y, z], [x1, y, z]);
    }
    const bars = Math.round((wide * 2) / 0.135);
    for (let i = 0; i <= bars; i++) { const z = middle - wide + 0.03 + ((wide * 2 - 0.06) * i) / bars; rail([x1, low - 0.06, z], [x1, high, z]); }
  } else if (random() < 0.45) {
    parts.box(x + 0.04, x + 0.24, hole.y0 - 0.02, hole.y0 + 0.15, hole.z0, hole.z1, 0x6b3b26, KIND.wood);
    leaves(parts, random, x + 0.14, hole.y0 + 0.13, middle, [0.24, 0.24, half * 2], 170, [0xb8322f, 0xd98aa0, 0xe6e0d0][Math.floor(random() * 3)]);
  }
}

function chair(parts, random, x, z, face, color) {
  const turn = new THREE.Matrix4().makeRotationY(face).setPosition(x, 0, z);
  const spot = (a, b, c) => new THREE.Vector3(a, b, c).applyMatrix4(turn).toArray();
  const rod = (from, to, r = 0.011) => parts.bar(spot(...from), spot(...to), r, IRON, KIND.metal, 5);
  parts.add(new THREE.CylinderGeometry(0.2, 0.19, 0.03, 16).translate(0, 0.455, 0).applyMatrix4(turn), color, KIND.wood);
  for (const [a, c] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) rod([a * 1.25, 0, c * 1.25], [a, 0.45, c]);
  parts.patch(x, z, 0.36);
  const ring = 9;
  for (let i = 0; i < ring; i++) {
    const at = (k) => { const s = (k / ring) * Math.PI; return [-0.19 * Math.cos(s), 0.45 + 0.43 * Math.sin(s) ** 0.6, -0.16 - 0.06 * Math.sin(s)]; };
    rod(at(i), at(i + 1), 0.013);
  }
  for (const a of [-0.07, 0, 0.07]) rod([a, 0.46, -0.17], [a, 0.86, -0.215], 0.007);
}

function terrace(parts, random, doorSide, paint) {
  const seat = [0x8a5a34, 0x6d3a28, paint][Math.floor(random() * 3)];
  for (const z of random() < 0.5 ? [-0.35 * doorSide, -1.6 * doorSide] : [-1.0 * doorSide]) {
    const x = 0.62 + random() * 0.08;
    parts.add(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 28).translate(x, 0.735, z), 0xcfc8ba, KIND.stone);
    parts.add(new THREE.CylinderGeometry(0.308, 0.308, 0.016, 28).translate(x, 0.73, z), 0x8d6b35, KIND.metal);
    parts.bar([x, 0, z], [x, 0.72, z], 0.022, IRON, KIND.metal, 8);
    parts.add(new THREE.CylinderGeometry(0.05, 0.2, 0.035, 16).translate(x, 0.02, z), IRON, KIND.metal);
    parts.patch(x, z, 0.5);
    chair(parts, random, x + 0.02, z + 0.47, Math.PI + (random() - 0.5) * 0.7, seat);
    chair(parts, random, x - 0.04, z - 0.47, (random() - 0.5) * 0.7, seat);
    if (random() < 0.7) parts.add(new THREE.CylinderGeometry(0.022, 0.016, 0.06, 10).translate(x + 0.1, 0.778, z - 0.06), 0xe8e4da, KIND.stone);
  }
  const z = doorSide * 2.12;
  parts.add(new THREE.CylinderGeometry(0.19, 0.14, 0.36, 18).translate(0.34, 0.18, z), 0x9a5438, KIND.stone);
  parts.patch(0.34, z, 0.38);
  const ball = random() < 0.5;
  if (!ball) parts.bar([0.34, 0.3, z], [0.34, 0.95, z], 0.018, 0x4a3524, KIND.wood);
  leaves(parts, random, 0.34, ball ? 0.34 : 0.85, z, ball ? [0.42, 0.55, 0.42] : [0.46, 0.5, 0.46], 520, 0);
}

function shop(parts, random, style, width, height, x, index) {
  const edge = width / 2, doorSide = random() < 0.5 ? -1 : 1, top = height - 0.72;
  const pillar = 0.24, doorWide = 0.98;
  const paint = style.paint, wood = KIND.wood;
  const room = [-edge + 0.15, edge - 0.15, 0.05, height - 0.2], look = [4.2, random(), 0, 1];
  const inner = edge - pillar, doorEdge = doorSide * (inner - doorWide - 0.14);
  const door = doorSide > 0 ? { z0: inner - doorWide, z1: inner } : { z0: -inner, z1: -inner + doorWide };
  const view = doorSide > 0 ? { z0: -inner, z1: doorEdge } : { z0: doorEdge, z1: inner };
  const arch = style.shopArch ? 0.38 : 0;

  for (const [cell, hole, bars, columns] of [
    [{ z0: view.z0 - 0.07, z1: view.z1 + 0.07 }, { ...view, y0: 0.62, y1: top }, [0.76], style.shopPanes],
    [{ z0: door.z0 - 0.07, z1: door.z1 + 0.07 }, { ...door, y0: 0.09, y1: top }, [0.3, 0.76], 1],
  ]) {
    opening(parts, { ...cell, y0: 0, y1: height }, hole, { x, deep: 0.22, color: style.shopWood ? paint : style.wall, kind: style.shopWood ? wood : style.wallKind, arch });
    frame(parts, hole, x - 0.15, paint, columns, bars, 0.07);
    parts.pane(x - 0.16, hole.y0, hole.y1, hole.z0, hole.z1, room, look);
  }
  // Solid wall behind the pillars and between door and window.
  const cuts = [-edge, ...[view.z0 - 0.07, view.z1 + 0.07, door.z0 - 0.07, door.z1 + 0.07].sort((a, b) => a - b), edge];
  for (let i = 0; i < cuts.length; i += 2) parts.wall(x, 0, height, cuts[i], cuts[i + 1], style.wall, style.wallKind);
  parts.box(x - 0.15, x - 0.1, 0.09, 0.72, door.z0 + 0.07, door.z1 - 0.07, paint, wood);
  parts.bar([x - 0.08, 0.95, door.z0 + (doorSide > 0 ? 0.12 : doorWide - 0.12)], [x - 0.08, 1.3, door.z0 + (doorSide > 0 ? 0.12 : doorWide - 0.12)], 0.014, 0xa8843f, KIND.metal);
  parts.box(x - 0.2, x + 0.16, 0, 0.09, door.z0 - 0.05, door.z1 + 0.05, 0x8d8a84, KIND.stone);
  const panels = 3;
  for (let i = 0; i < panels; i++) {
    const z = view.z0 + ((view.z1 - view.z0) * (i + 0.5)) / panels, half = (view.z1 - view.z0) / panels / 2 - 0.08;
    parts.box(x, x + 0.025, 0.14, 0.52, z - half, z + half, paint, wood);
  }
  for (const side of [-1, 1]) {
    parts.box(x - 0.02, x + 0.07, 0, height - 0.55, side * (edge - 0.1) - 0.1, side * (edge - 0.1) + 0.1, style.shopWood ? paint : style.trim, style.shopWood ? wood : KIND.stone);
    parts.box(x - 0.02, x + 0.1, 0, 0.3, side * (edge - 0.1) - 0.12, side * (edge - 0.1) + 0.12, style.trim, KIND.stone);
  }

  // Sign board with a moulding above it.
  parts.box(x, x + 0.08, height - 0.6, height - 0.18, -edge + 0.06, edge - 0.06, paint, wood);
  parts.box(x, x + 0.17, height - 0.18, height - 0.1, -edge + 0.02, edge - 0.02, style.trim, wood);
  parts.label(x + 0.085, height - 0.57, height - 0.21, -1.7, 1.7, index);

  if (style.awning) {
    const out = 1.05, high = height - 0.62, low = high - 0.42, a = view.z0 - 0.12, b = view.z1 + 0.12;
    parts.quad([x + out, low, b], [x + out, low, a], [x + 0.05, high, a], [x + 0.05, high, b], style.awning, KIND.awning);
    parts.quad([x + 0.05, high - 0.01, b], [x + 0.05, high - 0.01, a], [x + out, low - 0.01, a], [x + out, low - 0.01, b], style.awning, KIND.awning);
    const flaps = Math.round((b - a) / 0.22);
    for (let i = 0; i < flaps; i++) {
      const p = a + ((b - a) * i) / flaps, q = a + ((b - a) * (i + 1)) / flaps, m = (p + q) / 2;
      parts.quad([x + out, low - 0.13, q], [x + out, low - 0.13, p], [x + out, low, p], [x + out, low, q], style.awning, KIND.awning);
      parts.quad([x + out, low - 0.18, m + 0.05], [x + out, low - 0.18, m - 0.05], [x + out, low - 0.13, p], [x + out, low - 0.13, q], style.awning, KIND.awning);
    }
    for (const z of [a + 0.02, b - 0.02]) parts.bar([x + 0.02, high - 0.75, z], [x + out - 0.02, low + 0.01, z], 0.011, IRON, KIND.metal);
  }

  // Wall lantern beside the door.
  const z = doorEdge + doorSide * 0.07, y = height - 0.95;
  const lantern = [x + 0.3, y, z];
  parts.bar([x, y + 0.24, z], [x + 0.3, y + 0.24, z], 0.012, IRON, KIND.metal);
  parts.bar([x, y + 0.05, z], [x + 0.18, y + 0.24, z], 0.009, IRON, KIND.metal);
  parts.add(new THREE.ConeGeometry(0.11, 0.09, 6).translate(x + 0.3, y + 0.17, z), IRON, KIND.metal);
  parts.add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 6).translate(x + 0.3, y - 0.13, z), IRON, KIND.metal);
  parts.add(new THREE.CylinderGeometry(0.062, 0.042, 0.2, 6).translate(x + 0.3, y, z), 0xffb066, KIND.flame);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    parts.bar([x + 0.3 + 0.08 * Math.cos(a), y + 0.12, z + 0.08 * Math.sin(a)], [x + 0.3 + 0.05 * Math.cos(a), y - 0.12, z + 0.05 * Math.sin(a)], 0.005, IRON, KIND.metal, 4);
  }
  terrace(parts, random, doorSide, paint);
  return { lantern, view: { ...view, top } };
}

function roof(parts, random, style, width, base, x) {
  const edge = width / 2, slate = style.slate;
  if (style.roof === "mansard") {
    const high = base + 1.9, back = x - 0.75;
    for (const [a, b] of [[-edge, edge]]) parts.quad([x + 0.02, base, b], [x + 0.02, base, a], [back, high, a], [back, high, b], slate, KIND.tiles);
    parts.quad([back, high, edge], [back, high, -edge], [x - BACK, high + 0.5, -edge], [x - BACK, high + 0.5, edge], slate, KIND.tiles);
    for (const z of [-1.1, 1.1]) {
      parts.box(x - 0.85, x - 0.08, base + 0.25, base + 1.45, z - 0.46, z + 0.46, style.trim, KIND.wood);
      parts.box(x - 0.95, x + 0.02, base + 1.45, base + 1.56, z - 0.56, z + 0.56, slate, KIND.metal);
      const hole = { y0: base + 0.42, y1: base + 1.33, z0: z - 0.33, z1: z + 0.33 };
      parts.pane(x - 0.07, hole.y0, hole.y1, hole.z0, hole.z1, [z - 1, z + 1, base + 0.1, base + 2], [2.5, random(), 1, random() < 0.4 ? 0.8 : 0.03]);
      frame(parts, hole, x - 0.05, style.trim, 2, [0.5]);
    }
    for (const side of [-1, 1]) parts.add(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(
      side > 0 ? [x, base, edge, back, high, edge, x - BACK, base, edge, back, high, edge, x - BACK, high + 0.5, edge, x - BACK, base, edge]
        : [x, base, -edge, x - BACK, base, -edge, back, high, -edge, back, high, -edge, x - BACK, base, -edge, x - BACK, high + 0.5, -edge], 3))
      .setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 18 }, (_, i) => (i % 3 === 2 ? side : 0)), 3)), style.wall, style.wallKind);
  } else if (style.roof === "parapet") {
    parts.box(x - 0.3, x + 0.02, base, base + 0.7, -edge, edge, style.wall, style.wallKind);
    parts.box(x - 0.36, x + 0.09, base + 0.7, base + 0.8, -edge, edge, style.trim, KIND.stone);
  } else {
    const ridge = base + 1.55, middle = x - BACK / 2;
    parts.quad([x + 0.38, base - 0.1, edge], [x + 0.38, base - 0.1, -edge], [middle, ridge, -edge], [middle, ridge, edge], slate, KIND.tiles);
    parts.quad([x + 0.38, base - 0.17, -edge], [x + 0.38, base - 0.17, edge], [x, base - 0.02, edge], [x, base - 0.02, -edge], style.trim, KIND.wood);
    for (const side of [-1, 1]) parts.add(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(
      side > 0 ? [x, base, edge, middle, ridge, edge, x - BACK, base, edge] : [x, base, -edge, x - BACK, base, -edge, middle, ridge, -edge], 3))
      .setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 9 }, (_, i) => (i % 3 === 2 ? side : 0)), 3)), style.wall, style.wallKind);
    for (let z = -edge + 0.2; z < edge; z += 0.4) parts.box(x, x + 0.34, base - 0.2, base - 0.1, z - 0.035, z + 0.035, style.trim, KIND.wood);
  }
  const z = (random() < 0.5 ? -1 : 1) * (edge - 0.6), high = base + 2.2 + random() * 0.5;
  parts.box(x - 2.4, x - 1.7, base, high, z - 0.32, z + 0.32, 0x9b5a45, KIND.brick);
  for (const k of [-0.16, 0.16]) parts.add(new THREE.CylinderGeometry(0.09, 0.11, 0.34, 10).translate(x - 2.05, high + 0.17, z + k), 0xa9583b, KIND.stone);
  // Gutter and downpipe.
  parts.bar([x + 0.09, 0.1, edge - 0.06], [x + 0.09, base - 0.1, edge - 0.06], 0.035, 0x3a3d40, KIND.metal, 8);
}

export function growHouse(index, width) {
  const random = seeded(401 + index * 37);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const parts = new Parts();
  const wallKind = [KIND.plaster, KIND.brick, KIND.plaster, KIND.stone, KIND.plaster][index % 5];
  const style = {
    wallKind,
    wall: wallKind === KIND.brick ? pick([0x9a5140, 0x8a5a48, 0xa8694c]) : wallKind === KIND.stone ? pick([0xa89e8c, 0x9c968c]) : WALLS[index],
    trim: pick(TRIMS.slice(0, 3)), paint: PAINTS[(index * 3) % PAINTS.length],
    window: ["plain", "arched", "french", "plain", "french", "plain", "arched", "plain", "french", "arched"][index],
    shutters: index % 3 === 0 || index === 5, roof: ["eaves", "mansard", "parapet", "eaves", "mansard", "parapet", "eaves", "mansard", "eaves", "parapet"][index],
    slate: pick([0x4a4f58, 0x8c4a35, 0x59504a]), shopWood: random() < 0.55, shopArch: index % 4 === 1, shopPanes: pick([2, 3, 4]),
    awning: index % 10 === 3 || index === 6 ? 0 : pick([0x8f2e2c, 0x2d5a4c, 0x2e4468, 0xa8742c]),
  };
  const ground = 3.15 + random() * 0.45, storeyHeight = 2.75 + random() * 0.35;
  const storeys = [2, 3, 2, 3, 2, 3, 2, 2, 3, 2][index], bays = style.shutters ? 2 : pick([2, 3]);
  const x = -0.16 * random(), edge = width / 2 - 0.01;

  const { lantern, view } = shop(parts, random, style, width, ground, x, index);
  for (let s = 0; s < storeys; s++) {
    const y0 = ground + s * storeyHeight;
    for (let b = 0; b < bays; b++)
      bay(parts, random, { y0, y1: y0 + storeyHeight, z0: -edge + (edge * 2 * b) / bays, z1: -edge + (edge * 2 * (b + 1)) / bays }, style, x);
    parts.box(x - 0.02, x + 0.07, y0 - 0.08, y0 + 0.06, -edge, edge, style.trim, KIND.stone);
  }
  const top = ground + storeys * storeyHeight;
  parts.box(x - 0.05, x + 0.14, top - 0.16, top - 0.06, -edge, edge, style.trim, KIND.stone);
  parts.box(x - 0.05, x + 0.22, top - 0.06, top + 0.03, -edge, edge, style.trim, KIND.stone);
  for (const side of [-1, 1]) {
    const corners = [[x, -14, side * edge], [x - BACK, -14, side * edge], [x - BACK, top, side * edge], [x, top, side * edge]];
    parts.quad(...(side > 0 ? [corners[1], corners[0], corners[3], corners[2]] : corners), style.wall, style.wallKind);
  }
  parts.wall(x, -14, 0, -edge, edge, style.wall, KIND.stone);
  roof(parts, random, style, width, top, x);
  // Every cafe burns a slightly different lamp: candle amber through to soft white.
  const warmth = random();
  const glow = [1, 0.5 + 0.17 * warmth, 0.17 + 0.25 * warmth];
  return { ...parts, height: top, lantern, view, glow, strength: 0.75 + 0.5 * random(), name: NAMES[index] };
}

export { NAMES };
