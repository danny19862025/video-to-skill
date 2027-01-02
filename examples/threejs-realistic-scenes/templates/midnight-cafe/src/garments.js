// Simulates the coat and scarf on the walking body and records a clip that loops.
import * as THREE from "three";
import { Cloth } from "./cloth.js";
import { followTorso, joints } from "./rig.js";
import { CYCLE, SPEED } from "./walk.js";

export const CLIP = CYCLE * 5;
const FPS = 60;
export const FRAMES = Math.round(CLIP * FPS);
const STEPS = 10;
const WARM_UP = Math.round(CYCLE * 3 * FPS);
const BLEND = Math.round(CYCLE * FPS);
const TAU = Math.PI * 2;

export const COAT = { columns: 73, rows: 44, top: 1.47, hem: 0.4, vent: 0.74, waist: 1.04 };
export const SCARF = { columns: 11, rows: 38, length: 0.86, width: 0.24 };

// Half width and half depth of the coat at each height.
const PROFILE = [
  [1.47, 0.085, 0.085], [1.45, 0.125, 0.1], [1.42, 0.178, 0.112], [1.37, 0.205, 0.125], [1.25, 0.212, 0.142],
  [1.04, 0.186, 0.134], [0.9, 0.208, 0.156], [0.4, 0.245, 0.205],
];
function profile(y) {
  const k = PROFILE.findIndex((row) => row[0] <= y);
  if (k <= 0) return PROFILE[k === 0 ? 0 : PROFILE.length - 1].slice(1);
  const [y0, a0, b0] = PROFILE[k - 1], [y1, a1, b1] = PROFILE[k];
  const s = (y0 - y) / (y0 - y1);
  return [a0 + (a1 - a0) * s, b0 + (b1 - b0) * s];
}

const rowHeight = (r) => {
  const s = r / (COAT.rows - 1);
  return COAT.top + (COAT.hem - COAT.top) * s;
};
const VENT_ROW = Math.round(((COAT.top - COAT.vent) / (COAT.top - COAT.hem)) * (COAT.rows - 1));
export const WAIST_ROW = Math.round(((COAT.top - COAT.waist) / (COAT.top - COAT.hem)) * (COAT.rows - 1));

// Where a coat particle sits on a person standing still. Column 0 is the middle of the back.
export function coatAtRest(c, r) {
  const y = rowHeight(r);
  const [a, b] = profile(y);
  const open = THREE.MathUtils.smoothstep(r, VENT_ROW - 1, VENT_ROW + 4);
  const overlap = 0.05 * open;
  const angle = -overlap + (c / (COAT.columns - 1)) * (TAU + overlap * 2);
  const lap = open * 0.008 * (c < 3 ? 1 : c > COAT.columns - 4 ? -1 : 0);
  return [(a + lap) * Math.sin(angle), y, (b + lap) * Math.cos(angle)];
}

function createCoat() {
  const { columns, rows } = COAT;
  const coat = new Cloth(columns, rows);
  const rest = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) {
      const i = coat.at(c, r), point = coatAtRest(c, r), y = point[1];
      rest.push(point);
      // Start with shallow pleats, or the spare width has no reason to fold.
      const pleat = 1 + 0.07 * THREE.MathUtils.smoothstep(COAT.waist - y, 0, 0.4) * Math.sin((c / (columns - 1)) * TAU * 11 + Math.sin(c * 0.5));
      coat.now.set([point[0] * pleat, y, point[2] * pleat], i * 3);
      // Shoulders are fixed, the back gives a little, and everything below the waist is free.
      coat.hold[i] = y > 1.36 ? 1 : 0.12 * THREE.MathUtils.smoothstep(y, COAT.waist + 0.1, 1.34);
      if (Math.abs(r - WAIST_ROW) <= 1) coat.hold[i] = 0.1;
    }
  const apart = (i, j) => Math.hypot(...rest[i].map((value, k) => value - rest[j][k]));
  for (let r = 0; r < rows; r++) {
    // Spare width below the waist has to go somewhere, and that is what makes folds.
    const y = rowHeight(r);
    const spare = y > COAT.waist ? 1.05 : 1.05 + 0.5 * ((COAT.waist - y) / (COAT.waist - COAT.hem)) ** 0.7;
    for (let c = 0; c < columns; c++) {
      const i = coat.at(c, r);
      if (c + 1 < columns) coat.link(i, coat.at(c + 1, r), apart(i, coat.at(c + 1, r)) * spare, 0.9);
      if (r + 1 < rows) coat.link(i, coat.at(c, r + 1), apart(i, coat.at(c, r + 1)), 1);
      if (c + 1 < columns && r + 1 < rows) {
        const wide = apart(i, coat.at(c + 1, r)) * spare, tall = apart(i, coat.at(c, r + 1));
        coat.link(i, coat.at(c + 1, r + 1), Math.hypot(wide, tall), 0.25);
        coat.link(coat.at(c + 1, r), coat.at(c, r + 1), Math.hypot(wide, tall), 0.25);
      }
      if (c + 3 < columns) coat.link(i, coat.at(c + 3, r), apart(i, coat.at(c + 1, r)) * spare * 2.9, 0.006);
      if (r + 3 < rows) coat.link(i, coat.at(c, r + 3), apart(i, coat.at(c, r + 1)) * 2.98, 0.12);
    }
    if (r < VENT_ROW) coat.link(coat.at(0, r), coat.at(columns - 1, r), 0, 1);
  }
  for (let r = WAIST_ROW + 2; r < rows; r++)
    for (let c = 0; c < columns; c++) coat.tether(coat.at(c, r), coat.at(c, WAIST_ROW), (r - WAIST_ROW) * apart(coat.at(c, r), coat.at(c, r - 1)) * 1.04);
  coat.finish();
  return { coat, rest };
}

const scarfTop = (c) => {
  const s = c / (SCARF.columns - 1) - 0.5;
  return [0.035 + s * 0.11, 1.475, 0.138 + 0.007 * Math.cos(s * TAU * 2.5)];
};

function createScarf() {
  const { columns, rows, length, width } = SCARF;
  const scarf = new Cloth(columns, rows);
  const wide = width / (columns - 1), tall = length / (rows - 1);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) {
      const i = scarf.at(c, r), [x, y, z] = scarfTop(c);
      const spread = 1 + 0.8 * Math.min(1, r / 10);
      scarf.now.set([0.035 + (x - 0.035) * spread, y - r * tall, z + 0.05], i * 3);
      scarf.hold[i] = r < 2 ? 1 : 0;
      if (c + 1 < columns) scarf.link(i, i + 1, wide, 0.9);
      if (r + 1 < rows) scarf.link(i, i + columns, tall, 1);
      if (c + 1 < columns && r + 1 < rows) {
        scarf.link(i, i + columns + 1, Math.hypot(wide, tall), 0.2);
        scarf.link(i + 1, i + columns, Math.hypot(wide, tall), 0.2);
      }
      if (c + 2 < columns) scarf.link(i, i + 2, wide * 2, 0.05);
      if (r + 2 < rows) scarf.link(i, i + columns * 2, tall * 2, 0.06);
    }
  for (let i = columns * 2; i < scarf.count; i++) scarf.tether(i, (i % columns) + columns, (Math.floor(i / columns) - 1) * tall * 1.03);
  scarf.finish();
  return scarf;
}

// The coat wraps both legs at once. Each height slice of the lower body is a rounded bar
// from leg to leg, and cloth is only ever pushed outward from its middle. Separate leg
// shapes could trap cloth between them and push it out of the wrong side.
function lowerBody(thickness) {
  const LOW = 0.1, HIGH = 1.1, SLICES = 160;
  const slices = new Float32Array((SLICES + 1) * 6); // middle x and z, direction x and z, half length, radius
  const ends = [new THREE.Vector3(), new THREE.Vector3()];
  const legAt = ({ hip, knee, ankle }, y, out) => {
    if (y >= hip.y) return out.copy(hip), 0.1;
    if (y >= knee.y) { const s = (hip.y - y) / (hip.y - knee.y); return out.lerpVectors(hip, knee, s), 0.1 - 0.032 * s; }
    const s = Math.min(1, (knee.y - y) / Math.max(0.05, knee.y - ankle.y));
    return out.lerpVectors(knee, ankle, s), 0.068 - 0.014 * s;
  };
  return {
    update({ legs, chest }) {
      for (let k = 0; k <= SLICES; k++) {
        const y = LOW + ((HIGH - LOW) * k) / SLICES;
        const radius = Math.max(legAt(legs[0], y, ends[0]), legAt(legs[1], y, ends[1]));
        const rise = THREE.MathUtils.clamp((y - 0.88) / 0.2, 0, 1); // hips narrow into the waist
        const dx = (ends[1].x - ends[0].x) / 2, dz = (ends[1].z - ends[0].z) / 2;
        const half = Math.hypot(dx, dz);
        const middleX = (ends[0].x + ends[1].x) / 2, middleZ = (ends[0].z + ends[1].z) / 2;
        slices.set([middleX + (chest.position.x - middleX) * rise * 0.5, middleZ + (chest.position.z - middleZ) * rise * 0.5,
          dx / half, dz / half, half * (1 - 0.35 * rise), radius + thickness], k * 6);
      }
    },
    pushOut(now, i, before) {
      const y = now[i + 1];
      if (y > HIGH) return;
      const k = Math.max(0, Math.round(((y - LOW) / (HIGH - LOW)) * SLICES)) * 6;
      const px = now[i] - slices[k], pz = now[i + 2] - slices[k + 1];
      const gap = Math.hypot(px, pz) || 1e-6;
      const along = Math.abs(px * slices[k + 2] + pz * slices[k + 3]) / gap;
      const across = Math.abs(px * slices[k + 3] - pz * slices[k + 2]) / gap;
      const half = slices[k + 4], radius = slices[k + 5];
      let edge = radius / Math.max(across, 1e-6);
      if (edge * along > half) edge = half * along + Math.sqrt(Math.max(0, radius ** 2 - (half * across) ** 2));
      if (gap >= edge) return;
      now[i] += px * (edge / gap - 1);
      now[i + 2] += pz * (edge / gap - 1);
      for (let m = 0; m < 3; m++) before[i + m] += (now[i + m] - before[i + m]) * 0.3; // wool on wool grips
    },
  };
}

// Sea breeze in the walker's face, in gusts that repeat with the clip.
function windAt(t) {
  const a = (t / CLIP) * TAU;
  const gust = 0.5 + 0.3 * Math.sin(a) + 0.2 * Math.sin(a * 2 + 1.3);
  return [0.5 * Math.sin(a + 0.6) + 0.35 * Math.sin(a * 3), 0.25 * Math.sin(a * 5), SPEED + 0.9 + 1.9 * gust];
}

// Keeps the scarf outside the coat by tracking how far back the coat reaches.
function backOfCoat() {
  const WIDE = 15, TALL = 46, reach = new Float32Array(WIDE * TALL);
  const cell = (x, y) => [Math.round((x + 0.28) / 0.04), Math.round((y - 0.35) / 0.025)];
  return {
    measure(points) {
      reach.fill(-1);
      for (let i = 0; i < points.length; i += 3) {
        const [u, w] = cell(points[i], points[i + 1]);
        for (let du = -1; du <= 1; du++)
          for (let dw = -1; dw <= 1; dw++)
            if (u + du >= 0 && u + du < WIDE && w + dw >= 0 && w + dw < TALL) {
              const k = (w + dw) * WIDE + u + du;
              reach[k] = Math.max(reach[k], points[i + 2]);
            }
      }
    },
    pushOut(now, i) {
      const [u, w] = cell(now[i], now[i + 1]);
      if (u < 0 || u >= WIDE || w < 0 || w >= TALL) return;
      const back = reach[w * WIDE + u] + 0.012;
      if (now[i + 2] < back) now[i + 2] += (back - now[i + 2]) * 0.5;
    },
  };
}

export function recordGarments() {
  const { coat, rest } = createCoat();
  const scarf = createScarf();
  const back = backOfCoat();
  const lower = lowerBody(0.016);
  const point = new THREE.Vector3();
  const clips = [coat, scarf].map((cloth) => new Float32Array(FRAMES * cloth.count * 3));
  const early = [coat, scarf].map((cloth) => new Float32Array(BLEND * cloth.count * 3));

  for (let f = -WARM_UP; f < FRAMES; f++) {
    for (let s = 1; s <= STEPS; s++) {
      const t = (f - 1 + s / STEPS) / FPS;
      const body = joints(t);
      const wind = windAt(t);
      for (let i = 0; i < coat.count; i++)
        if (coat.hold[i] > 0) followTorso(...rest[i], body, point).toArray(coat.goal, i * 3);
      for (let i = 0; i < SCARF.columns * 2; i++) {
        const [x, y, z] = scarfTop(i % SCARF.columns);
        followTorso(x, y - (i < SCARF.columns ? 0 : SCARF.length / (SCARF.rows - 1)), z, body, point).toArray(scarf.goal, i * 3);
      }
      const dt = 1 / FPS / STEPS;
      lower.update(body);
      coat.step(dt, { wind, drag: 1.2, damping: 1.4, pushOut: lower.pushOut });
      scarf.step(dt, { wind, drag: 3.4, damping: 0.9, pushOut: back.pushOut });
    }
    back.measure(coat.now);
    [coat, scarf].forEach((cloth, k) => {
      if (f >= 0) clips[k].set(cloth.now, f * cloth.now.length);
      else if (f >= -BLEND) early[k].set(cloth.now, (f + BLEND) * cloth.now.length);
    });
  }

  // Ease the last walk cycle into the one recorded just before the first frame.
  const gaps = clips.map((clip, k) => {
    const size = clip.length / FRAMES;
    let gap = 0;
    for (let f = 0; f < BLEND; f++) {
      const w = THREE.MathUtils.smoothstep(f + 1, 0, BLEND);
      const from = (FRAMES - BLEND + f) * size;
      for (let i = 0; i < size; i++) {
        if (f === BLEND - 1) gap = Math.max(gap, Math.abs(clip[from + i] - early[k][f * size + i]));
        clip[from + i] += (early[k][f * size + i] - clip[from + i]) * w;
      }
    }
    return gap;
  });
  return { coat: clips[0], scarf: clips[1], gaps, links: { coat: coat.links, scarf: scarf.links }, rest };
}

// Reads a recorded clip at any time, between frames if needed.
export function playClip(clip, t, out) {
  const size = clip.length / FRAMES;
  const at = (((t * FPS) % FRAMES) + FRAMES) % FRAMES;
  const f = Math.floor(at), s = at - f, a = f * size, b = ((f + 1) % FRAMES) * size;
  for (let i = 0; i < size; i++) out[i] = clip[a + i] + (clip[b + i] - clip[a + i]) * s;
}
