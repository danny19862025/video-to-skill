---
name: video-style-rainy-neon-street-reel
description: 'Create 9:16 vertical explainer Reels set on one rainy cobblestone shopping street at night, with neon shop signs, striped awnings, string lights, and wet reflections, where tech ideas become street props. Signature moves are an invisible glass pane shown only by rain splashing off it, a giant glossy ball standing for the big rival, shops standing for websites or options, a bulb-framed billboard that fills in a results table, a tabletop race track, a shutter slamming down, and two-line light and bold captions with a blue selection box. No host, face, face emoji, or avatar. Use whenever the user asks to create, animate, or edit a vertical tool review, comparison, or "is it worth it" Reel in the rainy neon street style, or wants an invisible or background tool made visible. Not for night office tower cutaways, lamplit desk gadget Reels, violet transit maps, talking-head videos, or 16:9 demos.'
---
# Video Style: Rainy Neon Street Reel

Reusable, topic-agnostic vertical explainer blueprint modeled on
`https://www.instagram.com/reel/Dhf-w3ANlZV/` (`frames.explains`, `76.4s`). The
whole story happens on one wet street at night. Each idea is a prop on that
street, and the rain helps show things that are hard to see.

**Face-free by design:** the source has a cartoon host in the lower frame from
about `00:07` to the end, a paper with a smiley face (`00:01–00:04`), a
trench-coat figure (`00:59–01:05`), and profile icons on the closing cards. This
style leaves them all out, and no bundled reference shows them. Never add a
human, cartoon host, figure, face, face emoji, or avatar. The source also swears
in the voiceover and on one sign. Keep new scripts clean unless the user asks.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:03.9–00:06.9`): The signature move. Rain splashes
  on the top edge of a clear pane in front of a giant ball, the pane turns and
  lights up in sparks, the ball rolls away, and the shops appear.
- `assets/ref_rain_outline.png` (`00:05.4`): The pane shown only by splashes and
  a thin edge, with the blue caption box.
- `assets/ref_shopfront_reveal.png` (`00:06.8`): Teal, gold, and pink shops,
  price tags, and the pane with its glowing core.
- `assets/ref_plugged_billboard.png` (`00:20.6`): A cable from the pane powers a
  standing screen while the request is typed.
- `assets/ref_tabletop_race.png` (`00:50.1`): A small race track on a crate, with
  time tags, for a claim that is only true at small scale.

These show third-party logos and product screens. Use them for motion, light,
and layout only, and put the user's own or permitted marks in new videos.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `1080x1920 @ 60fps` |
| **Visual Aesthetic** | Stylized 3D night street: rounded cobblestones, brick buildings, lit windows, neon signs, striped awnings, string lights, steady rain |
| **Color Palette (Measured)** | Night plum `#0E050B`, wet brick `#442A27`, window light `#CD854A`, tool glow `#CC703D`, shop teal `#4BB7AE`, sign gold `#E4B042`, sign pink `#EE4A8E` |
| **Camera & Motion** | Low street-level view with slow pushes, fast blurred moves along the street, and one trip inside a shop |
| **Pacing / Rhythm** | About 15 beats in `76s`; most run `3–7s`, with a prop changing state on each phrase |
| **Transitions** | Blurred travel along the same street, a prop rolling or smashing through, and a walk through a shop door |
| **Animations & VFX** | Rain streaks, splash outlines, puddle ripples, sparks, typed text, flip counters, gold star confetti, glossy reflections |
| **Typography & Captions** | Rounded geometric sans-serif, centered at `y ~ 18–24%`, one or two short lines; spoken words are light and gray-white, the current word is bold white, and the key word gets a thin blue box with two corner dots |
| **Sound Design** | Voiceover at about `196 WPM` (`250` words in `76.4s`), near `-14 LUFS`. A quiet bed stays near `-33 dB` between phrases; its type was not identified, and rain ambience suits it |

## Street Prop Language

| Idea | Prop |
|---|---|
| The tool that works unseen | Clear glass pane, visible only by rain, with a glowing core when active |
| The big, well-known rival | Giant glossy ball in the rival's colors, heavy enough to splash |
| Websites or options to compare | Three shops: teal, gold, and pink |
| Name, price, and popularity | Bulb-framed hanging sign, a paper price tag, a flip counter |
| Connecting two things | Thick cable and plug that sparks when it joins |
| Results | Bulb-framed billboard table that fills in cell by cell |
| Blocked or refused | The shop's metal shutter slams down |
| A claim with a catch | Banner that tears, then a tiny race track on a crate |
| Something useless removed | Seats thrown out of a small red car |
| A safety warning | Sign-in card swallowed by a shutter and a padlock |

Each shop keeps its color in every scene and in the table header.

## Persistent Layout

| Zone | Content |
|---|---|
| `y 0–16%` | Dark buildings, sky, and rain, left empty |
| `y 17–25%` | Captions |
| `y 27–62%` | Main prop, sign, or billboard |
| `y 62–80%` | Shops, pane, or ball meeting the ground |
| `y 80–100%` | Wet cobblestones with reflections, left empty |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:07]` Hook:** Ask why anyone would want the strange thing. Show it
  only by what bounces off it, then light it up and say who it is for.
- **`[0:07–0:19]` What it is:** Hanging sign, price tag, flip counter, then one
  everyday comparison (the car without seats).
- **`[0:19–0:30]` How it works:** Plug in the screen, type a real request, visit
  the shops, and fill the billboard.
- **`[0:30–0:40]` Honest test:** Clear the board and run it again with real
  results: one full pass, one partial, one refusal.
- **`[0:40–0:59]` Versus the rival:** What the rival needs, the torn banner, the
  tabletop race, then the full-size result, even when the rival wins.
- **`[0:59–1:08]` Catch:** Setup steps and the safety warning.
- **`[1:08–1:16]` Verdict and CTA:** Both props side by side, each with its job,
  then a comment card and a message card with plain icons.

Label made-up figures `example` and measured ones with who ran the test, as the
source billboard does. Keep the results that go against the tool.

## How to Create a New Video in This Style

### Path A: Programmatic 3D (Remotion / Three.js / Blender / FFmpeg) — Recommended

1. **Use these style tokens.** Easing and font values are recreation targets, not
   measurements:
   ```css
   :root {
     --night: #0E050B;
     --brick: #442A27;
     --window: #CD854A;
     --tool-glow: #CC703D;
     --shop-teal: #4BB7AE;
     --shop-gold: #E4B042;
     --shop-pink: #EE4A8E;
     --ease-slam: cubic-bezier(0.2, 1.3, 0.4, 1);
     --font-sans: "Figtree", "Inter", system-ui, sans-serif;
   }
   ```
2. **Script first.** Get word timestamps, then give each phrase one prop from the
   table and one visible change.
3. **Build the shared parts:** `StreetScene` (three shops, cobblestones, string
   lights), `Rain` with collision splashes, `GlassPane` with an `active` prop,
   `RivalBall`, `BulbBillboard`, `PriceTag`, `FlipCounter`, and `WordCaption`.
4. **Animate:** make rain hit the pane's top edge so it reads before its outline
   does. Drop heavy props with a splash and a puddle ripple. Keep the street
   layout fixed between scenes.
5. **Add sound** under the voice: soft rain, splashes, sparks, sign clanks, a
   shutter slam, and key taps.
6. **Render:**
   ```sh
   ffmpeg -y -framerate 60 -i frames/frame_%05d.png -i mastered_vo_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow \
     -c:a aac -b:a 192k -ar 48000 output_rainy_street_reel.mp4
   ```

### Path B: AI Video Generation

Best for a 10-second teaser in any video model that accepts a reference clip.
Pass `assets/ref_clip_3s.mp4` and adapt this prompt:

```text
9:16 vertical stylized 3D night scene. An empty cobblestone shopping street in
steady rain, three small shops with teal, gold, and pink neon signs and striped
awnings, string lights, warm windows, and glossy wet reflections. No people, no
host, no face, no emoji, no avatar.
[0-3s] Rain splashes off something invisible in the middle of the street. Only
the bright line of droplets and a faint rounded edge show a clear glass pane. A
giant glossy ball in <the rival's colors> rolls in behind it with a splash.
[3-6s] The pane turns, bursts into orange sparks, and a glowing core (#CC703D)
with <the user's own simple mark> lights up inside it. The ball rolls out of
frame and the three shops appear behind the pane.
[6-10s] A billboard framed in light bulbs drops in on chains above the shops.
White cards flip into a three-column table, one column for each shop color, and
one shop's metal shutter slams down.
Captions: rounded white sans-serif near the top, one or two short lines, current
word bold, a thin blue box with two corner dots around the key word.
Audio: clear voiceover with soft rain, splashes, sparks and a metal slam.
Avoid: humans, faces, characters, emoji, daylight, dry ground, flat 2D graphics,
shaky camera, illegible text.
```

### Path C: Hybrid

Generate the street and prop shots with Path B, then add captions, signs, prices,
and the billboard table with Path A so all text stays exact.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` vertical, checked with `ffprobe`
- [ ] No host, figure, face, face emoji, or avatar in any inspected frame,
      including papers, signs, and comment and message cards
- [ ] Same street, rain, and shop colors in every outdoor scene
- [ ] The pane can be read from the rain before it lights up
- [ ] Example figures are labelled, and every measured number names its source
- [ ] Results that go against the tool are kept
- [ ] No swearing in voice, captions, or signs unless the user asked for it
- [ ] Logos and product marks are the user's own or permitted

---
*Best 3s reference window: `00:03.9–00:06.9`*
