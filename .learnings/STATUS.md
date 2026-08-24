# Waar we gebleven zijn

_Laatst bijgewerkt: 19 augustus 2026_

## Actief: Epic 1 — Fundament & Auth

| Taak                                        | Status                       |
| ------------------------------------------- | ---------------------------- |
| Nuxt opzetten (Tailwind, ESLint)            | ✅ (Pinia bewust uitgesteld) |
| Strava API-app + client ID/secret in `.env` | ✅ zie `01-...md`            |
| OAuth: login → consent                      | ✅ zie `02-...md`            |
| OAuth: `state`-cookie in login-route        | ✅ zie `03-...md`            |
| OAuth: callback-route + `state`-validatie   | ✅ zie `04-...md`            |
| Token-exchange (code → access/refresh)      | ✅ zie `05-...md`            |
| `connect.vue` op de echte flow              | ✅ zie `06-...md`            |
| Supabase: project, tabel, RLS, migraties    | ✅ zie `07-...md`            |
| Supabase-client in Nitro                    | 🔨 **hier gebleven**         |
| Upsert in de callback                       | ⬜ nog niet begonnen         |
| Auto-refresh vóór elke API-call             | ⬜ nog niet begonnen         |

## Wat er werkt

- **OAuth end-to-end klikbaar.** `/connect` → Strava consent → callback met
  state-validatie, scope-check en token-exchange. Tokens worden nog alleen
  server-side gelogd.
- **Supabase staat.** Tabel `athlete_tokens` (RLS aan, nul policies, GRANTs
  ingetrokken voor `anon`/`authenticated`), `updated_at`-trigger,
  `rls_auto_enable` event trigger als vangnet.
- **Migraties in de repo**, beide gepusht:
  - `20260813205804_remote_schema.sql` — baseline, opgeschoond uit `db pull`
  - `20260813210423_harden_athlete_tokens.sql` — `created_at` not null,
    `search_path` op de triggerfunctie, `revoke all … from anon, authenticated`
- **`@supabase/supabase-js`** geïnstalleerd (bewust géén `@nuxtjs/supabase`,
  redenering in `07-...md`).
- **`runtimeConfig.supabase`** = `{ projectUrl, secretKey }`, gevoed uit
  `NUXT_SUPABASE_*`. Beide private — de browser praat nooit met Supabase.
- **Styling op Tailwind-utilities** (PR #1): scoped `<style>`-blokken weg uit
  `connect.vue`, `DisconnectedChart` en `PmcChart`; kleuren via de tokens uit
  `@theme`. Nog niet visueel nagelopen in de browser.

## ⚠️ Eerste minuut morgen

`server/utils/supabase.ts` staat er, maar er zijn **drie punten open** uit de
review. Pak die eerst, het zijn kleine dingen:

1. **`createError('Invalid credentials')`** — misleidende boodschap. De
   gebruiker deed niets fout; de sérver mist config. Welke statuscode hoort
   hierbij (herlees de 4xx/5xx-redenering in `05-...md`), en wat doet
   `createError` met alleen een string?
2. **Het type liegt.** `let client: SupabaseClient` is `undefined` vóór de
   eerste aanroep. TS controleert dit niet bij een module-level `let`, dus de
   garantie klopt niet. Laat de tweede toestand toe in het type en check of
   `if (!client)` nog correct narrowt.
3. **De naam.** `createSupabaseClient` maakt bij de tweede aanroep niets. Kies
   een naam die beschrijft wat er echt gebeurt (kijk naar Nuxt/Nitro-conventies
   voor "geef me het gedeelde exemplaar").

## Daarna: de upsert

1. In `server/api/auth/callback/index.get.ts` de `console.log` vervangen door
   een upsert op `athlete_tokens`.
2. Let op de conversie: Strava's `expires_at` is Unix-**seconden**,
   `new Date()` verwacht **milliseconden**. Factor 1000.
3. `athlete_id` komt uit de token-response (zie `05-...md`).
4. Wat doe je als de upsert faalt? De tokens zijn dan al opgehaald en de `code`
   is verbruikt — de gebruiker kan niet zomaar opnieuw. Denk na over het
   foutpad vóór je het happy path af hebt.
5. Verifieer in het Supabase-dashboard dat de rij er staat, en doe de flow
   daarna nog een keer: wordt er geüpdatet in plaats van een tweede rij
   aangemaakt? Beweegt `updated_at` mee terwijl `created_at` stil blijft?

**Daarna pas** auto-refresh (aparte helper, `expires_at`-check).
**Nog niet:** activiteiten ophalen (Epic 2).

## Open tech debt

- Opstart-validatie die faalt bij lege verplichte config (Nitro-plugin, "fail
  fast") — nu klaagt `supabase.ts` pas als iemand de route aanroept
- `server/api/auth/.gitkeep` mag weg
- Vier hexes zonder token in `@theme` (`#f2f2f5`, `#ededf0`, `#33333b`, `#44444c`)
- `connect.vue`: `md:min-w-[1320px]` geeft horizontale scroll tussen ~768–1320px
- `connect.vue`: accessible name van de Strava-link plakt naam + scope + pijl aaneen
- Strava base URL wordt `api-v3.strava.com` vanaf jan 2027
