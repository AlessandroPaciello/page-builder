---
title: 'Gli import dei file generati sono una convenzione del progetto'
type: 'refactor'
ticket: '6'
created: '2026-12-07'
status: 'built'
baseline_revision: '5fe1f2b336d3307451d5066fbe6baeaf121fc75c'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Il generatore scrive nel codice da dove si importano `cn`, `cva` e i tipi di Storybook, e dà per scontata la profondità della cartella del componente (`../../lib/utils`): i file generati compilano solo in un progetto fatto come page-builder.

**Approach:** Il progetto dichiara questa convenzione nel campo `pds` del `package.json` della root; il generatore la riceve in ingresso.

## Boundaries & Constraints

**Always:** nessun default nel codice (decisione 1.3): chiavi obbligatorie, un errore le nomina; si rileggono a ogni chiamata; il nucleo resta puro; con la configurazione di page-builder i file generati sono identici byte per byte a oggi, `GENERATOR_VERSION` invariata; i nomi importati restano `cn`, `cva`, `Meta`, `StoryObj`; con una configurazione errata `generate_component` dà `isError` e non scrive.

**Never:** `contracts_package` (1.5); registri (1.7); gate e glob di Storybook (1.8); spostare `packages/scripts` (1.9); testo delle skill `pds-*` (epica 3); rigenerare file committati o riscrivere un `<Comp>.tsx` esistente; template sostituibili per i file generati.

**Decisione (2026-12-07), forma:** tre chiavi, `cn_import`, `variants_import`, `story_types_import` (stringhe non vuote: percorso relativo, alias o package), scritte tali e quali nell'import. La profondità sta nel valore; la cartella `<ui_components_dir>/<nome>/` resta convenzione del nucleo. Valori di page-builder: `../../lib/utils`, `class-variance-authority`, `@storybook/react`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Convenzione di page-builder | valori attuali | output uguale a oggi | No error expected |
| Convenzione diversa | altri tre valori | styles, stories e scaffold importano da quelli, e compilano | No error expected |
| Chiave mancante o vuota | senza `cn_import`, o `""` | nessuna scrittura | `isError` che nomina la chiave |
| Cambio a server avviato | `package.json` modificato | la chiamata successiva usa i valori nuovi | No error expected |
| TSX esistente | convenzione cambiata | styles e stories aggiornati, TSX intatto | No error expected |

</frozen-after-approval>

## Code Map

Tutto in `packages/scripts/`, salvo `package.json` della root.

- `src/core/generate.ts:272` (`cva`), `:432` (tipi Storybook), `:522` (`cn`) -- i tre specifier fissi; `renderStyles`, `renderStories`, `renderScaffold` li ricevono; `GenerateInput` li porta (come `componentsDir`).
- `src/core/generate.ts:270,349,434,523,524` -- import fra componenti (`../<name>/…`, `./<Comp>`): seguono `componentPaths`.
- `src/server/config.ts` -- schema stretto; per gli specifier usare `text`, non `path` (possono contenere `..`).
- `src/server/server.ts` -- `generate_component` oggi usa `readComponentsDir()`: leggere la configurazione una volta sola, prima di Penpot.
- `tests/fixtures/pds-config.ts`, `tests/core/{generate,sections}.test.ts`, `tests/server/server.test.ts` -- ingressi da adeguare.
- `tests/generated-output.test.tsx` -- genera in `tmp/`, compila con `tsc`, rende le story; ha lo stub di `lib/utils`.
- `scripts/check-boundaries.mjs` -- il nucleo non legge file.

## Tasks & Acceptance

**Execution:**
- [x] `src/core/generate.ts` -- la convenzione è un ingresso obbligatorio di `generateComponent`
- [x] `src/server/{config,server}.ts`, `package.json` (root) -- chiavi nuove con i valori attuali, passate al generatore
- [x] `tests/generated-output.test.tsx` -- compila e rende con la convenzione del DS e con una diversa (stub propri)
- [x] `tests/{core,server,fixtures}` -- coprire la matrice
- [x] `src/server/README.md` -- le chiavi nuove

**Acceptance Criteria:**
- Given una convenzione diversa, when si genera un componente, then `tsc --noEmit` passa e le story rendono
- Given il repo, when girano test, lint e check-types, then sono verdi e `git status` non mostra file generati cambiati

## Implementation Notes

- `GenerateInput.imports` (`ImportConvention`: `cn`, `variants`, `storyTypes`); il server la costruisce dalle tre chiavi con una sola lettura della configurazione.
- Identità byte per byte controllata una volta confrontando i `Change` delle fixture (Badge, ShopCard, Multiselect, Carousel) prima e dopo la modifica.
- Le chiavi sono obbligatorie nello schema: anche `read_config`, `verify_component`, `build_order` ed `extract_theme` falliscono se ne manca una.

## Plan Change Log

## Review Triage Log

Passo 1 (2026-12-07, lente `quick`): high 0, medium 0, low 1, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---|---|---|---|
| La firma di `generateComponent` in `packages/scripts/README.md:88` omette `imports` | low | patch | `GenerateInput.imports` è obbligatorio: firma aggiornata con `imports` e le chiavi da cui viene |

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts test` -- verde
- `pnpm check-types && pnpm lint` -- verde

**Manual checks:**
- `/mcp` → `pds` → reconnect dopo la modifica
