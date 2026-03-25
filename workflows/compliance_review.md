# Workflow: Compliance Review

## Purpose
Pre-publish CMS compliance check to ensure every post meets Medicare Advantage marketing guidelines.

## When to Run
- Automatically after every AI content generation
- Before every publish action (scheduled or immediate)
- After any manual edit to post content
- On-demand via the compliance check API

## Compliance Rules Checked

### 1. Required Disclaimer
Every MA post must include:
> "[Broker Name] is not connected with or endorsed by the U.S. government or the federal Medicare program."

**Result if missing**: BLOCKED

### 2. Forbidden Phrases
- "free" (standalone, not in "free to" / "free from")
- "guaranteed"
- "best plan"
- "unlimited"
- "no cost" (without qualifying context)

**Result if found**: BLOCKED

### 3. Urgency/Scarcity Language
- "act now", "limited time", "don't miss out", "hurry"
- "only X spots", "before it's too late", "last chance"

**Result if found**: BLOCKED

### 4. Enrollment Period Compliance
- Posts referencing enrollment must be scheduled within:
  - AEP: October 15 - December 7
  - OEP: January 1 - March 31
  - Valid SEP window (must be documented)

**Result if outside window**: BLOCKED

### 5. Benefit Claims Without Plan Name
- Posts mentioning specific benefits (dental, vision, hearing, Rx, etc.)
- Must name the specific plan and carrier

**Result if no plan named**: WARNING (review needed)

## Compliance Statuses
- **Compliant** (green): All checks pass, ready to publish
- **Review Needed** (yellow): Warnings present, needs human review before publish
- **Blocked** (red): Violations found, cannot publish until fixed

## API Endpoint
`POST /api/compliance-check`
```json
{
  "content": "Post text here...",
  "scheduled_at": "2026-10-20T10:00:00Z"
}
```

## Notes
- Compliance failures are silent blockers, not errors — they prevent publish without crashing
- A blocked post that somehow reaches a platform API is a P0 incident
- Keep CMS MCMG reference up to date — rules change annually
