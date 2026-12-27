---
name: phonebox-android-dev-deck
description: Repurpose an old Android 5+ phone into a local desktop touch control panel and AI coding companion deck (Claude Code, Codex, Cursor) using open-source PhoneBox (`github.com/ersinkoc/phonebox`) over USB or paired Wi-Fi on Windows, macOS, or Linux. Covers sideloading the GitHub release APK, running the desktop helper, setting up widget pages (shortcuts, CPU process killer, volume, focus timer), and enabling phone-based Allow/Deny permission prompts and session quota trackers. Use whenever the user asks to set up PhoneBox, turn an old Android phone into a Claude Code/Codex deck, or approve coding agent prompts from a secondary Android screen. Not for generic Android development or unrelated Stream Deck hardware.
---
# PhoneBox — Old Android Phone as a Desktop & AI Coding Control Deck

Turn an old Android phone (`Android 5+`) into a free, open-source, cloud-free
desktop control panel and AI coding companion using **PhoneBox**
(`github.com/ersinkoc/phonebox` by Ersin Koç, MIT license), complete with 120+
widgets (124 widgets / 30 ready-made pages), live CPU process management, and
tap-to-Allow/Deny permission prompts for Claude Code, Codex, and Cursor.

## When to Use

- Turning a spare Android phone (`Android 5` or newer) into a dedicated touch
  control deck next to your keyboard over USB or paired Wi-Fi.
- Monitoring live desktop CPU hogs, volume, shortcuts, focus timers, calendar,
  and media controls without leaving your editor.
- Getting phone buzz notifications when long-running **Claude Code** sessions
  finish, approving/denying agent permission prompts from the phone, and
  tracking Claude / Codex session quota limits and reset timers.

## Prerequisites & Important Caveats

- **Android device:** Android 5 or newer (USB cable or same local Wi-Fi; no
  cloud required).
- **Desktop OS:** Windows, macOS, or Linux.
- **Not on Google Play Store (`00:45–00:46`):** PhoneBox is distributed via its
  GitHub Releases page (`github.com/ersinkoc/phonebox`, e.g.,
  `PhoneBox-0.9.30.apk` + desktop agent/helper).
- **Unsigned Windows helper warning:** On Windows, the desktop helper program
  is not code-signed yet, so Windows SmartScreen may show a warning.
- **Claude Code plan requirement:** Using the Claude Code session & quota
  features requires a paid Claude plan.
- **Security check (required before installing):** Always download directly
  from the official `github.com/ersinkoc/phonebox` releases, inspect the
  repository/release notes and checksums before sideloading an APK or running
  an unsigned desktop helper, and review commands carefully before tapping
  `Allow` on remote permission prompts.

## Step-by-Step Workflow

1. **Inspect and download PhoneBox from GitHub Releases (`00:08–00:10`, `00:44–00:46`)**:
   - Visit `https://github.com/ersinkoc/phonebox` (MIT-licensed, `ersinkoc.github.io/phonebox/`).
   - Verify the release version and download:
     - The Android **APK** (e.g., `PhoneBox-<version>.apk`) to sideload on your
       Android 5+ phone (since it is not on Google Play).
     - The matching **desktop helper** for Windows, macOS, or Linux.
2. **Connect the phone over USB or paired Wi-Fi (`00:41–00:44`)**:
   - Launch the desktop helper on your computer and the PhoneBox app on your
     Android device.
   - Pair over USB or local Wi-Fi so the phone connects directly to your PC
     with no cloud dependency.
3. **Choose from 120+ widgets and 30 ready-made pages (`00:15–00:25`)**:
   - Load ready-made templates or customize widgets across pages, including:
     - **Shortcut keys** (app launchers, Snip, Task Manager, Screen off, Lock)
     - **Focus timer**, **calendar**, **music**, and **volume slider**
     - **Top CPU monitor** — view high-CPU processes and tap to kill apps
       slowing down your computer directly from the phone
     - **AI quota & sessions view** — live radial gauges for **Claude 5-hour
       session**, **Claude Weekly**, **Codex 5-hour session** (with reset
       countdowns), plus active session status (`working` / `waiting` / `idle`)
4. **Enable AI coding agent permission prompts on the phone (`00:31–00:36`)**:
   - Open PhoneBox desktop settings -> **`AI coding agent permission prompts`**.
   - Click **`Install hook`** next to **Claude Code** (also supports **Codex**
     and **Cursor** hooks in the same panel).
   - Switch on **`Ask on the phone`**.
   - Optional toggles visible in the panel:
     - `Show Claude Code chat titles on the phone`
     - `Also watch Claude Code in WSL`
     - `Only when I am away from the PC (no keyboard or mouse for a minute)`
     - `Show the conversation on the phone`
5. **Monitor sessions and approve prompts away from the desk (`00:26–00:40`)**:
   - When a long Claude Code task completes, the phone buzzes with the finished
     session name (e.g., `api-gateway finished`).
   - When Claude Code requests permission to run a shell command, inspect the
     exact command shown on the card (e.g., `npm test`, `npm install`,
     `rm -rf dist`) and tap **`Allow`** or **`Deny`** directly from the phone.

## Decision Rules & Pitfalls to Avoid

- **Before sideloading or running the helper**: Download only from
  `github.com/ersinkoc/phonebox` Releases — never from third-party APK mirror
  sites — and verify the release before bypassing a Windows SmartScreen warning.
- **Before tapping `Allow` on your phone**: Read the exact command displayed on
  the PhoneBox prompt card (especially destructive commands like `rm -rf ...`
  or `--force` git pushes) before approving.
- **If you only want phone prompts while stepped away**: Enable `Only when I am
  away from the PC (no keyboard or mouse for a minute)` in the permission
  prompts settings panel.
- **If you use Claude Code inside WSL on Windows**: Check `Also watch Claude
  Code in WSL` in the permission prompts panel so WSL sessions and quotas
  appear.

## Verification Checklist

- [ ] Verified official release at `github.com/ersinkoc/phonebox` before
      sideloading the Android APK and launching the desktop helper
- [ ] Confirmed Android 5+ phone paired cleanly over USB or local Wi-Fi
- [ ] Loaded desired widget pages (shortcuts, CPU process monitor, quota gauges)
- [ ] Installed the **Claude Code** (or **Codex** / **Cursor**) hook and
      toggled **`Ask on the phone`** on, then confirmed a test notification and
      `Allow`/`Deny` prompt round-trip cleanly

---
*Learned from video: `https://www.instagram.com/reel/DgQf9EcoOE5/` (`@frames.explains`)*