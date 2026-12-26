---
name: weekly-report-builder
description: >-
  Generate a crisp, executive-ready weekly status report from raw notes, git
  commits, or task lists using the 3-bullet Outcome/Blocker/Next format. Use
  whenever the user asks to write a weekly report, summarize this week's work,
  or prepare a team status update.
---

# Weekly Report Builder (Example Pattern 1 Skill)

> This is a sample **Pattern 1 (Daily-Task Skill)** showing what your AI agent
> produces automatically after watching a tutorial video and saving what it
> learned.

## When to Use

- The user asks to draft a weekly update for a manager, client, or team.
- The user pastes messy bullet notes, git logs, or completed tickets and wants
  a clean Friday summary.

## Step-by-Step Workflow

1. **Collect inputs**: Gather completed items, metrics, open blockers, and next
   week's priorities from the user's notes or recent git history.
2. **Convert tasks into outcomes**: Rewrite raw activities ("fixed bug #42")
   into impact statements ("Reduced checkout error rate by fixing timeout on
   payment retry").
3. **Group into the 3-part structure**:
   - **Shipped / Wins** (max 3–5 concise bullets, bold lead-in phrase)
   - **Risks & Blockers** (owner + exact ask needed to unblock)
   - **Next Week's Focus** (top 3 measurable priorities)
4. **Tighten length**: Keep the entire update under 200 words so it can be read
   in 30 seconds.

## Output Template

```markdown
### Weekly Update — <Week Of YYYY-MM-DD>

**Shipped**
- **<Outcome 1>**: <1-line impact or metric>
- **<Outcome 2>**: <1-line impact or metric>

**Blockers / Needs Input**
- **<Blocker>**: Waiting on <owner> for <specific decision/action>.

**Next Week**
- [ ] <Priority 1>
- [ ] <Priority 2>
- [ ] <Priority 3>
```

## Pitfalls to Avoid

- **Avoid task dumps**: Do not list every minor commit or meeting attended.
- **Avoid vague blockers**: Always attach a specific owner and ask.

## Verification Checklist

- [ ] Every bullet starts with a concrete outcome, not a vague activity.
- [ ] Total length is under ~200 words and scannable in 30 seconds.
- [ ] Blockers include who needs to act next.

---
*Example skill generated using `video-to-skill` (Pattern 1: Daily-Task Skill).*
