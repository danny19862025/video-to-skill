---
name: video-style-violet-transit-line-reel
description: Create 9:16 vertical "places to go" and growth-tip Reels built on a metro map metaphor, where a glowing violet transit line carries people to numbered stations and into the viewer's product. Signature traits are a split-flap arrivals board, a phone filling with notifications, a five-stop route bar with a running user counter, scenes that switch between pale lavender and midnight indigo, zoomed website windows with violet selection boxes, 3D weekday bars, and top captions that turn gray after they are spoken. One example product runs through the whole story. Face-free, with no host. Use whenever the user asks for a transit map, station, route, or arrivals board Reel, or a violet SaaS explainer about channels, steps, or launch places. Not for dark emerald pixel SaaS Reels, 3D tile globes, ranked countdowns, or real travel directions.
---
# Video Style: Violet Transit Line Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DfFdUJLlSl9/` by `loomodcreation`. The core idea:
**every tip is a station on one line, and people ride that line into the product.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `30fps`, `43.5s`). Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Face-free by design:** the source has no host, but some captions use face or
person emoji and one platform logo has a smiling character. Those moments are not
in the bundled assets. Show people only as plain pegs, initials, or blank
silhouettes. Object emoji such as a calendar are fine; never use face emoji.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00–00:03`): The intro. The board flips to the
  promise, riders reach the phone, notifications stack up, then a hard cut to the
  light stage at `00:02`.
- `assets/ref_arrivals_phone.png` (`00:01.75`): Finished intro with board, phone,
  two rails, and the product badge.
- `assets/ref_station_map.png` (`00:07.6`): Light stage. Five platforms branch off
  the line, and the last is dashed to tease it.
- `assets/ref_weekday_bars.png` (`00:26.9`): 3D bars rise from day blocks, with the
  best days in violet.
- `assets/ref_not_lost.png` (`00:35.6`): Dark stage. A crowded list beside a short
  one, under the route bar and counter.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `30fps` |
| **Visual Aesthetic** | Polished SaaS interface cards with slight 3D tilt, soft shadows, faint dot grid, and glowing lines |
| **Color Palette (Measured, approximate)** | Light stage `#ECECFC` with lilac `#E4DCFC` and pink `#F4DCEC` glows; dark stage `#1C143C` to `#2C2454`. Violet `#7C4DFF` *(target)*. Teal, pink, amber, green, and blue only for riders and status |
| **Camera & Motion** | Mostly fixed. Cards tilt a few degrees and settle; website windows zoom to one phrase |
| **Pacing / Rhythm** | Ten sections in `43.5s`, cut at `2.0, 8.1, 9.9, 20.9, 22.7, 32.8, 36.7, 38.9, 41.7s` |
| **Transitions** | Hard cut between light and dark, sideways whip with motion blur inside a section |
| **Typography & Captions** | Rounded heavy grotesque similar to Bricolage Grotesque, one or two lines at `y ~ 15–21%`. The current word is strongest, spoken words fade to gray, and key phrases stay violet. One phrase per section is repeated large beside the picture |
| **Sound Design** | Fast voiceover at about `255 WPM` (`185` words in `43.5s`), near `-14 LUFS` |

## The 3-Second Intro (Main Recipe)

| Time | Picture | Spoken |
|---|---|---|
| `0:00.0` | Dark stage already full: arrivals board flipping, empty phone at `0`, riders moving on both rails | "Here is" |
| `0:00.2–0:00.9` | Letters lock from left to right to spell the promise | "how to get" |
| `0:01.0–0:01.6` | Riders reach the phone; each arrival adds a notification | "free users" |
| `0:01.7–0:02.0` | Counter jumps, product icon pops beside the phone with a green gain badge | "for your app." |
| `0:02.0–0:03.0` | Hard cut to the pale stage: the same product with almost no attention | "You post your app on" |

**Rules that make it work**
- Show the reward first and the problem second. The cut from dark to light sells it.
- The board spells a promise of two short words at most.
- Riders must visibly enter the phone before a notification appears.

## Story Structure

| Time | Stage | Picture | Job |
|---|---|---|---|
| `0:00–0:02` | Dark | Arrivals board and phone | Promise |
| `0:02–0:05` | Light | Own profile page, four likes | Problem |
| `0:05–0:08` | Light | Map draws itself, platforms fill with people | Number of stops |
| `0:08–0:10` | Dark | One person under a lamp on platform five | Tease the last stop |
| `0:10–0:21` | Light | Stops one and two | Advice |
| `0:21–0:23` | Dark | Visitor curve spikes, phone counter climbs | Payoff |
| `0:23–0:33` | Light | Stops three and four | Advice |
| `0:33–0:37` | Dark | Stop five: crowded list beside a short list | Teased stop revealed |
| `0:37–0:39` | Light | Chain links one site to another | Lasting benefit |
| `0:39–0:42` | Dark | "Wrong app" struck out, "wrong people" appears | Lesson |
| `0:42–0:43.5` | Light | Like button, follow button, full line below | Call to action |

**Per-stop pattern:** big number and platform tile → route bar moves one stop →
real page zooms to the one phrase that matters, marked by a selection box → the
example product appears there → the counter goes up.

**Dark stage rule:** use it only for the promise, the tease, a payoff, and the
lesson. Advice stays on the light stage.

---

## How to Create a New Video in This Style

Collect first: **one example product** with a name and icon, **three to five
stops**, **one action per stop**, and **a one-word label for each stop**.

### Path A: Motion Graphics in Code (Remotion) — Recommended

1. **Get the voiceover and word timings first.**
2. **Set the tokens**:
   ```css
   :root {
     --light: #ECECFC;  --lilac: #E4DCFC;  --pink-glow: #F4DCEC;
     --dark: #1C143C;   --dark-high: #2C2454;
     /* Recreation targets */
     --violet: #7C4DFF;  --violet-soft: #A98BFF;  --ink: #1A1433;
     --teal: #2EC4B6;  --pink: #E85D9A;  --amber: #E0A526;  --green: #4ADE80;
     --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
     --font-sans: "Bricolage Grotesque", system-ui, sans-serif;
   }
   ```
3. **Build** `Stage` (light or dark), `TransitLine`, `Rider`, `ArrivalsBoard`,
   `NotificationPhone`, `RouteBar`, `StationMap`, `BrowserZoom`, `DayBars`, and
   `TopCaption`.
4. **Move riders along the same path you draw**, so they never leave the line:
   ```ts
   const length = path.getTotalLength();
   const { x, y } = path.getPointAtLength(((offset + time * speed) % 1) * length);
   ```
5. **Drive one counter for the whole video** from a list of `{ time, users }` steps
   and show it in both the route bar and the phone.
6. **Motion** *(targets)*: letter flips `80ms` each; notification slide `250ms`;
   route bar step `400ms`; page zoom `500ms`; whip `200ms`.
7. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_violet_transit_line.mp4
   ```

**Audio** *(recommended)*: split-flap clatter for the board, a soft chime for each
notification, a low whoosh on whips, and a short station tone at each new stop.

### Path B: AI Video Generation

Good for the intro background only. Add the board, phone screen, and captions
afterwards.

```text
9:16 vertical 3D animation on a deep midnight indigo stage with a soft violet
glow. A blank dark smartphone stands in the center. Two glowing violet tube rails
curve in from the lower left and lower right corners and reach the phone. Small
plain colored discs glide along both rails into the phone, which pulses with light
at each arrival. Fixed camera, clean, smooth, empty space at the top.
Avoid: people, faces, mascots, text, letters, logos, trains, fast camera.
```

### Path C: Hybrid

Use real page screenshots inside `BrowserZoom`, crop them tightly to one phrase,
and make everything else with Path A.

---

## Decision Rules & Pitfalls to Avoid

- **Steps instead of places?** Keep the line and name each stop after its result.
- **Only need an intro?** Use the first two seconds, then hold the phone.
- **Label made-up numbers**: the source marks its chart "Values illustrative". Do
  the same for any example figure, including the user counter.
- **Do not promise results**: the counter is a story device, not proof.
- **Check each platform's current posting rules** before giving advice about it.
- **Screenshots can show real people's names and posts**: use your own, blur them,
  or rebuild the page with example content.
- **Speech this fast is hard to follow**: slow to about `190–210 WPM` for viewers
  who read captions in a second language.
- **Reference assets are for style study**: they belong to the original creator. Do
  not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `30fps`, checked with `ffprobe`
- [ ] The first frame is already moving and shows the reward
- [ ] Riders stay on the line and enter the phone before each notification
- [ ] The route bar matches the spoken stop
- [ ] The user counter never goes down or disagrees between scenes
- [ ] Dark stages appear only for promise, tease, payoff, and lesson
- [ ] Example numbers are labelled as examples
- [ ] No host, face emoji, character logo, or real person's post

---
*Sample video source: `https://www.instagram.com/reel/DfFdUJLlSl9/` (shared via `https://www.instagram.com/share/QhIthtbne`)*
*Best 3s reference window: `00:00–00:03`*
