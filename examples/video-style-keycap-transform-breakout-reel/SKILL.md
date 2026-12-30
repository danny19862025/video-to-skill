---
name: video-style-keycap-transform-breakout-reel
description: Create 9:16 vertical wordless cinematic 3D Reels in Blender, shot as if by a tiny camera racing across a laptop keyboard, where one colored keycap unfolds part by part into a full-size-looking machine, then charges at the laptop screen and smashes through it into a new world. Signature traits are macro keyboard scale, warm lamp against cold blue lightning, sparks on every part that locks in, one continuous orbiting camera, a voronoi screen shatter used as the scene change, and a calm hero stop at the end. No voiceover, captions, or host. Use whenever the user asks for a keycap or small object that transforms into a car or product, a break-through-the-screen shot, a mini-world desk action film, or a Blender product reveal with sparks and lightning. Not for explainers that need narration or captions, exploded views with labels, cartridge or countdown Reels, or voxel scenes.
---
# Video Style: Keycap Transform Breakout Reel

Reusable, topic-agnostic blueprint modeled on
`https://www.instagram.com/reel/DhfV__AI-M2/` by `motionia_`, whose post credits
Blender and Claude Code. The core idea: **a tiny thing on a desk builds itself into
the hero, then breaks out of the desk world completely.**

**What was measured:** timings, layout, and colors come from the public Reel
(`1080x1920`, `30fps`, `27.3s`). Speech recognition found no usable speech, and
loudness was measured. The music and sound effects were not identified by ear, so
those notes are recommendations. Items marked *(target)* are recreation values. The
scene file was not available, so the build steps are a plan, not the creator's
method, and were not tested in Blender.

**Face-free by design:** the source opens with two mascots based on software logos,
one of them with eyes. They start the action, then watch from the keys. They are left
out here: they are painted out of a few frames of the bundled clip, and the opening below uses a
falling spark instead. Never add a mascot, character, driver, or face.

## Curated Teaching References (Bundled in `assets/`)

- `assets/ref_clip_3s.mp4` (`00:17.9–00:20.9`): The breakout. The car charges, the
  screen shatters, and the camera swings around it into the desert.
- `assets/ref_keycap_rises.png` (`00:05.5`): The red keycap lifts on tiny
  mechanical legs while lightning runs down the screen.
- `assets/ref_half_built.png` (`00:07.7`): Black frame first, then red panels fly in
  from both sides with sparks.
- `assets/ref_screen_burst.png` (`00:18.1`): The exact breaking frame. Cell-shaped
  cracks glow white and the new world shows through the holes.
- `assets/ref_hero_stop.png` (`00:26.4`): Final low front view, still and clean.

## Style DNA (Quick Spec)

| Dimension | Specification |
|---|---|
| **Format & Ratio** | `9:16`, `1080x1920`, `30fps`, about `27s` |
| **Visual Aesthetic** | Realistic 3D at toy scale: worn black keys, brushed metal laptop, wooden desk, soft bookshelf background, shallow focus, motion blur, light bloom |
| **Color Palette (Measured, approximate)** | Desk world: near black `#181818`, cold blue `#182848`, warm wood and lamp `#986848` to `#B88868`. New world: hazy sky `#B8B8C8`, sand `#C88868`. Hero red `#C4152B` *(target)* is the only saturated solid color |
| **Camera & Motion** | One path that looks continuous: low, wide lens, always circling the hero, dipping to key height |
| **Pacing / Rhythm** | Fast start, `9s` of building, a held breath, then the breakout at about two thirds |
| **Transitions** | No normal cuts in the story. The shattered screen is the scene change |
| **Typography & Captions** | None. Any text is on objects, such as keys and the number plate |
| **Sound Design** | No narration. Near `-14 LUFS`. Level drops by roughly half from about `12s` to `17s`, then jumps at the charge (`17.5s`) |

## Story Beats

| Time | Beat | What happens |
|---|---|---|
| `0:00–0:01.8` | Trouble | Small action races across the keys, leaving sparks; keys light up underfoot |
| `0:01.8–0:03` | Impact | Lightning strike, keycaps fly, camera snaps back to a wide view, desk cracks |
| `0:03–0:05` | Aftermath | Camera circles the broken desk, then dives back to the keyboard |
| `0:05–0:06.3` | Seed | One red key rises on tiny legs |
| `0:06.3–0:07.4` | Skeleton | The key splits; a black frame, fans, and wiring fold out |
| `0:07.4–0:12.7` | Skin | Panels, wheels, hood, doors, and trunk lock on as the camera passes each one |
| `0:12.7–0:14` | Breath | Finished car, no new motion |
| `0:14–0:17.5` | Warm-up | Wheels spin, sparks and smoke, drift around to face the screen |
| `0:17.5–0:18.1` | Charge | Blue exhaust, straight at the screen |
| `0:18.1–0:19.7` | Breakout | Screen shatters; camera swings past the side to the front |
| `0:19.7–0:24` | New world | Desert road, floating rocks and cacti, then a wall of debris |
| `0:24–0:27.3` | Hero stop | Drift, dust settles, slow move to a low front view |

## Signature Moves

**1. The build follows the camera.** The car is never assembled all at once. The
camera travels nose, side, tail, and each area finishes just as it comes into view.
The viewer always sees the newest part, and the hidden side can stay unfinished.

**2. Inside before outside.** Order: legs, frame, engine parts, wheels, big panels,
glass, lights, badge or plate. A spark burst marks each lock.

**3. Two light colors tell the story.** Cold blue lightning means energy; the warm
lamp and window keep the room real. After the breakout, everything turns to sunset.

**4. The breakout happens in one frame.** Before it: dark room and a bright blue
exhaust. On it: white-edged cracks, holes already showing daylight. After it: the
camera turns back so the old room is briefly visible behind the shards, which proves
that both worlds are connected.

**5. End in stillness.** After so much motion, two quiet seconds make the hero look
expensive.

---

## How to Create a New Video in This Style

Collect first: **one hero object** you may show, **one seed object** that shares its
color, **one flat surface to break through**, and **one new world** that contrasts
with the desk.

| Topic | Seed | Hero | New world |
|---|---|---|---|
| Car or bike | Red key | Vehicle | Desert road |
| Headphones | Volume key | Headphones | Concert stage |
| Camera | Camera key | Camera body | Mountain ridge |
| Software launch | Enter key | Rocket or robot arm | Open sky |

### Path A: Blender — Recommended

1. **Block it first.** Use plain boxes, one camera, and the beat table above. Play it
   at full speed and fix the timing before adding any detail.
2. **Prepare the hero** as separate named parts: frame, wheels, panels, glass,
   lights. Join small pieces. Aim for `30–60` moving parts.
3. **Animate each part from its final place outward.** Key the finished pose first,
   then move the part away and key it earlier. This guarantees a perfect fit.
4. **Order the parts by camera view**, not by real assembly order. Give each part
   `10–14` frames and start a new one every `3–4` frames *(targets)*.
5. **Hide the seed swap.** Replace the keycap with the frame while panels cross in
   front of it.
6. **Screen break**: split a thin copy of the screen into cell-shaped shards, keep it
   hidden until the impact frame, and swap it in. Give shard edges a bright material
   for two or three frames.
7. **Join the worlds**: place the new world behind the laptop from the start, at the
   hero's scale, and light it only from the impact frame on.
8. **Camera**: one path with an empty as target. Use a `20–28mm` lens at key height,
   shallow focus on the hero, and motion blur on.
9. **Lightning and sparks**: use thin bright curves that change shape every two
   frames, and short-lived particles at each lock point.
10. **Render an image sequence**, so a stopped render can continue, then encode:
    ```sh
    ffmpeg -y -framerate 30 -i frames/frame_%05d.png -i sound.wav \
      -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -ar 48000 \
      output_keycap_breakout.mp4
    ```

**Audio** *(recommended)*: driving music without words, metal clicks in time with
panel locks, a clear drop before the charge, one deep hit on the break, then wind.

### Path B: AI Video Generation

Generate short shots and join them on fast motion or debris. Example for the
breakout:

```text
9:16 vertical cinematic 3D animation, toy scale. A small glossy red <HERO> races
across a black laptop keyboard toward the glowing laptop screen in a dark study.
[0-1s] Low camera behind it, blue exhaust light on the keys.
[1-1.5s] It smashes through the screen; glass breaks into cell-shaped shards with
bright edges and sunset daylight pours through.
[1.5-3s] The camera swings around its side as it lands on a desert road, shards
floating past.
Realistic materials, shallow focus, strong motion blur.
Avoid: people, characters, mascots, faces, text, brand logos, slow motion.
```

Use the same hero reference image for every shot, because generators change details
between shots.

### Path C: Smaller Version

No time for a full build? Make only the seed, a five-part unfold, and the breakout.
That is about eight seconds and still keeps the idea.

---

## Decision Rules & Pitfalls to Avoid

- **Need to explain something?** Pick a captioned style. This one sells a feeling.
- **Use a hero you may show**: the source car carries a real maker's badge. Use an
  original or licensed model, and remove badges you have no right to use.
- **Do not reuse software logos as characters.**
- **Keep the hero readable**: if a frame is all sparks and blur, remove effects until
  the silhouette is clear.
- **Limit flashing**: lightning can harm viewers with photosensitive epilepsy. Never
  flash large areas more than three times in one second.
- **Test one second at final quality first** and multiply the time before starting
  the full render.
- **Reference assets are for style study**: they belong to the original creator and
  show their name on the number plate. Do not place them in the finished video.

## Verification Checklist Before Delivering a Created Video

- [ ] `9:16` and `30fps`, checked with `ffprobe`
- [ ] The seed object is clearly visible before it changes
- [ ] Every part ends exactly in place, with no gaps or overlaps
- [ ] New parts lock on where the camera is looking
- [ ] The new world is visible through the holes on the breaking frame
- [ ] The old room is seen once behind the shards
- [ ] The last two seconds are calm and the hero is sharp
- [ ] No flashing above three large flashes per second
- [ ] No mascot, face, driver, or borrowed badge

---
*Sample video source: `https://www.instagram.com/reel/DhfV__AI-M2/` (shared via `https://www.instagram.com/share/GrGG1ELs5`)*
*Best 3s reference window: `00:17.9–00:20.9`*
