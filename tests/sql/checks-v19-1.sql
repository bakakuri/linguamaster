-- Behavioural checks for supabase/010_v19_1_audit_fixes.sql. Every failed check raises.
\set ON_ERROR_STOP 1
insert into auth.users(id,email,email_confirmed_at) values
 ('00000000-0000-4000-8000-000000000001','owner@x.ge',now()),
 ('00000000-0000-4000-8000-000000000002','editor@x.ge',now()),
 ('00000000-0000-4000-8000-000000000003','learner@x.ge',now());
insert into public.lm_admin_roles(user_id,role) values
 ('00000000-0000-4000-8000-000000000001','owner'),('00000000-0000-4000-8000-000000000002','editor');
insert into public.lm_studio_documents(id,kind,level,title,body,status,version,created_by,updated_by)
 values('11111111-1111-4111-8111-111111111111','lesson','A1','T','{}','published',3,
  '00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000001');
insert into public.lm_support_tickets(user_id,subject,message)
 values('00000000-0000-4000-8000-000000000003','Help me','My private message');
insert into storage.objects(bucket_id,name) values
 ('linguaos-media','00000000-0000-4000-8000-000000000003/a.png'),
 ('linguaos-media','00000000-0000-4000-8000-000000000002/b.png');

-- Learner
begin; set local role authenticated; set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
do $$ declare n integer; begin
 -- #1 a review from a phone whose clock is 3 days ahead is accepted and stored at server time
 if (public.lm_apply_word_review(gen_random_uuid(),'de','w1',2::smallint,now()+interval '3 days')->>'applied')<>'true'
  then raise exception '#1 future review rejected'; end if;
 if exists(select 1 from public.lm_word_reviews where reviewed_at>now()) then raise exception '#1 review stored in the future'; end if;
 -- #9 a completion for a version that does not exist is refused, the real version is accepted
 begin
  insert into public.lm_studio_completions(user_id,doc_id,version) values('00000000-0000-4000-8000-000000000003','11111111-1111-4111-8111-111111111111',999);
  raise exception 'EXPECTED_FAILURE';
 exception when others then if sqlerrm='EXPECTED_FAILURE' then raise exception '#9 wrong version accepted'; end if; end;
 insert into public.lm_studio_completions(user_id,doc_id,version) values('00000000-0000-4000-8000-000000000003','11111111-1111-4111-8111-111111111111',3);
 -- #5 own lesson attempts are writable/readable, someone else's are not
 insert into public.lm_lesson_attempts values(gen_random_uuid(),'00000000-0000-4000-8000-000000000003','de','A1','3','vocabulary','de-a1-0001',false,now());
 if (select count(*) from public.lm_lesson_attempts)<>1 then raise exception '#5 own attempt not visible'; end if;
 begin
  insert into public.lm_lesson_attempts values(gen_random_uuid(),'00000000-0000-4000-8000-000000000002','de','A1','3','vocabulary','x',false,now());
  raise exception 'EXPECTED_FAILURE';
 exception when others then if sqlerrm='EXPECTED_FAILURE' then raise exception '#5 foreign attempt accepted'; end if; end;
 -- #10 learners still see their own tickets
 if (select count(*) from public.lm_support_tickets)<>1 then raise exception '#10 learner lost own ticket'; end if;
 -- #12 11th ticket of the day and oversized event details are refused
 for i in 1..10 loop insert into public.lm_support_tickets(user_id,subject,message) values('00000000-0000-4000-8000-000000000003','Subject '||i,'Message '||i); end loop;
 begin
  insert into public.lm_support_tickets(user_id,subject,message) values('00000000-0000-4000-8000-000000000003','Subject 11','Message 11');
  raise exception 'EXPECTED_FAILURE';
 exception when others then if sqlerrm='EXPECTED_FAILURE' then raise exception '#12 daily ticket quota not enforced'; end if; end;
 begin
  insert into public.lm_study_events(user_id,language,event_type,details) values('00000000-0000-4000-8000-000000000003','de','quiz_completed',jsonb_build_object('x',repeat('a',5000)));
  raise exception 'EXPECTED_FAILURE';
 exception when others then if sqlerrm='EXPECTED_FAILURE' then raise exception '#12 oversized details accepted'; end if; end;
 -- #14 a non-staff account cannot delete media objects
 delete from storage.objects where bucket_id='linguaos-media';
 get diagnostics n=row_count;
 if n<>0 then raise exception '#14 learner deleted media'; end if;
 -- #18 learner-local day, invalid zone falls back to UTC, old signature still works
 if public.lm_progress_summary('de','Asia/Tbilisi')->>'time_zone'<>'Asia/Tbilisi' then raise exception '#18 zone ignored'; end if;
 if public.lm_progress_summary('de','Bad/Zone')->>'time_zone'<>'UTC' then raise exception '#18 bad zone accepted'; end if;
 if public.lm_progress_summary('de')->>'time_zone'<>'UTC' then raise exception '#18 old call broke'; end if;
 if (public.lm_daily_game_v171('de','Asia/Tbilisi')->>'date')::date<>(now() at time zone 'Asia/Tbilisi')::date then raise exception '#18 daily game date'; end if;
 if (public.lm_daily_game_v171('de')->>'reviews')::int<>1 then raise exception '#18 daily game counts'; end if;
end $$;
rollback;

-- Editor
begin; set local role authenticated; set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
do $$ declare n integer; begin
 if (select count(*) from public.lm_support_tickets)<>0 then raise exception '#10 editor can read learner tickets'; end if;
 delete from storage.objects where bucket_id='linguaos-media';
 get diagnostics n=row_count;
 if n<>1 or exists(select 1 from storage.objects where name like '00000000-0000-4000-8000-000000000002/%')
  or not exists(select 1 from storage.objects where name like '00000000-0000-4000-8000-000000000003/%')
  then raise exception '#14 editor delete scope wrong'; end if;
end $$;
rollback;

-- Owner
begin; set local role authenticated; set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$ begin
 if (select count(*) from public.lm_support_tickets)<>1 then raise exception '#10 owner cannot read tickets'; end if;
end $$;
rollback;
\echo 'v19.1 SQL checks passed'
