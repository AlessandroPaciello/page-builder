---
title: 'I percorsi di scrittura della pipeline vengono dalla configurazione'
type: 'refactor'
ticket: '4'
created: '2026-12-07'
status: 'built'
baseline_revision: '81e46c8179d676c0df89156df09a9b9ed7183589'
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

**Problem:** La cartella dei token, quella dei componenti, le radici scansionate e la scelta del comando di rigenerazione sono scritte nel codice del server `pds`: la pipeline lavora solo sul layout di page-builder.

**Approach:** Chi scrive, legge o scansiona tema e componenti riceve `tokens_dir`, `ui_components_dir` e `scan_dirs` dal campo `pds` del `package.json` della root (`readPdsConfig`, story 1.3).

## Boundaries & Constraints

**Always:** nessun default nel codice (decisione 1.3): i «default uguali al layout attuale» del ticket sono i valori già committati nel `package.json` di page-builder; la configurazione si rilegge a ogni chiamata; i valori si normalizzano dove si usano (`./a/b/` vale `a/b`), `read_config` li restituisce come scritti; con una configurazione errata lo strumento che ne ha bisogno dà `isError` e non scrive niente; le regole di confinamento delle scritture (path, symlink, marker) restano; con la configurazione di page-builder i file generati sono identici byte per byte a oggi; il nucleo resta puro (riceve la cartella come ingresso, non legge file).

**Never:** `contracts_dir`/`contracts_package` (1.5); import dei file generati e profondità delle cartelle (1.6: gli import relativi restano come sono anche in una cartella diversa); registri (1.7); gate (1.8); spostare `packages/scripts` (1.9); testo delle skill `pds-*` (epica 3); chiavi nuove o cambi allo schema; rigenerare file committati.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Cartelle cambiate | `tokens_dir: "design/tema"`, `ui_components_dir: "lib/componenti"` | `extract_theme` e `generate_component` scrivono solo lì; `written` ha quei path; `verify_component` e `build_order` leggono lì | No error expected |
| Forma non normalizzata | `./lib/componenti/` | come `lib/componenti` | No error expected |
| Scansione | `scan_dirs` diverse | si scansionano solo quelle; una inesistente si salta; radici sovrapposte non duplicano i rilievi | No error expected |
| Comando di rigenerazione | file generato rovinato dentro / fuori `tokens_dir` | il messaggio cita `extract_theme` / `generate_component`; una cartella sorella con lo stesso prefisso (`tema-x`) è fuori | No error expected |
| Configurazione errata | campo `pds` assente o non valido | `verify_component`, `build_order`, `generate_component`, `extract_theme`: niente scritture | `isError` di `readPdsConfig` |
| Strumenti senza percorsi | stesso stato | `describe_component`, `tokens_from_css`, `group_variants` funzionano | No error expected |

</frozen-after-approval>

## Code Map

Tutto in `packages/scripts/`.

- `src/core/generate.ts:30,39,648` -- `DOMAINS_DIR` e `componentPaths(name)`: la costante sparisce, la cartella diventa parametro obbligatorio (`GenerateInput`).
- `src/server/server.ts` -- `existing()`, `build_order`, `generate_component`, `extract_theme`, `verify_component` usano i percorsi; `readPdsConfig(root)` una volta per chiamata, prima di Penpot.
- `src/server/write-changes.ts:20,63` -- `componentDir`, `pathProblem`, `writeChanges` confinati su `DOMAINS_DIR`.
- `src/server/write-theme.ts:20` -- `TOKENS_SRC_DIR` in `themePathProblem` e `writeThemeFiles`.
- `src/server/generated-files.ts:14,26,44,73` -- `SCANNED_ROOTS`, `regenCommandOf`, `sourceFilesOf`, `generatedComponents`.
- `src/server/tools.ts:62,74` -- descrizioni con i percorsi fissi: nominare le chiavi.
- `src/shared/paths.ts` -- `tokensSrcDir` non ha consumatori fuori da `tests/paths.test.ts`: si toglie; `repoRoot` resta (root di default in `main.ts`).
- Commenti con `packages/` in `src/` -- anche `core/rendering.ts:5`, `shared/extract-theme.ts:20`.
- `src/server/server.ts:~130`, `main.ts` -- `PdsServerOptions` non cambia: la configurazione non si inietta.
- `tests/server/server.test.ts:85` -- `connect()` usa root temporanee senza `package.json`: servirà il manifest di prova (`PDS_CONFIG`, `manifest()` esistono già).
- `tests/{generated-output.test.tsx:90,core/generate.test.ts,core/sections.test.ts}` -- usano `DOMAINS_DIR` o `componentPaths(name)`.

## Tasks & Acceptance

**Execution:**
- [x] `src/core/generate.ts` (e `index`/`internal` se esportano la costante) -- cartella dei componenti in ingresso, path composti con `posix.join` o equivalente -- nucleo senza percorsi
- [x] `src/server/{write-changes,write-theme,generated-files}.ts` -- cartelle e radici come parametri, normalizzate -- un solo punto di normalizzazione
- [x] `src/server/{server,tools}.ts` -- leggono la configurazione e la passano; descrizioni senza percorsi fissi
- [x] `src/shared/paths.ts`, commenti di `src/`, `src/server/README.md` -- via i percorsi di page-builder; il README nomina le chiavi
- [x] `tests/` -- adeguare le firme; coprire la matrice; sul repo vero la scansione e il livello 3 usano il `package.json` committato; un test che diventa rosso se un `.ts` non di test in `src/` contiene `packages/`

**Acceptance Criteria:**
- Given una root temporanea con cartelle diverse nel campo `pds`, when un client MCP chiama `extract_theme` e poi `generate_component`, then tema e componente nascono solo nelle cartelle configurate
- Given il server avviato, when si cambia `ui_components_dir` e si richiama `generate_component`, then scrive nella cartella nuova senza riavvio
- Given `packages/scripts/src`, when si cerca `packages/` nei `.ts` non di test, then non c'è nessun risultato
- Given il repo, when girano test, lint e check-types, then sono verdi e `git status` non mostra file generati cambiati

## Implementation Notes

## Plan Change Log

## Review Triage Log

Passo 1 (2026-12-07, lente `quick`): high 0, medium 0, low 3, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---|---|---|---|
| Con `tokens_dir: "."` ogni file cita `extract_theme` | low | respinto | reale (`startsWith("")`), ma un tema nella root del progetto è improbabile e la correzione richiede di passare anche `ui_components_dir` |
| Barre rovesciate nei valori di configurazione non normalizzate | low | patch | `normalizeDir` ora tratta `\` come `/`, con un caso in `server.test.ts` |
| Una voce di `scan_dirs` che è un file fa fallire la scansione (`ENOTDIR`) | low | respinto | fallisce in modo rumoroso e mostra il path; configurazione improbabile, la correzione aggiunge un ramo |

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts test` -- verde
- `pnpm check-types && pnpm lint` -- verde
- `grep -rn "packages/" packages/scripts/src --include='*.ts' --exclude='*.test.ts'` -- nessun risultato

**Manual checks:**
- `/mcp` → `pds` → reconnect dopo la modifica
