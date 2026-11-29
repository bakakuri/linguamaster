-- V14.2 — additive migration. Keeps prior accounts, words and lesson progress.
alter table public.lm_word_progress add column if not exists repetitions integer not null default 0;
alter table public.lm_word_progress add column if not exists ease_factor numeric(4,2) not null default 2.50;
alter table public.lm_word_progress add column if not exists interval_days integer not null default 0;
alter table public.lm_word_progress add column if not exists due_at timestamptz not null default now();
alter table public.lm_word_progress add column if not exists last_reviewed_at timestamptz;
alter table public.lm_word_progress add column if not exists lapses integer not null default 0;
alter table public.lm_word_progress add column if not exists last_grade smallint;
alter table public.lm_word_progress add constraint lm_srs_repetitions_nonnegative check (repetitions >= 0);
alter table public.lm_word_progress add constraint lm_srs_interval_nonnegative check (interval_days >= 0);
alter table public.lm_word_progress add constraint lm_srs_ease_range check (ease_factor between 1.30 and 3.20);
alter table public.lm_word_progress add constraint lm_srs_lapses_nonnegative check (lapses >= 0);
alter table public.lm_word_progress add constraint lm_srs_grade_range check (last_grade is null or last_grade between 0 and 3);
create index if not exists lm_word_due_idx on public.lm_word_progress(user_id,language,due_at);
create table if not exists public.lm_word_reviews (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 language text not null check (language in ('de','en','es','fr','it')),
 word_id text not null,
 grade smallint not null check (grade between 0 and 3),
 interval_days integer not null check (interval_days >= 0),
 due_at timestamptz not null,
 reviewed_at timestamptz not null default now()
);
create index if not exists lm_reviews_owner_time_idx on public.lm_word_reviews(user_id,reviewed_at desc);
alter table public.lm_word_reviews enable row level security;
revoke all on public.lm_word_reviews from anon;
grant select,insert on public.lm_word_reviews to authenticated;
create policy lm_reviews_select_own on public.lm_word_reviews for select to authenticated using ((select auth.uid())=user_id);
create policy lm_reviews_insert_own on public.lm_word_reviews for insert to authenticated with check ((select auth.uid())=user_id);
alter table public.lm_study_events drop constraint if exists lm_study_events_event_type_check;
alter table public.lm_study_events add constraint lm_study_events_event_type_check check (event_type in ('quiz_completed','exercise_completed','lesson_completed','word_learned','word_forgotten','word_reviewed'));
