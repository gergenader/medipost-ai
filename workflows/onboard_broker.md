# Workflow: Onboard New Broker

## Purpose
Set up a new broker profile end-to-end so they can generate and publish content.

## Steps

### 1. Create Account
- Broker signs up via Supabase Auth (email/password)
- A `broker_profiles` row is auto-created via database trigger or onboarding flow

### 2. Complete Profile
- **Required fields**: Name, email, phone, NPN, service areas, plan carriers
- **Brand settings**: Upload logo, set primary/secondary/accent colors
- **Tone preference**: Choose from Professional, Warm & Friendly, Community-Focused, Educational
- **Disclaimer text**: Auto-populated with CMS default, editable

### 3. Connect Platforms
- **Facebook**: OAuth flow via Meta Graph API → stores page access token + page ID
- **Nextdoor**: OAuth flow → stores access/refresh tokens
- **LinkedIn** (optional): OAuth flow → stores tokens

### 4. Verify Setup
- [ ] Profile fields complete
- [ ] At least one platform connected
- [ ] Disclaimer text present
- [ ] NPN validated (format check)

### 5. Generate First Batch
- Trigger a small test batch (5-10 posts) to verify content quality
- Review compliance status of generated posts
- Approve and schedule or publish one post as a smoke test

## Notes
- NPN is PII — never log it or expose in client responses
- Platform tokens are encrypted at rest in Supabase
- Broker data is workspace-scoped via RLS
