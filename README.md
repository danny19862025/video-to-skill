# Video-to-Skill

**Give your AI agent a video link — and let it turn that video into a reusable skill.**

**[Open the interactive step-by-step website →](https://danny19862025.github.io/video-to-skill/)**

Instead of writing long prompts over and over again, you just show your AI agent a video once. The AI watches both the **visuals** and the **audio**, saves what it learned into a clean `SKILL.md` file, and reuses it automatically in future chats.

Works with **Google Antigravity**, **Claude Code**, **OpenAI Codex**, **Cursor**, **Windsurf**, and any other AI coding agent that reads skill/rule files.

![Video-to-Skill Workflow Overview](assets/overview-hero.jpg)

---

## Table of Contents

1. [What This Does (In Plain English)](#what-this-does-in-plain-english)
   - [Features](#features)
2. [How It Works: The Two Skill Patterns](#how-it-works-the-two-skill-patterns)
   - [Pattern 1: Daily-Task Skill (Watch → Learn → Reuse)](#pattern-1-daily-task-skill-watch--learn--reuse)
   - [Pattern 2: Video-Style Skill (Sample Video → Style DNA → New Videos)](#pattern-2-video-style-skill-sample-video--style-dna--new-videos)
   - [How You Actually Talk to Your AI Agent](#how-you-actually-talk-to-your-ai-agent)
3. [Step-by-Step Setup for Every AI Agent](#step-by-step-setup-for-every-ai-agent)
   - [Option 1: Google Antigravity (AGY)](#1-google-antigravity-agy)
   - [Option 2: Claude Code (Anthropic)](#2-claude-code-anthropic)
   - [Option 3: OpenAI Codex](#3-openai-codex)
   - [Option 4: Cursor, Windsurf & Other AI Agents](#4-cursor-windsurf--other-ai-agents)
4. [How the AI Watches Your Video (YouTube, Drive, or MP4)](#how-the-ai-watches-your-video-youtube-drive-or-mp4)
5. [Copy-Paste Prompt Cheat Sheet](#copy-paste-prompt-cheat-sheet)
6. [Ready-to-Use Example Skills & Prompts](#ready-to-use-example-skills--prompts)
7. [What Is Inside This Repo](#what-is-inside-this-repo)
8. [Troubleshooting & FAQ](#troubleshooting--faq)

---

## What This Does (In Plain English)

Think of an AI **Skill** as a permanent recipe card stored in your AI agent's folder (`SKILL.md`).
Once a skill is saved, your AI agent remembers it across future conversations and loads it automatically whenever you ask for that kind of task.

With **`video-to-skill`**, you teach your AI by sharing a video link, playlist, or local file instead of writing instructions by hand. Every run follows a disciplined **5-stage pipeline**:

| Stage | What Your AI Agent Does |
|---|---|
| **01 Acquire** | Downloads links and playlists or reads local files (`acquire_video.py`), with chapters and captions. A failed item is recorded in `sources.md`, the rest carry on, and a second run resumes. |
| **02 Analyze** | Merges speech, chapters, scene cuts, and on-screen text into one `timeline.md` (`build_timeline.py`). Your agent inspects time-labeled contact sheets with its own vision and pulls denser frames only where needed. |
| **03 Decompose** | Keeps a cohesive video as one Skill. Splits long or multi-topic material into focused Skills with a shared `pack-manifest.json`. |
| **04 Author** | Plans a curriculum for each Skill, cites the video time of every step, marks which steps the agent runs and which need you, and keeps only the visuals that teach something. |
| **05 Review and install** | An independent critic reviews each Skill and tests what should trigger it, with up to two repair cycles. Limits, links, and safety are validated (`validate_skill.py`) before install, and an existing different Skill is never silently overwritten. |

And the output follows one of **two clear Skill Patterns** (or both):
- **Pattern 1 — Daily-Task Skill**: Learns *what the video teaches* so the AI can do that workflow for you every day.
- **Pattern 2 — Video-Style Skill**: Learns *how the video looks, animates, and sounds* so the AI can create brand-new videos using that video as a sample.

### Features

- **Links and playlists:** Downloads YouTube videos, Reels, playlists, and direct links, or reads your local files and folders.
- **Picks up where it stopped:** A private or deleted video is logged and skipped. Run it again and finished items are not downloaded twice.
- **Speech to text:** Uses captions in the spoken language. With none, it can transcribe the audio on your own computer.
- **One evidence timeline:** Speech, chapters, scene cuts, and frames sit in one `timeline.md`, in the order they happen.
- **Time-labeled frames:** Contact sheet tiles show their time to a tenth of a second, and scene cuts cover the whole video.
- **Steps you can check:** Each learned step cites its moment in the video, so you can jump there and confirm it.
- **Clear hand-offs:** Workflow steps are marked `[DO]`, `[ASK]`, or `[USER]`, so your agent knows when to stop for you.
- **3D scene recipes:** Spots and rebuilds rocky terrain, bridges made of thousands of parts, golden sunlight, shadows, smoke, motion blur, collapses, running characters, mountains, forests, mirror lakes, and mist, with tested three.js code.
- **Checked before install:** Each skill is tested against requests that should and should not trigger it, then validated.

---

## How It Works: The Two Skill Patterns

### Pattern 1: Daily-Task Skill (Watch → Learn → Reuse)

Use Pattern 1 whenever you watch a **tutorial, how-to video, coding walkthrough, or productivity workflow** and want your AI agent to remember the exact method and use it in your daily work.

![Pattern 1: Daily-Task Skill Flow](assets/pattern-1-daily-task.jpg)

#### Step-by-Step Path (Pattern 1)

| Step | What Happens | Example |
|---|---|---|
| **Step 1: Share Link** | You give your AI a tutorial/workflow video link and say you want a **daily-task skill**. | *"Watch `<link>` and turn it into a daily-task skill."* |
| **Step 2: AI Watches** | The AI inspects both the **screen** (commands, clicks, code, formulas, shortcuts, settings) and the **narration** (rules, tips, mistakes to avoid). | Ignores intros/sponsors; captures the real steps. |
| **Step 3: Saves `SKILL.md`** | The AI writes a clean, step-by-step skill file (with clear triggers, templates, and a verification checklist) into your agent's skills folder. | Saves `weekly-report-builder/SKILL.md`. |
| **Step 4: Daily Reuse** | Days or weeks later, you simply ask for that task in normal English. Your AI automatically finds and follows the saved skill! | *"Build this week's report from my notes."* |

> **See a real example generated by Pattern 1:** [`examples/daily-task-example/SKILL.md`](examples/daily-task-example/SKILL.md)

---

### Pattern 2: Video-Style Skill (Sample Video → Style DNA → New Videos)

Use Pattern 2 whenever you see a **cool reel, YouTube Short, product promo, ad, or motion-graphics video** and want your AI to copy its **effects, animations, transitions, captions, pacing, and sound style** whenever you ask it to make a new video later.

![Pattern 2: Video-Style Skill Flow](assets/pattern-2-video-style.jpg)

#### Step-by-Step Path (Pattern 2)

| Step | What Happens | What Gets Extracted |
|---|---|---|
| **Step 1: Sample Video** | You give your AI a sample video link (or `.mp4` file) and ask it to save the video's style as a **video-style skill**. | YouTube Short, TikTok/Reel `.mp4`, promo video, etc. |
| **Step 2: Extract Style DNA** | The AI watches like a Creative Director & Motion Designer and breaks down **8 exact ingredients** (separating the *style* from the original *topic*). | 1. **Color Grade & Lighting** (palette hex codes, contrast, glow)<br>2. **Camera & Framing** (push-ins, whip-pans, speed ramps)<br>3. **Pacing & Beat Map** (hook timing, cut speed in seconds)<br>4. **Transitions** (zoom-throughs, beat cuts, wipes, match cuts)<br>5. **Animations & Easing** (spring pop-ins, UI cards, slide curves)<br>6. **Visual Effects (VFX)** (bloom, motion blur, glitch, particles, masks)<br>7. **Typography & Captions** (font style, word-by-word highlight, placement)<br>8. **Audio & Sound Sync** (music vibe/BPM, whooshes, pops, risers) |
| **Step 3: Save Style Skill** | The AI saves a `video-style-<name>/SKILL.md` blueprint (plus an optional 3-second reference clip if a local file was available). | Saves `video-style-neon-kinetic-reel/SKILL.md`. |
| **Step 4: Create New Video** | Later, you ask your AI to create a brand-new video on **any topic** in that saved style. The AI applies the exact same effects, animations, captions, and pacing! | *"Make a 10s promo for my coffee app using the neon-kinetic-reel style."* |

#### How Your AI Builds the New Video in Step 4

Every Pattern 2 style skill includes **three ready-to-use creation paths**, so your AI picks the best one for the job:

1. **AI Video Generation** (e.g., Gemini Omni Flash / `gemini-api video`): Uses the style's timestamped shot template (`[0-3s]`, `[3-6s]`, ...) and optionally passes a trimmed 3-second sample clip (`--video-reference`) so the model mirrors the camera motion and look.
2. **Programmatic Motion Graphics** (Remotion, HTML/CSS/Canvas, FFmpeg, or Manim): Best when the sample relies on sharp UI cards, kinetic word-by-word captions, clean easing curves, and exact transitions.
3. **Hybrid Pipeline**: Generates cinematic clips with AI video, then composites exact transitions, color grade, captions, and synced whoosh/pop sound effects with `ffmpeg` or Remotion.

> **See a real example generated by Pattern 2:** [`examples/video-style-example/SKILL.md`](examples/video-style-example/SKILL.md)

---

### How You Actually Talk to Your AI Agent

Here is what both patterns look like in real conversation — first teaching the AI once, then reusing the saved skill effortlessly later:

![Side-by-side chat walkthrough demo](assets/chat-walkthrough-demo.jpg)

> **Tip — Want Both Patterns from One Video?**
> Just tell your AI: *"Watch `<link>` and save BOTH a daily-task skill for what it teaches AND a video-style skill for its visual effects and animations."*

---

## Step-by-Step Setup for Every AI Agent

Every major AI agent uses the same simple folder pattern — a folder named `video-to-skill/` containing `SKILL.md`, `references/`, and `scripts/`. Only the destination folder path changes per agent:

![One Skill Folder Works With Every AI Agent](assets/multi-agent-setup.jpg)

### Quick Start (1 Command for Any Agent)

First, download this repo to your computer:

```bash
git clone https://github.com/danny19862025/video-to-skill.git
cd video-to-skill
chmod +x install.sh
```

Then run the command for your AI agent:

```bash
./install.sh antigravity   # Google Antigravity (global)
./install.sh claude        # Claude Code (global)
./install.sh codex         # OpenAI Codex (global)
./install.sh workspace     # Current project (.agents/skills/) — shared with team
./install.sh cursor        # Current project (.cursor/rules/ + .agents/skills/)
./install.sh all           # Install globally for Antigravity + Claude Code + Codex
```

Prefer to set it up manually? Follow the exact plain-English steps for your agent below.

---

### 1. Google Antigravity (AGY)

**Global install (works across ALL your projects):**

1. Copy the `skills/video-to-skill` folder into `~/.gemini/config/skills/`:
   ```bash
   mkdir -p ~/.gemini/config/skills
   cp -R skills/video-to-skill ~/.gemini/config/skills/video-to-skill
   ```
2. *(Optional — per-project install instead)* Copy it into your repo's `.agents/skills/video-to-skill/` so your whole team gets it automatically.
3. Open a new Antigravity chat and paste a video link:
   > *"Use `video-to-skill` to watch `<video-link>` and save a daily-task skill."*

> **How Antigravity saves new skills:** Antigravity has a built-in `save_skill` tool, so any new daily-task or video-style skill it learns from a video is saved straight into your personal skills library automatically!

---

### 2. Claude Code (Anthropic)

**Global install (works in every terminal session):**

1. Copy `skills/video-to-skill` into `~/.claude/skills/`:
   ```bash
   mkdir -p ~/.claude/skills
   cp -R skills/video-to-skill ~/.claude/skills/video-to-skill
   ```
2. *(Optional — project-only install)* Copy into `.claude/skills/video-to-skill/` inside your project folder.
3. Start `claude` in your terminal and ask:
   > *"Watch `<video-link>` using the video-to-skill skill and save its effects and animations as a reusable video-style skill in `~/.claude/skills/`."*

**Using Claude Desktop or Claude Web?**
- Upload `skills/video-to-skill/SKILL.md` (and the two files in `references/`) to a Claude **Project's Knowledge**, or paste `SKILL.md` into your Project Instructions.

---

### 3. OpenAI Codex

**Global install (works across all repos):**

1. Copy `skills/video-to-skill` into `~/.codex/skills/`:
   ```bash
   mkdir -p ~/.codex/skills
   cp -R skills/video-to-skill ~/.codex/skills/video-to-skill
   ```
2. *(Recommended for team repos)* Also place it at `.agents/skills/video-to-skill/` in your project root (Codex automatically discovers `.agents/skills/`).
3. *(Optional)* Add a 1-line note in your `AGENTS.md`:
   ```markdown
   - When the user shares a video link to learn from or copy its style, follow `.agents/skills/video-to-skill/SKILL.md`.
   ```
4. Start Codex and type:
   > *"Use video-to-skill on `<video-link>` and save a daily-task skill under `.agents/skills/`."*

---

### 4. Cursor, Windsurf & Other AI Agents

**For Cursor:**

1. Run `./install.sh cursor` inside your project folder (this creates `.cursor/rules/video-to-skill.mdc` and copies the templates/scripts into `.agents/skills/video-to-skill/`).
2. In Cursor Chat/Agent mode, type `@video-to-skill` along with your video link or local `.mp4` path.

**For Windsurf, GitHub Copilot, Aider, Cline, or any custom AI agent:**

1. Copy `skills/video-to-skill/` into `.agents/skills/video-to-skill/` in your workspace.
2. Add this line to your agent's instruction file (`AGENTS.md`, `.windsurfrules`, `.github/copilot-instructions.md`, etc.):
   ```markdown
   When given a video link or file to turn into a reusable skill or video style template, read and follow `.agents/skills/video-to-skill/SKILL.md`.
   ```

---

## How the AI Watches Your Video (YouTube, Drive, or MP4)

An AI agent needs to actually **see the frames and hear the audio** (especially for Pattern 2 effects and animations). Depending on where your video lives, pick the row that matches:

| Video Source | Best Method | Setup Needed |
|---|---|---|
| **YouTube URL** (recommended) | **Gemini API CLI** (`gemini-api analyze -i "<URL>"`) — watches YouTube video + audio directly with no download and no YouTube bot-check wall | Install [`gemini-api`](https://github.com/google-gemini/gemini-api-cli) and set `GEMINI_API_KEY` |
| **Local `.mp4` / `.mov` file** | **Direct multimodal viewing + helper script** (`extract_video_samples.py`) — works offline with zero API keys | Optional: `ffmpeg` (`brew install ffmpeg` on Mac / `sudo apt install ffmpeg` on Linux) |
| **Google Drive link** | Download via `gdrive` CLI (or download the `.mp4` manually) and inspect locally | Connected Google Drive or downloaded `.mp4` |
| **YouTube without an API key, playlists, or a direct video URL** | `acquire_video.py` downloads the video and captions, then the analyzer runs locally | `yt-dlp` + `ffmpeg`; YouTube also needs [Deno 2.3+ or Node.js 22+](https://github.com/yt-dlp/yt-dlp/wiki/EJS) |

### Optional: Install Helper Tools (One-Time Setup)

If you want your AI agent to inspect local videos frame-by-frame and cut 3-second reference clips automatically:

```bash
# macOS (Homebrew)
brew install ffmpeg yt-dlp deno

# Ubuntu / Debian Linux
sudo apt-get update && sudo apt-get install -y ffmpeg
pip install "yt-dlp[default]"

# Windows (PowerShell)
winget install Gyan.FFmpeg DenoLand.Deno
pip install "yt-dlp[default]"

# Optional: transcribe videos that have no captions, on your own machine
pip install faster-whisper

# Optional: Gemini API CLI (for direct YouTube watching + AI video generation)
curl -fsSL https://raw.githubusercontent.com/google-gemini/gemini-api-cli/main/scripts/install.sh | bash
export GEMINI_API_KEY="your-gemini-api-key"
```

### Using the Included Scripts

The skill includes four Python helpers that need no extra Python packages (on Windows, type `python` instead of `python3`):
- [`skills/video-to-skill/scripts/acquire_video.py`](skills/video-to-skill/scripts/acquire_video.py) — downloads videos, playlists, and captions with `yt-dlp`, logs every item in `sources.md`, and picks up where it left off when re-run.
- [`skills/video-to-skill/scripts/extract_video_samples.py`](skills/video-to-skill/scripts/extract_video_samples.py) — extracts metadata, chapters, scene-cut timestamps, a time-labeled `contact_sheet.jpg`, targeted `--dense-window` frames, optional OCR, and a clean 3-second reference clip.
- [`skills/video-to-skill/scripts/build_timeline.py`](skills/video-to-skill/scripts/build_timeline.py) — merges captions, chapters, scene cuts, frames, and OCR into one `timeline.md`, so every step in a skill can cite its moment in the video.
- [`skills/video-to-skill/scripts/validate_skill.py`](skills/video-to-skill/scripts/validate_skill.py) — validates structure, [Agent Skills](https://agentskills.io/specification) limits, missing files, safety, and collision protection (never silently overwrites an existing different Skill) before install.

```bash
# Stage 01: download a video or playlist with captions (add --list to preview a playlist)
python3 skills/video-to-skill/scripts/acquire_video.py "<VIDEO_LINK>" --out-dir ./video_work

# Stage 02: contact sheet + chapters + scene cuts + 3s reference clip
python3 skills/video-to-skill/scripts/extract_video_samples.py my-sample.mp4 \
  --out-dir ./video_analysis --keyframes 12 --contact-sheet --ocr --clip-start 0 --clip-duration 3

# Stage 02 (follow-up): pull denser frames only in busy windows
python3 skills/video-to-skill/scripts/extract_video_samples.py my-sample.mp4 \
  --out-dir ./video_analysis --dense-window 14:22 --dense-fps 2

# Stage 02 (align): one timeline of speech, chapters, cuts, and frames
python3 skills/video-to-skill/scripts/build_timeline.py ./video_analysis --captions my-sample.en.vtt

# Stage 05: validate structure, safety, and non-overwrite collisions before install
python3 skills/video-to-skill/scripts/validate_skill.py ./draft-skill \
  --target-dir ~/.gemini/config/skills
```

---

## Copy-Paste Prompt Cheat Sheet

Save these plain-English prompts and paste them into any AI agent after installing the skill:

### Learn a Daily-Task Skill (Pattern 1)
> *"Watch this video `<VIDEO_LINK>` and turn what it teaches into a reusable daily-task skill so you can use it automatically whenever I ask for this task."*

### Learn a Video Style, Effects & Animations (Pattern 2)
> *"Watch this sample video `<VIDEO_LINK>` and save its effects, animations, transitions, captions, color grade, and pacing as a reusable video-style skill."*

### Learn Both From One Video
> *"Watch `<VIDEO_LINK>` and create BOTH: (1) a daily-task skill for the workflow it teaches, and (2) a video-style skill for its visual effects and animations."*

### Learn From a Playlist
> *"List the videos in this playlist `<PLAYLIST_LINK>`, then turn the first 5 into focused daily-task skills."*

### Use a Saved Daily-Task Skill Later
> *"Do `<your task>` using the skill you learned for `<topic>`."*
*(In most agents, you don't even have to mention the skill name — the agent activates it automatically!)*

### Create a New Video Using a Saved Style Skill Later
> *"Create a 15-second vertical video about `<YOUR NEW TOPIC>` using the `video-style-<name>` skill — match its effects, transitions, animations, captions, and pacing."*

### Update an Existing Skill With a Better Video
> *"Watch `<NEW_VIDEO_LINK>` and update my existing `<skill-name>` skill with any better techniques or effects shown here."*

---

## Ready-to-Use Example Skills & Prompts

Want to see real critic-reviewed, `validate_skill.py`-verified skills generated by this pipeline — or install them right away? Browse [`examples/README.md`](examples/README.md) or copy any folder into your agent's skills directory (for example, `cp -R examples/<skill-name> ~/.gemini/config/skills/` or `~/.claude/skills/`):

### Video-Style Skills (Pattern 2 — with Bundled 3s Motion Clips & Keyframes)

| Skill | Visual Style & Audio DNA | Copy-Paste Example Prompt |
|---|---|---|
| [`video-style-obsidian-amber-explainer`](examples/video-style-obsidian-amber-explainer/SKILL.md) | `16:9` `60fps` dark-obsidian (`#06070A`) & warm-amber (`#E0A64D`) kinetic UI explainer; pixel-mosaic amber chapter wipes, shockwave ring reveal, 5-stage top stepper, live-typed terminal, 120 BPM instrumental synth-pop + UI SFX (no voiceover) | *"Create a 30-second product launch video for my CLI app in the `video-style-obsidian-amber-explainer` style with an amber shockwave reveal, pixel-mosaic chapter wipe, and live-typed terminal demo."* |
| [`video-style-voxel-brick-ui-reel`](examples/video-style-voxel-brick-ui-reel/SKILL.md) | `9:16` vertical 3D studded LEGO-style voxel-brick UI diorama across 4 chapter palettes (crimson, terracotta, cobalt, emerald); 3D brick-shatter swarm transitions, dual-layer headlines + captions, seamless loop, ~225–240 WPM VO + synth-arpeggio underscore | *"Create a 45-second vertical tech Reel explaining my app in the `video-style-voxel-brick-ui-reel` style with 3D studded-brick frames, voxel-swarm shatter transitions, and a seamless loop ending."* |
| [`video-style-neon-lime-avatar-explainer`](examples/video-style-neon-lime-avatar-explainer/SKILL.md) | `9:16` vertical dark-carbon grid (`#0B0A0F`) & electric acid-lime (`#CEF842`) tech HUD with bottom-anchored animated cartoon host, glowing hexagonal honeycomb diagrams, Figma-style 2-dot selection-box captions, zero-music VO + crisp UI/sci-fi SFX | *"Create a 45-second vertical AI workflow Reel for my tool in the `video-style-neon-lime-avatar-explainer` style with a glowing acid-lime hexagonal honeycomb, 2-dot selection-box captions, and zero-music VO + UI SFX."* |
| [`video-style-3d-desk-diorama-reel`](examples/video-style-3d-desk-diorama-reel/SKILL.md) | `9:16` vertical warm-lit 3D desk diorama (`#392A23` / `#443759` glow) framed by `#121212` grid bands, upper-frame periwinkle (`#5083D6`) 2-dot selection-box captions, expressive bottom cartoon host, physical comedy props, ~96–105 BPM funk groove + foley SFX | *"Create a 45-second vertical app review Reel in the `video-style-3d-desk-diorama-reel` style — open with a warm desk dolly push, use upper-frame periwinkle 2-dot selection-box captions above the diorama, add a playful physical desk prop, and pair with a punchy funk groove."* |
| [`video-style-editorial-graph-paper-reel`](examples/video-style-editorial-graph-paper-reel/SKILL.md) | `9:16` vertical light-mode warm cream graph paper (`#F2EEE4`) with debossed scrolling numerals, glossy 3D clay racing bars & Sankey ribbons (`#CA4D1C`, `#DA8322`, `#CB2D74`, `#449D95`, `#1B1C1E`), persistent 14-day timeline scrubber, split-flap odometers, pill-badged black editorial captions, and zero-music VO + tactile physical foley SFX | *"Create a 45-second vertical growth-metrics Reel in the `video-style-editorial-graph-paper-reel` style — race glossy 3D terracotta and charcoal clay bars across warm cream graph paper, roll a mechanical split-flap odometer to my milestone number, finish with glossy 3D Sankey ribbons, and use zero-music VO + mechanical foley."* |
| [`video-style-dark-light-benchmark-reel`](examples/video-style-dark-light-benchmark-reel/SKILL.md) | `9:16` vertical avatar-free dual-mode software benchmark flipping sharply between obsidian-ember dark mode (`#0A090E` / `#FC691D`) for split-screen stopwatch races, ember particle bursts, and encrypted LAN beams, and ice-white light mode (`#E3F1FD`) for code/hardware deep-dives & clean UX demos — paired with adaptive `#3B83E7` 2-dot captions and zero-music VO + mechanical/digital foley SFX | *"Create a 60-second vertical software launch Reel in the `video-style-dark-light-benchmark-reel` style — open with a dark-mode split-screen stopwatch speed race and ember particle burst, flip into crisp ice-white light mode for a front-on code & CPU/RAM breakdown, and use adaptive blue 2-dot captions with zero-music foley SFX."* |
| [`video-style-glass-stack-blueprint-reel`](examples/video-style-glass-stack-blueprint-reel/SKILL.md) | `9:16` vertical dual-world explainer morphing between an obsidian smoked-glass 3D architectural stack (`#101010`, copper glow `#CB866F`, `$0.00` rim counters, mini-CRTs, brushed-gold `#CCA15A` analog VU meter) and crisp white CAD drafting blueprints (`#F9F9F9` + `#B84446` red-ink circles/stamps) — anchored by a bottom cartoon host, `#4679E1` 2-dot captions, and upbeat electronic synth underscore + mechanical SFX | *"Create a 60-second vertical developer-tool Reel in the `video-style-glass-stack-blueprint-reel` style — open on an obsidian smoked-glass 3D architectural stack, flip to a white CAD blueprint with red-ink stamps for honest caveats, morph back with a rolling `$0.00` counter and brushed-gold analog VU meter, and pair with an upbeat electronic underscore."* |
| [`video-style-clay-pixel-hardware-reel`](examples/video-style-clay-pixel-hardware-reel/SKILL.md) | `9:16` vertical host-free explainer built from glossy terracotta clay (`#BA674D`) and charcoal toy hardware on alternating dark (`#211D19`) and cream (`#F1EDE7`) stages, with stepped pixel-skyline wipes, exploding block walls, rolling counters, gauges, a step-tracker panel, word-by-word gradient captions, and foley SFX with no music bed | *"Create a 50-second vertical AI-tool explainer Reel in the `video-style-clay-pixel-hardware-reel` style — open on a dark stage with a clay toy PC and a $0 stamp, wipe through a stepped pixel skyline to a cream stage, crack a clay block into a wall of tiny cubes with a rolling counter, finish on a speed gauge with WITHOUT / WITH race bars, and use word-by-word terracotta captions, foley SFX, and no host, face, or avatar."* |
| [`video-style-lamplit-gadget-swap-reel`](examples/video-style-lamplit-gadget-swap-reel/SKILL.md) | `9:16` vertical face-free gadget explainer on a lamplit dark-wood desk at night, where one glossy black 3D device changes ring color to tell the story (blue `#2DCFF9` before, orange `#F9732F` after, green yes, red no), with spark-burst core swaps, lightning links, a glass dome, numbered step slabs, whip-pans, selection-box captions, and foley SFX with no music bed | *"Create a 40-second vertical gadget explainer Reel in the `video-style-lamplit-gadget-swap-reel` style — open on a night desk with an amber lamp and city bokeh, pop the lid off a glossy black device in sparks, swap its glowing blue core for an orange one, whip-pan to a glass dome dropping over the old service, stack numbered step slabs with the hard step in yellow, show what works with green and red light rings, and use word-by-word captions with a blue selection box on the key word, foley SFX, and no host, face, emoji, or avatar."* |
| [`video-style-cartridge-countdown-reel`](examples/video-style-cartridge-countdown-reel/SKILL.md) | `9:16` vertical face-free ranked-list Reel where every item is a chunky 3D game cartridge plugged into one terracotta console (`#BB664C`) on a sky-blue stage (`#95D7E5` to `#3691AC`), with slot slams, stamped metal seals, rolling counters, a cloned-cartridge field, labels that turn into physical demos, a hidden number one, selection-box captions, and foley SFX with no music bed | *"Create a 45-second vertical top-five countdown Reel in the `video-style-cartridge-countdown-reel` style — open on a sky-blue stage with five chunky game cartridges slamming into a terracotta console, stamp a metal seal on each one, keep number one hidden behind a WAIT FOR IT plate, flip each cartridge to camera with a rolling counter, turn its label into a physical demo of what the item does, reveal number one last, and use dark word-by-word captions with a blue selection box on the key word, foley SFX, and no host, face, face emoji, emoji row, or avatar."* |
| [`video-style-emerald-pixel-saas-reel`](examples/video-style-emerald-pixel-saas-reel/SKILL.md) | `9:16` vertical avatar-free SaaS launch alternating between light-neutral (`#F5F5F5`) and dark slate-charcoal (`#2E2D32`) stages energized by electric mint-emerald (`#1ED2AC` / `#3BD2B2`) glows, cascading square pixel-block mosaic wipes, dithered corner pixels, oversized emerald-keyword headlines, radial EASY/HARD gauges, and upbeat pop-electronic music + rapid-fire VO | *"Create a 45-second vertical SaaS launch Reel in the `video-style-emerald-pixel-saas-reel` style — open on a `#F5F5F5` integration card with emerald connector nodes, transition via a cascading square pixel-block mosaic wipe into dark `#2E2D32` UI cards with radial EASY/HARD gauges, and pair with an upbeat pop-electronic groove."* |
| [`video-style-night-tower-cutaway-reel`](examples/video-style-night-tower-cutaway-reel/SKILL.md) | `9:16` vertical face-free explainer Reel where the subject becomes one illustrated office tower on a near-black night street (`#12151A`), with floor-by-floor building, labeled side doors, a dollhouse cutaway, a scan line and counters, warm light (`#F5CA6F`) climbing the stairs to a gold key, white source cards with highlighted quotes, a white daylight switch, selection-box captions, and foley SFX with no music bed | *"Create a 45-second vertical explainer Reel in the `video-style-night-tower-cutaway-reel` style about how a home Wi-Fi network stays safe — build one office tower floor by floor on a near-black night street, slide past a bright front door and three labeled side doors, open the facade into a cutaway with a scan line and rolling counter, send warm light up the stairs to a gold key on the top floor, light every room at once, show one white source card with a highlighted quote, switch to a white daylight tower for what to do next, and use white word-by-word captions with a blue selection box on the key word, foley SFX, and no host, face, face emoji, emoji row, profile photo, or avatar."* |
| [`video-style-noir-amber-cloud-reel`](examples/video-style-noir-amber-cloud-reel/SKILL.md) | `9:16` vertical all-dark noir-amber cloud cinema (`#0A0C0C` obsidian canvas, molten-amber `#E7A955` portal flares, burnt-amber `#E2672D` 2-dot selection-box captions, isometric dark-glass OS stack, vignetted photoreal server/fiber/NASA Earth backdrops, perspective-tilted `#329852` HTTP 200 logs, `#C5213E` outage-rollback pulse, zero avatar, upbeat synth underscore + mechanical SFX) | *"Create a 35-second vertical cloud-platform launch Reel in the `video-style-noir-amber-cloud-reel` style — split two legacy dashboards along a glowing molten-amber portal, stack 4 isometric dark-glass OS layers over dark server racks, show a glowing night-Earth globe feeding a tilted HTTP 200 log, and use burnt-amber 2-dot captions with zero avatar."* |
| [`video-style-gold-tile-globe-reel`](examples/video-style-gold-tile-globe-reel/SKILL.md) | `9:16` vertical dark stage (`#09090F`) with a 3D globe of slate name-plate tiles, gold (`#FFBD33`) search beams, gold-rimmed hero cards, tilted results list with scan line, giant milestone counter, blue (`#4782CF`) 2-dot captions, gold globe payoff, zero avatar, voice-led with no music bed | *"Create a 40-second vertical Reel about my recipe app in the `video-style-gold-tile-globe-reel` style — a dark globe tiled with recipe names, a gold beam that finds one dish, a tilted results list with a gold scan line, a counter crossing a milestone, and the whole globe turning gold at the end."* |
| [`video-style-3d-mascot-team-reel`](examples/video-style-3d-mascot-team-reel/SKILL.md) | `9:16` vertical black studio (`#030303`) with glossy toy-like 3D block mascots on numbered podiums, one accent color per role (orange, blue, purple), giant 3D numbers, job-title nameplates, chunky props, mirror floor, blue 2-dot captions, seamless loop (sound not analyzed) | *"Create a 30-second vertical Reel in the `video-style-3d-mascot-team-reel` style that introduces my online shop as a team of three original 3D block mascots — a packer, a support agent, and a delivery driver — each with a giant number, one accent color, a prop, and a job-title nameplate."* |
| [`video-style-agent-swarm-timeline-intro`](examples/video-style-agent-swarm-timeline-intro/SKILL.md) | `9:16` vertical product intro on a laptop in a warm amber room, where labelled agent cursors fill an empty dark editing timeline (`#1D1E23`) as a live counter climbs, then collapse, flash white, and burst through neon right-angle paths into a full-screen one-take product film with a typed search bar, a 3D city dive, a rainbow arrival wave, and a looping logo card | *"Create a 25-second vertical product intro for [my product] in the `video-style-agent-swarm-timeline-intro` style — open on a laptop showing an empty editing timeline, let named agent cursors throw clips into it while a live counter climbs, collapse the swarm into one point, use one white flash and a neon path burst, then play the finished film full screen: a search bar that types itself, a dive into a 3D world, a rainbow arrival wave, and my logo looping back to the first frame. Use my own branding, and no face, face emoji, or avatar."* |
| [`video-style-swarm-intro-step-guide`](examples/video-style-swarm-intro-step-guide/SKILL.md) | `16:9` YouTube product video on a near-black stage with soft green and blue light: a 24-second agent-swarm intro, then an animated step-by-step guide with a progress bar for every step, redrawn app windows, a typing terminal, an animated cursor, glow rings and two-line captions over music, no voiceover. Bundles the working HTML canvas and Three.js generator | *"Create a 5-minute 16:9 YouTube guide for [my product] in the `video-style-swarm-intro-step-guide` style — open with the agent-swarm intro using my own logo, then walk through every real step from my README with redrawn windows, a typing terminal, a warning before each risky click, and an end card. Include the thumbnail, chapters and description. No face, face emoji, or avatar."* |
| [`video-style-ember-logo-setup-guide`](examples/video-style-ember-logo-setup-guide/SKILL.md) | `16:9` YouTube product video in a dark warm studio: your own logo as a 3D silver device floats apart in a cloud of coral embers, pulls them into its chip while a pill counter drops, and snaps shut, then up to five numbered steps with 3D props and real app recordings in a silver monitor, big captions and music, no voiceover. Bundles the working Three.js, Canvas and FFmpeg generator | *"Create a 3-minute 16:9 YouTube video for [my product] in the `video-style-ember-logo-setup-guide` style — open on my own 3D logo floating apart in glowing coral embers, pull them into the chip while the counter drops from the old size to the new one, snap it shut, then show five numbered setup steps with real recordings of my app. Include the thumbnail, chapters and description. No face, face emoji, or avatar."* |
| [`video-style-lime-prize-wheel-countdown-reel`](examples/video-style-lime-prize-wheel-countdown-reel/SKILL.md) | `9:16` vertical face-free ranked-list Reel on a near-black stage (`#0C0B12`) with acid-lime glow (`#CDF845`), opening on a 3-second spinning prize wheel of mystery cartridges whose counts flip up while names stay hidden, then a sunburst on number one, a card staircase from a handheld console, a themed set per rank, and lime selection-box captions | *"Create a 40-second vertical top-five Reel about [my topic] in the `video-style-lime-prize-wheel-countdown-reel` style — zoom out from one mystery card to a spinning prize wheel, change the hub with each spoken word, flip the cards to show verified numbers while names stay ???, stop on number one with a lime sunburst, slide the cards out of a handheld console, then count down from five with a themed set for each item and lime selection-box captions. No host, face, animal face, face emoji, or avatar."* |
| [`video-style-exploded-desk-rig-reel`](examples/video-style-exploded-desk-rig-reel/SKILL.md) | `9:16` vertical face-free 3D explainer Reel in signal red (`#D35532`), black, and cream, where a coral light sheet scans one machine on a desk plinth and its parts slide out with labels, claims become physical devices (gauge rack, split-flap counter, key wall, lamp board), pixel-block dissolves alternate cream (`#F1F1EA`) and dark (`#1D1D16`) stages, and big top captions use coral key words | *"Create a 40-second vertical explainer about [my topic] in the `video-style-exploded-desk-rig-reel` style — start on one 3D machine on a desk stand, sweep a coral light sheet across it, slide its parts out with short labels, then show each claim as a physical device such as a gauge rack, a split-flap counter, or a wall of keys. Alternate cream and dark stages with a pixel-block dissolve, keep to red, black, and cream, and use big top captions with coral key words. Verified numbers only, and no host, face, mascot face, face emoji, or avatar."* |
| [`video-style-yellow-bar-ranking-reel`](examples/video-style-yellow-bar-ranking-reel/SKILL.md) | `9:16` vertical face-free ranked-list Reel in flat light-paper UI (`#F4F4EC`) where glossy black pill bars grow beside one yellow winner, a tilted badge rolls to the total, and each item gets a white card with a thin count-up number, mini bars, and a working UI demo, with blurred card handoffs and yellow highlighter captions | *"Create a 45-second vertical ranking Reel in the `video-style-yellow-bar-ranking-reel` style — open on warm off-white grid paper with nine glossy black pill bars growing one by one, the winner in yellow, and a tilted badge rolling up to the total, then give each item one white detail card with a numbered progress strip, a thin oversized count-up number, seven mini bars, and a small UI demo that acts out its benefit, blur each card upward into the next, use bold word-by-word captions with a yellow highlighter on key words, show the source and date of every number, and use no host, portrait icon, avatar, or face emoji."* |
| [`video-style-violet-transit-line-reel`](examples/video-style-violet-transit-line-reel/SKILL.md) | `9:16` vertical face-free SaaS explainer built on a metro map, where a glowing violet line carries riders into a phone and each tip is a numbered station, with a split-flap arrivals board, route bar, running counter, hard switches between lavender (`#ECECFC`) and midnight indigo (`#1C143C`), zoomed web pages with selection boxes, and 3D weekday bars | *"Create a 45-second vertical Reel in the `video-style-violet-transit-line-reel` style about five places to find first users for my app — open on a midnight indigo stage with a split-flap arrivals board spelling the promise and small faceless riders gliding along glowing violet rails into a phone that fills with notifications, cut to a pale lavender stage for the problem, draw a station map with five stops and a dashed last one, move a route bar and user counter forward at every stop, zoom real pages to one phrase with a violet selection box, use top captions that fade to gray once spoken with key phrases in violet, label example numbers as examples, and use no host, face emoji, or avatar."* |
| [`video-style-spark-blueprint-laptop-reel`](examples/video-style-spark-blueprint-laptop-reel/SKILL.md) | `9:16` vertical face-free Reel of a laptop on a dark lamplit desk whose screen plays a `16:9` navy blueprint film (`#121E36`), where one orange spark draws grids and diagrams, words heat from outline to orange to ice white, prompts type over a perspective floor, and orange slams and white paper forms light up the room | *"Create a 60-second Reel in the `video-style-spark-blueprint-laptop-reel` style — first make a 16:9 film on a navy blueprint grid where one glowing orange spark draws the axes, diagrams, and titles, every spoken word goes from faint outline to hot orange to glowing ice white, a prompt types itself over a 3D perspective floor, code builds a live preview beside it, one orange full-screen word slam lands the main point, and one white paper form crosses out the old process in red pen, then place that film on a laptop screen on a dark lamplit desk in 9:16 with a short question fixed at the top, and use no host, face, borrowed logos, or branded items."* |
| [`video-style-keycap-transform-breakout-reel`](examples/video-style-keycap-transform-breakout-reel/SKILL.md) | `9:16` vertical wordless 3D Reel at keyboard scale where one red keycap unfolds part by part into a car amid sparks and blue lightning, then smashes through the laptop screen into a sunset desert, with one continuous low orbiting camera, warm lamp against cold blue light, a cell-shaped glass shatter as the scene change, and a calm hero stop | *"Create a 25-second wordless vertical 3D Reel in the `video-style-keycap-transform-breakout-reel` style in Blender — start with a spark racing across a black laptop keyboard and a lightning strike that cracks the desk, raise one red keycap on tiny mechanical legs, unfold it into a black frame and then lock on wheels, panels, doors, and lights with sparks as one low camera circles the hero, hold a quiet beat, charge at the glowing screen with blue exhaust, shatter it into cell-shaped shards with daylight behind, swing around the hero as it lands on a desert road, and finish on a calm low front view, using an original unbadged model and no mascot, driver, face, captions, or voiceover."* |
| [`video-style-ember-hardware-steps-reel`](examples/video-style-ember-hardware-steps-reel/SKILL.md) | `9:16` vertical face-free setup-guide Reel in a warm near-black studio (`#060606`) where glowing coral embers (`#DE725A`) stand for data and collapse into one silver device, then numbered steps play out on realistic hardware that opens, fills, and plugs in, with a split-flap board and coral-box captions | *"Create a 45-second vertical setup-guide Reel in the `video-style-ember-hardware-steps-reel` style — open on a realistic silver device floating apart inside a round cloud of glowing coral embers, pull every ember into its chip while a coral pill counter drops from the old size to the new one, snap it shut, then show up to five numbered steps with a fixed step header, a big headline and a plain one-line explanation, and a real part that opens, fills, or plugs in for each step, push the camera into the monitor for commands, explain why it works on a split-flap board, end with a checklist of all steps, use short captions with a coral box on the spoken word, and use no host, avatar, or face emoji."* |
| [`video-style-retro-tv-freefall-reel`](examples/video-style-retro-tv-freefall-reel/SKILL.md) | `9:16` vertical face-free hype trailer in glossy retro 3D where 1970s televisions fall through a blue sky (`#367EAE`) with one glowing word each and stack into a sentence, then the camera dives through a neon gate highway, a red-curtain film stage, a screen tunnel, and a marquee shelf that spells the keyword | *"Create a 12-second vertical hype trailer in the `video-style-retro-tv-freefall-reel` style — drop chunky 1970s televisions through a blue sky one at a time with one glowing word on each screen, pull back so they stack into my full claim, dive into the last screen onto a neon highway where the camera flies through gate signs showing up to three wrong guesses until a sign flips to a red NOPE, split a TV open around glowing wires, show three features on props that match their word, land the keyword letters on a marquee shelf, use no separate captions, keep flashing gentle, and use no host, face, or company logo."* |
| [`video-style-zipper-folder-scale-reel`](examples/video-style-zipper-folder-scale-reel/SKILL.md) | `9:16` vertical face-free curiosity-story Reel on a flat near-black stage (`#111111`) where a puffy yellow zipper folder (`#F6C64E`) bursts into a mountain of its contents while a white counter climbs through its units, followed by nested container zooms, simple paper metaphors, and thin blue selection-box captions | *"Create a 60-second vertical curiosity-story Reel in the `video-style-zipper-folder-scale-reel` style — open on a puffy yellow 3D folder on a plain near-black stage as its metal zipper slides down and the contents press out, burst it toward the lens, drop the camera back to a mountain of items with the tiny folder in front while a big white counter climbs through its units, then explain the topic with one picture per sentence using nested zooms, sticky notes, paper stacks, and thousands of lines meeting at one point, bring the folder back between chapters, use small gray and white captions with a thin blue box on key words, check every number and date, and use no host, creature with eyes, or face emoji."* |
| [`video-style-cobalt-key-flythrough-reel`](examples/video-style-cobalt-key-flythrough-reel/SKILL.md) | `9:16` vertical face-free macro product film in black space where one cobalt-blue key leads the eye as a press blows a keyboard apart, a labelled cutaway opens, and the camera flies through a gold spring, then one setting recolors every shot to mint (`#1EDEA2`) with a before and after split | *"Create a 30-second vertical product film in the `video-style-cobalt-key-flythrough-reel` style — open on an extreme close-up of one cobalt-blue part being pressed, spark at the touch point and blow the whole product apart in black space, chase the blue part until it opens into a vertical line of labelled inner pieces, slow down and then fly through the middle of a gold spring or other opening, come out in blue sparks above the full product as every piece falls back into place, show three storyboard cards that all change from cobalt to mint at once, finish on a before and after split screen, use light rounded captions with a thin blue box on key words, and use no host, avatar, face emoji, or swearing."* |
| [`video-style-spark-blueprint-film`](examples/video-style-spark-blueprint-film/SKILL.md) | `16:9` YouTube product film on a navy blueprint grid (`#121E36`) where one orange spark (`#FF6A2B`) draws every diagram and title, spoken words go from outline to orange to ice white, a prompt types over a 3D floor, settings code drives a live preview, one orange word slam lands the point, a two-second like, subscribe and star beat sits in the middle, and a white form is crossed out in red pen. Bundles the working Canvas, Python and FFmpeg generator with offline voiceover | *"Create a 2 to 3 minute 16:9 YouTube film for [my product] in the `video-style-spark-blueprint-film` style — one glowing orange spark draws the axes, diagrams and titles on a navy blueprint grid, every spoken word goes from faint outline to hot orange to ice white, a prompt types itself over a 3D perspective floor, settings code builds a live preview beside it, one orange full-screen word slam lands the main point, like, subscribe and star take exactly two seconds in the middle, one white paper form crosses out the old process in red pen, and a last page shows every link. Include the thumbnail, chapters and description. No face, face emoji, or avatar."* |
| [`video-style-voice-ribbon-laptop-reel`](examples/video-style-voice-ribbon-laptop-reel/SKILL.md) | `9:16` vertical face-free explainer Reel where sound is a physical waveform ribbon on a dusk laptop desk (`#2B1B18`), white for the original voice and vermilion (`#E3614A`) for the changed one, with a five-language fan-out, camera dives into the screen, a glowing held key, a globe arc to a second desk, a rewinding transcript, italic serif selection-box captions, and foley SFX with no music bed | *"Create a 45-second vertical app explainer Reel in the `video-style-voice-ribbon-laptop-reel` style — open on a dusk desk where a white waveform ribbon carrying one spoken sentence runs over a laptop keyboard, split it into five vermilion ribbons that each change language, dive into the screen for live subtitles, show a finger holding one glowing key, send the ribbon over a night globe to a second desk, finish with a notes window that rewinds to the exact line, and use gray-to-white captions with an italic serif key word in a blue selection box, foley SFX, and no host, face, face emoji, mascot, or avatar."* |
| [`video-style-nebula-token-machines-reel`](examples/video-style-nebula-token-machines-reel/SKILL.md) | `9:16` vertical face-free explainer Reel on a near-black space stage (`#080D14`) with a faint rust nebula, chart grid, and glossy floor, where one glowing purple token (`#9C43DE`) powers a different toy-like 3D machine for every claim, with a radial number crusher, flipping tile walls (`#4576C9`, `#9F4DC3`), a hinged shelf of tiny machines, giant rolling counters, and purple selection-box captions | *"Create a 45-second vertical explainer Reel about my product in the `video-style-nebula-token-machines-reel` style — make the product one glowing purple token with a plain geometric mark, open on a near-black space stage with a glossy floor, crush a big number down in a radial press with a gold gear ring, dive into a wall of gray tiles that flip to blue, white, and purple and pull out to show the whole object recolored, unfold a shelf with one tiny machine per use case, then run each use in its own full-size machine powered by the token, with giant rolling counters, gray-to-white captions with a purple selection box, foley SFX, and no host, face, face emoji, mascot, or avatar."* |
| [`video-style-rainy-neon-street-reel`](examples/video-style-rainy-neon-street-reel/SKILL.md) | `9:16` vertical face-free tool review Reel on one rainy cobblestone street at night (`#0E050B`), with teal (`#4BB7AE`), gold (`#E4B042`), and pink (`#EE4A8E`) neon shops, an invisible glass pane shown by splashing rain, a giant glossy rival ball, a cable-powered screen, a bulb-framed results billboard, a tabletop race track, and two-line captions with a blue selection box | *"Create a 45-second vertical tool review Reel in the `video-style-rainy-neon-street-reel` style — open on a rainy cobblestone street at night where rain splashes off an invisible glass pane in front of a giant glossy ball that stands for the big rival, light the pane up in orange sparks, roll the ball away to reveal teal, gold, and pink neon shops, plug a cable into a standing screen that types the request, fill a light-bulb billboard with the results, slam one shop's shutter down for the failure, settle the speed claim on a tabletop race track, and use two-line captions with a bold current word and a blue selection box, rain and foley SFX, and no host, face, face emoji, or avatar."* |
| [`video-style-desk-radar-cutaway-reel`](examples/video-style-desk-radar-cutaway-reel/SKILL.md) | `9:16` vertical face-free cross-device tech explainer on a warm walnut desk (`#513529`) against a near-black backdrop (`#040306`), pairing a matte-black laptop and dark smartphone with ice-blue concentric radar rings (`#92C2F5`), physical benchmark props (silver analog stopwatch + dated paper tag, holographic disc), a cobalt motherboard & M.2 chip cutaway, blue selection-box captions (`#3A87FE`), and fast voiceover with foley SFX | *"Create a 60-second vertical cross-device tech explainer Reel in the `video-style-desk-radar-cutaway-reel` style — set on a warm walnut desk against a near-black studio backdrop with one matte-black laptop and one dark smartphone, sweep glowing ice-blue radar rings across the desk, push smoothly into the phone and laptop screens to show the live flow, drop a physical silver analog stopwatch with a dated paper source tag and a glowing transfer beam to prove the benchmark, lift the laptop chassis into a cobalt motherboard and M.2 chip cutaway with violet electric arcs, show honest compatibility caveats and a one-click undo switch, and use crisp white word-by-word captions with a blue selection box on the focal keyword, fast voiceover with subtle bed and foley SFX, and no host, corner cartoon avatar, face, face emoji, emoji reaction row, or profile picture."* |
| [`video-style-chip-slot-install-reel`](examples/video-style-chip-slot-install-reel/SKILL.md) | `9:16` vertical face-free list Reel where every item is a pixel-icon memory chip (`#DF772C`) that drops into a slot on one dark-bronze card (`#3B2513`) on a near-black amber-lit stage (`#060300`), with a growing install bar, sans plus italic serif titles that blur in word by word, without-versus-with cards, labeled cursor clicks, waveform panels, and a timeline that splits into layers | *"Create a 45-second vertical "install these five" Reel in the `video-style-chip-slot-install-reel` style — open on a near-black stage with one giant amber hook word in a dashed selection box while five pixel-icon chips pop in around my product card, then for each item spin its chip in, drop it into the slot, light the next install segment with a check mark, and prove it with a short without-versus-with card, a labeled cursor clicking a real control, or a waveform panel, use bold white sans plus glowing peach italic serif titles that blur in word by word with the voiceover, end with all five segments lit and a typed comment keyword, and use no host, face, person in footage, face emoji, or avatar."* |
| [`video-style-stitched-steps-folder-reel`](examples/video-style-stitched-steps-folder-reel/SKILL.md) | `9:16` vertical face-free three-step how-to Reel on a flat near-black stage (`#101010`), with blue, yellow, and red stitched fabric patches (`#2F6BDC`, `#D19D29`, `#D4523E`) whose ivory numerals are sewn on with needle and thread, step patches that cover the old scene, a sky-blue 3D folder that swallows props and shuts in a puff of white beads, and selection-box captions | *"Create a 30-second vertical three-step how-to Reel in the `video-style-stitched-steps-folder-reel` style — open on a near-black stage as blue, yellow, and red stitched fabric patches fly into a rising diagonal and a needle sews the numbers 1, 2, and 3 onto them, bring each patch back to cover the old scene when its step starts with the number wiping on from top to bottom, have an open sky-blue folder scoop up a pencil, paintbrush, and scissors, snap shut with a puff of white beads, and get tossed into the app, then drop the folder back in at the end with my project name on it, and use small word-by-word captions with a thin blue selection box, cloth and thread sound effects, and no bed scene, host, mascot, face, or emoji."* |
| [`video-style-epic-worlds-emblem-reel`](examples/video-style-epic-worlds-emblem-reel/SKILL.md) | `9:16` vertical face-free tools-list Reel that looks like a movie trailer: one giant round emblem machine lights up orange (`#F88928`) and travels through a new cinematic 3D world for every item, from a navy storm (`#001748`) to a gold-flooded desert (`#F7B722`) and a green scanner yard (`#92F866`), with each claim staged as one physical event, full-frame water and light wipes, yellow selection-box captions, and a chrome keyword rising from a sunset sea | *"Create a 45-second vertical top-five tools Reel in the `video-style-epic-worlds-emblem-reel` style — open on a night storm at sea where five rocket modules dock into one giant round emblem until it glows orange, give every tool its own cinematic world with one huge physical event that acts out its main claim, hide each world change behind a full-frame wall of water, light, or speed streaks, finish on a calm sunset sea with one chrome icon per tool and a chrome keyword rising from the water, and use white word-by-word captions with a yellow selection box on the key word, and no host, character, creature, face, or emoji."* |
| [`video-style-fur-morph-steps-reel`](examples/video-style-fur-morph-steps-reel/SKILL.md) | `9:16` vertical face-free numbered how-to Reel on a flat near-black stage (`#0F0F0F`) where every picture loosens into colored fur strands, swirls, and grows into the next one, with beveled white fur numerals (`#EAEAEA`), one moving prop per sentence, a live counter hook, and gray-to-white captions with a thin blue selection box (`#356FC6`) | *"Create a 40-second vertical how-to Reel in the `video-style-fur-morph-steps-reel` style — on a flat near-black stage, burst my old number into soft white fur that re-forms as my new number while a counter runs, then walk through my steps with a big beveled white fur numeral for each one, turn every sentence into one moving prop such as a magnifier, a handwritten card, a waveform, or a seesaw, join every picture with a quick fur-strand morph instead of a cut, and use gray-to-white word-by-word captions with a thin blue selection box on the key word, and no host, mascot, portrait, face, or emoji."* |
| [`video-style-talking-radio-desk-reel`](examples/video-style-talking-radio-desk-reel/SKILL.md) | `9:16` vertical face-free setup Reel where the software is one chunky talking retro radio on a small 3D desk, flipping between warm cream daylight (`#F1F1EA`) and a dark spotlit stage (`#1E1D16`) through a fast blocky pixel wipe, with a flip clock hook, apps joined to the radio on coral (`#C65943`) stalks, a toaster-style sign-in box, and bold captions with coral key words and inline app icons | *"Create a 45-second vertical setup Reel in the `video-style-talking-radio-desk-reel` style — open in a warm cream room where a flip clock turns to 7:00 and a chunky black retro radio wakes up and speaks, flip to a dark spotlit stage with a fast blocky pixel wipe, drop in each app I connect and join it to the radio on a coral stalk, show my real setup steps on a desk screen with large Copy and Paste keys, alternate light scenes for steps with dark scenes for results, and use big bold word-by-word captions with coral key words and small app icons, and no host, mascot, creature, face, or emoji."* |
| [`video-style-struck-doubts-reel`](examples/video-style-struck-doubts-reel/SKILL.md) | `9:16` vertical face-free objection-answering Reel on a warm cream grid page (`#F3EDE7`) with soft coral glows, where each doubt is typed into a white speech bubble, crossed out with a coral X (`#D55D48`) or a NOPE stamp, and replaced by proof in green (`#2DB17B`): rolling counters, a one-line prompt window, a four-pill stage tracker, and a graph that repairs itself, with bold sans headlines carrying one italic serif word and coral-boxed captions | *"Create a 40-second vertical Reel in the `video-style-struck-doubts-reel` style — on a warm cream grid page with soft coral glows, type each of my viewers' three biggest doubts into a white speech bubble with a coral question badge, cross it out with a big coral X or a NOPE stamp, and grow the proof in the same spot: real counters that roll up, a dark prompt window that types one line, a four-step tracker that ticks itself green, and a graph that repairs its weak spots, with one coral italic serif word per headline, word-by-word captions with a coral box on the spoken word, and no host, mascot, face, or emoji."* |
| [`video-style-animated-text-reel`](examples/video-style-animated-text-reel/SKILL.md) | `9:16` vertical face-free kinetic-text Reel on a near-black stage (`#020000`) with brown glass panels (`#2E1B0D`) and amber light (`#DF7C38`), with a giant title behind the subject, curved arc words, dashed selection boxes, white sans-serif and cream serif (`#F6D9B4`) headlines that sharpen from blur, pixel chips that plug into install cards, and before/after panels | *"Create a 45-second vertical Reel in the `video-style-animated-text-reel` style about [your topic] — open with one giant condensed orange title standing behind a product or object, bend the next words along a curved arc, drag a dashed selection box around the key word, then give each numbered tip a pixel-art chip that spins and plugs into an install card, a headline in white sans-serif and cream italic serif that sharpens word by word from blur, and one before/after panel on a near-black stage with amber glow, with no host, face, face emoji, emoji row, or avatar."* |
| [`video-style-glowing-dot-journey`](examples/video-style-glowing-dot-journey/SKILL.md) | `16:9` motion design film on a near-black stage (`#000001`) where one glowing orange dot causes every event: word hops, a letter smash and rebuild, a portal push, glass pills that act out their words, an easing-curve ride, a gray card igniting into 3D amber glass, an amber-to-blue (`#2C57F0`) color wave, and a logo landing, with a short voiceover | *"Create a 30-second 16:9 brand film in the `video-style-glowing-dot-journey` style — open on a near-black stage where one glowing orange dot hops along a sentence and lights each word, have it smash the letters and rebuild them into a two-word payoff, push through the dot into an amber world, split a capsule into five glass pills that act out their own words, ride an easing curve through a 3D grid, press send on a message bar, ignite a gray wireframe card into a lit 3D brand card, send out a wave that turns everything blue and then back, and land the dot inside my logo, with a short voiceover, a sound on every contact, and no host, face, emoji, or profile icon."* |
| [`video-style-scene-upgrade-reel`](examples/video-style-scene-upgrade-reel/SKILL.md) | `9:16` vertical face-free before-and-after Reel where one toy-like 3D scene (`#006699` water, `#CC4433` rock) turns realistic step by step, with a tilted golden light line (`#EFB421`) sweeping across in about 0.3 seconds to reveal each upgrade, a step counter, technique names with one-line explanations, gliding camera moves with no hard cuts, a day-to-night payoff, and a two-column recap | *"Create a 30-second vertical scene upgrade Reel in the `video-style-scene-upgrade-reel` style — open on the finished, realistic version of my scene, switch to a plain toy-like version with the line "But you got this", then upgrade it in six steps, each one revealed by a thin tilted golden light line that sweeps across in 0.3 seconds, with the step name, a short plain explanation, and a counter, keep the camera on the same scene with no hard cuts, turn day into night for the payoff, and close with a two-column recap list, with no face, host, or emoji."* |
| [`video-style-paper-prop-metaphor-reel`](examples/video-style-paper-prop-metaphor-reel/SKILL.md) | `9:16` vertical face-free hard-truth Reel on off-white paper (`#EFEFEF`) where each claim gets one photoreal prop that acts it out, with shattering glasses, a breaking stone column, a torn-note reveal, magnifier-only text, hand-drawn red circles, charcoal type (`#3E3B3F`), one dark red accent (`#7D0001`), and fast blur cuts | *"Create a 20-second vertical hard-truth Reel in the `video-style-paper-prop-metaphor-reel` style about why most new habits fail — use an off-white paper stage with long soft shadows, give each claim one photoreal prop that acts out its meaning, shatter a pair of glasses in the hook, swap a whole stone column for a broken one, tear a pinned note to uncover one dark red punch word, slide a magnifier over a brick wall to show hidden text, turn an old key for the answer, and use charcoal type with dark red as the only accent, fast blur cuts, foley SFX, and no host, face, face emoji, emoji row, or avatar."* |

### Daily-Task Skills (Pattern 1)

| Skill | Workflow Learned | Copy-Paste Example Prompt |
|---|---|---|
| [`video-to-skill-setup`](examples/video-to-skill-setup/SKILL.md) | Installing `video-to-skill` across all 6 agent targets, checking YouTube / MP4-MOV / Google Drive prerequisites, and picking prompt templates | *"Help me install `video-to-skill` for Cursor and tell me what prerequisites I need for a YouTube link vs a local MP4."* |
| [`claude-youtube-channel-automation`](examples/claude-youtube-channel-automation/SKILL.md) | Installing the 12-skill YouTube agent pack in Claude Code (`github.com/pedrambuilds/youtube-agent-skill`) and connecting Chrome to audit YouTube Studio retention drop-offs | *"Walk me through setting up the 12-skill YouTube agent pack in Claude Code and connecting Chrome to audit my YouTube Studio retention drops."* |
| [`claude-instagram-agent-workflow`](examples/claude-instagram-agent-workflow/SKILL.md) | Installing the 13-skill Instagram agent pack in Claude (`github.com/Jakeschincariol/instagram-agent-skill`), configuring `templates/voice.md`, and running `/ig-reel`, `/ig-profile`, `/ig-plan`, and `/ig-viral` | *"Help me set up the 13-skill Instagram agent pack in Claude, configure `templates/voice.md`, and use `/ig-viral` and `/ig-plan` for this week's Reels."* |
| [`antigravity-reels-studio-workflow`](examples/antigravity-reels-studio-workflow/SKILL.md) | Setting up a free animated Reels studio in Google Antigravity (`Reels Studio` folder, HyperFrames + FFmpeg + Whisper + Edge TTS, `reel-style.md` Always-on rule, and 1-prompt audio rendering) | *"Help me set up the free `Reels Studio` workspace in Google Antigravity with HyperFrames, FFmpeg, Whisper, and Edge TTS, and turn my reference Reels into an Always-on `reel-style.md` rule."* |
| [`phonebox-android-dev-deck`](examples/phonebox-android-dev-deck/SKILL.md) | Turning an old Android 5+ phone into a local desktop control deck & Claude Code / Codex / Cursor approval companion with PhoneBox (`github.com/ersinkoc/phonebox`) | *"Walk me through setting up PhoneBox on my old Android phone over USB/Wi-Fi and enabling Claude Code permission prompts and quota gauges."* |
| [`claude-instagram-trial-reels-growth`](examples/claude-instagram-trial-reels-growth/SKILL.md) | High-velocity Instagram Trial Reels testing with Claude + Ripping (up to 10 Trial Reels/day across 5 framing angles, second-by-second skip drop-off audits, and `$20/day` ad boost only after `100K` organic views) | *"Walk me through the `claude-instagram-trial-reels-growth` workflow: generate 5 framing angles for my product's Trial Reels, give me the Take 2 skip-timestamp audit template, and outline the 100K-view / $20-per-day boost gate."* |
| [`rustyfiles-fast-file-manager`](examples/rustyfiles-fast-file-manager/SKILL.md) | Installing & using open-source `rustyfiles` (`github.com/gelenmedya/rustyfiles`, MIT) for fast Rust bulk copies, encrypted offline LAN `Send with Ferry` transfers, Spacebar inline video preview, native `.zip`/`.rar` browsing, and reversible `Rules for Downloads` | *"Walk me through verifying and setting up `rustyfiles` from GitHub, configuring `Send with Ferry` between my Windows PC and MacBook, and setting up reversible `Rules for Downloads` sorting."* |
| [`agent-reach-internet-skill`](examples/agent-reach-internet-skill/SKILL.md) | Auditing, installing, and responsibly using open-source Agent Reach (`github.com/Panniantong/Agent-Reach`, MIT) for API-key-free platform research and "Hype vs Legit" Reddit/Twitter tool vetting with ToS & account-safety guardrails | *"Walk me through auditing and installing `Panniantong/Agent-Reach` in Claude Code, explain the experimental-channel and ToS caveats, and give me the Hype vs Legit pre-purchase audit prompt."* |
| [`ripping-claude-reels-pipeline`](examples/ripping-claude-reels-pipeline/SKILL.md) | Running the 4-stage Ripping v2.0 Claude plugin (`getripping.com/product`) on your own Claude account: niche outlier research (`40x` baseline), Ideal Customer Avatar (`PAINS` + `WANTS`) script rebuilding, 100-style/custom faceless `Motion` or `Presenter` rendering, and scheduled posting + mobile learning loop | *"Walk me through the 4-stage `ripping-claude-reels-pipeline` workflow: build my Ideal Customer Avatar card (`PAINS` + `WANTS`), deconstruct a niche outlier across `HOOK`/`TOPIC`/`PACING`, and set up faceless `Motion` rendering with a custom style."* |
| [`aws-amplify-ai-agent-deploy`](examples/aws-amplify-ai-agent-deploy/SKILL.md) | Deploying full-stack apps (hosting, Postgres, logins, REST API) on AWS Amplify Gen 3's free `$0/mo` Basic plan via AWS CLI (`aws amplifygen3 create/deploy`) or Claude Code following `deploy-with-ai-agents.md`, with 18 frameworks and instant rollbacks | *"Walk me through setting up and deploying my Next.js app to AWS Amplify Gen 3 on the free `$0/mo` Basic plan using Claude Code and `deploy-with-ai-agents.md`, and summarize the Basic plan allowances."* |
| [`find-skills-directory-search`](examples/find-skills-directory-search/SKILL.md) | Installing Vercel's open-source `find-skills` (`github.com/vercel-labs/skills`, MIT) to search the skills.sh directory with `npx skills find`, vet matches by source, installs & content, and install only after you approve | *"Find an existing skill for writing Instagram captions using find-skills: search skills.sh, show me the top 3 with source, installs and any risks, and wait for my approval before installing."* |
| [`threejs-realistic-scenes`](examples/threejs-realistic-scenes/SKILL.md) | Building realistic, cinematic or procedural three.js scenes one technique at a time on WebGPU and TSL: 41 techniques with their cost, common mistakes, cheaper options and how far each was checked, plus a WebGPU mountain lake to start from and three ready-to-run WebGL scenes: a mountain lake, a [rainy midnight cafe street](https://danny19862025.github.io/video-to-skill/demos/midnight-cafe-walk.html), and a [rocket launch](https://danny19862025.github.io/video-to-skill/demos/rocket-launch.html) | *"Build a realistic mountain lake in three.js at golden hour, with snowy peaks, a pine forest, a cabin with glowing windows, mist over the water, a mirror reflection, and wildflowers in front."* |
| [`3d-animator`](examples/3d-animator/SKILL.md) | Directing 3D videos in code with Remotion and three.js (camera, light, motion, sound). Community skill by [@whats.nextai](https://github.com/Haseeburrahmann/3d-animator-skill) (MIT), not made from a video | *"Use `3d-animator` to make a 10-second vertical 3D video of a mechanical watch that opens, separates into its parts, and closes on the opening shot. Show me the shot list first."* |

---

## What Is Inside This Repo

```text
video-to-skill/
├── README.md                                          # This plain-English guide
├── install.sh                                         # 1-command installer for all AI agents
├── LICENSE                                            # MIT License
├── docs/                                              # Live interactive GitHub Pages website
├── assets/                                            # Clear visual diagrams & demo photos
│   ├── overview-hero.jpg                              # Big-picture workflow overview
│   ├── pattern-1-daily-task.jpg                       # Pattern 1: Daily-Task Skill path
│   ├── pattern-2-video-style.jpg                      # Pattern 2: Video-Style Skill path
│   ├── chat-walkthrough-demo.jpg                      # Real side-by-side chat examples
│   └── multi-agent-setup.jpg                          # Multi-agent folder deployment map
├── skills/
│   └── video-to-skill/                                # The installable skill folder
│       ├── SKILL.md                                   # Main 5-stage universal AI agent skill
│       ├── references/
│       │   ├── daily-task-skill-template.md           # Pattern 1 extraction prompt & template
│       │   ├── realtime-3d-nature.md                  # 3D nature: mountains, snow, pines, lakes, mist & glowing windows
│       │   ├── realtime-3d-techniques.md              # 3D scenes: terrain, instancing, light, smoke, collapse & more
│       │   ├── video-style-skill-template.md          # Pattern 2 8-dimension Style DNA template
│       │   └── pipeline-artifacts.md                  # sources.md, pack-manifest.json & critic rubric
│       └── scripts/
│           ├── acquire_video.py                       # Video, playlist & caption download with sources.md log
│           ├── build_timeline.py                      # Speech + visuals merged into timeline.md
│           ├── extract_video_samples.py               # Contact sheets, chapters, dense frames, OCR & 3s clip
│           └── validate_skill.py                      # Structure, safety & non-overwrite validator
├── tests/test_scripts.py                              # python -m unittest discover tests
└── examples/
    ├── README.md                                      # Catalog & copy-paste example prompts for all 55 example skills + 1 community skill
    ├── daily-task-example/SKILL.md                    # Minimal sample output of Pattern 1
    ├── video-style-example/SKILL.md                   # Minimal sample output of Pattern 2
    ├── video-to-skill-setup/SKILL.md                  # Daily-task skill: install & source prerequisites guide
    ├── video-style-obsidian-amber-explainer/          # Video-style skill + 3s clip & keyframes (16:9 obsidian/amber)
    ├── claude-youtube-channel-automation/SKILL.md     # Daily-task skill: 12-skill YouTube & retention-audit workflow
    ├── video-style-voxel-brick-ui-reel/               # Video-style skill + 3s clip & keyframes (9:16 3D voxel-brick)
    ├── claude-instagram-agent-workflow/SKILL.md       # Daily-task skill: 13-skill Instagram & /ig-viral workflow
    ├── video-style-neon-lime-avatar-explainer/        # Video-style skill + 3s clip & keyframes (9:16 neon-lime avatar)
    ├── antigravity-reels-studio-workflow/SKILL.md     # Daily-task skill: free Antigravity Reels Studio (4 tools + rule)
    ├── phonebox-android-dev-deck/SKILL.md             # Daily-task skill: PhoneBox Android desk & AI coding deck
    ├── video-style-3d-desk-diorama-reel/              # Video-style skill + 3s clip & keyframes (9:16 3D desk diorama)
    ├── claude-instagram-trial-reels-growth/SKILL.md   # Daily-task skill: Claude + Ripping Trial Reels 10x/day growth loop
    ├── video-style-editorial-graph-paper-reel/        # Video-style skill + 3s clip & keyframes (9:16 editorial graph paper)
    ├── rustyfiles-fast-file-manager/SKILL.md          # Daily-task skill: rustyfiles Rust file manager, Ferry LAN & rules
    ├── video-style-dark-light-benchmark-reel/         # Video-style skill + 3s clip & keyframes (9:16 dual-mode benchmark)
    ├── agent-reach-internet-skill/SKILL.md            # Daily-task skill: Agent Reach API-key-free research & Hype-vs-Legit audit
    ├── video-style-glass-stack-blueprint-reel/        # Video-style skill + 3s clip & keyframes (9:16 smoked-glass & CAD blueprint)
    ├── video-style-clay-pixel-hardware-reel/          # Video-style skill + 3s clip & keyframes (9:16 clay & pixel hardware, host-free)
    ├── video-style-lamplit-gadget-swap-reel/          # Video-style skill + 3s clip & keyframes (9:16 night-desk gadget swap, face-free)
    ├── video-style-cartridge-countdown-reel/          # Video-style skill + 3s clip & keyframes (9:16 cartridge countdown, face-free)
    ├── ripping-claude-reels-pipeline/SKILL.md         # Daily-task skill: Ripping v2.0 4-stage Claude Reels pipeline
    ├── 3d-animator/                                   # Community skill (MIT): 3D videos with Remotion + three.js
    ├── video-style-emerald-pixel-saas-reel/           # Video-style skill + 3s clip & keyframes (9:16 emerald-pixel SaaS)
    ├── video-style-night-tower-cutaway-reel/          # Video-style skill + 3s clip & keyframes (9:16 night tower cutaway, face-free)
    ├── aws-amplify-ai-agent-deploy/SKILL.md           # Daily-task skill: AWS Amplify Gen 3 $0/mo full-stack & AI-agent deploy
    ├── find-skills-directory-search/SKILL.md          # Daily-task skill: find, vet & install skills from skills.sh
    ├── threejs-realistic-scenes/                      # Daily-task skill: three.js realism techniques + four runnable scenes
    ├── video-style-noir-amber-cloud-reel/             # Video-style skill + 3s clip & keyframes (9:16 noir-amber cloud cinema)
    ├── video-style-gold-tile-globe-reel/              # Video-style skill + 3s clip & keyframes (9:16 gold tile globe, face-free)
    ├── video-style-3d-mascot-team-reel/              # Video-style skill + 3s clip & keyframes (9:16 3D mascot team)
    ├── video-style-agent-swarm-timeline-intro/        # Video-style skill + 3s clip & keyframes (9:16 agent swarm product intro)
    ├── video-style-swarm-intro-step-guide/            # Video-style skill + 3s clip, keyframes & generator (16:9 intro + step guide)
    ├── video-style-ember-logo-setup-guide/            # Video-style skill + 3s clip, keyframes & generator (16:9 ember logo intro + setup steps)
    ├── video-style-lime-prize-wheel-countdown-reel/   # Video-style skill + 3s clip & keyframes (9:16 prize wheel countdown, face-free)
    ├── video-style-exploded-desk-rig-reel/            # Video-style skill + 3s clip & keyframes (9:16 exploded 3D desk rig, face-free)
    ├── video-style-yellow-bar-ranking-reel/           # Video-style skill + 3s clip & keyframes (9:16 yellow bar ranking, face-free)
    ├── video-style-violet-transit-line-reel/          # Video-style skill + 3s clip & keyframes (9:16 violet metro map, face-free)
    ├── video-style-spark-blueprint-laptop-reel/       # Video-style skill + 3s clip & keyframes (9:16 spark blueprint on a filmed laptop, face-free)
    ├── video-style-keycap-transform-breakout-reel/    # Video-style skill + 3s clip & keyframes (9:16 keycap transform and screen breakout, face-free)
    ├── video-style-ember-hardware-steps-reel/         # Video-style skill + 3s clip & keyframes (9:16 ember hardware setup steps, face-free)
    ├── video-style-retro-tv-freefall-reel/            # Video-style skill + 3s clip & keyframes (9:16 falling retro TV trailer, face-free)
    ├── video-style-zipper-folder-scale-reel/          # Video-style skill + 3s clip & keyframes (9:16 yellow zipper folder story, face-free)
    ├── video-style-cobalt-key-flythrough-reel/        # Video-style skill + 3s clip & keyframes (9:16 blue key spring flythrough, face-free)
    ├── video-style-spark-blueprint-film/              # Video-style skill + 3s clip, keyframes & generator (16:9 spark blueprint film)
    ├── video-style-voice-ribbon-laptop-reel/          # Video-style skill + 3s clip & keyframes (9:16 voice ribbons, face-free)
    ├── video-style-nebula-token-machines-reel/        # Video-style skill + 3s clip & keyframes (9:16 token-powered machines, face-free)
    ├── video-style-rainy-neon-street-reel/            # Video-style skill + 3s clip & keyframes (9:16 rainy neon street, face-free)
    ├── video-style-desk-radar-cutaway-reel/           # Video-style skill + 3s clip & keyframes (9:16 walnut desk radar & PCB cutaway, face-free)
    ├── video-style-chip-slot-install-reel/            # Video-style skill + 3s clip & keyframes (9:16 chip slot installs, face-free)
    ├── video-style-stitched-steps-folder-reel/        # Video-style skill + 3s clip & keyframes (9:16 sewn 1-2-3 patches + folder, face-free)
    ├── video-style-epic-worlds-emblem-reel/           # Video-style skill + 3s clip & keyframes (9:16 cinematic worlds, face-free)
    ├── video-style-fur-morph-steps-reel/              # Video-style skill + 3s clip & keyframes (9:16 fur morph steps, face-free)
    ├── video-style-talking-radio-desk-reel/           # Video-style skill + 3s clip & keyframes (9:16 talking radio desk, face-free)
    ├── video-style-struck-doubts-reel/                # Video-style skill + 3s clip & keyframes (9:16 doubt-to-proof pitch, face-free)
    ├── video-style-animated-text-reel/                # Video-style skill + 3s clip & keyframes (9:16 animated text, face-free)
    ├── video-style-glowing-dot-journey/               # Video-style skill + 3s clip & keyframes (16:9 glowing dot film)
    ├── video-style-scene-upgrade-reel/                # Video-style skill + 3s clip & keyframes (9:16 golden-line scene upgrades, face-free)
    └── video-style-paper-prop-metaphor-reel/          # Video-style skill + 3s clip & keyframes (9:16 paper prop metaphors, face-free)
```

---

## Troubleshooting & FAQ

### Why did YouTube block my AI agent when downloading a link?
Cloud VMs and servers often get a *"Sign in to confirm you're not a bot"* or `HTTP 403` block from YouTube. Three ways around it:
1. Set `GEMINI_API_KEY` and let your agent use `gemini-api analyze -i "<YOUTUBE_URL>"` (watches YouTube directly via Google's official Gemini API with no bot block).
2. Run `acquire_video.py` on your own computer instead of a cloud server.
3. Download the `.mp4` locally on your device and upload it to your chat or Google Drive.

### Does this work without a Gemini API key?
**Yes!** If you provide a local `.mp4` file (or upload a video / share a Google Drive file), your AI agent can watch it directly and extract keyframes with `ffmpeg` (`extract_video_samples.py`) with zero API keys. With `yt-dlp` installed, `acquire_video.py` can also fetch YouTube links and captions without a key. You only need `GEMINI_API_KEY` if you want direct YouTube URL watching without downloading or AI video generation via Gemini Omni Flash.

### What if the video has no captions?
Install `faster-whisper` and leave out `--captions`. `build_timeline.py` then transcribes the audio on your own computer. The first run downloads a speech model. It can mishear product names, so your agent checks them against the frames.

### Can I share learned skills with my team?
**Yes!** Save your learned skills inside `.agents/skills/<skill-name>/SKILL.md` (or `.claude/skills/<skill-name>/SKILL.md`) in your Git repo. Anyone who clones the repo automatically gets every skill you've taught the AI.

### Can I combine multiple sample videos into one style?
**Yes!** Create a `video-style-*` skill from your first sample video, then share a second sample video and ask your AI to merge specific effects (for example, *"Keep the transitions from video 1, but update the caption style to match video 2"*).
