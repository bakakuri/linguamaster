-- LinguaOS V17.5: additive owner console, no user/progress deletion.
-- Apply only to the verified linguamaster project after a backup.
BEGIN;
CREATE TABLE IF NOT EXISTS public.lm_site_settings (
 id text PRIMARY KEY DEFAULT 'main' CHECK(id='main'),
 config jsonb NOT NULL DEFAULT '{}'::jsonb,
 updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT lm_site_settings_payload CHECK (
   jsonb_typeof(config)='object' AND octet_length(config::text) < 8192
   AND (config - 'brand_name' - 'tagline' - 'announcement' - 'accent' - 'motion' - 'features')='{}'::jsonb
   AND length(coalesce(config->>'brand_name','')) <= 60
   AND length(coalesce(config->>'tagline','')) <= 160
   AND length(coalesce(config->>'announcement','')) <= 320
   AND coalesce(config->>'accent','#ffcc27') ~ '^#[0-9A-Fa-f]{6}$'
   AND coalesce(config->>'motion','full') IN ('full','calm','off')
   AND jsonb_typeof(coalesce(config->'features','{}'::jsonb))='object'
   AND (coalesce(config->'features','{}'::jsonb) - 'lessons' - 'words' - 'games' - 'listen' - 'speak' - 'grammar' - 'quiz' - 'trophy')='{}'::jsonb
   AND config::text !~ '[<>]'
  )
);
INSERT INTO public.lm_site_settings(id,config) VALUES ('main','{"brand_name":"LinguaOS","tagline":"ისწავლე უცხო ენები","announcement":"","accent":"#ffcc27","motion":"full","features":{"lessons":true,"words":true,"games":true,"listen":true,"speak":true,"grammar":true,"quiz":true,"trophy":true}}'::jsonb)
 ON CONFLICT(id) DO NOTHING;
ALTER TABLE public.lm_site_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_site_settings FROM anon,authenticated;
GRANT SELECT,UPDATE ON public.lm_site_settings TO authenticated;
DROP POLICY IF EXISTS lm_site_settings_read_v175 ON public.lm_site_settings;
CREATE POLICY lm_site_settings_read_v175 ON public.lm_site_settings FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS lm_site_settings_owner_v175 ON public.lm_site_settings;
CREATE POLICY lm_site_settings_owner_v175 ON public.lm_site_settings FOR UPDATE TO authenticated
 USING (EXISTS (SELECT 1 FROM public.lm_admin_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='owner'))
 WITH CHECK (id='main' AND updated_by=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.lm_admin_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='owner'));
CREATE TABLE IF NOT EXISTS public.lm_admin_audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 action text NOT NULL,
 entity_type text NOT NULL,
 entity_key text NOT NULL DEFAULT '',
 details jsonb NOT NULL DEFAULT '{}'::jsonb,
 occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lm_admin_audit_time_v175 ON public.lm_admin_audit(occurred_at DESC);
ALTER TABLE public.lm_admin_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_admin_audit FROM anon,authenticated;
GRANT SELECT ON public.lm_admin_audit TO authenticated;
DROP POLICY IF EXISTS lm_admin_audit_owner_read_v175 ON public.lm_admin_audit;
CREATE POLICY lm_admin_audit_owner_read_v175 ON public.lm_admin_audit FOR SELECT TO authenticated
 USING (EXISTS(SELECT 1 FROM public.lm_admin_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='owner'));
-- Admin roster is provided by an owner-checked RPC; direct role-table reads remain self-only.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION private.lm_audit_v175()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE keyval text; extra jsonb;
BEGIN
 IF TG_TABLE_NAME='lm_content_overrides' THEN
  IF TG_OP='DELETE' THEN keyval=OLD.kind||':'||OLD.level||':'||OLD.content_id; extra=jsonb_build_object('published',OLD.is_published);
  ELSE keyval=NEW.kind||':'||NEW.level||':'||NEW.content_id; extra=jsonb_build_object('published',NEW.is_published); END IF;
 ELSIF TG_TABLE_NAME='lm_admin_roles' THEN
  IF TG_OP='DELETE' THEN keyval=OLD.user_id::text;extra=jsonb_build_object('role','revoked');
  ELSE keyval=NEW.user_id::text;extra=jsonb_build_object('role',NEW.role); END IF;
 ELSE keyval='main';extra=jsonb_build_object('setting_keys','site_configuration'); END IF;
 INSERT INTO public.lm_admin_audit(actor_id,action,entity_type,entity_key,details)
 VALUES(auth.uid(),lower(TG_OP),TG_TABLE_NAME,keyval,extra);
 IF TG_OP='DELETE' THEN RETURN OLD; END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION private.lm_audit_v175() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS lm_admin_audit_content_v175 ON public.lm_content_overrides;
CREATE TRIGGER lm_admin_audit_content_v175 AFTER INSERT OR UPDATE OR DELETE ON public.lm_content_overrides FOR EACH ROW EXECUTE FUNCTION private.lm_audit_v175();
DROP TRIGGER IF EXISTS lm_admin_audit_roles_v175 ON public.lm_admin_roles;
CREATE TRIGGER lm_admin_audit_roles_v175 AFTER INSERT OR UPDATE OR DELETE ON public.lm_admin_roles FOR EACH ROW EXECUTE FUNCTION private.lm_audit_v175();
DROP TRIGGER IF EXISTS lm_admin_audit_settings_v175 ON public.lm_site_settings;
CREATE TRIGGER lm_admin_audit_settings_v175 AFTER UPDATE ON public.lm_site_settings FOR EACH ROW EXECUTE FUNCTION private.lm_audit_v175();
-- Authenticated users can call this RPC, but ONLY verified owners pass the database-side check.
CREATE OR REPLACE FUNCTION public.lm_admin_set_role_v175(p_user_id uuid,p_role text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE caller uuid:=auth.uid(); previous text;
BEGIN
 IF caller IS NULL OR NOT EXISTS(SELECT 1 FROM public.lm_admin_roles WHERE user_id=caller AND role='owner')
  THEN RAISE EXCEPTION 'Owner privileges required' USING ERRCODE='42501'; END IF;
 IF p_user_id IS NULL OR p_role NOT IN ('owner','editor','none')
  THEN RAISE EXCEPTION 'Invalid role' USING ERRCODE='22023'; END IF;
 IF p_user_id=caller THEN RAISE EXCEPTION 'Cannot change your own owner role' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user_id AND email_confirmed_at IS NOT NULL)
  THEN RAISE EXCEPTION 'Verified account required' USING ERRCODE='22023'; END IF;
 SELECT role INTO previous FROM public.lm_admin_roles WHERE user_id=p_user_id FOR UPDATE;
 IF previous='owner' AND p_role<>'owner' AND (SELECT count(*) FROM public.lm_admin_roles WHERE role='owner')<=1
  THEN RAISE EXCEPTION 'At least one owner must remain' USING ERRCODE='42501'; END IF;
 IF p_role='none' THEN DELETE FROM public.lm_admin_roles WHERE user_id=p_user_id;
 ELSE INSERT INTO public.lm_admin_roles(user_id,role) VALUES(p_user_id,p_role)
  ON CONFLICT(user_id) DO UPDATE SET role=excluded.role; END IF;
 RETURN jsonb_build_object('user_id',p_user_id,'role',p_role);
END $$;
REVOKE ALL ON FUNCTION public.lm_admin_set_role_v175(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.lm_admin_set_role_v175(uuid,text) TO authenticated;
-- Server-computed aggregates. Never return individual learning events.
CREATE OR REPLACE FUNCTION public.lm_admin_metrics_v175()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path='' AS $$
DECLARE caller uuid:=auth.uid(); payload jsonb;
BEGIN
 IF caller IS NULL OR NOT EXISTS(SELECT 1 FROM public.lm_admin_roles WHERE user_id=caller AND role='owner')
  THEN RAISE EXCEPTION 'Owner privileges required' USING ERRCODE='42501'; END IF;
 SELECT jsonb_build_object(
 'users',(SELECT count(*) FROM auth.users),
 'profiles',(SELECT count(*) FROM public.lm_profiles),
 'lessons_completed',(SELECT count(*) FROM public.lm_lesson_progress),
 'reviews',(SELECT count(*) FROM public.lm_word_reviews),
 'events',(SELECT count(*) FROM public.lm_study_events),
 'overrides',(SELECT count(*) FROM public.lm_content_overrides),
 'published',(SELECT count(*) FROM public.lm_content_overrides WHERE is_published),
 'staff',(SELECT count(*) FROM public.lm_admin_roles),
 'last7days',coalesce((SELECT jsonb_agg(jsonb_build_object('day',day::date,'events',num) ORDER BY day)
 FROM (SELECT date_trunc('day',occurred_at AT TIME ZONE 'UTC') AS day,count(*) AS num
 FROM public.lm_study_events WHERE occurred_at>=now()-interval '7 days' GROUP BY 1) q),'[]'::jsonb)
 ) INTO payload;
 RETURN payload;
END $$;
REVOKE ALL ON FUNCTION public.lm_admin_metrics_v175() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.lm_admin_metrics_v175() TO authenticated;
-- Minimal user roster only: no password hashes, sessions or private auth tokens.
CREATE OR REPLACE FUNCTION public.lm_admin_users_v175(p_offset int DEFAULT 0)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path='' AS $$
DECLARE caller uuid:=auth.uid(); result jsonb;
BEGIN
 IF caller IS NULL OR NOT EXISTS(SELECT 1 FROM public.lm_admin_roles WHERE user_id=caller AND role='owner')
  THEN RAISE EXCEPTION 'Owner privileges required' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) INTO result FROM (
 SELECT u.id AS user_id,u.email,(u.email_confirmed_at IS NOT NULL) AS verified,
 p.display_name,p.daily_goal,p.current_level,p.target_language,
 coalesce(a.role,'none') AS role
 FROM auth.users u LEFT JOIN public.lm_profiles p ON p.user_id=u.id
 LEFT JOIN public.lm_admin_roles a ON a.user_id=u.id
 ORDER BY u.created_at DESC LIMIT 30 OFFSET greatest(0,least(coalesce(p_offset,0),100000))
 ) r;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.lm_admin_users_v175(integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.lm_admin_users_v175(integer) TO authenticated;
COMMIT;
