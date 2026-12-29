---
name: video-style-gold-tile-globe-reel
description: Create 9:16 vertical dark Reels built around a slowly rotating 3D globe tiled with hundreds of small slate-blue name plates, where gold light beams (#FFBD33) sweep the tiles to "find" one item, a gold-rimmed hero card lifts off the surface, results scroll on a perspective-tilted list under a gold scan line, a giant odometer counter crosses a gold milestone line, and the whole globe turns gold for the payoff. Uses upper-frame gray-to-white word-by-word captions with a blue (#4782CF) 2-dot selection box, zero avatar, and voice-led audio with no music bed. Use whenever the user asks to create, animate, or edit a vertical video in the gold tile globe style, or a Reel about a directory, marketplace, search engine, library, or large catalog. Not for 16:9 widescreen demos, cartoon-host Reels, light-mode styles, or the amber portal look of video-style-noir-amber-cloud-reel.
---
# Video Style: Gold Tile Globe Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/Dgm0Y4iC3OM/` by `biswash.ai`. The core idea is
**one bright item found among thousands of dull ones**: slate-blue tiles are the
crowd, and gold is used only for the item being found.

Colors, times, and caption positions below were measured from the source video.
Items marked *(target)* are recommended values for recreating the look.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:00.0–00:03.0`): The hook. A gold beam crosses the
  tile globe, and one card lifts off and settles as the hero card.
- `assets/ref_tile_globe.png` (`00:02.0`): Slate tile globe, gold-rimmed hero
  card with a count, coral starburst badge, and two-line caption.
- `assets/ref_beam_scan.png` (`00:24.4`): Terminal card above a
  perspective-tilted results list with the gold scan line.
- `assets/ref_milestone_counter.png` (`00:30.7`): Giant odometer number and a
  line chart as it crosses a gold milestone line.
- `assets/ref_gold_payoff.png` (`00:38.4`): The globe fully turned gold behind
  the hero card, just before the comment sheet slides up.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `720x1280 @ 30fps` source, `41.7s`; export at `1080x1920 @ 30fps` *(target)* |
| **Visual Aesthetic** | Near-black stage, 3D globe of small name-plate tiles with a cool blue rim glow, blurred plates drifting in the background, dark UI cards with thin borders, zero avatar |
| **Color Palette (Measured)** | Stage `#09090F`, tile slate `#6F7587` (lit) / `#2D3345` (shadow), search gold `#FFBD33`, card rim gold `#C3A569`, payoff gold `#FFE787`, caption blue `#4782CF`, coral badge `#D57557`, success green `#33B15D`, text `#FFFFFF`, muted text `#69696F` |
| **Camera & Motion** | Slow continuous globe rotation, push-in to the tile surface (`00:32–00:35`), then a pull-back that reveals the full globe (`00:35–00:36`) |
| **Pacing / Rhythm** | About 10 scenes of `2–6s`; a visible change on nearly every caption phrase |
| **Transitions** | Vertical motion-blur smears between scenes, wireframe outlines that draw on before filling, and blur-to-black card fades. No hard white flashes |
| **Animations & VFX** | Diagonal gold beam, orbiting gold rings, tiles breaking away from the globe, odometer digits with vertical blur, glass glint across cards, small gold sparks on the scan line |
| **Typography & Captions** | Rounded geometric sans, centered in the upper frame at `y ~ 16–21%`; monospace for commands, labels, and counters |
| **Sound Design** | Voice-led at about `185–195 WPM`, mastered near `-14 LUFS`. No continuous music bed was detected: gaps between sentences drop below `-38 dB` |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:06]` Globe Hook**: Beam crosses the globe -> hero card lifts off with
  its count -> card flips to show one command -> beam finds a second item.
- **`[0:06–0:12]` Directory Reveal**: Black panel draws on as wireframe, a pixel
  wordmark fills in, then a ranked list appears with row 1 outlined in gold.
- **`[0:12–0:16]` Scale Number**: The list multiplies into a wall of rows and a
  large counter rolls up to the headline total.
- **`[0:16–0:22]` User Requests**: A terminal card types three example requests;
  each one pops up a small matching result above it.
- **`[0:23–0:26]` Scan & Best Match**: The gold line sweeps a tilted results list,
  locks onto one row, and lifts it out as a `BEST MATCH` card.
- **`[0:27–0:28]` Add to Collection**: The card drops into a folder list, the row
  glows gold, and the folder count ticks up by one.
- **`[0:29–0:32]` Milestone Counter**: Giant odometer rises with a line chart and
  flashes gold as it crosses the milestone.
- **`[0:33–0:37]` What You Are Missing**: Close-up of the tile surface, pull back
  to a dim globe above a small folder, then a gold beam links them.
- **`[0:38–0:41]` Gold Payoff & CTA**: The whole globe is gold; a comment sheet
  slides up from the bottom and a message notification drops in.

## Detailed Effects & Animation Spec

### Gold Discipline
- Keep the frame slate, black, and white until something is found. Gold marks
  only the beam, the chosen item, and the milestone.
- Save the fully gold globe for the final scene. Using it early removes the
  payoff.

### Captions
- Show 1–4 words per phrase. Earlier words turn muted gray while the current
  word is bold white, arriving with a short blur-in.
- Put a blue `#4782CF` rectangle with a dark-blue tint around one key word per
  phrase, with round dots on the **top-left and bottom-right** corners. The dots
  appear first, then the outline.
- Wrap to a second centered line instead of shrinking the text.

### Animations & Transitions *(target values)*
- Card entrances `300–400ms` with `cubic-bezier(0.16, 1, 0.3, 1)`.
- Scene smears `200–300ms`: vertical blur out, new scene resolves from blur.
- Counter digits roll separately, and the last digit settles last.

### Audio & SFX *(target values)*
- Keep the voice in front and leave the short gaps between sentences empty.
- Suggested effects: soft whoosh for beams, click for card landings, fast ticks
  for counters, one low hit on the milestone, and a warm swell on the gold globe.

---

## How to Create a New Video in This Style

First map the user's topic: **tiles** = the crowd (products, songs, recipes,
jobs), **hero card** = the item or tool, **counter** = one real, sourced number.

### Path A: Programmatic Motion Graphics (Remotion + Three.js / FFmpeg) — Recommended

Best path, because tile labels, counters, and captions must stay readable.

1. **Set the style tokens**:
   ```css
   :root {
     --stage: #09090F;
     --tile-lit: #6F7587;
     --tile-shadow: #2D3345;
     --gold: #FFBD33;
     --gold-rim: #C3A569;
     --gold-payoff: #FFE787;
     --caption-blue: #4782CF;
     --badge-coral: #D57557;
     --success: #33B15D;
     --text: #FFFFFF;
     --text-muted: #69696F;
     /* Recreation targets */
     --ease-card: cubic-bezier(0.16, 1, 0.3, 1);
     --font-sans: "Figtree", "Plus Jakarta Sans", system-ui, sans-serif;
     --font-mono: "JetBrains Mono", monospace;
   }
   ```
2. **Build the scenes**: `TileGlobe` (one `InstancedMesh`, tiles placed in rows
   on a sphere, per-tile color blended to gold by distance from the beam),
   `HeroCard`, `TiltedResultsList` with `GoldScanLine`, `OdometerCounter` with
   chart, `FolderList`, and `SelectionCaption`. Render the few readable tile
   labels as separate planes above the mesh.
3. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_gold_tile_globe_reel.mp4
   ```

### Path B: AI Video Generation (`gemini-omni-flash-api` / `gemini-api-cli`)

Best for a short teaser or background plate. Requires `GEMINI_API_KEY`.

1. **Adapt the prompt**:
   ```text
   9:16 vertical dark Reel on a near-black stage (#09090F), no people.
   [0-3s] A slowly rotating 3D globe covered in hundreds of small slate-blue
   name plates with a cool blue rim glow. A thin diagonal gold light beam sweeps
   across it, tiles near the beam glow gold, and one black card with a gold rim
   reading "<ITEM NAME>" lifts off and settles in front.
   [3-7s] Vertical motion-blur smear into a perspective-tilted dark results list.
   A horizontal gold scan line sweeps down, locks onto one row, and lifts it out
   as a gold-rimmed "BEST MATCH" card.
   [7-10s] Smear back to the globe as every tile turns warm gold behind the card.
   Visual style: slate, black, and white, with gold only on the found item.
   Audio: confident voiceover, soft whooshes and clicks, no music.
   Avoid: people, cartoon hosts, light backgrounds, gold before the beam appears.
   ```
2. **Pass the reference clip**:
   ```sh
   python3 "<gemini-omni-flash-api-dir>/scripts/video/generate_video.py" \
     "<adapted prompt>" \
     --video-reference "<this-skill-dir>/assets/ref_clip_3s.mp4" \
     --aspect-ratio "9:16" --resolution 1080p --duration 10 \
     --output media/gold_tile_globe_reel.mp4
   ```

### Path C: Hybrid

Generate the globe shots with Path B, then add the cards, lists, counters, and
captions with Path A so all text stays sharp.

---

## Decision Rules & Pitfalls to Avoid

- **Use the user's own names, logos, and numbers**: Never reuse the source's
  brand names, install counts, or wording.
- **Match the voice to the screen**: The source says "3 million" while its
  counter shows `4.7M`. Use the same figure in both.
- **Reference assets are for style study**: The clip and frames belong to the
  original creator. Do not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16`, `30fps`, checked with `ffprobe`
- [ ] Gold appears only on found items and milestones until the final scene
- [ ] Captions sit at `y ~ 16–21%` with the blue 2-dot box on one key word
- [ ] Every number on screen is real and matches the voiceover
- [ ] Hero card, list rows, and counters are readable at phone size
- [ ] No source footage, brand names, or logos remain

---
*Sample video source: `https://www.instagram.com/reel/Dgm0Y4iC3OM/` (shared via `https://www.instagram.com/share/ENvOKmUNm`)*
*Best 3s reference window: `00:00.0–00:03.0`*
