---
name: video-to-skill
description: >-
  Watch and analyze a video from a link (YouTube, Google Drive, direct video URL,
  or local file) and convert it into a reusable AI agent skill. Supports two
  patterns: (1) Daily-Task Skill — watch the video, learn the workflow, steps,
  commands, or knowledge it teaches, and save it as a skill the agent applies
  automatically in daily tasks; (2) Video-Style Skill — watch the video as a
  sample and extract its visual effects, animations, motion graphics,
  transitions, typography, camera motion, color grading, pacing, and sound
  design into a reusable video-creation style skill so future videos can be
  created in that exact style. Works across Antigravity, Claude Code, OpenAI
  Codex, Cursor, and any agent that reads SKILL.md files. Use whenever the user
  shares a video link and asks to turn a video into a skill, learn from a video,
  or copy a sample video's effects and animations for future video creation.
---

# Video-to-Skill (Universal AI Agent Skill)

Turn any video link into a reusable AI skill by watching both its **visuals**
and **audio**, then saving what you learned as a standalone skill file.

## Two Skill Patterns

Choose the pattern that matches what the user asks for:

1. **Pattern 1 — Daily-Task Skill (`learn-workflow`)**
   - Watch **what the video teaches** (steps, tools, commands, shortcuts,
     templates, checklists, tips).
   - Save a reusable skill (e.g., `weekly-report-builder`) so you automatically
     apply that workflow in future daily tasks.

2. **Pattern 2 — Video-Style & Effects Skill (`learn-video-style`)**
   - Watch **how the video looks, moves, and sounds** (color grade, camera
     movement, pacing, transitions, animations/easing, VFX, typography/captions,
     and sound design).
   - Save a reusable style skill (e.g., `video-style-neon-kinetic-reel`) so
     whenever the user asks to create a new video later, you use this sample
     style as the exact blueprint.

3. **Both Patterns**
   - Extract both skills from one watch pass when the user wants both the
     workflow *and* the video's visual style.

If the user pastes a video link without specifying which pattern they want, ask
one short question: *"Do you want a Daily-Task Skill, a Video-Style / Effects
Skill, or Both?"*

---

## Step 1: Watch and Inspect the Video

Always inspect **both visuals and audio** — never guess visual effects or
on-screen steps from a title or text description alone.

### Option A — Direct YouTube URL Watching (Recommended for YouTube)

If `gemini-api` and `GEMINI_API_KEY` are configured, analyze YouTube URLs
directly without downloading:

```sh
gemini-api analyze -i "<YOUTUBE_URL>" "<prompt from references/>"
```

### Option B — Local Video File / Direct URL / Google Drive

1. Acquire the video locally:
   - **Direct MP4/MOV/WebM URL**: `curl -fsSL -o source.mp4 "<URL>"`
   - **Google Drive link**: download via `gdrive` CLI or user export
   - **YouTube / Vimeo / other public link**: download with `yt-dlp` (<= 720p):
     ```sh
     yt-dlp -f "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b" \
       -o "source.%(ext)s" "<VIDEO_URL>"
     ```
2. Watch the local file with your agent's multimodal file/video viewer, upload
   to Gemini Files API (`gemini-api files upload source.mp4 --wait`), **and/or**
   run the bundled helper script to extract metadata, keyframes, and a clean
   3-second sample clip:
   ```sh
   python3 scripts/extract_video_samples.py source.mp4 \
     --out-dir ./video_analysis \
     --keyframes 12 \
     --clip-start 0 \
     --clip-duration 3
   ```
3. Inspect the extracted `keyframes/timeline_*.jpg` and `scene_cuts/cut_*.jpg`
   frames directly to verify exact colors, animations, transitions, and text.

### Access Boundaries

Never bypass login walls, paywalls, anti-bot verification prompts, or CAPTCHAs.
If a video platform blocks access, tell the user clearly and ask them to either:
- Configure `GEMINI_API_KEY` (for direct YouTube analysis via Gemini API), or
- Upload the `.mp4` file or share a public / Google Drive link.

---

## Step 2A: Pattern 1 — Create a Daily-Task Skill

Read `references/daily-task-skill-template.md` before writing the skill.

1. Extract every concrete, repeatable detail from the video (spoken + on-screen):
   - Core goal and trigger situations ("When to use this in daily work")
   - Required tools, packages, or settings
   - Exact ordered steps, commands, formulas, shortcuts, or UI paths
   - Decision rules, pitfalls to avoid, and verification checklist
2. Strip out filler, intros, sponsors, and basic knowledge the agent already has.
3. Save the new skill with a lowercase hyphenated name (e.g.,
   `excel-cohort-analysis`, `pr-review-checklist`) and a clear third-person
   `description` telling the agent when to activate it automatically.

---

## Step 2B: Pattern 2 — Create a Video-Style & Effects Skill

Read `references/video-style-skill-template.md` before writing the skill.

1. Break down the sample video across all **8 Style DNA Dimensions**:
   1. **Visual Identity & Color Grade** (aspect ratio, palette hexes, lighting, texture)
   2. **Camera & Framing** (shot sizes, push-in, whip-pan, handheld, parallax, speed ramps)
   3. **Pacing & Beat Map** (hook `0-3s`, shot duration cadence, scene timeline)
   4. **Transitions & Cuts** (beat cuts, zoom-throughs, whip-pans, match cuts, wipes, J/L cuts)
   5. **Animations & Motion Graphics** (easing curves, spring pop-ins, UI cards, callouts, stagger timing)
   6. **Visual Effects (VFX) & Overlays** (glow/bloom, motion blur, chromatic aberration, glitch, particles, light leaks, masks)
   7. **Typography & Captions** (font style, weight, casing, colors/shadows, word-by-word highlight animation, screen placement)
   8. **Audio & Sound Design** (music genre/BPM/energy, transition whooshes, pops, risers, bass hits, voiceover pacing)

2. Separate the **style** from the original video's **subject matter**, so the
   saved skill works cleanly on *any* new topic the user asks for later.

3. Embed **ready-to-run Video Creation Playbooks** inside the saved skill:
   - **Path A — AI Video Generation** (`gemini-omni-flash-api` / `gemini-api video`
     or other video models): timecoded prompt template (`[0-3s]`, `[3-6s]`, ...)
     + optional `--video-reference` using the trimmed 3s sample clip.
   - **Path B — Programmatic Motion Graphics** (Remotion / HTML+CSS+Canvas /
     FFmpeg / Manim): CSS palette variables, easing curves, caption layout, and
     FFmpeg transition/filter commands.
   - **Path C — Hybrid**: AI-generated base clips + FFmpeg/Remotion effects,
     kinetic captions, transitions, and synced SFX.

4. Save the new skill as `video-style-<descriptive-slug>` (e.g.,
   `video-style-neon-kinetic-reel`) with a `description` that triggers whenever
   the user asks to create a video "like `<sample>`" or "in the `<style>` style".

---

## Step 3: Where to Save the Learned Skill (Multi-Agent)

Save the generated skill according to the agent environment you are running in:

| AI Agent | How / Where to Save |
|---|---|
| **Antigravity** | Call `save_skill` directly (or save to `~/.gemini/config/skills/<skill-name>/SKILL.md` or `.agents/skills/<skill-name>/SKILL.md`) |
| **Claude Code** | Save to `~/.claude/skills/<skill-name>/SKILL.md` (global) or `.claude/skills/<skill-name>/SKILL.md` (project) |
| **OpenAI Codex** | Save to `~/.codex/skills/<skill-name>/SKILL.md` (global) or `.agents/skills/<skill-name>/SKILL.md` (project) |
| **Cursor / Windsurf** | Save to `.agents/skills/<skill-name>/SKILL.md` and/or `.cursor/rules/<skill-name>.mdc` |
| **Any Other Agent** | Save to `./skills/<skill-name>/SKILL.md` and reference it in `AGENTS.md` or `CLAUDE.md` |

---

## Step 4: Verify and Report to the User

1. Confirm the generated `SKILL.md` has valid YAML frontmatter (`name` + `description`).
2. Summarize in plain English:
   - The saved skill name and location
   - What was learned (workflow steps or signature effects & animations)
   - Exact example phrases the user can type next time to trigger it.
