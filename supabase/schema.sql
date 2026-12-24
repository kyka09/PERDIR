-- ============================================================================
-- COURS AUDIO APP — SCHÉMA SUPABASE COMPLET + POLITIQUES RLS STRICTES
-- Exécutez ce script dans Supabase -> SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (liés à auth.users, gestion login, rôle admin & rappels)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  login text not null unique,
  role text not null default 'user' check (role in ('user', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  reminders_enabled boolean not null default true,
  preferences jsonb not null default '{"language":"fr","theme":"dark","showAnnalesTab":true,"showCloudBadge":true,"compactMode":false,"tabOrder":["courses","annales"]}'::jsonb,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Fonction helper RLS sécurisée pour vérifier le rôle admin sans récursion
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and status = 'active'
  );
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Trigger automatique à la création d'un utilisateur Supabase Auth
-- Sécurité : le rôle est TOUJOURS forcé à 'user' à l'inscription (jamais lu depuis raw_user_meta_data)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_login text;
begin
  base_login := coalesce(
    nullif(trim(new.raw_user_meta_data->>'login'), ''),
    split_part(new.email, '@', 1)
  );
  insert into public.profiles (id, email, login, role, status, last_login_at)
  values (
    new.id,
    new.email,
    base_login,
    'user',
    'active',
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. COURSES (Audio 1 Lecture, Audio 2 Analyse, Fiche Dev. Construit, Quiz 30 Q)
-- ----------------------------------------------------------------------------
create table if not exists public.courses (
  id text primary key,
  title text not null,
  subject text not null,
  folder text not null default 'cle_usb_cours',
  summary text not null default '',
  source_doc_name text,
  source_doc_url text,
  audio1_url text,
  audio1_duration_sec integer not null default 0,
  audio1_transcript jsonb not null default '[]'::jsonb,
  audio2_url text,
  audio2_duration_sec integer not null default 0,
  audio2_transcript jsonb not null default '[]'::jsonb,
  fiche_dev_construit jsonb not null default '{}'::jsonb,
  quiz_questions jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. USER COURSE PROGRESS (Sync multi-appareils : statut, timestamp, score 30Q)
-- ----------------------------------------------------------------------------
create table if not exists public.user_course_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  status text not null default 'a_ecouter' check (status in ('a_ecouter', 'en_cours', 'maitrise')),
  last_audio_track integer not null default 1 check (last_audio_track in (1, 2)),
  last_timestamp_sec numeric(10, 2) not null default 0,
  best_quiz_score integer not null default 0 check (best_quiz_score >= 0 and best_quiz_score <= 30),
  quiz_attempts integer not null default 0,
  is_favorite boolean not null default false,
  first_listened_at timestamptz,
  last_listened_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- ----------------------------------------------------------------------------
-- 4. TIMESTAMPED NOTES (Notes horodatées cliquables ex: 02:45)
-- ----------------------------------------------------------------------------
create table if not exists public.timestamped_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  audio_track integer not null default 1 check (audio_track in (1, 2)),
  timestamp_sec numeric(10, 2) not null default 0,
  content text not null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. ANNALES & CORRECTIONS STRICTES DE COPIES DÉPOSÉES
-- ----------------------------------------------------------------------------
create table if not exists public.annales (
  id text primary key,
  year integer not null,
  title text not null,
  exam_type text not null,
  theme text not null,
  role_context text not null default '',
  subject_url text,
  official_correction text not null,
  rubric jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.annale_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  annale_id text not null references public.annales(id) on delete cascade,
  file_name text not null,
  file_url text,
  extracted_text text not null,
  strict_score numeric(4, 2) not null check (strict_score >= 0 and strict_score <= 20),
  feedback jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. RAPPELS E-MAIL (RÉPÉTITION ESPACÉE J+1, J+3, J+7)
-- ----------------------------------------------------------------------------
create table if not exists public.email_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  stage text not null check (stage in ('J+1', 'J+3', 'J+7')),
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'sent', 'cancelled', 'failed')),
  error_message text,
  created_at timestamptz not null default now(),
  unique (user_id, course_id, stage)
);

-- Planification automatique des rappels J+1, J+3, J+7 après écoute d'un cours
create or replace function public.schedule_spaced_reminders()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.first_listened_at is not null and (old is null or old.first_listened_at is null) then
    insert into public.email_reminders (user_id, course_id, stage, scheduled_for)
    values
      (new.user_id, new.course_id, 'J+1', new.first_listened_at + interval '1 day'),
      (new.user_id, new.course_id, 'J+3', new.first_listened_at + interval '3 days'),
      (new.user_id, new.course_id, 'J+7', new.first_listened_at + interval '7 days')
    on conflict (user_id, course_id, stage) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_schedule_reminders on public.user_course_progress;
create trigger trg_schedule_reminders
  after insert or update of first_listened_at on public.user_course_progress
  for each row execute procedure public.schedule_spaced_reminders();
revoke all on function public.schedule_spaced_reminders() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. ACTIVITY LOGS (Journal d'activité pour /admin)
-- ----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  actor_login text,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_progress_user on public.user_course_progress(user_id);
create index if not exists idx_notes_user_course on public.timestamped_notes(user_id, course_id);
create index if not exists idx_reminders_due on public.email_reminders(status, scheduled_for);
create index if not exists idx_logs_created on public.activity_logs(created_at desc);

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) STRICTES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.user_course_progress enable row level security;
alter table public.timestamped_notes enable row level security;
alter table public.annales enable row level security;
alter table public.annale_submissions enable row level security;
alter table public.email_reminders enable row level security;
alter table public.activity_logs enable row level security;

-- PROFILES
create policy "profiles_select_self_or_admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles_update_self_or_admin" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (
    public.is_admin()
    or (id = (select auth.uid()) and role = 'user' and status = 'active')
  );

create policy "profiles_delete_admin_only" on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- COURSES (publiés visibles à tous, gestion réservée à admin)
create policy "courses_select_published_or_admin" on public.courses
  for select to anon, authenticated
  using (is_published = true or public.is_admin());

create policy "courses_write_admin_only" on public.courses
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- USER COURSE PROGRESS
create policy "progress_own_or_admin" on public.user_course_progress
  for all to authenticated
  using (user_id = (select auth.uid()) or public.is_admin())
  with check (user_id = (select auth.uid()) or public.is_admin());

-- TIMESTAMPED NOTES
create policy "notes_own_or_admin" on public.timestamped_notes
  for all to authenticated
  using (user_id = (select auth.uid()) or public.is_admin())
  with check (user_id = (select auth.uid()) or public.is_admin());

-- ANNALES
create policy "annales_select_published_or_admin" on public.annales
  for select to anon, authenticated
  using (is_published = true or public.is_admin());

create policy "annales_write_admin_only" on public.annales
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ANNALE SUBMISSIONS
create policy "submissions_own_or_admin" on public.annale_submissions
  for all to authenticated
  using (user_id = (select auth.uid()) or public.is_admin())
  with check (user_id = (select auth.uid()) or public.is_admin());

-- EMAIL REMINDERS
create policy "reminders_own_or_admin" on public.email_reminders
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "reminders_admin_write" on public.email_reminders
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ACTIVITY LOGS
create policy "logs_insert_authenticated" on public.activity_logs
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "logs_select_admin_only" on public.activity_logs
  for select to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. STORAGE BUCKETS (Exécutable si l'extension storage est active)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('course-audios', 'course-audios', true),
  ('course-documents', 'course-documents', true),
  ('annale-submissions', 'annale-submissions', false)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 10. ADMIN AUDIT LOGS, SITE SETTINGS & OFFLINE SYNC IDEMPOTENCY
-- ----------------------------------------------------------------------------
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_login text not null,
  action text not null,
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.admin_audit_logs enable row level security;
create policy "admin_audit_select_admin_only" on public.admin_audit_logs
  for select to authenticated using (public.is_admin());
create policy "admin_audit_insert_admin_only" on public.admin_audit_logs
  for insert to authenticated with check (public.is_admin());

create table if not exists public.site_settings (
  id text primary key default 'global',
  registrations_open boolean not null default true,
  maintenance_banner text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id, registrations_open, maintenance_banner)
values ('global', true, '') on conflict (id) do nothing;
alter table public.site_settings enable row level security;
create policy "site_settings_select_public" on public.site_settings
  for select to anon, authenticated using (true);
create policy "site_settings_write_admin_only" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.sync_mutations (
  client_mutation_id uuid primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  mutation_type text not null,
  status text not null default 'synced',
  applied_at timestamptz not null default now()
);
alter table public.sync_mutations enable row level security;
create policy "sync_mutations_own_or_admin" on public.sync_mutations
  for all to authenticated
  using (user_id = (select auth.uid()) or public.is_admin())
  with check (user_id = (select auth.uid()) or public.is_admin());
