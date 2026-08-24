# Waar we gebleven zijn

_Laatst bijgewerkt: 24 augustus 2026_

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
| Fail-fast config + Supabase-client          | ✅ zie `08-...md`            |
| Tokens opslaan (repository + upsert)        | ✅ zie `09-...md`            |
| **Auto-refresh vóór elke API-call**         | 🔨 **hier gebleven**         |

**De hele OAuth-keten werkt end-to-end en is geverifieerd**, inclusief het
foutpad. Alleen de auto-refresh ontbreekt nog, dan is Epic 1 klaar.

## Wat er werkt

- `/connect` → Strava-consent → callback (state-validatie, cancel, scope-check,
  token-exchange) → upsert in `athlete_tokens` → redirect naar `/`.
- `server/repositories/athlete.repository.ts` doet de upsert en gooit bij een
  fout; de route vertaalt dat naar een 500 met de details in het serverlog.
- `server/plugins/validate-config.ts` stopt het opstarten bij ontbrekende
  `NUXT_*`-waarden, met exit-code 1 in productie.
- Tabel `athlete_tokens`: RLS aan, nul policies, GRANTs ingetrokken voor
  `anon`/`authenticated`. Beide lagen zijn in de praktijk aangeslagen.
- Migraties in `supabase/migrations/`, beide gepusht.
- `pnpm lint`, `pnpm typecheck`, `pnpm build` allemaal groen.

## Volgende stap — auto-refresh

**Doel:** vóór elke Strava-API-call een geldig access token hebben.

1. Waar hoort die logica? Je hebt nu route → repository. Is dit het moment voor
   een `services`-laag, of hoort het in de repository?
2. Wanneer is een token "bijna verlopen"? Ververs je precies op `expires_at`,
   of neem je marge? Bedenk wat er misgaat als je call er 30 seconden over doet.
3. De refresh zelf: `grant_type: 'refresh_token'` bij hetzelfde token-endpoint
   (zie `05-...md`). Wat krijg je terug, en wat moet je opslaan?
4. **Let op:** Strava geeft je bestaande access token terug als dat nog geldig
   is. "Net opgehaald" betekent dus niet "nog zes uur geldig" — zie `09-...md`.
5. Test ook hier het foutpad: wat als de refresh mislukt omdat de gebruiker de
   koppeling bij Strava heeft ingetrokken? Dat is een 4xx, geen serverfout.

## ⚠️ Weten voor je begint

Maak je een nieuw type of util **buiten `app/`**, draai dan `pnpm types`.
Nuxt regenereert die auto-import-types niet live. Zie `10-...md` — dat heeft een
uur gekost, dus onthoud het.

## Open tech debt

- `server/api/auth/.gitkeep` mag weg
- Vier hexes zonder token in `@theme` (`#f2f2f5`, `#ededf0`, `#33333b`, `#44444c`)
- `connect.vue`: `md:min-w-[1320px]` geeft horizontale scroll tussen ~768–1320px
- `connect.vue`: accessible name van de Strava-link plakt naam + scope + pijl aaneen
- PMC-chart is nog niet visueel nagelopen na de Tailwind-migratie (PR #1)
- Strava base URL wordt `api-v3.strava.com` vanaf jan 2027
