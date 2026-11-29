-- LinguaOS V15.2 — store request metadata only, never learner essays/audio.
create table if not exists public.lm_assessment_requests(
 id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 mode text not null check(mode in ('writing')),
 response_bytes integer not null check(response_bytes between 1 and 16000),
 created_at timestamptz not null default now()
);
create index if not exists lm_assessment_requests_owner_date on public.lm_assessment_requests(user_id,created_at desc);
alter table public.lm_assessment_requests enable row level security;
revoke all on public.lm_assessment_requests from anon;
grant select,insert on public.lm_assessment_requests to authenticated;
create policy lm_assessment_select_own on public.lm_assessment_requests
 for select to authenticated using ((select auth.uid())=user_id);
create policy lm_assessment_insert_own on public.lm_assessment_requests
 for insert to authenticated with check ((select auth.uid())=user_id);
create or replace function public.lm_assessment_claim(p_request_id uuid,p_mode text,p_bytes integer)
returns jsonb language plpgsql security invoker set search_path='' as $fn$
declare v_user uuid; v_count int;
begin
 v_user:=(select auth.uid());
 if v_user is null then raise exception 'Login required' using errcode='28000'; end if;
 if p_request_id is null or p_mode<>'writing' or p_bytes is null or p_bytes<1 or p_bytes>16000 then
  raise exception 'Invalid assessment metadata' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,8279));
 if exists(select 1 from public.lm_assessment_requests where id=p_request_id and user_id=v_user) then
  return jsonb_build_object('accepted',true,'already_recorded',true);
 end if;
 select count(*) into v_count from public.lm_assessment_requests
 where user_id=v_user and created_at>now()-interval '24 hours';
 if v_count>=30 then raise exception 'Daily limit reached' using errcode='P0001'; end if;
 insert into public.lm_assessment_requests(id,user_id,mode,response_bytes)
 values(p_request_id,v_user,p_mode,p_bytes);
 return jsonb_build_object('accepted',true,'already_recorded',false,'remaining',29-v_count);
end;
$fn$;
revoke all on function public.lm_assessment_claim(uuid,text,integer) from public,anon;
grant execute on function public.lm_assessment_claim(uuid,text,integer) to authenticated;
