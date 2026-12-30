---
name: video-style-zipper-folder-scale-reel
description: Create 9:16 vertical curiosity-story explainers on a flat near-black stage where a puffy yellow 3D folder with a real metal zipper opens and pours out its contents, and every huge number becomes a pile, stack, or grid you can see. Signature traits are the slow unzip and sudden burst, a large white counter that climbs through its units, endless zooms into nested containers (folder, shelf, book, page), sticky notes and paper as simple metaphors, tens of thousands of lines joining one point, and small captions with a thin blue selection box. Face-free, with no host. Use whenever the user asks for a "how big is it really" story, a file, data, or internet history explainer, nested zooms, or a 60 to 120 second story told with one recurring object. Not for tool rankings, setup guides, short hype trailers, dark benchmark charts, or cartoon-host Reels.
---
# Video Style: Zipper Folder Scale Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhVvumohiNp/` by `speedy_devv`, whose post credits the
creator's own editing tool. The core idea: **follow one simple object through the whole
story, and show every number at its real scale.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `60fps`, `117.8s`). Speech was transcribed and loudness measured.
Sound effects were not identified by ear, so those notes are recommendations.
Items marked *(target)* are recreation values.

**Face-free by design:** the source sometimes shows a cartoon host in sunglasses at the
lower right, and red robot bugs with eyes. Both are left out here and do not appear in
the bundled assets. If software must act, use a plain window, cursor, or box. Never add
a host, avatar, creature with eyes, or face emoji.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:01.6–00:04.6`): The hook. The strained folder bursts, the
  camera drops back, and the counter runs from `42 KB` to millions of gigabytes.
- `assets/ref_zipper_open.png` (`00:02.4`): The folder just before the burst.
- `assets/ref_giant_pile.png` (`00:04.6`): Final pile with the tiny folder for scale.
- `assets/ref_library_inside.png` (`00:26.4`): Sixteen shelves, each a container that the
  camera can enter.
- `assets/ref_pointer_fan.png` (`01:17.6`): Tens of thousands of lines meeting at one
  block.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `60fps` |
| **Visual Aesthetic** | Clean toy-like 3D objects and flat cards floating on an empty dark stage; no scenery |
| **Color Palette (Measured, approximate)** | Stage `#111111`, folder yellow `#F6C64E` to `#EAAE2A`, alert red `#F6362A`. Selection blue `#2F7BEA` *(target)*. Bright rainbow colors only for many repeated items |
| **Camera & Motion** | One idea in the center; the camera falls back for scale and pushes in for detail |
| **Pacing / Rhythm** | About `40` picture ideas in `118s`, so a new one every `2–4s` |
| **Transitions** | No hard cuts were detected: objects open, zoom, drop, or turn into the next idea |
| **Typography & Captions** | Rounded sans, small, centered at `y ~ 19–24%`. Spoken words gray, current word bold white, key word in a thin blue box with two round handles. Counters are large and heavy at `y ~ 76%` |
| **Sound Design** | Lively voiceover at about `198 WPM` (`389` words in `117.8s`), near `-14 LUFS` |

## The Hook (Main Recipe)

| Time | Picture | Spoken |
|---|---|---|
| `0:00–0:01.5` | Folder fills the frame; the zipper moves down slowly and items press out | "What if a zip file of just" |
| `0:01.5–0:02.5` | Sides swell and shake; the counter stays small | "42 kilobytes could" |
| `0:02.5–0:02.8` | Burst toward the lens | "explode" |
| `0:02.8–0:04.6` | Camera drops back while the pile and counter keep growing | "into four and a half million" |
| `0:04.6–0:05` | Pile holds; the folder is now tiny | "gigabytes?" |

**Rules that make it work**
- Slow, then sudden. The strained pause makes the burst feel large.
- The counter climbs by multiplying, passing through each unit so viewers feel the jump.
- Keep the small object in the final frame. Without it the pile has no scale.

## Ways to Show Scale

| Idea | Picture |
|---|---|
| Repetition | One tile, then sticky notes saying "repeat that" |
| Compression | Paper stack under a press becomes one sheet |
| Nesting | Folder → shelves → books → chapters → pages, with a running count |
| Huge copies | One disc becomes a field of discs reaching the horizon |
| Shrinking back | The field folds into four notes as the counter runs down |
| Chain reaction | One window opens sixteen, each opens sixteen more |
| Shared source | Thousands of lines meet at one red block |
| Failure | Name cards turn red one by one and fall |
| Time | Object rolls past dated icons on a line |

**Story shape:** question → object → how it works → why it mattered → a newer twist →
use today → small mystery → call to action. The folder returns between chapters, so the
viewer always knows where they are.

---

## How to Create a New Video in This Style

Collect first: **one everyday object that can stand for the topic**, **five to eight
checked numbers**, **one simple comparison for the hard idea**, and **sources for every
date and name**.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Write the script first**, then list one picture for each sentence.
2. **Get word timings** from the voiceover.
3. **Set the tokens**:
   ```css
   :root {
     --stage: #111111;  --folder: #F6C64E;  --folder-low: #EAAE2A;  --alert: #F6362A;
     /* Recreation targets */
     --select: #2F7BEA;  --spoken: #7C7C7C;  --note: #F2DF5A;
     --font-caption: "Figtree", system-ui, sans-serif;
     --font-number: "Inter", system-ui, sans-serif;
   }
   ```
4. **Build** `ZipFolder` with one `open` value, `ItemBurst`, `UnitCounter`,
   `NestedZoom`, `CopyField`, `PointerFan`, `PaperCard`, and `SelectCaption`.
5. **Count by multiplying**, not adding, so every unit gets equal time:
   ```ts
   const value = start * Math.pow(end / start, progress);
   ```
6. **Use instancing** for piles and fields. Precompute the falling pile once and play it
   back, so every render is the same.
7. **Nested zoom**: render only two levels at a time, and swap when the inner container
   fills the frame.
8. **Keep numbers and pictures honest**: if a pile is only a symbol, do not say that each
   item is one real unit.
9. **Encode**:
   ```sh
   ffmpeg -y -framerate 60 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_zipper_folder.mp4
   ```

**Audio** *(recommended)*: slow zipper teeth, a held breath, a burst with many small
plastic hits, paper flicks for notes, and a soft tick at each unit change.

### Path B: AI Video Generation

Good for the hook. Add the counter and captions afterwards.

```text
9:16 vertical 3D animation on a plain near-black background. A puffy yellow folder
with a thick metal zipper stands facing the camera.
[0-1.5s] The zipper slides down slowly; small <ITEMS> press out of the opening and the
sides swell.
[1.5-2s] It bursts and hundreds of <ITEMS> shoot toward the camera.
[2-4s] The camera falls back to show a mountain of <ITEMS> with the tiny folder at the
front.
Avoid: people, characters, eyes, faces, text, numbers, logos.
```

### Path C: Short Version

Use the hook, one nested zoom, one comparison, and the closing question. That fits into
`25–30s`.

---

## Decision Rules & Pitfalls to Avoid

- **Topic is not a file?** Keep the zipper but change the object: a wallet for costs, a
  suitcase for travel, a parcel for shipping.
- **One hard idea per 20 seconds.** Give it a daily-life comparison before its real name.
- **Check names, dates, and numbers** against original sources. The source's facts were
  not verified here.
- **Security topics**: explain the idea and the protection. Leave out commands or files
  that could harm someone, even though the source shows one.
- **Too many bright colors?** Use them only for repeated items; keep single objects
  yellow, white, or red.
- **Reference assets are for style study**: they belong to the original creator. Do not
  place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `60fps`, checked with `ffprobe`
- [ ] The first second shows the object and tension
- [ ] The small object is visible in the large-scale frame
- [ ] Counters end on the exact checked number and unit
- [ ] Nested totals multiply correctly
- [ ] The main object returns at least three times
- [ ] Captions stay readable over busy fields
- [ ] No host, creature with eyes, face emoji, or harmful instructions

---
*Sample video source: `https://www.instagram.com/reel/DhVvumohiNp/` (shared via `https://www.instagram.com/share/Joxc1NEc1`)*
*Best 3s reference window: `00:01.6–00:04.6`*
