---
name: video-style-spark-blueprint-film
description: Create 16:9 YouTube product films of 2 to 3 minutes on a navy blueprint grid where one glowing orange spark draws every axis, diagram and title, and each spoken word goes from faint outline to hot orange to ice white in time with an offline voiceover. Includes a prompt typed over a 3D perspective floor, settings code beside a live preview, one orange full-screen word slam, a two-second like, subscribe and star beat, a white paper form crossed out in red pen, and a page with every link. Bundles a working Canvas, Python and FFmpeg generator with local voice, music and sound effects. Use when the user asks for a blueprint explainer, a spark-drawn product film, or a "same as the Still clock video" request. Not for the vertical version filmed on a laptop (use video-style-spark-blueprint-laptop-reel), 3D logo intros, or talking-head videos.
---
# Video Style: Spark Blueprint Film

A 16:9 YouTube film where **one orange spark draws everything the voice says**.
First made for Still, a desktop clock (2:17).

**What is measured:** every value below comes from the bundled source code, not from
watching a video. The look follows `video-style-spark-blueprint-laptop-reel`, whose
inner film was rebuilt here as a full film without the filmed laptop.

## Before You Start

1. **Read the product's real README, release notes and settings.** Every number, key
   name, command and link on screen must come from them.
2. **Find one true before-and-after number with a source.** The sample shows Linux
   memory going from about 165 MB to about 12 MB, with the release notes named on screen.
3. **Get real pictures of the product.** The sample draws the clock with the app's own
   code. Transparent PNGs work best on the navy canvas.
4. **Pick one main point** of two to four words for the orange slam.
5. **Pick one honest limit** and say it. No faces, face emoji or avatars.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4`: axes, grid circle and the big title heating up.
- `assets/ref_title.jpg`: finished title with the product beside it.
- `assets/ref_prompt_floor.jpg`: typed prompt with brackets over the moving floor.
- `assets/ref_code_preview.jpg`: settings on the left, live preview on the right.
- `assets/ref_paper_form.jpg`: old process crossed out, new one in red pen.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `16:9`, `1920x1080 @ 60fps`, H.264 + AAC, 2 to 3 minutes |
| **Visual Aesthetic** | Glowing technical drawing: grid every `48px`, brighter line every `240px`, corner marks, figure numbers |
| **Color Palette** | Navy `#121E36`, ice white `#EAF6FF`, ice blue `#9CCBFF`, signal orange `#FF6A2B`, paper `#F2F2EE`, pen `#C8402F` |
| **Camera & Motion** | One large canvas; the view slides `0.5s` between scenes with 8-sample motion blur |
| **Pacing / Rhythm** | 13 scenes of `6-17s`, plus a `2.0s` call to action near the middle |
| **Transitions** | Canvas slide, except for hard cuts around the call to action |
| **Typography** | Archivo Black for titles, Archivo 700 at `64-118px` for speech, IBM Plex Mono for prompts and code, Newsreader for the definition, Caveat for the pen |
| **Sound Design** | Calm voice, quiet synthesised bed that ducks under it, ticks and shimmers on spark lines; about `-14 LUFS` |

## Signature Beat Structure (Sample Blueprint)

| Time | Scene | Job |
|---|---|---|
| `0:00` | Spark draws a monitor, circles its tiny clock, then 21 copies appear | Problem |
| `0:08` | Two axes, a growing grid circle, giant product name | Reveal |
| `0:15` | Serif dictionary entry | Meaning of the name |
| `0:23` | Prompt typed over the 3D floor, each phrase bracketed with a real setting | Wish, then product |
| `0:36` | Wall of all options, then one at a time | Range |
| `0:48` | Code lines typed, wire drawn to the live preview | How it works |
| `1:05` | Orange flood, one giant word at a time | Main point |
| `1:10` | Like, subscribe, star. Exactly `2.0s` | Call to action |
| `1:12` | White form, red pen strikes the old steps | Comparison |
| `1:27` | Bar chart with source | Proof |
| `1:38` | Network link cut, two dashed exceptions, then a terminal | Privacy and honest limit |
| `1:53` | One row per link, drawn as it is spoken | Every link |
| `2:06` | Name, tagline, address, and a five-second hold | End |

## Detailed Effects & Animation Spec

- **Word states:** outline, then orange with a `28px` glow for `0.14s`, then ice white
  over `0.35s`. Letters start `32ms` apart, or faster when the word is short.
- **One spark:** it follows line tips first and spoken words second, and glides between
  them. The code stops with an error if two lines are drawn at the same time.
- **Lines cool like words:** orange while drawn, then ice blue over `0.4s`.
- **Repeatable frames:** every frame depends only on its time, so many browsers can
  render parts of the film together.

---

## How to Create a New Video in This Style

Needs Linux, Chrome or Chromium, FFmpeg, espeak-ng, uv, and Python 3 with NumPy.
Copy `templates/` to a new folder and run each line there.

```sh
sh setup.sh
uv run --no-project --with onnxruntime --with numpy python vo.py tts.py
uv run --no-project --with faster-whisper python align.py
sh sheet.sh sheet.jpg 3 5 13 30 45 63 69 71 85 96 121 134
sh sound.sh film.wav
python3 render.py video film.mp4 --workers 8 --audio film.wav
```

`vo.py` speaks the script, `align.py` finds the time of every word and prints what a
speech recogniser heard. Fix any word it gets wrong by rewording the line or adding a
sound to `SAY` in `tts.py`.

| File | Change this for a new product |
|---|---|
| `script.py` | The whole narration, pauses, and scene lengths |
| `scenes.js` | One block per scene. `stroke()` draws with the spark, `say()` places a spoken line, `WORD()` gives the time of a word |
| `assets/faces/` | Pictures of your product, listed in `FACES` |
| `engine.js` | Colors only. The drawing rules stay the same |
| `audio.py` | Tempo, chords and effect sounds |

The templates hold the Still version as a full example. Replace all its names, numbers,
commands and links.

## Decision Rules & Pitfalls to Avoid

- **Read word times, never type them.** A changed line then moves its own drawings.
- **Let one caption fade before the next appears** in the same place.
- **Say when a prompt is only a wish.** Do not suggest that the product has AI if it does not.
- **Label sample data**, such as a weather forecast that is not live.
- **Keep the flood on one color** while the slam words change, so nothing flashes.
- **Keep the call to action at two seconds.** `vo.py` stops if its speech does not fit.
- **Give links time.** Each row stays until the end of its scene.

## Verification Checklist Before Delivering a Created Video

- [ ] Look at one still from every scene, and one from a transition
- [ ] The spark sits on the tip of every line, and there is only one
- [ ] Every spoken word goes from outline to orange to ice white, or to ink on paper
- [ ] The recogniser heard the script correctly
- [ ] Numbers show their source, and commands and links match the product's files
- [ ] Every link opens
- [ ] No text overlaps or touches the frame edge, above all in the slam
- [ ] `ffprobe` shows `1920x1080`, 60 fps and audio, and a full decode gives no errors
- [ ] A person has listened to the voice and music once
- [ ] No host, face or borrowed logo

---
*Source: original generator made for the Still desktop clock film. Look adapted from `video-style-spark-blueprint-laptop-reel`.*
*Best 3s reference window: `00:08-00:11`*
