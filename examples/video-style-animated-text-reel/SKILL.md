---
name: video-style-animated-text-reel
description: 'Create 9:16 vertical animated-text Reels, or add animated text to existing footage, in a glowing amber-on-black style. Signature moves are a giant condensed orange title standing behind the subject, words bending along curved arcs, dashed selection boxes dragged by a cursor, two-voice headlines (white sans-serif plus cream-gold italic serif) that sharpen word by word from blur, pixel-art chips that spin and plug into an install card, camera viewfinder overlays, and before/after panels. Face-free, with no host. Use whenever the user asks to add animated text, kinetic typography, or moving captions to a vertical video, or wants a numbered tools or tips Reel carried by text. Not for plain subtitles or SRT files, 16:9 demos, talking-head videos, game cartridge countdowns, or other named video-style skills.'
---
# Video Style: Animated Text Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhpvxXhKmk6/` (`devarya04`, `50.6s`). The core
idea: **text is the main actor.** Every spoken phrase appears as type that bends,
gets selected, or comes into focus, and one simple panel below proves the point.

**What was measured:** timings, layout, colors, loudness, and speech rate come from
the public Reel. Sound effects were not identified by ear. Items marked *(target)*
are recreation values, not measurements.

**Face-free by design:** the source shows its presenter in the hook
(`00:00–00:04.6`), inside many demo panels, and in the closing comment card
(`00:48–00:50.6`). This style leaves the person out. Never add a host, face, face
emoji, emoji row, mascot, or profile avatar, including inside small thumbnails.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:26.75–00:29.75`): Words sharpening from blur, tiles
  dropping out of a panel, a cursor muting a waveform, and a chip plugging in.
- `assets/ref_chip_install.png` (`00:05.5`): The numbered-item card: small label,
  two-voice headline, pixel chip, and install card.
- `assets/ref_two_voice_headline.png` (`00:28.7`): Headline over three stacked panels,
  gray for "bad" and amber for "good".
- `assets/ref_title_and_arc.png` (`00:01.0`): Giant title, curved words, selection
  box, cursor, and zoom dial. The dark block covers the presenter's head. Do not
  recreate the block or the person: put an object there instead.

The references show third-party names and marks. Use them for motion, light, and
layout only, and put the user's own or permitted marks in new videos.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical. Source file is `720x1280 @ 30fps`; deliver `1080x1920` *(target)* |
| **Visual Aesthetic** | Near-black stage, soft brown glow behind the active panel, deep red glow in the lower right corner |
| **Color Palette (Measured)** | Black `#020000`, corner red `#2D0700`, panel brown `#2E1B0D`, title gradient `#F9A359` to `#CC5918`, waveform amber `#DF7C38`, serif cream `#F6D9B4`, plain text white |
| **Camera & Motion** | Hook zooms while a dial counts `1.0x` to `3.0x`. After `00:04.6` the camera is still and only text and panels move |
| **Pacing / Rhythm** | A new headline about every `1.5–3s`. One panel event per headline |
| **Transitions** | Hard changes of panel with the headline fading in from blur. The stage never changes |
| **Typography** | Hook: tall condensed bold. Body: tight bold sans-serif line, then an italic high-contrast serif line |
| **Sound Design** | Voiceover about `170 WPM`, near `-14 LUFS` |

## The Five Text Moves

1. **Title behind the subject** (`00:00–00:01.4`). One word fills the width at
   `y ~ 10–42%` with a left-to-right orange gradient. The subject overlaps the lower
   middle of the word. Keep every letter recognizable.
2. **Arc words** (`00:00.4–00:04.5`). Short phrases follow a curve, arriving as a
   blurred strip that slides along the path and settles. Small linking words are
   light gray. The key word is two to three times larger.
3. **Selection box** (`00:00.6–00:03`). A dashed outline with four square handles
   closes around the key word, filled with transparent gold. A white cursor drags the
   corner. Use it on one word at a time.
4. **Two-voice headline** (from `00:04.6`). A tiny spaced-capitals label between two
   short lines, then the white sans-serif line, then the cream serif line. Each word
   fades from a wide blur to sharp in about `150ms` as it is spoken, and the serif
   word warms from gray to cream. A thin gold line then grows under it.
5. **Typed pill** (`00:48–00:50.6`). A glass capsule holds the call to action, a
   text cursor types the key word, and a list with `Send` buttons turns to `Sent`.

## Persistent Layout

| Zone | Content |
|---|---|
| `y 0–12%` | Empty, or viewfinder corners, timecode, and `60 fps` in the hook |
| `y 13–26%` | Label and two-voice headline |
| `y 27–75%` | One panel, chip card, or before/after stack |
| `y 75–100%` | Empty with the red corner glow. Hook only: zoom dial or resolution ruler |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:03.2]` Hook:** Giant title, curved phrase, boxed key word. Then a ring of
  3D pixel chips pops in around the subject while an install bar counts to `5/5`.
- **`[0:03.2–0:04.6]` Promise:** "If you want better results" in two arcs while a
  ruler climbs from `144p` to `4K`.
- **`[0:04.6–0:06]` Item card:** Label `SKILL ONE`, headline, and a chip that spins in,
  drops into a slot, and lights the card border. Repeat for each item, filling one
  more segment of the five-part bar.
- **`[0:06–0:13]` Proof, before and after:** A jagged line with a stumbling card, then
  a smooth curve with a gliding card and light trail.
- **`[0:15–0:21]` Proof, picking:** Tiles rain in, a labelled cursor ticks three, the
  rest dim, and the chosen ones fly into a timeline.
- **`[0:23–0:29]` Proof, sound:** A playhead lights each audio track, then bad sounds
  fall out of their panel and a random song is muted to a flat line.
- **`[0:30–0:38]` Proof, choice:** Three versions branch from one prompt. Two dim with
  short labels, and the winner glows. A diagonal light wipe turns raw into finished.
- **`[0:40–0:48]` Payoff:** One flat file becomes an editor window whose layers
  appear one by one.
- **`[0:48–0:50.6]` CTA:** The typed pill, with a plain product tile, no avatar.

Replace every name, number, and claim with ones the user supplies or can verify.
Label invented screens as illustrative.

## How to Create a New Video in This Style

### Path A: Add Animated Text to the User's Footage

1. **Remove people first.** Prefer shots of products, screens, hands, or places. If a
   face is in frame, crop it out, cut to another shot, or swap the shot for a panel.
   A solid cover is the last resort. Blur alone can leave a person recognizable.
2. **Darken the footage** so the text leads, and grade it toward warm brown.
3. **Get word timestamps** from the speech, for example:
   ```sh
   uvx --from openai-whisper whisper input.mp4 --model base.en --word_timestamps True --output_format json
   ```
   Correct misheard names by hand before animating.
4. **Choose one text move per phrase.** Use moves 1 to 3 in the hook and move 4 after.
   With no cutout of the subject, place the title above it, not behind.
5. **Keep the original audio** and render as in Path B.

### Path B: Programmatic Motion Graphics (HTML, HyperFrames, or Remotion) — Recommended

1. **Use these style tokens.** Easing and fonts are targets, except that the source's
   editor window lists `Big Shoulders` for the title (`00:44`):
   ```css
   :root {
     --stage: #020000;
     --corner: #2D0700;
     --panel: #2E1B0D;
     --title-a: #F9A359;
     --title-b: #CC5918;
     --amber: #DF7C38;
     --cream: #F6D9B4;
     --ease-settle: cubic-bezier(0.16, 1, 0.3, 1);
     --font-title: "Big Shoulders Display", Impact, sans-serif;
     --font-sans: "Inter", system-ui, sans-serif;
     --font-serif: "Playfair Display", Georgia, serif;
   }
   ```
2. **Bend words with an SVG path.** Put text in `<textPath>` and animate
   `startOffset` with a short directional blur. Do not rotate letters by hand.
3. **Layer the title** as background, title, subject cutout, then arc words. The
   subject is a transparent PNG of an object, such as a laptop or product.
4. **Reveal headline words** from `blur(14px)` and `opacity: 0` to sharp over `150ms`.
   Reserve each word's space so the line does not shift.
5. **Animate the chip:** a fast turn of about `300ms`, a hold, then a drop behind the
   slot edge using a mask. Light the card border when it lands.
6. **Add foley** *(target)*: whoosh for arcs, click for the box, and a low thud when a
   chip lands. Keep it under the voice.
7. **Render:**
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i mastered_audio.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow \
     -c:a aac -b:a 192k -ar 48000 output_animated_text_reel.mp4
   ```

### Path C: AI Video Generation

Use this only for a textless background or a short teaser, because video models
misspell text. Pass `assets/ref_clip_3s.mp4` to a model that accepts a reference
clip, adapt this prompt, then add the words with Path B:

```text
9:16 vertical motion graphics on a near-black stage with a soft brown glow and a
deep red glow in the lower right corner. No people, no face, no emoji, no avatar.
[0-3s] A <product or object> sits center frame on a dark desk in warm orange light.
Camera pushes in quickly, then settles. Empty space above it for a large title.
[3-7s] A glossy orange pixel-art chip spins in, stops facing the camera, and drops
into a slot on a dark brown glass card. The card border lights up amber.
[7-10s] Three brown glass panels stack up. The top two dim and the last one glows.
Audio: soft whooshes, one click, one low thud, no voice.
Avoid: faces, hosts, emoji, purple or blue neon, written words, shaky camera.
```

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` vertical, checked with `ffprobe`
- [ ] No face, host, emoji, mascot, or avatar in any inspected frame, including
      thumbnails, stock clips, editor previews, and the closing card
- [ ] Every word is spelled correctly and appears when it is spoken
- [ ] The title is still readable where the subject overlaps it
- [ ] Only one word at a time has the selection box
- [ ] Headline words do not shift sideways as later words appear
- [ ] Each headline stays long enough to read with the sound off
- [ ] Names, numbers, and claims are verified, and marks are the user's own or permitted

---
*Best 3s reference window: `00:26.75–00:29.75`*
