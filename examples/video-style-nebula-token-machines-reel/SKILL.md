---
name: video-style-nebula-token-machines-reel
description: 'Create 9:16 vertical explainer Reels on a near-black space stage with a faint rust nebula, thin chart grid, and glossy black floor, where one glowing purple token (the product) plugs into a new toy-like 3D machine for every point. Signature moves are a radial crusher shrinking a rolling number, a dive into a wall of flipping tiles that recolors a whole object, a token-powered sewing machine, loom, aquarium, and switchboard, a hinged shelf that holds every use case at once, huge glowing counters, and gray-to-white captions with a purple selection box. No host, face, face emoji, or mascot. Use whenever the user asks to create, animate, or edit a vertical tool, AI model, or "ways to use it" Reel in the nebula token machines style, or wants each point shown as its own contraption. Not for one exploded desk machine, game cartridge countdowns, lamplit gadget swaps, violet transit maps, talking-head videos, or 16:9 demos.'
---
# Video Style: Nebula Token Machines Reel

Reusable, topic-agnostic vertical explainer blueprint modeled on
`https://www.instagram.com/reel/DhUdCPxh1Kf/` (`aiforsavages`, `90.6s`). The
product is one round token. Every claim gets its own machine, and the token is
always the part that makes that machine run.

**Face-free by design:** the source prints a cartoon dog face on the token,
shows real people in video thumbnails (`00:57–01:02`), and shows a smiling brand
logo and face emoji (`00:33–00:36`). This style leaves them all out, and no
bundled reference shows them. Put a plain geometric mark on the token. Never add
a human, cartoon host, mascot, face, face emoji, or profile photo.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:15.5–00:18.5`): The signature move. The camera
  sits in a wall of gray number tiles, tiles flip to blue, white, and purple,
  then it pulls out fast to show the whole object recolored.
- `assets/ref_number_crusher.png` (`00:08.6`): Radial press with a gold gear
  ring, flying purple chips, and the number rolling down above it.
- `assets/ref_recolored_object.png` (`00:18.5`): The finished object built from
  three tile colors, with the boxed caption.
- `assets/ref_machine_shelf.png` (`00:49.4`): Four small machines on one shelf,
  each level with its own color and label, and the token on top.

All three frames and the clip keep a small object emoji (a pick, a dart, a
factory) beside the caption box. It is optional. They also show third-party
names. Use them for motion, light, and layout only.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `1080x1920 @ 60fps` |
| **Visual Aesthetic** | Clean toy-like 3D machines on a glossy black floor, in front of a dim rust-brown nebula and planet, a thin chart grid, and small axis numbers at both edges |
| **Color Palette (Measured)** | Space black `#080D14`, token glow `#9C43DE`, tile purple `#9F4DC3`, tile blue `#4576C9`, chip violet `#574AA8`, machine gold `#C6A53B`, sign yellow `#D3BF23`, teal `#35AAA4` |
| **Camera & Motion** | Slow orbit or push while a machine works, then a fast blurred move to the next one |
| **Pacing / Rhythm** | About 20 set pieces in `90s`; most hold `3–7s` and change state on each phrase |
| **Transitions** | The old machine flies apart or leaves with motion blur while parts of the next one fly in and assemble (`00:05.6–00:06.4`) |
| **Animations & VFX** | Parts assembling from off-screen, rolling digits, flipping tiles, flying chips, purple rim glow, floor reflections, fast zoom blur |
| **Typography & Captions** | Bold grotesque sans-serif. Captions sit at `y ~ 16%`: new words are white, older words dim to gray, and key phrases get a purple box with two corner dots. Counters are huge, white, and softly glowing at `y ~ 27–37%` with a small label under them |
| **Sound Design** | Fast voiceover, about `211 WPM` (`319` words in `90.6s`), near `-14 LUFS`. Level between phrases falls as low as `-60 dB`, so no constant music bed was confirmed |

## The Token Rule

The token is the same size class, glow, and mark in every scene, and it always
does a job. Pick a machine whose action *is* the claim:

| Claim type | Machine seen in the source |
|---|---|
| Something got smaller | Radial press; the number rolls down as chips fly off |
| The capacity is larger than usual | Radial engine that grows extra rows of cylinders |
| The inside changed | Object made of tiles that flip to new colors |
| It wins a comparison | Scoreboard with rows lighting up beside a shrinking tower of crates |
| It handles many tools | Rotating tool head stamping checklists |
| Download or pick one | Vending machine dropping the token |
| Combine two parts | Sewing machine stitching a patch onto a banner |
| Sort a flood of items | Hopper, chute, and reject cart |
| Find the pattern | Loom weaving comments into a banner |
| Keep it private | Sealed aquarium labelled as the user's computer |
| Answer requests | Telephone switchboard with patch cables |

Design a new machine when none of these fits. Never reuse one for two claims.

## Persistent Layout

| Zone | Content |
|---|---|
| `y 0–13%` | Dark space and grid, left empty |
| `y 14–20%` | Captions, one or two lines |
| `y 23–38%` | Giant counter and label, or a terminal card, only when needed |
| `y 38–80%` | The machine |
| `y 80–100%` | Glossy floor with its reflection |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:04]` Hook:** Rival tokens sit in a glowing ring. Only the hero token
  stays as the camera drops onto the hardware. The full hook sentence is on
  screen from the start, with two boxed key words.
- **`[0:04–0:14]` What it is:** Token name, then the crusher and the engine.
- **`[0:14–0:19]` The trick:** Dive into the tiles and pull out.
- **`[0:19–0:34]` Proof:** Scoreboard, tool head, then the real hardware closing
  up into a laptop with a speed counter.
- **`[0:34–0:47]` How to get it:** Vending machine, sewing machine with the real
  commands typed above it, a scale with a layer counter, a padlock.
- **`[0:47–0:50]` Turn:** A clock, then the shelf with all use cases as tiny
  machines.
- **`[0:50–1:22]` Numbered uses:** One large machine per use, each starting with
  the spoken number.
- **`[1:22–1:31]` Payoff:** One big total, the running cost on a receipt, the
  shelf again, then the token docking into the hardware with a price tag.

Scale the number of machines to the script: a 30-second Reel needs five or six.
Replace every number, claim, and product with ones the user supplies or can
verify, and say who ran each test.

## How to Create a New Video in This Style

### Path A: Programmatic 3D (Remotion / Three.js / Blender / FFmpeg) — Recommended

1. **Use these style tokens.** Easing and font values are recreation targets, not
   measurements:
   ```css
   :root {
     --space: #080D14;
     --glow: #9C43DE;
     --tile-purple: #9F4DC3;
     --tile-blue: #4576C9;
     --gold: #C6A53B;
     --yellow: #D3BF23;
     --teal: #35AAA4;
     --ease-assemble: cubic-bezier(0.16, 1, 0.3, 1);
     --font-sans: "Inter", "Helvetica Neue", system-ui, sans-serif;
     --font-mono: "JetBrains Mono", monospace;
   }
   ```
2. **Script first.** Get word timestamps, split the script into claims, and write
   one line per claim: machine, what the token does, and what visibly changes.
3. **Build the shared parts:** `SpaceStage` (nebula, grid, reflective floor),
   `Token`, `RollingCounter`, `FlipTileWall`, `MachineShelf`, `WordCaption`, and
   `SelectionBox`.
4. **Animate:** assemble each machine in about `400–600ms` from blurred parts,
   run it while the line is spoken, then break it apart into the next one. Render
   motion blur; the fast moves depend on it.
5. **Add foley** for each machine: clanks, clicks, rolls, and whooshes, under the
   voice.
6. **Render:**
   ```sh
   ffmpeg -y -framerate 60 -i frames/frame_%05d.png -i mastered_vo_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow \
     -c:a aac -b:a 192k -ar 48000 output_nebula_token_reel.mp4
   ```

### Path B: AI Video Generation

Best for a 10-second teaser in any video model that accepts a reference clip.
Pass `assets/ref_clip_3s.mp4` and adapt this prompt:

```text
9:16 vertical clean 3D product Reel. Near-black space stage (#080D14), a faint
rust-brown nebula behind, a thin chart grid, and a glossy black reflective
floor. The hero is one round metal token with a glowing purple rim (#9C43DE) and
<the user's own plain geometric mark>. No people, no host, no face, no mascot,
no emoji.
[0-3s] A radial steel press with a gold gear ring assembles from flying parts
around <the big old thing>. It squeezes, purple chips fly off, and a huge white
number above rolls down from <old value> to <new value>.
[3-6s] Fast blurred dive into <an object that stands for the topic> built from
thousands of gray tiles. Tiles flip to blue (#4576C9), white, and purple
(#9F4DC3), then the camera pulls out fast to show the whole object recolored.
[6-10s] A glass shelf with one tiny working machine per level, each level glowing
in its own color, folds open. The purple token lands on top and every machine
starts moving.
Captions: bold white sans-serif near the top, older words dimmed to gray, a thin
purple box with two corner dots around the key phrase.
Audio: fast, clear voiceover with mechanical clicks, clanks and whooshes.
Avoid: humans, faces, animals, mascots, emoji, daylight, flat 2D graphics, shaky
camera, illegible text.
```

### Path C: Hybrid

Generate machine shots with Path B, then add captions, counters, commands, and
labels with Path A so all text stays exact.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` vertical, checked with `ffprobe`
- [ ] No host, mascot, face, face emoji, or profile photo in any inspected frame,
      including the token, video thumbnails, and brand logos
- [ ] The token looks the same and does a job in every machine
- [ ] No machine is used for two different claims
- [ ] Every counter matches the spoken number, and every number is verified
- [ ] Commands on screen are real and were tested
- [ ] Logos and product marks are the user's own or permitted

---
*Best 3s reference window: `00:15.5–00:18.5`*
