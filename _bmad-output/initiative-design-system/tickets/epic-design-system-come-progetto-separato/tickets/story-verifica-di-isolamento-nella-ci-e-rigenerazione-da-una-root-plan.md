---
title: 'Verifica di isolamento nella CI e rigenerazione da una root diversa'
type: 'chore'
ticket: '10'
created: '2026-12-07'
status: 'built'
baseline_revision: '386ca325dd9f20ba9b302d1ad9800273c0da42e6'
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

**Problem:** La CI esegue `pds/` solo dentro il repo: un import relativo o una dipendenza verso page-builder passerebbe inosservato. Nessuna prova avvia il server vero su un'altra root e rigenera tema e componente.

**Approach:** Uno script copia `pds/` in una cartella vuota fuori dal repo e lì installa, compila e testa; un job di CI lo esegue. Un test della pipeline avvia `src/main.ts` con `PDS_ROOT` su un progetto temporaneo, con un finto server MCP di Penpot, e rigenera tema e un componente.

## Boundaries & Constraints

**Always:** La copia contiene solo file di `pds/` non ignorati da git (niente `node_modules`, `dist`, cache). Install con `--frozen-lockfile`. Il job gira sulle PR e su `main`, come gli altri. La prova di rigenerazione non richiede un Penpot vero né rete esterna.

**Never:** Cambiare il comportamento della pipeline o di `src/`; togliere passi dal job `ci`; aggiungere dipendenze; mettere `pds/` nei glob della root; pulizie della 1.11.

</frozen-after-approval>

## Code Map

- `.github/workflows/ci.yml` -- job `ci`, `docker`, `secrets`; riusare i passi `pnpm/action-setup@v4` e `setup-node@v5` (`.nvmrc`). Il job nuovo non ha bisogno di Postgres né di `pnpm install` alla root.
- `scripts/` (root: `check-pds.mjs`, `mcp-pds.sh`) -- dove va lo script. Sta fuori da `pds/`: serve solo finché `pds/` vive in questo repo.
- `pds/package.json` -- script `build` (Storybook compreso), `check-types`, `lint`, `test`. Verificato in pianificazione: a `develop` la copia in cartella vuota passa tutti e quattro.
- `pds/packages/scripts/src/main.ts` -- composizione vera; legge `PDS_ROOT`.
- `pds/packages/scripts/src/adapters/penpot/mcp-client.ts` -- `PENPOT_MCP_URL` (Streamable HTTP), tool `execute_code`, risposta testuale `{"result": …}`. `read-component.ts` si aspetta `result.lettura`; `penpot-reader.ts` il catalogo (`READ_TOKEN_CATALOG_CODE`).
- `pds/packages/scripts/src/adapters/project/contracts.ts` -- importa davvero il pacchetto in `contracts_dir`.
- `pds/packages/scripts/tests/main.test.ts` -- come si avvia `main.ts` (`node --import tsx`, `cwd` = package, `PDS_ROOT` ripulita). `spawnSync` blocca l'event loop: col finto Penpot in processo serve un avvio asincrono (`StdioClientTransport` dell'SDK).
- `pds/packages/scripts/tests/adapters/mcp/server.test.ts` -- `CATALOG` e il caso «i percorsi vengono dal campo pds» (stessa prova in memoria, senza server vero).
- `pds/packages/scripts/tests/fixtures/` -- `badgeLettura()`, `pds-config.ts`, `contracts/` (pacchetto di prova, importa solo `zod`).

## Tasks & Acceptance

**Execution:**
- [x] `scripts/check-pds-isolation.sh` -- copia i file di `pds/` dall'albero di lavoro (tracciati e nuovi non ignorati) in una cartella `mktemp` fuori dal repo, rifiuta una destinazione dentro il repo, toglie `PDS_ROOT`, esegue `install --frozen-lockfile`, `build`, `check-types`, `lint`, `test`; esce col codice del primo passo fallito, nominandolo, e rimuove la cartella
- [x] `.github/workflows/ci.yml` -- job `pds-isolation` che esegue lo script
- [x] `pds/packages/scripts/tests/regenerate-other-root.test.ts` -- progetto temporaneo con cartelle e nome del pacchetto dei contratti diversi da quelli di `pds/` e di page-builder; finto Penpot su `127.0.0.1` a porta libera; `extract_theme` e `generate_component` (badge) sul server vero
- [x] `README.md` (root) -- accanto ai comandi di `pds/`, come lanciare la verifica di isolamento

**Acceptance Criteria:**
- Given il checkout pulito, when gira `scripts/check-pds-isolation.sh`, then esce 0 e `git status` resta pulito
- Given un `import` da `packages/` di page-builder aggiunto in un sorgente di `pds/` (per nome `@app/…` o relativo, anche solo `import type`), when gira lo script, then esce diverso da 0 e il log nomina il file
- Given il progetto temporaneo, when il server vero rigenera tema e badge, then i file `@generated` sono nelle cartelle configurate e solo lì, e nessun file di `pds/` cambia
- Given la PR verso `develop`, when gira la CI, then il job `pds-isolation` è verde

## Implementation Notes

- Verifica locale: `bash scripts/check-pds-isolation.sh` esce 0 e `git status` non cambia; `check-types`, `lint` e `test` di `pds/` verdi.
- Mutazioni (annullate): `import type` da `@app/contracts` in `ui` e in `storybook`, `import type` relativo in `scripts/src/core`, import relativo in `tokens`. Tutte rosse, col file nel log (`check-types`; `build` per `tokens`).
- Il pacchetto dei contratti del progetto temporaneo è una copia di `tests/fixtures/contracts` col nome cambiato; `zod` si risolve con un link in `node_modules`.
- I `tsconfig` di `ui` e `storybook` includono il proprio `vitest.config.ts`, così `check-types` vede anche gli `import type` messi lì (rosso provato in entrambi con `@app/contracts`, poi annullato).

## Plan Change Log

## Review Triage Log

Giro 1 (quick): high 0, medium 0, low 1, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---------|----------|-------|----------|
| Un `import type` verso page-builder nei `vitest.config.ts` di `ui` e `storybook` passa lo script | low | patch | nessun `tsconfig` include i due file e vitest cancella gli import di tipo: contro il secondo criterio; la correzione è una voce di `include` per file |

## Design Notes

La prova di rigenerazione è un test di vitest, non un passo di CI a sé: così gira nel job `ci` e anche dentro la copia isolata. Il rosso del job si dimostra in locale con le mutazioni del secondo criterio (poi annullate), senza un test automatico che raddoppierebbe il tempo del job.

`@app/…` e i relativi fuori dalla copia falliscono per risoluzione: per questo `check-types` è parte dello script, perché vitest cancella gli `import type`.

## Verification

**Commands:**
- `bash scripts/check-pds-isolation.sh` -- expected: verde
- `pnpm --dir pds check-types && pnpm --dir pds lint && pnpm --dir pds test` -- expected: verde
