-- MANUAL RLS SECURITY TEST (trusted SQL Editor only). No persistent changes.
-- Requires at least two profiles; ROLLBACK always removes temporary admin role & edits.
BEGIN;
SELECT set_config('v172.test_uid',(SELECT id::text FROM auth.users ORDER BY created_at LIMIT 1),true);
INSERT INTO public.lm_content_overrides(kind,language,level,content_id,payload,is_published)
VALUES ('course','de','A1','v172_private_rls_probe','{"label":"probe"}'::jsonb,false);
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.lm_content_overrides WHERE content_id='v172_private_rls_probe')<>0 THEN
  RAISE EXCEPTION 'Non-admin can read private draft'; END IF;
END $$;
RESET ROLE;
INSERT INTO public.lm_admin_roles(user_id,role)
VALUES (current_setting('v172.test_uid')::uuid,'owner');
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub',current_setting('v172.test_uid'),true);
DO $$ BEGIN
 IF (SELECT count(*) FROM public.lm_content_overrides WHERE content_id='v172_private_rls_probe')<>1 THEN
  RAISE EXCEPTION 'Owner cannot read draft'; END IF;
 IF (SELECT count(*) FROM public.lm_profiles)<>2 THEN
  RAISE EXCEPTION 'Owner cannot read all profiles'; END IF;
END $$;
RESET ROLE;
UPDATE public.lm_admin_roles SET role='editor' WHERE user_id=current_setting('v172.test_uid')::uuid;
SET LOCAL ROLE authenticated;
DO $$ DECLARE n integer; BEGIN
 IF (SELECT count(*) FROM public.lm_content_overrides WHERE content_id='v172_private_rls_probe')<>1 THEN
  RAISE EXCEPTION 'Editor cannot read draft'; END IF;
 IF (SELECT count(*) FROM public.lm_profiles)<>1 THEN
  RAISE EXCEPTION 'Editor can read other profiles'; END IF;
 UPDATE public.lm_profiles SET daily_goal=daily_goal WHERE user_id<>auth.uid();
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>0 THEN RAISE EXCEPTION 'Editor updated someone else'; END IF;
END $$;
ROLLBACK;
