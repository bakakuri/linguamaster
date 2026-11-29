-- Already applied to the new Supabase project's pre-existing RLS event trigger.
-- Event triggers execute in their owner context; API callers should not invoke it.
revoke execute on function public.rls_auto_enable() from public,anon,authenticated;
