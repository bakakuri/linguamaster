-- LinguaOS V19.1 — audit fixes. Additive and idempotent: no table, user or progress row is deleted.
-- Apply ONCE in the linguamaster project (ezqyjcfngcpfeikzdqcu) via Supabase SQL Editor, after a backup.
-- Safe to re-run. Order matters only inside this file.
BEGIN;

-- ─────────────────────────────────────────────────────────────────────────────
-- #1  A phone clock that runs ahead must not get every review rejected forever.
--     Before: p_reviewed_at > now()+1 day raised 22023 and blocked the outbox.
--     Now: the review time is clamped to the server's now().
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.lm_apply_word_review(
 p_operation_id uuid,p_language text,p_word_id text,p_grade smallint,p_reviewed_at timestamptz)
returns jsonb
language plpgsql security invoker set search_path = ''
as $function$
declare
 v_user uuid; v_row public.lm_word_progress%rowtype; v_existing public.lm_word_reviews%rowtype;
 v_rev record; v_count integer:=0; v_reps integer:=0; v_days integer:=0;
 v_lapses integer:=0; v_ease numeric:=2.50; v_grade smallint:=null;
 v_due timestamptz; v_last timestamptz; v_learned boolean:=false; v_inserted uuid;
 v_at timestamptz;
begin
 v_user:=(select auth.uid());
 if v_user is null then raise exception 'Login required' using errcode='28000'; end if;
 if p_operation_id is null or p_word_id is null or length(p_word_id)>300 or length(p_word_id)<1
   or p_grade not between 0 and 3 or p_grade is null or p_reviewed_at is null
   or p_language not in ('de','en','es','fr','it') then
   raise exception 'Invalid review request' using errcode='22023';
 end if;
 v_at:=least(p_reviewed_at,now());
 insert into public.lm_word_progress(user_id,language,word_id)
 values(v_user,p_language,p_word_id) on conflict(user_id,language,word_id) do nothing;
 select * into v_row from public.lm_word_progress
 where user_id=v_user and language=p_language and word_id=p_word_id for update;
 -- The existing review ID is the idempotency token. On replay no extra review or XP event is produced.
 insert into public.lm_word_reviews(id,user_id,language,word_id,grade,interval_days,due_at,reviewed_at)
 values(p_operation_id,v_user,p_language,p_word_id,p_grade,0,v_at,v_at)
 on conflict(id) do nothing returning id into v_inserted;
 if v_inserted is null then
   select * into v_existing from public.lm_word_reviews where id=p_operation_id;
   if not found or v_existing.user_id<>v_user or v_existing.language<>p_language
      or v_existing.word_id<>p_word_id or v_existing.grade<>p_grade then
     raise exception 'Conflicting review operation ID' using errcode='23505';
   end if;
 end if;
 -- Rebuild deterministically from all preserved events. Out-of-order device uploads do not lose history.
 for v_rev in select grade,reviewed_at from public.lm_word_reviews
  where user_id=v_user and language=p_language and word_id=p_word_id
  order by reviewed_at,id loop
  v_count:=v_count+1;
  v_last:=v_rev.reviewed_at;v_grade:=v_rev.grade;
  if v_grade=0 then
    v_reps:=0;v_days:=0;v_ease:=greatest(1.30,v_ease-0.20);
    v_lapses:=v_lapses+1;v_learned:=false;
    v_due:=v_last+interval '10 minutes';
  elsif v_grade=1 then
    v_reps:=greatest(1,v_reps);v_ease:=greatest(1.30,v_ease-0.15);
    v_days:=greatest(1,round(v_days*1.2)::integer);
    v_due:=v_last+make_interval(days=>v_days);v_learned:=true;
  elsif v_grade=2 then
    v_reps:=v_reps+1;
    v_days:=case when v_reps=1 then 1 when v_reps=2 then 3 else greatest(4,round(v_days*v_ease)::integer) end;
    v_due:=v_last+make_interval(days=>v_days);v_learned:=true;
  else
    v_reps:=v_reps+1;v_ease:=least(3.20,v_ease+0.15);
    v_days:=case when v_reps=1 then 4 else greatest(7,round(greatest(v_days,3)*v_ease*1.3)::integer) end;
    v_due:=v_last+make_interval(days=>v_days);v_learned:=true;
  end if;
 end loop;
 -- Favorite remains independent from SRS, even during concurrent device syncs.
 update public.lm_word_progress set learned=v_learned,review_count=v_count,
  repetitions=v_reps,ease_factor=v_ease,interval_days=v_days,due_at=coalesce(v_due,now()),
  last_reviewed_at=v_last,lapses=v_lapses,last_grade=v_grade,updated_at=now()
 where user_id=v_user and language=p_language and word_id=p_word_id;
 if v_inserted is not null then
  insert into public.lm_study_events(id,user_id,language,event_type,details,occurred_at)
   values(p_operation_id,v_user,p_language,'word_reviewed',
     jsonb_build_object('word_id',p_word_id,'grade',p_grade),v_at)
   on conflict(id) do nothing;
 end if;
 return jsonb_build_object('learned',v_learned,'review_count',v_count,
  'repetitions',v_reps,'ease_factor',v_ease,'interval_days',v_days,
  'due_at',v_due,'last_reviewed_at',v_last,'lapses',v_lapses,'last_grade',v_grade,
  'favorite',v_row.favorite,'applied',v_inserted is not null);
end;
$function$;
revoke all on function public.lm_apply_word_review(uuid,text,text,smallint,timestamptz) from public,anon;
grant execute on function public.lm_apply_word_review(uuid,text,text,smallint,timestamptz) to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- #5  lm_lesson_attempts was created by hand in V14.9 and had no migration.
--     IF NOT EXISTS keeps an existing production table exactly as it is.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.lm_lesson_attempts(
 id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 language text not null check(language in ('de','en','es','fr','it')),
 level text not null check(level in ('A1','A2','B1','B2','C1','C2')),
 lesson_id text not null check(length(lesson_id) between 1 and 150),
 item_kind text not null check(item_kind in ('vocabulary','grammar')),
 item_key text not null check(length(item_key) between 1 and 300),
 is_correct boolean not null,
 occurred_at timestamptz not null default now()
);
create index if not exists lm_lesson_attempts_owner_time_v191
 on public.lm_lesson_attempts(user_id,language,occurred_at desc);
alter table public.lm_lesson_attempts enable row level security;
revoke all on public.lm_lesson_attempts from anon;
grant select,insert on public.lm_lesson_attempts to authenticated;
do $$
begin
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='lm_lesson_attempts' and cmd='SELECT') then
  create policy lm_attempts_select_own_v191 on public.lm_lesson_attempts
   for select to authenticated using ((select auth.uid())=user_id);
 end if;
 if not exists(select 1 from pg_policies where schemaname='public' and tablename='lm_lesson_attempts' and cmd='INSERT') then
  create policy lm_attempts_insert_own_v191 on public.lm_lesson_attempts
   for insert to authenticated with check ((select auth.uid())=user_id);
 end if;
end $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- #9  Studio completions: the unqualified "version" inside the subquery resolved to
--     d.version, so d.version=version was always true. Columns are now qualified.
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists lm_studio_progress_insert_v190 on public.lm_studio_completions;
create policy lm_studio_progress_insert_v190 on public.lm_studio_completions for insert to authenticated
 with check(lm_studio_completions.user_id=(select auth.uid()) and exists(
  select 1 from public.lm_studio_documents d
  where d.id=lm_studio_completions.doc_id and d.status='published' and d.version=lm_studio_completions.version));
drop policy if exists lm_studio_progress_update_v190 on public.lm_studio_completions;
create policy lm_studio_progress_update_v190 on public.lm_studio_completions for update to authenticated
 using(lm_studio_completions.user_id=(select auth.uid()))
 with check(lm_studio_completions.user_id=(select auth.uid()) and exists(
  select 1 from public.lm_studio_documents d
  where d.id=lm_studio_completions.doc_id and d.status='published' and d.version=lm_studio_completions.version));

-- ─────────────────────────────────────────────────────────────────────────────
-- #10 Support tickets hold learners' personal messages: only owners (not editors)
--     may read or answer other people's tickets — same rule as learner profiles (V17.2).
-- ─────────────────────────────────────────────────────────────────────────────
drop policy if exists lm_support_read_v188 on public.lm_support_tickets;
create policy lm_support_read_v188 on public.lm_support_tickets for select to authenticated using
 (user_id=(select auth.uid()) or exists(select 1 from public.lm_admin_roles a where a.user_id=(select auth.uid()) and a.role='owner'));
drop policy if exists lm_support_manage_v188 on public.lm_support_tickets;
create policy lm_support_manage_v188 on public.lm_support_tickets for update to authenticated
 using(exists(select 1 from public.lm_admin_roles a where a.user_id=(select auth.uid()) and a.role='owner'))
 with check(exists(select 1 from public.lm_admin_roles a where a.user_id=(select auth.uid()) and a.role='owner'));

-- #14 (related) A former editor keeps no delete right over the media library.
drop policy if exists lm_media_storage_delete_v188 on storage.objects;
create policy lm_media_storage_delete_v188 on storage.objects for delete to authenticated using
 (bucket_id='linguaos-media' and exists(select 1 from public.lm_admin_roles a where a.user_id=(select auth.uid())
  and (a.role='owner' or (a.role='editor' and split_part(storage.objects.name,'/',1)=(select auth.uid())::text))));

-- ─────────────────────────────────────────────────────────────────────────────
-- #12 Sign-up is open, so every learner-writable table gets a size limit and a daily quota.
--     NOT VALID: existing rows are not re-checked; every NEW row is.
-- ─────────────────────────────────────────────────────────────────────────────
do $$
begin
 if not exists(select 1 from pg_constraint where conname='lm_study_events_details_size_v191') then
  alter table public.lm_study_events add constraint lm_study_events_details_size_v191
   check(octet_length(details::text)<=4000) not valid;
 end if;
 if not exists(select 1 from pg_constraint where conname='lm_word_progress_word_id_size_v191') then
  alter table public.lm_word_progress add constraint lm_word_progress_word_id_size_v191
   check(length(word_id) between 1 and 300) not valid;
 end if;
end $$;

create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
create table if not exists private.lm_daily_write_quota(
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null,
 day date not null,
 count integer not null default 0,
 primary key(user_id,kind,day)
);
revoke all on private.lm_daily_write_quota from public,anon,authenticated;

-- TG_ARGV[0] = maximum rows per account per UTC day. Service role / SQL editor are not limited.
create or replace function private.lm_enforce_daily_quota_v191()
returns trigger language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid(); v_limit integer:=TG_ARGV[0]::integer; v_count integer;
begin
 if v_user is null then return NEW; end if;
 insert into private.lm_daily_write_quota(user_id,kind,day,count)
 values(v_user,TG_TABLE_NAME,(now() at time zone 'utc')::date,1)
 on conflict(user_id,kind,day) do update set count=private.lm_daily_write_quota.count+1
 returning count into v_count;
 if v_count>v_limit then
  -- The exception also rolls back the counter increment above.
  raise exception 'Daily write limit reached for %',TG_TABLE_NAME using errcode='P0001';
 end if;
 return NEW;
end $$;
revoke all on function private.lm_enforce_daily_quota_v191() from public,anon,authenticated;

drop trigger if exists lm_quota_support_v191 on public.lm_support_tickets;
create trigger lm_quota_support_v191 before insert on public.lm_support_tickets
 for each row execute function private.lm_enforce_daily_quota_v191('10');
drop trigger if exists lm_quota_errors_v191 on public.lm_client_errors;
create trigger lm_quota_errors_v191 before insert on public.lm_client_errors
 for each row execute function private.lm_enforce_daily_quota_v191('200');
drop trigger if exists lm_quota_events_v191 on public.lm_study_events;
create trigger lm_quota_events_v191 before insert on public.lm_study_events
 for each row execute function private.lm_enforce_daily_quota_v191('5000');
drop trigger if exists lm_quota_attempts_v191 on public.lm_lesson_attempts;
create trigger lm_quota_attempts_v191 before insert on public.lm_lesson_attempts
 for each row execute function private.lm_enforce_daily_quota_v191('5000');

-- ─────────────────────────────────────────────────────────────────────────────
-- #18 Learning days in the learner's own time zone (Asia/Tbilisi, Europe/Berlin, …).
--     p_tz defaults to 'UTC', so cached older app versions keep working unchanged.
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.lm_safe_tz_v191(p_tz text)
returns text language plpgsql stable set search_path='' as $$
begin
 if p_tz is null or length(p_tz)>64 or p_tz !~ '^[A-Za-z0-9_+/-]+$' then return 'UTC'; end if;
 perform now() at time zone p_tz;
 return p_tz;
exception when others then return 'UTC';
end $$;
revoke all on function public.lm_safe_tz_v191(text) from public,anon;
grant execute on function public.lm_safe_tz_v191(text) to authenticated;

drop function if exists public.lm_progress_summary(text);
create or replace function public.lm_progress_summary(p_language text default 'de',p_tz text default 'UTC')
returns jsonb language sql stable security invoker set search_path = ''
as $body$
with tz as (
 select public.lm_safe_tz_v191(p_tz) as name
), words as (
 select count(*) filter (where learned = true)::integer as learned_count,
        count(*) filter (where favorite = true)::integer as favorite_count
 from public.lm_word_progress where user_id=(select auth.uid()) and language=p_language
), lessons as (
 select level,count(*)::integer as completed_count
 from public.lm_lesson_progress
 where user_id=(select auth.uid()) and language=p_language and progress_percent=100
 group by level
), events as (
 select event_type,details,occurred_at from public.lm_study_events
 where user_id=(select auth.uid()) and language=p_language
), modes as (
 select coalesce(details->>'mode','other') as mode_name,count(*)::integer as mode_count
 from events where event_type='exercise_completed'
 group by coalesce(details->>'mode','other')
), activity as (
 select (e.occurred_at at time zone tz.name)::date as activity_date,
        count(*)::integer as event_count
 from events e cross join tz where e.occurred_at >= now()-interval '94 days'
 group by 1
)
select jsonb_build_object(
 'learned',(select learned_count from words),
 'favorites',(select favorite_count from words),
 'lessons',(select coalesce(jsonb_object_agg(level,completed_count),'{}'::jsonb) from lessons),
 'exercises',(select count(*)::integer from events where event_type='exercise_completed'),
 'quizzes',(select count(*)::integer from events where event_type='quiz_completed'),
 'modes',(select coalesce(jsonb_object_agg(mode_name,mode_count),'{}'::jsonb) from modes),
 'days',(select coalesce(jsonb_agg(jsonb_build_object('date',activity_date,'count',event_count) order by activity_date),'[]'::jsonb) from activity),
 'time_zone',(select name from tz)
);
$body$;
revoke all on function public.lm_progress_summary(text,text) from public,anon;
grant execute on function public.lm_progress_summary(text,text) to authenticated;

drop function if exists public.lm_daily_game_v171(text);
create or replace function public.lm_daily_game_v171(p_language text default 'de',p_tz text default 'UTC')
returns jsonb language sql stable security invoker set search_path = '' as $$
 with tz as (select public.lm_safe_tz_v191(p_tz) as name)
 select jsonb_build_object(
  'date',(now() at time zone tz.name)::date,
  'total',count(e.id)::integer,
  'reviews',count(e.id) filter (where e.event_type='word_reviewed')::integer,
  'practices',count(e.id) filter (where e.event_type in ('quiz_completed','exercise_completed'))::integer,
  'lessons',count(e.id) filter (where e.event_type='lesson_completed')::integer,
  'time_zone',tz.name
 ) from tz left join public.lm_study_events e
   on e.user_id=(select auth.uid()) and e.language=p_language
  and e.occurred_at >= now()-interval '2 days'
  and (e.occurred_at at time zone tz.name)::date=(now() at time zone tz.name)::date
 where p_language in ('de','en','es','fr','it')
 group by tz.name;
$$;
revoke all on function public.lm_daily_game_v171(text,text) from public,anon;
grant execute on function public.lm_daily_game_v171(text,text) to authenticated;

COMMIT;

-- Tell PostgREST about the new function signatures (Supabase usually does this automatically).
notify pgrst, 'reload schema';
