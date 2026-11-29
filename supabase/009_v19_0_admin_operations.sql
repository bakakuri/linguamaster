-- V19.0 Owner Operations: additive migration, never deletes existing user/course data.
BEGIN;
CREATE TABLE IF NOT EXISTS public.lm_studio_completions (
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 doc_id uuid NOT NULL REFERENCES public.lm_studio_documents(id) ON DELETE CASCADE,
 version int NOT NULL CHECK (version>0),
 score int NOT NULL DEFAULT 100 CHECK (score BETWEEN 0 AND 100),
 completed_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id,doc_id,version)
);
ALTER TABLE public.lm_studio_completions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_studio_completions FROM anon, authenticated;
GRANT SELECT,INSERT,UPDATE ON public.lm_studio_completions TO authenticated;
DROP POLICY IF EXISTS lm_studio_progress_select_v190 ON public.lm_studio_completions;
CREATE POLICY lm_studio_progress_select_v190 ON public.lm_studio_completions FOR SELECT TO authenticated
 USING (user_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS lm_studio_progress_insert_v190 ON public.lm_studio_completions;
CREATE POLICY lm_studio_progress_insert_v190 ON public.lm_studio_completions FOR INSERT TO authenticated
 WITH CHECK(user_id=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.lm_studio_documents d WHERE d.id=doc_id AND d.status='published' AND d.version=version));
DROP POLICY IF EXISTS lm_studio_progress_update_v190 ON public.lm_studio_completions;
CREATE POLICY lm_studio_progress_update_v190 ON public.lm_studio_completions FOR UPDATE TO authenticated
 USING(user_id=(SELECT auth.uid()))
 WITH CHECK(user_id=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.lm_studio_documents d WHERE d.id=doc_id AND d.status='published' AND d.version=version));
CREATE TABLE IF NOT EXISTS public.lm_backup_manifests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 run_id text UNIQUE NOT NULL CHECK (length(run_id) BETWEEN 8 AND 120 AND run_id !~ '[<>]'),
 scope text NOT NULL CHECK(scope IN ('postgres','storage','full')),
 state text NOT NULL CHECK(state IN ('completed','failed','restore_verified')),
 archive_bytes bigint NOT NULL DEFAULT 0 CHECK(archive_bytes>=0),
 sha256 text CHECK(sha256 IS NULL OR sha256 ~ '^[0-9a-f]{64}$'),
 verified_at timestamptz,
 note text NOT NULL DEFAULT '' CHECK(length(note)<=200 AND note !~ '[<>]'),
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK ((state<>'restore_verified') OR verified_at IS NOT NULL)
);
ALTER TABLE public.lm_backup_manifests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_backup_manifests FROM anon,authenticated;
GRANT SELECT ON public.lm_backup_manifests TO authenticated;
DROP POLICY IF EXISTS lm_backup_manifest_owner_v190 ON public.lm_backup_manifests;
CREATE POLICY lm_backup_manifest_owner_v190 ON public.lm_backup_manifests FOR SELECT TO authenticated USING
 (EXISTS(SELECT 1 FROM public.lm_admin_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='owner'));
-- Only a trusted operator/server can create a VERIFIED record; browser has no INSERT grant.
CREATE TABLE IF NOT EXISTS public.lm_service_checks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reported_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 service text NOT NULL CHECK(service IN ('supabase_rest','supabase_auth','storage_metadata','studio','client')),
 status text NOT NULL CHECK(status IN ('ok','degraded','down')),
 latency_ms integer CHECK(latency_ms IS NULL OR latency_ms BETWEEN 0 AND 300000),
 error_code text NOT NULL DEFAULT '' CHECK(length(error_code)<=50 AND error_code ~ '^[A-Z0-9_]*$'),
 checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lm_service_checks_recent_v190 ON public.lm_service_checks(checked_at DESC);
ALTER TABLE public.lm_service_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_service_checks FROM anon,authenticated;
GRANT SELECT,INSERT ON public.lm_service_checks TO authenticated;
DROP POLICY IF EXISTS lm_service_checks_owner_read_v190 ON public.lm_service_checks;
CREATE POLICY lm_service_checks_owner_read_v190 ON public.lm_service_checks FOR SELECT TO authenticated USING
 (EXISTS(SELECT 1 FROM public.lm_admin_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='owner'));
DROP POLICY IF EXISTS lm_service_checks_owner_insert_v190 ON public.lm_service_checks;
CREATE POLICY lm_service_checks_owner_insert_v190 ON public.lm_service_checks FOR INSERT TO authenticated
 WITH CHECK(reported_by=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.lm_admin_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='owner'));
-- Only owner can view another user's ban state. This is READ-ONLY; bans happen via admin Edge Function.
CREATE OR REPLACE FUNCTION public.lm_admin_users_v190(p_offset integer DEFAULT 0)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF auth.uid() IS NULL OR NOT EXISTS(SELECT 1 FROM public.lm_admin_roles WHERE user_id=auth.uid() AND role='owner')
 THEN RAISE EXCEPTION 'Owner privileges required' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) INTO result FROM (
 SELECT u.id AS user_id,u.email,u.banned_until,u.email_confirmed_at IS NOT NULL AS verified,
 p.display_name,p.daily_goal,p.current_level,p.target_language,coalesce(a.role,'none') AS role
 FROM auth.users u LEFT JOIN public.lm_profiles p ON p.user_id=u.id
 LEFT JOIN public.lm_admin_roles a ON a.user_id=u.id
 ORDER BY u.created_at DESC LIMIT 30 OFFSET greatest(0,least(coalesce(p_offset,0),100000))
 ) t;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.lm_admin_users_v190(integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.lm_admin_users_v190(integer) TO authenticated;
COMMIT;
