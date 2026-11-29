-- LinguaMaster V14 — initial user-owned data schema.
-- Already applied to project ezqyjcfngcpfeikzdqcu on 2026-11-29.
-- Run only on a NEW project, not twice on the same database.
create table public.lm_profiles(
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default 'მოსწავლე',
 native_language text not null default 'ka' check(native_language='ka'),
 target_language text not null default 'de' check(target_language in ('de','en','es','fr','it')),
 current_level text not null default 'A1' check(current_level in ('A1','A2','B1','B2','C1','C2')),
 daily_goal integer not null default 15 check(daily_goal between 1 and 100),
 updated_at timestamptz not null default now()
);
create table public.lm_word_progress(
 user_id uuid not null references auth.users(id) on delete cascade,
 language text not null check(language in ('de','en','es','fr','it')),
 word_id text not null,
 learned boolean not null default false,
 favorite boolean not null default false,
 review_count integer not null default 0 check(review_count>=0),
 updated_at timestamptz not null default now(),
 primary key(user_id,language,word_id)
);
create table public.lm_lesson_progress(
 user_id uuid not null references auth.users(id) on delete cascade,
 language text not null check(language in ('de','en','es','fr','it')),
 level text not null check(level in ('A1','A2','B1','B2','C1','C2')),
 lesson_id text not null,
 progress_percent integer not null default 0 check(progress_percent between 0 and 100),
 completed_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key(user_id,language,level,lesson_id)
);
create table public.lm_study_events(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 language text not null check(language in ('de','en','es','fr','it')),
 event_type text not null check(event_type in ('quiz_completed','exercise_completed','lesson_completed','word_learned','word_forgotten')),
 score integer check(score is null or score between 0 and 100),
 details jsonb not null default '{}'::jsonb,
 occurred_at timestamptz not null default now()
);
create index lm_study_events_user_date_idx on public.lm_study_events(user_id,occurred_at desc);
alter table public.lm_profiles enable row level security;
alter table public.lm_word_progress enable row level security;
alter table public.lm_lesson_progress enable row level security;
alter table public.lm_study_events enable row level security;
revoke all on public.lm_profiles,public.lm_word_progress,public.lm_lesson_progress,public.lm_study_events from anon;
grant select,insert,update,delete on public.lm_profiles,public.lm_word_progress,public.lm_lesson_progress to authenticated;
grant select,insert on public.lm_study_events to authenticated;
create policy lm_profiles_select_own on public.lm_profiles for select to authenticated using ((select auth.uid())=user_id);
create policy lm_profiles_insert_own on public.lm_profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy lm_profiles_update_own on public.lm_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy lm_profiles_delete_own on public.lm_profiles for delete to authenticated using ((select auth.uid())=user_id);
create policy lm_word_select_own on public.lm_word_progress for select to authenticated using ((select auth.uid())=user_id);
create policy lm_word_insert_own on public.lm_word_progress for insert to authenticated with check ((select auth.uid())=user_id);
create policy lm_word_update_own on public.lm_word_progress for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy lm_word_delete_own on public.lm_word_progress for delete to authenticated using ((select auth.uid())=user_id);
create policy lm_lesson_select_own on public.lm_lesson_progress for select to authenticated using ((select auth.uid())=user_id);
create policy lm_lesson_insert_own on public.lm_lesson_progress for insert to authenticated with check ((select auth.uid())=user_id);
create policy lm_lesson_update_own on public.lm_lesson_progress for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy lm_lesson_delete_own on public.lm_lesson_progress for delete to authenticated using ((select auth.uid())=user_id);
create policy lm_events_select_own on public.lm_study_events for select to authenticated using ((select auth.uid())=user_id);
create policy lm_events_insert_own on public.lm_study_events for insert to authenticated with check ((select auth.uid())=user_id);
