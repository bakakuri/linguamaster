-- LinguaOS V17.2. Apply AFTER 004. No content or user data is deleted.
-- Editors edit course overrides; only owners may list/edit learner profiles.
BEGIN;
ALTER TABLE public.lm_admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lm_content_overrides ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS lm_profiles_admin_read ON public.lm_profiles;
CREATE POLICY lm_profiles_admin_read ON public.lm_profiles FOR SELECT TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles a
   WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));
DROP POLICY IF EXISTS lm_profiles_admin_update ON public.lm_profiles;
CREATE POLICY lm_profiles_admin_update ON public.lm_profiles FOR UPDATE TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles a
   WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'))
 WITH CHECK (EXISTS (SELECT 1 FROM public.lm_admin_roles a
   WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));
-- The source JSON remains immutable. Only the override update timestamp changes.
CREATE OR REPLACE FUNCTION public.lm_touch_content_updated_at_v172()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN NEW.updated_at=now(); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.lm_touch_content_updated_at_v172() FROM PUBLIC,anon;
DROP TRIGGER IF EXISTS lm_content_updated_at_v172 ON public.lm_content_overrides;
CREATE TRIGGER lm_content_updated_at_v172 BEFORE UPDATE ON public.lm_content_overrides
 FOR EACH ROW EXECUTE FUNCTION public.lm_touch_content_updated_at_v172();
COMMIT;
