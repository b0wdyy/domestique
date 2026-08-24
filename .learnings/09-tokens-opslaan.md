# 09 — Tokens opslaan: repository, upsert en foutpaden

_24 augustus 2026 · Epic 1, stap 6 afgerond_

## Laagverdeling

De callback-route was 70 regels en deed vier dingen door elkaar. De
Strava-token-exchange en de opslag zijn eruit getrokken:

| Laag                   | Verantwoordelijkheid                         | Weet van           |
| ---------------------- | -------------------------------------------- | ------------------ |
| `server/api/`          | HTTP: query, cookies, redirects, statuscodes | het web            |
| `server/repositories/` | praten met één externe bron                  | Strava óf Supabase |

De vraag om de grens te bepalen: **"wat zou er moeten veranderen als X verandert?"**
Verhuist Strava naar `api-v3.strava.com`, dan wil je één bestand aanraken.
Tweede test, vaak sneller: alles wat een `event` nodig heeft is HTTP-werk en
hoort in de route.

(Een `services`-laag is er nog niet — met één stap "wissel in, sla op" voegt die
nu niets toe. Komt terug zodra er meer volgorde te regelen valt.)

## supabase-js gooit niet

```ts
const { error } = await supabaseClient.from('athlete_tokens').upsert({ … })
if (error) { … }
```

`.upsert()` geeft `{ data, error, count, … }` terug en **werpt geen exception**.
Een `try/catch` eromheen vangt dus niets. Zonder die `if (error)` zou een
mislukte opslag stil weglopen: de gebruiker krijgt een redirect alsof hij
verbonden is, terwijl er niets in de database staat — en zijn `code` is
verbruikt, dus opnieuw proberen kan niet zomaar.

### Wat je doorgeeft bij het gooien

```ts
throw new Error(`Failed to upsert athlete tokens: ${error.message}`, { cause: error })
```

- **`message`** is het enige veld dat altijd gevuld is; `details` en `hint` zijn
  vaak leeg → gooien op `details` levert soms een `Error` zonder boodschap
- **de prefix** zegt welke handeling faalde; Postgres' eigen tekst weet niets
  van jouw applicatie
- **`cause: error`** bewaart het hele object, dus `code` en `hint` blijven
  beschikbaar. Node's `console.error` print de cause-keten mee.

> **De mens leest de `message`, de machine bewaart de `cause`.**

### De route hoefde niet mee te veranderen

Een fout uit de repository is geen `FetchError`, dus hij valt vanzelf in het
bestaande vangnet: 500, details in het serverlog, generieke boodschap naar
buiten. Een nieuwe faalbron erbij zonder aanpassing — teken dat de lagen kloppen.

## De conversie: seconden → milliseconden → ISO

```
1787000000        seconden sinds 1970   (Strava)
   ↓ × 1000
1787000000000     milliseconden         (new Date verwacht dit)
   ↓ toISOString()
"2026-08-17T20:53:20.000Z"              (PostgREST/Postgres)
```

**Twee omzettingen, allebei nodig.** De eenheid én het formaat.

Zonder de ×1000 krijg je een geldige datum in 1970 — geen foutmelding, wel stil
kapot: het token lijkt al 56 jaar verlopen en de auto-refresh zou eindeloos
willen verversen.

### Valkuil: `.toFixed()` maakte de typefout stil

Eerste poging was `expires_at: token.expires_at.toFixed()`. De kolom wil een
string, `toFixed()` levert een string → typechecker tevreden. Maar het resultaat
is `"1787000000"`, een string van hetzelfde getal, zonder enige datum erin.

**Zelfde patroon als de `letterSpacing`-cast eerder die dag:** de foutmelding
laten verdwijnen is niet hetzelfde als het probleem oplossen. Vraag bij elke
"fix" of de melding weg is of de oorzaak.

## Het moment waarop de beveiliging zichzelf bewees

```
permission denied for table athlete_tokens
```

Oorzaak: in `NUXT_SUPABASE_SECRET_KEY` stond een key die begon met
`sb_publishable_`. De server verbond dus als rol `anon`, en die had geen rechten
meer na `revoke all … from anon, authenticated`.

Twee dingen om te onthouden:

1. **"permission denied for table" gaat over GRANTs, niet over RLS.** Een
   RLS-blokkade klinkt anders ("new row violates row-level security policy").
   De foutmelding vertelt je welke laag aansloeg.
2. **De richting van de fout was de ongevaarlijke.** Een key met te weinig
   rechten waar er een met veel verwacht werd → faalt luid. Omgekeerd, een
   `sb_secret_` op een plek die de browser bereikt, faalt stil en geeft iedereen
   volledige toegang. Daarom is die scheiding geen formaliteit.

## Verificatie (allemaal groen)

| Test                        | Resultaat                                             |
| --------------------------- | ----------------------------------------------------- |
| Volledige flow              | redirect naar `/`, één rij in `athlete_tokens`        |
| `expires_at`                | 2026, niet 1970 → conversie klopt                     |
| Flow tweede keer            | nog steeds **één** rij → PK als conflict-target werkt |
| `updated_at` na tweede keer | verschoven, `created_at` stil → trigger vuurt         |
| Kolomnaam expres kapot      | 500 met de juiste Postgres-code in het log            |

Dat laatste is geen plichtpleging: **een foutpad dat je nooit hebt zien afgaan,
is een aanname.**

### Twee dingen die het opviel

- Bij een **verse rij** zijn `created_at` en `updated_at` identiek tot op de
  microseconde. Logisch: een `BEFORE UPDATE`-trigger vuurt niet bij een insert.
  Pas de tweede doorloop bewijst dat de trigger werkt.
- **Strava geeft je bestaande access token terug** als dat nog geldig is, in
  plaats van een nieuw te maken. Het token verliep 4,5 uur na opslag, niet 6.
  → "ik heb net een token opgehaald" betekent niet "ik heb nog zes uur".
  Belangrijk voor de auto-refresh.

## Nog iets: de callback antwoordde JSON aan een browser

`return { ok: true }` liet de gebruiker na het autoriseren naar een JSON-blob
staren. De andere takken (cancel, verkeerde scopes) stuurden allang netjes door
naar `/connect`. Nu ook bij succes: `sendRedirect(event, '/')`.

Wie komt er langs op deze route? Geen API-client — een browser, doorgestuurd
vanaf Strava's consent-scherm.

## Zie ook

- `05-token-exchange.md` — waar deze tokens vandaan komen
- `07-supabase-setup.md` — de tabel, RLS en de revoke die hier aansloeg
- `08-fail-fast-config.md` — de util die de client levert
