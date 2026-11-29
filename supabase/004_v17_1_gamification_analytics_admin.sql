-- LinguaOS V17.1 additive migration. Run ONCE in the correct Supabase project.
-- Never drops or overwrites existing lessons, users or SRS progress.
-- IMPORTANT: This migration intentionally grants NO ADMIN ACCOUNT.
-- Seed one OWNER UUID in the SQL editor only after checking auth.users.

BEGIN;
CREATE TABLE IF NOT EXISTS public.lm_admin_roles (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 role text NOT NULL CHECK (role IN ('owner','editor')),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lm_admin_roles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_admin_roles FROM anon,authenticated;
GRANT SELECT ON public.lm_admin_roles TO authenticated;
DROP POLICY IF EXISTS lm_admin_roles_own_read ON public.lm_admin_roles;
CREATE POLICY lm_admin_roles_own_read ON public.lm_admin_roles FOR SELECT TO authenticated
 USING (user_id=(SELECT auth.uid()));

CREATE TABLE IF NOT EXISTS public.lm_content_overrides (
 kind text NOT NULL CHECK (kind IN ('course','lesson','word')),
 language text NOT NULL DEFAULT 'de' CHECK(language='de'),
 level text NOT NULL CHECK(level IN ('A1','A2','B1','B2','C1','C2')),
 content_id text NOT NULL CHECK(length(content_id) BETWEEN 1 AND 150 AND content_id !~ '[<>" ]'),
 payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'
  AND octet_length(payload::text) <= 10000 AND payload::text !~ '[<>]'),
 is_published boolean NOT NULL DEFAULT false,
 updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(kind,language,level,content_id)
);
CREATE INDEX IF NOT EXISTS lm_content_overrides_public_idx
 ON public.lm_content_overrides(language,level,kind) WHERE is_published=true;
ALTER TABLE public.lm_content_overrides ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_content_overrides FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.lm_content_overrides TO authenticated;
DROP POLICY IF EXISTS lm_content_read ON public.lm_content_overrides;
CREATE POLICY lm_content_read ON public.lm_content_overrides FOR SELECT TO authenticated
 USING (is_published OR EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_content_insert_staff ON public.lm_content_overrides;
CREATE POLICY lm_content_insert_staff ON public.lm_content_overrides FOR INSERT TO authenticated
 WITH CHECK (updated_by=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_content_update_staff ON public.lm_content_overrides;
CREATE POLICY lm_content_update_staff ON public.lm_content_overrides FOR UPDATE TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')))
 WITH CHECK (updated_by=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_content_delete_staff ON public.lm_content_overrides;
CREATE POLICY lm_content_delete_staff ON public.lm_content_overrides FOR DELETE TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));

-- Users can still edit their OWN profile. Staff can additionally view and edit
-- profile fields, but never Auth passwords, user roles or identity UUIDs.
DROP POLICY IF EXISTS lm_profiles_admin_read ON public.lm_profiles;
CREATE POLICY lm_profiles_admin_read ON public.lm_profiles FOR SELECT TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_profiles_admin_update ON public.lm_profiles;
CREATE POLICY lm_profiles_admin_update ON public.lm_profiles FOR UPDATE TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')))
 WITH CHECK (EXISTS (SELECT 1 FROM public.lm_admin_roles a
  WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));

-- Preserve identity regardless of which authorized profile editor sent the PATCH.
CREATE OR REPLACE FUNCTION public.lm_prevent_profile_rekey_v171()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
 IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
  RAISE EXCEPTION 'Profile identity cannot be changed';
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS lm_profiles_stable_id_v171 ON public.lm_profiles;
CREATE TRIGGER lm_profiles_stable_id_v171 BEFORE UPDATE ON public.lm_profiles
 FOR EACH ROW EXECUTE FUNCTION public.lm_prevent_profile_rekey_v171();
REVOKE ALL ON FUNCTION public.lm_prevent_profile_rekey_v171() FROM PUBLIC,anon;

-- Daily mission counts are computed from REAL, user-owned persisted events.
CREATE OR REPLACE FUNCTION public.lm_daily_game_v171(p_language text DEFAULT 'de')
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
 SELECT jsonb_build_object(
  'date',(now() AT TIME ZONE 'UTC')::date,
  'total',count(*)::integer,
  'reviews',count(*) FILTER (WHERE event_type='word_reviewed')::integer,
  'practices',count(*) FILTER (WHERE event_type IN ('quiz_completed','exercise_completed'))::integer,
  'lessons',count(*) FILTER (WHERE event_type='lesson_completed')::integer
 ) FROM public.lm_study_events
 WHERE user_id=(SELECT auth.uid()) AND language=p_language
 AND (occurred_at AT TIME ZONE 'UTC')::date=(now() AT TIME ZONE 'UTC')::date
 AND p_language IN ('de','en','es','fr','it');
$$;
REVOKE ALL ON FUNCTION public.lm_daily_game_v171(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.lm_daily_game_v171(text) TO authenticated;
COMMIT;

-- MANUAL OWNER BOOTSTRAP (run separately, replace UUID after verification):
-- INSERT INTO public.lm_admin_roles(user_id,role)
-- VALUES ('VERIFIED_USER_UUID_FROM_AUTH_USERS','owner')
-- ON CONFLICT(user_id) DO NOTHING;
-- DO NOT assign roles based on raw_user_meta_data, email input or client-side state.
