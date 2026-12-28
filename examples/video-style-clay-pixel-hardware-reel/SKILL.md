---
name: video-style-clay-pixel-hardware-reel
description: 'Create 9:16 vertical tech explainer Reels built from glossy terracotta clay-and-charcoal 3D hardware props (#BA674D clay, #211D19 dark stage, #F1EDE7 cream stage) — toy PCs, gauges, shredders, conveyor belts, and exploding block walls — with stepped pixel-skyline wipes between dark and cream scenes, a small pixel-block mascot that operates the props, blur-in word-by-word captions with terracotta gradient hero words, a persistent step-tracker panel, and dense foley SFX with no music bed. No human or cartoon host, face, or avatar. Use whenever the user asks to create, animate, or edit a vertical AI tool, local software, or hardware explainer Reel in the clay pixel hardware style. Not for smoked-glass or CAD blueprint Reels, graph-paper data charts, voxel brick UI Reels, talking-head videos, or 16:9 widescreen demos.'
---
# Video Style: Clay & Pixel Hardware Explainer Reel

Reusable, topic-agnostic vertical explainer blueprint modeled on
`https://drive.google.com/file/d/19B9QrnNNNxBBB-PEPn-HwKaQ9kooHsmn/view`
(`snapgram.io_fk1j6xrsldf7.mp4`, `50.6s`). Every spoken claim becomes one
physical clay prop that does something.

**Host-free by design:** the source has a cartoon presenter at bottom right.
This style leaves it out, and it has been painted out of every bundled
reference. Never add a human, cartoon host, face, or avatar.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:20.7–00:23.7`): The signature move. A clay block
  cracks, explodes into cubes inside expanding rings, and reassembles as a wall
  of tiny blocks while a counter rolls up to `24,576`.
- `assets/ref_light_experts.png` (`00:23.4`): Cream stage with two-line caption,
  terracotta hero words, inline 3D icon, counter plate, and step tracker.
- `assets/ref_dark_split.png` (`00:31.3`): Dark stage with the open toy PC,
  lightning between labeled parts, and twin GPU/CPU fill tubes.
- `assets/ref_speed_gauge.png` (`00:40.3`): Cream stage with a `1×–2×` gauge,
  `WITHOUT` / `WITH` race bars, and star burst.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `720x1280 @ 30fps` source; render at `1080x1920 @ 30fps` |
| **Visual Aesthetic** | Glossy, rounded 3D toy hardware in two materials, terracotta clay and charcoal plastic, on a plain stage with faint scattered pixel squares |
| **Color Palette (Measured)** | Dark stage `#211D19`, dark glow `#473832`, cream stage `#F1EDE7`, cream edge `#EAE4DC`, clay `#BA674D`, clay highlight `#D3937D`, clay shadow `#AA634E`, charcoal `#26211D` |
| **Camera & Motion** | Mostly locked front-on framing with small push-ins on a hero prop; one fast blurred zoom-through at `00:18`; no handheld shake |
| **Pacing / Rhythm** | Nine scenes in `50s`; a prop changes state every `1–2s`, matched to the spoken word |
| **Transitions** | Stepped pixel-skyline wipe with a thin terracotta outline and loose pixels between dark and cream stages (`00:09`, `00:14`, `00:20`, `00:25.6`, `00:35`); radial flash into the CTA (`00:47`) |
| **Animations & VFX** | Block crack and explosion, rolling digit counters, needle sweeps, liquid-style tube fills, shredder, conveyor belt, expanding thin rings, star and pixel confetti, white lightning between parts |
| **Typography & Captions** | Heavy, tightly tracked sans-serif at `y ~ 14–24%`, one or two centered lines; words blur and rise in one at a time; white on dark, near-black on cream; hero words in a terracotta gradient, with key numbers briefly about 1.5–2x size |
| **Sound Design** | Voiceover at about `224 WPM` (`185` words in `49.6s`) with short broadband hits between words. Waveform and spectrum analysis found no continuous music bed |

## Persistent Layout

| Zone | Content |
|---|---|
| `y 6–9%` | Small app-icon badge and the user's own handle, centered |
| `y 12–25%` | Captions |
| `y 26–70%` | One hero prop, plus at most two supporting props |
| `y 72–79%`, left | White step-tracker panel: section tag, short title, and 2–3 buttons that turn terracotta as each point is made |
| `y 80–100%` | Empty stage. Leave it clear for the platform UI; do not fill it with a host |

The **mascot** is a small clay creature made of pixel blocks. It drops the lock,
flips the switch, rides the conveyor, and presses the keys. Design an original
one for the user's brand; do not copy the source creator's mascot, handle, or
product logos.

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:09]` Hook, dark:** Toy PC and monitor. A `$$$` price tag is replaced
  by a `$0` stamp, a subscription bill goes through a shredder, a padlock drops
  on a usage gauge, and a glass dome seals the PC.
- **`[0:09–0:14]` Name and proof, cream:** Product plate, gift box burst, and a
  repo card with a rolling star count.
- **`[0:14–0:20]` Problem, dark:** An oversized clay block beside a small PC, a
  server rack filling up, and a jar too small for the blocks poured into it.
- **`[0:20–0:26]` The trick, cream:** The block cracks, explodes, and becomes a
  wall of tiny blocks. Only ten light up.
- **`[0:26–0:35]` How it works, dark:** The PC opens, blocks fly to labeled parts,
  lightning links them, and twin tubes fill together.
- **`[0:35–0:41]` Speed-up, cream:** Word tiles on a conveyor get checkmarks, then
  the gauge and `WITHOUT` / `WITH` race bars show the gain.
- **`[0:41–0:48]` Setup, dark:** Compatibility dock, installer box, terminal, and
  picker menu, with the tracker counting three steps.
- **`[0:48–0:50]` CTA, cream:** Oversized keyword caption above a phone filling
  with matching comments.

Replace every number and claim with ones the user supplies or can verify. The
source's figures belong to its own product.

## How to Create a New Video in This Style

### Path A: Programmatic Motion Graphics (Remotion / Three.js / FFmpeg) — Recommended

1. **Use these style tokens.** Easing and font values are recreation targets, not
   measurements:
   ```css
   :root {
     --stage-dark: #211D19;
     --stage-dark-glow: #473832;
     --stage-cream: #F1EDE7;
     --stage-cream-edge: #EAE4DC;
     --clay: #BA674D;
     --clay-light: #D3937D;
     --clay-shadow: #AA634E;
     --charcoal: #26211D;
     --hero-text: linear-gradient(90deg, #BA674D, #D3937D);
     --ease-pop: cubic-bezier(0.2, 1.3, 0.4, 1);
     --font-sans: "Inter", system-ui, sans-serif;
     --font-mono: "JetBrains Mono", monospace;
   }
   ```
2. **Time the script first.** Get word timestamps from the voiceover, then assign
   one prop action to each key phrase.
3. **Build the shared parts:** `Stage` (dark/cream), `WordCaption`,
   `StepTracker`, `PixelWipe`, `RollingCounter`, and `Mascot`.
4. **Animate:** words go from blurred, offset, and transparent to sharp in about
   `200ms`; props pop in with slight overshoot; pixel wipes take about `300ms`,
   with column heights in uneven steps.
5. **Add foley** on each action: clicks, thuds, ticks, whooshes. Keep it under the
   voice.
6. **Render:**
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i mastered_vo_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow \
     -c:a aac -b:a 192k -ar 48000 output_clay_pixel_reel.mp4
   ```

### Path B: AI Video Generation

Best for a 10-second teaser in any video model that accepts a reference clip.
Pass `assets/ref_clip_3s.mp4` and adapt this prompt:

```text
9:16 vertical tech explainer Reel made of glossy 3D toy hardware in terracotta
clay (#BA674D) and charcoal plastic (#26211D). No people, no cartoon host, no
face, no avatar; the lower fifth of the frame stays empty.
[0-3s] Dark warm stage (#211D19) with a soft overhead spotlight and faint pixel
squares. A clay toy PC faces <the user's problem as one oversized prop>. A small
original pixel-block mascot reacts beside it.
[3-6s] A stepped pixel-skyline wipe with a thin terracotta outline switches to a
cream stage (#F1EDE7). The prop cracks with white light, explodes into tiny
cubes inside expanding rings, and reassembles as <the user's solution> while a
counter rolls to <verified number>.
[6-10s] A cream dial gauge sweeps to <verified result> above two race bars
labeled WITHOUT and WITH. Stars burst as the WITH bar wins.
Captions: heavy tight sans-serif near the top, words blurring in one at a time,
hero words in a terracotta gradient.
Audio: fast, clear voiceover with clicks, thuds, ticks and whooshes, no music.
Avoid: humans, faces, presenters, neon colors, photorealism, shaky camera,
illegible text.
```

### Path C: Hybrid

Generate the hero prop shots with Path B, then add captions, tracker, counters,
and pixel wipes with Path A so all text stays exact.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` vertical, checked with `ffprobe`
- [ ] No host, face, or avatar in any inspected frame; lower fifth is clear
- [ ] Dark and cream stages alternate through pixel-skyline wipes
- [ ] Each key phrase triggers a visible prop action
- [ ] Captions are readable and hero words use the terracotta gradient
- [ ] Tracker buttons fill in step with the voiceover
- [ ] Mascot, handle, and logos are the user's own; every number is verified

---
*Best 3s reference window: `00:20.7–00:23.7`*
