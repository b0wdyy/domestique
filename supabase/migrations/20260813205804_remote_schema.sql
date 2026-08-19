-- Baseline: bestaande schema-objecten, opgeschoond uit `supabase db pull`.
--
-- Weggelaten t.o.v. de gegenereerde versie:
--   * DROP EXTENSION pg_net  — artefact van de diff; pg_net hoort bij Supabase
--     en is nodig voor webhooks (Epic 2)
--   * ALTER DEFAULT PRIVILEGES / GRANT ... TO anon|authenticated|service_role
--     — dit is Supabase's standaardinrichting, aanwezig op elk nieuw project

-- Zet `updated_at` bij elke UPDATE op de huidige tijd.
-- Een DEFAULT vuurt alleen bij INSERT, vandaar een trigger.
create or replace function public.set_updated_at()
  returns trigger
  language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Strava OAuth-tokens, één rij per atleet.
-- Wordt uitsluitend server-side benaderd (Nitro + secret key).
create table if not exists public.athlete_tokens (
  athlete_id    bigint                   primary key,
  access_token  text                     not null,
  refresh_token text                     not null,
  expires_at    timestamp with time zone not null,
  created_at    timestamp with time zone default now(),
  updated_at    timestamp with time zone default now()
);

-- RLS aan, bewust GEEN policies: nul policies = deny by default.
-- De publishable key (rol `anon`) komt er daardoor niet in.
-- De secret key (`service_role`) bypasst RLS en werkt gewoon.
alter table public.athlete_tokens enable row level security;

create trigger athlete_tokens_set_updated_at
  before update on public.athlete_tokens
  for each row
  execute function public.set_updated_at();

-- Vangnet: zet RLS automatisch aan op elke nieuwe tabel in `public`,
-- zodat een tabel nooit per ongeluk open blijft staan.
create or replace function public.rls_auto_enable()
  returns event_trigger
  language plpgsql
  security definer
  set search_path to 'pg_catalog'
as $$
declare
  cmd record;
begin
  for cmd in
    select *
    from pg_event_trigger_ddl_commands()
    where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      and object_type in ('table','partitioned table')
  loop
     if cmd.schema_name is not null and cmd.schema_name in ('public') and cmd.schema_name not in ('pg_catalog','information_schema') and cmd.schema_name not like 'pg_toast%' and cmd.schema_name not like 'pg_temp%' then
      begin
        execute format('alter table if exists %s enable row level security', cmd.object_identity);
        raise log 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      exception
        when others then
          raise log 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      end;
     else
        raise log 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     end if;
  end loop;
end;
$$;

create event trigger ensure_rls
  on ddl_command_end
  when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  execute function public.rls_auto_enable();
