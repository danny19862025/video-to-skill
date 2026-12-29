---
name: video-style-3d-mascot-team-reel
description: Create 9:16 vertical Reels that explain a tool, team, or process as a cast of glossy toy-like 3D block mascots on numbered black podiums over a mirror floor. Signature traits are one accent color per role (orange, blue, purple), a giant 3D number that introduces each role, a proof card that drops in and turns into the character's props, a close-up with a job-title nameplate, chunky 3D props (camera, pipes, typewriter, green button), blue 2-dot selection-box captions, and a last scene that cuts back to the first. Use whenever the user asks to create, animate, or edit a vertical video in the 3D mascot team style, or a numbered "meet the team" or "three parts" explainer with characters. Not for avatar-free Reels, 2D cartoon-host Reels (use video-style-neon-lime-avatar-explainer), light-mode styles, or 16:9 demos.
---
# Video Style: 3D Mascot Team Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhfROokIIYh/` by `canwe.ai`. The core idea is
**each part of a system is a character with a job title**, so an abstract stack
becomes a team the viewer can remember.

**What was measured:** colors, timings, and layout come from a user-supplied
screen recording (`367x642`, one full play). Colors are approximate because the
recording is compressed. **The recording had no sound**, so all audio notes are
recommendations. Items marked *(target)* are recreation values.

## Curated Teaching References (Bundled in `assets/`)

Times are positions in the reel. The Instagram sound icon was removed from the
bottom-right corner.

- `assets/ref_clip_3s.mp4` (`00:04.2–00:07.2`, silent): One object splits into
  three characters, a giant `1` lands, a proof card drops in, and the first
  mascot gets its props and nameplate.
- `assets/ref_role_orange.png` (`00:07.2`): Role 1 close-up with beret,
  clapperboard, orange glow, and orange nameplate.
- `assets/ref_role_blue.png` (`00:12.9`): Role 2 with blue cap, parcel, happy
  arc eyes, and blue glow.
- `assets/ref_role_purple.png` (`00:17.6`): Role 3 with graduation cap, glasses,
  giant pencil, and purple glow.
- `assets/ref_podium_results.png` (`00:24.3`): Results as three phones on
  bar-chart blocks, winner in orange, dated source line at the bottom.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16` vertical, `29.8s` loop; export at `1080x1920 @ 30fps` *(target)* |
| **Visual Aesthetic** | Black studio, glossy rounded toy-plastic 3D objects, soft colored glow behind the subject, blurred mirror reflections on the floor |
| **Color Palette (Measured, approximate)** | Stage `#030303`, mascot orange `#CF5733`, orange plate `#B1451B`, orange glow `#451503`, role blue `#335DAB` with cap highlight `#5D99FF`, blue glow `#15152D`, role purple `#6F4BAB`, purple glow `#2D153F`, lit approve green `#3FFF93`, caption box fill `#0F1B2D`, text `#FFFFFF` |
| **Camera & Motion** | Mostly locked front view; objects move, not the camera. Mascots jump toward the lens for close-ups |
| **Pacing / Rhythm** | New visual event about every `0.7–1.5s`; each role takes about `5s` |
| **Transitions** | Physical: objects shatter, drop, slide, or knock the last one away. No fades between scenes |
| **Animations & VFX** | Object splits, squash-and-stretch landings, small shards, light glints on big numbers, glowing pulses traveling through pipes |
| **Typography & Captions** | Rounded geometric sans, centered at `y ~ 18–21%`; white current word, gray earlier words, blue-outlined box with 2 corner dots on key words |
| **Sound Design** | Not observed. Captions run at about `210 words per minute`, which suits a fast voiceover |

## Signature Beat Structure (Sample Blueprint)

- **`[0:00–0:03]` Promise**: Hero object lands on a wall of numbered tiles; the
  tiles flip into finished results, then a big green `Yes` button is pressed.
- **`[0:03–0:05]` Twist**: The hero object cracks into three parts, and each part
  lands as a small mascot on its own podium.
- **`[0:05–0:10]` Role 1 (orange)**: Giant `1` -> proof card -> mascot gets its
  props -> close-up with nameplate -> demo of its work.
- **`[0:10–0:15]` Role 2 (blue)**: Giant `2` knocks the last prop away -> two
  plugs connect -> close-up with nameplate -> pipes feed three outputs, each
  earning a green check.
- **`[0:15–0:20]` Role 3 (purple)**: Giant `3` -> prompt card types itself ->
  close-up with nameplate -> magnifier scans tiles -> typewriter prints.
- **`[0:20–0:23]` Team Moment**: The podiums merge into one round table under a
  hanging lamp, with a split-flap day board. An empty chair marked `YOU` falls.
- **`[0:23–0:26]` Result**: Three results on bar-chart blocks, winner in orange,
  then the next item is drawn as a wireframe and fills with color.
- **`[0:26–0:30]` One Action & CTA**: Big green `Approve` button -> comment bar
  types the keyword -> message card with one icon per role. Cuts straight back to
  the first frame for a clean loop.

## Detailed Effects & Animation Spec

### Character Rules
- **One body, different jobs**: Every mascot shares the same rounded block body,
  two rectangle eyes, and stubby arms and legs. Only hat, props, and eye shape
  change.
- **One color per role**: Use it on the number, nameplate, podium ring, and
  background glow. Never swap colors mid-video.
- **Props show the job**: Pick one hat and one held object readable at phone size.
- **Finished mascots stay on stage**: They keep their props, so the team visibly
  fills up.

### Set & Lighting
- Three black octagonal podiums side by side with a front number that lights up
  when the role is introduced.
- Large soft key light from the upper left, thin rim light, and a wide role-color
  glow behind the subject. The floor reflection is blurred and darker.

### Animations & Transitions *(target values)*
- Landings `250–350ms` with about `8%` squash, then settle.
- Close-up jump `300ms`; nameplate slides up `100ms` later.
- Caption words appear on the spoken word; the dots lead the box by 2–3 frames.

### Proof Lines
- When a scene shows a real tool or statistic, add a small source and date at the
  bottom (`y ~ 91%`), for example `example.com, 24 Dec 2026`.

### Audio *(recommended, not observed)*
- Fast friendly voiceover, plastic thuds on landings, a deep hit for each giant
  number, typewriter clicks, and a button press with a short chime.

---

## How to Create a New Video in This Style

Map the topic first: **2–4 roles**, each with a job title, one hat, one prop, one
accent color, and one demo object. With 2 or 4 roles, change the podium count and
split the time evenly.

### Path A: 3D in Code (Remotion + Three.js) — Recommended

1. **Set the style tokens**:
   ```css
   :root {
     --stage: #030303;
     --mascot: #CF5733;
     --role-1: #B1451B;  --role-1-glow: #451503;
     --role-2: #335DAB;  --role-2-glow: #15152D;
     --role-3: #6F4BAB;  --role-3-glow: #2D153F;
     --approve: #3FFF93;
     --caption-box: #0F1B2D;
     --text: #FFFFFF;
     /* Recreation targets */
     --ease-land: cubic-bezier(0.34, 1.4, 0.64, 1);
     --font-sans: "Figtree", "Plus Jakarta Sans", system-ui, sans-serif;
   }
   ```
2. **Build one `Mascot` component** with `hat`, `prop`, `eyes`, and `accent`
   props, using rounded boxes and a glossy `MeshPhysicalMaterial`
   (`roughness ~0.3`, `clearcoat ~0.6`) *(target)*.
3. **Build the set and scenes**: `PodiumRow`, `MirrorFloor`, `GiantNumber`,
   `ProofCard`, `Nameplate`, `PipeNetwork`, `Typewriter`, `RoundTable`,
   `ResultBars`, `BigButton`, and `SelectionCaption`.
4. **Encode**:
   ```sh
   ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i voice_and_sfx.wav \
     -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
     output_mascot_team_reel.mp4
   ```

### Path B: AI Video Generation (`gemini-omni-flash-api` / `gemini-api-cli`)

Good for a short teaser. Characters can drift between shots, so keep it to one
role per clip. Requires `GEMINI_API_KEY`.

1. **Adapt the prompt**:
   ```text
   9:16 vertical 3D animation in a black studio with a glossy mirror floor.
   Glossy toy-plastic block characters with rectangle eyes and stubby limbs.
   [0-3s] <HERO OBJECT> cracks into three pieces that land as three small
   identical <BODY COLOR> block characters on black octagonal podiums.
   [3-6s] A giant glossy <ROLE COLOR> 3D number "1" slams down, then a card
   reading "<TOOL NAME>" drops in front of the first character.
   [6-10s] The first character jumps toward the camera wearing <HAT> and holding
   <PROP>, with a soft <ROLE COLOR> glow behind it, and a nameplate reading
   "<JOB TITLE>" slides up.
   Audio: playful plastic thuds and one deep hit on the number.
   Avoid: realistic humans, light backgrounds, camera shake, extra characters.
   ```
2. **Pass the reference clip for motion only**:
   ```sh
   python3 "<gemini-omni-flash-api-dir>/scripts/video/generate_video.py" \
     "<adapted prompt>" \
     --video-reference "<this-skill-dir>/assets/ref_clip_3s.mp4" \
     --aspect-ratio "9:16" --resolution 1080p --duration 10 \
     --output media/mascot_team_reel.mp4
   ```

### Path C: Hybrid

Generate character close-ups with Path B, then add numbers, nameplates, cards, and
captions with Path A so all text stays sharp.

---

## Decision Rules & Pitfalls to Avoid

- **Design an original mascot**: Change the body shape, color, and face. Do not
  copy the source's characters, the Claude starburst, or any company's logo
  unless the user has the right to use it.
- **Do not imply endorsement**: Name third-party tools only when the video is
  really about them.
- **Use real, dated numbers**: Every statistic needs a source line. Never reuse
  the source's view counts.
- **Reference assets are for style study**: The clip and frames belong to the
  original creator. Do not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `30fps`, checked with `ffprobe`
- [ ] Each role keeps one color across number, nameplate, ring, and glow
- [ ] Each job is recognizable from hat and prop with the sound off
- [ ] Captions sit at `y ~ 18–21%` and nothing covers them
- [ ] Every statistic has a source and date on screen
- [ ] The last frame cuts cleanly to the first
- [ ] Mascots and logos are original or licensed

---
*Sample video source: `https://www.instagram.com/reel/DhfROokIIYh/` (shared via `https://www.instagram.com/share/EML8UT4ne`; analyzed from a silent screen recording)*
*Best 3s reference window: `00:04.2–00:07.2`*
