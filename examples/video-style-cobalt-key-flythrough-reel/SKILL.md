---
name: video-style-cobalt-key-flythrough-reel
description: Create 9:16 vertical product-film Reels where one cobalt-blue keycap on a black and white mechanical keyboard is the hero, and the camera flies straight through its inner parts. Signature traits are a press that sparks and blows the keyboard apart, a floating labelled cutaway of cap, stem, housing, and gold spring, a flight through the spring coils that comes out above the keyboard, a speed bar showing slow motion and punch-in, storyboard cards of the same product in three shots, and a one-setting color change from cobalt to mint in every shot at once. Face-free, with no host. Use whenever the user asks for a macro product commercial, a camera flight through a part, a click-to-explode hook, or a before and after color variant Reel. Not for a keycap that turns into a car, red and cream desk teardowns, setup guides, or ranked lists.
---
# Video Style: Cobalt Key Flythrough Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhA-XxlJfMp/` by `frames.explains`. The core idea:
**one colored part leads the eye through the whole product, inside and out.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `60fps`, `51.7s`). Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Face-free by design:** the source has a cartoon host in the lower right for the whole
video, plus a profile picture and a face emoji row on the last screens. All are left out.
The bundled assets are cropped above the host, so they look closer than the original and
some side labels touch the edge. Never add a host, avatar, or face emoji. The source also
swears in its hook and closing line; keep new scripts clean unless the user asks
otherwise.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:05–00:08`, cropped): The flight. The labelled cutaway
  opens, the camera enters the spring, and it comes out over the keyboard.
- `assets/ref_labelled_cutaway.png` (`00:05.6`, cropped): Parts in a vertical line with
  thin white labels.
- `assets/ref_spring_tunnel.png` (`00:07.2`, cropped): Inside the gold coils.
- `assets/ref_three_shots.png` (`00:19.3`, cropped): One edit changes three shots.
- `assets/ref_before_after.png` (`00:47.2`, cropped): Split-screen color comparison.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `60fps` |
| **Visual Aesthetic** | Realistic macro 3D: satin plastic keys, clear blue housings, polished gold metal, floating dust, black space |
| **Color Palette (Measured, approximate)** | Black `#060606` to `#121212`, white keys `#D2D2D2`, mint `#1EDEA2`. Cobalt `#1F3FD0` and spring gold `#C9963A` *(targets)*. The hero part is the only strong color |
| **Camera & Motion** | One flight path with extreme speed changes: almost still inside the part, very fast between parts |
| **Pacing / Rhythm** | Burst in the first second, flight by `0:08`, then a new picture every `1.5–3s` |
| **Transitions** | Fly through an opening, or shrink the scene into a card or screen |
| **Typography & Captions** | Light rounded sans at `y ~ 19–24%`. Spoken words regular, current word bold, key word in a thin blue box with two round handles |
| **Sound Design** | Fast voiceover at about `197 WPM` (`170` words in `51.7s`), near `-14 LUFS` |

## Signature Sequence (Main Recipe)

| Time | Picture |
|---|---|
| `0:00–0:00.3` | Extreme close-up of the hero key; a fingertip comes down |
| `0:00.3–0:00.6` | Contact: blue sparks at the exact touch point |
| `0:00.6–0:02.5` | Every key flies off; the camera pulls back to the whole board |
| `0:02.5–0:03.5` | Camera chases the hero key through the pieces |
| `0:03.5–0:06.2` | The key opens into a labelled vertical line of parts |
| `0:06.2–0:07.3` | Parts move aside; the camera enters the spring |
| `0:07.3–0:07.5` | It leaves the coils in a burst of light above the board |
| `0:07.5–0:09.3` | Keys fall back into place and the board is whole again |

**Rules that make it work**
- Color only the hero. Viewers then never lose it among many pieces.
- Labels appear when the parts stop and disappear before the camera moves.
- Slow down just before the opening, then rush through it.
- End where you began, with the product complete.

## Supporting Scenes

| Scene | Use it for |
|---|---|
| Speed bar over the spring, `0.10x`, then a punch | Showing control of the camera |
| Three cards numbered 01, 02, 03 | Storyboard or shot list |
| All three cards change to mint together | One setting used everywhere |
| Keycap above a color menu | Naming the setting |
| Two or three short code lines under the key | "It runs on code" |
| Split screen, before above and after below | Proof that only the color changed |

---

## How to Create a New Video in This Style

Collect first: **a product with visible inner parts**, **one hero part**, **four to five
part names checked against a real diagram**, **one opening to fly through**, and **two
color variants**.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Get the voiceover and word timings first.**
2. **Set the tokens**:
   ```css
   :root {
     --space: #060606;  --space-high: #121212;  --key-white: #D2D2D2;  --mint: #1EDEA2;
     /* Recreation targets */
     --cobalt: #1F3FD0;  --gold: #C9963A;  --housing: #9CC4E8;  --select: #2F7BEA;
     --font-sans: "Figtree", system-ui, sans-serif;
   }
   ```
3. **Define the hero color once** and pass it to the material, sparks, card glow, and
   caption box. Never type it into a scene.
   ```ts
   const heroColor = variant === "mint" ? "#1EDEA2" : "#1F3FD0";
   ```
4. **Build** `Keyboard` with instanced keys, `HeroKey` with separate parts, `PartLabel`,
   `SpringFlight`, `SpeedBar`, `ShotCards`, `VariantSplit`, and `SelectCaption`.
5. **Fly on a curve and control speed separately**:
   ```ts
   const position = path.getPointAt(speedCurve(time));
   const target = path.getPointAt(Math.min(speedCurve(time) + 0.02, 1));
   ```
   Put the path exactly on the spring's center line and keep the camera's near plane
   small, so coils are not cut off.
6. **Explode and return with one value** per key, using seeded random directions.
7. **Motion** *(targets)*: burst `250ms`; pull-back `1.2s`; label in `200ms`; flight
   through the coils `350ms`; color change `200ms` on the word.
8. **Encode**:
   ```sh
   ffmpeg -y -framerate 60 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_cobalt_flythrough.mp4
   ```

**Audio** *(recommended)*: one crisp key click, a burst, low air while flying, a metal
ring inside the spring, and many soft clicks as the keys return.

### Path B: AI Video Generation

Generate the burst and the flight as two shots. Add labels and captions afterwards.

```text
9:16 vertical macro 3D product film in black space. A single cobalt-blue <PART> floats
above its clear housing and a polished gold spring.
[0-1.2s] The pieces slowly turn in a vertical line.
[1.2-2.2s] They move aside and the camera flies straight down the center of the gold
spring, coils passing on all sides.
[2.2-3s] It comes out in a burst of blue sparks above a full <PRODUCT>.
Realistic materials, shallow focus, floating dust.
Avoid: people, characters, faces, text, logos, other bright colors.
```

### Path C: Hybrid

Model only the hero part and the opening. Use real product footage for the full view and
match its light and color.

---

## Decision Rules & Pitfalls to Avoid

- **Not a keyboard?** Choose a part with a hole or gap: a lens ring, watch gear, bottle
  neck, speaker cone, or wheel.
- **No inner parts?** Keep the click, burst, and color change, and skip the cutaway.
- **Fast flight can cause motion sickness**: keep the horizon steady and each fast move
  under half a second.
- **Do not promise a tool result you did not test.** The source's claims about the tool
  were not checked here.
- **Do not use another company's logo** or suggest that it supports your product.
- **Reference assets are for style study**: they belong to the original creator. Do not
  place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `60fps`, checked with `ffprobe`
- [ ] The hero part is the only strong color until the variant change
- [ ] Part names match a real diagram
- [ ] The camera does not touch or cut the coils
- [ ] Every key returns to its own place
- [ ] The color change reaches every shot on the same frame
- [ ] Before and after differ only in color
- [ ] No host, avatar, face emoji, or unwanted swearing

---
*Sample video source: `https://www.instagram.com/reel/DhA-XxlJfMp/` (shared via `https://www.instagram.com/share/ELWsP5gLk`)*
*Best 3s reference window: `00:05–00:08`*
