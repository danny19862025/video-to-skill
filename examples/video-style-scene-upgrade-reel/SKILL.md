---
name: video-style-scene-upgrade-reel
description: >-
  Create 9:16 vertical before-and-after Reels where one plain, toy-like 3D scene
  is upgraded step by step into a realistic one. Signature moves are a thin tilted
  golden light line that sweeps across the frame and leaves the better version
  behind it, a technique name with a one-line plain explanation at each step, a
  progress counter, a camera that glides between viewpoints with no hard cuts, a
  day-to-night payoff, and a closing recap list. Face-free, with no host. Use
  whenever the user asks for a scene upgrade, glow-up, level-up, "you asked for
  this, but got this", or step-by-step realism Reel, or wants to show what each
  improvement adds to one scene, render, game, or design. Not for building the
  three.js scene itself, ranked tool lists, app tutorials, or talking-head videos.
---

# Video Style: Scene Upgrade Reel

Reusable blueprint modeled on two public Reels:
**A** `https://www.instagram.com/reel/Dhiu1jTA4r5/` (`20.9s`, train chase) and
**B** `https://www.instagram.com/reel/DhYAcN0BPSK/` (`45.0s`, mountain valley).

**The rule to keep:** it is always the same scene. Each sweep changes exactly one
thing, so the viewer sees what that one thing adds.

**What was measured:** times, colors, layout, and loudness come from the two files.
Music and sound effects were not identified by ear. Items marked *(target)* are
recreation values.

**Left out on purpose:** Reel A has a cartoon explorer, a faced train, and a typed
"Comment skill" bar. Don't copy these characters. Use a small progress icon of the
user's own subject if one is wanted.

## Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (B `00:22.5–00:25.5`): fast glide to the flowers, then the
  golden line sweeps and they light up.
- `assets/ref_toy.png` (B `00:04.3`): the plain starting scene.
- `assets/ref_wipe.png` (B `00:23.2`): the line halfway across.
- `assets/ref_finished.png` (B `00:34.9`): the finished scene with glowing windows.
- `assets/ref_recap.png` (B `00:43.5`): the night payoff and two-column recap.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `30fps`. Sources are `720x1280`; deliver `1080x1920` *(target)* |
| **Visual Aesthetic** | Starts as flat, saturated toy 3D and ends as warm, misty, realistic 3D |
| **Color Palette (Measured)** | Amber accent `#EFB421`, white text, toy water `#006699`, toy rock `#CC4433`, toy wood `#AA6622` |
| **Camera & Motion** | One continuous camera. It drifts while text is read and glides to the next viewpoint in about `0.5s` |
| **Pacing / Rhythm** | One technique every `1.2–1.7s` in the fast version (A), or every `3–4.5s` in the calm version (B) |
| **Transitions** | Golden line sweep for every upgrade; no hard cuts detected in either Reel |
| **Typography** | Heavy rounded sans, sentence case, white or amber gradient, soft shadow; small regular line under it |
| **Sound Design** | Steady voiceover, near `-14 LUFS` |

## The Golden Line Sweep

- A thin bright line, white-hot in the center with an amber glow, tilted about `15°`.
- It crosses the whole frame in about `0.3s`. Direction can alternate between steps.
- Old version ahead of it, new version behind it. Both show the same camera at the
  same moment, so only the upgrade changes.
- The technique name appears during the sweep, and its explanation about `0.2s` later.

## Beat Structure (Sample Blueprint)

| Beat | Fast (A, 21s) | Calm (B, 45s) | On screen |
|---|---|---|---|
| **Promise** | `0–2s` | `0–3s` | The finished scene, first frame. "Realistic scene. Code only." |
| **Letdown** | `2–4.5s` | `3–6s` | Switch to the toy version. "But you got this." |
| **Upgrades** | `6–15s` | `6–36s` | One sweep per technique, with the counter moving |
| **Payoff** | `15–17s` | `36–41s` | The same scene at its best, or the sun goes down |
| **Recap and CTA** | `17–21s` | `41–45s` | List of every step, then one short request |

Write new lines for the user's subject. Choose 5 to 10 upgrades and put the most
visible ones first and last. Keep each explanation under seven words, such as
"boxes turn into rock".

## Text Layout (At 1080x1920, *target*)

- **Top block:** starts about `13%` down. Counter bar and `3/10`, then an amber `+` and
  the technique name at about `72px`, then the explanation at about `38px`.
- **Opening and payoff lines:** two short lines, left-aligned, about `90px`.
- **Recap:** two columns, alternating amber and white, each item fading in by turn.
- Keep the bottom `20%` and right edge clear for app buttons.

## How to Create a New Video in This Style

### Path A: Programmatic 3D (three.js with Remotion or HyperFrames), Recommended

1. Record the voiceover and get word times. Each upgrade starts on its spoken name.
2. Build the finished scene first. Use the `threejs-realistic-scenes` skill if it is
   installed. Then give every upgrade an on/off switch.
3. Render the toy version and each step with the **same camera path and times**:
   step 0 has every switch off, step 3 has the first three on.
4. Stack step `n` over step `n-1` and reveal it with the sweep:
   ```js
   // p runs 0 to 1 over 0.3s. Returns styles for the new layer and the light line.
   export function sweep(p, width, height, tilt = 15) {
     const lean = Math.tan((tilt * Math.PI) / 180) * height;
     const top = p * (width + lean);
     const bottom = top - lean;
     return {
       layer: { clipPath: `polygon(0px 0px, ${top}px 0px, ${bottom}px ${height}px, ${Math.min(0, bottom)}px ${height}px)` },
       line: {
         position: "absolute", left: `${(top + bottom) / 2 - 3}px`, top: `${-height * 0.1}px`,
         width: "6px", height: `${height * 1.2}px`, transform: `rotate(${tilt}deg)`,
         background: "#FFF8DC", boxShadow: "0 0 18px 6px #EFB421, 0 0 60px 16px rgba(239,180,33,.55)",
         opacity: p <= 0 || p >= 1 ? 0 : 1,
       },
     };
   }
   ```
5. Move the camera between steps, never during a sweep.
6. Draw text as HTML above the 3D so it stays sharp.
7. Export at `30fps` and set loudness near `-14 LUFS`.

### Path B: AI Video Generation

Best for a short textless teaser. Generate the toy still and the finished still with
the same framing, animate both with the same slow camera move, then add the sweep
and text with Path A. Don't ask a video model for the text or the exact sweep.

### Path C: Any Other Subject

The format also fits a website, a room, a photo edit, or a game level. Use real
captures of each stage from one fixed viewpoint, then apply the same sweep and text.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16`, checked with `ffprobe`
- [ ] The first frame shows the finished scene
- [ ] Each sweep changes one thing, and the two layers line up exactly
- [ ] Every upgrade shown matches its name and really exists in the scene
- [ ] Each name and explanation is readable with the sound off
- [ ] The counter and the recap match the number of upgrades
- [ ] No face, host, emoji, or character from the source Reels
- [ ] Inspected frames before, during, and after every sweep

---
*Sample video sources: `https://www.instagram.com/reel/Dhiu1jTA4r5/` and `https://www.instagram.com/reel/DhYAcN0BPSK/`*
*Best 3s reference window: B `00:22.5–00:25.5`*
