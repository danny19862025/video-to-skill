---
name: video-style-ember-hardware-steps-reel
description: Create 9:16 vertical numbered setup-guide Reels where realistic silver computer hardware sits in a warm near-black studio and glowing ember particles stand for data. Signature traits are thousands of coral sparks collapsing into one chip while a pill counter drops, a fixed "step 1 of 5" header, a big headline with a small plain-language subline, parts that open to show what is inside, memory chips that fill with light, a split-flap number board, and two-word captions with a coral box on the spoken word. Face-free, with no host. Use whenever the user asks for a step-by-step install or setup Reel, an "it now fits on this" size-shrink hook, or a dark coral hardware explainer. Not for red and cream desk teardowns, night-desk gadget swaps, clay pixel hardware, ranked lists, or plain screen recordings.
---
# Video Style: Ember Hardware Steps Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhfcOAXomcG/` by `varunmahaan_`. The core idea:
**turn invisible data into glowing embers, then show each setup step as something
happening to real hardware.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `30fps`, `62.5s`). Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Face-free by design:** the source has no host or face, and none should be added.
The closing comment card uses a blank silhouette; keep it blank.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00–00:03`): The hook. A cloud of embers is pulled into
  one chip as the counter falls from 54 to 6, then the stick snaps shut.
- `assets/ref_particle_cloud.png` (`00:01.6`): The full cloud around the opened object.
- `assets/ref_exploded_part.png` (`00:13.4`): Step header, headline, subline, and a part
  separating into layers.
- `assets/ref_filling_chips.png` (`00:35.2`): Progress shown on the hardware itself:
  chips fill one by one while the headline counts.
- `assets/ref_split_flap.png` (`00:49.3`): Split-flap board for the "why it works" part.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `30fps` |
| **Visual Aesthetic** | Realistic matte silver and black hardware, one soft key light, long floor shadow, faint coral glow from below |
| **Color Palette (Measured, approximate)** | Studio `#060606` to `#1E1212`, coral `#DE725A`, hot chip `#DE9666`. Text warm white `#F7F3EE` *(target)*. Coral is the only accent |
| **Camera & Motion** | Slow drift on every shot; fast blurred pushes from one object or screen into the next |
| **Pacing / Rhythm** | `10s` hook and proof, five steps of `4–9s`, `4s` privacy point, `8s` explanation, `7s` close |
| **Transitions** | Motion-blurred camera move through the object; almost no plain cuts |
| **Typography & Captions** | Heavy tight sans similar to Inter. Header at `y ~ 16%`, headline at `y ~ 22%`, subline below. Spoken captions of one to three words at `y ~ 71%`, current word in a coral box |
| **Sound Design** | Calm, clear voiceover at about `175 WPM` (`182` words in `62.5s`), near `-14 LUFS` |

## The 3-Second Hook (Main Recipe)

| Time | Picture | Spoken |
|---|---|---|
| `0:00.0` | Object already open, embers bursting out of it | "A" |
| `0:00.3–0:01.8` | Cloud fills the frame and slowly turns; pill counter shows the big number | "54 gigabyte AI" |
| `0:02.0–0:02.6` | All embers rush into one chip, which turns white hot; counter drops fast | "now fits" |
| `0:02.6–0:02.8` | Object snaps shut and stands up; floor flashes coral | "on one" |
| `0:02.8–0:03.0` | A light sweep crosses the finished object and its label | "8 gigabyte" |

**Rules that make it work**
- Begin with the cloud already moving. The first frame must not be empty.
- Counter, cloud, and glow must finish on the same frame.
- The object's printed label carries the final number, so it stays after the pill fades.

## Scene Pattern

| Part | Picture | Why |
|---|---|---|
| Proof | Clipboard with a small table; a red pen circles the winning rows | Shows the claim and who measured it |
| Step start | Header changes to the new number and name | Viewers can pause and find their place |
| Step action | The real part opens, fills, or plugs in | The step becomes physical |
| Screen action | Camera pushes into a monitor until the command is readable | Small text becomes large |
| Limit | Seventh block hangs above a full card with no place to go | Shows "too small" without a chart |
| Why it works | Split-flap board flips long numbers into short ones | One idea, one object |
| Close | Huge server beside the tiny object, then a checklist of all steps | Recap to save |

**Headline rule:** headline is the fact in one to three words; subline explains it for
a beginner. Example: "16,384" with "tokens it can remember".

---

## How to Create a New Video in This Style

Collect first: **one hero object**, **a before and after number with a source**,
**three to five steps**, and **one part of the hardware that each step changes**.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Get the voiceover and word timings first.**
2. **Set the tokens**:
   ```css
   :root {
     --studio: #060606;  --studio-warm: #1E1212;
     --coral: #DE725A;   --hot: #DE9666;
     /* Recreation targets */
     --text: #F7F3EE;  --muted: #A9A29B;
     --ease-pull: cubic-bezier(0.7, 0, 0.84, 0);
     --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
     --font-sans: "Inter Tight", "Inter", system-ui, sans-serif;
   }
   ```
3. **Build** `Studio`, `HeroObject`, `EmberCloud`, `CounterPill`, `StepHeader`,
   `Headline`, `FillingChips`, `ScreenPush`, `SplitFlapBoard`, and `BoxCaption`.
4. **Drive the cloud and counter from one value**, so they always agree:
   ```ts
   // pull: 0 = full cloud, 1 = everything inside the chip
   const size = Math.round(before + (after - before) * pull);
   ember.position.lerpVectors(cloudPoint, chipCenter, pull);
   ```
   Use one instanced mesh or point cloud for `6,000–10,000` embers *(target)*, with
   seeded positions so every render matches.
5. **Motion** *(targets)*: pull `600ms`; snap shut `200ms`; header swap `250ms`;
   screen push `450ms` with motion blur; caption box moves in `80ms`.
6. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_ember_steps.mp4
   ```

**Audio** *(recommended)*: soft crackle under the cloud, a rising pull, one metal click
when it shuts, quiet key taps for commands, and flap clatter for the board.

### Path B: AI Video Generation

Good for the hook only. Add every number and caption afterwards.

```text
9:16 vertical realistic 3D product shot in a dark warm studio. A brushed silver
<OBJECT> floats open, its inner chip visible, surrounded by a round cloud of
thousands of tiny glowing coral embers.
[0-1.8s] The cloud slowly turns.
[1.8-2.6s] Every ember is pulled into the chip, which glows white hot.
[2.6-3s] The object snaps shut and stands upright, coral light on the floor.
Avoid: people, faces, text, numbers, logos, other colors.
```

### Path C: Hybrid

Record the real screens for each step, place them on the 3D monitor, and make
everything else with Path A.

---

## Decision Rules & Pitfalls to Avoid

- **No shrinking number?** Reverse it: embers leave the object to show growth or output.
- **More than five steps?** Join small ones. The header must stay readable.
- **Test every step yourself** on a clean machine before publishing it.
- **Show who measured a result**: the source labels its scores as the maker's own. Its
  figures and commands were not checked here, so do not reuse them.
- **Commands must be readable** for at least two seconds and also appear in the post.
- **"Nothing leaves your PC" is a strong promise**: say it only after checking it.
- **Reference assets are for style study**: they belong to the original creator and show
  other companies' product names. Do not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `30fps`, checked with `ffprobe`
- [ ] Counter, embers, and glow end together
- [ ] The step number on screen matches the voice
- [ ] Every step was tested and its command is correct
- [ ] Each number shows its source
- [ ] Coral is the only accent, apart from real screens
- [ ] Captions never cover a command
- [ ] No host, face, or borrowed logo

---
*Sample video source: `https://www.instagram.com/reel/DhfcOAXomcG/` (shared via `https://www.instagram.com/share/Bqlc9lX9-W`)*
*Best 3s reference window: `00:00–00:03`*
