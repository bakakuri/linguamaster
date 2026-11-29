-- LinguaOS V18.8: additive no-code Studio, private media library, owner operations.
-- No DROP TABLE / TRUNCATE / deletion of study data; run once after a verified backup.
BEGIN;
CREATE TABLE IF NOT EXISTS public.lm_studio_documents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 kind text NOT NULL CHECK(kind IN ('lesson','exercise')),
 language text NOT NULL DEFAULT 'de' CHECK(language='de'),
 level text NOT NULL CHECK(level IN ('A1','A2','B1','B2','C1','C2')),
 title text NOT NULL CHECK(length(title) BETWEEN 1 AND 160 AND title !~ '[<>]'),
 body jsonb NOT NULL CHECK(jsonb_typeof(body)='object' AND octet_length(body::text)<=45000 AND body::text !~ '[<>]'),
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
 version integer NOT NULL DEFAULT 1 CHECK(version>=1),
 created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lm_studio_documents_browse ON public.lm_studio_documents(kind,level,status,updated_at DESC);
ALTER TABLE public.lm_studio_documents ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_studio_documents FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.lm_studio_documents TO authenticated;
DROP POLICY IF EXISTS studio_read ON public.lm_studio_documents;
CREATE POLICY studio_read ON public.lm_studio_documents FOR SELECT TO authenticated USING
 (status='published' OR EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS studio_insert ON public.lm_studio_documents;
CREATE POLICY studio_insert ON public.lm_studio_documents FOR INSERT TO authenticated WITH CHECK
 (created_by=(SELECT auth.uid()) AND updated_by=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS studio_update ON public.lm_studio_documents;
CREATE POLICY studio_update ON public.lm_studio_documents FOR UPDATE TO authenticated
 USING(EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')))
 WITH CHECK(updated_by=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
CREATE OR REPLACE FUNCTION public.lm_studio_doc_version_v188() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
 BEGIN IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
  RAISE EXCEPTION 'Document identity is immutable'; END IF;
 NEW.version=OLD.version+1; NEW.updated_at=now(); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.lm_studio_doc_version_v188() FROM PUBLIC,anon;
DROP TRIGGER IF EXISTS lm_studio_version_v188 ON public.lm_studio_documents;
CREATE TRIGGER lm_studio_version_v188 BEFORE UPDATE ON public.lm_studio_documents FOR EACH ROW EXECUTE FUNCTION public.lm_studio_doc_version_v188();

CREATE TABLE IF NOT EXISTS public.lm_media_assets(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), path text UNIQUE NOT NULL CHECK(length(path) BETWEEN 40 AND 300 AND path !~ '[<> ]'),
 filename text NOT NULL CHECK(length(filename) BETWEEN 1 AND 160 AND filename !~ '[<>]'),
 mime_type text NOT NULL CHECK(mime_type ~ '^(image/(png|jpeg|webp)|audio/(mpeg|wav|ogg|mp4)|video/(mp4|webm))$'),
 bytes integer NOT NULL CHECK(bytes BETWEEN 1 AND 31457280),
 alt_text text NOT NULL DEFAULT '' CHECK(length(alt_text)<=250 AND alt_text !~ '[<>]'),
 is_published boolean NOT NULL DEFAULT false,
 created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.lm_media_assets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_media_assets FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.lm_media_assets TO authenticated;
DROP POLICY IF EXISTS lm_media_read_v188 ON public.lm_media_assets;
CREATE POLICY lm_media_read_v188 ON public.lm_media_assets FOR SELECT TO authenticated USING
 (is_published OR EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_media_insert_v188 ON public.lm_media_assets;
CREATE POLICY lm_media_insert_v188 ON public.lm_media_assets FOR INSERT TO authenticated WITH CHECK
 (created_by=(SELECT auth.uid()) AND split_part(path,'/',1)=(SELECT auth.uid())::text AND EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_media_update_v188 ON public.lm_media_assets;
CREATE POLICY lm_media_update_v188 ON public.lm_media_assets FOR UPDATE TO authenticated
 USING(EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')))
 WITH CHECK(EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_media_delete_v188 ON public.lm_media_assets;
CREATE POLICY lm_media_delete_v188 ON public.lm_media_assets FOR DELETE TO authenticated USING
 (EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 VALUES ('linguaos-media','linguaos-media',false,31457280,ARRAY['image/png','image/jpeg','image/webp','audio/mpeg','audio/wav','audio/ogg','audio/mp4','video/mp4','video/webm'])
 ON CONFLICT(id) DO NOTHING;
DROP POLICY IF EXISTS lm_media_storage_read_v188 ON storage.objects;
CREATE POLICY lm_media_storage_read_v188 ON storage.objects FOR SELECT TO authenticated USING
 (bucket_id='linguaos-media' AND (EXISTS(SELECT 1 FROM public.lm_media_assets m WHERE m.path=name AND m.is_published)
  OR EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor'))));
DROP POLICY IF EXISTS lm_media_storage_insert_v188 ON storage.objects;
CREATE POLICY lm_media_storage_insert_v188 ON storage.objects FOR INSERT TO authenticated WITH CHECK
 (bucket_id='linguaos-media' AND split_part(name,'/',1)=(SELECT auth.uid())::text AND EXISTS
 (SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_media_storage_delete_v188 ON storage.objects;
CREATE POLICY lm_media_storage_delete_v188 ON storage.objects FOR DELETE TO authenticated USING
 (bucket_id='linguaos-media' AND (split_part(name,'/',1)=(SELECT auth.uid())::text OR EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner')));

CREATE TABLE IF NOT EXISTS public.lm_studio_theme(
 id text PRIMARY KEY DEFAULT 'main' CHECK(id='main'),
 tokens jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(tokens)='object' AND octet_length(tokens::text)<=2500 AND tokens::text !~ '[<>]'),
 updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 updated_at timestamptz NOT NULL DEFAULT now());
INSERT INTO public.lm_studio_theme(id,tokens) VALUES('main','{}') ON CONFLICT(id) DO NOTHING;
ALTER TABLE public.lm_studio_theme ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_studio_theme FROM anon,authenticated;
GRANT SELECT,UPDATE ON public.lm_studio_theme TO authenticated;
DROP POLICY IF EXISTS lm_studio_theme_read_v188 ON public.lm_studio_theme;
CREATE POLICY lm_studio_theme_read_v188 ON public.lm_studio_theme FOR SELECT TO authenticated USING(true);
DROP POLICY IF EXISTS lm_studio_theme_owner_v188 ON public.lm_studio_theme;
CREATE POLICY lm_studio_theme_owner_v188 ON public.lm_studio_theme FOR UPDATE TO authenticated
 USING(EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'))
 WITH CHECK(id='main' AND updated_by=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));

CREATE TABLE IF NOT EXISTS public.lm_support_tickets(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 subject text NOT NULL CHECK(length(subject) BETWEEN 3 AND 160 AND subject !~ '[<>]'),
 message text NOT NULL CHECK(length(message) BETWEEN 5 AND 2000 AND message !~ '[<>]'),
 status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_progress','resolved')),
 admin_note text NOT NULL DEFAULT '' CHECK(length(admin_note)<=1000 AND admin_note !~ '[<>]'),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.lm_support_tickets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_support_tickets FROM anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.lm_support_tickets TO authenticated;
DROP POLICY IF EXISTS lm_support_read_v188 ON public.lm_support_tickets;
CREATE POLICY lm_support_read_v188 ON public.lm_support_tickets FOR SELECT TO authenticated USING
 (user_id=(SELECT auth.uid()) OR EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
DROP POLICY IF EXISTS lm_support_create_v188 ON public.lm_support_tickets;
CREATE POLICY lm_support_create_v188 ON public.lm_support_tickets FOR INSERT TO authenticated WITH CHECK
 (user_id=(SELECT auth.uid()) AND status='open' AND admin_note='');
DROP POLICY IF EXISTS lm_support_manage_v188 ON public.lm_support_tickets;
CREATE POLICY lm_support_manage_v188 ON public.lm_support_tickets FOR UPDATE TO authenticated
 USING(EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')))
 WITH CHECK(EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role IN ('owner','editor')));
CREATE TABLE IF NOT EXISTS public.lm_client_errors(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 code text NOT NULL CHECK(length(code) BETWEEN 2 AND 60 AND code ~ '^[A-Za-z0-9_-]+$'),
 message text NOT NULL CHECK(length(message)<=300 AND message !~ '[<>]'),
 section text NOT NULL DEFAULT '' CHECK(length(section)<=60 AND section ~ '^[A-Za-z0-9_-]*$'),
 created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS lm_client_errors_recent_v188 ON public.lm_client_errors(created_at DESC);
ALTER TABLE public.lm_client_errors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_client_errors FROM anon,authenticated;
GRANT SELECT,INSERT ON public.lm_client_errors TO authenticated;
DROP POLICY IF EXISTS lm_errors_own_insert_v188 ON public.lm_client_errors;
CREATE POLICY lm_errors_own_insert_v188 ON public.lm_client_errors FOR INSERT TO authenticated WITH CHECK(user_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS lm_errors_owner_read_v188 ON public.lm_client_errors;
CREATE POLICY lm_errors_owner_read_v188 ON public.lm_client_errors FOR SELECT TO authenticated USING
 (EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));
CREATE TABLE IF NOT EXISTS public.lm_backup_checks(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 scope text NOT NULL CHECK(scope IN ('content_export','external_db_backup','restore_test')),
 status text NOT NULL CHECK(status IN ('reported','verified','failed')),
 description text NOT NULL DEFAULT '' CHECK(length(description)<=320 AND description !~ '[<>]'),
 occurred_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.lm_backup_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_backup_checks FROM anon,authenticated;
GRANT SELECT,INSERT ON public.lm_backup_checks TO authenticated;
DROP POLICY IF EXISTS lm_backup_owner_read_v188 ON public.lm_backup_checks;
CREATE POLICY lm_backup_owner_read_v188 ON public.lm_backup_checks FOR SELECT TO authenticated USING
 (EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));
DROP POLICY IF EXISTS lm_backup_owner_insert_v188 ON public.lm_backup_checks;
CREATE POLICY lm_backup_owner_insert_v188 ON public.lm_backup_checks FOR INSERT TO authenticated WITH CHECK
 (actor_id=(SELECT auth.uid()) AND status='reported' AND EXISTS(SELECT 1 FROM public.lm_admin_roles a WHERE a.user_id=(SELECT auth.uid()) AND a.role='owner'));
COMMIT;
