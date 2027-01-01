---
name: video-style-fur-morph-steps-reel
description: 'Create 9:16 vertical numbered how-to Reels on a flat near-black stage where every idea melts into the next through a swirl of soft white fur. Signature traits are big beveled white numerals that grow out of fur strands for each step, real-looking 3D objects that burst into fur and re-form, one moving prop per sentence (magnifier, handwritten card, waveform, seesaw, folder), a live follower-style counter in the hook, and small gray-to-white captions with a thin blue selection box. Face-free, with no host or mascot. Use whenever the user asks for fur or hair morph transitions, fluffy 3D numbers, or a fast "my process in N steps" Reel on black. Not for zipper folder "how big is it" stories, coral ember hardware setup guides, ranked tool countdowns, cinematic world-per-item Reels, or mascot-led videos.'
---
# Video Style: Fur Morph Steps Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhlMcI9h_U1/` by `speedy_devv`, whose post credits the
creator's own editing tool. The core idea: **nothing cuts. Every picture dissolves into
fur, and the fur grows into the next picture.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `60fps`, `41.1s`). Speech was transcribed and loudness measured. Sound
effects were not identified by ear, so those notes are recommendations. Items marked
*(target)* are recreation values.

**Face-free by design:** in the source, a small coral block mascot with eyes appears in
most scenes, and there is a listener puppet, portraits on comment cards, and profile
photos. All are left out here and do not appear in the bundled assets. Props move by
themselves. Never add a mascot, puppet, portrait, avatar, or face emoji.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4`: Two mascot-free parts of the source joined together
  (`00:12.25–00:14` and `00:22.5–00:23.75`). It shows object to object, object to
  number, and number to waveform. The jump from `2` to `5` is the join, not a move to copy.
- `assets/ref_fur_morph.png` (`00:13.4`): Halfway through a morph. The strands still
  carry the colors of the old object.
- `assets/ref_number_solid.png` (`00:30.2`): A finished numeral with its beveled edges.
- `assets/ref_object_shot.png` (`00:13.2`): A detailed object with soft edges on black.
- `assets/ref_waveform.png` (`00:23.5`): A working prop that shows the sentence.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `60fps` (the bundled clip is `720x1280`, `24fps`) |
| **Visual Aesthetic** | One detailed 3D object at a time on an empty dark stage; soft fur against hard, glossy things |
| **Color Palette (Measured, approximate)** | Stage `#0F0F0F`, numeral face `#EAEAEA`, numeral shade `#5D5D5C`, selection blue `#356FC6`, spoken-word gray `#676767`, signal red `#F4372C`, idle bar gray `#58585C` |
| **Camera & Motion** | Almost still and front-on. The object moves, not the camera |
| **Pacing / Rhythm** | Eight steps in `41s`. Each numeral holds about `0.3–0.5s`, then one or two pictures carry the step |
| **Transitions** | No hard cuts were detected. Fur morphs are quick, about `0.2–0.3s` |
| **Typography & Captions** | Rounded geometric sans, centered at `y ~ 18–24%`, up to two lines. Words sharpen from a blur; spoken words turn gray, the current word is bold white, and the key word gets a thin blue box with two round handles |
| **Sound Design** | Voiceover at about `200 WPM`, near `-14 LUFS`. The spectrogram drops to near silence between phrases, so no continuous music bed was found |

## The Fur Morph (Main Recipe)

| Phase | Time *(target)* | What happens |
|---|---|---|
| Loosen | `0–60ms` | The surface splits into short strands; edges go soft |
| Swirl | `60–160ms` | Strands lengthen and turn around the center, still in the old colors |
| Gather | `160–240ms` | Strands pull toward the new shape and take its colors |
| Set | `240–300ms` | Strands shorten into a smooth surface; the edges snap sharp |

**Rules that make it work**
- Strands keep the color of the spot they came from. That is why it reads as one thing
  changing and not as a dissolve.
- The swirl stays roughly as large as the objects, so the eye never leaves the center.
- The new shape is sharp when its word is spoken. Start the morph just before the word.
- Numerals stay white with fine grain, so they feel made of the same fur.

## One Prop per Sentence

| Sentence type | Prop in the source |
|---|---|
| Growth or result | Big number over a live counter that runs to the exact value |
| "Here are the steps" | A card splits into tall numbered slices that rise like stairs |
| A question people ask | Three plain text cards; the key word gets a white highlight |
| Research | A magnifier shows the inside of the object; two source cards get check marks |
| Writing | A white card fills with handwriting; the important word drops in red |
| Recording | A waveform passes a red playhead with a running timer |
| Testing an idea | A seesaw: a strong line tips it, a weak line slides off |
| Making | A rough outline sweeps across a phone screen and turns into the finished shot |
| Delivery | The finished screen drops into a blue folder |
| Checking | A speaker icon is crossed out while the picture keeps playing |

Use one recurring everyday object through all steps. The source uses a soda bottle for
the question, the research, the writing, and the finished shot, so each step builds on
the last.

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:03]` Hook:** the old number, with past work circling it, bursts into fur and
  becomes the new number while the counter runs.
- **`[0:03–0:07]` Promise:** the result on a screen splits into numbered slices.
- **`[0:07–0:13.5]` Step one:** numeral, question mark, comment cards, then three quick
  everyday objects, one per word.
- **`[0:13.5–0:30]` Steps two to six:** numeral, then a prop that does the step.
- **`[0:30–0:38]` Steps seven and eight:** the thing gets made, filed, and checked.
- **`[0:38–0:41]` CTA:** a typed keyword in a plain field, then product name and link.

---

## How to Create a New Video in This Style

Collect first: **three to eight steps**, **one everyday object** to follow, **the exact
start and end numbers** if the hook uses them, and **one keyword or link**.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Write the script**, then choose one prop per sentence. Cut sentences with no
   picture.
2. **Get word timings** from the voiceover.
3. **Set the tokens**:
   ```css
   :root {
     --stage: #0F0F0F;  --fur: #EAEAEA;  --fur-shade: #5D5D5C;
     --select: #356FC6;  --spoken: #676767;  --signal: #F4372C;
     /* Recreation targets */
     --font-caption: "Figtree", system-ui, sans-serif;
     --font-numeral: "Anton", "Oswald", sans-serif;
     --font-hand: "Caveat Brush", cursive;
   }
   ```
4. **Build the morph** as one `FurMorph` component:
   - Sample the same number of points on both shapes, with position, normal, and color.
   - Draw one thin instanced strand per point. Start near `40,000` *(target)* and adjust.
   - Blend from the old point to the new one with `progress`, and add a swirl that is
     zero at both ends:
     ```ts
     const swirl = Math.sin(progress * Math.PI);
     const angle = swirl * maxTurn;
     const strandLength = restLength + swirl * extraLength;
     ```
   - Show the solid model only when `progress` is `0` or `1`.
5. **Use a fixed random seed**, and compute everything from the frame number, so each
   render is the same.
6. **Build the props**: `Numeral`, `LiveCounter`, `StepSlices`, `TextCard`, `HandCard`,
   `Waveform`, `Seesaw`, `Folder`, and `SelectCaption`.
7. **Encode**:
   ```sh
   ffmpeg -y -framerate 60 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_fur_morph.mp4
   ```

**Audio** *(recommended)*: a soft brush sweep on each morph, a small thud when a numeral
sets, pencil scratches, a seesaw creak, and clean silence between steps.

### Path B: AI Video Generation

Good for single morphs. Use a model that accepts a reference clip or start and end
frames, pass `assets/ref_clip_3s.mp4`, and add numerals and captions afterwards if the
model draws them badly.

```text
9:16 vertical 3D animation on a flat near-black background (#0F0F0F), front view, still
camera, one centered object. No people, no mascot, no characters, no faces, no eyes.
[0-2s] <EVERYDAY OBJECT> in sharp realistic detail, <ONE SMALL ACTION>.
[2-2.5s] Its surface loosens into thousands of soft fur strands that keep its colors,
swirl around the center, and turn white.
[2.5-4s] The fur gathers into a large beveled white number <N> with fine grain.
[4-4.5s] The number loosens into fur again.
[4.5-7s] The fur forms <PROP FOR THE STEP>, which <ACTION THAT SHOWS THE STEP>.
Keep the top quarter of the frame empty for captions.
Avoid: hard cuts, crossfades, smoke, text, logos, busy backgrounds.
```

### Path C: No 3D Available

Render each object as a transparent image and move `2D` strands between them on a
canvas, sampling colors from both images. Keep the same four phases.

---

## Decision Rules & Pitfalls to Avoid

- **Looks like smoke?** Make strands thicker and fewer, and keep the old colors longer.
- **Looks like a crossfade?** Hide the solid models sooner; only strands belong in the
  middle.
- **More than eight steps?** Group them. At this speed viewers lose count.
- **Rendering too slow?** Lower the strand count during the swirl, where blur hides it.
- **Follower, view, or sales numbers** must be real and supplied by the user.
- **Source cards** must quote real documents. Never invent a patent, quote, or check mark.
- **Comment cards:** use plain icons or no picture, and label example questions as
  examples.
- **Reference assets are for style study**: they belong to the original creator. Do not
  place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and the chosen frame rate, checked with `ffprobe`
- [ ] No hard cuts or plain crossfades between ideas
- [ ] Mid-morph frames show the old object's colors
- [ ] Every numeral is sharp when its word is spoken, and the order is right
- [ ] Each sentence has one prop that moves
- [ ] The everyday object returns in several steps
- [ ] Counters end on the exact number supplied
- [ ] No host, mascot, puppet, portrait, eye, or face emoji in any inspected frame

---
*Sample video source: `https://www.instagram.com/reel/DhlMcI9h_U1/` (shared via `https://www.instagram.com/share/Dn6BoiBo8`)*
*Reference clip windows: `00:12.25–00:14` and `00:22.5–00:23.75`, joined*
