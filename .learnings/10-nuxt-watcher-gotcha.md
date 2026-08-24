# 10 — Auto-imports buiten `app/` worden niet live bijgewerkt

_24 augustus 2026 · omgevingsprobleem, geen codefout_

## Symptoom

Een nieuw type in `shared/types/` of een nieuwe util in `server/utils/` werd
niet gevonden. Herstarten van de dev-server hielp altijd. Dat kan niet de
bedoeling zijn.

## Wat het uiteindelijk was

Nuxt regenereert de types in `.nuxt/types/` alleen live voor bestanden **binnen
`srcDir`** — en dat is in Nuxt 4 `app/`. Wijzigingen in `server/` en `shared/`
liggen daarbuiten en worden pas bij een (her)start meegenomen.

| Test                                                 | Regenereert?             |
| ---------------------------------------------------- | ------------------------ |
| Node's eigen `fs.watch` op `shared/types`            | ja (`fsevents` aanwezig) |
| `app/composables/` — nieuw bestand                   | **ja, direct**           |
| `shared/types/` — nieuw bestand                      | nee                      |
| `server/utils/` — nieuw bestand                      | nee                      |
| idem met `experimental.watcher: 'chokidar-granular'` | nee                      |
| `nuxt prepare` terwijl dev draait                    | **ja**                   |

`experimental.watcher` aanpassen hielp niet en is weer teruggedraaid — een
instelling die niets doet is alleen maar ruis in je config.

## De werkwijze

```
pnpm types     # = nuxt prepare
```

Draai dat na het aanmaken van een type of util **buiten `app/`**. De dev-server
mag blijven draaien; hij geeft een paar seconden 503 en komt daarna terug.
Alles binnen `app/` blijft vanzelf werken.

## Drie valse sporen die hetzelfde symptoom gaven

Dit duurde lang omdat er drie losse problemen door elkaar liepen, allemaal met
de melding "mijn type wordt niet gevonden":

1. **`pnpm build` overschreef `.nuxt`** onder de draaiende dev-server vandaan.
   `.nuxt` is gedeelde staat tussen `dev`, `build` en `typecheck` — draai je die
   naast elkaar, dan overschrijven ze elkaars gegenereerde types.
2. **Een spook-dev-server** uit een verwijderde git-worktree hield poort 3000
   bezet, waardoor de "echte" server niet was wat we dachten.
3. **De eigenlijke oorzaak** hierboven.

## Wat de methode was

`.nuxt/types/nitro-imports.d.ts` openen en kijken wat er **echt** in staat.
Op één moment stond daar nog `export type { Test }` terwijl het bestand al
`Huts` exporteerde — dat bewees in één regel dat Nuxt het bestand niet opnieuw
had ingelezen.

> **Dat gegenereerde bestand is de waarheid; je editor is een mening.**

En: elk proefje veranderde één ding. Zo werd "de watcher is stuk" (vermoeden)
omgezet in "`app/` wel, `server/` en `shared/` niet, ongeacht de instelling"
(feit).

## Checklist als een auto-import niet werkt

1. Draait de dev-server? Zo nee → `pnpm types`
2. Staat het in `.nuxt/types/nitro-imports.d.ts`? Zo nee → `pnpm types`
3. Staat het er wél maar klaagt je editor? → TS Server herstarten
4. Klaagt `pnpm typecheck` ook? → dán is het een echte fout in je code
