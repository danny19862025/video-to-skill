// Position-based cloth: particles joined by length limits, solved in many small steps.
import { groundY } from "./street.js";

export class Cloth {
  constructor(columns, rows) {
    this.columns = columns;
    this.rows = rows;
    this.count = columns * rows;
    this.now = new Float32Array(this.count * 3);
    this.before = new Float32Array(this.count * 3);
    this.goal = new Float32Array(this.count * 3);
    this.hold = new Float32Array(this.count); // 0 is free, 1 is fixed to the body
    this.links = [];
    this.tethers = [];
  }

  at(column, row) { return row * this.columns + column; }

  link(i, j, length, stiffness) { this.links.push(i, j, length, stiffness); }

  // Keeps a particle within reach of an anchor, so long cloth can't stretch like rubber.
  tether(i, anchor, length) { this.tethers.push(i, anchor, length); }

  finish() {
    this.links = Float64Array.from(this.links);
    this.before.set(this.now);
  }

  // pushOut(now, i, before) moves one particle out of whatever it must not enter
  step(dt, { wind, drag, damping, pushOut }) {
    const { now, before, goal, hold, links, count, columns, rows } = this;
    const keep = Math.exp(-damping * dt);
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const i = (r * columns + c) * 3;
        // Surface direction, so air pushes on the flat of the cloth and not its edge.
        const left = (r * columns + Math.max(c - 1, 0)) * 3, right = (r * columns + Math.min(c + 1, columns - 1)) * 3;
        const up = (Math.max(r - 1, 0) * columns + c) * 3, down = (Math.min(r + 1, rows - 1) * columns + c) * 3;
        const ax = now[right] - now[left], ay = now[right + 1] - now[left + 1], az = now[right + 2] - now[left + 2];
        const bx = now[down] - now[up], by = now[down + 1] - now[up + 1], bz = now[down + 2] - now[up + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const size = Math.hypot(nx, ny, nz) || 1;
        nx /= size; ny /= size; nz /= size;
        const vx = (now[i] - before[i]) * keep, vy = (now[i + 1] - before[i + 1]) * keep, vz = (now[i + 2] - before[i + 2]) * keep;
        const press = ((wind[0] - vx / dt) * nx + (wind[1] - vy / dt) * ny + (wind[2] - vz / dt) * nz) * drag;
        before[i] = now[i]; before[i + 1] = now[i + 1]; before[i + 2] = now[i + 2];
        now[i] += vx + press * nx * dt * dt;
        now[i + 1] += vy + (press * ny - 9.81) * dt * dt;
        now[i + 2] += vz + press * nz * dt * dt;
      }

    for (let k = 0; k < links.length; k += 4) {
      const i = links[k], j = links[k + 1], p = i * 3, q = j * 3;
      const freeI = hold[i] >= 1 ? 0 : 1, freeJ = hold[j] >= 1 ? 0 : 1;
      if (freeI + freeJ === 0) continue;
      const dx = now[q] - now[p], dy = now[q + 1] - now[p + 1], dz = now[q + 2] - now[p + 2];
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
      const move = ((length - links[k + 2]) / length) * links[k + 3] / (freeI + freeJ);
      now[p] += dx * move * freeI; now[p + 1] += dy * move * freeI; now[p + 2] += dz * move * freeI;
      now[q] -= dx * move * freeJ; now[q + 1] -= dy * move * freeJ; now[q + 2] -= dz * move * freeJ;
    }

    const { tethers } = this;
    for (let k = 0; k < tethers.length; k += 3) {
      const i = tethers[k] * 3, a = tethers[k + 1] * 3;
      const dx = now[i] - now[a], dy = now[i + 1] - now[a + 1], dz = now[i + 2] - now[a + 2];
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (length <= tethers[k + 2]) continue;
      const back = tethers[k + 2] / length - 1;
      now[i] += dx * back; now[i + 1] += dy * back; now[i + 2] += dz * back;
    }

    for (let n = 0; n < count; n++) {
      const i = n * 3, pull = hold[n];
      if (pull > 0)
        for (let k = 0; k < 3; k++) now[i + k] += (goal[i + k] - now[i + k]) * pull;
      if (pull >= 1) continue;
      pushOut(now, i, before);
      const floor = groundY(now[i + 2]) + 0.015;
      if (now[i + 1] < floor) now[i + 1] = floor;
    }
  }
}
