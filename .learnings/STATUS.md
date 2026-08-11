# Waar we gebleven zijn

_Laatst bijgewerkt: 12 augustus 2026_

## Actief: Epic 1 — Fundament & Auth

| Taak                                            | Status                        |
| ----------------------------------------------- | ----------------------------- |
| Nuxt opzetten (Tailwind, ESLint)                 | ✅ (Pinia bewust uitgesteld)  |
| Strava API-app + client ID/secret in `.env`      | ✅ zie `01-...md`             |
| OAuth: login → consent                           | ✅ zie `02-...md`             |
| OAuth: callback + `state`-validatie              | 🔨 **hier gebleven**          |
| Token-exchange (code → access/refresh token)     | ⬜                            |
| Tokens opslaan in Supabase + auto-refresh        | ⬜                            |

## Wat er werkt

- `server/api/auth/login/index.get.ts` → redirect naar Strava's toestemmingsscherm.
  Scope `activity:read_all`, URL gebouwd met `new URL()` + `searchParams`.
- `runtimeConfig.strava` = `{ clientId, clientSecret, redirectUri }`, alle defaults leeg,
  gevoed uit `NUXT_STRAVA_*` in `.env`.
- Handmatig getest: `/api/auth/login` in de browser → Strava-scherm verschijnt.

## Volgende stap (stap 4) — opdracht in het kort

**Doel:** callback-route die bewijst dat de redirect hoort bij een flow die jij startte.

Waartegen `state` beschermt: een aanvaller laat jou zijn `code` inwisselen, waardoor _zijn_
Strava-account aan _jouw_ sessie hangt (OAuth login-CSRF).

In de **login-route**:

1. Genereer een cryptografisch random waarde (geen `Math.random()` — zoek op waarom)
2. `setCookie(event, ...)` — beslis bewust over elke vlag:
   - `httpOnly` — moet browser-JS erbij kunnen?
   - `sameSite` — ⚠️ de subtiele: Strava redirect vanaf een ánder domein. Welke waarde laat
     de cookie overleven, welke laat hem stilzwijgend verdwijnen?
   - `secure` — nu op http://localhost; wat wil je in productie?
   - `maxAge` — hoe lang mag iemand over een toestemmingsscherm doen?
3. Diezelfde waarde als `state` in de authorize-URL

In de **callback-route** (pad exact volgens `NUXT_STRAVA_REDIRECT_URI`):

4. Query uitlezen (grep `nitro-imports.d.ts` op `query`)
5. Afhandelen in deze volgorde:
   - `error=access_denied` → gebruiker weigerde; normale uitkomst, geen crash
   - `state` uit query moet matchen met cookie; ontbreekt of mismatch → `createError({...})`
   - cookie opruimen na gebruik (eenmalig)
6. **Nog geen token-exchange.** Alleen aantonen dat de `code` binnen is.

**Drie tests:**

- Normale flow → landt op callback met geldige code
- "Cancel" op Strava → nette afhandeling
- `/api/auth/callback?code=test&state=onzin` rechtstreeks aanroepen → **moet falen**.
  Slaagt dit, dan werkt je beveiliging niet.

## Open tech debt

- Opstart-validatie die faalt bij lege verplichte config (Nitro-plugin, "fail fast")
- `server/api/auth/.gitkeep` mag weg
- `app/pages/connect.vue` doet nog een nep-`setTimeout`; moet naar `/api/auth/login` wijzen
  (let op: client-side `navigateTo` naar een server-route werkt niet zomaar)
- Strava base URL wordt `api-v3.strava.com` vanaf jan 2027
