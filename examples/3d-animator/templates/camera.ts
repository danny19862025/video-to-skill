// 3d-animator camera helpers. Pure functions of time: deterministic in Remotion.
import {Easing, interpolate, spring} from 'remotion';

export type V3 = [number, number, number];
export type Cam = {pos: V3; look: V3};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 0 -> 1 eased progress between two times (seconds)
export const ramp = (t: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [from, to], [0, 1], {...clamp, easing});

// springy 0 -> 1 pop starting at `at` seconds (slight overshoot)
export const pop = (t: number, at: number, fps: number, damping = 13) =>
  t < at ? 0 : spring({frame: (t - at) * fps, fps, config: {damping, stiffness: 170, mass: 0.7}});

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const lerp3 = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

// blend two key cameras (position and look-at both move)
export const easeCam = (a: Cam, b: Cam, p: number): Cam => ({pos: lerp3(a.pos, b.pos, p), look: lerp3(a.look, b.look, p)});

// the camera never rests: slow orbit around the look point + a gentle bob, two incommensurate sines each
export const orbit = (c: Cam, t: number, k = 1): Cam => {
  const a = k * (0.17 * Math.sin(t * 0.8) + 0.09 * Math.sin(t * 1.9 + 0.7));
  const dx = c.pos[0] - c.look[0];
  const dz = c.pos[2] - c.look[2];
  const bob = k * (0.12 * Math.sin(t * 1.1) + 0.05 * Math.sin(t * 2.3 + 1.3));
  return {pos: [c.look[0] + dx * Math.cos(a) + dz * Math.sin(a), c.pos[1] + bob, c.look[2] - dx * Math.sin(a) + dz * Math.cos(a)], look: c.look};
};

/* Usage inside <ThreeCanvas>:
   const CameraRig = ({cam}: {cam: Cam}) => {
     const {camera} = useThree();
     camera.position.set(...cam.pos);
     camera.lookAt(...cam.look);
     return null;
   };
   const cam = orbit(easeCam(WIDE, CLOSE, ramp(t, 1.2, 3.0)), t);
*/
