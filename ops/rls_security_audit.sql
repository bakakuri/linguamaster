-- READ ONLY. Can be run on live Supabase as postgres in SQL editor.
SELECT schemaname,tablename,rowsecurity FROM pg_tables
WHERE schemaname='public' ORDER BY tablename;
SELECT schemaname,tablename,policyname,roles,cmd,qual,with_check
FROM pg_policies WHERE schemaname='public' ORDER BY tablename,policyname;
SELECT n.nspname,p.proname,p.prosecdef,pg_get_function_identity_arguments(p.oid) AS args
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.prosecdef ORDER BY 1,2;
-- Private audit: authenticated users, owner role, and revision count without exposing credentials
SELECT (SELECT count(*) FROM public.lm_admin_roles WHERE role='owner') AS owners,
 (SELECT count(*) FROM public.lm_profiles) AS profiles,
 (SELECT count(*) FROM public.lm_study_events) AS study_events;
