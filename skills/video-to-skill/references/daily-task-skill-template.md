# Mode 1 Reference: Daily-Task Skill Extraction & Template

Use this guide when converting a tutorial, walkthrough, demo, or instructional
video into a reusable **Daily-Task Skill**.

---

## 1. Video Analysis Prompt (for `gemini-api analyze` or Direct Watching)

When watching the video (via `gemini-api analyze -i "<URL>"` or `view_file`),
extract all of the following — pay equal attention to **on-screen visuals**
(commands, menus, settings, code, formulas, shortcuts) and **spoken narration**:

```text
Watch this entire video carefully (both visuals on screen and spoken audio).
Extract a complete, actionable procedural guide so an AI agent can perform this
task reliably in daily work:

1. Core Goal & Use Cases: What exact problem/task does this solve, and when
   should it be used?
2. Prerequisites & Tools: Software, libraries, accounts, templates, or settings
   required before starting.
3. Exact Step-by-Step Procedure: Ordered steps with every concrete detail shown
   on screen (commands, code, formulas, UI menu paths, parameter values,
   keyboard shortcuts, exact prompts). Include timestamps for key steps.
4. Templates / Rules / Heuristics: Reusable structures, naming conventions,
   decision branches ("if X, do Y"), or checklists taught in the video.
5. Pitfalls & Pro Tips: Common mistakes warned against and shortcuts or best
   practices demonstrated.
6. Verification: How to verify the final output is correct.

Ignore fluff, intros, sponsor reads, and generic commentary. Be concrete and
faithful to what is actually shown in the video.
```

---

## 2. Generated `SKILL.md` Template (Daily-Task Skill)

Fill in this structure and save via `save_skill`:

```markdown
---
name: <short-lowercase-hyphenated-skill-name>
description: >-
  <Action-oriented description in third person.> Use whenever the user asks to
  <primary daily task trigger>, <secondary trigger>, or <related workflow>.
---

# <Human-Readable Skill Title>

<1–2 sentence summary of what this skill accomplishes and the core approach.>

## When to Use

- <Concrete daily task scenario 1>
- <Concrete daily task scenario 2>
- <Concrete daily task scenario 3>

## Prerequisites

- <Required tools, files, or context — omit section if none>

## Step-by-Step Workflow

Tags: `[DO]` the agent runs it, `[ASK]` the user decides first, `[USER]` only the
user can do it. Times point to the source video.

1. `[DO]` **<Step 1 Title>** [MM:SS]: <Exact action, command, formula, or decision rule.>
2. `[ASK]` **<Step 2 Title>** [MM:SS]: <The choice to offer, then the exact action.>
3. `[USER]` **<Step 3 Title>** [MM:SS]: <What the user must do, and how to confirm it is done.>

## Templates / Reusable Patterns

<Include any reusable command block, prompt template, checklist, or code/table
structure demonstrated in the video.>

## Decision Rules & Pitfalls to Avoid

- **If <condition>**: <what to do instead>.
- **Avoid <mistake>**: <why and the right alternative>.

## Verification Checklist

- [ ] <Concrete check 1 confirming the output matches expected quality>
- [ ] <Concrete check 2>

---
*Learned from video: `<SOURCE_URL_OR_FILE>`*
*Published <YYYY-MM-DD>; tool versions shown: <versions, or "not shown">*
```

---

## 3. Quality Gate Before Calling `save_skill`

- [ ] **Trigger-ready description**: Clearly says *what* it does and *when* the
      agent should activate it during daily tasks.
- [ ] **Zero fluff**: No "the speaker said welcome back to my channel" or
      generic advice the agent already knows.
- [ ] **Executable detail**: Commands, parameters, formulas, UI paths, and
      templates are concrete and copy-pasteable.
- [ ] **Verifiable**: Ends with a clear check so the agent knows when a daily
      task run succeeded.
