# 06 — `connect.vue` koppelen aan de echte login-route

_Epic 1 · afgerond 13 augustus 2026_

## Het probleem

`connect.vue` had een `<button>` met een handler:

```ts
async function connectToStrava() {
  await navigateTo('/api/auth/login')
}
```

Klikken gaf een 404 ("pagina bestaat niet"). Rechtstreeks `/api/auth/login`
in de adresbalk typen werkte wél.

## Waarom

Dat verschil is de hele les:

| Actie             | Wat er gebeurt                                                         |
| ----------------- | ---------------------------------------------------------------------- |
| Adresbalk + enter | Volledige document-request → gaat naar de server → Nitro pakt de route |
| `navigateTo(...)` | Vue Router navigeert binnen de al geladen app → **geen HTTP-request**  |

Vue Router kent alleen wat er in `app/pages/` staat. `/api/auth/login` is een
Nitro server route en bestaat dus niet in zijn routetabel → 404 vanuit de client.

## Twee oplossingen

**1. `navigateTo` met `external: true`** — vertelt Nuxt dat de bestemming buiten
de Vue-app ligt, dus doe een echte browser-navigatie.

Waarom staat dat niet standaard aan? Omdat de bestemming van `navigateTo` vaak
uit gebruikersinput of een query-parameter komt (`?redirect=...`). Zou external
automatisch werken, dan is je app een **open redirect**: iemand kan bezoekers
via jouw domein naar een phishing-site sturen. Bij een hardgecodeerd eigen pad
speelt dat risico niet, maar de drempel bestaat met reden.

**2. Een gewone `<a href="/api/auth/login">`** ← gekozen

Voordelen boven de button+JS-variant:

- werkt zonder JavaScript
- middenklik / rechtermuisknop / "open in nieuw tabblad" werken
- browser toont de bestemming in de statusbalk
- screenreaders kondigen het aan als link (wat het is), niet als knop
- geen `navigateTo` nodig → de hele functie kon weg

Nuxt hijackt een gewone `<a>` niet — alleen `<NuxtLink>` doet client-side
routing. Te controleren in het Network-tabblad: je wil een **document**-request
zien, geen fetch/XHR.

### Bonus: waarom `<NuxtLink>` hier gevaarlijk was geweest

`<NuxtLink>` doet aan **prefetching**: Nuxt haalt de bestemming alvast op zodra
de link in beeld komt. Voor een gewone pagina is dat prettig, maar voor een
OAuth-startpunt fataal — je `state`-cookie zou al gezet en verbruikt worden
vóórdat de gebruiker klikt. Een kale `<a>` wordt nooit geprefetcht.

Regel om te onthouden: **links naar server-routes met side effects horen in een
gewone `<a>`, nooit in een `<NuxtLink>`.**

## Nasleep: CSS opruimen na `<button>` → `<a>`

Deze regels waren er puur om button-defaults te resetten en konden weg:

| Regel                       | Waarom weg                                               |
| --------------------------- | -------------------------------------------------------- |
| `border: 0`                 | `<a>` heeft geen border                                  |
| `cursor: pointer`           | krijgt een `<a href>` al van de UA-stylesheet            |
| `font: inherit`             | `<a>` erft font al; alleen `<button>` niet               |
| `margin: 0`, `text-align`   | geen button-defaults meer om te overschrijven            |
| `width: 100%`               | zie hieronder                                            |
| `type="button"` op de `<a>` | `type` op een link betekent iets heel anders (MIME-hint) |
| `.provider-row:disabled`    | `:disabled` bestaat alleen op formulier-elementen        |

### `width: 100%` — waarom die niet nodig was

Eerste gedachte: "een `<a>` is inline, dus hij vult de breedte niet."
Klopt in het algemeen, maar hier niet, om **twee** onafhankelijke redenen:

1. `.provider-row` heeft zelf `display: flex` → is geen inline-element meer.
2. De ouder `.provider-list` is een flex column; de default `align-items: stretch`
   laat items de cross-as (= breedte) al volledig vullen.

**Methode die dit opleverde:** niet redeneren vanuit "wat is de default van dit
element", maar vanuit de **computed** waarde in devtools, in déze context.
Hypothese → weghalen → refreshen → kijken.

### `color: inherit` is óók overbodig

Een `<a>` krijgt van de browser een eigen linkkleur, dus de reflex is om die te
overschrijven. Maar Tailwind v4's preflight zet al globaal
`a { color: inherit; text-decoration: inherit; }` — daarom was er ook nergens
een onderstreping te zien zonder dat we `text-decoration: none` schreven.
De eigen `color: inherit` in `.provider-row` doet dus niets en mag weg.

**Bredere les:** weet welke resets je framework al doet, anders schrijf je CSS
die niets doet. Devtools → inspecteer element → kijk naar de doorgestreepte
regels om te zien wie er wint.

## Zie ook

- `02-runtimeconfig-en-login-route.md` — de login-route zelf
- `04-callback-state-validatie.md` — waar de flow op uitkomt
