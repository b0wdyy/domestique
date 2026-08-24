# 08 — Fail fast op config + een type dat loog

_24 augustus 2026 · Epic 1, opruimwerk vóór de upsert_

## Het type dat loog

```ts
let client: SupabaseClient // ← belooft: altijd een client
```

Vóór de eerste aanroep is `client` gewoon `undefined`. TypeScript zegt er niets
van, want bij een variabele op **module-niveau** geeft de _definite assignment
analysis_ het op: die variabele kan vanuit meerdere functies op elk moment
aangeraakt worden, dus TS gelooft simpelweg de annotatie.

Opgelost met `SupabaseClient | undefined`. Daarna narrowt
`if (!client) { client = … }` gewoon: bij de `return` weet TS dat beide takken
een client opleveren.

> **Een type dat liegt is erger dan geen type.** Zonder type ben je op je hoede;
> mét een liegend type stop je met controleren — precies bij het geval dat je
> had moeten opvangen.

## Fail fast: Nitro-plugin i.p.v. een check per request

De check zat eerst in `server/utils/supabase.ts` en ging dus pas af als iemand
de route aanriep. Een lege `.env` betekende: deploy "geslaagd", eerste bezoeker
vindt de fout.

`server/plugins/*.ts` wordt automatisch geregistreerd (net als `server/api/` en
`server/utils/`) en draait **één keer bij het opstarten**, niet per request.
`useRuntimeConfig()` zonder event — er ís geen request, dus geen
event-specifieke overrides.

### Ontwerpkeuzes

| Vraag                                      | Keuze                             | Waarom                                                                                                                        |
| ------------------------------------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Lijst als paden of als waarden?            | rechtstreekse property-verwijzing | een pad-string (`'supabase.secretKy'`) is voor TS gewoon tekst; een typefout compileert en je validator keurt stilletjes goed |
| Array van paren of object?                 | object                            | ESLint's `no-dupe-keys` bewaakt duplicaten; leest als naam → waarde                                                           |
| Stoppen bij de eerste of alles verzamelen? | verzamelen                        | drie ontbrekende waarden = één herstart, niet drie                                                                            |
| Namen of waarden in de melding?            | alleen namen                      | logs komen op plekken waar secrets niet horen                                                                                 |

### `Object.entries().filter().map()`

- `filter` houdt de paren over waarvan de waarde leeg is
- `map` maakt van elk paar alleen de naam
- **`reduce` was het verkeerde gereedschap**: die vouwt N elementen op tot één
  waarde. `map` houdt het aantal gelijk en verandert alleen de vorm.

### Twee vallen bij het schrijven

1. **`filter(([, value]) => !!value)` was omgekeerd.** `!!value` houdt de
   _gevulde_ waarden over — de variabele heette `missing` maar bevatte het
   tegenovergestelde. Eén keer opstarten met een lege `.env` liet dat meteen zien.
2. **`String(undefined)` is `'undefined'`** — negen tekens, dus niet leeg, dus
   goedgekeurd. Bleek hier geen probleem: `runtimeConfig` vult ontbrekende
   waarden met de default uit `nuxt.config.ts` (lege strings), nooit `undefined`.
   **Empirisch gecontroleerd, niet aangenomen.**

## Dev-gedrag ≠ productiegedrag

Dit is de belangrijkste les van deze stap.

| Omgeving                        | Wat er gebeurt bij een ontbrekende variabele                           |
| ------------------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`                      | server blijft draaien, fout verschijnt in de browser-overlay           |
| `pnpm build`                    | **slaagt** — de build heeft je secrets niet nodig (belangrijk voor CI) |
| `node .output/server/index.mjs` | stopt meteen, **exit-code 1**                                          |

Die exit-code is waar het om draait: deploy-pipelines en container-orchestrators
kijken daarnaar. Een proces dat een fout logt maar met `0` afsluit, wordt
gewoon uitgerold.

Dev-gedrag zegt niets over productiegedrag — beide pad écht testen.

## Naamgeving: `create…` / `get…` / `use…`

`createSupabaseClient` maakte bij de tweede aanroep niets. Hernoemd naar
`useSupabaseClient`.

| Voorvoegsel | Belofte                                    |
| ----------- | ------------------------------------------ |
| `create…`   | er komt een nieuw exemplaar                |
| `get…`      | er wordt iets opgehaald, mogelijk gedeeld  |
| `use…`      | geef me toegang tot het gedeelde exemplaar |

`use…` sluit aan bij `useRuntimeConfig()` en `useStorage()`, die ook niets
nieuws maken.

## Wat er wegkon

De config-check in de util is verwijderd: hij kan niet meer afgaan (de server
start niet eens op), hij zou een tweede plek zijn om te onderhouden bij elke
nieuwe variabele, en TypeScript klaagt niet want `runtimeConfig` typeert de
waarden als `string`.

Ook het `event`-argument kon weg — zonder de check gebruikte de functie het
alleen nog om `useRuntimeConfig(event)` te voeden, en event-specifieke
overrides doen hier niets.

**Tegenargument dat ik bewust heb afgewogen:** in een unit test die dit bestand
rechtstreeks importeert draait de plugin niet, dus dan is er geen vangnet.
"De plugin dekt het af" is een aanname over hóe je code aangeroepen wordt —
prima, zolang je weet dat je hem maakt.

## Zie ook

- `05-token-exchange.md` — de 4xx/5xx-redenering die hier terugkwam
- `07-supabase-setup.md` — de client die deze util opzet

---

## Addendum: `pnpm typecheck` toegevoegd

`nuxt typecheck` vereist een aparte checker (`vue-tsc`); die stond niet
geïnstalleerd, dus er was tot nu toe **niets** dat types controleerde buiten je
editor om. ESLint doet dat niet — die kijkt naar stijl en patronen, niet naar
types.

Bij de eerste run: drie fouten in `PmcChart.client.vue`, allemaal al maanden
aanwezig.

| Fout                                    | Oorzaak                                                                                                     | Oplossing                                |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `triggerOn: 'mousemove\|click'`         | ECharts' types missen deze waarde, terwijl het de **default** is                                            | regel geschrapt — de default deed het al |
| `markArea.data` "requires 2 element(s)" | ECharts wil een tuple van precies twee randen; TS leidde een gewone array af en kon de lengte niet bewijzen | expliciet `type BlockArea = [..., ...]`  |
| `letterSpacing` bestaat niet            | komt niet voor in ECharts' types **en niet in zrender's runtime**                                           | geschrapt — dode configuratie            |

Twee dingen om te onthouden:

1. **Fouten stapelen.** Pas nadat de eerste twee weg waren, kwam de derde
   tevoorschijn — TypeScript stopt per expressie bij de eerste mismatch. "Nog
   één fout te gaan" is nooit betrouwbaar; blijf draaien tot het schoon is.
2. **Controleer of iets écht bestaat voordat je het cast of onderdrukt.** De
   verleiding bij `letterSpacing` was een `@ts-expect-error` of een cast. Maar
   grep in `node_modules` liet zien dat de eigenschap nergens voorkomt, ook niet
   in de rendering-laag. Er viel dus niets te onderdrukken — het deed gewoon niks.
   Een cast had de fout laten verdwijnen én de dode code laten staan.
