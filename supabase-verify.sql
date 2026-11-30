-- Optional configuration checks after supabase-setup.sql.
-- Run as the project administrator in SQL Editor. This makes no study-data changes.
do $$
declare
  table_oid oid := 'public.enterprise_progress'::regclass;
  function_oid oid := 'public.save_enterprise_progress(jsonb,bigint)'::regprocedure;
begin
  if not (select relrowsecurity from pg_class where oid=table_oid) then
    raise exception 'Row Level Security is not enabled';
  end if;
  if has_table_privilege('anon',table_oid,'SELECT')
     or has_table_privilege('anon',table_oid,'INSERT')
     or has_table_privilege('anon',table_oid,'UPDATE')
     or has_table_privilege('anon',table_oid,'DELETE') then
    raise exception 'Anonymous clients must not have table access';
  end if;
  if not has_table_privilege('authenticated',table_oid,'SELECT') then
    raise exception 'Authenticated users need SELECT permission';
  end if;
  if has_table_privilege('authenticated',table_oid,'INSERT')
     or has_table_privilege('authenticated',table_oid,'UPDATE')
     or has_table_privilege('authenticated',table_oid,'DELETE') then
    raise exception 'Browser writes must use the guarded save function';
  end if;
  if has_function_privilege('anon',function_oid,'EXECUTE') then
    raise exception 'Anonymous clients must not execute the save function';
  end if;
  if not has_function_privilege('authenticated',function_oid,'EXECUTE') then
    raise exception 'Authenticated users need the save function';
  end if;
  if not exists(select 1 from pg_policy where polrelid=table_oid and polname='enterprise_owner_read' and polpermissive) then
    raise exception 'The owner-read policy is missing';
  end if;
  if not exists(select 1 from pg_policy where polrelid=table_oid and polname='enterprise_owner_guard' and not polpermissive) then
    raise exception 'The restrictive owner guard is missing';
  end if;
  if not (select prosecdef from pg_proc where oid=function_oid) then
    raise exception 'The guarded write function has unexpected execution settings';
  end if;
  if not exists(select 1 from pg_proc p, unnest(p.proconfig) as setting where p.oid=function_oid and setting like 'search_path=%') then
    raise exception 'The save function must pin its search path';
  end if;
  raise notice 'Configuration checks passed. Now sign in and test a save, another device, and a second account.';
end;
$$;
