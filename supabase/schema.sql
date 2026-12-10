-- ILMU+ Supabase schema
-- Run this in Supabase SQL Editor after creating a project.
-- SECURITY: admin privileges are maintained in a private table; users cannot self-promote.
create extension if not exists pgcrypto;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
revoke all on private.admin_users from public, anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.admin_users a
    where a.user_id = (select auth.uid())
  );
$$;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text not null default '',
  content jsonb not null default '[]'::jsonb,
  references_list jsonb not null default '[]'::jsonb,
  reading_minutes integer not null default 5 check (reading_minutes between 1 and 120),
  review_status text not null default 'draft' check (review_status in ('draft','in_review','approved')),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(module_id, slug)
);

-- Quiz answer keys are never exposed through anonymous/public SELECT.
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  prompt text not null,
  explanation text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  option_text text not null,
  is_correct boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_key text not null,
  completed_at timestamptz not null default now(),
  primary key(user_id, lesson_key)
);
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  score integer not null default 0 check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  attempted_at timestamptz not null default now()
);
create table if not exists public.bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, lesson_id)
);

-- Profiles are created with no privileged role field.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name',''));
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_options enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.bookmarks enable row level security;

-- Public can read only published learning content.
drop policy if exists "Public read published modules" on public.modules;
create policy "Public read published modules" on public.modules for select to anon, authenticated using (is_published or private.is_admin());
drop policy if exists "Admins manage modules" on public.modules;
create policy "Admins manage modules" on public.modules for all to authenticated using (private.is_admin()) with check (private.is_admin());

drop policy if exists "Public read published lessons" on public.lessons;
create policy "Public read published lessons" on public.lessons for select to anon, authenticated using (
  (is_published and exists (select 1 from public.modules m where m.id = module_id and m.is_published))
  or private.is_admin()
);
drop policy if exists "Admins manage lessons" on public.lessons;
create policy "Admins manage lessons" on public.lessons for all to authenticated using (private.is_admin()) with check (private.is_admin());

-- Question and option tables are admin-only. A future Edge Function should return
-- question text/options without is_correct, then validate answers server-side.
drop policy if exists "Admins manage quiz questions" on public.quiz_questions;
create policy "Admins manage quiz questions" on public.quiz_questions for all to authenticated using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Admins manage quiz options" on public.quiz_options;
create policy "Admins manage quiz options" on public.quiz_options for all to authenticated using (private.is_admin()) with check (private.is_admin());

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()) or private.is_admin());
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "Users manage own progress" on public.lesson_progress;
create policy "Users manage own progress" on public.lesson_progress for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users manage own attempts" on public.quiz_attempts;
create policy "Users manage own attempts" on public.quiz_attempts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "Users manage own bookmarks" on public.bookmarks;
create policy "Users manage own bookmarks" on public.bookmarks for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Admin bootstrap: after the first trusted admin account signs up, run:
-- insert into private.admin_users(user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
-- Never place a service_role key in browser JavaScript.


-- Explicit Data API grants. RLS remains the row-level security boundary.
grant select on public.modules, public.lessons to anon, authenticated;
grant insert, update, delete on public.modules, public.lessons to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lesson_progress, public.quiz_attempts, public.bookmarks to authenticated;
grant select, insert, update, delete on public.quiz_questions, public.quiz_options to authenticated;
