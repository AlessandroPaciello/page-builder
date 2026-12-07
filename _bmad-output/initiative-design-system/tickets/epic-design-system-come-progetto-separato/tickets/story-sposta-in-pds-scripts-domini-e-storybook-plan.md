---
title: 'Sposta in pds/ scripts, domini e Storybook'
type: 'refactor'
ticket: '9'
created: '2026-12-07'
status: 'built'
baseline_revision: '44d3c9fae03101d11d7ebcaf856f2d3c2c275b2d'
route: 'full'
route_source: 'auto'
risk: 'high'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** La pipeline, i componenti generati, Storybook e i gate del tema stanno ancora nel workspace di page-builder, quindi `pds/` non si può isolare; con `PDS_ROOT` i gate leggono i valori di un progetto ma il tema di questo repo.

**Approach:** Spostare in `pds/` pipeline, domini (con `cn` e stili base), Storybook e gate; page-builder li usa con `link:` e resta consumatore con la propria configurazione. I test della pipeline usano contratti di prova propri e la CI esegue i controlli di `pds/`.

## Boundaries & Constraints

**Always:** Spostamenti con `git mv`; comportamento della pipeline e contenuto dei file `@generated` invariati. `pds/` non importa né legge nulla fuori da `pds/`, e non usa `catalog:` della root né `@app/config`. Una sola libreria UI. Nessun gate oggi attivo si perde. `inputs` di turbo con `$TURBO_ROOT$/pds/...` per i task di page-builder che leggono `pds/`; `resolve.dedupe` di react in Storybook e vitest.

**Decisione (2026-12-07), nomi:** `@penpot-ds/ui` è la libreria in `pds/packages/ui`; l'editor resta in `packages/ui` e diventa `@app/ui`.

**Decisione (2026-12-07), ampiezza:** un solo plan, senza divisione.

**Never:** `packages/ui/src/editor` in `pds/`; modificare `packages/contracts`; riordino ports & adapters (1.12); job di isolamento in copia (1.10); testo delle skill `pds-*` (epica 3); build pubblicabile di `ui` (epica 4); rinominare il namespace `pagebuilder`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Gate, progetto proprio | test lanciati in `pds/`, senza `PDS_ROOT` | tema e valori di `pds/` | No error expected |
| Gate, altro progetto | `PDS_ROOT` su una root con altri `tokens_dir` e `theme_gates` | contrasto e font controllano quel tema | un tema sotto soglia è rosso e nomina il ruolo |
| Chiave errata | `tokens_dir` mancante o senza `theme.css` | gate rosso | errore con file e chiave |
| Server MCP da page-builder | `scripts/mcp-pds.sh` | root = repo, contratti `@app/contracts` | `PDS_ROOT` già impostata vince |

</frozen-after-approval>

## Code Map

- `packages/scripts/` → `pds/packages/scripts/`. `src/shared/paths.ts` `repoRoot` diventa `pds/` (resta il default del server).
- Test che leggono la root vera (`tests/server/{config,contracts,generated-files,main}.test.ts`): richiedono un campo `pds` completo in `pds/package.json`.
- Import di `@app/contracts`: `tests/fixtures/{components,sections}.ts`, `tests/core/*`, `tests/server/contracts.test.ts`, `tests/penpot/read-component.live.test.ts`.
- `tests/no-legacy-consumers.test.ts` scansiona `packages/ui/src` e `apps/web/src` della root.
- `.gitleaksignore` ha un'impronta su `collaudo/README.md` riga 41: non toccare quella riga.
- `packages/ui/src/{domains,lib,hooks,styles,domains/stories-axe.test.tsx}` e `scripts/check-boundaries.mjs` → `pds/packages/ui/`; `src/editor` resta.
- `styles/globals.css`: `@source "../../../../apps/**"` dalla nuova posizione non vede più `apps/web` né l'editor.
- `styles/theme-contrast.test.ts`, `fonts.test.ts`: risolvono il tema con `require.resolve("@penpot-ds/tokens/...")`. `theme-gates.ts` (`findPdsRoot`, `readThemeGates`, schema strict) è il lettore da riusare.
- `apps/storybook/` → `pds/apps/storybook/`; `main.ts`/`main.test.ts` importano il lettore per percorso relativo; `preview.ts` importa il CSS.
- `src/stories.smoke.test.tsx`: copre `domains/` ed `editor/`, va diviso.
- Collegamenti: `package.json` root (`pds`, `scripts`), `scripts/{mcp-pds,check-pds}`, `turbo.json` di `apps/web`, `packages/ui`, `Dockerfile` (stage `deps`), `.github/workflows/ci.yml`, `.gitignore`, `README.md`.

## Tasks & Acceptance

**Execution:**
- [x] `pds/pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `package.json` -- aggiungere `apps/*`, catalogo copiato, campo `pds` completo, `PDS_ROOT` passata ai task -- `pds/` diventa un progetto autonomo
- [x] `pds/packages/scripts/` -- `git mv`, dipendenze proprie; copia dei contratti necessari in `tests/fixtures/contracts/` (pacchetto di prova, `contracts_dir` di `pds/`); `no-legacy-consumers` limitato a `pds/` -- pipeline senza page-builder
- [x] `pds/packages/ui/` -- `git mv` di domini, lib, hooks, stili, postcss, boundary check, axe e smoke dei domini; `@source` solo interni -- libreria del DS
- [x] `pds/packages/ui/src/styles/` -- gate di contrasto e font leggono `join(root, tokens_dir)`; test della matrice con una root temporanea -- tema e valori dello stesso progetto
- [x] `pds/apps/storybook/`, `pds/theme-gates.json` -- `git mv`; chiave nuova `stylesheet` nel file dei valori (CSS caricato da `preview.ts` via alias); dedupe di react -- Storybook serve qualsiasi root
- [x] `packages/ui/` -- resta l'editor: `link:` al DS, `globals.css` proprio che importa quello del DS e aggiunge `@source` per `apps/` ed editor; smoke e scansione legacy di editor e web; `theme-gates.json` con glob e `stylesheet` di page-builder -- page-builder consumatore
- [x] `packages/ui/package.json`, `apps/web/` -- rinominare in `@app/ui`; aggiornare import, `index.css`, dipendenze e `paths` di tsconfig -- il nome del DS resta alla libreria
- [x] `package.json` root, `scripts/mcp-pds.sh`, `scripts/check-pds.mjs` -- percorsi nuovi nel campo `pds`; `mcp-pds.sh` imposta `PDS_ROOT` alla root se manca; `storybook`, `build-storybook` e i gate di `pds/` girano con `PDS_ROOT` di page-builder -- stessi comandi di prima
- [x] `turbo.json` dei consumatori, `Dockerfile`, `ci.yml`, `.gitignore`, `README.md` e README spostati -- percorsi nuovi; CI esegue `check-types`, `lint`, `test` di `pds/`

**Acceptance Criteria:**
- Given un checkout pulito, when si eseguono `pnpm check-types`, `lint`, `test`, `build` e `build-storybook` dalla root, then sono verdi e Storybook mostra story di domini ed editor
- Given `pds/`, when si eseguono `pnpm check-types`, `lint`, `test`, `build` al suo interno senza `PDS_ROOT`, then sono verdi
- Given il CSS compilato di `apps/web` prima e dopo, when si confrontano le classi utility, then non ne manca nessuna
- Given il server avviato con `scripts/mcp-pds.sh`, when si chiamano lo strumento di configurazione e `build_order`, then rispondono con la root del repo e i contratti di `@app/contracts`
- Given `docker build --target runner`, when si avvia, then l'app risponde

## Implementation Notes

- Root `test` chiude con `pnpm --dir pds gates` (contrasto, font, `@generated`, configurazione, contratti, Storybook) con `PDS_ROOT` sul repo; `check-types`, `lint` e `test` di root eseguono anche lo stesso comando di `pds/` con `PDS_ROOT` vuota.
- `pds:build` compila solo `pds/packages/*`: Storybook si compila con `build-storybook`, senza cache turbo.
- Parità Storybook/smoke: ogni glob di `stories` ha `stories.smoke.test.tsx` accanto alla sua cartella.
- Il lockfile di `pds/` è seminato da quello precedente della root: nessuna versione cambia.
- `docker` assente nell'ambiente: gli stage `deps`, `builder` e `runner` sono stati simulati in una copia (l'app risponde 200); il `docker build` vero resta alla CI. Storybook dev non è stato guardato a video (solo moduli e CSS serviti).

## Plan Change Log

## Review Triage Log

Giro 1 (quick): high 0, medium 3, low 3, false 1, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---------|----------|-------|----------|
| `check-types`, `lint`, `test` della root non coprono più `domains/` | medium | patch | `gates` di `ui` elenca solo contrasto, font e lettore: axe, smoke e test dei componenti restavano alla sola CI, fuori da GA |
| Il CSS di `apps/web` è controllato molto meno | medium | patch | le asserzioni su radius, font, variabili shadcn e `@layer base` erano passate al solo CSS del DS |
| `packages/ui/tests/mcp-pds.test.ts` non è in git | false | respinto | non c'è ancora un commit; il commit del build include i file nuovi |
| README del server: precedenza di `PDS_ROOT` errata | low | patch | `mcp-pds.sh` salva il valore del chiamante prima del `.env` |
| Comandi delle skill `pds-*` ora a vuoto o su percorsi vecchi | medium | defer | `pnpm --filter` senza match esce 0; il testo delle skill è escluso dal blocco frozen (epica 3) |
| `pnpm dev` non avvia più Storybook | low | patch | `storybook` non è più nel workspace della root; basta dirlo nel README |
| Cache di turbo stantia per Storybook di un altro progetto | low | respinto | solo con lanci diretti in `pds/` con `PDS_ROOT`; gli script di root non passano da turbo, e la correzione aggiunge configurazione |

## Design Notes

Due file dei valori: `pds/theme-gates.json` descrive `pds/` da solo, quello di page-builder lo descrive come consumatore (glob ed `stylesheet` diversi). I glob restano relativi alla root attiva.

I contratti caricati da page-builder portano la loro copia di `zod`, diversa da quella del server: la copre il criterio sul server MCP.

## Verification

**Commands:**
- `pnpm check-types && pnpm lint && pnpm test && pnpm build && pnpm build-storybook` (con `SKIP_ENV_VALIDATION=1`) -- expected: verde
- `pnpm --dir pds install --frozen-lockfile && pnpm --dir pds check-types && pnpm --dir pds lint && pnpm --dir pds test && pnpm --dir pds build` -- expected: verde
- `grep -rnE "from ['\"]@app/|\.\./\.\./\.\./\.\./(packages|apps)/" pds --include='*.ts*' --exclude-dir=node_modules` -- expected: nessun import (solo stringhe di prova dei boundary check)

**Manual checks (if no CLI):**
- `pnpm storybook` dalla root: componenti ed editor stilati, nessun errore di doppio React.
