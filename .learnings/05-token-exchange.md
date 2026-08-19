# 05 — Token-exchange (`code` → access/refresh token)

_13 augustus 2026_

## Wat gebouwd

Callback-route wisselt na de state-check de `code` in bij
`POST https://www.strava.com/oauth/token` (met `grant_type: 'authorization_code'`),
logt tokens server-side en geeft `{ ok: true }` aan de browser. Foutpad:
4xx van Strava → eigen 4xx met generieke boodschap; 5xx of geen response → 502;
niet-FetchError → 500.

## Leerpunten

- **Tokens blijven server-side.** Browser krijgt nooit tokens te zien; die gaan
  straks rechtstreeks server → Supabase. Eerste versie returnde ze naar de
  browser — fout, hersteld.
- **Echte secrets nooit in een chat/issue plakken.** Refresh token verloopt niet
  vanzelf → als gelekt behandelen → app-autorisatie ingetrokken via Strava
  Settings → My Apps → Revoke, daarna flow opnieuw.
- **`grant_type` is verplicht volgens de OAuth-spec** — Strava bleek coulant
  zonder, maar op coulance bouw je niet.
- **`FetchError` (ofetch) toont zich leeg in logs**: `status`, `statusCode` en
  `data` zijn niet-enumerable getters — expliciet benoemen dus
  (`err.statusCode`, `err.data`). `err.data` bevat Strava's foutdetails
  (bv. `AuthorizationCode/code/invalid`).
- **`catch (err)` is `unknown` in TS** → `err instanceof FetchError` narrowt
  (import uit `'ofetch'`, geen auto-import).
- **Status-mapping als tussenpersoon**: 4xx van upstream mag door (fout van het
  verzoek), 5xx van upstream = **502 Bad Gateway** (probleem zit achter mij).
  Let op: een FetchError zónder response (DNS/netwerk) heeft
  `statusCode: undefined` → ook 502-bakje.
- **Details loggen, generiek antwoorden**: `err.data` naar de serverconsole,
  naar buiten alleen "Failed to exchange code for tokens".
- **h3: `message` vs `statusMessage`**: `statusMessage` staat in de
  HTTP-statusregel (default "Server Error" als je hem weglaat), `message` in de
  JSON-body.
- **`expires_at` = Unix-timestamp (seconden)**; Strava-tokens leven ~6 uur.
  Refresh token (met `grant_type: 'refresh_token'`) haalt nieuwe op — kern van
  de auto-refresh-taak.

## Addendum: scope-check (na review)

- **Scopes zijn op het consent-scherm uitvinkbaar** — empirisch getest: vinkje
  uit → callback krijgt `scope=read` i.p.v. `read,activity:read_all`. Aanname
  ("kan niet uitgezet worden") sneuvelde door het gewoon te proberen.
- **Fail early**: scope-check vóór de exchange (de `code` is eenmalig — niet
  verspillen aan een token dat toch onbruikbaar is), maar ná de state-check
  (eerst echtheid, dan betekenis). Eerste poging stond vóór de state-check en
  brak daarmee de cancel-flow — de testmatrix ving het.
- **Check via `split(',')` + exact `includes`**, niet substring-matching
  (`"activity:read"` zou vals matchen op `"activity:read_all"`).
- **Gebruikersbeslissing ≠ aanval**: vinkje uit verdient een redirect
  (`/connect?error=wrong_scopes`), geen 403.
- **`statusMessage: err.statusMessage`** (van de FetchError) laat statusregel en
  doorgegeven statuscode altijd samen kloppen.

## Tests (groen)

| Test                               | Resultaat                            |
| ---------------------------------- | ------------------------------------ |
| Echte flow                         | `{ ok: true }`, tokens in server-log |
| Nepcode via curl (state gefixeerd) | 400 + generieke message              |
| Herhaalde callback na succes       | 403 (nonce al verbruikt)             |
