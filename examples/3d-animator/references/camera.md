# Camera: details

## Key cameras
Define 4–8 named key cameras per scene (`WIDE`, `HOOK`, `CLOSE`, `MACRO`, `BACK`), each with `{pos, look}`. A beat eases from one to the next:

```ts
const cam = orbit(easeCam(HOOK, CLOSE, ramp(t, beatStart, beatStart + 1.2)), t);
```

## Moves and what they mean
| Move | Use it for |
|---|---|
| Slow push-in (dolly forward 10–25%) | Tension, "look closer", a reveal coming |
| Pull back | Context, scale, "here is the whole thing" |
| Orbit / arc | Show that it's 3D, reveal the other side |
| Crane up or down | A change of scale (a person's view ↔ an overview) |
| Fly-through along a path | Inside a mechanism (cables, pipes, circuits) |
| Whip (fast move plus motion blur) | Change subject without a hard cut |

## Rules
- One move per beat. Start moving on the beat's first word, and settle before the next beat.
- Keep the look point on the subject, or the moving part, while the position moves.
- Turn down the orbit amplitude (`k = 0.25`) during a fly-through so the moves don't fight.
- Product FOV is 30–40°. Interiors and dioramas can go to 45–50°.
- Never let the subject's important part sit under the bottom 25% (captions) or the top 15% (title).
- Test framing with stills at the start, middle and end of every move. A good start and end can still have a bad middle.
