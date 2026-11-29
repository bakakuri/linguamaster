-- OPTIONAL: apply only with configured paid Azure Speech provider.
-- This migration is NOT applied automatically. No table/role in V18.2 is deleted.
create table if not exists public.lm_pronunciation_usage_v186 (
 user_id uuid not null references auth.users(id) on delete cascade,
 utc_day date not null default (now() at time zone 'utc')::date,
 count int not null default 0 check (count between 0 and 1000),
 primary key(user_id,utc_day)
);
alter table public.lm_pronunciation_usage_v186 enable row level security;
revoke all on public.lm_pronunciation_usage_v186 from anon,authenticated;
create or replace function public.lm_pronunciation_quota_v186()
returns boolean language plpgsql volatile security definer set search_path='' as $$
declare who uuid := auth.uid(); allowed boolean;
begin
 if who is null then raise exception 'Authentication required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(who::text, 186));
 insert into public.lm_pronunciation_usage_v186(user_id,utc_day,count)
 values(who,(now() at time zone 'utc')::date,1)
 on conflict (user_id,utc_day) do update
  set count=public.lm_pronunciation_usage_v186.count+1
  where public.lm_pronunciation_usage_v186.count<30
 returning true into allowed;
 return coalesce(allowed,false);
end $$;
revoke all on function public.lm_pronunciation_quota_v186() from public,anon;
grant execute on function public.lm_pronunciation_quota_v186() to authenticated;
