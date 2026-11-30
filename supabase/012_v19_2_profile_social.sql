-- V19.2: public profile (photo, about), leaderboard, common chat with unread count,
-- and a richer progress summary (correct / wrong answers, words to review, hard words).
-- Idempotent: safe to run twice.

-- ---------- profile fields ----------
alter table public.lm_profiles add column if not exists avatar_path text;
alter table public.lm_profiles add column if not exists bio text;
alter table public.lm_profiles add column if not exists show_on_leaderboard boolean not null default true;
do $$ begin
 if not exists(select 1 from pg_constraint where conname='lm_profiles_bio_len_v192') then
  alter table public.lm_profiles add constraint lm_profiles_bio_len_v192 check (bio is null or char_length(bio)<=300);
 end if;
 if not exists(select 1 from pg_constraint where conname='lm_profiles_avatar_path_v192') then
  -- only a file inside the user's own folder of the avatars bucket
  alter table public.lm_profiles add constraint lm_profiles_avatar_path_v192
   check (avatar_path is null or avatar_path ~ ('^' || user_id::text || '/[A-Za-z0-9._-]{1,80}$'));
 end if;
 if not exists(select 1 from pg_constraint where conname='lm_profiles_display_name_len_v192') then
  alter table public.lm_profiles add constraint lm_profiles_display_name_len_v192
   check (display_name is null or char_length(btrim(display_name)) between 1 and 40) not valid;
 end if;
end $$;

-- Public card of any learner: only what is meant to be seen by others.
create or replace function public.lm_public_profiles_v192(p_ids uuid[])
returns table(user_id uuid, display_name text, avatar_path text, bio text, current_level text)
language sql stable security definer set search_path to ''
as $$
 select p.user_id, coalesce(nullif(btrim(p.display_name),''),'მოსწავლე'), p.avatar_path, p.bio, p.current_level
 from public.lm_profiles p
 where (select auth.uid()) is not null and p.user_id = any(p_ids[1:200]);
$$;
revoke all on function public.lm_public_profiles_v192(uuid[]) from public, anon;
grant execute on function public.lm_public_profiles_v192(uuid[]) to authenticated;

-- ---------- avatars bucket: public read, each user writes only their own folder ----------
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('avatars','avatars',true,2097152,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=2097152,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists lm_avatars_insert_v192 on storage.objects;
drop policy if exists lm_avatars_update_v192 on storage.objects;
drop policy if exists lm_avatars_delete_v192 on storage.objects;
create policy lm_avatars_insert_v192 on storage.objects for insert to authenticated
 with check (bucket_id='avatars' and split_part(name,'/',1)=(select auth.uid())::text);
create policy lm_avatars_update_v192 on storage.objects for update to authenticated
 using (bucket_id='avatars' and split_part(name,'/',1)=(select auth.uid())::text)
 with check (bucket_id='avatars' and split_part(name,'/',1)=(select auth.uid())::text);
create policy lm_avatars_delete_v192 on storage.objects for delete to authenticated
 using (bucket_id='avatars' and split_part(name,'/',1)=(select auth.uid())::text);

-- ---------- XP: one formula, used by the leaderboard (client mirrors it in progressXP) ----------
create or replace function private.lm_user_xp_v192(p_user uuid, p_language text)
returns integer language sql stable set search_path to ''
as $$
 select (
  (select count(*) from public.lm_lesson_progress l where l.user_id=p_user and l.language=p_language and l.progress_percent=100)*80
  + (select count(*) from public.lm_word_progress w where w.user_id=p_user and w.language=p_language and w.learned)*15
  + (select count(*) from public.lm_study_events e where e.user_id=p_user and e.language=p_language and e.event_type='exercise_completed')*10
  + (select count(*) from public.lm_study_events e where e.user_id=p_user and e.language=p_language and e.event_type='quiz_completed')*20
 )::integer;
$$;
revoke all on function private.lm_user_xp_v192(uuid,text) from public, anon, authenticated;

create or replace function public.lm_leaderboard_v192(p_language text default 'de', p_limit integer default 10)
returns table(rank integer, user_id uuid, display_name text, avatar_path text, current_level text, xp integer, is_me boolean)
language sql stable security definer set search_path to ''
as $$
 with scored as (
  select p.user_id, coalesce(nullif(btrim(p.display_name),''),'მოსწავლე') as display_name, p.avatar_path, p.current_level,
         private.lm_user_xp_v192(p.user_id, p_language) as xp
  from public.lm_profiles p
  where p.show_on_leaderboard or p.user_id=(select auth.uid())
 ), ranked as (
  select dense_rank() over(order by xp desc)::integer as rank, s.* from scored s where s.xp>0 or s.user_id=(select auth.uid())
 )
 select r.rank, r.user_id, r.display_name, r.avatar_path, r.current_level, r.xp, r.user_id=(select auth.uid())
 from ranked r
 where (select auth.uid()) is not null and p_language in ('de','en','es','fr','it')
   and (r.rank<=least(greatest(coalesce(p_limit,10),1),50) or r.user_id=(select auth.uid()))
 order by r.rank, r.display_name
 limit 51;
$$;
revoke all on function public.lm_leaderboard_v192(text,integer) from public, anon;
grant execute on function public.lm_leaderboard_v192(text,integer) to authenticated;

-- ---------- common chat ----------
create table if not exists public.lm_chat_messages(
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 body text not null check (char_length(btrim(body)) between 1 and 1000),
 created_at timestamptz not null default now(),
 deleted_at timestamptz
);
create index if not exists lm_chat_messages_created_v192 on public.lm_chat_messages(id desc) where deleted_at is null;
create index if not exists lm_chat_messages_user_v192 on public.lm_chat_messages(user_id, created_at desc);
alter table public.lm_chat_messages enable row level security;
revoke all on public.lm_chat_messages from anon;
grant select, insert on public.lm_chat_messages to authenticated;
revoke update on public.lm_chat_messages from authenticated;
drop policy if exists lm_chat_read_v192 on public.lm_chat_messages;
drop policy if exists lm_chat_insert_v192 on public.lm_chat_messages;
drop policy if exists lm_chat_hide_v192 on public.lm_chat_messages;
create policy lm_chat_read_v192 on public.lm_chat_messages for select to authenticated using (deleted_at is null);
create policy lm_chat_insert_v192 on public.lm_chat_messages for insert to authenticated
 with check (user_id=(select auth.uid()) and deleted_at is null);

-- authors hide their own messages; owner/editor can hide any
create or replace function public.lm_chat_hide_v192(p_id bigint)
returns boolean language plpgsql security definer set search_path to ''
as $$
declare v_count integer;
begin
 update public.lm_chat_messages m set deleted_at=now()
 where m.id=p_id and m.deleted_at is null
   and (m.user_id=(select auth.uid())
        or exists(select 1 from public.lm_admin_roles a where a.user_id=(select auth.uid()) and a.role in ('owner','editor')));
 get diagnostics v_count = row_count;
 return v_count>0;
end $$;
revoke all on function public.lm_chat_hide_v192(bigint) from public, anon;
grant execute on function public.lm_chat_hide_v192(bigint) to authenticated;

-- flood control: 1 message per 2 seconds, 20 per minute
create or replace function private.lm_chat_rate_v192() returns trigger
language plpgsql set search_path to ''
as $$
begin
 if exists(select 1 from public.lm_chat_messages where user_id=new.user_id and created_at>now()-interval '2 seconds') then
  raise exception 'ძალიან ხშირად წერ — ცოტა მოიცადე' using errcode='P0001';
 end if;
 if (select count(*) from public.lm_chat_messages where user_id=new.user_id and created_at>now()-interval '1 minute')>=20 then
  raise exception 'წუთში 20 შეტყობინების ლიმიტი ამოიწურა' using errcode='P0001';
 end if;
 new.body:=btrim(new.body);new.created_at:=now();new.deleted_at:=null;
 return new;
end $$;
drop trigger if exists lm_chat_rate_v192 on public.lm_chat_messages;
create trigger lm_chat_rate_v192 before insert on public.lm_chat_messages for each row execute function private.lm_chat_rate_v192();

create table if not exists public.lm_chat_reads(
 user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 last_read_id bigint not null default 0,
 updated_at timestamptz not null default now()
);
alter table public.lm_chat_reads enable row level security;
revoke all on public.lm_chat_reads from anon;
grant select, insert, update on public.lm_chat_reads to authenticated;
drop policy if exists lm_chat_reads_own_v192 on public.lm_chat_reads;
create policy lm_chat_reads_own_v192 on public.lm_chat_reads for all to authenticated
 using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

create or replace function public.lm_chat_unread_v192()
returns integer language sql stable security invoker set search_path to ''
as $$
 select count(*)::integer from public.lm_chat_messages m
 where m.deleted_at is null and m.user_id<>(select auth.uid())
   and m.id > coalesce((select r.last_read_id from public.lm_chat_reads r where r.user_id=(select auth.uid())),0);
$$;
revoke all on function public.lm_chat_unread_v192() from public, anon;
grant execute on function public.lm_chat_unread_v192() to authenticated;

create or replace function public.lm_chat_mark_read_v192(p_last_id bigint)
returns void language sql security invoker set search_path to ''
as $$
 insert into public.lm_chat_reads(user_id,last_read_id,updated_at)
 values((select auth.uid()), greatest(coalesce(p_last_id,0),0), now())
 on conflict(user_id) do update set last_read_id=greatest(public.lm_chat_reads.last_read_id, excluded.last_read_id), updated_at=now();
$$;
revoke all on function public.lm_chat_mark_read_v192(bigint) from public, anon;
grant execute on function public.lm_chat_mark_read_v192(bigint) to authenticated;

-- ---------- summary: right / wrong answers, words to review, hard words ----------
create or replace function public.lm_progress_summary(p_language text default 'de', p_tz text default 'UTC')
returns jsonb language sql stable set search_path to ''
as $function$
with tz as (
 select public.lm_safe_tz_v191(p_tz) as name
), words as (
 select count(*) filter (where learned = true and coalesce(last_grade,2)>=2)::integer as learned_count,
        count(*) filter (where learned = true)::integer as learned_any,
        count(*) filter (where last_grade = 1)::integer as repeat_count,
        count(*) filter (where last_grade = 0)::integer as hard_count,
        count(*) filter (where favorite = true)::integer as favorite_count
 from public.lm_word_progress where user_id=(select auth.uid()) and language=p_language
), lessons as (
 select level,count(*)::integer as completed_count
 from public.lm_lesson_progress
 where user_id=(select auth.uid()) and language=p_language and progress_percent=100
 group by level
), events as (
 select event_type,score,details,occurred_at from public.lm_study_events
 where user_id=(select auth.uid()) and language=p_language
), modes as (
 select coalesce(details->>'mode','other') as mode_name,count(*)::integer as mode_count,
        count(*) filter (where score is null or score>=60)::integer as mode_right
 from events where event_type='exercise_completed'
 group by coalesce(details->>'mode','other')
), attempts as (
 select count(*) filter (where is_correct)::integer as right_count,
        count(*) filter (where not is_correct)::integer as wrong_count
 from public.lm_lesson_attempts where user_id=(select auth.uid()) and language=p_language
), activity as (
 select (e.occurred_at at time zone tz.name)::date as activity_date,
        count(*)::integer as event_count
 from events e cross join tz where e.occurred_at >= now()-interval '94 days'
 group by 1
)
select jsonb_build_object(
 'learned',(select learned_any from words),
 'mastered',(select learned_count from words),
 'repeat',(select repeat_count from words),
 'hard',(select hard_count from words),
 'favorites',(select favorite_count from words),
 'lessons',(select coalesce(jsonb_object_agg(level,completed_count),'{}'::jsonb) from lessons),
 'exercises',(select count(*)::integer from events where event_type='exercise_completed'),
 'exercises_right',(select count(*)::integer from events where event_type='exercise_completed' and (score is null or score>=60)),
 'exercises_wrong',(select count(*)::integer from events where event_type='exercise_completed' and score<60),
 'quizzes',(select count(*)::integer from events where event_type='quiz_completed'),
 'answers_right',(select right_count from attempts),
 'answers_wrong',(select wrong_count from attempts),
 'modes',(select coalesce(jsonb_object_agg(mode_name,mode_count),'{}'::jsonb) from modes),
 'modes_right',(select coalesce(jsonb_object_agg(mode_name,mode_right),'{}'::jsonb) from modes),
 'days',(select coalesce(jsonb_agg(jsonb_build_object('date',activity_date,'count',event_count) order by activity_date),'[]'::jsonb) from activity),
 'time_zone',(select name from tz)
);
$function$;
