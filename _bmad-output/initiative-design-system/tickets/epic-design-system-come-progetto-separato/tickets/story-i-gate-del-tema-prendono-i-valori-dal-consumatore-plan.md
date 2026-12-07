---
title: 'I gate del tema prendono i valori dal consumatore'
type: 'refactor'
ticket: '8'
created: '2026-12-07'
status: 'built'
baseline_revision: '0263e4ff2a69d7f074fce063f37fa36774f14a57'
route: 'full'
route_source: 'auto'
risk: 'medium'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** I gate del tema hanno scritti dentro i valori di page-builder (ruoli attesi, `muted` a 3:1, il font Inter) e Storybook ha i suoi glob nel codice: con un altro tema diventano rossi o non guardano le story giuste.

**Approach:** I valori passano a un file JSON del consumatore, indicato da una chiave nuova del campo `pds`; le regole restano nei gate.

## Boundaries & Constraints

**Always:** la chiave è `theme_gates`, percorso relativo obbligatorio (nessun default, decisione 1.3); un file mancante o non valido rende il gate rosso e nomina file e chiave; il pavimento WCAG 4.5:1 resta nel gate e il consumatore dichiara solo le eccezioni per ruolo, mai sotto 3:1; con i valori di page-builder i gate controllano le stesse cose di oggi.

**Decisione (2026-12-07), posto dei gate:** contrasto e font restano in `packages/ui`; li sposta la 1.9.

**Never:** cambiare tema, token o file generati; `tracer-tokens.test.ts` (prova di un valore di page-builder, non un gate); lo spostamento di `domains/`, Storybook e pipeline (1.9); il testo delle skill `pds-*` (epica 3).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Tema minimo | nessuna variante, solo font di sistema, liste vuote | gate verdi | No error expected |
| page-builder | il file committato | gate verdi, stessi controlli di oggi | No error expected |
| Altro tema | ruoli, font ed eccezioni diversi | gate verdi | No error expected |
| Ruolo atteso assente | il tema non ha la coppia | rosso | nomina il ruolo |
| Font atteso assente | il tema non usa la famiglia | rosso | nomina la famiglia |
| File errato | assente, non JSON, chiave sconosciuta, pavimento sotto 3 | rosso | nomina file e chiave |

</frozen-after-approval>

## Code Map

- `packages/ui/src/styles/theme-contrast.test.ts` -- valori da estrarre: `FLOORS`, i ruoli attesi e il minimo di 8 coppie, le superfici di `muted-foreground`, i casi rosso/verde che citano `destructive`.
- `packages/ui/src/styles/fonts.test.ts` -- valore da estrarre: `Inter`; i messaggi citano `packages/tokens/package.json`.
- `packages/ui/src/styles/theme-in-css.test.ts` -- legge i valori da `theme.css`: nessun valore da estrarre.
- `packages/ui/src/domains/stories-axe.test.tsx` -- nessun valore del consumatore; non cambia.
- `apps/storybook/.storybook/main.ts`, `main.test.ts` -- glob e `SCOPES` scritti nel codice.
- `packages/ui/src/stories.smoke.test.tsx` -- `import.meta.glob` vuole letterali: resta com'è, la parità la controlla `main.test.ts`.
- `packages/scripts/src/server/config.ts` -- schema stretto del campo `pds`; `tests/fixtures/pds-config.ts` è `Required<PdsConfig>`.
- `package.json` (root) -- campo `pds`.
- `packages/ui/turbo.json`, `apps/storybook/turbo.json` -- il file dei valori va negli `inputs`.

## Tasks & Acceptance

**Execution:**
- [x] `packages/scripts/src/server/config.ts`, `tests/fixtures/pds-config.ts`, i due README -- chiave `theme_gates` -- fonte unica
- [x] `packages/ui/src/styles/theme-gates.ts` (nuovo), `package.json` di ui (`zod` fra le devDependencies) -- legge `pds.theme_gates` dalla root (`PDS_ROOT`, altrimenti il primo antenato col campo `pds`) e valida il file -- un solo lettore per gate e Storybook
- [x] `packages/ui/theme-gates.json` (nuovo), `package.json` (root) -- valori di page-builder e chiave
- [x] `packages/ui/src/styles/{theme-contrast,fonts}.test.ts` -- valori dal file; i casi rosso/verde usano dati di prova; un caso con un tema diverso -- prova di R6
- [x] `apps/storybook/.storybook/{main,main.test}.ts` -- glob e ambiti dal file
- [x] `apps/storybook/turbo.json` -- `package.json` della root e file dei valori negli `inputs` -- niente build stantie
- [x] `packages/ui/src/styles/theme-gates.test.ts` (nuovo) -- i casi di file errato

**Acceptance Criteria:**
- Given un tema di prova con ruoli, font ed eccezioni diversi e il suo file di valori, when girano i gate, then sono verdi
- Given il repo, when girano test, lint, check-types e build-storybook, then sono verdi, le story del catalogo sono le stesse di prima e nessun file generato cambia
- Given un glob cambiato nel file, when si costruisce Storybook, then il catalogo segue il file

## Implementation Notes

- `apps/storybook/tsconfig.json`: `allowImportingTsExtensions` + `noEmit`, perché `main.ts` importa `theme-gates.ts` con l'estensione.
- `PDS_ROOT` dichiarata nei `turbo.json` di ui e storybook: in strict mode turbo non la passerebbe ai task.
- `packages/ui/turbo.json` non ha bisogno del file dei valori negli `inputs`: sta nel pacchetto (`$TURBO_DEFAULT$`) e `test` non va in cache.
- `contrast_pairs[].surfaces` non può essere vuota (una coppia senza superfici non controlla niente).

## Plan Change Log

## Review Triage Log

Passo 1 (2026-12-07, lente `quick`): high 0, medium 0, low 5, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---|---|---|---|
| Il file dei valori è scritto a mano negli `inputs` di turbo | low | patch (solo README) | il percorso di oggi è giusto; spostando il file la cache resterebbe stantia |
| `PDS_ROOT` non arriva a `storybook dev` via turbo | low | patch | `dev` non la dichiarava: ora è in `passThroughEnv` |
| Con `PDS_ROOT` i valori vengono da un progetto e il tema da questo repo | low | respinto | serve solo a chi esporta la variabile nella shell; la correzione fa risolvere i token dalla root, oltre questa story. Da riprendere nella 1.9 |
| Commento falso in `stories.smoke.test.tsx` | low | patch | `main.ts` non ha più glob |
| Messaggio di errore sgrammaticato | low | patch | "indicato da la chiave" |

## Design Notes

Forma del file; i glob sono relativi alla root. `roles` elenca tutte le coppie che il tema di page-builder ha oggi (almeno 8).

```json
{
  "roles": ["background", "card", "primary"],
  "contrast_floors": { "muted": 3 },
  "contrast_pairs": [{ "foreground": "muted-foreground", "surfaces": ["background", "card"] }],
  "theme_variants": ["brand-ocean.css"],
  "font_families": ["Inter"],
  "stories": ["packages/ui/src/domains/**/*.stories.@(js|jsx|mjs|ts|tsx)"]
}
```

Tutte le chiavi sono obbligatorie; solo `roles` e `stories` non possono essere vuote.

## Verification

**Commands:**
- `pnpm test && pnpm check-types && pnpm lint` -- verde
- `pnpm build-storybook` -- verde
