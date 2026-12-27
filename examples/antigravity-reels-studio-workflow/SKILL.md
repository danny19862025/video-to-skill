---
name: antigravity-reels-studio-workflow
description: 'Set up a zero-cost animated Reels studio inside Google Antigravity using the 4-step workflow: creating the `Reels Studio` workspace (`raw videos`, `style reference`, `export`), installing HyperFrames, FFmpeg, Whisper, and Edge TTS, extracting a reusable `style-sheet.md` / `reel-style.md` Always-on rule from 2–3 viral reference Reels, and rendering finished Reels from an audio track with one prompt. Use whenever the user asks to set up a free Reels Studio in Google Antigravity, install HyperFrames + FFmpeg + Whisper + Edge TTS for animated Reels, or turn reference Reels into an Antigravity `reel-style.md` rule. Not for generic video editing unrelated to this Antigravity 4-tool pipeline.'
---
# Antigravity Free Animated Reels Studio Workflow

Build a zero-cost animated Reels pipeline inside Google Antigravity using four
free local tools (HyperFrames, FFmpeg, Whisper, and Edge TTS), a `style
reference` rule extracted from 2–3 viral sample Reels, and a single render
prompt from your narration audio.

## When to Use

- Creating the `Reels Studio` folder structure inside Google Antigravity.
- Installing the 4 free local media tools (`hyperframes`, `ffmpeg`,
  `openai-whisper`, `edge-tts`) with command-by-command approval.
- Turning 2–3 reference Reels into a `style-sheet.md` and saving it as an
  Always-on Antigravity Rule (`reel-style.md`).
- Rendering a stylized animated Reel from an audio file (`voice.mp3`) while
  tweaking fonts and sound effects.

## Prerequisites

- **Google Antigravity** desktop IDE/app.
- **Node.js / `npm`**, **Python / `pip`**, and a system package manager
  (`brew` on macOS as shown in the Reel; use `apt` on Linux or `winget` on
  Windows if not on macOS).
- **Security check:** Review each proposed install command before clicking
  `Accept`, and verify that each package name (`hyperframes`, `ffmpeg`,
  `openai-whisper`, `edge-tts`) is legitimate and up to date before running
  global installs.

## Step-by-Step Workflow

### Step 1 — Create the `Reels Studio` Workspace (`00:10–00:19`)

1. Create a folder named **`Reels Studio`** with three subfolders inside it:
   ```text
   Reels Studio/
   ├── raw videos/
   ├── style reference/
   └── export/
   ```
2. Drag the `Reels Studio` folder into **Google Antigravity** (`EXPLORER`) so
   the workspace opens with all three subfolders visible.

### Step 2 — Install the 4 Free Media Tools (`00:20–00:32`)

3. Ask the Antigravity Agent to install the four free tools:
   ```text
   Install HyperFrames, FFmpeg, Whisper and Edge TTS
   ```
   Review and click **`Accept`** on each proposed command:
   - **HyperFrames** (animations): `npm i -g hyperframes`
   - **FFmpeg** (cuts & assembly): `brew install ffmpeg` *(macOS command shown in the Reel; use `sudo apt install ffmpeg` on Debian/Ubuntu or `winget install Gyan.FFmpeg` on Windows)*
   - **Whisper** (captions): `pip install openai-whisper`
   - **Edge TTS** (narration): `pip install edge-tts`

### Step 3 — Extract a Reusable Style Rule From Viral Reels (`00:33–00:44`)

4. Drop **2 or 3 viral reference Reels** into the `style reference/` folder.
5. Have Antigravity analyze their **transitions**, **animations**, and
   **sound** and write a **`style-sheet.md`** document.
6. Save that style sheet as an Antigravity **Rule** (`Customizations -> Rules
   -> reel-style.md`) and set its activation toggle to **`Always`** so every
   future Reel generated in the workspace follows the same visual and audio
   spec automatically.

### Step 4 — Render From Audio With One Prompt (`00:45–00:50`)

7. Drop your voiceover file (e.g., `voice.mp3`) into the workspace (or generate
   narration with `edge-tts`) and prompt Antigravity:
   ```text
   Make a reel from voice.mp3 in my style.
   ```
8. Iterate quickly on **fonts** and **sound effects** (e.g., `whoosh`, `pop`,
   `bass hit`), then render the final video to `export/reel.mp4`.

## Templates / Reusable Patterns

- **4-tool installation prompt (`00:29–00:32`):**
  ```text
  Install HyperFrames, FFmpeg, Whisper and Edge TTS
  ```
- **One-prompt Reel render request (`00:47–00:49`):**
  ```text
  Make a reel from voice.mp3 in my style.
  ```

## Decision Rules & Pitfalls to Avoid

- **Before clicking `Accept` on install commands**: Inspect each command line
  individually and confirm the package manager matches your OS (`brew` for
  macOS; `apt`/`winget` for Linux/Windows).
- **If newly rendered Reels drift off-style**: Open `Customizations -> Rules ->
  reel-style.md` and confirm the rule is saved and toggled to **`Always`**.
- **Avoid mixing raw footage and style samples**: Keep reference videos strictly
  in `style reference/`, source recordings in `raw videos/`, and rendered outputs
  in `export/`.

## Verification Checklist

- [ ] `Reels Studio` folder opened in Antigravity with `raw videos/`,
      `style reference/`, and `export/` subfolders
- [ ] All 4 tools (`hyperframes`, `ffmpeg`, `openai-whisper`, `edge-tts`)
      verified and installed after reviewing each command
- [ ] Generated `style-sheet.md` from 2–3 reference Reels and saved
      `reel-style.md` under `Customizations -> Rules` with **`Always`** enabled
- [ ] Rendered a test Reel from `voice.mp3` to `export/reel.mp4` and verified
      fonts, captions, and SFX

---
*Learned from video: `https://www.instagram.com/reel/DhObsaou5pM/` (`@pedrambuilds`)*