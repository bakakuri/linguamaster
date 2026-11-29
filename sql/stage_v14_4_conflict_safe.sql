-- LinguaOS V14.4, additive and non-destructive. Authenticated RPCs obey RLS.
-- Never use SECURITY DEFINER for account-owned learning data.
alter table public.lm_word_progress
  add column if not exists favorite_changed_at timestamptz not null default '1970-01-01 00:00:00+00';
alter table public.lm_word_progress
  add column if not exists favorite_change_id uuid;
create index if not exists lm_word_reviews_aggregate_idx
  on public.lm_word_reviews(user_id, language, word_id, reviewed_at, id);

create or replace function public.lm_set_word_favorite(
 p_operation_id uuid, p_language text, p_word_id text, p_favorite boolean, p_client_at timestamptz)
returns jsonb
language plpgsql security invoker set search_path = ''
as $function$
declare v_user uuid; v_row public.lm_word_progress%rowtype; v_applied boolean := false;
begin
 v_user := (select auth.uid());
 if v_user is null then raise exception 'Login required' using errcode='28000'; end if;
 if p_operation_id is null or p_word_id is null or length(p_word_id) > 300 or length(p_word_id)<1
    or p_favorite is null or p_client_at is null
    or p_language not in ('de','en','es','fr','it') then
   raise exception 'Invalid favorite mutation' using errcode='22023';
 end if;
 -- A single account's row is locked: concurrent devices cannot partially merge it.
 insert into public.lm_word_progress(user_id,language,word_id)
 values(v_user,p_language,p_word_id) on conflict (user_id,language,word_id) do nothing;
 select * into v_row from public.lm_word_progress
 where user_id=v_user and language=p_language and word_id=p_word_id for update;
 if p_client_at > v_row.favorite_changed_at
   or (p_client_at = v_row.favorite_changed_at and p_operation_id::text > coalesce(v_row.favorite_change_id::text,'')) then
   update public.lm_word_progress set favorite=p_favorite,
    favorite_changed_at=p_client_at, favorite_change_id=p_operation_id,updated_at=now()
   where user_id=v_user and language=p_language and word_id=p_word_id;
   v_applied:=true;
 end if;
 select * into v_row from public.lm_word_progress
 where user_id=v_user and language=p_language and word_id=p_word_id;
 return jsonb_build_object('favorite',v_row.favorite,'applied',v_applied,
   'favorite_changed_at',v_row.favorite_changed_at);
end;
$function$;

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
begin
 v_user:=(select auth.uid());
 if v_user is null then raise exception 'Login required' using errcode='28000'; end if;
 if p_operation_id is null or p_word_id is null or length(p_word_id)>300 or length(p_word_id)<1
   or p_grade not between 0 and 3 or p_grade is null or p_reviewed_at is null
   or p_reviewed_at > now() + interval '1 day'
   or p_language not in ('de','en','es','fr','it') then
   raise exception 'Invalid review request' using errcode='22023';
 end if;
 insert into public.lm_word_progress(user_id,language,word_id)
 values(v_user,p_language,p_word_id) on conflict(user_id,language,word_id) do nothing;
 select * into v_row from public.lm_word_progress
 where user_id=v_user and language=p_language and word_id=p_word_id for update;
 -- The existing review ID is the idempotency token. On replay no extra review or XP event is produced.
 insert into public.lm_word_reviews(id,user_id,language,word_id,grade,interval_days,due_at,reviewed_at)
 values(p_operation_id,v_user,p_language,p_word_id,p_grade,0,p_reviewed_at,p_reviewed_at)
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
     jsonb_build_object('word_id',p_word_id,'grade',p_grade),p_reviewed_at)
   on conflict(id) do nothing;
 end if;
 return jsonb_build_object('learned',v_learned,'review_count',v_count,
  'repetitions',v_reps,'ease_factor',v_ease,'interval_days',v_days,
  'due_at',v_due,'last_reviewed_at',v_last,'lapses',v_lapses,'last_grade',v_grade,
  'favorite',v_row.favorite,'applied',v_inserted is not null);
end;
$function$;

create or replace function public.lm_complete_lesson_once(
 p_operation_id uuid,p_language text,p_level text,p_lesson_id text)
returns jsonb
language plpgsql security invoker set search_path = ''
as $function$
declare v_user uuid; v_completed boolean:=false; v_time timestamptz:=now();
begin
 v_user:=(select auth.uid());
 if v_user is null then raise exception 'Login required' using errcode='28000'; end if;
 if p_operation_id is null or p_lesson_id is null or length(p_lesson_id)>150
  or p_level not in ('A1','A2','B1','B2','C1','C2')
  or p_language not in ('de','en','es','fr','it') then
  raise exception 'Invalid lesson completion' using errcode='22023';
 end if;
 insert into public.lm_lesson_progress(user_id,language,level,lesson_id,progress_percent,completed_at,updated_at)
 values(v_user,p_language,p_level,p_lesson_id,100,v_time,v_time)
 on conflict(user_id,language,level,lesson_id) do nothing;
 if found then v_completed:=true;
 else
   update public.lm_lesson_progress set progress_percent=100,completed_at=coalesce(completed_at,v_time),updated_at=v_time
   where user_id=v_user and language=p_language and level=p_level and lesson_id=p_lesson_id
    and progress_percent<100;
   if found then v_completed:=true;end if;
 end if;
 if v_completed then
   insert into public.lm_study_events(id,user_id,language,event_type,score,details,occurred_at)
   values(p_operation_id,v_user,p_language,'lesson_completed',100,
     jsonb_build_object('level',p_level,'lesson_id',p_lesson_id),v_time)
   on conflict(id) do nothing;
 end if;
 return jsonb_build_object('completed',true,'new_completion',v_completed);
end;
$function$;

revoke all on function public.lm_set_word_favorite(uuid,text,text,boolean,timestamptz) from public,anon;
revoke all on function public.lm_apply_word_review(uuid,text,text,smallint,timestamptz) from public,anon;
revoke all on function public.lm_complete_lesson_once(uuid,text,text,text) from public,anon;
grant execute on function public.lm_set_word_favorite(uuid,text,text,boolean,timestamptz) to authenticated;
grant execute on function public.lm_apply_word_review(uuid,text,text,smallint,timestamptz) to authenticated;
grant execute on function public.lm_complete_lesson_once(uuid,text,text,text) to authenticated;
