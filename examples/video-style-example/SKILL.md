---
name: video-style-neon-kinetic-reel
description: >-
  Create 9:16 vertical short-form videos replicating a fast-paced dark-mode tech
  reel style with neon cyan/violet rim glow, whip-pan zoom transitions, snappy
  spring UI card pop-ins, bold centered word-by-word kinetic captions, and
  beat-synced whoosh/pop sound effects. Use whenever the user asks to create a
  video "in the neon-kinetic-reel style" or requests these effects and
  animations.
---

# Video Style: Neon Kinetic Tech Reel (Example Pattern 2 Skill)

> This is a sample **Pattern 2 (Video-Style Skill)** showing what your AI agent
> produces automatically after watching a sample video and extracting its
> effects, animations, transitions, typography, and sound design.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical (`1080x1920 @ 30fps`), 10–30 seconds |
| **Visual Aesthetic** | Dark-mode futuristic tech showcase with subtle glassmorphism & cyan/violet bloom |
| **Color Palette** | Background `#0B0F19`, Surface `#161E31`, Accent Cyan `#06B6D4`, Accent Violet `#8B5CF6`, Text `#F8FAFC` |
| **Camera & Motion** | Smooth 1.06x push-in during lines + whip-pan directional blur on scene switches |
| **Pacing / Rhythm** | Fast `1.8s–2.5s` visual changes; strong visual hook in `[0-2s]` |
| **Transitions** | Motion-blurred zoom-throughs + hard cuts locked to beat drops |
| **Animations & VFX** | Snappy `cubic-bezier(0.16, 1, 0.3, 1)` card pop-ins (280ms), subtle outer neon bloom, light radial vignette |
| **Typography** | Bold uppercase geometric sans, centered in lower-middle safe zone, word-by-word highlight in `#06B6D4` |
| **Sound Design** | Driving electronic synth beat (~120 BPM) + crisp whooshes on transitions + subtle pop SFX on every card/caption change |

## Signature Beat Structure

- **`[0-2s]` Hook**: Fast zoom-in on hero visual + bold 3-word kinetic title punch + riser-to-hit sound cue.
- **`[2-6s]` Rapid Feature Showcase**: 2–3 floating dark-glass UI cards pop in on beat with neon edge glow and quick directional whip transitions.
- **`[6-9s]` Hero Payoff**: Full-screen product/result reveal with subtle cyan bloom sweep and synced bass impact.
- **`[9-10s]` Clean Outro**: Snappy scale-out to centered headline + smooth fade.

## How to Create a New Video in This Style

### Path A — AI Video Generation (`gemini-omni-flash-api` / `gemini-api video`)

```text
Vertical 9:16 dark-mode tech reel at 30fps with deep navy #0B0F19 background,
subtle cyan (#06B6D4) and violet (#8B5CF6) rim lighting, and crisp modern motion graphics.
[0-2s] Fast punch-in hook introducing <USER TOPIC>, bold glowing white kinetic text pops word by word with cyan highlight.
[2-6s] Whip-pan zoom transition into floating dark-glass UI cards demonstrating <KEY BENEFIT 1> and <KEY BENEFIT 2>, snappy pop-in motion with subtle bloom.
[6-9s] Motion-blurred zoom-through into hero showcase of <FINAL RESULT>, sleek neon edge highlights and shallow depth of field.
[9-10s] Crisp beat-cut to clean centered closing headline "<CALL TO ACTION>".
Audio: Upbeat modern 120 BPM electronic synth beat, crisp whoosh SFX on every transition, subtle soft pop on card reveals. No extra clutter.
```

### Path B — Programmatic Motion Graphics (Remotion / HTML+CSS / FFmpeg)

```css
:root {
  --bg: #0B0F19;
  --surface: rgba(22, 30, 49, 0.82);
  --accent-cyan: #06B6D4;
  --accent-violet: #8B5CF6;
  --text: #F8FAFC;
  --ease-snap: cubic-bezier(0.16, 1, 0.3, 1);
}
```

- Animate card entrances over `280ms` (`translateY(28px) scale(0.94)` → `translateY(0) scale(1)` with `--ease-snap`).
- Highlight active spoken word in `#06B6D4` with `scale(1.08)` pop and `0 0 18px rgba(6,182,212,0.45)` glow.
- Render at `1080x1920`, `30fps`, `libx264`, `yuv420p`, `-crf 18`, and layer whoosh/pop SFX on exact cut timestamps.

---
*Example skill generated using `video-to-skill` (Pattern 2: Video-Style Skill).*
