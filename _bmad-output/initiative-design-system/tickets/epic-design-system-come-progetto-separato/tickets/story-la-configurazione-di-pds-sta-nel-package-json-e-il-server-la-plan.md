---
title: 'La configurazione di pds sta nel package.json e il server la espone'
type: 'feature'
ticket: '3'
created: '2026-12-07'
status: 'built'
baseline_revision: '4389ef8fa6a446a8eeca960eaa0cdcc3ee0737e5'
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

**Problem:** I percorsi della pipeline pds sono scritti nel codice e il server non dice su quale root lavora: skill e server non hanno una fonte comune di configurazione.

**Approach:** Il campo `pds` del `package.json` della root del progetto diventa la fonte unica, validato con zod; un nuovo strumento MCP `read_config` restituisce la root attiva e la configurazione letta.

## Boundaries & Constraints

**Always:** una chiave mancante, sconosciuta o con valore errato è un errore che la nomina; le chiavi di percorso sono relative alla root e non ne escono; nessun valore di default nel codice; il file si rilegge a ogni chiamata (il server non ha stato); `.env` resta per i valori di macchina.

**Never:** far consumare la configurazione agli altri strumenti, a `paths.ts` o a `generated-files.ts` (1.4, 1.5); spostare `packages/scripts` (1.9); aggiornare il testo delle skill `pds-*` (epica 3); una chiave per gli import generati, i registri o i gate (1.6, 1.7, 1.8).

**Decisione (2026-12-07), chiavi:** `tokens_dir`, `ui_components_dir`, `contracts_dir` (percorsi), `scan_dirs` (lista non vuota di percorsi: le radici scansionate), `contracts_package`, `tokens_package`, `ui_package`, `storybook_command` (stringhe non vuote), `a11y_baseline` (percorso, unica facoltativa).

**Decisione (2026-12-07), root:** variabile d'ambiente facoltativa `PDS_ROOT` (percorso assoluto di una cartella esistente); assente o vuota, la root del repo come oggi. Un valore non valido ferma l'avvio con un messaggio su stderr. Nessuna chiave per la root nel `package.json`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Valida | campo `pds` completo | `{ root, config }`: root assoluta, valori come scritti | No error expected |
| Opzionale assente | senza `a11y_baseline` | `config` senza la chiave | No error expected |
| Chiave mancante | senza `tokens_dir` | — | `isError`: nomina `tokens_dir` e il file |
| Tipo o percorso errato | numero, stringa vuota, assoluto, con `..` | — | `isError`: nomina la chiave e il motivo |
| Chiave sconosciuta | `token_dir` | — | `isError`: nomina `token_dir` |
| Più errori | due chiavi errate | — | `isError`: le nomina tutte |
| Niente campo o file | senza `pds`, o `package.json` assente o non JSON | — | `isError`: dice cosa manca e il path |
| `PDS_ROOT` valida | cartella assoluta | è la root di tutti gli strumenti | No error expected |
| `PDS_ROOT` errata | relativa, inesistente o un file | — | l'avvio fallisce e nomina `PDS_ROOT` |

</frozen-after-approval>

## Code Map

- `packages/scripts/src/server/server.ts` -- `createPdsServer({ penpot, root })`; registrare lo strumento come gli altri, con `guarded` (errore → `isError`).
- `packages/scripts/src/server/tools.ts` -- `TOOL_NAMES`, `TOOLS` (descrizione, input, output zod).
- `packages/scripts/src/server/main.ts` -- passa `root: PATHS.repoRoot`; unico punto dove leggere `PDS_ROOT`. Stdout è il canale del protocollo.
- `packages/scripts/tests/server/server.test.ts` -- `connect({ root })` con root temporanea; "i sette strumenti".
- `packages/scripts/tests/server/main.test.ts` -- avvio vero su stdio, confronta con `TOOL_NAMES`.
- `packages/scripts/scripts/check-boundaries.mjs` -- in `src/` una stringa con `apps/` o `@app/` (salvo contracts) è rossa: i valori stanno solo nel `package.json` e nei test.
- `package.json` (root) -- riceve il campo `pds`. Valori attuali: `pds/packages/tokens/src`, `packages/ui/src/domains`, `packages/contracts`; scansione `packages`, `apps`, `pds/packages` (`generated-files.ts`); `@app/contracts`, `@penpot-ds/tokens`, `@penpot-ds/ui`; `pnpm --filter storybook dev`; `_bmad-output/initiative-page-builder/spec-page-builder/a11y-baseline.md`.
- `scripts/mcp-pds.sh` -- fa `cd` alla root del repo e carica il `.env`.

## Tasks & Acceptance

**Execution:**
- [x] `packages/scripts/src/server/config.ts` -- schema zod stretto del campo `pds` e `readPdsConfig(root)` con errori in italiano -- fonte unica per le story successive
- [x] `packages/scripts/src/server/{tools,server}.ts` -- strumento `read_config`, senza input, uscita `{ root, config }`, solo lettura
- [x] `packages/scripts/src/server/main.ts` -- root da `PDS_ROOT`, altrimenti `PATHS.repoRoot` -- root esplicita
- [x] `package.json` -- campo `pds` con i valori attuali
- [x] `packages/scripts/tests/server/{config,server,main}.test.ts` -- la matrice, lo strumento su root temporanea, `PDS_ROOT` sull'avvio vero (senza ereditarla dall'ambiente dei test), e il campo committato: valido, con percorsi esistenti
- [x] `packages/scripts/{README.md,src/server/README.md}` -- chiavi, `PDS_ROOT`, strumento, otto strumenti

**Acceptance Criteria:**
- Given il repo, when un client MCP chiama `read_config`, then riceve la root assoluta del repo e le chiavi del `package.json` della root
- Given il server avviato, when si modifica il campo `pds` e si richiama lo strumento, then la risposta riflette la modifica senza riavvio
- Given un campo `pds` errato, when si chiamano gli altri sette strumenti, then si comportano come prima

## Implementation Notes

## Plan Change Log

## Review Triage Log

Passo 1 (2026-12-07, lente `quick`): high 0, medium 0, low 4, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---|---|---|---|
| `PDS_ROOT` con `EACCES`/`ELOOP` fallisce senza nominarla | low | respinto | `statSync` rilancia l'errore di Node: l'avvio fallisce comunque e mostra il path; caso improbabile, la correzione aggiunge un ramo |
| `PDS_ROOT` controllata e usata su path diversi (`..` dopo un symlink) | low | patch | `statSync(value)` e `resolve(value)` divergono: ora si controlla il path restituito |
| Chiave `__proto__` accettata nel campo `pds` | low | respinto | zod la salta; nessuno la scrive in un `package.json` e la correzione aggiunge una guardia |
| Un `PDS_ROOT` nel `.env` sovrascrive quello del client | low | patch (solo README) | `mcp-pds.sh` fa `. ./.env` senza condizioni, comportamento che c'era già |

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts test` -- verde
- `pnpm check-types && pnpm lint` -- verde

**Manual checks:**
- `/mcp` → `pds` → reconnect, poi `read_config`
