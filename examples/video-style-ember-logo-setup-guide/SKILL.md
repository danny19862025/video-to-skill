---
name: video-style-ember-logo-setup-guide
description: Create 16:9 YouTube product videos of 3 to 4 minutes that open with the product's own logo as a real 3D silver device floating apart in a round cloud of coral embers, pull every ember into its chip while a pill counter drops from an old size to a new one, snap it shut, then teach up to five numbered setup steps under a fixed header, each with one 3D prop and real app recordings inside a silver monitor. Music and big two-line captions, no voice, no face. Bundles a working Three.js, Canvas and FFmpeg generator plus an app recorder. Use when the user asks for a 3D logo ember intro, an ember product ad followed by an app tour, or a "same as the Download Fast video" request. Not for vertical Reels with a voiceover (use video-style-ember-hardware-steps-reel), agent-swarm intros, or talking-head videos.
---
# Video Style: Ember Logo + Setup Guide

A 16:9 YouTube format: a 14-second ember intro with **your own logo as the hero
object**, then up to five numbered steps shown in the **real app**. First made for
Download Fast (3:16).

**What is measured:** every value below comes from the bundled source code, not from
watching a video. The ember idea follows `video-style-ember-hardware-steps-reel`,
rebuilt in 16:9 with a logo in place of a USB stick.

## Before You Start

1. **Read the product's real README and code.** Every number, name and command on
   screen must come from them.
2. **Find a true "old size to new size" pair with a source.** The sample uses 52.7 MB of
   unpacked files and an 18.3 MB setup file. Show the source on screen. If there is no
   true pair, use another real before and after, or leave the counter out.
3. **Get the logo as a vector file**, so the 3D mark has the exact shape.
4. **Run the app if you can.** Record it with throwaway data. Only redraw a screen when
   the app cannot run, and label it "Illustration".
5. **Choose three to five steps.** No faces, face emoji or avatars.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4`: ember cloud, pull into the chip, snap shut.
- `assets/ref_cloud.jpg`: opening frame with headline and pill counter.
- `assets/ref_logo_shut.jpg`: closed logo with the final number and its source line.
- `assets/ref_step_prop.jpg`: a step's 3D prop under the fixed header.
- `assets/ref_step_app.jpg`: a real recording in the silver monitor, with a caption.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `16:9`, `1920x1080 @ 60fps`, H.264 + AAC, 3 to 4 minutes |
| **Visual Aesthetic** | Dark warm studio, brushed silver, soft key light, long floor shadow, coral light from below |
| **Color Palette** | Studio `#060505` to `#2A1C19`, coral `#DE725A`, hot `#FFB47A`, text `#F7F3EE`, second text `#C4BAB2`. Coral is the only accent, apart from the logo and the real app |
| **Camera & Motion** | Slow drift in 3D; smooth zooms inside the monitor |
| **Pacing / Rhythm** | `14s` intro; each step is a `4.6-4.9s` prop, then recordings of `5-15s`; `7.6s` privacy; `9.5s` end |
| **Transitions** | `0.5s` blurred push between different places; plain crossfade between two recordings |
| **Typography** | Inter Tight 800, `100px` over 3D and `62px` under the monitor; 500 at `36-44px` for the second line; JetBrains Mono for commands |
| **Sound Design** | 100 BPM soft electronic bed, ember crackle, rising pull, one metal click, key taps; about `-15 LUFS`; no voice |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00.0-0:03.3]`** The open logo in a full ember cloud. Pill shows the old size.
- **`[0:03.3-0:04.15]`** Every ember rushes into the chip. The counter drops with it.
- **`[0:04.15-0:04.4]`** The logo snaps shut. The floor flashes coral.
- **`[0:04.4-0:06.6]`** It stands up, a light sweeps across, the source line appears.
- **`[0:06.6-0:11]`** It moves left. Name, one sentence, store badge.
- **`[0:11-0:14]`** The list of numbered steps.
- **Steps 1 to 5.** One prop each: logo docks on a computer, embers fly from a browser
  into the logo, eight chips fill with light, a silver knob turns down, a scan plane
  crosses the open logo.
- **Privacy, then the end card** with "All links are in the description".

## Detailed Effects & Animation Spec

- **One value drives everything:** `pull` moves the embers, heats the chip and drops the
  counter, so they always end on the same frame.
- **Embers:** `9,000` points with fixed seeds. The delay of each point spreads the pull.
- **Logo device:** back shell, circuit board, front plate. Opening moves them apart along
  one axis, and the front plate also slides sideways so the chip can be seen.
- **Fixed header:** number in a circle, step name, five progress bars, "2/5". It never
  moves during a step.
- **Monitor:** glass `1260x760` at `x 330, y 118` with a silver frame. Captions at `y 945`
  and `y 1008`, always outside the picture.
- **Easing:** pull `t^3`, entrances `1 - 2^(-10t)`, camera moves use smootherstep.

---

## How to Create a New Video in This Style

Needs Linux, Node 20+, Playwright with Chromium, Python 3 with NumPy, FFmpeg. The
recorder also needs Xvfb, xdotool and xclip, and a browser extension only if your product has one.

Copy `templates/` to a new folder and run each line there.

Record the app. Set your own paths first:

```sh
npm install
export APP=/path/to/your/app EXT=/path/to/unpacked/extension
. ./env.sh
python3 rec.py
sh frames.sh
```

`env.sh` changes `HOME` for this terminal, so open a new one for the next part:

```sh
node run.mjs meta
node run.mjs still 1.5 3.9 5.8 12.8 41 84
N=<total seconds x 60> node run.mjs render
python3 music.py
sh assemble.sh output.mp4
```

| File | Change this for a new product |
|---|---|
| `ui.js` | Colors, the flat `logo()`, the store badge |
| `stage.js` | The raised mark and plate colors, the chip label, the five props |
| `rec.py` | Every click, text and pause of the recording, and the app's own commands |
| `env.sh`, `br.mjs`, `srv.py`, `page.html` | Test home, browser, test server and test page |
| `frames.sh` | One pair of letters and delay for each typed text in `rec.py` |
| `guide.js` | `STEPS`, the scene list, camera, captions, cards, sizes in the counter |
| `music.py` | Tempo, chords and the sound for each prop |

The templates hold the Download Fast version as a full example. Replace all its names,
numbers, commands and links.

Rendering one frame takes about 0.1 to 0.5 seconds for each browser without a GPU, so
check stills first. To redo a part, run `node run.mjs render <first second> <last second>`
with the same `N`.

---

## Decision Rules & Pitfalls to Avoid

- **Test the test.** In the first recording a script error sent an empty checksum, so a
  changed file looked "Done". Prove that a failure case really fails before filming it.
- **Know the app's limits before a comparison.** The app shares its connections per
  website, so both files of a speed test need different hosts.
- **Name the test conditions on screen**, such as the speed that the server gives.
- **Keep headlines above the object.** Aim the camera a little higher so the prop sits lower.
- **Do not cover a promise with a cursor or caption.** Results must be readable for two seconds.
- **Record at twice the size** (`2400x1560`), so a zoom stays sharp.

## Verification Checklist Before Delivering a Created Video

- [ ] Look at one still from every scene, and one from a transition
- [ ] Counter, embers and glow end together, and the size source is on screen
- [ ] The first frame is not empty
- [ ] Commands match the product's current files, character for character
- [ ] Every result on screen came from a real run
- [ ] The header number matches the step
- [ ] No text overlaps the logo, embers or window edges
- [ ] `ffprobe` shows `1920x1080`, 60 fps and audio, and a full decode gives no errors
- [ ] Audio is about `-15 LUFS`, and a person has listened to it once
- [ ] No host, face or borrowed logo as the brand

---
*Source: original generator made for the Download Fast setup video. Ember idea adapted from `video-style-ember-hardware-steps-reel`.*
*Best 3s reference window: `00:02-00:05`*
