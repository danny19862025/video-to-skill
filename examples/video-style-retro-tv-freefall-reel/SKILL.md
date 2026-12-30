---
name: video-style-retro-tv-freefall-reel
description: Create short 9:16 vertical hype trailers where every spoken word is a physical 3D prop, led by chunky 1970s television sets that tumble out of the sky and stack up into a sentence. Signature traits are one word per TV screen, a new set for every line (blue sky freefall, neon highway with gate signs, red curtain film stage, tunnel of screens, marquee shelf), rejected options shown as gates the camera flies through until a red NOPE, a TV that splits open around glowing wires, and letters landing on a shelf to spell the comment keyword. No captions, because the props are the text. Face-free, with no host. Use whenever the user asks for a retro TV Reel, words on 3D objects, a 10 to 15 second launch teaser, or a "this is all code" flex video. Not for long explainers, tutorials, ranked cartridge lists, or anything that needs detailed facts.
---
# Video Style: Retro TV Freefall Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/Dg-igmdo63p/` by `holcdenis`. The core idea:
**never caption the script; build each word as an object the camera meets.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `30fps`, `12.7s`). Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Face-free by design:** the source has no host or face, and none should be added.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00–00:03`): Five TVs fall in, one per word, stack into
  a sentence, then the camera dives into the last screen and lands on a neon road.
- `assets/ref_tv_stack.png` (`00:02.1`): The finished sentence as a tower of TVs.
- `assets/ref_neon_gate.png` (`00:03.5`): A rejected option as a gate over the road.
- `assets/ref_tv_exploded.png` (`00:06.6`): The TV splits open around glowing wires.
- `assets/ref_shelf_cta.png` (`00:11.6`): Keyword spelled by four TVs under a marquee.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `30fps`, about `10–15s` |
| **Visual Aesthetic** | Glossy retro 3D: rounded plastic, knobs, antennas, glowing screens, film-like bloom, shallow focus |
| **Color Palette (Measured, approximate)** | Sky `#367EAE`, warm cloud `#BA8A72`, night teal `#062A36`, amber `#EAA242`, curtain red `#721E1E`. TV shells in orange-red, cream, teal, and yellow |
| **Camera & Motion** | Always moving forward or falling. Objects spin in fast, then lock square to the lens |
| **Pacing / Rhythm** | One word every `0.3–0.5s`; a new set every `2–3s` |
| **Transitions** | Fly into a screen, through a gate, into glowing wires, or into a speaker cone |
| **Typography & Captions** | Tall condensed heavy capitals, glowing white, amber, or pale teal, filling the prop. No separate captions |
| **Sound Design** | Short punchy voiceover (`34` words in `12.7s`, about `160 WPM`), near `-14 LUFS` |

## The 3-Second Hook (Main Recipe)

| Time | Picture | Spoken |
|---|---|---|
| `0:00.0` | First TV already falling and facing the camera, word lit | "This" |
| `0:00.4–0:00.7` | Second TV tumbles past the lens and locks in front | "whole" |
| `0:00.8–0:01.1` | Third TV, new shell color | "film" |
| `0:01.2–0:01.3` | Fourth TV | "is" |
| `0:01.4–0:01.7` | Fifth TV with the key word in amber | "code" |
| `0:01.8–0:02.3` | Camera pulls back; all five stack into a readable tower | (pause) |
| `0:02.4–0:02.6` | Push into the last screen, land in the next world | "You think it's" |

**Rules that make it work**
- Each new TV hides the last one for a moment, then the old one is seen behind it.
- The key word gets the amber color; the others stay white or pale teal.
- The pull-back is essential. It turns separate words into one sentence.

## Set Pattern

| Time | Set | Use it for |
|---|---|---|
| `0:00–0:02.5` | TVs falling through sky | Bold claim |
| `0:02.5–0:05` | Neon highway, one gate per option, last sign flips to red | "Is it this? This? No." |
| `0:05–0:05.8` | Red TV screen with the answer | Punchline |
| `0:05.8–0:07.4` | TV splits open, wires glow, camera dives in | "But there is more" |
| `0:07.4–0:09.3` | Red curtain: film camera, then a bank of lamps | Feature one and two |
| `0:09.3–0:10.3` | Tunnel of screens, TV grows speakers | Feature three |
| `0:10.3–0:12.7` | Shelf under a marquee; letters drop in | Comment keyword |

**Prop rule:** the object should already mean the word. "Camera" is on a camera,
"light" is between lamps, and "sound" has speakers.

---

## How to Create a New Video in This Style

Collect first: **a script of 30–40 words**, **one claim of four to six words**,
**up to three rejected options**, **three features**, and **a keyword of four to six
letters**.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Record the voice first** and mark the start of every word.
2. **Set the tokens**:
   ```css
   :root {
     --sky: #367EAE;  --cloud: #BA8A72;  --night: #062A36;
     --amber: #EAA242;  --curtain: #721E1E;
     /* Recreation targets */
     --shell-red: #D9432A;  --shell-cream: #E3C48F;  --shell-teal: #3FB8A5;
     --shell-yellow: #E5C531;  --glow-white: #FFF6E0;  --glow-teal: #BFF5EC;
     --font-tall: "Anton", "Bebas Neue", sans-serif;
   }
   ```
3. **Build one good TV** with a swappable shell color and screen text, then reuse it for
   the hook, the punchline, the split, and the shelf.
4. **Build** `SkyFall`, `GateRoad`, `CurtainStage`, `ScreenTunnel`, and `ShelfMarquee`
   as separate sets with the same lighting strength.
5. **Land each TV on its word**: start the fall before the word so it locks in time.
   ```ts
   const startFrame = Math.round(wordStartSeconds * fps) - 8;
   ```
6. **Motion** *(targets)*: fall and lock `8–10` frames with one full spin and a small
   overshoot; pull-back `15` frames; set change `5–6` frames with strong motion blur.
7. **Match the join**: end one set on a close, dark, or bright shape and begin the next
   from the same shape and direction.
8. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_retro_tv_freefall.mp4
   ```

**Audio** *(recommended)*: wind while falling, a plastic clunk for each lock, a neon hum
and pass-by whoosh at each gate, a buzzer on the rejection, and a ding per letter.

### Path B: AI Video Generation

Make one set per shot with blank screens, and add all words afterwards.

```text
9:16 vertical glossy retro 3D animation. A chunky 1970s television with an
orange-red shell, two knobs, and antennas tumbles down through a blue sky with warm
clouds and stops facing the camera. Its dark screen is blank and softly glowing.
Many small blurred televisions fall in the background. Film-like bloom, shallow
focus, strong motion blur.
Avoid: people, faces, text, letters, logos, modern flat screens.
```

### Path C: Smaller Version

Use only the falling TVs and the shelf. Both need the same single model and give a
complete six-second teaser.

---

## Decision Rules & Pitfalls to Avoid

- **More than 40 words?** Use another style. Props need time to be read.
- **Accessibility**: without captions, make sure the props show every important word and
  add a full caption file or post text.
- **Rejected options**: naming other products is fine if it is true. Do not suggest
  they are bad, and do not use their logos.
- **Keep words short**: up to six letters on a TV and `16` on a gate.
- **Limit flashing**: neon and screen flicker must stay below three large flashes per
  second.
- **Only claim "all code" if it is.**
- **Reference assets are for style study**: they belong to the original creator. Do not
  place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16`, `30fps`, and `10–15s`, checked with `ffprobe`
- [ ] Every important word is readable with the sound off
- [ ] Each prop locks on the frame its word starts
- [ ] The full claim is visible at once in the pull-back
- [ ] Every set change continues the camera direction
- [ ] The keyword is held for at least one second at the end
- [ ] No host, face, borrowed logo, or fast flashing

---
*Sample video source: `https://www.instagram.com/reel/Dg-igmdo63p/` (shared via `https://www.instagram.com/share/FR_xBgFaM`)*
*Best 3s reference window: `00:00–00:03`*
