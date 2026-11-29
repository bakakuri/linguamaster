-- Applied to the Fullstack / linguamaster Supabase project.
-- This RPC temporarily writes the authenticated user's own diagnostic word progress,
-- reads and deletes it inside one PostgreSQL transaction. The row is never
-- visible to other sessions and does not persist after the function returns.
create or replace function public.lm_sync_roundtrip_diagnostic()
returns jsonb language plpgsql security invoker set search_path=''
as $function$
declare
 v_owner uuid := (select auth.uid());
 v_probe text := '__linguamaster_diagnostic__:' || gen_random_uuid()::text;
 v_found boolean := false;
 v_deleted text;
begin
 if v_owner is null then raise exception 'Authentication required' using errcode='28000'; end if;
 insert into public.lm_word_progress(user_id, language, word_id, learned, favorite)
 values(v_owner, 'de', v_probe, false, false);
 select exists(select 1 from public.lm_word_progress
   where user_id=v_owner and language='de' and word_id=v_probe
   and learned=false and favorite=false) into v_found;
 if not v_found then raise exception 'Roundtrip read failed' using errcode='P0001'; end if;
 delete from public.lm_word_progress
  where user_id=v_owner and language='de' and word_id=v_probe
  returning word_id into v_deleted;
 if v_deleted is distinct from v_probe then raise exception 'Roundtrip cleanup failed' using errcode='P0001'; end if;
 return jsonb_build_object('authenticated',true,'write_read_delete',true,
  'server_time',now(),'permanent_progress_changed',false);
end;
$function$;
revoke all on function public.lm_sync_roundtrip_diagnostic() from public, anon;
grant execute on function public.lm_sync_roundtrip_diagnostic() to authenticated;
