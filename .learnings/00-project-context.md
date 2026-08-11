# Project context

Domestique — Strava trainingsdashboard, Nuxt-leerproject.

## Wat er al staat (11 aug 2026)

- Nuxt 4 + Tailwind v4 (via `@tailwindcss/vite`) + ESLint (`@nuxt/eslint`) + Prettier
- Mappenstructuur klaar (`.gitkeep`-placeholders): `server/api/{auth,activities,webhooks}`,
  `server/{services,repositories,utils}`, `shared/{types,utils/metrics}`, `app/{stores,composables}`
- UI-shell met **mockdata**: `connect.vue`, `index.vue`, `activities/[id].vue`,
  componenten in `app/components/{overview,shared}`
- Nog geen backend-logica, geen Strava-koppeling, `.env` is leeg

## Nog niet geïnstalleerd

- Pinia (staat in backlog Epic 1) — Nuxt 4 heeft `useState()` ingebouwd; beslissing komt later,
  pas nodig als er echt gedeelde client-state is

## Actieve epic

Epic 1 — Fundament & Auth

## Waar we gebleven zijn

Zie [STATUS.md](STATUS.md) — begin daar bij een nieuwe sessie.

## Leerlogboek per taak

Zie de genummerde bestanden in deze map.
