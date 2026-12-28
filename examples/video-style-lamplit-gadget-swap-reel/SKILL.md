---
name: video-style-lamplit-gadget-swap-reel
description: 'Create 9:16 vertical gadget and smart-home explainer Reels set on a polished dark-wood desk at night, with an amber table lamp, city bokeh, and one glossy black 3D device whose glowing ring changes color to tell the story (blue #2DCFF9 before, orange #F9732F after, green yes, red no, yellow caution). Signature moves are popping the device open in sparks and swapping its glowing core, lightning links, a glass dome, a numbered step stack, whip-pan transitions, and word-by-word captions with a blue selection box on the key word, over voiceover and foley SFX. No host, face, face emoji, or avatar. Use whenever the user asks to create, animate, or edit a vertical device hack, smart-home, or hardware swap Reel in the lamplit gadget swap style. Not for clay pixel hardware, isometric desk diorama, smoked-glass or CAD blueprint Reels, talking-head videos, or 16:9 widescreen demos.'
---
# Video Style: Lamplit Gadget Swap Reel

Reusable, topic-agnostic vertical explainer blueprint modeled on
`https://www.instagram.com/reel/DhTM5CJokIY/` (`canwe.ai`, `37.9s`). One device
stays on one desk for the whole Reel, and its light ring shows the state of the
story.

**Face-free by design:** the source shows a small cartoon face avatar on its
closing message card (`00:36–00:38`). This style leaves it out, and no bundled
reference includes it. Never add a human, cartoon host, face, face emoji, or
profile avatar. Use a plain product icon on message cards.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00.3–00:03.3`): The signature move. The lid pops
  off in sparks, the blue core lifts out and dies, an orange core takes its
  place, and the lid slams shut with a shockwave ring.
- `assets/ref_core_swap.png` (`00:02.2`): Open device, lightning, orange core,
  dead ring on the desk, and the selection-box caption.
- `assets/ref_glass_dome.png` (`00:15.3`): A brass-based glass dome sealing off
  the old service while its cable still pulses blue.
- `assets/ref_step_stack.png` (`00:20.2`): Numbered slabs with the device on top
  and the one risky step in yellow.
- `assets/ref_status_rings.png` (`00:29.7`): Green and red rings with matching
  verdict cards.

These frames show third-party logos. Use them for motion, light, and layout
only, and put the user's own or permitted marks in new videos.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `1080x1920 @ 30fps` |
| **Visual Aesthetic** | Polished 3D product render: glossy black device on reflective dark wood, amber fabric lamp with brass stem, window sill, and round city bokeh behind |
| **Color Palette (Measured)** | Night black `#060305`, desk brown `#46312C`, warm desk light `#623F37`, "before" blue `#2DCFF9`, "after" orange `#F9732F`, lamp glow `#FBB053`, "yes" green `#3AE186`, "no" red `#EA4C44` |
| **Camera & Motion** | Slow push-ins at desk height, slightly above the device, between fast horizontal whip-pans |
| **Pacing / Rhythm** | About twelve beats in `38s`; each beat runs `1.5–4s` with one visible state change per phrase |
| **Transitions** | Motion-blurred whip-pans along the same desk (`00:20.5`, `00:24`, `00:28`, `00:30.2`), so the Reel feels like one place |
| **Animations & VFX** | Spark bursts, white lightning links, glowing rings spreading over the desk, floor reflections of every card, typed terminal text, rolling counters, app tiles flying off |
| **Typography & Captions** | Rounded geometric sans-serif, centered at `y ~ 20%`, one line of 1–3 words; the current word is bold white, earlier words dim to gray, and the key word gets a thin blue selection box with two corner handles |
| **Sound Design** | Fast voiceover, about `255 WPM` (`161` words in `37.8s`), near `-14 LUFS`, with broadband hits on actions. The spectrogram drops to near silence between phrases, so no continuous music bed was found |

## Ring Color Language

The ring, desk glow, and floor rings always change together.

| Color | Meaning |
|---|---|
| Blue | The old way, before the change |
| Orange | The new way, after the change |
| Green | Supported, or download ready |
| Red | Not supported |
| Yellow | Needs care or manual work |

## Persistent Layout

| Zone | Content |
|---|---|
| `y 0–17%` | Dark window and bokeh, left empty |
| `y 18–23%` | Captions |
| `y 26–48%` | Floating card, glowing core, or screen |
| `y 48–80%` | The hero device on the desk, with rings and reflections |
| `y 86–90%` | Small black source or caveat pill, only when a claim needs one |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:03]` Hook:** "What if you rip out X and put Y in its place?" Run the
  core swap from blue to orange.
- **`[0:03–0:08]` Proof:** A maker card, then a repo card with rolling star and
  fork counts and a button that flashes green.
- **`[0:08–0:14]` Change:** The old core shrinks and goes dark. New cores link to
  the device by lightning, with a cost caveat in the pill.
- **`[0:14–0:17]` Benefit:** The glass dome drops over the old service and its
  cable sparks and snaps.
- **`[0:17–0:21]` How:** A laptop types one command, then numbered slabs stack up
  under the device. The hard step is yellow.
- **`[0:21–0:28]` Payoff:** A hub icon lights up, a TV and window blinds respond,
  and a pile of app tiles flies off the desk.
- **`[0:28–0:35]` Catch:** Red and green rings show what is supported, a laptop
  shows what is required, and price tags show the cheap route.
- **`[0:35–0:38]` CTA:** A comment card types the keyword, then a message card
  with a plain product icon and one orange button.

Keep the catch. Replace every number, claim, and product with ones the user
supplies or can verify.

## How to Create a New Video in This Style

### Path A: Programmatic Motion Graphics (Remotion / Three.js / FFmpeg) — Recommended

1. **Use these style tokens.** Easing and font values are recreation targets, not
   measurements:
   ```css
   :root {
     --night: #060305;
     --desk: #46312C;
     --desk-lit: #623F37;
     --before: #2DCFF9;
     --after: #F9732F;
     --lamp: #FBB053;
     --yes: #3AE186;
     --no: #EA4C44;
     --ease-slam: cubic-bezier(0.2, 1.3, 0.4, 1);
     --font-sans: "Figtree", "Inter", system-ui, sans-serif;
     --font-mono: "JetBrains Mono", monospace;
   }
   ```
2. **Time the script first.** Get word timestamps from the voiceover, then assign
   one device action to each key phrase.
3. **Build the shared parts:** `DeskScene` (lamp, bokeh, reflective desk),
   `HeroDevice` with a `ringColor` prop, `FloorRing`, `Lightning`, `GlassCard`,
   `WordCaption`, `SelectionBox`, and `SourcePill`.
4. **Animate:** lids and cards land with slight overshoot, floor rings expand and
   fade on each impact, and whip-pans last about `200–300ms` with strong
   horizontal blur.
5. **Add foley** on each action: sparks, clicks, thuds, whooshes, key taps. Keep
   it under the voice and skip the music bed.
6. **Render:**
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i mastered_vo_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow \
     -c:a aac -b:a 192k -ar 48000 output_lamplit_gadget_reel.mp4
   ```

### Path B: AI Video Generation

Best for a 10-second teaser in any video model that accepts a reference clip.
Pass `assets/ref_clip_3s.mp4` and adapt this prompt:

```text
9:16 vertical cinematic 3D product Reel. A polished dark-wood desk at night, an
amber fabric table lamp on the left, round city bokeh through the window, soft
reflections on the desk. One glossy black <the user's device> sits center frame
with a glowing light ring. No people, no host, no face, no face emoji, no
avatar.
[0-3s] The ring glows blue (#2DCFF9). The lid pops off in white sparks and shows
a green circuit board. A glowing blue core lifts out on threads of lightning,
turns black, and drops on the desk. An orange core (#F9732F) shaped like <the
user's own icon> takes its place. The lid slams shut and an orange ring of light
spreads across the desk.
[3-6s] Fast blurred whip-pan along the same desk. A glass dome with a brass base
drops over <the old service or problem>, and its blue pulsing cable sparks and
snaps.
[6-10s] Whip-pan. Black slabs numbered 1 to <number of steps> stack up one by one
under the device, with the hardest step in yellow. The ring pulses orange.
Captions: rounded bold white sans-serif near the top, one to three words at a
time, earlier words dimmed to gray, a thin blue selection box around the key
word.
Audio: fast, clear voiceover with sparks, clicks, thuds and whooshes, no music.
Avoid: humans, faces, emoji, cartoon characters, daylight, flat 2D graphics,
shaky camera, illegible text.
```

### Path C: Hybrid

Generate the hero device shots with Path B, then add captions, cards, counters,
and source pills with Path A so all text stays exact.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` vertical, checked with `ffprobe`
- [ ] No host, face, face emoji, or avatar in any inspected frame, including
      comment and message cards
- [ ] Same desk, lamp, and device in every scene
- [ ] Ring color matches the meaning table on every beat
- [ ] Only one key word at a time has the selection box
- [ ] Limits and costs are stated, and every number is verified
- [ ] Logos and product marks are the user's own or permitted

---
*Best 3s reference window: `00:00.3–00:03.3`*
