// Shared shot definition, in metres and seconds. Every technique reads these
// values, so the rocket, tower and camera stay identical from step to step.

export const LOOP = 10;
export const IGNITION = 0.5;
export const LIFTOFF = 1.5;
const CLIMB_ACCELERATION = 6;

export const CAMERA = { position: [-40, 10, 165], target: [6, 58, 0], fov: 45, near: 1, far: 12000 };
export const SUN_DIRECTION = [-0.93, 0.15, 0.34];

export const ROCKET = {
  nozzleY: 7,
  engineHeight: 3,
  core: { radius: 2.6, height: 42, noseHeight: 9 },
  booster: { radius: 1.6, height: 27, noseHeight: 5, offsetX: 4.3 },
};

export const TOWER = { x: 13, width: 8, storeyHeight: 9, storeys: 8, panelDepth: 0.6, breakStart: 3 };

// [x, z, height, base radius]
export const PEAKS = [
  [-1500, -2900, 640, 900], [-950, -3300, 900, 980], [-380, -2800, 590, 760], [80, -3500, 1010, 1000],
  [560, -2900, 700, 820], [1050, -3300, 860, 950], [1650, -3000, 680, 900],
];

export const rocketClimb = (t) => 0.5 * CLIMB_ACCELERATION * Math.max(0, t - LIFTOFF) ** 2;

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let r = Math.imul(state ^ (state >>> 15), 1 | state);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
