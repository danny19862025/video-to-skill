// Deterministic floating dust near the look-at point: even a slow camera move reads as motion.
import {random} from 'remotion';
import type {V3} from './camera';

export const Motes = ({t, at, count = 60, spread = 3, color = '#FFD7B0'}: {t: number; at: V3; count?: number; spread?: number; color?: string}) => (
  <group position={at}>
    {Array.from({length: count}, (_, i) => {
      const x = (random(`mx${i}`) - 0.5) * spread * 2;
      const y = (random(`my${i}`) - 0.5) * spread + ((t * (0.05 + 0.08 * random(`ms${i}`))) % spread);
      const z = (random(`mz${i}`) - 0.5) * spread * 2;
      const s = 0.008 + 0.014 * random(`mr${i}`);
      return (
        <mesh key={i} position={[x + 0.1 * Math.sin(t * 0.7 + i), y - spread / 2, z]}>
          <sphereGeometry args={[s, 6, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.35 + 0.4 * random(`mo${i}`)} />
        </mesh>
      );
    })}
  </group>
);
