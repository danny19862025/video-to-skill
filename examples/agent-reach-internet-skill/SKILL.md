---
name: agent-reach-internet-skill
description: Audit, install, and responsibly use open-source Agent Reach (`github.com/Panniantong/Agent-Reach`, MIT license) so AI coding agents like Claude Code can read public or logged-in web platforms (YouTube, Reddit, LinkedIn, X/Twitter, and Instagram) without paying for API keys — including one-sentence install via `docs/install.md`, CLI usage (`agent-reach <channel> <action> [args]`), and a "Hype vs Legit" pre-purchase tool-vetting workflow using real Reddit and X/Twitter user discussions. Includes mandatory repo audit, experimental-platform caveats, and Terms-of-Service / account-safety guardrails. Use whenever the user asks to install or use Agent Reach, give Claude Code internet access across social platforms without API keys, or vet a viral AI tool's Reddit/Twitter reviews before subscribing. Not for building custom scrapers, bypassing CAPTCHAs or anti-bot walls, or unrelated browser automation frameworks.
---
# Agent Reach — Internet Access & Tool-Vetting Workflow for AI Agents

Give an AI coding agent (such as **Claude Code**) structured read access across
platforms like **YouTube**, **Reddit**, **LinkedIn**, **X/Twitter**, and
**Instagram** using open-source **Agent Reach**
(`github.com/Panniantong/Agent-Reach`, MIT license) without paid API keys —
while following strict security, Terms-of-Service, and account-safety
guardrails.

## When to Use

- Overcoming default AI agent web-fetch dead ends (e.g., Reddit blocking plain
  fetches, LinkedIn login gates, YouTube showing only titles without
  transcripts, or X API read pricing shown at `$0.005/resource` = `$5.00 per
  1,000 posts`).
- Installing and running `agent-reach` inside Claude Code to inspect YouTube
  transcripts, summarize Reddit/X threads, look up LinkedIn listings, or check
  Instagram trends through one unified CLI/skill.
- Running a **"Hype vs Legit"** pre-subscription check on a viral AI tool by
  reading real Reddit and X/Twitter user feedback before paying for a monthly
  plan.

## Prerequisites & Security / ToS Guardrails

- **Official Repository:** `https://github.com/Panniantong/Agent-Reach`
  (`Panniantong/Agent-Reach`, **MIT License**, free and open-source; shown in
  the video with `119,442` stars and `10.8k` forks).
- **Mandatory Code & Prompt Audit (before installing):** The video shows giving
  Claude Code a remote instruction URL (`Install Agent Reach:
  https://raw.githubusercontent.com/Panniantong/Agent-Reach/main/docs/install.md`).
  **Always inspect the repository and read `docs/install.md` yourself first**
  before letting an AI agent execute remote install instructions.
- **How Auth Works:** Agent Reach reuses your existing browser logins inside a
  local hidden browser session so the agent does not see your raw password.
- **Platform ToS & Account-Restriction Risk (Explicit Caveat from Video & README):**
  - **X/Twitter and Instagram are experimental** (*"works, but the platform
    fights automation harder and it can break at any time"*).
  - Platforms such as **LinkedIn** and **Reddit** explicitly prohibit automated
    scraping without prior written consent in their User Agreements.
  - As the Agent Reach README warns: *"The reused login is usually your main
    account, and platforms may restrict accounts used for automation."*
  - **Do not** use Agent Reach to bypass CAPTCHAs, anti-bot gates, paywalls, or
    violate a platform's Terms of Service. Prefer official APIs or public
    read-only endpoints where available, keep request volume low and
    human-paced, and never expose your primary personal/work account to
    automated browsing risks.

## Step-by-Step Workflow

1. **Audit the repository and `docs/install.md` (`00:10–00:13`, `00:26–00:27`)**:
   - Open `https://github.com/Panniantong/Agent-Reach`, confirm the `MIT`
     license and active codebase (`agent_reach/`, `docs/`, `scripts/`,
     `tests/`), and read `docs/install.md` before running any setup commands.
2. **Install Agent Reach in Claude Code (`00:26–00:27`)**:
   - Once audited, pass the one-sentence install instruction to Claude Code:
     ```text
     Install Agent Reach: https://raw.githubusercontent.com/Panniantong/Agent-Reach/main/docs/install.md
     ```
   - Verify the installed CLI/channel layout (`agent-reach <channel> <action>
     [args]`) works on a low-risk public source first (such as a public YouTube
     video transcript).
3. **Configure browser sessions carefully (`00:28–00:30`, `00:45–00:46`)**:
   - Keep credentials inside your local browser profile rather than pasting raw
     passwords into prompts or `.env` files.
   - Review the README's warning about main-account restriction before enabling
     any logged-in social channel; skip channels whose Terms of Service forbid
     automated access for your use case.
4. **Run unified cross-platform research tasks (`00:31–00:39`)**:
   - **YouTube analysis:** Fetch full video transcripts and metadata instead of
     title-only previews.
   - **Reddit & X/Twitter threads:** Summarize long multi-comment discussions
     (note X/Twitter is experimental).
   - **LinkedIn & Instagram lookups:** Inspect public/authorized info only where
     permitted (note Instagram is experimental and LinkedIn restricts
     automation).
5. **Run the "Hype vs Legit" pre-purchase vetting loop (`00:47–00:58`)**:
   - Whenever a new AI app goes viral (e.g., a `$19.99/month` subscription
     promoted in short-form ads), ask your agent to gather real post-trial user
     reactions across Reddit and X/Twitter before you pull out your credit card.
   - Separate genuine recurring utility from "used once" impulse subscriptions.

## Templates / Reusable Patterns

### "Hype vs Legit" Pre-Purchase Audit Prompt

```text
Before I pay for <TOOL_NAME> (<PRICE>/month), use Agent Reach (respecting
platform limits and low request volume) to read real user threads on Reddit and
X/Twitter from people who actually tried it for more than a week. Summarize:
1. Top concrete wins users report after real daily use
2. Common complaints, hidden limits, or billing/cancellation issues
3. Free or open-source alternatives users recommend instead
4. Verdict: HYPE or LEGIT for my workflow (<briefly describe your use case>)
```

### Channel Readiness & Risk Quick Table

| Channel | Status Shown in Video | Primary Use Shown | Key Caveat |
|---|---|---|---|
| **YouTube** | Standard | Full transcript & video analysis | Prefer public videos; verify transcript language |
| **Reddit** | Standard | Thread summarization & product vetting | Reddit User Agreement prohibits unauthorized scraping |
| **LinkedIn** | Standard | Listing & profile research | LinkedIn User Agreement prohibits automated scraping |
| **X / Twitter** | **Experimental** | Thread summaries & user reviews | Platform fights automation; may break anytime |
| **Instagram** | **Experimental** | Trend inspection | Platform fights automation; may break anytime |

## Decision Rules & Pitfalls to Avoid

- **Never execute uninspected remote install markdown**: Always review
  `github.com/Panniantong/Agent-Reach/blob/main/docs/install.md` before letting
  Claude Code follow it.
- **Avoid risking your main social accounts**: Heed the Agent Reach README
  warning — automated browsing can trigger restrictions on logged-in accounts.
- **Never attempt to bypass anti-bot checks or ToS**: If a platform blocks
  automated reads or requires an official API for your workload, stop and use
  the official API or manual review instead.
- **Avoid impulse AI subscriptions**: Run the "Hype vs Legit" Reddit/X review
  check before subscribing so your bank statement does not accumulate
  single-use AI tools.

## Verification Checklist

- [ ] Audited `github.com/Panniantong/Agent-Reach` (`MIT` license) and read
      `docs/install.md` before running the install prompt
- [ ] Confirmed `agent-reach <channel> <action> [args]` works on a public
      read-only check (e.g., YouTube transcript) without exposing raw passwords
- [ ] Reviewed experimental status (X/Twitter, Instagram) and platform Terms of
      Service before enabling any logged-in channel
- [ ] Tested the "Hype vs Legit" review-vetting workflow before committing to a
      paid subscription

---
*Learned from video: `https://drive.google.com/file/d/13ITNSfMerGTJeuE-Werg499lLpZil6qF/view?usp=drivesdk` (`snapgram.io_405060473560.mp4`)*