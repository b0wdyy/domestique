# 07 — Supabase: keys, RLS, tabel en migraties

_19 augustus 2026 · Epic 1, stap 6 (in uitvoering)_

## API-keys: welke waar?

Supabase heeft de namen recent gewijzigd. Zelfde concept, andere labels:

| Oud (legacy)   | Nieuw              | Privileges | Waar                   |
| -------------- | ------------------ | ---------- | ---------------------- |
| `anon`         | `sb_publishable_…` | laag       | mag in de browser      |
| `service_role` | `sb_secret_…`      | verhoogd   | **alleen** server-side |

Het onderscheidende woord in de docs: de secret key **bypasst Row Level
Security**. Dat is de hele reden dat hij nooit in een bundle mag.

Zelfde redenering als `clientSecret` bij Strava, met één addertje: de
publishable key is alléén veilig _op voorwaarde dat_ RLS correct staat.
Bij Strava is de scheiding binair; hier hangt de veiligheid van de "veilige"
key af van iets anders dat jij moet instellen.

## RLS: de val waar ik in trapte

Staat RLS standaard aan op een nieuwe tabel? **Het hangt ervan af hoe je
de tabel maakt:**

| Manier                          | RLS                            |
| ------------------------------- | ------------------------------ |
| Dashboard → Table Editor        | **aan** (Supabase-UI doet dit) |
| SQL Editor / raw `CREATE TABLE` | **uit** — zelf toevoegen       |

Postgres zet RLS nooit uit zichzelf aan. Ik maakte de tabel via de SQL Editor
en vergat `alter table … enable row level security` — precies de klassieke fout.
De **Advisors → Security**-lint in het dashboard vangt dit.

Vangnet dat nu in de database staat: een event trigger `rls_auto_enable` die
RLS aanzet op elke nieuwe tabel in `public` (snippet uit de Supabase-docs).

## RLS + nul policies = deny by default

Contra-intuïtief maar cruciaal: op een tabel die _alleen_ server-side benaderd
wordt, zet je RLS aan en schrijf je **expres geen policies**. Postgres kent geen
impliciete "mag wel" — geen policy betekent geweigerd. De secret key bypasst
RLS en werkt gewoon door.

**Het lege regelboek ís de regel.**

## GRANT en RLS zijn twee onafhankelijke lagen

`supabase db pull` liet dit zien:

```
GRANT ALL ON public.athlete_tokens TO anon;
```

De publishable key heeft dus `ALL` op de tokens-tabel — dat is Supabase's
standaardinrichting (`ALTER DEFAULT PRIVILEGES`). RLS was de enige gesloten deur.

Daarom alsnog `revoke all … from anon, authenticated`. Niet omdat RLS faalde,
maar omdat één laag nooit de laatste mag zijn: voeg je over een half jaar een
policy toe, dan staat de GRANT er nog en gaat alles ineens open.
→ **defense in depth**: openen moet twee bewuste handelingen kosten.

## Tabelontwerp: `athlete_tokens`

| kolom           | type                                    | waarom                                                                          |
| --------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| `athlete_id`    | `bigint` PK                             | conflict-target voor de upsert; Strava-id's zijn te groot voor `int4`           |
| `access_token`  | `text` NN                               |                                                                                 |
| `refresh_token` | `text` NN                               | kern van de auto-refresh                                                        |
| `expires_at`    | `timestamptz` NN                        | Strava geeft Unix-**seconden**; `Date` verwacht **milliseconden** → factor 1000 |
| `created_at`    | `timestamptz` NN default `now()`        |                                                                                 |
| `updated_at`    | `timestamptz` default `now()` + trigger |                                                                                 |

### `default` vuurt alleen bij INSERT

Daarom kan `updated_at` niet met een default alleen: die zou over drie maanden
nog het moment van de eerste login tonen terwijl het token twintig keer
ververst is. Erger dan geen kolom, want hij liegt.

Oplossing: `BEFORE UPDATE … FOR EACH ROW` trigger die `NEW.updated_at = now()`
zet. **Database regelt het** > elke schrijfplek in de code moet eraan denken.

### `SECURITY DEFINER` + vaste `search_path`

Een functie met verhoogde rechten die zijn eigen `search_path` mag meebrengen,
is een aanvalspad. Vandaar `set search_path to 'pg_catalog'`. Supabase's lint
(`function_search_path_mutable`) klaagt hierover — ook op gewone functies.

## Migraties

Conventie: `supabase/migrations/YYYYMMDDHHmmss_korte_beschrijving.sql`, UTC.

**Waarom de tijdstempel:** migraties draaien in lexicografische volgorde, en
`20260813…` sorteert altijd vóór `20260901…`. Alfabetisch = chronologisch.
Met `01_`, `02_` loop je vast zodra twee branches tegelijk iets toevoegen.

Beschrijving = **wat de migratie doet** (`create_athlete_tokens`), niet de
eindtoestand. Over tien migraties lees je zo een logboek.

### `db pull` levert een concept, geen eindproduct

De gegenereerde migratie bevatte:

- `DROP EXTENSION pg_net` — diff-artefact; pg_net hoort bij Supabase en is
  nodig voor webhooks (Epic 2). **Nooit blind overnemen.**
- alle `ALTER DEFAULT PRIVILEGES` / `GRANT`-regels — standaardinrichting die op
  elk Supabase-project al staat, dus ruis in je migratie.
- **een verschil met wat ik dacht te hebben geschreven**: `created_at` had geen
  `not null`. De `alter table` was wel bedacht, niet uitgevoerd.

→ **De database is de bron van waarheid, niet je herinnering aan wat je typte.**
En: gegenereerde migraties lees je regel voor regel voordat je ze commit.

Vanaf nu: `supabase migration new` → schrijven → `supabase db push`.
Niets meer via de SQL Editor.

## Keuze: `@supabase/supabase-js`, niet `@nuxtjs/supabase`

De module kán zonder Supabase Auth, maar gáát ervan uit:

| Wat de module biedt                           | Gebruik ik het?         |
| --------------------------------------------- | ----------------------- |
| `useSupabaseUser()`, sessies                  | nee                     |
| Redirect-middleware (`redirect: true`)        | nee — moet ik uitzetten |
| Browser-client + publishable key in de bundle | nee — wil ik juist niet |
| `serverSupabaseServiceRole(event)`            | ja                      |

Eén van vier, en die vervangt drie regels `createClient(url, secretKey)`.

**Regel:** een integratie-module is winst als je z'n features gebruikt, en
overhead als je ze uitzet. Tel de features die je *aan*zet, niet de populariteit.

Bijkomend voordeel: als de auto-refresh straks stukloopt, kijk je in je eigen
drie regels in plaats van in module-internals.

## Zie ook

- `05-token-exchange.md` — waar de tokens vandaan komen die hier landen
- `06-connect-wiring.md` — de flow ervoor
