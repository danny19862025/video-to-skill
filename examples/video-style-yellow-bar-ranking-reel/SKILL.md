---
name: video-style-yellow-bar-ranking-reel
description: Create 9:16 vertical ranked-list Reels in a clean 2D light-paper UI style, where a bar chart of every item grows in the first two seconds and each item then gets one white detail card. Signature traits are glossy black pill bars with a single yellow winner, a tilted black running-total badge, thin oversized count-up numbers, a numbered progress strip, a small working UI demo inside every card, blurred card-to-card handoffs, and bold captions that sharpen word by word with yellow highlighter on key words. Face-free, with no host. Use whenever the user asks for a bar chart ranking, "top apps by stars", a stats list, or a light yellow and black card Reel. Not for 3D cartridge or prize wheel countdowns, dark versus light benchmark Reels, editorial graph-paper Reels, or lists without a real number to rank by.
---
# Video Style: Yellow Bar Ranking Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/Dgsnvf_ocJT/` by `fawzi_tips`. The core idea:
**show the whole ranking as one chart first, then give each bar its own card that
proves what the item does.**

**What was measured:** timings, layout, and colors come from the public Reel
(`720x1280` download, `30fps`, `46.4s`). Speech was transcribed and loudness
measured. Sound effects were not identified by ear, so those notes are
recommendations. Items marked *(target)* are recreation values.

**Face-free by design:** one app icon in the source is a photo of a real person.
It is covered with a plain black-square tile in the bundled clip and chart frame,
and the cards that show it are not bundled. Never use a portrait as an item icon:
use a product logo you may show, or a simple glyph tile. Never add a host, avatar,
or face emoji.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00–00:03`): The intro. Nine bars rise in turn,
  numbers roll up, and the total badge lands.
- `assets/ref_ranked_bars.png` (`00:03.0`): Finished chart with the yellow winner,
  tilted total badge, and highlighted caption.
- `assets/ref_detail_card.png` (`00:09.4`): Full detail card. The active feature
  chip turns black while the demo window acts it out.
- `assets/ref_before_after.png` (`00:33.9`): A demo that shows a result, using a
  before and after slider.
- `assets/ref_card_handoff.png` (`00:12.4`): Mid-transition. The old card blurs
  upward while the new one settles with its number at zero.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, render at `1080x1920`, `30fps` |
| **Visual Aesthetic** | Flat 2D product UI: white rounded cards, soft shadows, faint grid paper, blurred yellow glows at the lower left and upper right |
| **Color Palette (Measured, approximate)** | Paper `#F4F4EC`, glow `#F4ECCC`, card `#FCFCFC`, ink `#14141C`, demo window `#1C1C24`. Highlighter yellow `#FFD60A` *(target)*. Red only for strike-throughs and a record badge |
| **Camera & Motion** | No camera moves. The layout drifts and tilts by about a degree so it never looks frozen |
| **Pacing / Rhythm** | Chart `0–4.2s`, then nine cards of about `3–8s` each, then a recap card. Something changes at least once a second |
| **Transitions** | Old card slides up, blurs, and fades while the next rises through it, in about `0.2–0.3s` |
| **Typography & Captions** | Heavy grotesque similar to Inter. One caption line of one to four words at `y ~ 62%`. Coming words are blurred ghosts that sharpen when spoken. Numbers in cards are very thin and large |
| **Sound Design** | Clear voiceover at about `190 WPM` (`147` words in `46.4s`), near `-14 LUFS` |

## The 3-Second Intro (Main Recipe)

| Time | Picture | Spoken |
|---|---|---|
| `0:00.0` | Empty paper, brand line at the top, first caption word | "These" |
| `0:00.2–0:00.4` | Subject pill drops in; the yellow bar starts to rise | "nine" |
| `0:00.4–0:01.8` | Black bars follow left to right, about `0.15s` apart; numbers roll and icons pop on top | "free Windows apps have over" |
| `0:01.8–0:02.6` | Tilted black badge appears and rolls to the total | "700,000" |
| `0:02.6–0:03.0` | Everything holds so the chart can be read | (pause) |

**Rules that make it work**
- Sort from largest to smallest and give only the first bar yellow.
- Bar height must match the number, starting from zero.
- The total badge must equal the sum of the bars. Viewers will add them up.
- Finish the chart before the first card, or the ranking loses its meaning.

## Detail Card Pattern

One layout, repeated for every item, from top to bottom:

1. **Progress strip** above the card: past numbers gray, current number a wide
   black pill, coming numbers faded.
2. **Header**: icon tile, name, small monospace source path, and `#rank` pill.
3. **Number**: thin, oversized, rolling up from `0.0`, beside seven small bars
   that grow from left to right.
4. **Label**: what the number measures and a few words on what the item is.
5. **Demo area**: one tiny animation that acts out the spoken benefit.

**Observed demos, which can be remapped to any topic:**

| Benefit | Demo |
|---|---|
| Several features | Chips on the left light up one by one as a small window performs each |
| Connects two places | Dashed line between two device tiles with a dot travelling along it |
| Sends something | A file chip slides along the line, then a yellow check appears |
| Replaces something paid | The old name is struck through and a tilted "100% free" pill lands |
| Holds many things | File chips shrink into one USB tile as its counter rises |
| Saves setup work | Checkboxes tick, switches flip, and a progress bar fills |
| Removes clutter | Unwanted rows are struck through and drop away |
| Improves quality | Before and after slider sweeps across a picture |
| One-key action | The key turns yellow, the screen flashes white, and a selection box appears |

End on a recap card with every icon in a grid, a follow button that changes to
"Following", and a comment box typing the keyword.

---

## How to Create a New Video in This Style

Collect first: **five to nine items**, **one comparable number per item with its
source and date**, and **one benefit per item that can be acted out**.

### Path A: Motion Graphics in Code (Remotion) — Recommended

1. **Get the voiceover and word timings first.**
2. **Set the tokens**:
   ```css
   :root {
     --paper: #F4F4EC;  --glow: #F4ECCC;  --card: #FCFCFC;
     --ink: #14141C;    --window: #1C1C24;
     /* Recreation targets */
     --yellow: #FFD60A;  --muted: #8A8F9C;  --strike: #E5484D;
     --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
     --font-sans: "Inter", system-ui, sans-serif;
     --font-mono: "JetBrains Mono", ui-monospace, monospace;
   }
   ```
3. **Keep one data list** and drive the chart, cards, total, and recap from it, so
   numbers can never disagree:
   ```ts
   const items = [{ name: "Item", source: "owner/repo", value: 141.9 }];
   const total = items.reduce((sum, item) => sum + item.value, 0);
   const barHeight = (value: number) => (value / items[0].value) * MAX_BAR_PX;
   ```
4. **Build** `PaperStage`, `RankedBars`, `TotalBadge`, `ProgressStrip`,
   `DetailCard`, `RollingNumber`, `MiniBars`, `DemoArea`, and `HighlightCaption`.
5. **Motion** *(targets)*: bars `600ms` with a `150ms` stagger; number roll `700ms`;
   handoff `250ms` with up to `12px` blur; caption words sharpen in `120ms`;
   highlighter wipes left to right in `120ms`.
6. **Safe area**: the source leaves the bottom quarter empty. Keep it that way so
   app buttons and the post text cover nothing.
7. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_yellow_bar_ranking.mp4
   ```

**Audio** *(recommended)*: a rising tick for each bar, a soft stamp for the total,
a paper swish on each handoff, and a small click for each demo action.

### Path B: AI Video Generation

Use this only for background texture. Generators cannot be trusted with ranked
numbers, so make every bar, digit, and label with Path A.

```text
9:16 vertical abstract background. Warm off-white grid paper with two very soft
yellow light glows, one at the lower left and one at the upper right, drifting
slowly. Calm, clean, even lighting, large empty center.
Avoid: people, faces, text, numbers, logos, charts, fast movement.
```

### Path C: Hybrid

Place short screen recordings of the real products inside the demo area and keep
the chart, cards, and captions in Path A.

---

## Decision Rules & Pitfalls to Avoid

- **No real number to rank by?** Use another style. Invented scores make the chart
  misleading.
- **One value far larger than the rest?** Keep the true scale and let small bars be
  short. Do not cut the axis.
- **More than nine items?** Show the top nine, or split into two parts.
- **One highlighter word per caption line**, chosen for meaning.
- **Do not reuse the source's numbers**: they are marked "checked Dec 8, 2026" and
  were not verified here. Look up current values and show your own date.
- **System tools need care**: if an item changes system settings, link the official
  page and say what it changes.
- **Reference assets are for style study**: they belong to the original creator and
  show their handles and third-party logos. Do not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `30fps`, checked with `ffprobe`
- [ ] Bars are sorted, start at zero, and match their numbers
- [ ] The total badge equals the sum of all items
- [ ] Every card shows the same number as its bar
- [ ] The progress strip matches the spoken rank
- [ ] Each demo makes sense with the sound off
- [ ] Source and date appear on screen for the numbers
- [ ] No host, portrait icon, avatar, or face emoji

---
*Sample video source: `https://www.instagram.com/reel/Dgsnvf_ocJT/` (shared via `https://www.instagram.com/share/GwLM874a8`)*
*Best 3s reference window: `00:00–00:03`*
