-- Twee correcties die uit de vergelijking van `db pull` met het ontwerp kwamen.

-- 1. `created_at` was als NOT NULL bedoeld, maar dat is nooit aangekomen.
--    Een DEFAULT vult alleen in als de kolom wordt weggelaten; expliciet
--    `null` meegeven zou anders gewoon lukken.
alter table public.athlete_tokens
  alter column created_at set not null;

-- 2. Vaste search_path op de triggerfunctie (Supabase security-lint:
--    `function_search_path_mutable`). pg_catalog blijft altijd impliciet
--    doorzocht, dus `now()` blijft werken.
alter function public.set_updated_at()
  set search_path to 'pg_catalog';

-- 3. Rechten intrekken voor de rollen achter de publishable key.
--    RLS blokkeert ze al (nul policies = deny by default); dit is een tweede
--    slot, zodat een per ongeluk toegevoegde policy niet meteen alles opent.
--    `service_role` (de secret key) houdt z'n rechten — die gebruikt Nitro.
revoke all on public.athlete_tokens from anon, authenticated;
