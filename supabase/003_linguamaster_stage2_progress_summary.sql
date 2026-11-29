-- Applied to Fullstack / linguamaster / ezqyjcfngcpfeikzdqcu
-- Already deployed. Preserve existing rows, do not reset tables.
-- Uses SECURITY INVOKER, auth.uid() and existing RLS policies.
CREATE OR REPLACE FUNCTION public.lm_progress_summary(p_language text DEFAULT 'de')
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $body$
WITH words AS (
 SELECT count(*) FILTER (WHERE learned = true)::integer AS learned_count,
        count(*) FILTER (WHERE favorite = true)::integer AS favorite_count
 FROM public.lm_word_progress WHERE user_id=(SELECT auth.uid()) AND language=p_language
), lessons AS (
 SELECT level,count(*)::integer AS completed_count
 FROM public.lm_lesson_progress
 WHERE user_id=(SELECT auth.uid()) AND language=p_language AND progress_percent=100
 GROUP BY level
), events AS (
 SELECT event_type,details,occurred_at FROM public.lm_study_events
 WHERE user_id=(SELECT auth.uid()) AND language=p_language
), modes AS (
 SELECT coalesce(details->>'mode','other') AS mode_name,count(*)::integer AS mode_count
 FROM events WHERE event_type='exercise_completed'
 GROUP BY coalesce(details->>'mode','other')
), activity AS (
 SELECT (occurred_at AT TIME ZONE 'UTC')::date AS activity_date,
        count(*)::integer AS event_count
 FROM events WHERE occurred_at >= now()-interval '94 days'
 GROUP BY (occurred_at AT TIME ZONE 'UTC')::date
)
SELECT jsonb_build_object(
 'learned',(SELECT learned_count FROM words),
 'favorites',(SELECT favorite_count FROM words),
 'lessons',(SELECT coalesce(jsonb_object_agg(level,completed_count),'{}'::jsonb) FROM lessons),
 'exercises',(SELECT count(*)::integer FROM events WHERE event_type='exercise_completed'),
 'quizzes',(SELECT count(*)::integer FROM events WHERE event_type='quiz_completed'),
 'modes',(SELECT coalesce(jsonb_object_agg(mode_name,mode_count),'{}'::jsonb) FROM modes),
 'days',(SELECT coalesce(jsonb_agg(jsonb_build_object('date',activity_date,'count',event_count) ORDER BY activity_date),'[]'::jsonb) FROM activity)
);
$body$;
REVOKE ALL ON FUNCTION public.lm_progress_summary(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.lm_progress_summary(text) TO authenticated;
