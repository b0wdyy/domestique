# 03 — `state`-cookie & CSRF-bescherming (login-route)

_13 augustus 2026_

## Wat gebouwd

`server/api/auth/login/index.get.ts` genereert nu een `state`, zet die in een
`httpOnly`-cookie én in de authorize-URL. De callback kan die twee straks matchen.

## Leerpunten

- **`Math.random()` vs `crypto.randomBytes`**: `Math.random()` (xorshift128+) is
  _voorspelbaar_ — wie een paar outputs ziet kan de interne staat reconstrueren.
  `randomBytes` gebruikt de CSPRNG van het OS. Kernzin: _random ≠ onvoorspelbaar_.
- **`sameSite: 'lax'`**: cookie gaat mee bij top-level navigatie met safe method
  (GET) — precies wat Strava's redirect terug is. `strict` had de cookie
  stilzwijgend laten vallen → mysterieuze "state mismatch" zonder foutmelding.
- **`secure: true` werkt óók op localhost**: moderne browsers behandelen
  `localhost` als secure context, dus geen `import.meta.dev`-conditie nodig.
- **`maxAge` krap maar menselijk**: 1 min is te kort (Strava-login + 2FA komt
  vóór het consent-scherm); 10 min is de balans.
- **`httpOnly: true`**: alleen de server leest de cookie; XSS kan hem dan niet stelen.

## Bugs die de verificatiestap ving

1. `state` stond in de cookie maar ontbrak in de authorize-URL — devtools-check
   op de adresbalk maakte dit direct zichtbaar.
2. `secure: import.meta.dev` stond _omgekeerd_ (aan in dev, uit in prod). Les:
   lees een boolean-conditie hardop als zin.

## Tooling-les

`pnpm install --dev X` faalde door (a) `install` ≠ `add`, (b) `--dev` is
npm-syntax (`-D` bij pnpm), (c) te oude pnpm-versie gaf "packages field missing"
op `pnpm-workspace.yaml`. Eerste debug-stap voortaan: `pnpm --version`.
