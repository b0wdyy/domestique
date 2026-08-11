# 01 — Strava API-app + env-variabelen

_Epic 1, taak: "Strava API-app aanmaken, client ID/secret in `.env`" — afgerond_

## Strava-applicatie

- Aangemaakt via Strava → Settings → My API Application (Single Player Mode volstaat)
- **Authorization Callback Domain** = `localhost`
  - Het is een _domein_, geen URL: geen scheme, geen poort, geen pad
  - Strava matcht de volledige `redirect_uri` later tegen dit domein

## Welke waarden heb je nodig

Drie, en ze komen niet uit dezelfde bron:

| Variabele                   | Herkomst        | Geheim? |
| --------------------------- | --------------- | ------- |
| `NUXT_STRAVA_CLIENT_ID`     | Strava          | nee     |
| `NUXT_STRAVA_CLIENT_SECRET` | Strava          | **ja**  |
| `NUXT_STRAVA_REDIRECT_URI`  | zelf gekozen    | nee     |

De redirect URI is `http://localhost:3000/api/auth/callback`. Die waarde heb je op twee
momenten nodig — bij de redirect náár Strava én bij de token-exchange — en Strava vergelijkt
byte-voor-byte. Daarom één keer in config, niet twee keer hardcoded.

De officiële parameternaam in de OAuth-spec en in Strava's foutmeldingen is `redirect_uri`
(niet `callback_url`). Zelfde naam aanhouden scheelt vertaalwerk bij het debuggen.

## Configuratie versus state

Belangrijkste inzicht van deze taak.

Access token en refresh token horen **niet** in `.env`:

- Env wordt gelezen bij het opstarten van de server; het access token verloopt na 6 uur
- Een draaiende server kan niet naar `.env` schrijven (en op Vercel is het filesystem read-only)
- Tokens verschillen per gebruiker

→ **Configuratie** = statisch, hoort bij de applicatie, komt uit env.
→ **State** = dynamisch, hoort bij een gebruiker, hoort in een database (hier: Supabase).

## Naamgeving en de `NUXT_`-prefix

- Gekozen voor namespacing: `NUXT_STRAVA_*` in plaats van kaal `NUXT_CLIENT_SECRET`
  (voorkomt botsingen als er ooit een tweede integratie bij komt)
- **Valkuil:** een `NUXT_`-variabele zonder bijbehorende sleutel in `runtimeConfig` wordt
  stilzwijgend genegeerd. Geen waarschuwing, gewoon een lege string. Dit is de nummer-één
  oorzaak van "maar hij staat toch in mijn `.env`?!"
- De mapping splitst niet zomaar op underscores: Nuxt matcht tegen de sleutels die je in
  `nuxt.config.ts` hebt gedefinieerd

## `.env` versus `.env.example`

`.env.example` gaat wél de repo in (uitzondering in `.gitignore`: `!.env.example`).
Behandeld als documentatie, niet als lijstje sleutelnamen:

- Redirect URI: ingevuld — niet geheim, en onmogelijk te raden door iemand die cloont
- Client ID en secret: leeg, met `#`-commentaar dat vertelt waar je ze aanvraagt

Als het secret ooit gecommit wordt: intrekken bij Strava. Een commit terugdraaien is niet genoeg.

## Waar de UI nu nog liegt

`app/pages/connect.vue` doet een nep-`setTimeout` + redirect naar `/`. Die wordt vervangen
zodra de echte OAuth-route er staat.
