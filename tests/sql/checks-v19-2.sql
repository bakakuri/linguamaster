-- Behavioural checks for supabase/012_v19_2_profile_social.sql (runs after checks-v19-1). Every failed check raises.
\set ON_ERROR_STOP 1
insert into public.lm_profiles(user_id,display_name) values
 ('00000000-0000-4000-8000-000000000001','Owner'),('00000000-0000-4000-8000-000000000003','Learner')
 on conflict(user_id) do nothing;
insert into public.lm_lesson_progress(user_id,language,level,lesson_id,progress_percent,completed_at)
 values('00000000-0000-4000-8000-000000000003','de','A1','1',100,now()) on conflict do nothing;

begin; set local role authenticated; set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
do $$ declare n integer; r record; begin
 -- profile: own avatar path ok, someone else's folder refused
 update public.lm_profiles set avatar_path='00000000-0000-4000-8000-000000000003/a.webp', bio='Hallo!' where user_id=(select auth.uid());
 begin
  update public.lm_profiles set avatar_path='00000000-0000-4000-8000-000000000001/x.webp' where user_id=(select auth.uid());
  raise exception 'P1 foreign avatar path accepted';
 exception when check_violation then null; end;
 -- public card of another learner is visible, private fields are not part of it
 select count(*) into n from public.lm_public_profiles_v192(array['00000000-0000-4000-8000-000000000001'::uuid]);
 if n<>1 then raise exception 'P2 public card missing'; end if;
 -- leaderboard: learner with one lesson has 80 XP and is marked as me
 select * into r from public.lm_leaderboard_v192('de',10) where is_me;
 if r.xp<>80 then raise exception 'L1 xp % <> 80', r.xp; end if;
 -- chat: send, flood control, cannot post as someone else
 insert into public.lm_chat_messages(body) values('  გამარჯობა  ');
 if (select body from public.lm_chat_messages order by id desc limit 1)<>'გამარჯობა' then raise exception 'C1 body not trimmed'; end if;
 begin insert into public.lm_chat_messages(body) values('ისევ'); raise exception 'C2 flood not stopped';
 exception when raise_exception then if sqlerrm like 'C2%' then raise; end if; end;
 begin insert into public.lm_chat_messages(user_id,body) values('00000000-0000-4000-8000-000000000001','fake'); raise exception 'C3 impersonation accepted';
 exception when insufficient_privilege or check_violation then null; end;
end $$;
commit;

begin; set local role authenticated; set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
do $$ declare n integer; last bigint; begin
 -- unread: the learner's message is unread for the owner until marked
 n:=public.lm_chat_unread_v192(); if n<>1 then raise exception 'U1 unread % <> 1', n; end if;
 select max(id) into last from public.lm_chat_messages;
 perform public.lm_chat_mark_read_v192(last);
 n:=public.lm_chat_unread_v192(); if n<>0 then raise exception 'U2 unread after read %', n; end if;
 -- owner can hide any message
 if not public.lm_chat_hide_v192(last) then raise exception 'M0 owner could not hide'; end if;
 select count(*) into n from public.lm_chat_messages; if n<>0 then raise exception 'M1 hidden message still visible'; end if;
 insert into public.lm_chat_messages(body) values('owner says hi');
end $$;
commit;

begin; set local role authenticated; set local request.jwt.claim.sub='00000000-0000-4000-8000-000000000003';
do $$ declare n integer; begin
 -- a learner cannot hide the owner's message, and cannot read the read markers of others
 if (select count(*) from public.lm_chat_messages)<>1 then raise exception 'H0 owner message not visible'; end if;
 if public.lm_chat_hide_v192((select min(id) from public.lm_chat_messages)) then raise exception 'H1 learner hid a message'; end if;
 if public.lm_chat_unread_v192()<>1 then raise exception 'H2 learner unread wrong'; end if;
 select count(*) into n from public.lm_chat_reads; if n<>0 then raise exception 'R1 sees others read markers'; end if;
end $$;
commit;
\echo 'v19.2 SQL checks passed'
