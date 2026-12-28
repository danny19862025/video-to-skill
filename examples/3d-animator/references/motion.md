# Motion: details

```ts
const frame = useCurrentFrame();
const t = frame / fps;                         // everything below depends only on t
const lift = pop(t, 2.4, fps);                 // spring pop at 2.4 s
const spin = 0.42 * Math.sin(t * 0.75) + 0.18 * Math.sin(t * 1.7 + 2); // turntable that never stops
```

- **Stagger:** item `i` starts at `t0 + i * 0.12`.
- **Count-up numbers:** `Math.round(lerp(0, target, ramp(t, a, b)))`. Numbers that tick up keep the eye busy.
- **Exploded views:** each part's offset is `explode * partVector`, with `explode = ramp(...)`. Stagger the parts.
- **Particles and flows** (data in cables, air, light): place them along a curve with `curve.getPointAt((u + t * speed) % 1)`.
- **Never** use `useFrame` for animation, `Math.random()`, `Date.now()` or CSS transitions.
- **The static-frame check counts any frame whose luma barely changed.** A slow orbit plus motes is enough to stay under 10%.
