# Strava Trainingsdashboard — Backlog v2

_Nuxt leerproject. Bijgewerkt na review van de Claude Design-mockup (Fietstraining_Dashboard.html)._

**Wijzigingen t.o.v. v1:**

- Blokken-pagina (oude Epic 5) geschrapt — blokplanning leeft in TrainingPeaks/JOIN; vervangen door blok-annotaties op de PMC-chart
- 10 features uit de mockup toegevoegd die nog geen story hadden (countdown, rittype-labels, tijd-in-zone, decoupling, gewichtstracking, e.a.)
- Nieuwe Epic "Berekeningen" voor stream-gebaseerde metrics (peak power, decoupling, tijd in zone)
- Navigatie: twee tabs — Overzicht en Activiteit

---

## Research-samenvatting (ongewijzigd, zie v1 voor detail)

- Strava API: OAuth 2.0, tokens verlopen elke 6 uur → server-side refresh verplicht
- Rate limits: 200 req/15 min, 2000/dag (overall); non-upload 100/15min, 1000/dag
- Single Player Mode volstaat (eigen data, geen review); actief Strava-abonnement vereist ✓ (heb je al)
- Webhooks aangeraden boven pollen; endpoint moet publiek bereikbaar zijn en binnen 2 s een 200 OK geven
- Base URL wijzigt naar `api-v3.strava.com` vanaf jan 2027 — noteer als tech debt-item

## Tech stack (ongewijzigd)

Nuxt 3/4 · Nitro server routes (OAuth/tokens) · Supabase (tokens + activity cache + settings) · Pinia · Chart.js of ApexCharts · MapLibre/Leaflet (activiteit-detail) · Tailwind · Vercel/Netlify (publieke webhook-URL)

---

## Epic 1 — Fundament & Auth

- [x] Nuxt project opzetten (Tailwind, ESLint) — Pinia bewust uitgesteld, `useState()` volstaat voorlopig
- [x] Strava API-app aanmaken (Single Player Mode), client ID/secret in `.env`
- [ ] OAuth-flow: login → Strava consent → callback route
  - [x] `runtimeConfig.strava` gevoed uit `NUXT_STRAVA_*`
  - [x] `/api/auth/login` → redirect naar Strava consent (scope `activity:read_all`)
  - [x] `state`-parameter + cookie (CSRF-bescherming)
  - [x] `/api/auth/callback`: query uitlezen, state valideren, `access_denied` afhandelen
  - [x] Token-exchange: `code` → access/refresh token
  - [x] `connect.vue` koppelen aan de echte flow — `<a href>` i.p.v. button+`navigateTo` (zie `.learnings/06-...md`)
- [ ] Tokens opslaan in Supabase, automatische refresh vóór elke API-call
  - [x] Supabase-project + keys in `runtimeConfig` (`NUXT_SUPABASE_*`, beide private)
  - [x] Tabel `athlete_tokens` + `updated_at`-trigger, RLS aan zonder policies, GRANTs ingetrokken
  - [x] Migraties in de repo (`supabase/migrations/`), CLI gelinkt
  - [x] Keuze `@supabase/supabase-js` boven `@nuxtjs/supabase` (zie `.learnings/07-...md`)
  - [x] `server/utils/supabase.ts` afgerond + fail-fast-plugin (zie `.learnings/08-...md`)
  - [x] `upsertAthleteTokens` + `getAthleteTokens` in de repository, `exchangeCode`/`refreshTokens` in `strava.repository` (zie `.learnings/09-...md`)
  - [x] `getValidAccessToken`-service met 5 min marge vóór `expires_at`
  - [ ] Verifiëren via `/api/activities` (refresh-tak én geldig-tak) + foutpad (koppeling ingetrokken → 4xx)
- [ ] Sessie: koppelen ≠ inloggen — de server moet weten welke atleet in de browser zit ← **hier gebleven**
  - [ ] h3 `useSession` (versleutelde cookie, `password` in `runtimeConfig`, fail-fast)
  - [ ] Sessie zetten in de callback na de upsert
  - [ ] `requireAthleteId(event)` in `server/utils/` → 401 zonder sessie; gebruiken in `/api/activities`

## Epic 2 — Data ophalen & opslaan

- [ ] Server route: activiteiten ophalen en cachen in Supabase
- [ ] Webhook-endpoint voor real-time sync (incl. `hub.challenge`-verificatie)
- [ ] Streams (power, HR, cadans, elevation, GPS) on-demand ophalen en cachen per activiteit
- [ ] **Nieuw:** instellingen-tabel: FTP-historiek, gewicht-historiek, power-zones, weekdoel uren, event-datum, blokdefinities (datumrange + label)

## Epic 3 — Berekeningen _(nieuw)_

- [ ] TSS per rit (uit NP en FTP-op-datum)
- [ ] CTL / ATL / TSB (dagelijkse berekening over historiek)
- [ ] **Nieuw:** peak power 7d (beste vermogenswaarden uit streams)
- [ ] **Nieuw:** decoupling (Pw:Hr-drift, vereist power + HR stream)
- [ ] **Nieuw:** tijd in zone per rit (op basis van zones uit instellingen)
- [ ] **Nieuw:** TSS-week vs. 4-weeks gemiddelde
- [ ] **Nieuw:** rittype-classificatie (HERSTEL / DUUR / SWEET SPOT / DREMPEL / VO2MAX / TEMPO / GROEPSRIT) — v1: handmatig label, later evt. automatisch uit power-verdeling
- [ ] **Nieuw:** BINNEN/BUITEN-detectie (Strava's `trainer`-veld)

## Epic 4 — Overzichtsscherm

- [ ] Layout + navigatie (2 tabs: Overzicht, Activiteit)
- [ ] **Nieuw:** event-countdown (dagen tot event-datum uit instellingen)
- [ ] Hero: TSB/vorm als groot getal met status (Zwaar opbouwend / Opbouwend / Fris)
- [ ] PMC-chart 90 dagen (CTL/ATL/TSB) als middelpunt
- [ ] **Nieuw:** blokgrenzen als annotaties op de PMC-chart (banden/lijnen + label uit instellingen)
- [ ] Metriekrij: FTP + trend + piek 7d, W/kg (uit gewicht-historiek), TSS deze week vs. 4-wk gem., uren deze week vs. doel
- [ ] Recente ritten-tabel (laatste 12): datum, naam, type-label, BINNEN-tag, duur, gem. W, TSS, afstand, verdeling

## Epic 5 — Activiteit-detail

- [ ] Power-over-tijd grafiek met zone-kleurbanden
- [ ] Stats-paneel: gem. vermogen, NP, IF, TSS, variabiliteit, hoogtemeters, gem./max HR, decoupling, gem. cadans
- [ ] **Nieuw:** tijd-in-zone grafiek
- [ ] Route-kaart (klein, secundair)
- [ ] **Nieuw:** hoogteprofiel

## Epic 6 — Polish (later)

- [ ] Mobielvriendelijke layout
- [ ] Automatische rittype-classificatie
- [ ] Export/deel-functie

---

## Tech debt

- [x] Opstart-validatie voor verplichte runtimeConfig-waarden — `server/plugins/validate-config.ts` (zie `.learnings/08-...md`)
- [x] Typechecker: `vue-tsc` + `pnpm typecheck` — vond meteen drie fouten in `PmcChart` (zie `.learnings/08-...md`)
- [ ] `server/api/auth/.gitkeep` verwijderen (map heeft nu echte inhoud)
- [ ] Vier hexes zonder token in `@theme` (`#f2f2f5`, `#ededf0`, `#33333b`, `#44444c`) — tokens toevoegen of naar het dichtstbijzijnde bestaande token mappen (rest is gemigreerd in PR #1)
- [ ] `connect.vue`: `md:min-w-[1320px]` geeft horizontale scroll tussen ~768px en ~1320px (tablet/split-screen/kleine laptop)
- [ ] `connect.vue`: accessible name van de Strava-link plakt naam + scope + "Verbind →" aan elkaar; pijlglyph wordt door sommige screenreaders letterlijk voorgelezen
- [ ] Strava base URL wijzigt naar `api-v3.strava.com` vanaf jan 2027
- [ ] Auto-imports buiten `app/` worden niet live geregenereerd; `pnpm types` na een nieuw type/util (zie `.learnings/10-...md`)
- [ ] `server/services/` en `shared/utils/metrics/` zijn nog leeg — pas invullen als er echt iets te orkestreren valt
- [ ] `clientId` wordt door destr als `number` getypeerd; nu opgelost met `String()` op de gebruiksplek — overweeg module-augmentatie als dit vaker terugkomt

## Volgorde-advies

1 → 2 → 3 (TSS/CTL/ATL eerst, rest van de berekeningen mag parallel met 4) → 4 → 5 → 6.
Epic 3 is bewust een eigen epic: stream-verwerking is het meest foutgevoelige deel en verdient losse, testbare functies (goede kandidaat voor unit tests — leerzaam in een Nitro/Vitest-setup).
