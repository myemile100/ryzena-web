-- ============================================================================
-- Ryzena Command Center — Complete Supabase Postgres Schema
-- Modules: 01 Analytics | 02 SEO & GEO | 03 Blog Publishing | Enquiries
-- Run this script once in: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Admin authorization helper (evaluated once per query via (select auth.jwt()))
create or replace function public.is_ryzena_admin()
returns boolean
language sql
stable
as $$
  select
    coalesce(((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin', false)
    or lower(coalesce((select auth.jwt()) ->> 'email', '')) in (
      'uchemike027@gmail.com',
      'hello@ryzena.online'
    );
$$;

-- ============================================================================
-- MODULE 01: FIRST-PARTY ANALYTICS (Devices, IP Addresses, Location, AI Bots)
-- ============================================================================
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event_type text not null default 'pageview' check (
    event_type in ('pageview', 'click', 'cta_click', 'form_submit', 'scroll_depth', 'page_exit', 'custom')
  ),
  event_name text,
  path text not null,
  page_title text,
  referrer text,
  referrer_host text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  session_id text not null,
  visitor_id text not null,

  -- Network & Geolocation
  ip_address text,
  country text,
  country_code text,
  region text,
  city text,
  latitude double precision,
  longitude double precision,
  timezone text,

  -- Device, OS & Browser
  device_type text not null default 'desktop' check (
    device_type in ('desktop', 'mobile', 'tablet', 'bot')
  ),
  device_vendor text,
  device_model text,
  os_name text,
  os_version text,
  browser_name text,
  browser_version text,
  screen_width integer,
  screen_height integer,
  language text,

  -- Engagement & Bot Detection
  duration_ms integer,
  scroll_percent smallint check (scroll_percent is null or (scroll_percent >= 0 and scroll_percent <= 100)),
  is_bot boolean not null default false,
  is_ai_bot boolean not null default false,
  bot_name text,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists idx_analytics_events_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_events_type_created on public.analytics_events (event_type, created_at desc);
create index if not exists idx_analytics_events_path_created on public.analytics_events (path, created_at desc);
create index if not exists idx_analytics_events_session on public.analytics_events (session_id);
create index if not exists idx_analytics_events_visitor on public.analytics_events (visitor_id);
create index if not exists idx_analytics_events_country on public.analytics_events (country_code) where country_code is not null;
create index if not exists idx_analytics_events_ai_bot on public.analytics_events (created_at desc) where is_ai_bot = true;

alter table public.analytics_events enable row level security;

drop policy if exists "Public can insert analytics events" on public.analytics_events;
create policy "Public can insert analytics events"
  on public.analytics_events
  for insert
  to anon, authenticated
  with check (
    length(trim(path)) > 0
    and length(trim(session_id)) > 0
    and length(trim(visitor_id)) > 0
  );

drop policy if exists "Admins can read analytics events" on public.analytics_events;
create policy "Admins can read analytics events"
  on public.analytics_events
  for select
  to authenticated
  using (public.is_ryzena_admin());

drop policy if exists "Admins can delete analytics events" on public.analytics_events;
create policy "Admins can delete analytics events"
  on public.analytics_events
  for delete
  to authenticated
  using (public.is_ryzena_admin());

-- ============================================================================
-- MODULE 02: SEO & GEO (Per-page Metadata, Redirects, /llms.txt Settings)
-- ============================================================================
create table if not exists public.seo_pages (
  id bigint generated always as identity primary key,
  path text not null unique,
  meta_title text,
  meta_description text,
  canonical_url text,
  og_image text,
  robots_index boolean not null default true,
  robots_follow boolean not null default true,
  json_ld jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_seo_pages_path on public.seo_pages (path);

alter table public.seo_pages enable row level security;

drop policy if exists "Public can read seo pages" on public.seo_pages;
create policy "Public can read seo pages"
  on public.seo_pages
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage seo pages" on public.seo_pages;
create policy "Admins can manage seo pages"
  on public.seo_pages
  for all
  to authenticated
  using (public.is_ryzena_admin())
  with check (public.is_ryzena_admin());

create table if not exists public.seo_redirects (
  id bigint generated always as identity primary key,
  source_path text not null unique,
  destination_url text not null,
  status_code smallint not null default 301 check (status_code in (301, 302, 307, 308)),
  is_active boolean not null default true,
  hit_count bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.seo_redirects enable row level security;

drop policy if exists "Public can read active redirects" on public.seo_redirects;
create policy "Public can read active redirects"
  on public.seo_redirects
  for select
  to anon, authenticated
  using (is_active = true or public.is_ryzena_admin());

drop policy if exists "Admins can manage redirects" on public.seo_redirects;
create policy "Admins can manage redirects"
  on public.seo_redirects
  for all
  to authenticated
  using (public.is_ryzena_admin())
  with check (public.is_ryzena_admin());

create table if not exists public.geo_settings (
  id integer primary key default 1 check (id = 1),
  brand_summary text not null default 'Ryzena is an independent digital studio crafting brand identity, high-craft websites, WordPress platforms, and creative technology.',
  llms_txt_custom text,
  allow_gptbot boolean not null default true,
  allow_claudebot boolean not null default true,
  allow_perplexitybot boolean not null default true,
  allow_google_extended boolean not null default true,
  organization_json_ld jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.geo_settings enable row level security;

drop policy if exists "Public can read geo settings" on public.geo_settings;
create policy "Public can read geo settings"
  on public.geo_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage geo settings" on public.geo_settings;
create policy "Admins can manage geo settings"
  on public.geo_settings
  for all
  to authenticated
  using (public.is_ryzena_admin())
  with check (public.is_ryzena_admin());

insert into public.geo_settings (id) values (1) on conflict (id) do nothing;

-- ============================================================================
-- MODULE 03: BLOG / INSIGHTS PUBLISHING CMS
-- ============================================================================
create table if not exists public.blog_posts (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_markdown text not null default '',
  category text not null default 'Digital Strategy',
  tags text[] not null default '{}',
  cover_image_url text,
  author_name text not null default 'Ryzena Studio',
  reading_time_minutes smallint not null default 4,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  seo_title text,
  seo_description text,
  geo_summary text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_blog_posts_status_published on public.blog_posts (status, published_at desc);
create index if not exists idx_blog_posts_category on public.blog_posts (category);

alter table public.blog_posts enable row level security;

drop policy if exists "Public can read published blog posts" on public.blog_posts;
create policy "Public can read published blog posts"
  on public.blog_posts
  for select
  to anon, authenticated
  using (status = 'published' or public.is_ryzena_admin());

drop policy if exists "Admins can manage blog posts" on public.blog_posts;
create policy "Admins can manage blog posts"
  on public.blog_posts
  for all
  to authenticated
  using (public.is_ryzena_admin())
  with check (public.is_ryzena_admin());

-- ============================================================================
-- LEADS & NEWSLETTER (Replaces legacy HostBeak PHP endpoints)
-- ============================================================================
create table if not exists public.contact_enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  company text,
  website text,
  project_type text,
  services text[] not null default '{}',
  budget_range text,
  timeline text,
  description text not null,
  target_audience text,
  goals text,
  referral_source text,
  status text not null default 'new' check (status in ('new', 'reviewed', 'replied', 'archived')),
  ip_address text
);

create index if not exists idx_contact_enquiries_created on public.contact_enquiries (created_at desc);

alter table public.contact_enquiries enable row level security;

drop policy if exists "Public can submit contact enquiries" on public.contact_enquiries;
create policy "Public can submit contact enquiries"
  on public.contact_enquiries
  for insert
  to anon, authenticated
  with check (length(trim(full_name)) > 0 and length(trim(email)) > 0);

drop policy if exists "Admins can manage contact enquiries" on public.contact_enquiries;
create policy "Admins can manage contact enquiries"
  on public.contact_enquiries
  for all
  to authenticated
  using (public.is_ryzena_admin())
  with check (public.is_ryzena_admin());

create table if not exists public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email text not null unique,
  source_path text,
  ip_address text
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Public can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers
  for insert
  to anon, authenticated
  with check (length(trim(email)) > 3);

drop policy if exists "Admins can manage newsletter subscribers" on public.newsletter_subscribers;
create policy "Admins can manage newsletter subscribers"
  on public.newsletter_subscribers
  for all
  to authenticated
  using (public.is_ryzena_admin())
  with check (public.is_ryzena_admin());

-- ============================================================================
-- EXPLICIT LEAST-PRIVILEGE GRANTS (Required when auto API grants are off)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant execute on function public.is_ryzena_admin() to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Public write-only tables for anon (RLS + table grants prevent anon reads)
grant insert on public.analytics_events to anon;
grant insert on public.contact_enquiries to anon;
grant insert on public.newsletter_subscribers to anon;

-- Public read-only tables for anon (RLS restricts blog_posts to published)
grant select on public.seo_pages to anon;
grant select on public.seo_redirects to anon;
grant select on public.geo_settings to anon;
grant select on public.blog_posts to anon;

-- Authenticated admin access (RLS strictly enforces public.is_ryzena_admin())
grant select, insert, update, delete on
  public.analytics_events,
  public.seo_pages,
  public.seo_redirects,
  public.geo_settings,
  public.blog_posts,
  public.contact_enquiries,
  public.newsletter_subscribers
to authenticated;

notify pgrst, 'reload schema';
