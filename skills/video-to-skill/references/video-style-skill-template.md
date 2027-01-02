# Mode 2 Reference: Video-Style, Effects & Animation Extraction & Template

Use this guide when watching a sample video and converting its **visual effects,
animations, motion graphics, transitions, typography, camera work, color grade,
pacing, and sound design** into a reusable **Video Creation Style Skill**.

---

## 1. Video Style Teardown Prompt (for `gemini-api analyze` or Direct Watching)

When watching the sample video, extract a director- and motion-designer-grade
breakdown across all 8 dimensions:

```text
Watch this video closely as a Creative Director, Motion Designer, and VFX
Supervisor. Break down EVERY visual, animation, editing, and audio technique so
an AI agent can recreate new videos on different topics using this exact style:

1. Visual Identity & Color Grade:
   - Aspect ratio (16:9, 9:16, 1:1, etc.) and overall aesthetic genre.
   - Dominant, secondary, background, and accent colors (give approximate hex codes).
   - Lighting style (studio rim, neon, soft natural, high-contrast chiaroscuro, flat UI).
   - Surface textures & overlays (film grain, halation, paper texture, glassmorphism, glow).

2. Camera & Framing Language:
   - Shot sizes (macro, close-up, medium, wide, isometric/top-down UI).
   - Camera movements (smooth push-in, whip-pan, handheld micro-shake, crane, parallax, speed ramps).
   - Depth of field / lens feel (shallow bokeh, wide-angle distortion, clean orthographic).

3. Pacing & Timestamped Beat Map:
   - Total duration and average shot/beat length (in seconds).
   - Scene-by-scene timeline (e.g., [0.0-1.5s], [1.5-3.2s], ...) describing what
     happens visually, how it transitions, and what animates.
   - Hook structure (first 2–3 seconds) and ending/CTA pattern.

4. Transitions & Cuts:
   - Exact transition types (hard cut on beat, whip-pan blur, zoom-through, match cut,
     morph, slide/wipe, masked object reveal, flash/light-leak cut, J/L audio cuts).

5. Animations & Motion Graphics:
   - Motion feel and easing curves (snappy ease-out with slight overshoot, bouncy
     spring, smooth ease-in-out, stop-motion/stepped FPS).
   - Animated elements: cards, UI mockups, charts, arrows, highlights, progress bars,
     split-screens, 3D/2.5D tilt, scale-pop entrances, staggered list reveals.
   - Timing details (entrance duration, hold time, exit motion).

6. Visual Effects (VFX) & Compositing:
   - Glow/bloom, chromatic aberration, RGB split, glitch, motion blur, particles/dust,
     light leaks, lens flare, vignette, masking/rotoscoping, cutout stickers, drop shadows.
   - For 3D scenes: terrain, repeated parts, sun and shadow direction, smoke or dust,
     motion blur, how things break, and how characters move and react.

7. Typography & Captions:
   - Font vibe/weight/casing (e.g., bold geometric sans uppercase, editorial serif, mono).
   - Color, stroke, shadow, pill/background highlight box.
   - Animation style (word-by-word color highlight, bounce pop-in, slide-from-mask,
     kinetic full-screen words, typewriter) and screen placement.

8. Audio & Sound Design:
   - Background music style, tempo/BPM feel, and energy progression.
   - Sound effects synced to motion/transitions (whooshes, risers, pops, clicks,
     camera shutters, bass hits, vinyl crackle).
   - Voiceover tone, pace, and pausing (or "no voiceover").

9. Best Sample Reference Clip Window:
   - Identify the single best 3-second timestamp window (e.g., 00:02–00:05) that
     most clearly showcases the video's signature motion, lighting, and visual style.
```

---

## 2. Generated `SKILL.md` Template (Video-Style & Effects Skill)

Fill in this structure and save via `save_skill`:

```markdown
---
name: video-style-<descriptive-style-slug>
description: >-
  Create videos replicating the visual style, effects, animations, transitions,
  typography, pacing, and sound design of <short style/sample name>. Signature
  traits: <list 3–5 signature effects/animations, e.g. kinetic word-by-word
  captions, whip-pan zoom transitions, neon rim lighting, snappy spring UI pop-ins>.
  Use whenever the user asks to create, generate, animate, or edit a video "like
  <sample/style name>", "in the <style-slug> style", or requests these effects.
---

# Video Style: <Human-Readable Style Name>

Reusable video creation blueprint modeled on `<SOURCE_URL_OR_FILE>`.
When the user asks to create a new video in this style, apply every visual,
motion, transition, typography, and audio rule below to the user's new topic.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `<e.g., 9:16 vertical 1080x1920 @ 30fps or 16:9 1080p @ 24fps>` |
| **Visual Aesthetic** | `<e.g., Dark-mode tech showcase with subtle glassmorphism & cyan bloom>` |
| **Color Palette** | Background `#...`, Primary `#...`, Accent `#...`, Text `#...` |
| **Camera & Motion** | `<e.g., Smooth push-in with whip-pan cuts and 1.05x slow scale drift>` |
| **Pacing / Rhythm** | `<e.g., Fast 1.5–2.5s beat cuts; hook in first 2s; rhythmic climax>` |
| **Transitions** | `<e.g., Motion-blurred zoom-throughs + beat-synced hard cuts>` |
| **Animations & VFX** | `<e.g., Snappy cubic-bezier(0.16, 1, 0.3, 1) card pop-ins, subtle glow, motion blur>` |
| **Typography** | `<e.g., Bold geometric sans, centered kinetic word-by-word highlight in accent color>` |
| **Sound Design** | `<e.g., Driving electronic beat ~120 BPM + crisp whooshes on transitions & soft pops on text>` |

## Signature Beat Structure (Sample Blueprint)

Re-map the user's new topic onto this pacing arc:

- **`[0-3s]` Hook**: `<Describe opening visual, motion, text animation, and audio hit>`
- **`[3-7s]` Core Sequence / Escalation**: `<Describe main shots, transitions, VFX, overlays>`
- **`[7-10s]` Hero Reveal / Payoff**: `<Describe peak animation/effect and sound swell>`
- **`[10-15s]` Resolution / Outro (optional)**: `<Describe closing visual/text/fade>`

## Detailed Effects & Animation Spec

### Visual Effects (VFX) & Grade
- <Specific VFX 1 with intensity/placement>
- <Specific VFX 2>
- <Lighting & color grading recipe>
- <3D scenes only: one line per technique from `realtime-3d-techniques.md` that the
  sample shows, with its measured values, e.g. "low sun 9° from the right, long soft shadows">

### Animations & Transitions
- **Easing & Timing**: `<e.g., Entrances 250–350ms ease-out / spring; exits 180ms; stagger 80ms>`
- **Signature Transitions**: `<Step-by-step description of how scenes connect>`
- **Kinetic Text / Overlays**: `<Exact behavior, alignment, highlight rule>`

### Audio & SFX Sync
- **Music**: `<Genre, tempo, dynamics>`
- **SFX Cues**: `<Which SFX trigger on which visual events>`

---

## How to Create a New Video in This Style

Pick the production path that best matches the requested video (or combine them):

### Path A: AI Video Generation (`gemini-omni-flash-api` / `gemini-api video`)

Best for cinematic footage, realistic scenes, stylized 3D/anime, camera moves,
and generative VFX. Look up `gemini-omni-flash-api` (or `gemini-api-cli`).

1. **Adapt the Timecoded Prompt Template** to the user's new topic:
   ```text
   <Aspect ratio & style opener matching this Style DNA.>
   [0-3s] <Hook shot tailored to user's topic, with this style's camera move, lighting, and VFX.>
   [3-7s] <Transition type> into <middle sequence with signature animation/effect>.
   [7-10s] <Transition type> into <hero payoff shot with signature typography/visual flourish>.
   Visual style: <palette, lighting, texture/VFX rules>.
   Audio: <music style, SFX hits synced to transitions, voiceover or "No dialogue">.
   Avoid: <negative constraints that break this style>.
   ```
2. **If a local 3s sample clip exists** (`<path or instructions to trim 3s from source>`),
   pass it via `--video-reference` (`-vr`) when generating a new video so Gemini
   Omni 1.2 Flash directly mirrors the sample's motion, framing, and look:
   ```sh
   ./scripts/video/generate_video.py "<adapted prompt>" \
     --video-reference "<ref_clip_3s.mp4>" \
     --aspect-ratio "<16:9 or 9:16>" \
     --resolution 1080p \
     --duration 10 \
     --output media/<output_name>.mp4
   ```
   *(For >10s clips, extend in a second turn or limit to 1 `--video-reference`.)*

### Path B: Programmatic Motion Graphics & Animation (Remotion / HTML+CSS / FFmpeg)

Best when the sample style relies on crisp 2D motion graphics, UI mockups,
kinetic typography, charts, exact easing curves, or clean transitions.

- **Palette & Motion Tokens**:
  ```css
  :root {
    --bg: #...;
    --primary: #...;
    --accent: #...;
    --text: #...;
    --ease-signature: cubic-bezier(0.16, 1, 0.3, 1);
  }
  ```
- **Render Workflow**:
  1. Build scenes matching the Signature Beat Structure and Motion Tokens above
     (using Remotion, HTML/CSS/Canvas rendered frame-by-frame, or Manim). For a 3D
     world, use three.js with the recipes copied from `realtime-3d-techniques.md`.
  2. Sync transitions, overlays, and captions to the beat map.
  3. Composite/encode with `ffmpeg` (`-c:v libx264 -pix_fmt yuv420p -crf 18`)
     and mix music + transition SFX hits (`amix` / `adelay`).

### Path C: Hybrid (AI Footage + Composited Effects & Captions)

1. Generate clean base clips per beat using Path A (`gemini-omni-flash-api`).
2. Stitch beats with `ffmpeg` (`xfade`, speed ramps, color `eq`/LUT, vignette,
   glow/overlay blend) or Remotion to layer exact typography, UI callouts, and
   beat-synced SFX.

---

## Verification Checklist Before Delivering a Created Video

- [ ] Matches the sample's aspect ratio, color palette, and lighting mood
- [ ] Preserves the signature transitions, animations, and VFX (not generic defaults)
- [ ] Typography/captions match the sample's font character, placement, and timing
- [ ] Audio pacing and SFX hits align cleanly with visual cuts and animations
- [ ] Inspected final output video/frames with `view_file` or `ffprobe` to verify no glitches

---
*Sample video source: `<SOURCE_URL_OR_FILE>`*
*Best 3s reference window: `<e.g., 00:02–00:05>`*
```

---

## 3. Quality Gate Before Calling `save_skill`

- [ ] **Concrete, not vague**: Never write "cool effects" or "nice animations" —
      specify exact effects (e.g., radial zoom blur, RGB split, 300ms spring
      pop-in, word-by-word yellow pill highlight, 1.8s beat cuts).
- [ ] **Topic-agnostic & reusable**: Separate the *style/effects/animations*
      from the original video's *subject matter*, so it applies cleanly to ANY
      new topic the user asks to create later.
- [ ] **Ready-to-run creation playbooks**: Includes concrete prompt templates
      and motion/FFmpeg/Remotion specs so future video creation works immediately.
