---
name: video-style-spark-blueprint-laptop-reel
description: Create 9:16 vertical explainer Reels filmed as a real laptop on a dark, lamplit desk, while its screen plays a widescreen kinetic-type animation drawn by one glowing orange spark on a navy blueprint grid. Signature traits are words that go from outline to hot orange to glowing ice white as they are spoken, grid lines and diagrams traced by the spark, a prompt typed over a 3D perspective floor, code beside a live preview, full-screen orange word slams, and sudden cuts to a white paper form with a red pen that light up the whole desk. Face-free, with no host. Use whenever the user asks for a laptop-on-desk screen Reel, glowing blueprint typography, a spark that draws the scene, or a "this was made with code" motion graphics video. Not for smoked-glass or white CAD sheet Reels with a cartoon host, night-desk gadget swaps, laptop agent-swarm editing intros, or plain screen recordings.
---
# Video Style: Spark Blueprint Laptop Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DeEmzj3z0Wb/` by `siddhantt.ai`. The core idea:
**one orange spark draws everything the voice says, on a screen that lights a real
desk.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `60fps`, `92.5s`). Colors were sampled from a filmed screen, so
exposure and lamp light shift them. Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Two layers:** the inner film is a normal `16:9` animation. The outer shot is a
phone video of a laptop playing it. Make the inner film first; it also works alone.

**Face-free by design:** the source shows no host or face, and none should be added.
The bundled assets do show app logos at the top and a branded bottle on the desk.
Leave both out of a new video.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:01.2–00:04.2`): The signature move. The spark lands,
  draws two axes and a grid, and the big title heats up letter by letter.
- `assets/ref_spark_title.png` (`00:03.5`): Finished two-line title in ice white,
  with the next words still orange and outlined.
- `assets/ref_prompt_floor.png` (`00:27.0`): Typed prompt over a perspective floor,
  with an orange wireframe cube.
- `assets/ref_paper_form.png` (`00:57.6`): White form scene. The room turns warm
  because the phone camera reacts to the bright screen.
- `assets/ref_edit_panel.png` (`01:14.0`): Live preview on the left, typed requests
  and red and struck-out code changes on the right.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | Outer `9:16`, `1080x1920`, `60fps`; inner film `16:9`, `1920x1080`, `60fps` |
| **Visual Aesthetic** | Technical drawing that glows: thin grid, small figure labels, corner marks, axis ticks, strong bloom on bright type |
| **Color Palette (Measured on the filmed screen, approximate)** | Navy `#121E36`, lifted navy `#1E2A42`, grid `#36425A`, orange `#EA8A66`, paper `#D2D2D2`. For the inner film use ice white `#EAF6FF`, ice blue `#9CCBFF`, and signal orange `#FF6A2B` *(targets)* |
| **Camera & Motion** | Outer shot: one fixed three-quarter view with slight handheld drift. Inner film: one large canvas; the camera slides and zooms between areas with motion blur |
| **Pacing / Rhythm** | A new idea every `3–7s`; words change continuously. Calm voice, busy screen |
| **Transitions** | Slide along the canvas, orange flood, or hard switch to white paper |
| **Typography & Captions** | Wide heavy grotesque for slams, medium grotesque for sentences, monospace for prompts and code, one serif scene for a dictionary entry. The inner type is the caption |
| **Persistent Hook** | Condensed white question at `y ~ 11%` with two small icons below, on screen for the whole Reel |
| **Sound Design** | Calm voiceover at about `144 WPM` (`222` words in `92.5s`), near `-14 LUFS` |

## The Signature Three Seconds (Main Recipe)

Times are from the start of the bundled clip.

| Time | Inner film |
|---|---|
| `0:00.0` | A thin handwritten-style line of text sits on plain navy, with the spark at its end |
| `0:00.3–0:00.8` | The canvas slides up; the spark drops and lands on the left with a ring pulse |
| `0:00.8–0:01.2` | Two orange axes shoot out from the spark and a blueprint grid spreads behind a growing circle |
| `0:01.2–0:01.9` | The big title appears letter by letter in hot orange |
| `0:01.8–0:02.5` | Letters cool from left to right to glowing ice white and stretch slightly wider |
| `0:02.5–0:03.0` | The canvas slides to the next drawing |

**Word states:** faint outline → hot orange with red glow → ice white with soft
bloom. Every spoken word passes through all three. This one rule carries the style.

## Scene Types to Mix

| Source time | Scene | Use it for |
|---|---|---|
| `0:04–0:06` | Editing timeline drawn, then crossed out by the spark | Rejecting the old way |
| `0:06–0:10` | Three linked boxes; the spark cuts the link | "Not this" |
| `0:10–0:13` | Two-line name in huge type | Reveal |
| `0:18–0:29` | Prompt typed over a 3D floor, with word brackets underneath | Showing an instruction |
| `0:29–0:32` | Orange flood, one giant dark word at a time | Emphasis |
| `0:32–0:35` | Direct path marked with an X, then a detour through a code box | Correcting a wrong idea |
| `0:35–0:48` | Code on the left, live preview on the right, each named part appears | How it works |
| `0:48–0:52` | Film strip, then a play button | Output |
| `0:52–1:02` | White paper form; red pen strikes the old steps, then draws new ones | Comparing processes |
| `1:02–1:06` | Serif dictionary entry for one hard word | Definition |
| `1:06–1:17` | Typed requests change the preview live | Editing by asking |
| `1:17–1:20` | Wall of hundreds of tiny marks | Showing tedious work |
| `1:20–1:26` | Second paper form with checkboxes | Honest limits |
| `1:26–1:32` | Arc from "idea" to a finished box, then a two-line slam | Closing |

**Contrast rule:** stay on navy for most of the video. Use orange flood once or
twice and white paper once or twice. Each switch lights up the real desk, which is
what makes the shot feel real.

---

## How to Create a New Video in This Style

Collect first: **a script of 60–90 seconds**, **one question for the fixed hook**,
**one process to compare**, and **one honest limit**.

### Path A: Inner Film in Code, Then Film a Laptop — Recommended

1. **Get the voiceover and word timings first.**
2. **Set the tokens**:
   ```css
   :root {
     --navy: #121E36;  --navy-high: #1E2A42;  --grid: #36425A;
     /* Recreation targets */
     --ice: #EAF6FF;  --ice-blue: #9CCBFF;  --signal: #FF6A2B;
     --paper: #F2F2EE;  --pen: #C8402F;
     --ease-draw: cubic-bezier(0.65, 0, 0.35, 1);
     --font-wide: "Archivo Black", "Archivo", sans-serif;
     --font-sans: "Archivo", system-ui, sans-serif;
     --font-mono: "IBM Plex Mono", ui-monospace, monospace;
   }
   ```
3. **Build** `BlueprintCanvas`, `Spark`, `HotWord`, `TracedPath`, `PromptFloor`,
   `CodeAndPreview`, `OrangeSlam`, `PaperForm`, and `CanvasCamera`.
4. **Let one value draw the line and place the spark**, so the spark is always at
   the tip of what it draws:
   ```ts
   const length = path.getTotalLength();
   path.style.strokeDasharray = String(length);
   path.style.strokeDashoffset = String(length * (1 - progress));
   const tip = path.getPointAtLength(length * progress);
   ```
5. **Motion** *(targets)*: letter stagger `40ms`; orange to white `350ms`; axis draw
   `300ms`; canvas slide `450ms` with motion blur; bloom radius `18–30px`.
6. **Render the inner film** at `1920x1080`, `60fps`.
7. **Film it**: play it full screen on a laptop in a dark room with one warm lamp
   behind. Put the phone on a stand, three-quarters from the left, with the screen at
   `y ~ 27–62%`. Lock focus. Lock exposure for steady color, or leave it automatic to
   get the room shift seen in the source. Remove branded items from the desk.
8. **Finish**: replace the filmed sound with the clean voiceover, then add the fixed
   question at the top.

### Path B: Composite Instead of Filming

Use a still photo or locked shot of your own laptop and place the inner film on its
screen. Get the four screen corners in pixels, then:

```sh
ffmpeg -y -loop 1 -i desk_1080x1920.png -i inner_1920x1080.mp4 -filter_complex \
  "[1:v]scale=1076:1916,setsar=1,format=rgba,pad=1080:1920:2:2:color=black@0,perspective=x0=X0:y0=Y0:x1=X1:y1=Y1:x2=X2:y2=Y2:x3=X3:y3=Y3:sense=destination[screen]; \
   [0:v][screen]overlay=shortest=1[v]" \
  -map "[v]" -map "1:a?" -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac output.mp4
```

The transparent 2-pixel border keeps the film from smearing over the desk; do not
remove it. Corner order is top left, top right, bottom left, bottom right. Check the edges on a
real frame. To sell the effect, brighten and warm the desk during paper scenes.

### Path C: AI Video Generation

Good for the desk plate only. Generators cannot spell the inner film.

```text
9:16 vertical realistic phone video of an open black laptop on a dark wooden desk
at night, three-quarter view from the left. The screen shows plain dark navy light.
One warm table lamp glows behind it, violet keyboard backlight, deep shadows, very
slight handheld movement. Empty wall space at the top.
Avoid: people, hands, faces, text, logos, branded bottles, bright room.
```

---

## Decision Rules & Pitfalls to Avoid

- **No laptop or dark room?** Deliver the inner film alone, or use Path B.
- **Small text disappears when filmed**: keep words that matter above `60px` in the
  inner film. Tiny labels are decoration only.
- **Avoid screen flicker**: match the phone frame rate to the screen refresh rate and
  test ten seconds first.
- **One spark only**: two drawing points split attention.
- **Do not copy the tool claims or logos**: the source crosses out another company's
  icon. State a fair comparison in words and check it first.
- **Avoid rapid full-screen flashes**: hold each orange or white scene at least half
  a second and never flash more than three times in one second.
- **Reference assets are for style study**: they belong to the original creator. Do
  not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] Outer video is `9:16`, inner film is `16:9`, both checked with `ffprobe`
- [ ] The spark is at the tip of every line while it is drawn
- [ ] Every spoken word goes from outline to orange to ice white
- [ ] Key words are readable on a phone, in the filmed version
- [ ] Navy fills most of the video, with one or two orange and paper scenes
- [ ] Screen edges line up and no flicker is visible
- [ ] Voiceover is the clean track, not sound recorded in the room
- [ ] No host, face, borrowed logo, or branded item in the shot

---
*Sample video source: `https://www.instagram.com/reel/DeEmzj3z0Wb/` (shared via `https://www.instagram.com/share/GkMQyJjne`)*
*Best 3s reference window: `00:01.2–00:04.2`*
