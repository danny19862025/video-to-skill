---
name: video-to-skill-setup
description: Install, configure source prerequisites, and craft ready-to-use prompts for the video-to-skill agent skill across Claude Code, Antigravity, OpenAI Codex, Cursor, or a project workspace. Use whenever the user asks to install video-to-skill, pick an installer target, check prerequisites for YouTube, MP4/MOV, or Google Drive inputs, or get prompt templates for requesting daily-task and video-style skills. Do not use when the user shares a video or playlist link to convert into a skill — use video-to-skill to run the pipeline.
---
# Video-to-Skill Setup & Prompting Guide

Install `video-to-skill` for any supported AI coding agent, configure the
prerequisites required for each video source type, and use the right prompt
template to request a daily-task skill, a video-style skill, or both.

## When to Use

- Installing `video-to-skill` on Claude Code, Antigravity, Codex, Cursor, a
  local project workspace, or all supported agents at once.
- Checking what tools or API keys are needed before feeding a YouTube link,
  local MP4/MOV file, or Google Drive link to `video-to-skill`.
- Selecting the exact prompt wording to request a daily-task skill, a
  video-style skill, or both from one video.

## Prerequisites

- `git` and a POSIX shell (`chmod`, `sh`/`bash`) to clone and run `install.sh`.
- Source-specific tools depending on the video input (see Step 3).

## Step-by-Step Workflow

1. **Clone the repository and enter the directory (`01:51–01:55`)**:
   ```sh
   git clone https://github.com/danny19862025/video-to-skill.git
   cd video-to-skill
   ```
2. **Run the installer with the target AI agent's name (`01:57–02:05`)**:
   ```sh
   chmod +x install.sh
   ./install.sh claude
   ```
   Replace the last word (`claude`) to target another environment:
   - `claude` — installs to `~/.claude/skills/video-to-skill`
   - `antigravity` — Antigravity
   - `codex` — OpenAI Codex
   - `cursor` — Cursor
   - `workspace` — current project workspace
   - `all` — installs across all supported targets
3. **Prepare prerequisites for the chosen video source (`02:21–02:31`)**:
   - **YouTube link**: Install the Gemini API CLI and set `GEMINI_API_KEY`.
   - **MP4 or MOV file**: No Gemini API key is needed; installing `ffmpeg` is
     recommended to help your agent pull frames.
   - **Google Drive link**: Download the video first, then use it like a local
     file (no Gemini key needed; installing `ffmpeg` is recommended to help pull
     frames).
4. **Restart or open a fresh agent session (`01:59–02:05`)**:
   After the installer prints `Installed video-to-skill -> <target path>` and
   `Done! Restart or open a fresh session in your AI agent and paste a video
   link to start.`, open a fresh session so the agent loads the newly installed
   skill (and any newly exported `GEMINI_API_KEY`).
5. **Paste the video link with an explicit pattern prompt (`02:09–02:17`)**:
   Use one of the Templates below to specify whether you want a daily-task
   skill, a video-style skill, or both.
6. **Verify expected pipeline safeguards (`01:23–01:45`)**:
   Confirm that a run completes the 5 stages (Acquire -> Analyze -> Decompose
   -> Author -> Review) with failed playlist items logged to `sources.md` while
   remaining items proceed, independent critic review (up to 2 repair rounds),
   `validate_skill.py` structure/safety checks, and name-collision protection
   against silently overwriting a different existing skill.

## Templates / Reusable Patterns

Use these verbatim prompt templates after installing `video-to-skill` (`02:09–02:17`):

- **For a daily-task skill (learns *what* the video teaches):**
  ```text
  Watch <your link> and turn it into a daily-task skill.
  ```
- **For a video-style skill (learns *how* the video looks, moves, and sounds — kept separate from the topic):**
  ```text
  Watch <your link> and save its effects, animations and pacing as a video-style skill.
  ```
- **For both from one video:**
  ```text
  Watch <your link> and save BOTH a daily-task skill and a video-style skill.
  ```

### Source Prerequisite Matrix (`02:21–02:31`)

| Source Type | Required Setup | Optional / Recommended |
|---|---|---|
| **YouTube link** | Install Gemini API CLI + set `GEMINI_API_KEY` | — |
| **Local MP4 / MOV** | None (no Gemini key needed) | Install `ffmpeg` to help pull frames |
| **Google Drive link** | Download the video, then use as a local file | Install `ffmpeg` to help pull frames |

## Decision Rules & Pitfalls to Avoid

- **If switching agents**: Change only the final argument of `./install.sh`
  (`claude`, `antigravity`, `codex`, `cursor`, `workspace`, or `all`).
- **Avoid skipping the fresh session**: Reusing an old session after
  `install.sh` or exporting `GEMINI_API_KEY` can prevent the agent from seeing
  the new skill or environment variable.
- **Avoid unnecessary API setup for local media**: Local MP4/MOV files and
  downloaded Google Drive videos do not require `GEMINI_API_KEY`.
- **Avoid silent skill overwrites**: If a generated skill collides with a
  different pre-existing skill, rename the new skill instead of overwriting it.

## Verification Checklist

- [ ] `./install.sh <target>` printed `Installed video-to-skill -> <path>`
- [ ] Source prerequisites configured (`GEMINI_API_KEY` for YouTube, or local
      file download + recommended `ffmpeg` for MP4/MOV/Google Drive)
- [ ] Opened a fresh AI agent session after installation
- [ ] Confirmed a test run executes `validate_skill.py` and collision checks
      before installing the output skill

---
*Learned from video: `https://drive.google.com/file/d/1mfm4d48fHPSghOvxXd10PVQNbUgclCMi/view?usp=drivesdk` (`video to skill.mp4`)*