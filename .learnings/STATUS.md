# Waar we gebleven zijn

_Laatst bijgewerkt: 13 augustus 2026_

## Actief: Epic 1 — Fundament & Auth

| Taak                                            | Status                        |
| ----------------------------------------------- | ----------------------------- |
| Nuxt opzetten (Tailwind, ESLint)                 | ✅ (Pinia bewust uitgesteld)  |
| Strava API-app + client ID/secret in `.env`      | ✅ zie `01-...md`             |
| OAuth: login → consent                           | ✅ zie `02-...md`             |
| OAuth: `state`-cookie in login-route             | ✅ zie `03-...md`             |
| OAuth: callback-route + `state`-validatie        | ✅ zie `04-...md`             |
| Token-exchange (code → access/refresh token)     | ✅ zie `05-...md`             |
| Tokens opslaan in Supabase + auto-refresh        | 🔨 **hier gebleven**          |

## Wat er werkt

- `server/api/auth/login/index.get.ts` → redirect naar Strava-consent, mét
  `state` in cookie (`httpOnly`, `sameSite: lax`, `path: /api/auth`, 10 min) én URL.
- `server/api/auth/callback/index.get.ts` → volledige afhandelketen:
  state-validatie (403, nonce altijd verbruikt) → cancel (`/connect`) →
  code-check → scope-check (`/connect?error=wrong_scopes`) → token-exchange
  (4xx door / 5xx+netwerk → 502 / rest → 500; details alleen server-side gelogd).
- Volledig getest: normale flow, cancel, nepstate (curl), kaal incognito,
  vinkje-uit-scope, nepcode (curl), herhaalde callback.
- Tokens worden nog alléén server-side gelogd — opslaan is de volgende taak.

## ⚠️ Eerste minuut morgen

`connect.vue` is (eigen initiatief) gewired naar `/api/auth/login` via
`navigateTo('/api/auth/login')` — **nog niet in de browser getest**. Vermoeden:
Vue Router kent die route niet en faalt client-side. Zo ja: zoek in de
Nuxt-docs bij `navigateTo` de optie voor niet-Vue-bestemmingen.

## Volgende stap (stap 6) — tokens opslaan in Supabase, opdracht in het kort

**Doel:** tokens uit de callback persistent maken, als opstap naar auto-refresh.

1. Supabase-project aanmaken; begrijp het verschil tussen de **anon key** en de
   **service_role key** — welke hoort waar, en waarom mag service_role alléén
   server-side? (zelfde redenering als `clientSecret`)
2. Keys via `runtimeConfig` uit `.env` (patroon van `NUXT_STRAVA_*` herhalen)
3. Tabelontwerp: welke kolommen heb je minimaal nodig?
   (denk: athlete id, access token, refresh token, expires_at, timestamps)
4. Keuze: `@supabase/supabase-js` rechtstreeks in server routes, of de
   `@nuxtjs/supabase`-module — onderzoek beide, kies bewust
5. In de callback: `console.log` vervangen door een upsert
6. Auto-refresh komt daarná als eigen stapje (aparte helper, `expires_at`-check)

**Nog niet:** activiteiten ophalen (Epic 2) en `connect.vue` wiren.

## Open tech debt

- Opstart-validatie die faalt bij lege verplichte config (Nitro-plugin, "fail fast")
- `server/api/auth/.gitkeep` mag weg
- `app/pages/connect.vue` doet nog een nep-`setTimeout`; moet naar `/api/auth/login` wijzen
  (let op: client-side `navigateTo` naar een server-route werkt niet zomaar)
- Strava base URL wordt `api-v3.strava.com` vanaf jan 2027
