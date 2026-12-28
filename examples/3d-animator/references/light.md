# Light: details

```tsx
<color attach="background" args={['#0B0F18']} />
<fog attach="fog" args={['#0B0F18', 14, 34]} />
<hemisphereLight args={['#A9BDE0', '#0B0F18', 0.8]} />
<directionalLight castShadow position={[-3, 7, 5]} intensity={1.5} color="#E6EEFF" shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
<pointLight position={[2.5, 2.5, 3]} intensity={2.2} distance={12} color="#FFB98A" />  {/* warm side */}
<pointLight position={[-2.5, 2.0, 2]} intensity={1.8} distance={12} color="#7FA6FF" /> {/* cool side / rim */}
<Env intensity={0.22} />
<Bloom strength={0.4} radius={0.4} threshold={0.96} />
```

## Materials
- Plastics: `meshStandardMaterial` with roughness 0.35–0.55 and metalness 0–0.1. For "white", use `#C9CFD9`, not `#FFFFFF`.
- Metal: metalness 0.8–1, roughness 0.2–0.35. It needs the Env map or it reads black.
- Glow (data, energy, "this part matters"): `emissive={color}` with `emissiveIntensity` animated from 0 to about 1.4 on the beat.
- Screens and labels inside the scene: `meshBasicMaterial` with a CanvasTexture, so lights don't wash them out.

## Common failures
- **Washed-out frame:** bloom threshold too low, plus white materials, plus strong Env. Raise the threshold to 0.95, lower Env to 0.2, and grey the whites.
- **Flat, muddy frame:** no rim light. Add the cool side light behind and to the side of the subject.
- **A black object:** a metal material with no environment map.
