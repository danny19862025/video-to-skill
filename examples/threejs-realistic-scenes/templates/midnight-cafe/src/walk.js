// The walk and camera path. Every stage uses this file unchanged.
// The walker stays near z = 0 facing -z, and the street moves past underneath.
export const CYCLE = 1.1; // seconds for two steps
export const STRIDE = 1.2; // meters for two steps
export const CYCLES = 20;
export const LOOP = CYCLE * CYCLES;
export const PERIOD = STRIDE * CYCLES; // the street repeats after this many meters
export const SPEED = STRIDE / CYCLE;
export const LEG = { thigh: 0.44, shin: 0.43 };
export const FOOT = { ankle: 0.085, heel: 0.055, ball: 0.135 };

const STANCE = 0.62; // share of the cycle a foot is on the ground
const TAU = Math.PI * 2;
const wrap = (x) => x - Math.floor(x);
const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export const distance = (t) => wrap(t / LOOP) * PERIOD;

// Ankle while the foot is down. It rolls over the heel, rests flat, then over the ball,
// so the part touching the ground always moves exactly with the street.
function stance(u) {
  const heelStrike = 0.32 * (1 - smooth(0, 0.16, u));
  const heelRise = 0.85 * smooth(0.5, 1, u) ** 1.5;
  const pitch = heelStrike - heelRise; // positive lifts the toes
  const pivot = pitch >= 0 ? FOOT.heel : -FOOT.ball;
  const travel = SPEED * CYCLE * STANCE;
  const flat = -travel * 0.52 + travel * u;
  const y = FOOT.ankle, z = -pivot;
  const cos = Math.cos(pitch), sin = Math.sin(pitch);
  return { z: flat + pivot + z * cos + y * sin, y: y * cos - z * sin, pitch, pivot: flat + pivot };
}

const slope = (key, u) => (stance(u + 1e-4)[key] - stance(u - 1e-4)[key]) / 2e-4;

function swing(u) {
  const from = stance(1), to = stance(0);
  const scale = (1 - STANCE) / STANCE;
  const h = [2 * u ** 3 - 3 * u ** 2 + 1, u ** 3 - 2 * u ** 2 + u, -2 * u ** 3 + 3 * u ** 2, u ** 3 - u ** 2];
  const curve = (key) => h[0] * from[key] + h[1] * slope(key, 1 - 1e-4) * scale + h[2] * to[key] + h[3] * slope(key, 1e-4) * scale;
  return { z: curve("z"), y: curve("y") + 0.035 * Math.sin(Math.PI * u) ** 2, pitch: curve("pitch") };
}

function foot(phase) {
  const p = wrap(phase);
  return p < STANCE ? { ...stance(p / STANCE), down: true } : { ...swing((p - STANCE) / (1 - STANCE)), down: false };
}

// Two-bone IK in the leg's own plane. The knee always bends forward.
function knee(hip, ankle) {
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], dz = ankle[2] - hip[2];
  const reach = Math.hypot(dx, dy, dz);
  const length = Math.min(reach, LEG.thigh + LEG.shin - 1e-4);
  const along = (LEG.thigh ** 2 - LEG.shin ** 2 + length ** 2) / (2 * length);
  const out = Math.sqrt(Math.max(0, LEG.thigh ** 2 - along ** 2));
  const [x, y, z] = [dx / reach, dy / reach, dz / reach];
  const size = Math.hypot(y * z, 1 - z * z, x * z);
  return [
    hip[0] + x * along + ((x * z) / size) * out,
    hip[1] + y * along + ((y * z) / size) * out,
    hip[2] + z * along - ((1 - z * z) / size) * out,
  ];
}

export function pose(t) {
  const phase = wrap(t / CYCLE); // the left heel lands at 0, the right at 0.5
  const turn = phase * TAU;
  const pelvis = {
    x: -0.022 * Math.sin(turn + 0.35), // weight moves over the standing leg
    y: 0.875 - 0.02 * Math.cos(2 * turn - 0.9), // lowest just after each heel lands
    z: 0.008 * Math.sin(2 * turn),
    yaw: -0.1 * Math.cos(turn),
    roll: 0.055 * Math.sin(turn + 0.2), // the swinging side drops
  };
  const legs = [-1, 1].map((side) => {
    const step = foot(phase + (side < 0 ? 0 : 0.5));
    const hip = [
      pelvis.x + side * 0.095 * Math.cos(pelvis.yaw),
      pelvis.y + side * 0.095 * Math.sin(pelvis.roll),
      pelvis.z - side * 0.095 * Math.sin(pelvis.yaw),
    ];
    const ankle = [side * 0.075, step.y, step.z];
    return { side, hip, knee: knee(hip, ankle), ankle, pitch: step.pitch, down: step.down, pivot: step.pivot };
  });
  return {
    pelvis, legs,
    chest: { x: pelvis.x * 0.5, y: pelvis.y + 0.47, z: -0.035, yaw: 0.09 * Math.cos(turn), roll: -pelvis.roll * 0.4 },
    head: { x: pelvis.x * 0.35, y: pelvis.y * 0.7 + 0.985, z: -0.06 },
    armSwing: -0.38 * Math.cos(turn), // left arm; the right hand holds the umbrella
  };
}

// Behind and above the walker, with a slow handheld drift that closes with the loop.
export function cameraAt(t) {
  const a = (t / LOOP) * TAU;
  return {
    position: [0.34 + 0.05 * Math.sin(a * 2), 2.3 + 0.025 * Math.sin(a * 3), 6.3 + 0.08 * Math.cos(a)],
    target: [0.1 + 0.03 * Math.sin(a), 1.12, -6],
    fov: 40,
  };
}
