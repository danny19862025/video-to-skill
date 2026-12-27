---
name: claude-youtube-channel-automation
description: Set up and run the 12-skill YouTube channel automation workflow in Claude Code (`github.com/pedrambuilds/youtube-agent-skill`) and connect Google Chrome to audit YouTube Studio audience retention curves and fix viewer drop-offs in future scripts. Use whenever the user asks to automate a YouTube channel with Claude, install the 12 YouTube agent skills, generate YouTube scripts, titles, thumbnails, Shorts, SEO chapters, or comment replies using the Claude YouTube agent skill pack, or connect Claude to YouTube Studio via Chrome to diagnose retention drops. Not for generic standalone YouTube writing unrelated to this Claude Code workflow.
---
# Claude YouTube Channel Automation & Retention-Fix Workflow

Install the 12-skill YouTube agent pack in Claude Code (~30-second setup) to
generate complete video packages (script, titles, thumbnails, Shorts, SEO
chapters, and comment replies), then connect Google Chrome so Claude inspects
YouTube Studio retention graphs and fixes viewer drop-offs in the next script.

## When to Use

- Installing and configuring the 12-skill YouTube pack in Claude Code.
- Producing an end-to-end YouTube video asset package via the Claude YouTube
  agent skill pack (full script, 10 titles from 30 proven formulas, 3 A/B test
  thumbnails, 5 repurposed Shorts, comment replies, and chaptered SEO
  description).
- Connecting Claude to Google Chrome (`Customize -> Connectors -> Chrome`) to
  audit `studio.youtube.com` audience retention graphs and fix viewer drop-offs
  in the next script.

## Prerequisites

- **Claude** desktop/web app with access to the **Code** tab and **Customize ->
  Connectors**.
- **Google Chrome** signed in to the target channel's **YouTube Studio**
  (`studio.youtube.com`) for the retention-audit loop.
- **Security check (required before install):** Verify that
  `github.com/pedrambuilds/youtube-agent-skill` is publicly accessible and
  inspect its `SKILL.md` files and any bundled scripts before installing an
  external third-party skill pack into Claude Code.

## Step-by-Step Workflow

### Phase 1 — Install the 12 YouTube Skills (~30 Seconds, `00:08–00:18`)

1. **Open Claude and switch to `Code` (`00:09–00:11`)**:
   In the top mode switcher (`Chat` | `Cowork` | `Code`), select **`Code`**.
2. **Inspect, paste the skill repo link, and install (`00:12–00:14`)**:
   After reviewing the repository's `SKILL.md` files/scripts for safety, paste
   the link into the prompt box and instruct Claude to install it:
   ```text
   github.com/pedrambuilds/youtube-agent-skill
   install this skill
   ```
3. **Verify the 12 installed YouTube skills (`00:15–00:18`)**:
   The pack provides 12 numbered skills shown on the 4x3 skill wall:
   1. **Script** — writes the full video script
   2. **Hook** *(shown by name only on the 12-skill wall in the Reel; inspect the installed skill definition for exact scope)*
   3. **Title** — generates 10 titles from 30 proven formulas
   4. **Thumbnail** — makes 3 thumbnails to test
   5. **Shorts** — turns each long video into 5 vertical Shorts
   6. **SEO** — writes search-optimized descriptions with chapters
   7. **Reply** — replies to viewer comments
   8. **Retention** — finds exact viewer drop-off moments in YouTube Studio
   9. **Ideas** *(shown by name only on the 12-skill wall; inspect the installed skill definition for exact scope)*
   10. **Stats** *(shown by name only on the 12-skill wall; inspect the installed skill definition for exact scope)*
   11. **Plan** *(shown by name only on the 12-skill wall; inspect the installed skill definition for exact scope)*
   12. **Humanizer** *(shown by name only on the 12-skill wall; inspect the installed skill definition for exact scope)*

### Phase 2 — Generate a Complete Video Package (`00:19–00:33`)

4. **Request a new video (`00:19–00:26`)**:
   Ask Claude for a video on your topic and verify the output includes:
   - Full video script with section timestamps
   - **10 titles** drawn from **30 proven formulas**
   - **3 thumbnails** to test
5. **Repurpose and optimize for discovery (`00:27–00:33`)**:
   Have Claude convert the long-form video into:
   - **5 vertical Shorts**
   - **Comment replies** across viewer comments
   - **Description with chapters** so more viewers find the video in search

### Phase 3 — Connect Chrome & Run the Retention-Fix Loop (`00:34–00:54`)

6. **Connect Google Chrome in Claude (`00:35–00:38`)**:
   Go to **`Customize`** (left sidebar) -> **`Connectors`** (top tab) -> click
   **`Connect`** next to **`Chrome`**.
7. **Run the YouTube Studio retention-audit prompt (`00:39–00:46`)**:
   With Chrome connected, send this verbatim prompt (reviewing/confirming
   browser actions before allowing modifications in your signed-in YouTube
   Studio session):
   ```text
   Open my YouTube Studio, find the exact second people stop watching my videos, figure out why they left, and fix it in my next script.
   ```
8. **Review drop-off diagnostics and apply script fixes (`00:47–00:54`)**:
   Claude inspects `studio.youtube.com` across channel videos, reads each
   **Audience retention** curve, flags sharp drop-offs alongside the transcript
   at that timestamp (e.g., `0:42 -34%` at `"Before we get into it, a quick
   story about me..."`), and fixes the issue in the next script.

## Templates / Reusable Patterns

- **Skill installation prompt (`00:12–00:14`):**
  ```text
  github.com/pedrambuilds/youtube-agent-skill
  install this skill
  ```
- **YouTube Studio retention-audit & rewrite prompt (`00:39–00:46`):**
  ```text
  Open my YouTube Studio, find the exact second people stop watching my videos, figure out why they left, and fix it in my next script.
  ```

## Decision Rules & Pitfalls to Avoid

- **Before installing any external skill repo**: Inspect
  `github.com/pedrambuilds/youtube-agent-skill` (`SKILL.md` files and scripts)
  first and verify the repo is still publicly available — never blindly install
  unaudited third-party skills alongside live authenticated browser access.
- **When using the Chrome connector on `studio.youtube.com`**: Keep actions
  read-only during retention audits and review/confirm any browser actions
  before allowing Claude to interact with a signed-in YouTube Studio session.
- **If Claude cannot see your analytics**: Verify **Chrome** is connected under
  `Customize -> Connectors` and signed in to `studio.youtube.com`.
- **If you stay in the `Chat` tab during setup**: Switch to **`Code`** before
  pasting the repo link to install the skill pack.
- **Avoid skipping chapters in the description**: Always include timestamped
  chapters so videos surface more easily in YouTube search.

## Verification Checklist

- [ ] Audited `github.com/pedrambuilds/youtube-agent-skill` before installing
      from Claude's `Code` tab and confirmed all 12 skills loaded
- [ ] Generated script, 10 formula-backed titles, 3 test thumbnails, 5 Shorts,
      and a chaptered SEO description
- [ ] Connected **Chrome** under `Customize -> Connectors` with browser-action
      review enabled
- [ ] Verified Claude identified real audience retention drop-off timestamps in
      YouTube Studio and applied the fix to the next script

---
*Learned from video: `https://www.instagram.com/reel/Dg8vemVyLvN/` (`@pedrambuilds`)*