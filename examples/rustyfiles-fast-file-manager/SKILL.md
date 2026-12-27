---
name: rustyfiles-fast-file-manager
description: Install and use open-source `rustyfiles` (`github.com/gelenmedya/rustyfiles`, MIT license) as a fast Rust-built replacement or companion to Windows File Explorer and macOS Finder. Covers verifying official GitHub releases, fast bulk file copying and large-folder browsing, local encrypted peer-to-peer transfers (`Send with Ferry` between Windows PC and MacBook), Spacebar inline video preview, browsing `.zip`/`.rar` archives like normal folders, and automated `Rules for Downloads` sorting with `Ctrl+Z` undo. Use whenever the user asks to set up or use `rustyfiles`, speed up Windows File Explorer with Rust, send files locally via Ferry, or auto-organize Downloads in rustyfiles. Not for generic OS file commands or unrelated cloud file-sync tools.
---
# rustyfiles — Fast Open-Source Rust File Manager Workflow

Use **rustyfiles** (`github.com/gelenmedya/rustyfiles`, MIT-licensed, free, no
ads/subscription/account) on Windows or macOS for high-speed file operations,
offline encrypted LAN device transfers (**Send with Ferry**), instant Spacebar
video previews, native `.zip`/`.rar` folder browsing, and reversible Downloads
auto-sorting rules.

## When to Use

- Replacing sluggish Windows File Explorer operations when copying thousands of
  small files or opening 100,000-file directories with lower RAM usage.
- Sending files or folders directly between a Windows PC and a MacBook over
  local Wi-Fi/LAN with end-to-end encryption (`Send with Ferry`) without
  touching the internet.
- Previewing videos inline via `Space`, opening `.zip` and `.rar` archives like
  normal folders, and auto-sorting a messy `Downloads` folder with one-step
  `Ctrl+Z` undo.

## Prerequisites & Security Guardrails

- **Supported OS:** Windows and macOS (`rustyfiles` is written from scratch in
  Rust, including its own `crates/rf-win/src/fastcopy.rs` copy/move engine).
- **License & Account:** Open-source under the **MIT License** — no ads, no
  subscription, no sign-in account required.
- **Security check (required before installing):** Download only from the
  official repository (`https://github.com/gelenmedya/rustyfiles`) and inspect
  the repository/releases and checksums before running installers or binaries.

## Step-by-Step Workflow

1. **Inspect and install `rustyfiles` from GitHub (`00:08–00:11`, `01:07–01:10`)**:
   - Visit `https://github.com/gelenmedya/rustyfiles` (`gelenmedya/rustyfiles`,
     MIT license), verify the release assets, and install the build for your
     platform (Windows or macOS).
2. **Use fast bulk copying and large-directory browsing (`00:14–00:29`)**:
   - Benchmark comparisons demonstrated in the video against Windows File
     Explorer:
     - Copying **10,000 small files**: `1.0s` in `rustyfiles` vs `17.0s` in
       File Explorer (~17x faster).
     - Opening a **100,000-file folder**: ~`101ms` (`< 0.25s`) in `rustyfiles`
       vs `1,148ms` (`> 1s`) in File Explorer.
     - Memory footprint: ~`40%` less RAM (`52.0 MB` vs `87.0 MB` shown in Task
       Manager).
3. **Transfer files locally over LAN with `Send with Ferry` (`00:41–00:51`)**:
   - Right-click any file or folder in `rustyfiles` and select **`Send with
     Ferry`**.
   - Pick your target device on the same local network (e.g., Windows PC <->
     MacBook Pro). Transfers run **end-to-end encrypted directly across your
     LAN** without uploading to the internet.
4. **Preview media inline and browse archives natively (`00:52–00:58`)**:
   - Select any video file and press **`Space`** to play it inline immediately
     with playback controls (no external media player needed).
   - Open **`.zip`** and **`.rar`** files directly as normal folders to inspect
     contents without manually extracting first.
5. **Automate Downloads cleanup with reversible rules (`00:59–01:03`)**:
   - Open **`Downloads > Rules`** (card title **`Rules for Downloads`**), toggle
     the rule **ON**, and define an extension-to-folder rule (example shown:
     `When Extension is jpg, png, heic -> Do Move to Pictures`, sorting into
     `Pictures`, `Documents`, `Installers`, `Music`).
   - If you change your mind after a cleanup runs, press **`Ctrl + Z`** to undo
     the file moves cleanly.

## Templates / Reusable Patterns

### Starter `Rules for Downloads` Mapping Table

| Target Folder | Rule Condition (`When Extension is ...`) | Action |
|---|---|---|
| `Pictures` | `jpg, png, heic` *(shown in video)* | `Move to Pictures` |
| `Documents` | `pdf, docx, xlsx, txt` *(starter example)* | `Move to Documents` |
| `Installers` | `exe, msi, dmg, pkg` *(starter example)* | `Move to Installers` |
| `Music` | `mp3, wav, flac, m4a` *(starter example)* | `Move to Music` |

## Decision Rules & Pitfalls to Avoid

- **Before installing**: Verify you are downloading from
  `github.com/gelenmedya/rustyfiles` (official MIT repo) and not a third-party
  repackager.
- **If `Send with Ferry` does not see your other device**: Confirm both your PC
  and MacBook are connected to the same local router/LAN (Ferry transfers stay
  offline/local and do not route over the internet).
- **If a `Rules for Downloads` run moves files unexpectedly**: Immediately use
  **`Ctrl + Z`** (built-in undo) before making further changes, then refine the
  extension filter.

## Verification Checklist

- [ ] Verified official MIT repo at `github.com/gelenmedya/rustyfiles` before
      installing
- [ ] Tested fast folder browsing, inline **`Space`** video preview, and direct
      `.zip`/`.rar` folder browsing
- [ ] Tested **`Send with Ferry`** between two devices on the same local network
- [ ] Configured a **`Rules for Downloads`** rule and verified **`Ctrl + Z`**
      reverses a test move cleanly

---
*Learned from video: `https://drive.google.com/file/d/1Js9JWyBlSNuV7r3ea4j5rrDWb4nt14Qm/view?usp=drivesdk` (`snapgram.io_2y3l265lbqp5.mp4`)*