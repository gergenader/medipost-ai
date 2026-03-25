# Workflow: Publish Post

## Purpose
Schedule or immediately publish a compliant post to one or more social platforms.

## Prerequisites
- Post must have `compliance_status = 'compliant'`
- Target platform must be connected in `platform_connections`
- Platform access token must be valid (not expired)

## Steps

### 1. Select Post
- From Content Library, select a compliant post
- Verify compliance badge is green

### 2. Choose Publish Method

#### Immediate Publish
- Click "Publish Now" on the post card
- Calls platform adapter (Meta, Nextdoor, or LinkedIn API)
- Sets `published_at` timestamp on success
- Shows success/error notification

#### Scheduled Publish
- Click "Schedule" on the post card
- Select date and time (must be in the future)
- For enrollment posts: date must fall within valid enrollment period
- Creates `scheduled_posts` row with status `pending`
- `supabase/functions/publish-post` cron picks it up at scheduled time

### 3. Publishing Flow (Cron)
1. Cron fires every 5 minutes
2. Queries `scheduled_posts` where `status = 'pending'` AND `scheduled_at <= now()`
3. For each post:
   - Fetch platform connection + access token
   - Re-run compliance check (final gate)
   - Call platform API
   - On success: update status to `published`, set `published_at`
   - On failure: increment `retry_count`, set `error_message`
   - After 3 failures: mark as `failed`

### 4. Error Handling
- Token expired → attempt refresh, if fails mark connection as inactive
- API rate limit → back off, retry on next cron cycle
- Compliance re-check fails → block publish, notify broker

## Notes
- Publishing is idempotent — duplicate publish attempts are safe
- All publish attempts are logged for audit
- CRON_SECRET authenticates edge function calls
