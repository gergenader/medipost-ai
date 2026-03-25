# CLAUDE.md — Project Configuration

> **Where this file lives:** Root of this project folder (`./CLAUDE.md`)
>
> This file **inherits** from your Global `~/.claude/CLAUDE.md` automatically.
> Only add project-specific details here — don't duplicate your global rules.

---

## Project: MediPost AI
An AI-powered Medicare Advantage content engine that auto-generates CMS-compliant social media posts, customized from broker profiles, and auto-publishes to Facebook, Nextdoor, and more — at scale.

---

## Tech Stack
- **Frontend**: Next.js (App Router)
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Edge Functions for post scheduling + publishing)
- **Database**: Supabase Postgres
- **Auth**: Supabase Auth (broker login, multi-user workspace)
- **Deployment**: Vercel (frontend) + Supabase (backend)
- **AI**: Anthropic Claude API (content generation, CMS compliance checking, variation engine)
- **Social APIs**: Meta Graph API (Facebook), Nextdoor API, LinkedIn API
- **Job Queue**: Supabase pg_cron or Inngest (scheduled post publishing)
- **Storage**: Supabase Storage (generated images, broker logos, brand assets)

---

## Key Commands
```bash
npm run dev         # Dev server (port 3000)
npm run build       # Production build
npm run test        # Run tests
npm run lint        # Lint check
npx supabase gen types typescript --local > src/types/database.ts  # Regen DB types
npx supabase db push                                                # Push migrations
```

---

## File Structure
```
src/
├── components/         — Reusable UI components (PostCard, PlatformBadge, ComplianceTag, etc.)
├── features/
│   ├── broker-profile/ — Broker onboarding, profile fields, license info
│   ├── content-engine/ — Claude prompt logic, variation generation, batch jobs
│   ├── compliance/     — CMS rule sets, disclaimer injection, flagging logic
│   ├── social/         — Platform OAuth, post scheduling, publish queue
│   └── library/        — Saved posts, favorites, content calendar
├── hooks/              — Custom React hooks (useProfile, usePostQueue, useCompliance)
├── lib/
│   ├── claude.ts       — Anthropic API client + prompt templates
│   ├── meta.ts         — Facebook / Instagram Graph API helpers
│   ├── nextdoor.ts     — Nextdoor API helpers
│   └── cms-rules.ts    — CMS MA marketing compliance logic + disclaimers
├── pages/ (or app/)    — Route-level page components
├── types/              — TypeScript type definitions (Post, BrokerProfile, Platform, etc.)
└── styles/             — Global styles and theme config
supabase/
├── migrations/         — Database migration files
└── functions/
    ├── publish-post/   — Edge function: fires on schedule to push posts to platforms
    └── generate-batch/ — Edge function: Claude batch content generation job
tools/
├── generate_variations.py  — CLI script to bulk-generate post variations via Claude API
├── check_compliance.py     — Run CMS compliance check on a batch of posts
└── seed_templates.py       — Seed DB with starter prompt templates per post type
workflows/
├── onboard_broker.md       — Steps to configure a new broker profile end-to-end
├── generate_content.md     — How to trigger and review a content generation batch
├── publish_post.md         — Scheduling + manual publish SOP
└── compliance_review.md    — Pre-publish CMS compliance check process
.tmp/                   — Disposable temp files: scraped content, batch exports, drafts
```

---

## WAT Framework — Project Context

This project runs on the **WAT architecture** (Workflows, Agents, Tools).

### Workflows in Use
- `workflows/onboard_broker.md` — Run when adding a new broker; sets up profile, brand, license data, connected platforms
- `workflows/generate_content.md` — Trigger a bulk content generation job (100–500+ variations) for a broker
- `workflows/publish_post.md` — Schedule or immediately publish an approved post to one or more platforms
- `workflows/compliance_review.md` — Pre-publish checklist: CMS rules, required disclaimers, forbidden phrases

### Tools Available
- `tools/generate_variations.py` — Takes a broker profile + content type → returns N CMS-compliant post variations via Claude
- `tools/check_compliance.py` — Batch-checks a set of posts against CMS MA marketing guidelines; flags violations
- `tools/seed_templates.py` — Seeds the DB with base prompt templates for each post type (awareness, enrollment, event, etc.)
- Check here before building anything new — the script may already exist

### Deliverable Destinations
- **Published posts** → Facebook, Nextdoor, LinkedIn (via platform APIs)
- **Content library** → Supabase DB (broker-scoped, filterable, sortable)
- **Exports / reviews** → Google Sheets or CSV download from app UI
- **Temp batch outputs** → `.tmp/` — disposable, not committed

---

## Architecture Notes
- **Broker Profile** is the source of truth for all content personalization — name, NPN, headshot, service area, plan carriers, brand colors, tone preference, and disclaimer boilerplate all flow from here
- **Content Generation Flow**: Broker profile → prompt builder (`lib/claude.ts`) → Claude API → compliance check (`cms-rules.ts`) → saved to `posts` table → surfaced in library UI
- **Variation Engine**: Claude generates 50–500 post variations per batch using structured prompts with randomized hooks, CTAs, formats, and tones — all within CMS guardrails
- **CMS Compliance Layer**: `lib/cms-rules.ts` enforces Medicare Advantage marketing rules — required disclaimers, forbidden phrases (e.g., "free", "guaranteed"), plan-specific language rules, and enrollment period restrictions
- **Platform Adapters**: Each social platform has its own adapter in `lib/` handling auth, character limits, image specs, and API quirks
- **Supabase RLS**: All `posts`, `profiles`, and `scheduled_posts` tables are row-locked to the authenticated broker's workspace — brokers cannot see each other's content
- **Scheduling**: `supabase/functions/publish-post` fires on a cron to check `scheduled_posts` and push to connected platforms — idempotent, retries on failure
- **Post Types Supported**: Awareness, Open Enrollment, SEP reminders, Plan comparison teasers, Event promotion, Educational (Medicare 101), Testimonial-style, Holiday/seasonal

---

## Environment Variables
- All vars live in `.env.local` (never committed — listed in `.gitignore`)
- See `.env.example` for required variable names and placeholder values
- Confirm `.env.local` is in `.gitignore` before first commit: `git status`

### Required Variables (no real values here — reference `.env.example`)
```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Anthropic
ANTHROPIC_API_KEY=

# Meta (Facebook/Instagram)
META_APP_ID=
META_APP_SECRET=
META_ACCESS_TOKEN=

# Nextdoor
NEXTDOOR_CLIENT_ID=
NEXTDOOR_CLIENT_SECRET=

# LinkedIn (optional)
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=

# App
NEXT_PUBLIC_APP_URL=
CRON_SECRET=         # Used to authenticate pg_cron edge function calls
```

---

## Project Security
- **NEVER** hardcode API keys, access tokens, or platform credentials in source code
- All credentials come from `.env.local` via `process.env` (Next.js server) or `NEXT_PUBLIC_` prefix (client-safe only)
- Supabase RLS enabled on all tables — broker data is fully isolated by workspace
- Meta and Nextdoor OAuth tokens stored encrypted in Supabase, scoped per broker
- CMS compliance violations must **block publishing** — a non-compliant post should never reach a platform API
- If any API key is exposed: rotate immediately — deleting the line from code is not enough
- NPN (National Producer Number) is PII — never log it, never expose it in client-side responses

---

## CMS Compliance Rules (Critical)
These are non-negotiable for every generated post. Claude must enforce these at generation time AND the compliance checker must validate before publish:

- **Required disclaimer on all MA content**: `"[Broker Name] is not connected with or endorsed by the U.S. government or the federal Medicare program."`
- **Forbidden words/phrases**: "free" (standalone), "guaranteed", "best plan", "unlimited", "no cost" (without context)
- **Enrollment period rules**: Posts referencing enrollment must only go live during AEP (Oct 15–Dec 7), OEP (Jan 1–Mar 31), or a valid SEP window
- **No specific plan benefit claims** unless the plan name and carrier are explicitly included and accurate
- **No urgency manipulation**: Avoid false scarcity language
- Reference: CMS Medicare Communications and Marketing Guidelines (MCMG) — latest version

---

## Brand / Design Rules
- **Design system**: shadcn/ui — never raw HTML inputs or buttons
- **Cards**: white background, medium border radius, soft shadow, no hard border
- **Post Preview Cards**: render a live mockup of how the post will look on each platform
- **Compliance badges**: green (compliant), yellow (review needed), red (blocked)
- **Tone options exposed to broker**: Professional, Warm & Friendly, Community-Focused, Educational
- Brand colors, logo, and font are pulled from broker profile and applied to any image templates

---

## Reference Files (Point — Don't Dump)
- CMS MCMG guidelines → `./docs/cms-mcmg.md`
- Claude prompt templates → `./docs/prompt-templates.md`
- Platform API notes → `./docs/platform-api-reference.md`
- Database schema → `./supabase/migrations/`
- Workflow SOPs → `./workflows/`
- Post type definitions → `./docs/post-types.md`

---

## Current Status
- **Built**: Nothing yet — greenfield project
- **In Progress**: Project scaffolding, CLAUDE.md setup, tech stack decisions
- **Known Bugs**: N/A
- **Next Up**: Supabase schema design (brokers, posts, platforms, scheduled_posts), broker onboarding flow, Claude prompt template for first post type (AEP awareness)

---

## Error Handling Protocol (Project-Specific)
If a tool or workflow fails in this project:
1. Read the full error — don't skip the stack trace
2. Check if the issue is in the content generation layer, compliance layer, or platform publish layer — they fail differently
3. If it involves a paid API call (Anthropic, Meta, Nextdoor), **ask before retrying** — these can burn quota
4. CMS compliance failures are **silent by design** — they should block, not error. If something published that shouldn't have, treat it as P0
5. Fix, verify, then update the relevant `workflows/` file with what you learned
6. Document platform API rate limits, token expiry behavior, and CMS edge cases — this stuff bites twice
