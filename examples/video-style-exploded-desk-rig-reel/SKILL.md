---
name: video-style-exploded-desk-rig-reel
description: Create 9:16 vertical tool and hardware explainer Reels where one 3D machine sits on a slim desk plinth, gets scanned by a light sheet, and comes apart into floating labelled parts. Signature traits are a strict red, black, and cream palette, scenes that alternate between a cream studio and a dark spotlit stage, a pixel-block dissolve between them, every claim shown as a physical device (gauge rack, split-flap counter, key wall, lamp board, paper scroll), and big two-line captions at the top with coral gradient key words. Face-free, with no host. Use whenever the user asks for an exploded view, PC teardown, "what is inside" or specs-check Reel, or a red and black 3D desk style. Not for smoked-glass or CAD blueprint Reels, night-desk gadget swaps, clay pixel hardware, countdown lists, or real repair instructions.
---
# Video Style: Exploded Desk Rig Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhiTbuTB8Lx/` by `aiwithharshini`. The core idea:
**put one machine on a stand and let every claim become a part you can see.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `60fps`, `72s`). Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Face-free by design:** the source has a cartoon host in the lower right of
every scene. She is left out here and painted out of the bundled assets, which is
why the area under the stand is empty. A small red block character with two eyes
still appears in the assets; replace it with a faceless helper such as a
screwdriver, robot arm, or drone. Never add a host, human, avatar, mascot face, or
face emoji.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00–00:03`): The intro. A light sheet scans the
  closed PC, the side glass comes off, parts slide out, and labels pop on.
- `assets/ref_exploded_rig.png` (`00:02.7`): Finished exploded view with five
  labels and a two-line caption.
- `assets/ref_gauge_rack.png` (`00:17.5`): Dark stage. Each spec has its own shelf,
  wired to a dial.
- `assets/ref_star_counter.png` (`00:12.9`): Cream stage. A flip calendar and a
  mechanical counter show age and popularity.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, source `60fps`; `30fps` is fine for a shorter render |
| **Visual Aesthetic** | Matte 3D product render with rounded edges, small printed labels, and soft contact shadows, always on the same cream-edged black desk plinth |
| **Color Palette (Measured, approximate)** | Cream stage `#F1F1EA` falling to `#E2DED4`, dark stage `#1D1D16`, plinth edge `#EFE1CC`, desk mat `#35291F`, signal red `#D35532`, deep coral `#C06343`. No other strong hue except small gold details |
| **Camera & Motion** | Three-quarter front view, slow drift, gentle push-ins. The object rebuilds; the camera does not fly |
| **Pacing / Rhythm** | `12` alternating light and dark scenes, about `2.5–9s` each. A part moves or a value changes roughly every second |
| **Transitions** | Pixel-block dissolve that travels down the frame in about `0.2s` and flips cream to dark or back |
| **Typography & Captions** | Heavy tight grotesque at the top (`y ~ 13–25%`), up to two lines. Words sharpen from blur as spoken. Key words use a coral gradient, and one word per section can fill the width |
| **Sound Design** | Clear voiceover at about `182 WPM` (`219` words in `72s`), near `-14 LUFS`. A continuous music bed could not be confirmed |

## The 3-Second Intro (Main Recipe)

| Time | Picture | Spoken |
|---|---|---|
| `0:00.0` | Closed machine already on its plinth, first caption word visible | "Someone" |
| `0:00.2–0:01.1` | Thin coral light sheet sweeps left to right; each part glows as it passes | "just built a tool" |
| `0:01.2–0:01.5` | Side glass and corner screws lift away; camera eases back | "that reads" |
| `0:01.5–0:02.2` | Heaviest part drops forward first, then the others slide out in turn | "your computer" |
| `0:02.0–0:02.6` | Dark label pills pop on, each tied to its part by a short coral line | "specs" |
| `0:02.6–0:03.0` | Exploded view holds so it can be read | (pause) |

**Rules that make it work**
- Start on the whole object. Viewers must know what it is before it opens.
- Parts move straight out from where they belong, so the viewer could put them
  back. Keep the shell in place as the anchor.
- Use four to six labels of one or two everyday words.
- Color the most important part red. Everything else stays black, gray, or cream.
- Later, add the new item in the empty slot and close the machine again.

## Scene Pattern After the Intro

Observed order, which can be remapped to any topic:

| Time | Stage | Physical device | What it explains |
|---|---|---|---|
| `0:03–0:07` | Cream | New chip slots in, case closes | What the tool adds |
| `0:07–0:09.5` | Dark | Monitor; blocks fall off the name | Name reveal |
| `0:09.5–0:14` | Cream | Flip calendar and split-flap counter | Age and popularity |
| `0:14–0:20` | Dark | Terminal, then three-shelf gauge rack | Setup and checks |
| `0:20–0:29` | Cream | Wall of keys, sorted by a slider | Searching a long list |
| `0:29–0:34` | Dark | Part in a cradle, memory blocks light up | Big machine result |
| `0:34–0:39` | Cream | Laptop with a memory meter | Small machine result |
| `0:39–0:47` | Dark | Checklist, then a paper scroll | Install and long memory |
| `0:47–0:57` | Cream | Lamp board, card conveyor, speed dial | Test results |
| `0:57–1:01` | Dark | Card printer beside the PC | Saved preferences |
| `1:01–1:06` | Cream | Router switched off, chat still replies | Works offline |
| `1:06–1:12` | Dark | Comment card and envelope | Call to action |

**Device rule:** pick a machine that naturally shows the kind of information:
amount → dial, count → split-flap, many options → key wall, pass or fail → lamps,
length → paper scroll, before and after → two stands side by side.

---

## How to Create a New Video in This Style

Collect first: **one hero object**, **four to six parts with plain names**, **three
to six claims with sources**, and **one device per claim**.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Get the voiceover and word timings first.**
2. **Set the tokens**:
   ```css
   :root {
     --cream: #F1F1EA;  --cream-low: #E2DED4;  --dark: #1D1D16;
     --plinth: #EFE1CC;  --mat: #35291F;
     --red: #D35532;  --coral: #C06343;
     /* Recreation targets */
     --coral-light: #E8957A;
     --ease-out-part: cubic-bezier(0.22, 1, 0.36, 1);
     --font-sans: "Inter Tight", "Inter", system-ui, sans-serif;
   }
   ```
3. **Build** `DeskPlinth`, `HeroRig`, `ScanSheet`, `PartLabel`, `GaugeRack`,
   `SplitFlapCounter`, `KeyWall`, `LampBoard`, `PixelDissolve`, and `TopCaption`.
   Keep the plinth and camera shared so every scene matches.
4. **Give each part a home and an exit direction**, then move it with one value:
   ```js
   // open: 0 = assembled, 1 = exploded
   part.position.copy(home).addScaledVector(exitDirection, distance * open);
   ```
   Run the same value back to `0` to close the machine.
5. **Motion** *(targets)*: scan `900ms`; each part `450ms` with an `80ms` stagger;
   labels appear `100ms` after their part stops; captions sharpen from `10px` blur
   in `150ms`.
6. **Dissolve**: a `40–48px` grid, each cell switching to the next scene at
   `row delay + small random offset`. Seed the randomness so renders match.
7. **Use the space**: with no host, scale the plinth up and center it near
   `y ~ 62%`, keeping captions at the top.
8. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_exploded_desk_rig.mp4
   ```

**Audio** *(recommended)*: soft scan hum, a light click for each part and label,
mechanical ticks for counters, and a short granular burst on the dissolve.

### Path B: AI Video Generation

Good for the intro only. Add labels and captions afterwards.

```text
9:16 vertical 3D product animation. A black <OBJECT> with one signal-red part
stands on a black desk plinth with a cream edge, in a bright cream studio.
[0-1s] A thin coral sheet of light sweeps across it from left to right.
[1-3s] The side panel lifts off and <4-6 PARTS> slide straight out and float in
place around the open shell.
Slow camera drift, matte materials, soft shadows, empty space at the top.
Avoid: people, hosts, mascots, faces, text, logos, extra colors, fast camera.
```

### Path C: Hybrid

Render or generate the object, then add labels, dials, captions, and dissolves
with Path A so all text and numbers stay sharp.

---

## Decision Rules & Pitfalls to Avoid

- **Only need an intro?** Use the 3-second recipe and hold the exploded view.
- **Topic is not hardware?** Choose an object that stands for it, such as a camera
  for content or a cash register for sales, and rename the parts.
- **Keep parts plausible**: Do not invent internals for a real product. If accuracy
  matters, check a real diagram first.
- **Do not reuse the source's claims**: Its star counts, model scores, and speeds
  were not checked. Use verified numbers with a source and date.
- **On-screen commands**: Show only commands from an official source that the user
  has reviewed. Do not copy the install command seen in the source Reel.
- **One accent only**: A second bright color breaks the look.
- **Reference assets are for style study**: They belong to the original creator and
  show their handle. Do not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and the chosen frame rate, checked with `ffprobe`
- [ ] The whole object is recognizable in the first frame
- [ ] Four to six labels, readable at phone size and tied to the right part
- [ ] Parts return to the same places when the machine closes
- [ ] Cream and dark scenes alternate, and the plinth stays in the same place
- [ ] Each device reads correctly with the sound off
- [ ] Every number is verified, with its source and date recorded
- [ ] No host, human, mascot face, face emoji, or borrowed logo

---
*Sample video source: `https://www.instagram.com/reel/DhiTbuTB8Lx/` (shared via `https://www.instagram.com/share/GmbcpV3hI`)*
*Best 3s reference window: `00:00–00:03`*
