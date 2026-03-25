-- ============================================================================
-- MediPost AI — Initial Database Schema
-- Migration: 20260324000000_initial_schema.sql
--
-- Tables: broker_profiles, posts, scheduled_posts, platform_connections,
--         prompt_templates
-- Includes: RLS policies, indexes, updated_at trigger
-- ============================================================================


-- --------------------------------------------------------------------------
-- 1. Trigger function: auto-update updated_at on row modification
-- --------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- --------------------------------------------------------------------------
-- 2. broker_profiles — source of truth for broker personalization
-- --------------------------------------------------------------------------
create table public.broker_profiles (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users on delete cascade,
  name            text not null,
  email           text not null,
  npn             text,                          -- National Producer Number (PII — never expose client-side)
  phone           text,
  headshot_url    text,
  service_areas   text[] default '{}',
  plan_carriers   text[] default '{}',
  brand_primary   text default '#1e40af',
  brand_secondary text default '#3b82f6',
  brand_accent    text default '#60a5fa',
  logo_url        text,
  tone_preference text default 'professional'
    check (tone_preference in ('professional', 'warm', 'community', 'educational')),
  disclaimer_text text,
  workspace_id    uuid default gen_random_uuid(),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now(),

  constraint broker_profiles_user_id_unique unique (user_id)
);

-- Auto-update updated_at
create trigger broker_profiles_updated_at
  before update on public.broker_profiles
  for each row execute function public.handle_updated_at();

comment on table public.broker_profiles is
  'Broker profiles — one per authenticated user. Drives all content personalization.';


-- --------------------------------------------------------------------------
-- 3. posts — generated content items tied to a broker
-- --------------------------------------------------------------------------
create table public.posts (
  id                  uuid primary key default gen_random_uuid(),
  broker_id           uuid not null references public.broker_profiles on delete cascade,
  content             text not null,
  post_type           text not null
    check (post_type in (
      'awareness', 'open_enrollment', 'sep_reminder', 'plan_comparison',
      'event_promotion', 'educational', 'testimonial', 'seasonal'
    )),
  platform            text not null
    check (platform in ('facebook', 'nextdoor', 'linkedin')),
  compliance_status   text default 'review_needed'
    check (compliance_status in ('compliant', 'review_needed', 'blocked')),
  compliance_notes    text[] default '{}',
  disclaimer_included boolean default false,
  scheduled_at        timestamptz,
  published_at        timestamptz,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- Auto-update updated_at
create trigger posts_updated_at
  before update on public.posts
  for each row execute function public.handle_updated_at();

comment on table public.posts is
  'AI-generated social media posts. Each belongs to a broker and targets one platform.';


-- --------------------------------------------------------------------------
-- 4. scheduled_posts — publish queue entries
-- --------------------------------------------------------------------------
create table public.scheduled_posts (
  id            uuid primary key default gen_random_uuid(),
  post_id       uuid not null references public.posts on delete cascade,
  platform      text not null
    check (platform in ('facebook', 'nextdoor', 'linkedin')),
  scheduled_at  timestamptz not null,
  status        text default 'pending'
    check (status in ('pending', 'publishing', 'published', 'failed')),
  retry_count   int default 0,
  error_message text,
  created_at    timestamptz default now()
);

comment on table public.scheduled_posts is
  'Publish queue. The publish-post edge function polls pending rows on a cron.';


-- --------------------------------------------------------------------------
-- 5. platform_connections — OAuth tokens per broker per platform
-- --------------------------------------------------------------------------
create table public.platform_connections (
  id               uuid primary key default gen_random_uuid(),
  broker_id        uuid not null references public.broker_profiles on delete cascade,
  platform         text not null
    check (platform in ('facebook', 'nextdoor', 'linkedin')),
  access_token     text not null,
  refresh_token    text,
  token_expires_at timestamptz,
  page_id          text,
  connected_at     timestamptz default now(),
  is_active        boolean default true,

  constraint platform_connections_broker_platform_unique unique (broker_id, platform)
);

comment on table public.platform_connections is
  'Encrypted OAuth tokens for each broker''s connected social platforms.';


-- --------------------------------------------------------------------------
-- 6. prompt_templates — reusable Claude prompt templates by post type
-- --------------------------------------------------------------------------
create table public.prompt_templates (
  id         uuid primary key default gen_random_uuid(),
  post_type  text not null
    check (post_type in (
      'awareness', 'open_enrollment', 'sep_reminder', 'plan_comparison',
      'event_promotion', 'educational', 'testimonial', 'seasonal'
    )),
  platform   text
    check (platform is null or platform in ('facebook', 'nextdoor', 'linkedin')),
  template   text not null,
  variables  text[] default '{}',
  is_active  boolean default true,
  created_at timestamptz default now()
);

comment on table public.prompt_templates is
  'Prompt templates for Claude content generation, organized by post type and optional platform.';


-- ============================================================================
-- INDEXES
-- ============================================================================

-- Fast lookups on broker foreign keys
create index idx_posts_broker_id on public.posts (broker_id);
create index idx_platform_connections_broker_id on public.platform_connections (broker_id);
create index idx_scheduled_posts_post_id on public.scheduled_posts (post_id);

-- Cron job query: find pending posts due for publishing
create index idx_scheduled_posts_status_scheduled_at
  on public.scheduled_posts (status, scheduled_at)
  where status = 'pending';

-- Prompt template lookups
create index idx_prompt_templates_post_type on public.prompt_templates (post_type);


-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
alter table public.broker_profiles     enable row level security;
alter table public.posts               enable row level security;
alter table public.scheduled_posts     enable row level security;
alter table public.platform_connections enable row level security;
alter table public.prompt_templates    enable row level security;


-- --------------------------------------------------------------------------
-- broker_profiles: users can only access their own profile
-- --------------------------------------------------------------------------
create policy "broker_profiles_select_own"
  on public.broker_profiles for select
  using (user_id = auth.uid());

create policy "broker_profiles_insert_own"
  on public.broker_profiles for insert
  with check (user_id = auth.uid());

create policy "broker_profiles_update_own"
  on public.broker_profiles for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "broker_profiles_delete_own"
  on public.broker_profiles for delete
  using (user_id = auth.uid());


-- --------------------------------------------------------------------------
-- posts: users can access posts belonging to their broker profile
-- --------------------------------------------------------------------------
create policy "posts_select_own"
  on public.posts for select
  using (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );

create policy "posts_insert_own"
  on public.posts for insert
  with check (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );

create policy "posts_update_own"
  on public.posts for update
  using (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  )
  with check (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );

create policy "posts_delete_own"
  on public.posts for delete
  using (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );


-- --------------------------------------------------------------------------
-- scheduled_posts: access through the posts join (same broker ownership)
-- --------------------------------------------------------------------------
create policy "scheduled_posts_select_own"
  on public.scheduled_posts for select
  using (
    post_id in (
      select p.id from public.posts p
      join public.broker_profiles bp on bp.id = p.broker_id
      where bp.user_id = auth.uid()
    )
  );

create policy "scheduled_posts_insert_own"
  on public.scheduled_posts for insert
  with check (
    post_id in (
      select p.id from public.posts p
      join public.broker_profiles bp on bp.id = p.broker_id
      where bp.user_id = auth.uid()
    )
  );

create policy "scheduled_posts_update_own"
  on public.scheduled_posts for update
  using (
    post_id in (
      select p.id from public.posts p
      join public.broker_profiles bp on bp.id = p.broker_id
      where bp.user_id = auth.uid()
    )
  )
  with check (
    post_id in (
      select p.id from public.posts p
      join public.broker_profiles bp on bp.id = p.broker_id
      where bp.user_id = auth.uid()
    )
  );

create policy "scheduled_posts_delete_own"
  on public.scheduled_posts for delete
  using (
    post_id in (
      select p.id from public.posts p
      join public.broker_profiles bp on bp.id = p.broker_id
      where bp.user_id = auth.uid()
    )
  );


-- --------------------------------------------------------------------------
-- platform_connections: users can manage their own connections
-- --------------------------------------------------------------------------
create policy "platform_connections_select_own"
  on public.platform_connections for select
  using (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );

create policy "platform_connections_insert_own"
  on public.platform_connections for insert
  with check (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );

create policy "platform_connections_update_own"
  on public.platform_connections for update
  using (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  )
  with check (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );

create policy "platform_connections_delete_own"
  on public.platform_connections for delete
  using (
    broker_id in (
      select id from public.broker_profiles where user_id = auth.uid()
    )
  );


-- --------------------------------------------------------------------------
-- prompt_templates: all authenticated users can read (no write from client)
-- --------------------------------------------------------------------------
create policy "prompt_templates_select_authenticated"
  on public.prompt_templates for select
  using (auth.role() = 'authenticated');
