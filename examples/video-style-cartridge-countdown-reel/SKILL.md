---
name: video-style-cartridge-countdown-reel
description: 'Create 9:16 vertical ranked-list ("top five") Reels where every item is a chunky 3D retro game cartridge plugged into one terracotta console on a bright sky-blue studio stage. Signature moves are cartridges slamming into numbered slots, metal seal badges stamping on, rolling install counters, a field of thousands of cloned cartridges, each label turning into a physical demo of what the item does, a "WAIT FOR IT" plate hiding number one, and dark word-by-word captions with a blue selection box, over fast voiceover and foley SFX. No host, face, face emoji, emoji reaction row, or avatar. Use whenever the user asks to create, animate, or edit a vertical countdown, ranking, or top-N tools Reel in the cartridge countdown style. Not for night-desk gadget swaps, clay pixel hardware, voxel brick UI, smoked-glass or CAD blueprint Reels, talking-head videos, or 16:9 widescreen demos.'
---
# Video Style: Cartridge Countdown Reel

Reusable, topic-agnostic ranked-list blueprint modeled on
`https://www.instagram.com/reel/DhdIA_uT3hw/` (`qerchi`, `43.0s`). Each ranked
item is a game cartridge. One console holds them all, opens the Reel, and comes
back at the end.

**Face-free by design:** the source shows a row of reaction emojis, several of
them faces, on its comment card (`00:39.8–00:41`), and a smiling logo on its
demo brand's honey jar. This style leaves both out, and no bundled reference
includes them. Never add a human, cartoon host, mascot face, face emoji, emoji
reaction row, or profile avatar. The comment card holds only the typed keyword
and a send button.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00–00:03`): The hook. Cartridges slam into their
  slots from front to back, slot lights turn green, seal badges stamp on, and
  the camera pushes in on the clamped number one.
- `assets/ref_console_stack.png` (`00:02.8`): Full console with all five ranks,
  seals, the "WAIT FOR IT" plate, and the selection-box caption.
- `assets/ref_counter_field.png` (`00:05.5`): Hero cartridge with a finished
  counter in front of thousands of cloned cartridges rolling like waves.
- `assets/ref_honeycomb_fill.png` (`00:14.7`): A label turned into a physical
  metaphor. Every filled cell is one answered question.
- `assets/ref_plug_connect.png` (`00:38.7`): Connector blocks plugging into the
  console's side port.

These frames show third-party names and logos. Use them for motion, light, and
layout only, and put the user's own or permitted marks in new videos.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `1080x1920 @ 60fps` (the bundled clip is `720x1280 @ 24fps`) |
| **Visual Aesthetic** | Glossy 3D toy-hardware render: molded plastic cartridges with side ridges, debossed text, and gold edge connectors, on an empty blue studio stage with soft shadows |
| **Color Palette (Measured)** | Sky top `#95D7E5`, sky bottom `#3691AC`, console terracotta `#BB664C`, cartridge yellow `#ECD063`, cartridge dark green `#202D2F`, honey amber `#F4B254`, demo pink `#EA83A6`, CTA orange `#FF5017` |
| **Camera & Motion** | Slow push-ins on a centered object, fast blurred drops and flips between items, one pull-back for the clone field |
| **Pacing / Rhythm** | Five items in about `35s`, then an `8s` close. Each item runs `5–8s`: name, number, then demo |
| **Transitions** | No plain hard cuts were detected. One object becomes the next: a page peels off, a label shatters into hexagons, liquid fills the frame, the camera flies through a cut-out letter |
| **Animations & VFX** | Slot slams, stamped metal seals, rolling digit counters, page peel, honey splash, chrome cursor, plug sparks, letters popping out of a card |
| **Typography & Captions** | Rounded geometric sans-serif in near-black, centered at `y ~ 16–21%`, up to two lines; words blur in one by one, the current word is bold, and the key word gets a translucent blue box with two corner handles. Labels use a wide, heavy grotesque plus monospace for commands |
| **Sound Design** | Fast voiceover, about `230 WPM` (`163` words in `42s`), near `-14 LUFS`, with broadband hits on actions. The spectrogram drops to near silence between phrases, so no continuous music bed was found |

## Cartridge Anatomy

Every item uses the same shell, so viewers can compare them at a glance.

| Part | Content |
|---|---|
| Rank | Large raised numeral, terracotta on light shells |
| Logo and maker | Item's own or permitted mark, with maker and source in small text |
| Name | Two lines at most, widest type on the label |
| Counter | Seven rolling digits that stop on the exact verified number |
| Seal | Scalloped metal badge with the rounded number |
| Footer | Source pill, so the number can be checked |

Give each rank its own shell color. Number one gets clear plastic and chrome,
and its name stays behind a screwed-on "WAIT FOR IT" plate until its turn. One
rank may break the shape rule, as the source does with a triangular plate.

## Persistent Layout

| Zone | Content |
|---|---|
| `y 0–14%` | Empty sky |
| `y 15–22%` | Captions |
| `y 23–95%` | One centered hero object, never two competing ones |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:03]` Hook:** "Here are five of the most ___." Cartridges slam in,
  seals stamp on, and number one stays covered.
- **`[0:03–0:10]` Number five:** The cartridge flips to camera, its counter
  rolls, and clones fill the horizon. Demo: a generic purple page peels off to
  show a bold custom one.
- **`[0:10–0:15]` Number four:** The label shatters into the next shell. Demo: a
  question mark drops into empty honeycomb cells until every cell is full.
- **`[0:15–0:23]` Number three:** Giant gradient digits scroll across a dark
  shell. Demo: a dipper, a jar, a waveform made of honey, then the finished file
  as a cartridge.
- **`[0:23–0:29]` Number two:** The triangular plate turns over. Demo: a chrome
  cursor fills in a form on a framed browser until every field is ticked.
- **`[0:29–0:35]` Number one:** The plate comes off, the counter rolls to the
  largest number, and a chosen cartridge drops into the console.
- **`[0:35–0:40]` Turn:** A laptop shows the problem that is left. Connector
  blocks plug into the console's side port and solve it.
- **`[0:40–0:43]` CTA:** The keyword pops out of a plain terracotta comment card
  in 3D letters, the camera flies through one letter, and a message card shows a
  plain product icon and one orange button.

Use one small invented brand for every demo, so the demos read as one story.
Replace every rank, number, and claim with ones the user supplies or can verify,
and state the source and date of the ranking.

## How to Create a New Video in This Style

### Path A: Programmatic Motion Graphics (Remotion / Three.js / FFmpeg) — Recommended

1. **Use these style tokens.** Easing and font values are recreation targets, not
   measurements:
   ```css
   :root {
     --sky-top: #95D7E5;
     --sky-bottom: #3691AC;
     --console: #BB664C;
     --cart-yellow: #ECD063;
     --cart-dark: #202D2F;
     --amber: #F4B254;
     --pink: #EA83A6;
     --cta: #FF5017;
     --ease-slam: cubic-bezier(0.2, 1.3, 0.4, 1);
     --font-sans: "Figtree", "Inter", system-ui, sans-serif;
     --font-label: "Archivo Expanded", "Archivo", sans-serif;
     --font-mono: "JetBrains Mono", monospace;
   }
   ```
2. **Time the script first.** Get word timestamps from the voiceover, then assign
   one object action to each key phrase.
3. **Build the shared parts:** `SkyStage`, `Console` with numbered slots,
   `Cartridge` with `rank`, `shellColor`, and `label` props, `SealBadge`,
   `RollingCounter`, `WordCaption`, and `SelectionBox`.
4. **Animate:** cartridges drop with motion blur and slight overshoot, slot
   lights turn green on contact, and counters slow down before the last digits.
   Use instancing for the clone field.
5. **Add foley** on each action: clunks, stamps, digit ticks, peels, splashes,
   clicks. Keep it under the voice and skip the music bed.
6. **Render:**
   ```sh
   ffmpeg -y -framerate 60 -i frames/frame_%05d.png -i mastered_vo_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow \
     -c:a aac -b:a 192k -ar 48000 output_cartridge_countdown_reel.mp4
   ```

### Path B: AI Video Generation

Best for a 10-second teaser in any video model that accepts a reference clip.
Pass `assets/ref_clip_3s.mp4` and adapt this prompt:

```text
9:16 vertical glossy 3D toy-hardware Reel on an empty sky-blue studio stage
(#95D7E5 fading to #3691AC), soft shadows, one centered hero object. No people,
no host, no face, no face emoji, no emoji row, no mascot, no avatar.
[0-3s] A terracotta console (#BB664C) with five numbered slots. Chunky retro game
cartridges in white, yellow, dark green and black slam in one by one from front
to back with motion blur, and each slot light turns green. Scalloped metal seals
stamp onto the labels. A clear chrome cartridge numbered 1 sits at the back, its
name hidden by a screwed-on plate reading WAIT FOR IT. Slow push-in.
[3-6s] The white cartridge, number 5, flips to face the camera. Its label reads
<item name> and a black digit counter rolls up to <verified number>. The camera
pulls back over thousands of identical cartridges rolling like waves.
[6-10s] The label turns into <a physical metaphor for what the item does>, which
fills up or transforms completely, then drops away.
Captions: rounded near-black sans-serif near the top, words blurring in one by
one, current word bold, a translucent blue selection box around the key word.
Audio: fast, clear voiceover with clunks, stamps and digit ticks, no music.
Avoid: humans, faces, emoji, cartoon characters, dark backgrounds, flat 2D
graphics, shaky camera, illegible text.
```

### Path C: Hybrid

Generate the cartridge and metaphor shots with Path B, then add labels, counters,
seals, and captions with Path A so all text and numbers stay exact.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` vertical, checked with `ffprobe`
- [ ] No host, face, face emoji, emoji reaction row, mascot, or avatar in any
      inspected frame, including comment and message cards
- [ ] Same console and cartridge shell from hook to close
- [ ] Ranks run in order, and number one stays covered until its turn
- [ ] Each counter, seal, and spoken number agree, with a source and date
- [ ] Each demo shows what the item does, not only its logo
- [ ] Only one key word at a time has the selection box
- [ ] Logos and product marks are the user's own or permitted

---
*Best 3s reference window: `00:00–00:03`*
