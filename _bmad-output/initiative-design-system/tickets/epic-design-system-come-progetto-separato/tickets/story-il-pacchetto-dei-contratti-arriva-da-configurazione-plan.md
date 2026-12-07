---
title: 'Il pacchetto dei contratti arriva da configurazione'
type: 'refactor'
ticket: '5'
created: '2026-12-07'
status: 'built'
baseline_revision: '7201abea961bb3252979d3dc445d27fcc5225281'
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

**Problem:** La pipeline importa `@app/contracts` per nome (tipi, contratti, sezioni, assi di rendering): lavora solo con il pacchetto di page-builder, e le chiavi `contracts_dir` e `contracts_package` non le usa nessuno.

**Approach:** Il server carica i registri dal pacchetto indicato dal campo `pds` e li passa al nucleo, che li riceve in ingresso; i tipi del contratto diventano del nucleo.

## Boundaries & Constraints

**Always:** nessun default nel codice (decisione 1.3); il nucleo resta puro e senza registri propri; con i contratti di page-builder esiti e file generati sono identici a oggi, `GENERATOR_VERSION` invariata; il pacchetto esporta `COMPONENT_CONTRACTS`, `SECTION_DEFINITIONS` e `RENDERING_AXES` (convenzione del nucleo); un errore di caricamento nomina la chiave o l'export, dà `isError` e non scrive né su disco né su Penpot.

**Never:** cambiare `packages/contracts`; spostare `packages/scripts` (1.9); registri diversi dai tre sopra (1.7); gate del tema (1.8); testo delle skill `pds-*` (epica 3); ricaricare a caldo i moduli dei contratti (come oggi, dopo una modifica serve il reconnect).

**Decisione (2026-12-07), scrittura:** questa story copre caricamento e verifica; nessuno strumento nuovo scrive contratti. La scrittura resta alla skill `pds-design`, che userà `contracts_dir` nell'epica 3.

**Decisione (2026-12-07), test:** i test continuano a usare i contratti veri (`@app/contracts` in `devDependencies`); le fixture proprie arrivano con la 1.9.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| page-builder | `packages/contracts`, `@app/contracts` | esiti e output come oggi | No error expected |
| Altro pacchetto | nome e cartella diversi | gli strumenti usano i suoi tre registri | No error expected |
| Cartella errata | `contracts_dir` senza `package.json` | nessuna scrittura | `isError`: nomina `contracts_dir` e il path |
| Nome diverso | `name` del pacchetto ≠ `contracts_package` | nessuna scrittura | `isError`: i due nomi |
| Pacchetto non importabile | senza `exports`, o il modulo lancia | nessuna scrittura | `isError`: pacchetto e messaggio originale |
| Export mancante | senza `RENDERING_AXES` | nessuna scrittura | `isError`: nomina l'export |
| Strumento senza contratti | `read_config`, `extract_theme`, `tokens_from_css`, `describe_component` con pacchetto rotto | come oggi | No error expected |

</frozen-after-approval>

## Code Map

Tutto in `packages/scripts/`.

- `src/core/{verify,build-order,group-variants}.ts` -- default `?? COMPONENT_CONTRACTS` / `SECTION_DEFINITIONS` (`verify.ts:1068`, `build-order.ts:30,70`, `group-variants.ts:237`): i registri diventano ingressi obbligatori.
- `src/core/rendering.ts` -- `renderingAxesOf` legge `RENDERING_AXES` dal modulo; chiamanti `verify.ts:337,514,555,745`, `generate.ts:413`, `group-variants.ts:84`: il registro va in ingresso.
- `src/core/{generate,section}.ts` -- solo tipi: `ComponentContract`, `Axis`, `FieldDef`, `SectionDefinition`, `SlotDef`; `RenderingAxis` in `rendering.ts`. Forma da ricalcare: `packages/contracts/src/{contract,section,rendering}.ts`.
- `src/server/server.ts` -- unico punto che carica; `PdsServerOptions.contracts/sections` restano come seam dei test (con gli assi), e se assenti si carica dal pacchetto. Servono i registri: `verify_component`, `build_order`, `generate_component`, `group_variants`. Caricare prima di Penpot, come la configurazione.
- `scripts/check-boundaries.mjs` (`isForbiddenSpecifier`, `isAllowedInCore`) e `.d.mts` -- cade l'eccezione `@app/contracts`; `tests/check-boundaries.test.ts` la prova oggi verde.
- `package.json` -- `@app/contracts` passa a `devDependencies` (lo usano i test).
- `tests/core/rendering-registry.test.ts` -- `vi.mock("@app/contracts")` non serve più: registro come parametro.
- `tests/server/{server,main}.test.ts`, `tests/fixtures/pds-config.ts` (`@acme/contracts`) -- root temporanee senza pacchetto contratti.
- `README.md`, `src/server/README.md` -- citano i default di `@app/contracts`.

## Tasks & Acceptance

**Execution:**
- [x] `src/core/` -- tipi del contratto propri; contratti, sezioni e assi di rendering come ingressi obbligatori
- [x] `src/server/contracts.ts` (nuovo) -- carica da `<root>/<contracts_dir>`, controlla il nome e i tre export
- [x] `src/server/{server,tools}.ts` -- passano i registri caricati al nucleo
- [x] `scripts/check-boundaries.{mjs,d.mts}`, `package.json` -- `@app/contracts` vietato in `src/`
- [x] `tests/` -- adeguare gli ingressi; coprire la matrice con un pacchetto temporaneo dal nome diverso; il `package.json` committato carica i registri veri
- [x] `README.md`, `src/server/README.md` -- chiavi, export richiesti, reconnect

**Acceptance Criteria:**
- Given una root temporanea con un pacchetto contratti di nome diverso, when un client MCP chiama `verify_component` e `generate_component`, then l'esito segue quei contratti e quegli assi di rendering
- Given `packages/scripts/src`, when si cerca `@app/` negli import, then non c'è nessun risultato e il gate diventa rosso se se ne aggiunge uno
- Given il repo, when girano test, lint e check-types, then sono verdi e `git status` non mostra file generati cambiati

## Implementation Notes

- Tipi del contratto in `src/core/contract.ts`; l'asse `option` si chiama `ContractAxis` (`Axis` è già di `geometry.ts`). `ComponentModel` porta gli assi di rendering del contratto, così `renderStories` non cambia firma.
- Il loader risolve da sé la voce `"."` di `exports` (condizioni `import`/`node`/`default`): `require.resolve` rifiuterebbe un pacchetto solo ESM.
- `group_variants` ora legge la configurazione (le serve il pacchetto).
- Controllo manuale su `badge` non completabile il 2026-12-07: il file Penpot aperto contiene solo `StatusPill`.

## Plan Change Log

## Review Triage Log

Passo 1 (2026-12-07, lente `quick`): high 0, medium 0, low 2, false 0, maybe-false 0.

| Rilievo | Verdetto | Esito | Evidenza |
|---|---|---|---|
| Il test «non usa percorsi» include `group_variants`, che ora legge il campo `pds` | low | patch | passava solo per i registri iniettati da `connect()`: riga tolta e caso senza seam in `contracts.test.ts` |
| `source_plan` assoluto nella voce nuova di `deferred-work.md` | low | patch | le altre voci usano percorsi relativi: riga corretta |

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts test` -- verde
- `pnpm check-types && pnpm lint` -- verde

**Manual checks:**
- `/mcp` → `pds` → reconnect, poi `verify_component` su `badge`
