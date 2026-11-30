-- Run in the SQL Editor of project scdcscznhoxgotrwzhln.
-- This creates only the dedicated progress table and save function used by this app.
begin;

create table if not exists public.enterprise_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 5242880),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);

alter table public.enterprise_progress enable row level security;
revoke all on table public.enterprise_progress from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select on table public.enterprise_progress to authenticated;

drop policy if exists enterprise_owner_read on public.enterprise_progress;
create policy enterprise_owner_read on public.enterprise_progress
  for select to authenticated using ((select auth.uid()) = user_id);

-- A restrictive guard also narrows any older permissive policies on this dedicated table.
drop policy if exists enterprise_owner_guard on public.enterprise_progress;
create policy enterprise_owner_guard on public.enterprise_progress
  as restrictive for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- All writes go through this compare-and-swap function. Clients never supply a user ID.
create or replace function public.save_enterprise_progress(p_payload jsonb, p_expected_revision bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  saved public.enterprise_progress;
  current_revision bigint;
begin
  if caller is null then
    raise exception 'Sign in to save study progress' using errcode = '42501';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'A nonnegative expected revision is required' using errcode = '22023';
  end if;
  if p_payload is null
     or jsonb_typeof(p_payload) is distinct from 'object'
     or p_payload->>'version' is distinct from '1'
     or jsonb_typeof(p_payload->'days') is distinct from 'array'
     or jsonb_typeof(p_payload->'notes') is distinct from 'array'
     or jsonb_typeof(p_payload->'errors') is distinct from 'array'
     or jsonb_typeof(p_payload->'quiz') is distinct from 'object'
     or jsonb_typeof(p_payload->'lab') is distinct from 'object'
     or jsonb_typeof(p_payload->'mocks') is distinct from 'object'
     or octet_length(p_payload::text) > 5242880 then
    raise exception 'A compatible study backup under 5 MB is required' using errcode = '22023';
  end if;

  if p_expected_revision = 0 then
    insert into public.enterprise_progress (user_id, payload, revision, updated_at)
      values (caller, p_payload, 1, clock_timestamp())
      on conflict (user_id) do nothing
      returning * into saved;
  else
    update public.enterprise_progress
      set payload = p_payload, revision = revision + 1, updated_at = clock_timestamp()
      where user_id = caller and revision = p_expected_revision
      returning * into saved;
  end if;

  if not found then
    select revision into current_revision from public.enterprise_progress where user_id = caller;
    return jsonb_build_object('ok', false, 'conflict', true, 'revision', coalesce(current_revision, 0));
  end if;
  return jsonb_build_object('ok', true, 'revision', saved.revision, 'updated_at', saved.updated_at);
end;
$$;

revoke all on function public.save_enterprise_progress(jsonb, bigint) from public, anon, authenticated;
grant execute on function public.save_enterprise_progress(jsonb, bigint) to authenticated;

comment on table public.enterprise_progress is 'One private Enterprise Study Studio state per authenticated account.';
commit;
