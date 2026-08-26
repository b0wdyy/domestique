# Waar we gebleven zijn

_Laatst bijgewerkt: 25 augustus 2026_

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
| Auto-refresh: service + Strava-repository   | ✅ gebouwd, zie `11-...md`   |
| Auto-refresh **verifiëren** + foutpad       | ⏸️ wacht op de sessie        |
| **Sessie (koppelen ≠ inloggen)**            | 🔨 **hier gebleven**         |

## Wat er werkt

- `/connect` → Strava-consent → callback → `exchangeCode` → upsert → redirect.
- Lagen: route → service → repository → Strava/Supabase. Pijlen één kant op.
  - `server/repositories/strava.repository.ts`: `exchangeCode`, `refreshTokens`,
    `getActivities`, één `BASE_URL`
  - `server/repositories/athlete.repository.ts`: `getAthleteTokens` (maybeSingle),
    `upsertAthleteTokens(athleteId, tokens)`
  - `server/services/athlete.service.ts`: `getValidAccessToken(athleteId)`,
    5 min marge, gooit als er geen rij is
- Gecommit als `cf93b14`. **Niet gecommit (werk in uitvoering):**
  `BASE_URL_API` + `getActivities` in `strava.repository.ts`, en een eerste
  `server/api/activities/index.get.ts` die `athleteId` uit de query haalt.
- `pnpm lint` en `pnpm typecheck` groen. `getValidAccessToken` is **nog door
  niemand aangeroepen** — hij werkt op papier.

## Volgende stap — sessie, dan verifiëren

Besloten: sessie eerst, want `/api/activities` heeft hem toch nodig.

**Open vragen die je nog moest beantwoorden (kort):**

1. Waarom is een kale `athlete_id=12345`-cookie niet genoeg — wat moet de
   server kunnen controleren?
2. Wat doet h3's `useSession(event, { password })` daaraan, en waar komt
   `password` vandaan? (Docs: h3 → Session. Let op de minimale lengte, en
   denk `08-...md`: fail-fast.)

**Daarna bouwen, in deze volgorde:**

1. `password` in `runtimeConfig` + `.env` (`NUXT_SESSION_PASSWORD`), fail-fast
2. In de callback, ná de upsert: sessie zetten met `{ athleteId }`
3. `server/utils/requireAthleteId.ts`: sessie lezen, geen atleet → 401.
   Ontvangt een `event` → HTTP-laag, dus `server/utils/`, niet de service.
   Nieuw bestand buiten `app/` → `pnpm types`.
4. `server/api/activities/index.get.ts`: `requireAthleteId` →
   `getValidAccessToken` → `getActivities` → teruggeven
5. **Verifiëren.** Schrijf eerst op wat je verwacht in `athlete_tokens`:
   - call 1: token van 24 aug is verlopen → refresh → `expires_at` ~6 u
     vooruit, `updated_at` verschoven
   - call 2: geen refresh → `updated_at` **ongewijzigd**
6. Foutpad: refresh mislukt (koppeling ingetrokken bij Strava → 4xx). Waar
   vang je dat, en wat krijgt de gebruiker? Dat is geen 500.

**Let op in de WIP-route `activities/index.get.ts`:** hij checkt
`typeof athleteId !== 'number'` op een query-parameter. Wat is het type van
álles wat uit `getQuery` komt? Probeer hem eens met `?athleteId=123` en kijk
welke status je krijgt. (Wordt sowieso vervangen door `requireAthleteId`.)

**Review-opmerkingen (achtergrond-reviewer, om te wegen — niet per se doen):**

- Twee gelijktijdige requests vlak voor `expires_at` doen allebei een refresh
  en schrijven allebei; de laatste kan een ouder token wegschrijven. Voor
  Single Player nauwelijks relevant, en Strava zegt dat oud én nieuw token
  allebei geldig blijven — noteren, niet nu oplossen.
- In de callback krijgen `error`/verkeerde scopes een redirect naar
  `/connect`, maar een mislukte `exchangeCode` (bv. hergebruikte `code` na een
  reload) een kale error-pagina. Inconsistent voor de gebruiker; pak dit mee
  bij het foutpad (stap 6).
- `getActivities` is ongetypeerd en zonder paginering (`page`/`per_page`).
  Hoort bij Epic 2, niet bij de verificatie.

**Kleine losse eindjes:**

- `BASE_URL_API` afleiden van `BASE_URL` (staat nu twee keer `www.strava.com`)
- Check of de OAuth-endpoints óók naar `api-v3.strava.com` verhuizen in 2027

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
