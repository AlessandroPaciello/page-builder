---
title: 'Pipeline token Penpot→codice'
type: 'feature'
ticket: 1
created: '2026-09-06'
status: 'done'
baseline_revision: 'ea4d3d9'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** I valori di design devono avere un'unica fonte generata, non scritta a mano (FR1, AD-11): a designer e sviluppatori serve generare i token (colori/tipografia/spacing/radii/ombre) dal catalogo Penpot.

**Approach:** Due nuovi package, `@penpot-ds/tokens` e `@penpot-ds/scripts`: il catalogo token Penpot (live via MCP o fixture committata) genera CSS custom properties Tailwind v4 e scala TS `@generated`, raggruppati per set.

## Boundaries & Constraints

**Always:**
- Mai inventare valori: la fixture è una serializzazione reale del catalogo Penpot, non un placeholder (`_bmad-output/initiative-page-builder/ux-page-builder-2026-07-26/DESIGN.md:53`, `penpot-pipeline.md`, `docs/legacy/penpot-conventions.md`). Se il server MCP non è raggiungibile, fermarsi e chiedere (accesso al progetto Penpot, screenshot/export del catalogo, o rimando a task successivo).
- Nome variabile derivato dal tipo del token (namespace: `color`, `text`, `font-weight`, `tracking`, `font`, `space`, `radius`, `border-width`, `opacity`, `shadow`), mai dal set; naming 1:1 design↔codice (NFR5), senza rinomine o abbreviazioni.
- `generate:theme` sovrascrive sempre i file generati; `tailwind-extras.css` non è mai toccato dalla generazione.
- `tokens` è foglia del grafo (`tokens → ui/domains → {puck-components, ui/editor}`); `scripts` dipende da `tokens`, non viceversa.
- Test offline e deterministici; rigenerazione idempotente byte-per-byte (nessun `Date.now()` nel corpo generato).
- Dipendenze pinnate solo via `catalog` di `pnpm-workspace.yaml`.

**Never:**
- Stage 2 (fixture/ricetta/renderer di componenti): Story 2.2 e 2.3; `penpot-reader.ts` legge solo `penpot.library.local.tokens`.
- Toccare `packages/domain`, `packages/api`, `packages/auth`, `packages/db`, `packages/env`, `apps/web`; nessuna dipendenza di `apps/web` da `@penpot-ds/tokens`.
- `generate:theme` come task Turbo cacheable: è un trigger manuale.
- Export `./css` o `./tailwind-preset`.
- Indovinare un font-size senza token binding (fail loud); forzare un `rounded-*` unico su radius con angoli disomogenei.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Default | `generate:theme` senza flag | genera dalla fixture committata, offline | No error expected |
| Live | flag `--live`, server MCP raggiungibile | legge il catalogo reale, genera e aggiorna anche la fixture | server non raggiungibile: fermarsi e chiedere |
| Nuovo set | set aggiunto al catalogo | nuova sezione senza modifiche a `theme-generator.ts` | No error expected |
| Valore non risolvibile | token senza `value` risolvibile | comportamento esplicito | mai un valore inventato |

</frozen-after-approval>

## Code Map

- `packages/tokens/` -- `@penpot-ds/tokens`: `src/index.ts` (barrel non generato), `src/tokens.generated.ts` e `src/tailwind-theme.css` (`@generated`), `src/tailwind-extras.css` (a mano)
- `packages/scripts/` -- `@penpot-ds/scripts`, solo Stage 1: `src/penpot-reader.ts` (client MCP), `src/theme-generator.ts` (mapping puro), `src/generate-theme.ts` (entry), `src/theme-generator.test.ts`, `src/__fixtures__/penpot-catalog.json`
- `pnpm-workspace.yaml` -- catalog; il glob `packages/*` copre già i nuovi package
- `turbo.json` -- `lint`/`check-types` ereditati via `^`, nessuna modifica
- `packages/ui/scripts/check-boundaries.mjs` -- precedente di stile per script di gate Node vanilla (`process.exit` esplicito, errori parlanti)
- `_bmad-output/initiative-page-builder/archive-v6/epics.md` -- "Story 2.1": user story e AC originali
- `_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md` -- AD-11 (regime fixture→ricetta→renderer, Penpot single source of truth) e Structural Seed
- `_bmad-output/initiative-page-builder/spec-page-builder/penpot-pipeline.md` -- "Stadio 1": mapping per tipo, stessa derivazione nome per CSS e classi componenti
- `_bmad-output/initiative-page-builder/spec-page-builder/design-system.md` -- "tokens": namespace dei tipi, extras unica parte a mano
- `docs/legacy/design-token-pipeline.md`, `docs/legacy/penpot-conventions.md` -- riferimento storico (stack diverso, non da copiare 1:1); tool `execute_code`, batch, niente log+return duplicato, solo i set `active` hanno effetto

## Tasks & Acceptance

**Execution:**
- [x] `packages/tokens/package.json`, `tsconfig.json` -- scaffold `@penpot-ds/tokens` (`private`, `type: module`, build `tsup`, `check-types`/`lint`); export `.` → `./dist/index.js`, `./tailwind-theme.css` e `./tailwind-extras.css` → `./src/`; tsconfig estende `@app/config` -- package foglia dei token
- [x] `packages/tokens/src/index.ts` -- barrel che ri-esporta `tokens.generated.ts` -- entry pubblica non generata
- [x] `packages/tokens/src/tailwind-extras.css` -- variabili senza corrispondenza Penpot (`--font-utility`, `--leading-1..5`), senza header `@generated` -- la rigenerazione non le tocca
- [x] `packages/scripts/package.json` -- scaffold `@penpot-ds/scripts`: `node --import tsx`, `@modelcontextprotocol/sdk`, workspace `@penpot-ds/tokens`; script `generate:theme`, `test` (`vitest run`), `check-types`, `lint` -- runtime della pipeline
- [x] `packages/scripts/src/penpot-reader.ts` -- client MCP minimale (`Client` + `StreamableHTTPClientTransport`, `http://127.0.0.1:4401/mcp`, tool `execute_code`), forma `{ sets: [{ name, tokens: [{ name, type, value }] }] }` -- lettura del solo catalogo token
- [x] `packages/scripts/src/theme-generator.ts` -- funzione pura `TokenCatalog → { css, ts }`; `varSuffix()` esportata a parte -- riuso in Story 2.2/2.3 con lo stesso suffisso (`--color-mis-primary` e `bg-mis-primary`)
- [x] `packages/scripts/src/generate-theme.ts` -- default dalla fixture, `--live` legge dal MCP e aggiorna la fixture; scrive sempre i due file generati -- entry point
- [x] `packages/scripts/src/__fixtures__/penpot-catalog.json` -- fixture committata dal catalogo reale -- generazione offline e diff del design
- [x] `packages/tokens/src/tokens.generated.ts` -- header `// @generated from Penpot design tokens — DO NOT EDIT BY HAND. Regenerate with pnpm --filter @penpot-ds/scripts generate:theme.`; scala TS (spacing/radii minimo) + opzioni/mappe per i field select Puck (`spacingOptions`/`spacingMap`/`radiiOptions`/`radiiMap` o equivalenti) -- consumo TS
- [x] `packages/tokens/src/tailwind-theme.css` -- stesso header, `@theme` raggruppato per set in ordine di catalogo, `@import "./tailwind-extras.css";` in testa -- consumo CSS; AC 2 verificato a mano con un set fittizio nella fixture di test
- [x] `packages/scripts/src/theme-generator.test.ts` -- test puri offline (nome per tipo, nuovo set, valore non risolvibile); marker `@generated` e provenienza nei due file (comando di rigenerazione + timestamp/hash della fixture, formato da decidere e documentare) -- gate della story
- [x] `pnpm-workspace.yaml` -- `tsup`, `tsx`, `@modelcontextprotocol/sdk` nel catalog; non-regressione repo -- pattern del repo (lezioni Story 1.4/1.5)
- [x] `packages/{tokens,scripts}/README.md`, `description` nei `package.json`, `deferred-work.md` -- come rigenerare, dove vive la fixture, extras mai toccato, elementi rimandati -- documentazione

**Acceptance Criteria:**
- Given un catalogo token Penpot (live o fixture), when eseguo la generazione token, then vengono prodotti CSS custom properties `@generated` (Tailwind v4 `@theme`) + scala TS, raggruppati per set Penpot
- Given un nuovo set Penpot, when rigenero, then compare una nuova sezione senza modifiche al codice e i file generati portano il marker `@generated`
- Given il catalogo token letto da Penpot, when viene serializzato in una fixture committata, then la generazione gira offline e il diff della fixture mostra cosa è cambiato nel design
- Given le variabili senza corrispondenza Penpot (font utility, line-height), when rigenero, then vivono in un file separato non generato che la rigenerazione non tocca

## Implementation Notes

- Modello: Claude Sonnet 5 (`claude-sonnet-5`).
- Alla creazione della story era segnalato un blocco critico (nessun `.mcp.json`, server MCP Penpot non configurato). Risultava già superato: la sessione UX del 2026-09-06 aveva validato la library token dal vivo (memoria `penpot-token-library-validated-story-2-1`); server raggiungibile anche in sessione (container `penpot-penpot-mcp-1` su `127.0.0.1:4401`), catalogo reale letto via `execute_code`.
- Fixture reale: 10 set, tutti `active`, filtrati dal reader. `generate:theme -- --live` eseguito end-to-end: coincide byte-per-byte (salvo formattazione JSON) con la trascrizione manuale iniziale.
- `varSuffix()`/`varName()` deduplicano il segmento iniziale solo quando ripete il namespace del tipo (`color.mis.primary` → `color-mis-primary`), altrimenti tengono il nome intero (`gray.1` → `color-gray-1`, `accent.1` → `color-accent-1`) per evitare collisioni fra set; test dedicato.
- Riferimenti `{token.name}`: `var(--...)` nel CSS, valore numerico ricorsivo nella scala TS. `resolvedValue` di Penpot non usato (perde l'alpha delle shadow, rgba → hex; escluso dal contratto fixture).
- Collisione di nome CSS fra due token = errore bloccante, mai override silenzioso.
- `tailwind-extras.css`: `--font-utility` (stack di sistema per chrome UI) e `--leading-1..5` (1/1.25/1.5/1.75/2), motivati nel commento del file.
- `@penpot-ds/tokens` dipende solo da `@app/config` in dev; la dipendenza di `scripts` da `tokens` è dichiarata ma non ancora importata (servirà in 2.2/2.3).
- Sorprese: pnpm non nel PATH (abilitato `corepack` da `/home/alessandro/.nvm/versions/node/v22.23.1/bin`); `tsup@8.5.1` dts inietta `baseUrl` → TS5101 con TypeScript `~6.0`, risolto con `"ignoreDeprecations": "6.0"` in `packages/tokens/tsconfig.json` (dettagli in `deferred-work.md`); import con estensione `.ts` → TS5097, corretti a estensionless come in `packages/domain`.
- Suite iniziale: 14 test in `theme-generator.test.ts` (fixture o cataloghi in-memory: nuovo set, riferimento rotto, valore non numerico, collisione). `check-types`/`lint`/`test`/`build` verdi (incl. `apps/web`).
- Nota dalla retro Epic 1: "testare il gate, non solo il canary manuale" va estesa ai 4 gate CI di Story 2.3; qui il gate sono i test del theme-generator.
- File: `pnpm-workspace.yaml` (modificato); in `packages/tokens/` `package.json`, `tsconfig.json`, `README.md`, `src/{index.ts,tailwind-extras.css,tailwind-theme.css,tokens.generated.ts}`; in `packages/scripts/` `package.json`, `tsconfig.json`, `README.md`, `src/{penpot-reader.ts,theme-generator.ts,theme-generator.test.ts,generate-theme.ts,__fixtures__/penpot-catalog.json}`; dalla code review `packages/tokens/scripts/check-boundaries.mjs` e `packages/scripts/scripts/check-boundaries.mjs`; `deferred-work.md` e `archive-v6/sprint-status.yaml` (modificati).

## Plan Change Log

- 2026-09-06 — Story creata via create-story (analisi di epics, Architecture Spine, companion, DESIGN.md, riferimenti legacy, stato repo; flag critico sul server MCP non configurato). Status → ready-for-dev.
- 2026-09-06 — Implementazione completa (dev-story). Status → review.
- 2026-09-06 — Code review adversariale, decisioni risolte e patch applicate. Status → done.

## Review Triage Log

Code review del 2026-09-06 (bmad-code-review: Blind Hunter, Edge Case Hunter, Acceptance Auditor). Base: delta non committato (`packages/tokens/` + `packages/scripts/` untracked + `pnpm-workspace.yaml`; esclusi lockfile e artifact sprint/story). Auditor: PASS su tutti gli AC e Task 1–6 (unica deviazione: script `lint` mancanti). Triage: 3 decision-needed risolti, 19 patch (16 + 3 dalle decisioni), 2 defer, 1 dismiss (non dettagliato).

- [Review][Decision] Namespace v4 non validi per 3 tipi su 10 (`--space-*`, `--border-width-*`, `--opacity-*`: nessuna utility) [theme-generator.ts:56-67] — risolta da Alessandro (opzione 2 estesa): `spacing → "spacing"` (le altre 6 con namespace reale già corrette); suffisso 1:1 con Penpot, quindi `--spacing-space-1` e chiave scala `space-1`; `borderWidth`/`opacity` restano CSS-only vars documentate nel contratto del generatore. Test aggiornati.
- [Review][Decision] Riferimenti cross-type accettati in silenzio [theme-generator.ts:152-161] — risolta da Alessandro: i numerici (`spacing`, `borderRadius`, `borderWidth`, `fontSizes`) si referenziano fra loro, gli altri solo stesso tipo, il `color` di un layer shadow solo token `color`; fuori gruppo errore che nomina i due token. Nella fixture reale tutti i riferimenti sono same-type.
- [Review][Decision] letterSpacing: bare number assunti px mentre coesistono valori `em` [theme-generator.ts:169-170] — risolta da Alessandro: rifiuto fail-loud, solo px/em. I 5 token bare (`0`, `0.5`, `2`, `3`, `1.5`) confermati px; scrittura via MCP impossibile (API plugin read-only, verificata), fixture corretta a `px` per intento esplicito; la correzione nell'UI Penpot resta a Alessandro (`deferred-work.md`) e finché manca `--live` fallisce sul tracking bare, senza corrompere la fixture.
- [Review][Patch] `@theme` plain → tree-shaking delle var in produzione [theme-generator.ts:326] — `@theme static` + test.
- [Review][Patch] Cicli `{ref}` → `Maximum call stack size exceeded` [theme-generator.ts:220-240] — visited-set con errore che nomina il token.
- [Review][Patch] Nessun guard di drift fixture ↔ generati [theme-generator.test.ts] — test di byte-equality.
- [Review][Patch] `--live` scriveva la fixture prima di generare [generate-theme.ts:17-19] — genera prima, scrive dopo il successo; write temporaneo + rename.
- [Review][Patch] MCP `connect` senza timeout, `close()` mascherava l'errore [penpot-reader.ts:72-82] — timeout 15s, errore primario preservato.
- [Review][Patch] `exports["."]` senza `types` [tokens/package.json:7-11] — aggiunta la condizione `types`.
- [Review][Patch] Token `type` sconosciuto → TypeError grezzo [theme-generator.ts:100-101] — guard che elenca i tipi supportati.
- [Review][Patch] `fontFamilies`/`shadow` non-array → `.map is not a function` [theme-generator.ts:208-214] — guard fail-loud.
- [Review][Patch] Shadow layer senza `color` → `undefined` nel CSS [theme-generator.ts:195-205] — validazione fail-loud.
- [Review][Patch] `inset: "false"` rendeva l'ombra inset [theme-generator.ts:204] — solo boolean.
- [Review][Patch] Scalar non-string emessi verbatim (`--color-x: null;`) [theme-generator.ts:164-168] — `typeof raw === "string"`.
- [Review][Patch] Nomi e family senza validazione/escaping [theme-generator.ts:82-89,265-277] — charset validato fail-loud.
- [Review][Patch] Array vuoti → `--font-x: ;` [theme-generator.ts:208-214] — errore esplicito.
- [Review][Patch] Envelope MCP: validato solo `result.sets` [penpot-reader.ts:61-66] — validata la forma interna nominando set/token.
- [Review][Patch] Flag CLI sconosciuti ignorati [generate-theme.ts:24] — parsing stretto.
- [Review][Patch] Script `lint` mancante nei due package — aggiunto, con boundary-check minimi.
- [Review][Defer] Mode/theme (dark mode) non modellati: nomi identici in set diversi rifiutati come duplicati [theme-generator.ts:122-150] — decisione con l'evoluzione della library Penpot (Story 2.2+).
- [Review][Defer] `penpot-reader.ts` senza test [penpot-reader.ts] — Task 4 chiede test solo sul mapper puro; transport mock in Story 2.2/2.3.

Esito: suite `theme-generator.test.ts` 17 → 26 test con drift guard; canary rosso/verde sui due boundary-check nuovi; `check-types`, `lint`, `test` 92/92, `build` 14/14; output rigenerati offline dalla fixture corretta.

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts generate:theme` -- expected: due file `@generated` dalla fixture, identici byte-per-byte fra due esecuzioni
- `pnpm --filter @penpot-ds/scripts generate:theme -- --live` -- expected: catalogo letto dal MCP, fixture aggiornata
- `pnpm install && pnpm check-types && pnpm lint && pnpm test && pnpm build` -- expected: verdi a livello repo
