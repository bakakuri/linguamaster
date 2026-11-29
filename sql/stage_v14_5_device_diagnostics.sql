-- Applied to Supabase 'linguamaster' project on 2026-11-29.
-- SECURITY INVOKER + RLS restricts visibility to the signed-in account.
-- Included for review/replication; do not reapply to the same project unnecessarily.
create or replace function public.lm_device_diagnostics()
returns jsonb language sql stable security invoker set search_path=''
as $$
select jsonb_build_object(
 'server_time',now(),
 'authenticated',(select auth.uid()) is not null,
 'profile_exists',exists(select 1 from public.lm_profiles where user_id=(select auth.uid())),
 'word_progress_count',(select count(*) from public.lm_word_progress where user_id=(select auth.uid())),
 'review_count',(select count(*) from public.lm_word_reviews where user_id=(select auth.uid())),
 'lesson_count',(select count(*) from public.lm_lesson_progress where user_id=(select auth.uid()) and progress_percent=100),
 'study_events_count',(select count(*) from public.lm_study_events where user_id=(select auth.uid()))
);
$$;
revoke all on function public.lm_device_diagnostics() from public,anon;
grant execute on function public.lm_device_diagnostics() to authenticated;
