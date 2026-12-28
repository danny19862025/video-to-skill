---
name: aws-amplify-ai-agent-deploy
description: Set up and deploy full-stack web apps (hosting, Postgres database, logins, and REST API) on the relaunched AWS Amplify (Gen 3) free `$0/mo` Basic plan using either the AWS CLI (`aws login`, `aws agent-toolkit add-skill --skill-name aws-amplify`, `aws amplifygen3 create`, `aws amplifygen3 deploy`) or an AI coding agent such as Claude Code guided by AWS's official `docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md` markdown guide — including GitHub auto-deploys across 18 web frameworks (Next.js, Astro, SvelteKit, Nuxt, Vite, etc.) and instant production rollbacks. Use whenever the user asks to deploy a full-stack app to AWS Amplify Gen 3, set up Amplify with Claude Code or an AI coding agent, check Amplify Basic free-tier limits, or roll back a broken Amplify deploy. Not for Google Cloud / Cloud Run / Firebase deployments, unrelated AWS services (EC2, EKS, Lambda-only), or legacy Amplify Gen 1/Gen 2 migrations.
---
# AWS Amplify Gen 3 — Full-Stack & AI-Agent Deployment Workflow

Ship a full-stack web app (**Hosting + Postgres database + Logins + REST API**)
in one AWS account on the relaunched **AWS Amplify** free **`$0/mo` Basic**
plan (no credit card required to start, pauses cleanly on allowance limits so
there are no surprise bills) using either the AWS CLI or an AI coding agent
like **Claude Code**.

## When to Use

- Deploying a frontend or full-stack app (`Next.js`, `Astro`, `SvelteKit`,
  `Nuxt`, `Vite`, `Remix`, `Vue`, `Angular`, and 10 other frameworks — **18
  supported frameworks** detected from `package.json`) with built-in Postgres,
  auth logins, and a REST API (`POST /rest/...`).
- Handing AWS Amplify setup to an AI coding agent (`Claude Code`, etc.) via
  AWS's official Markdown guide
  (`https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md`).
- Checking the free `$0/mo` Basic plan allowances or running an **Instant
  rollback** (`5–9 seconds`) after a bad production push.

## Prerequisites & Security Guardrails

- An **AWS account** (Basic `$0/mo` plan requires no credit card to start) and
  the **AWS CLI** installed locally.
- **Official Domain Verification (required before agent execution):** Only let
  your AI coding agent follow AWS setup instructions hosted on the official
  `https://docs.aws.amazon.com/...` domain, and inspect the fetched Markdown
  steps before approving shell commands.
- **Active Account & Cost Check:** Always run `aws sts get-caller-identity`
  before creating or deploying resources so you know which AWS account/ARN you
  are modifying, and verify your app is using the **Basic (`$0/mo`,
  pause-on-limit)** plan if you expect zero surprise spend.

## Step-by-Step Workflow

### Path 1: One-Prompt Setup With Claude Code (or Any AI Coding Agent) (`00:29–00:32`)

1. Open your project directory (e.g., `~/notes-app`) in Claude Code and paste:
   ```text
   Set up Amplify for me by following these instructions:
   https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md
   ```
2. Review the fetched `deploy-with-ai-agents.md` checklist and approve the CLI
   steps as your agent runs them.

### Path 2: Direct AWS CLI & Agent Toolkit Setup (`00:29–00:34`)

1. **Verify AWS CLI & Amplify Gen 3 command support** *(install or upgrade the
   AWS CLI if `amplifygen3` is unrecognized)*:
   ```sh
   aws amplifygen3 help
   ```
2. **Sign in to AWS CLI and verify your active identity**:
   ```sh
   aws login
   aws sts get-caller-identity
   ```
3. **Install the official AWS Amplify agent skill** *(then restart your AI
   agent so the newly installed skill is discovered)*:
   ```sh
   aws agent-toolkit add-skill --skill-name aws-amplify
   ```
4. **Create and deploy your app**:
   ```sh
   aws amplifygen3 create --name my-app
   aws amplifygen3 deploy
   ```
5. **Connect GitHub & add backend features (`00:04–00:14`, `00:30`)**:
   - Connect your GitHub repo (e.g., `app/`, `lib/`, `migrations/`,
     `amplify.jsonc`, `next.config.ts`, `package.json`) so Amplify auto-detects
     your framework from `package.json` across 18 supported frameworks and
     deploys live in minutes.
   - Ask your agent (Step 5 in the docs) to add a Postgres database, user
     logins, and REST API routes (e.g., `POST /rest/notes` with `Authorization:
     Bearer $JWT`).
6. **Recover from bad deploys with Instant Rollback (`00:15–00:17`)**:
   - If a production push breaks your live URL (e.g., Friday-night error), open
     **Active deployment -> Instant rollback** in Amplify and select the last
     `Succeeded` deployment ID to restore production traffic in seconds (`5 to
     09 seconds` shown).

## Templates / Reusable Patterns

### AWS Amplify Basic Plan Allowances (Shown in Video `00:18–00:28`)

| Resource | Basic (`$0 /mo`) Allowance |
|---|---|
| **Price & Billing Safety** | `$0 /mo`, no credit card to start; pauses until next month when an allowance is hit (`No surprise bills`) |
| **Apps & Backends** | Up to `25` apps (`2` environments each); up to `2` backends (`10` branches total) |
| **Hosting Compute & Memory** | `5` vCPU-hrs compute, `400` GB-hrs memory |
| **Backend Compute & Postgres** | `100` BCU-hrs compute per backend, `1` GB database storage per backend |
| **Bandwidth & Requests** | `100` GB data transfer, `1,000,000` (`1M`) requests/month |
| **Security Included** | AWS WAF and AWS Shield Standard |

### 18 Supported Frameworks Detected via `package.json` (`00:13`)

`next`, `@sveltejs/kit`, `@tanstack/react-start`, `@angular/core`,
`@react-router/dev`, `react-scripts`, `@shopify/hydrogen`, `vitepress`,
`@docusaurus/core`, `gatsby`, `@redwoodjs/core`, `astro`, `@remix-run/dev`,
`nuxt`, `@11ty/eleventy`, `vite`, `@solidjs/start`, `vue`.

## Decision Rules & Pitfalls to Avoid

- **Confirm your AWS identity first**: Never run `aws amplifygen3 create` or
  `deploy` without checking `aws sts get-caller-identity`, especially if you
  manage both personal and work AWS profiles.
- **Expect hard pause on Basic limits**: When a Basic-plan app reaches `1M`
  monthly requests or `100` GB transfer, the app **pauses until next month** to
  prevent surprise bills — upgrade intentionally before expecting continuous
  high-traffic uptime.
- **Keep secrets out of Git**: Store `apikey` and `JWT` tokens in environment
  configuration rather than committing credentials into `amplify.jsonc` or
  `migrations/`.

## Verification Checklist

- [ ] Verified official URL `https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md` before executing instructions
- [ ] Confirmed active AWS account via `aws login` and `aws sts get-caller-identity`
- [ ] Installed `aws-amplify` skill (`aws agent-toolkit add-skill --skill-name aws-amplify`) or ran `aws amplifygen3 create` + `deploy`
- [ ] Confirmed live deployment URL, backend Postgres/Auth/API routes (if added), and Instant Rollback history

---
*Learned from video: `https://www.instagram.com/reel/DhcLKFIJzmC/` (shared via `https://www.instagram.com/share/GT78PRFcd`)*