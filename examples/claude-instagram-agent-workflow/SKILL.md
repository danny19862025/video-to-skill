---
name: claude-instagram-agent-workflow
description: Install and run the 13-skill Instagram agent pack in Claude (`github.com/Jakeschincariol/instagram-agent-skill`) to write hook-scored Reels (`/ig-reel`), draft outbound comments (`/ig-comment`) and comment replies (`/ig-reply`), score and rewrite profiles (`/ig-profile`), build a weekly posting and engagement schedule (`/ig-plan`), and rewrite niche outlier Reels in your own voice via `/ig-viral` and `templates/voice.md`. Use whenever the user asks to set up or use the 13-skill Instagram agent pack in Claude or run `/ig-reel`, `/ig-profile`, `/ig-plan`, or `/ig-viral`. Not for generic standalone Instagram writing unrelated to this Claude skill pack.
---
# Claude 13-Skill Instagram Agent Workflow

Install the free, MIT-licensed 13-skill `instagram-agent-skill` pack inside
Claude (no API key or external signup required) and run its specialized slash
commands to script hook-scored Reels, manage comments, optimize your profile,
plan your week, and adapt top-performing niche Reels into your own voice.

## When to Use

- Installing `github.com/Jakeschincariol/instagram-agent-skill` inside Claude.
- Running the demonstrated Instagram agent commands (`/ig-reel`, `/ig-comment`,
  `/ig-reply`, `/ig-profile`, `/ig-plan`, `/ig-viral`).
- Configuring `templates/voice.md` so `/ig-viral` rewrites niche outlier ideas
  for your audience in your exact tone and vocabulary.

## Prerequisites

- **Claude** (no external API key or third-party signup required for the skill
  pack itself, per `00:59–01:01`).
- **Security check (required before install):** Confirm
  `github.com/Jakeschincariol/instagram-agent-skill` is publicly accessible and
  inspect its `README.md`, `SKILL.md` files, and any bundled scripts before
  installing an external third-party skill pack into Claude.

## Step-by-Step Workflow

### Phase 1 — Inspect & Install the 13-Skill Pack (`00:13–00:24`, `00:58–01:02`)

1. **Audit the repository before installing**:
   Open `github.com/Jakeschincariol/instagram-agent-skill` and verify its
   contents (`README.md`, `SKILL.md` definitions, and any helper scripts).
2. **Open Claude, paste the repo link, and install (`01:00–01:01`)**:
   ```text
   github.com/Jakeschincariol/instagram-agent-skill
   Install this skill
   ```
3. **Confirm all 13 slash commands are installed (`00:22–00:25`, `00:44`)**:
   - **6 commands demonstrated in the video:**
     1. `/ig-reel` — writes Reel scripts using **26 hook formulas** (`hooks.json`) and scores the hook (`hookscore.py`) before you record (`00:26–00:29`)
     2. `/ig-comment` — reads target posts and writes comments for other people's posts (`00:30–00:32`)
     3. `/ig-reply` — drafts replies to comments on your own posts (`00:33–00:34`)
     4. `/ig-profile` — scores your Instagram profile out of 100 using a **12-part rubric** (`rubric.json`) and rewrites your bio/profile (`00:35–00:36`)
     5. `/ig-plan` — builds a full weekly schedule (what to post across Reels/Carousels/Stories, exact posting times, and which accounts to engage with) (`00:37–00:41`)
     6. `/ig-viral` — audits accounts in your niche, ranks Reels by how far they beat their own account average, names which of the 26 hook formulas each used, and rewrites those ideas for your audience in your voice via `templates/voice.md` (`00:44–00:54`)
   - **7 additional commands shown by command name only on the 13-skill honeycomb (`00:24` — inspect installed skill definitions for exact scope):**
     `/ig-carousel`, `/ig-audit`, `/ig-story`, `/ig-caption`, `/ig-repurpose`,
     `/ig-human`, `/ig-dm`.

### Phase 2 — Configure Your Voice Profile (`00:52–00:54`)

4. **Define `templates/voice.md` before running `/ig-viral`**:
   Populate your tone, preferred phrases, and banned words so rewritten scripts
   sound like your account rather than generic AI copy:
   ```markdown
   # voice.md
   tone: warm, short, a bit nerdy
   say: "home barista", "dial it in"
   never: hype words
   ```

### Phase 3 — Run the Weekly Content & Virality Loop (`00:26–00:54`)

5. **Audit and fix your profile (`/ig-profile`)**:
   Score your profile against the 12-part `rubric.json` (out of 100) and apply
   the suggested bio rewrite.
6. **Find proven niche ideas and rewrite them in your voice (`/ig-viral`)**:
   Point `/ig-viral` at accounts in your niche so it:
   - Ranks their Reels by how far each beat its own account average
   - Labels which hook formula (out of 26) each outlier used
   - Rewrites the top ideas for your audience using `templates/voice.md`
7. **Script and score Reels before filming (`/ig-reel`)**:
   Generate hooks from the 26 formulas in `hooks.json` and check the hook score
   before recording.
8. **Schedule the week and handle engagement (`/ig-plan`, `/ig-comment`, `/ig-reply`)**:
   - Run `/ig-plan` to map what to post, when to post, and who to engage with
     each day (Mon–Sun).
   - Run `/ig-comment` to draft thoughtful outbound comments on other accounts'
     posts and `/ig-reply` to draft replies to your own comments.

## Templates / Reusable Patterns

- **Install prompt (`01:01`):**
  ```text
  github.com/Jakeschincariol/instagram-agent-skill
  Install this skill
  ```
- **Voice profile template (`templates/voice.md`, `00:52–00:54`):**
  ```markdown
  # voice.md
  tone: <3–5 adjectives describing your delivery>
  say: "<signature phrase 1>", "<signature phrase 2>"
  never: <banned cliches or hype words>
  ```

## Decision Rules & Pitfalls to Avoid

- **Before installing external skills**: Inspect
  `github.com/Jakeschincariol/instagram-agent-skill` first and confirm it is
  still publicly available and safe — never install unaudited third-party
  skill repos blindly.
- **If `/ig-viral` rewrites feel generic**: Update `templates/voice.md` with
  concrete `tone:`, `say:`, and `never:` entries before regenerating ideas.
- **Avoid judging competitor Reels by raw view counts alone**: Use `/ig-viral`
  to rank Reels by how far they beat *their own account's average* so small- and
  mid-sized niche outliers surface cleanly.
- **Avoid filming before scoring hooks**: Run `/ig-reel` to test and score
  candidates against the 26 hook formulas before recording.

## Verification Checklist

- [ ] Audited `github.com/Jakeschincariol/instagram-agent-skill` before
      installing in Claude and confirmed all 13 slash commands loaded
- [ ] Populated `templates/voice.md` with `tone:`, `say:`, and `never:` rules
- [ ] Ran `/ig-viral` to rank niche outliers against each account's average and
      rewrite top hooks in your voice
- [ ] Generated a hook-scored script (`/ig-reel`), profile rubric check
      (`/ig-profile`), and Mon–Sun schedule (`/ig-plan`)

---
*Learned from video: `https://www.instagram.com/reel/Df90gkjNYev/` (`@contentlab.cc`)*