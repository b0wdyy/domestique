# 02 — runtimeConfig + de OAuth login-route

_Epic 1, taak: "OAuth-flow: login → Strava consent" (eerste helft) — afgerond_

## runtimeConfig

In `nuxt.config.ts`:

```ts
runtimeConfig: {
  strava: { clientId: '', clientSecret: '', redirectUri: '' },
}
```

- Niet onder `public` → alleen server-side, komt nooit in de client-bundle terecht
- De structuur moet matchen met je env-namen: `NUXT_STRAVA_CLIENT_ID` → `strava.clientId`
- **Sleutel zonder default = geen override.** Een `NUXT_`-variabele die nergens in
  `runtimeConfig` voorkomt wordt stilzwijgend genegeerd
- Alle defaults leeg gelaten. Een verkeerde default (er stond eerst `localhost:300` i.p.v.
  `:3000`) is gevaarlijker dan geen default: lokaal overschrijft `.env` hem, dus je merkt de
  fout pas in een omgeving waar de variabele ontbreekt
- **Tech debt:** validatie bij het opstarten (Nitro-plugin) die keihard faalt als een
  verplichte waarde leeg is — "fail fast" i.p.v. drie lagen diep in een OAuth-callback

### `useRuntimeConfig(event)`

Altijd het event meegeven in server-routes. Op de server bestaat er geen impliciete
"huidige request"-context; expliciet meegeven garandeert de juiste config per request.
Zelfde patroon als bij alle h3-helpers: `event` als eerste argument.

### Gotcha: destr coerceert env-waarden

Env-variabelen gaan door **`destr`** voordat ze in de config landen. `"123456"` wordt een
`number`, `"true"` wordt een `boolean`. Mijn client ID is puur numeriek, dus Nuxt genereerde
`clientId: number` in `.nuxt/types/runtime-config.d.ts` — terwijl er `''` in de config staat.

Het echte probleem is niet de cast maar de instabiliteit: het gegenereerde type hangt af van
de _inhoud_ van `.env`. In CI (geen `.env`, default `''`) is het type `string`. Je typecheck
kan dus per omgeving verschillen.

Twee oplossingen:

1. Module-augmentatie (`declare module 'nuxt/schema'`) — legt het contract vast
2. `String(clientId)` op de gebruiksplek — pragmatisch, mits met comment

Hier is 2 gekozen.

## De login-route

`server/api/auth/login/index.get.ts`

- **Nitro routing:** bestandspad = route, suffix `.get` = alleen GET
- **`sendRedirect(event, url)`** — niet `redirect`. h3.dev documenteert v2, dit project draait
  h3 **v1** (er staan zelfs twee versies in `node_modules`)
- **Altijd `await` of `return`** bij `send*`-helpers. Zonder dat is je handler klaar terwijl
  de response nog geschreven wordt. Het lijkt te werken omdat h3 merkt dat de response al
  onderweg is, maar het is een race die je gratis kunt wegnemen

### Trucje: welke auto-imports bestaan er?

```bash
grep -i <trefwoord> .nuxt/types/nitro-imports.d.ts
```

Volledige lijst van alles wat zonder import beschikbaar is, afgestemd op jóuw versies.
Betrouwbaarder dan docs of blogposts, die vaak een andere major beschrijven. Editor-variant:
typ de eerste letters en kijk of autocomplete hem kent.

## De authorize-URL

Vier verplichte parameters: `client_id`, `redirect_uri`, `response_type=code`, `scope`.
Optioneel `approval_prompt` (default `auto` = scherm overslaan als je al goedgekeurd hebt;
zet op `force` als je tijdens ontwikkelen je scopes wilt controleren).

**Scope: `activity:read_all`** — de smalle variant `activity:read` mist privé-activiteiten,
wat je pas weken later merkt als gaten in je PMC-grafiek. Meerdere scopes = komma-gescheiden.
Een scope toevoegen vereist opnieuw toestemming; bestaande tokens krijgen hem niet vanzelf.

**Bouw de URL met `new URL()` + `searchParams.set()`**, nooit met een template string. De
`redirect_uri` bevat `://` en `/` die geëncodeerd moeten worden — handmatig encoderen is een
klassieke bron van mismatch-fouten.

## Nog te doen

- `state`-parameter (CSRF) — komt in de volgende stap, samen met de callback
- `app/pages/connect.vue` wijst nog naar een nep-`setTimeout`
