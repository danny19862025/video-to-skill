import * as THREE from "three";
import { ROCKET, seeded } from "./config.js";
import { flat } from "./materials.js";
import { beam, hoop, merge, pipe, tinted } from "./shapes.js";

const SEAM = 0.09;
const SKIN = 0.05;
const INTERSTAGE = { from: 31.75, to: 34.25 };
const INTERTANK = { from: 17, to: 20 };

// Separate curved sheets with gaps, so the seams are real geometry. Lengthwise seams are finer than the ring joints.
function panels({ from, to, radiusFrom, radiusTo, columns, rows, random }) {
  const height = (to - from) / rows;
  const radiusAt = (y) => THREE.MathUtils.mapLinear(y, from, to, radiusFrom, radiusTo);
  const sheets = [];
  for (let row = 0; row < rows; row++) {
    const low = from + row * height + SEAM / 2;
    const high = low + height - SEAM;
    const turn = (Math.PI * 2) / columns;
    const gap = Math.min((SEAM * 0.55) / radiusAt(low), turn * 0.2);
    for (let column = 0; column < columns; column++) {
      const start = column * turn;
      const sheet = new THREE.CylinderGeometry(radiusAt(high), radiusAt(low), high - low, 5, 1, true, start, turn - gap);
      sheets.push(tinted(sheet.translate(0, (low + high) / 2, 0), 0.9 + random() * 0.1));
    }
  }
  return sheets;
}

function stringers(radius, from, to, count) {
  return Array.from({ length: count }, (_, i) =>
    new THREE.BoxGeometry(0.12, to - from, 0.14).translate(0, (from + to) / 2, radius).rotateY((i / count) * Math.PI * 2));
}

// Bell, cooling hoops, chamber, turbopump and feed pipes, with the exit plane at y = 0.
function engine(radius, height) {
  const throat = height * 0.6;
  const profile = [[1, 0], [0.95, 0.12], [0.85, 0.3], [0.7, 0.55], [0.5, 0.8], [0.26, 1], [0.4, 1.15], [0.4, 1.45]];
  const bell = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * radius, y * throat)), 28);
  const ring = (r, y) => hoop(r * radius, radius * 0.035, y * throat);
  const plumbing = [
    ring(0.97, 0.02), ring(0.9, 0.22), ring(0.8, 0.4), ring(0.66, 0.62), ring(0.45, 1.16), ring(0.45, 1.4),
    new THREE.CylinderGeometry(radius * 0.17, radius * 0.17, height * 0.3, 12).translate(radius * 0.62, height * 0.78, 0),
    pipe([[radius * 0.62, height * 0.62, 0], [radius * 0.72, height * 0.45, 0], [radius * 0.84, height * 0.2, 0]], radius * 0.055),
    pipe([[-radius * 0.45, height * 0.98, 0], [-radius * 0.62, height * 0.8, 0], [-radius * 0.4, height * 0.68, 0]], radius * 0.07),
  ];
  return { bell, plumbing: merge(plumbing) };
}

function stage({ radius, height, noseHeight }, { rows, columns, engines, random }) {
  const group = new THREE.Group();
  const base = ROCKET.engineHeight;
  const top = base + height;
  const add = (geometry, material) => group.add(new THREE.Mesh(geometry, material));
  const isCore = radius === ROCKET.core.radius;
  const bays = isCore
    ? [[base, INTERTANK.from, 3], [INTERTANK.to, INTERSTAGE.from, 3], [INTERSTAGE.to, top, 2]]
    : [[base, top, rows]];
  const skin = bays.flatMap(([from, to, count]) =>
    panels({ from, to, radiusFrom: radius, radiusTo: radius, columns, rows: count, random }));
  const nose = { from: top, to: top + noseHeight, radiusFrom: radius, radiusTo: 0, columns: columns / 2, rows: 3, random };
  add(merge([...skin, ...panels(nose)]), flat.panelPaint);
  add(merge([
    new THREE.CylinderGeometry(radius - SKIN, radius - SKIN, height, 48).translate(0, base + height / 2, 0),
    new THREE.ConeGeometry(radius - SKIN, noseHeight * (1 - SKIN / radius), 48).translate(0, top + (noseHeight * (1 - SKIN / radius)) / 2, 0),
  ]), flat.seam);
  const bells = engines.map(([x, z, r]) => {
    const { bell, plumbing } = engine(r, base);
    return [bell.translate(x, 0, z), plumbing.translate(x, 0, z)];
  });
  add(merge(bells.map(([bell]) => bell)), flat.alloy);
  add(merge(bells.map(([, plumbing]) => plumbing)), flat.fittings);
  add(hoop(radius - 0.03, 0.1, base + 0.1), flat.composite);
  return group;
}

function coreFittings(radius) {
  const white = [...stringers(radius - 0.02, INTERTANK.from, INTERTANK.to, 56).map((g) => tinted(g, 0.97))];
  const surface = (angle, y, [w, h, d]) => new THREE.BoxGeometry(w, h, d).translate(0, y, radius).rotateY(angle);
  // Cable tunnel, access hatches and vents on the side facing the camera.
  white.push(tinted(surface(-0.55, 11, [0.42, 13, 0.24]), 0.88), tinted(surface(-0.55, 25.5, [0.42, 11, 0.24]), 0.88));
  const darkParts = [
    new THREE.CylinderGeometry(radius, radius, INTERSTAGE.to - INTERSTAGE.from, 48).translate(0, 33, 0),
    ...stringers(radius, INTERSTAGE.from, INTERSTAGE.to, 40),
    surface(0.1, 37, [0.9, 1.3, 0.1]), surface(0.1, 22.5, [0.8, 1.1, 0.1]),
    ...[-0.95, 0.5, 1.1].map((angle) => surface(angle, 43.6, [0.5, 0.25, 0.1])),
  ];
  return [new THREE.Mesh(merge(white), flat.panelPaint), new THREE.Mesh(merge(darkParts), flat.composite)];
}

function boosterFittings({ radius, height }, side) {
  const base = ROCKET.engineHeight;
  const joints = [0.25, 0.5, 0.75].map((f) => hoop(radius, 0.07, base + height * f));
  // Short clamps bridging the gap to the core, front and back.
  const struts = [base + 2, base + height - 2].flatMap((y) => [-1, 1].flatMap((z) => [-0.35, 0.35].map((dy) =>
    beam([-side * radius * 0.7, y + dy, z * 1], [-side * 2.3, y + dy, z * 1.55], 0.26))));
  return new THREE.Mesh(merge([...joints, ...struts]), flat.fittings);
}

export function createDetailedRocket() {
  const { core, booster } = ROCKET;
  const random = seeded(21);
  const rocket = new THREE.Group();
  const clusterOffset = core.radius * 0.8 - 0.84;
  const cluster = [0, 1, 2, 3].map((i) => {
    const angle = (i * Math.PI) / 2;
    return [Math.sin(angle) * clusterOffset, Math.cos(angle) * clusterOffset, 0.84];
  });
  rocket.add(stage(core, { columns: 10, engines: cluster, random }), ...coreFittings(core.radius));
  for (const side of [-1, 1]) {
    const boosterStage = stage(booster, { rows: 8, columns: 6, engines: [[0, 0, booster.radius * 0.8]], random });
    boosterStage.add(boosterFittings(booster, side));
    boosterStage.position.x = side * booster.offsetX;
    rocket.add(boosterStage);
  }
  return rocket;
}
