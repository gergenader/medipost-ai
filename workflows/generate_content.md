# Workflow: Generate Content Batch

## Purpose
Trigger a bulk content generation job that produces CMS-compliant post variations for a broker.

## Steps

### 1. Select Parameters
- **Broker**: Select from dropdown (or auto-select if single-broker workspace)
- **Post type**: Awareness, Open Enrollment, SEP Reminder, Plan Comparison, Event Promotion, Educational, Testimonial, Seasonal
- **Platform**: Facebook, Nextdoor, or LinkedIn (affects character limits)
- **Count**: Number of variations (default: 50, max: 500)
- **Tone override** (optional): Override broker's default tone for this batch
- **Custom instructions** (optional): Additional context for Claude

### 2. Generate
- API call to `/api/generate` with selected parameters
- Claude generates posts sequentially using broker profile context
- Each post is compliance-checked immediately after generation

### 3. Review Results
- Dashboard shows generation results:
  - Total generated
  - Compliant (green) — ready to publish
  - Review needed (yellow) — has warnings, needs human review
  - Blocked (red) — CMS violations found, cannot publish
- Posts saved to `posts` table, visible in Content Library

### 4. Post-Generation Actions
- **Approve**: Mark review-needed posts as compliant after manual review
- **Edit**: Modify post content, re-run compliance check
- **Schedule**: Queue compliant posts for publishing
- **Delete**: Remove unwanted posts

## Notes
- Each Claude API call costs tokens — confirm batch size before generating
- Blocked posts are saved for reference but cannot be scheduled or published
- Enrollment-period posts are blocked if scheduled outside AEP/OEP/valid SEP
