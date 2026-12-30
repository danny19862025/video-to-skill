---
name: video-style-swarm-intro-step-guide
description: Create 16:9 YouTube product videos that open with a 24-second agent-swarm intro and then play a 2 to 6 minute animated step-by-step guide or app tour, with a part and step header, a segmented progress bar, redrawn app windows, a typing terminal, an animated cursor, glow rings and big two-line captions over music, with no voiceover. Bundles a working HTML canvas and Three.js generator. Use when the user asks for a product intro plus tutorial, an animated install or setup guide, a "same style as Easy Notch or Gentoo GUI Installer" video, or a YouTube walkthrough without screen footage. Not for vertical Reels, talking-head videos, or live-action footage.
---
# Video Style: Swarm Intro + Step Guide

A 16:9 YouTube format in two halves: a 24-second product intro, then a calm guide
that anyone can follow with the sound off. It was made first for the Gentoo GUI
Installer (5:48). The intro half follows `video-style-agent-swarm-timeline-intro`,
rebuilt in 16:9.

**What is measured:** all values below come from the bundled source code, not from
watching a video. The look is original work, so the code is the reference.

## Before You Start

1. **Read the product's real README, script and site.** Every command, output line,
   number and warning on screen must come from them.
2. **Choose the picture source.** Real screen recordings beat drawings. If the app
   can run, record it. If it can't, redraw its screens and keep the small
   "Illustration" label on those scenes.
3. **Agree on the length** with the user. Allow 9 to 18 seconds a scene, and up to 26
   for the step people get wrong.
4. **Use the user's own logo.** Do not use another project's logo as the brand. No
   faces, face emoji or avatars.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4`: swarm peak, collapse, one white flash, neon burst.
- `assets/ref_intro_card.jpg`: first and last frame of the intro.
- `assets/ref_step_window.jpg`: a guide step with header, progress bar, window, ring,
  cursor and caption.
- `assets/ref_terminal.jpg`: a terminal step.
- `assets/ref_warning.jpg`: a full-screen warning card.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `16:9`, `1920x1080 @ 60fps`, H.264 + AAC, 2 to 6 minutes |
| **Visual Aesthetic** | Near-black stage with soft green and blue light pools; flat, crisp app windows |
| **Color Palette** | Background `#090A0D`, panels `#12141A` and `#181B23`, accent mint `#86D6B4`, button green `#2F8F6B`, text `#F4F5F7`, second text `#A6AEBC`, warning `#F0B866`, wrong `#FF7A70`. Swap the accent for the product's own color |
| **Camera & Motion** | Intro: slow laptop push-in, then one 3D flight. Guide: still camera, only the backdrop drifts |
| **Pacing / Rhythm** | Intro has something new several times a second. Guide shows one idea every 4 to 9 seconds |
| **Transitions** | One white flash and neon burst in the intro; `0.4s` crossfades in the guide |
| **Typography** | Archivo 700 at `64px` for the caption, 500 at `37px` below it, JetBrains Mono 30 to 46px in terminals |
| **Sound Design** | 92 BPM soft electronic bed, key taps, clicks, pops, a two-note warning; about `-15 LUFS`; no voice |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00-0:01]`** Logo card on a laptop.
- **`[0:01-0:09]`** Empty timeline. Named agents throw in clips. Counter climbs to 97.
- **`[0:09]`** Collapse to one point, one white flash, neon path burst with small logos.
- **`[0:09-0:12]`** Search bar types what a customer would search, and finds the product.
- **`[0:12-0:15]`** Monitor shows the product opening. First third of one sentence.
- **`[0:15-0:21]`** 3D city flight past real product panels, logo lands, rainbow wave.
  Second and last third of the sentence.
- **`[0:21-0:24]`** Logo card pulls back to the laptop and matches frame one.
- **What it is, what you need, the biggest risk, the map of parts** (10 seconds each).
- **The steps**, grouped in 3 to 5 parts.
- **If something goes wrong**, then **what was tested and what was not**.
- **End card**: logo, license, "Links in the description", any affiliation note.

## Detailed Effects & Animation Spec

- **Header (part scenes only)**: small logo, part number in the accent color, part name,
  and "Step X of N" at the right. Below it, one progress segment for every step.
- **Stage**: every window is `1500x730`, placed at `x 210, y 112`.
- **Captions**: centered at `y 918`, with the second line `66px` lower. They rise `24px`
  in `0.6s` and fade in `0.3s`. Orange means risk and red means wrong choice.
- **Cursor**: moves for `0.9s` with smooth easing, and each click sends out one ring.
- **Glow ring**: a `6px` outline with a `24px` glow around the exact thing to check.
- **Wrong, then right**: show the tempting choice with a red ring and a cross, then
  click the correct one, then ring the text that proves it worked.
- **Long waits**: a ring counter in real minutes, with "Sped up here" in the caption.
- **Easing**: entrances `1 - 2^(-10t)`; moves use smootherstep.

---

## How to Create a New Video in This Style

### Path A: Programmatic (recommended, bundled)

Needs Node 20+, Playwright with Chromium, Python 3 with NumPy, FFmpeg, and the
JetBrains Mono font. Copy `templates/` to a working folder, then run each line there:

```sh
npm install
node run.mjs thumbs
node run.mjs meta
node run.mjs still 0 4 9.3 15.5 60 120
N=<total seconds x 60> node run.mjs render
python3 music.py
sh assemble.sh output.mp4
```

What each file holds:

| File | Change this for a new product |
|---|---|
| `ui.js` | Colors, `logo()`, wallpaper, app pages in `PG`, terminal text in `RUN` |
| `guide.js` | `SC` scene list, captions, cursor paths `K`, terminal lines `I`, part names, and the number 19 in `head()` |
| `main.js` | Search text `Q`, agent names, the three sentence parts, the logo card, and the 3D logo |
| `music.py` | Tempo, chords, and which scenes get a quiet opening |

Order matters: `thumbs` makes the film pictures used inside the editor, so run it again
after any change to the intro. Run `meta` after any timing change, because the music
reads it. `render` makes one-second segments; to redo part of a video, run
`node run.mjs render <first second> <last second>` with the same `N`.

### Path B: Real footage

Keep the intro, captions, header and music. Replace each redrawn window with a clean
screen recording of the app using sample data, and remove the "Illustration" label.

### Path C: AI video generation

Only useful for a background shot. Interface text and commands must stay
programmatic, because generated text is often wrong. Prompt start:

```text
16:9 dark product film, near-black stage with soft green and blue light pools, a laptop
on a desk, out-of-focus teal lights behind it, slow push-in, no people, no text, no logos.
```

---

## Verification Checklist Before Delivering a Created Video

- [ ] Look at one still from **every** scene, not only a sample
- [ ] **Every ring and cursor points at the right thing.** In the first video, a ring sat
      on the USB stick instead of the PC disk, in a step about which disk to erase
- [ ] Commands and output match the product's current files, character for character
- [ ] Risky steps have a warning before the click, not after
- [ ] Only one white flash in the whole video; first and last intro frames match
- [ ] Counter only rises; at least four agent names are readable
- [ ] No text overlaps during caption changes or window edges
- [ ] Untested things are listed as untested
- [ ] `ffprobe` shows the right length, `1920x1080`, 60 fps and an audio stream, and a
      full decode gives no errors
- [ ] Audio is about `-15 LUFS` and a person has listened to it once

## YouTube Package

- **Thumbnail** `1280x720`, under 2 MB: 3 to 5 huge words, one real product window, the
  logo, and an empty bottom-right corner for the video length. Check it at 246px wide.
- **Description**: main link first, then any warning, what it does, chapters of at least
  10 seconds starting at `0:00`, what was tested, and links.
- Tell viewers to copy commands from the written guide, not from the video.

---
*Source: original generator made for the Gentoo GUI Installer guide video. Intro half adapted from `video-style-agent-swarm-timeline-intro`.*
*Best 3s reference window: `00:08-00:11`*
