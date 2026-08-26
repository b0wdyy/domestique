# 11 — Auto-refresh: service-laag, Strava-repository en narrowing

_25 augustus 2026 · Epic 1, auto-refresh gebouwd (nog niet geverifieerd)_

## De service-laag krijgt zijn bestaansrecht

In `09-...md` stond: "een services-laag komt terug zodra er meer volgorde te
regelen valt". Dat moment was nu. `getValidAccessToken` doet vier dingen op
rij — lees → beslis → misschien ververs → schrijf — en dat past niet in een
repository (die kent maar één bron) en niet in een route (die kent alleen HTTP).

```
route  →  service  →  repository  →  buitenwereld
```

**De pijlen wijzen altijd één kant op.** Een repository importeert nooit een
service. Controle: elk bestand importeert alleen uit een laag rechts van
zichzelf. Zie je `~~/server/services/…` in een repository, dan zit iets in de
verkeerde laag.

## De tweede Strava-repository

Na het schrijven van de service stond `https://www.strava.com/oauth/token` twee
keer in de code — in de callback en in de service. De test uit `09-...md`
("verhuist Strava naar `api-v3`, dan wil je één bestand aanraken") gaf het
antwoord: `strava.repository.ts` met `exchangeCode`, `refreshTokens` en
`getActivities`, en één `BASE_URL`.

Belangrijk neveneffect: het **foutpad** van de refresh (volgende stap) hoef je
nu maar één keer te schrijven.

## Het refresh-antwoord heeft geen `athlete`

`upsertAthlete(token: TokenResponse)` kon het refresh-antwoord niet aan, want
daar zit geen `athlete` in. Eerste reflex was de *leesfunctie* aan te passen:
de `Row` terugvertalen naar Strava's vorm, inclusief `expires_at` terug naar
seconden en een nep-`athlete: { id }`. Dat verbergt een tekortkoming van de
schrijffunctie in de leesfunctie, en voegt een vierde tijdconversie toe.

De oplossing zat aan de schrijfkant:

```ts
upsertAthleteTokens(athleteId: number, tokens: RefreshTokenResponse)
```

| Aanroeper | `athleteId`           | `tokens`       |
| --------- | --------------------- | -------------- |
| callback  | `response.athlete.id` | `response`     |
| service   | `row.athlete_id`      | refresh-antwoord |

De callback geeft een volledig `TokenResponse` door waar `RefreshTokenResponse`
verwacht wordt — dat mag door **structurele typing**: meer velden dan gevraagd
is geen fout.

Het type: `Omit<TokenResponse, 'athlete'>` in plaats van een `Pick` met vijf
namen. Zegt wat je bedoelt en groeit mee.

> **De repository geeft de `Row` terug zoals hij is.** Daar is `database.ts`
> voor gegenereerd. Vergelijken doe je in de service, in één eenheid (ms).

## `.maybeSingle()` in plaats van `.single()` + `PGRST116`

`.single()` geeft een `error` bij nul rijen; die afvangen op code `PGRST116`
werkt, maar dan ken jij een PostgREST-code die niemand anders kent.
`.maybeSingle()` geeft `null` bij nul rijen en een `error` alleen bij een echte
fout. De magic string en het dode `if (!data)` verdwijnen samen.

## De marge: 300 seconden, en waarom

Strava's docs zeggen: refresh je met **meer dan een uur** over, dan krijg je
hetzelfde token terug (dat was de "4,5 uur"-observatie uit `09-...md`). Dus:

- **ondergrens:** langer dan je langzaamste Strava-call, anders verloopt het
  token tijdens de call
- **bovengrens:** minder dan 3600 s, anders is de refresh een verspilde call

Vijf minuten zit daar ruim tussen. Alles in ms vergeleken:
`new Date(row.expires_at).getTime() - Date.now() < REFRESH_MARGIN_MS`. Eén
conversie, aan de kant van de ISO-string.

## Narrowing in plaats van casten

`getQuery` geeft `string | string[] | undefined`. `exchangeCode(code)` gaf een
typefout; de reflex was `String(code)`. Zelfde patroon als `.toFixed()` in
`09-...md`: de melding weg, het probleem niet.

| `code`       | `!code` | `typeof code !== 'string'` |
| ------------ | ------- | -------------------------- |
| `undefined`  | true    | true                       |
| `'abc'`      | false   | false                      |
| `['a', 'b']` | false   | **true**                   |
| `''`         | true    | false                      |

Na `if (typeof code !== 'string') throw …` weet TypeScript dat `code` een
`string` is — **narrowing**. De cast is dan overbodig. Nu twee checks (`!code`
en `typeof`) met elk hun eigen boodschap.

## Koppelen ≠ inloggen

De OAuth-flow is een *koppel*-flow: Strava geeft de app toestemming voor atleet
X. Na de redirect weet de server niet meer welke browser bij X hoort. Zonder
sessie kan iedereen `/api/activities` raken. Daarom is "sessie" nu een eigen
item in Epic 1 — zie `STATUS.md`.

## Zie ook

- `09-...md` — de laagverdeling waar dit op voortbouwt
- `10-...md` — `pnpm types` na nieuwe bestanden buiten `app/`
