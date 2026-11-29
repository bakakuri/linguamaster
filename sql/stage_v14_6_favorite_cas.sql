-- V14.6: owner-scoped, versioned favorites; use the server revision, NOT device clocks.
-- Additive migration: no existing user progress is overwritten or deleted.
ALTER TABLE public.lm_word_progress
  ADD COLUMN IF NOT EXISTS favorite_revision bigint NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS public.lm_favorite_operations (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  language text NOT NULL CHECK (language IN ('de','en','es','fr','it')),
  word_id text NOT NULL,
  expected_revision bigint NOT NULL CHECK (expected_revision >= 0),
  favorite boolean NOT NULL,
  applied_revision bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lm_favorite_ops_owner_created ON public.lm_favorite_operations(user_id, created_at DESC);
ALTER TABLE public.lm_favorite_operations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lm_favorite_operations FROM anon;
GRANT SELECT, INSERT ON public.lm_favorite_operations TO authenticated;
CREATE POLICY lm_favorite_ops_select_own ON public.lm_favorite_operations
  FOR SELECT TO authenticated USING ((SELECT auth.uid())=user_id);
CREATE POLICY lm_favorite_ops_insert_own ON public.lm_favorite_operations
  FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid())=user_id);
CREATE OR REPLACE FUNCTION public.lm_set_word_favorite_v2(
  p_operation_id uuid,p_language text,p_word_id text,p_favorite boolean,p_expected_revision bigint
) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $func$
DECLARE
  v_user uuid; v_row public.lm_word_progress%ROWTYPE;
  v_previous public.lm_favorite_operations%ROWTYPE;
  v_revision bigint;
BEGIN
  v_user := (SELECT auth.uid());
  IF v_user IS NULL THEN RAISE EXCEPTION 'Login required' USING ERRCODE='28000'; END IF;
  IF p_operation_id IS NULL OR p_word_id IS NULL OR length(p_word_id) NOT BETWEEN 1 AND 300
     OR p_favorite IS NULL OR p_expected_revision IS NULL OR p_expected_revision < 0
     OR p_language NOT IN ('de','en','es','fr','it') THEN
    RAISE EXCEPTION 'Invalid favorite update' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.lm_word_progress(user_id,language,word_id)
    VALUES(v_user,p_language,p_word_id)
    ON CONFLICT(user_id,language,word_id) DO NOTHING;
  SELECT * INTO v_row FROM public.lm_word_progress
    WHERE user_id=v_user AND language=p_language AND word_id=p_word_id FOR UPDATE;
  SELECT * INTO v_previous FROM public.lm_favorite_operations
    WHERE id=p_operation_id AND user_id=v_user;
  IF FOUND THEN
    IF v_previous.language <> p_language OR v_previous.word_id <> p_word_id
      OR v_previous.favorite <> p_favorite OR v_previous.expected_revision <> p_expected_revision THEN
      RAISE EXCEPTION 'Operation ID reused for different favorite update' USING ERRCODE='23505';
    END IF;
    RETURN jsonb_build_object('status','already_applied','favorite',v_row.favorite,
      'revision',v_row.favorite_revision,'applied_revision',v_previous.applied_revision);
  END IF;
  IF v_row.favorite_revision <> p_expected_revision THEN
    RETURN jsonb_build_object('status','conflict','favorite',v_row.favorite,
      'revision',v_row.favorite_revision);
  END IF;
  v_revision := v_row.favorite_revision + 1;
  UPDATE public.lm_word_progress SET favorite=p_favorite, favorite_revision=v_revision,
    favorite_changed_at=now(), favorite_change_id=p_operation_id, updated_at=now()
    WHERE user_id=v_user AND language=p_language AND word_id=p_word_id;
  INSERT INTO public.lm_favorite_operations(id,user_id,language,word_id,expected_revision,favorite,applied_revision)
    VALUES(p_operation_id,v_user,p_language,p_word_id,p_expected_revision,p_favorite,v_revision);
  RETURN jsonb_build_object('status','applied','favorite',p_favorite,'revision',v_revision,
    'applied_revision',v_revision);
END;
$func$;
REVOKE ALL ON FUNCTION public.lm_set_word_favorite_v2(uuid,text,text,boolean,bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lm_set_word_favorite_v2(uuid,text,text,boolean,bigint) TO authenticated;
