# 04 — Callback-route & `state`-validatie

_13 augustus 2026_

## Wat gebouwd

`server/api/auth/callback/index.get.ts`: leest de query, handelt `access_denied`
af met een redirect naar `/connect`, valideert `state` tegen de cookie (403 bij
ontbreken óf mismatch), en ruimt de cookie op na gebruik. Token-exchange volgt.

## Leerpunten

- **Wat Strava terugstuurt**: succes → `state + code + scope`; cancel →
  `state + error: 'access_denied'`. Ook bij weigering komt `state` mee. De
  `scope` in het antwoord = wat de gebruiker _daadwerkelijk_ toestond (kan
  afwijken van wat je vroeg — later relevant).
- **`undefined !== undefined` is `false`**: alleen op mismatch checken laat een
  kaal verzoek zónder state en zónder cookie erdoor. Vandaar `!state || ...` —
  "ontbreekt óf klopt niet". Gevonden via de incognito-test zonder query.
- **HTTP-statuscodes**: 401 = "wie ben je?" (authenticatie, verwacht
  `WWW-Authenticate`), 403 = "ik begrijp je, maar nee", 400 = "verzoek deugt
  niet". State-mismatch → 403 gekozen.
- **`deleteCookie` verwijdert via naam + domein + pad**: het zet een lege cookie
  met `maxAge: 0`, default `path: '/'`. Cookie gezet op `/api/auth` blijft dan
  gewoon staan — zelfde `path` meegeven is verplicht. Devtools-check bewees het.
- **Destructuring hernoemen**: `{ _code }` zoekt een property die `_code` heet;
  hernoemen is `{ code: _code }`. Maar beter: destructure niets dat je niet
  gebruikt.
- **`throw createError({...})`** is de idiomatische Nitro-vorm (i.p.v.
  `sendError(event, ...)`).
- **`[Object: null prototype]`** bij `getQuery` is normaal: h3 bouwt de query
  zonder prototype.

## Testmatrix (alle vier groen)

| Test                                        | Verwacht            |
| ------------------------------------------- | ------------------- |
| Normale flow                                | `{ ok: true }`      |
| Cancel op consent-scherm                    | redirect `/connect` |
| `?code=test&state=onzin`                    | 403                 |
| Kaal verzoek, incognito (geen cookie/query) | 403                 |
