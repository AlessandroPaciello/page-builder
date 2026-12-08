---
title: 'Package dei contratti (Badge, Input, Accordion)'
type: 'feature'
ticket: '3'
created: '2026-09-12'
status: 'done'
baseline_revision: 'b41c951'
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

**Problem:** Il vocabolario delle props deve appartenere al page builder e non alla libreria generata (AD-5, AD-11): le pagine salvate (jsonb Puck, AD-6) memorizzano i valori delle props, quindi se il vocabolario seguisse la libreria, cambiarla romperebbe tutte le pagine. È il correct-course del 2026-09-12 (scope Major, approvato): il contratto (assi, valori, tipo d'asse, parti) è del page builder, Penpot possiede solo valori e aspetto.

**Approach:** Un package `@app/contracts` con i contratti dei primi tre componenti (Badge, Input, AccordionItem), il tipo "definizione di sezione" (con Accordion Root), il classifier structure/content, `schemaVersion` e un lint di confine bloccante con test propri. È la porta dell'esagono per Epic 2 e 3: le API si progettano per i consumer, senza implementarne nessuno.

## Boundaries & Constraints

**Always:**
- Tipi d'asse dichiarati nel contratto, mai in Penpot.
- Gli stati di Input (`focus`/`error`/`disabled`) cambiano lo stile in Penpot ma in codice sono pseudo-classi/attributi; `closed`/`open` di AccordionItem è comportamento Radix (`data-state`): nessuna prop.
- Composizione ≠ ricetta: più item sono una definizione di sezione (dati). Il vecchio criterio "ricetta Accordion come albero annidato" è superato.
- Sezioni rigide per default: struttura bloccata, contenuto modificabile, aperte solo negli slot (`allow` + `max`). `max` è autoritativo nel core (Puck 0.22 non ha `max` nativo; in editor si usa `resolvePermissions`); qui solo forma dei dati e validazione statica.
- Scope `@app/*`, non `@penpot-ds/*`. Un solo punto elenca i contratti. Test offline e deterministici (niente rete, Penpot, orologio).
- Nessun asse o campo oltre la tabella dei contratti: ogni aggiunta è un cambio esplicito con bump di `schemaVersion`; se sembra necessaria, fermarsi e segnalarla come decision-needed.

**Never:**
- Non toccare `packages/scripts` (`recipe-schema.ts`, `badge.fixture.json`, `badge.recipe.json`: li sostituisce la 2.5), `packages/ui`, `tokens`, `domain`, `api`, `auth`, `db`, `env`, `apps/web`, `turbo.json`, `.github/workflows/ci.yml`; nessun package esistente dipende da `@app/contracts` in questa story.
- Non creare `packages/puck-components` né installare `@puckeditor/core`.
- Non leggere né scrivere Penpot (i valori sono già verificati; la scrittura è della 2.4).
- Nessuna classe Tailwind, nome di token o componente shadcn/Radix in `src/` (`destructive` è un valore d'asse, non un token).
- Nessun contratto per Box/Flex/Grid/Columns (3.2) né altri componenti (2.7). Il criterio di stop meccanico (parte annidata con assi) è della 2.5.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Contratto incoerente | nome non kebab-case, `version` non intero ≥1, asse/valore/parte duplicati, `default` fuori `values`, field omonimo di un asse `option` | `defineContract` fallisce a module load | messaggio che nomina contratto e campo |
| Props valide | `{ variant: "destructive", size: "sm", label: "Nuovo" }`; `{ label: "x" }` | accettate; default `variant: "default"`, `size: "md"` | `variant: "outline"` rifiutato |
| Campo ignoto / `id` | prop non dichiarata | preservata da `propsSchema`, classificata `content` | fail-safe |
| Componente ignoto o asse `state`/`behavior` come prop | `classifyField` | `content` | fail-safe |
| Sezione non valida | componente ignoto, props non valide, id duplicati, `allow` inesistente, figlio fuori `allow` o oltre `max`, `slot` senza SlotDef | `{ valid: false; errors }` | errori che nominano sezione/nodo/slot, nessun `throw` |

</frozen-after-approval>

## Code Map

Package nuovo `packages/contracts/` (`@app/contracts`, AD-5/6/11):
- `package.json`, `tsconfig.json`, `README.md`
- `scripts/check-boundaries.mjs` -- gate allowlist (`src` + `package.json`), funzione esportata; `check-boundaries.d.mts` tipi per il test
- `src/index.ts` -- barrel
- `src/contract.ts` -- `AxisType`, `FieldKind`, `Axis`, `FieldDef`, `ComponentContract`, `defineContract`, `propsSchema`, `contractId`
- `src/section.ts` -- `SectionDefinitionSchema`, `validateSectionDefinition`
- `src/classifier.ts` -- `classifyField` fail-safe
- `src/schema-version.ts` -- `SCHEMA_VERSION = 1`
- `src/registry.ts` -- `COMPONENT_CONTRACTS`, `SECTION_DEFINITIONS`
- `src/components/{badge,input,accordion-item}.ts`, `src/sections/accordion.ts`
- `tests/{contract,components,classifier,section,schema-version,check-boundaries}.test.ts`, `tests/contracts.fingerprint.json` (append-only)

Fuori dal package: `pnpm-lock.yaml`, `_bmad-output/initiative-page-builder/deferred-work.md`, `archive-v6/sprint-status.yaml`.

Riferimenti usati: `packages/domain/scripts/check-boundaries.mjs` (modello del gate: `stripComments`, fail-closed), `packages/domain/package.json`, `packages/scripts/tsconfig.json`, `pnpm-workspace.yaml`, `packages/scripts/src/extract-component.ts` (guardia `isDirectInvocation`), `theme-generator.ts`/`validate-recipe.ts` (stile fail-loud).

Fonti: `archive-v6/epics.md` (Story 2.3 e consumer 2.4-2.6, 3.2-3.4, 4.3); `architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md` (AD-3/5/6/11, Consistency Conventions, Structural Seed); `spec-page-builder/{SPEC.md,penpot-pipeline.md,design-system.md}`; `archive-v6/sprint-change-proposal-2026-09-12.md` §4.2, §4.6; `_bmad-output/forge/penpot-shadcn-e-esagono-puck/.memlog.md`; `ux-page-builder-2026-07-26/EXPERIENCE.md:65`; piano della Story 2.2 (Review Round 4); MCP Penpot, file "Nuovo File 4", sola lettura del 2026-09-12 (plugin data `badge@1`/`input@1`/`accordion-item@1`).

## Tasks & Acceptance

**Execution:**
- [x] `packages/contracts/package.json` -- `@app/contracts`, privato, `0.0.0`, ESM, export da sorgente `./src/index.ts` senza build; script `check-types` (`tsc --noEmit`), `lint` (`node ./scripts/check-boundaries.mjs`), `test` (`vitest run`); `dependencies` solo `zod`, `devDependencies` `@app/config`, `typescript`, `vitest` (`@types/node` solo se i test lo richiedono), tutto `catalog:`/`workspace:*` -- stesso schema di `@app/domain`
- [x] `packages/contracts/tsconfig.json` -- estende `@app/config/tsconfig.base.json`, include `src` e `tests`, senza `composite`/`outDir`/`declaration*` -- quelli di `domain` sono cargo-cult segnalato in `deferred-work.md`
- [x] `pnpm-lock.yaml` -- `pnpm install`; `turbo.json` e CI non toccati -- il glob `packages/*` e gli script del package bastano
- [x] `src/contract.ts` -- tipi e helper agnostici; `defineContract` (literal preservati, fail a module load, parti come lista piatta), `propsSchema` (asse `option` → `z.enum().default()` e `structure` d'ufficio; `state`/`behavior` nessuna prop; `z.looseObject`), `contractId` → `badge@1` -- formato del plugin data Penpot usato da 2.4/2.5
- [x] `src/components/*.ts`, `src/registry.ts` -- i tre contratti della tabella in Design Notes e `COMPONENT_CONTRACTS` -- unico elenco letto da classifier, fingerprint e test
- [x] `src/section.ts` -- `SectionDefinitionSchema` e `validateSectionDefinition(def, contracts = COMPONENT_CONTRACTS)` pura -- forma minima, la 3.4 la estenderà
- [x] `src/sections/accordion.ts` -- Accordion Root (`accordion`, v1, field `type` `single`|`multiple` default `single` structure, slot `items` `allow: ["accordion-item"]` senza `max`, due item segnaposto), in `SECTION_DEFINITIONS` -- albero di dati, non contratto né ricetta, senza contratto finto nel registry
- [x] `src/classifier.ts`, `src/schema-version.ts`, `src/index.ts` -- `classifyField(blockName, fieldName)` (prima contratti, poi sezioni; il `kind` vive in `FieldDef`), `SCHEMA_VERSION = 1`, barrel -- un campo non può esistere senza classificazione
- [x] `tests/schema-version.test.ts`, `tests/contracts.fingerprint.json` -- sha256 di un JSON canonico (nome, versione, assi, parti, fields con `kind` e `z.toJSONSchema`) confrontato con la voce del `SCHEMA_VERSION` corrente; voci append-only; calcolo in `tests/` perché `node:crypto` non entra in `src/` -- guardia meccanica del bump (AD-6)
- [x] `scripts/check-boundaries.mjs` + `.d.mts` -- gate allowlist: in `src/` solo `zod`/`zod/…` e relativi che restano in `src/` (vietati anche `node:*`); coperte `import`/`import type`/multi-riga, `export … from`, `import "x"`, `import()`, `require()`, specifier non letterale rosso; `package.json` con `dependencies` ⊆ `{zod}`, `peerDependencies`/`optionalDependencies` vuote, `devDependencies` ⊆ `{@app/config, typescript, vitest, @types/node}`; zero file, errori di lettura o commento non chiuso = rosso; `checkBoundaries({ packageRoot })` pura, CLI solo a invocazione diretta, messaggi `file:riga` -- la retro Epic 1 mostra denylist aggirabili e senza test
- [x] `tests/check-boundaries.test.ts` -- prova rosso/verde su tmpdir (verde: package pulito e package reale; rosso: `react`, `@puckeditor/core`, `@radix-ui/react-accordion` multi-riga, `@penpot-ds/ui`, `import()` letterale e non, `require`, `node:fs`, relativo fuori `src/`, `react` in `dependencies`, `peerDependencies`, `src/` vuota/assente; non-violazioni: `react` in commento e in literal non di import) -- AC sul lint
- [x] `tests/{contract,components,classifier,section}.test.ts` -- casi della I/O Matrix, assi/parti/default con asserzioni esplicite (non snapshot), `kind` iterato sul registry, `propsSchema` di input/accordion-item senza chiave `state`, `contractId` dei tre -- copertura offline
- [x] `packages/contracts/README.md` -- ownership, regola zero dipendenze UI col lint, tipi d'asse e instradamento a valle, come aggiungere un contratto, formato `nome@versione` -- documentazione
- [x] `deferred-work.md` -- sezione "Deferred from: dev-story of 2-3-package-dei-contratti" solo per rinvii reali; l'action item Epic 1 resta open per i check di `domain`, `api`, `ui`, `scripts`, `tokens` -- scope

**Acceptance Criteria:**
- Given il monorepo, when creo `packages/contracts` con schemi Zod delle props, tipi di asse (`option`/`state`/`behavior`), parti e classifier structure/content per Badge, Input e AccordionItem, e il tipo "definizione di sezione" (con cui si modella Accordion Root, albero di AccordionItem), then il package compila e i test passano
- Given il package, when gira `pnpm lint` (quindi la CI), then un lint bloccante verifica che non abbia dipendenze da React/Puck/UI, con prova rosso/verde propria in test automatici e non con un canary manuale
- Given i contratti, when li interrogo, then `schemaVersion` è esportata, ogni campo di ogni contratto è classificato `structure` o `content`, e un campo o componente ignoto risulta `content`

## Implementation Notes

- Agente: Claude Opus 5 (`claude-opus-5`), workflow bmad-dev-story. Branch `story/2.3-package-dei-contratti`, commit `feat(contracts)[bmad:2.3]: …`.
- Accordion Root, approccio (a): `root` è il nodo sezione, con `component` uguale al `name` della sezione (`accordion`); le sue props si validano contro i `fields` della sezione. Vincolo verificato da `validateSectionDefinition`: il nome di una sezione non può coincidere con quello di un contratto. Documentato in `src/section.ts`.
- `validateSectionDefinition` segnala anche radice con `component` diverso dal nome della sezione e figli di default su un nodo senza `slot`.
- Contratti allineati alla tabella, nessun decision-needed in sviluppo.
- `classifyField` restituisce `content` anche per le chiavi di `Object.prototype` (`constructor`, `__proto__`).
- Fingerprint alla consegna `{"1": "fa4b4dda…"}` (poi riscritto in review); il test ha mostrato il rosso sul segnaposto prima di registrare l'hash.
- Gate: rispetto a `domain`, `stripComments` produce una seconda vista con i literal svuotati per trovare `require` come valore, escape `\u`, `eval`, `Function(`. `const label = "react"` è verde; limite fail-closed documentato e testato: una stringa che contiene `from 'react'` è rossa.
- Verifica manuale del CLI: `import "react";` in `src/schema-version.ts` → `pnpm --filter @app/contracts lint` esce 1 (`src/schema-version.ts:7 — import di "react" fuori allowlist`); ripristinato, verde (10 file).
- 86 test in 6 file alla consegna. `check-types`, `lint`, `build` verdi; `pnpm test` verde con `pnpm db:start` (poi `db:stop`). Senza DB le integrazioni di `@app/db` e `@app/auth` falliscono con "Can't reach database server at 127.0.0.1:5432": ambiente preesistente.
- Sorprese: con Node 20.18.2 il postinstall di `packages/db` fallisce (`ERR_REQUIRE_ESM`), comandi rilanciati con Node 22.23.1 (`.node-version`); in Zod 4 `z.array().nonempty()` è `string[]`, quindi `SlotDef.allow` usa `z.tuple([z.string()], z.string())`; con `noUncheckedIndexedAccess` il classifier legge il registry con record tipizzati e helper `own()` (`Object.hasOwn`), senza cast; nel test del gate "package.json assente" `undefined` attivava il default, ora `null` (bug del test).
- File: tutti i file di `packages/contracts/` in Code Map (nuovi); modificati `pnpm-lock.yaml`, `deferred-work.md`, `sprint-status.yaml` e questo piano.

## Plan Change Log

- 2026-09-12 — Story creata via create-story dopo il correct-course 2026-09-12 (analizzati epics 2-4, spine AD-3/5/6/11, companion, forge e memlog, story 2.2, file 2.6 superato, deferred-work, retro Epic 1, check di confine; assi e parti verificati in sola lettura via MCP). Status → ready-for-dev.
- 2026-09-12 — dev-story: creato `@app/contracts` (`badge@1`/`input@1`/`accordion-item@1`, Accordion Root approccio a, classifier fail-safe, fingerprint append-only, gate allowlist; 86 test). Status → review.
- 2026-09-12 — code-review: vedi Review Triage Log. 110 test verdi; `check-types`/`lint`/`test` verdi a livello repo (Node 22). Status → done.

## Review Triage Log

Round unico del 2026-09-12 (bmad-code-review, 3 layer paralleli): 4 decision-needed risolti da Alessandro, 12 patch applicate, 1 defer, 10 scartati (non elencati).

- [Review][Decision] Field omonimo di un asse `state`/`behavior` con `kind: "structure"` violava il fail-safe (latente, codificato come atteso dal test) [src/contract.ts:82-86, src/classifier.ts:23-24, tests/contract.test.ts:54] — risolto: collisione field/asse vietata per qualsiasi tipo d'asse.
- [Review][Decision] `defineContract` non validava nomi di parti/assi né istanze degli schemi (parti vuote o con spazi, `schema` non-Zod, field `__proto__` perso) [src/contract.ts:64-106] — risolto: nomi di assi/parti/field validati, `__proto__` rifiutato, `schema` deve essere `z.ZodType`.
- [Review][Decision] Tre versioni (`contract.version`, `SectionDefinition.version`, `SCHEMA_VERSION`) senza procedura nel README [README.md] — risolto: regola di bump delle due versioni nel README.
- [Review][Decision] Fingerprint includeva `root` e `slots`, più restrittivo dello spec e non dichiarato [tests/schema-version.test.ts:57-63] — risolto: allineato allo spec; hash della voce "1" riscritto perché `SCHEMA_VERSION` 1 non è mai stata rilasciata.
- [Review][Patch] Template literal interpolato in `from` eludeva la scansione (fail-open) [scripts/check-boundaries.mjs:54,184-190] — ora rosso.
- [Review][Patch] `zod/../react` attraversava l'allowlist del prefisso [check-boundaries.mjs:185] — traversata bloccata.
- [Review][Patch] `process.getBuiltinModule("node:fs")` eludeva il gate [check-boundaries.mjs:59-64] — aggiunto a `FORBIDDEN_CODE`.
- [Review][Patch] Alias npm (`zod: "npm:react@19"`) e `overrides`/`resolutions`/`pnpm.overrides` aggiravano l'allowlist [check-boundaries.mjs:47-51,210-233] — alias npm/URL e sezioni rifiutati.
- [Review][Patch] File in `src/` con estensione sconosciuta o maiuscola ignorati [check-boundaries.mjs:45,164-168] — ora scan error.
- [Review][Patch] `eval`/`Function`/`require` dentro `${…}` invisibili [check-boundaries.mjs:108-127] — interpolazioni ispezionate come codice.
- [Review][Patch] Regex literal desincronizzava `stripComments` (apici, `\u`) [check-boundaries.mjs:72-134] — falsi positivi fail-closed documentati e testati.
- [Review][Patch] Altri falsi positivi non documentati (`meta.from = "penpot"`, `{ ["from"]: "x" }`, `obj.require("x")`, import attributes) [check-boundaries.mjs:54-57,279-284] — documentati e testati.
- [Review][Patch] Assertion debole sul messaggio del nome non kebab-case (`/demo|DemoChip.*name/i`) [tests/contract.test.ts:25] — applicata.
- [Review][Patch] Nessun test che validasse tutte le `SECTION_DEFINITIONS` [tests/section.test.ts] — aggiunto test sul registry.
- [Review][Patch] `visit()` senza cap di profondità, `RangeError` su alberi patologici [src/section.ts:117-159] — cap a 100.
- [Review][Patch] `z.object` non strict: typo (`maxx`, `alow`) rimossi in silenzio [src/section.ts:55-77] — `strictObject`.
- [Review][Defer] Fingerprint fragile: `z.toJSONSchema` lancia su transform/refinement e non è garantito stabile tra minor di zod [tests/schema-version.test.ts:37-41] — deferred, pre-existing.

## Design Notes

| Contratto | Assi | Parti | Fields (`z.string()`, content) |
|---|---|---|---|
| `badge@1` | `variant` option `default`/`secondary`/`destructive` (def. `default`); `size` option `sm`/`md` (def. `md`) | `root`, `label` | `label` |
| `input@1` | `state` state `default`/`focus`/`error`/`disabled` (def. `default`) | `root`, `placeholder` | `placeholder` |
| `accordion-item@1` | `state` behavior `closed`/`open` (def. `closed`) | `root`, `trigger`, `label`, `chevron`, `content`, `body`, `divider` | `label`, `body` |

- Parti piatte anche se in Penpot `label`/`chevron` stanno in `trigger` e `body` in `content`: è layout. La geometria del `chevron` la ignorerà la ricetta (2.5).
- `z.looseObject`: Puck mette `id` in `props` e il payload deve fare round-trip lossless (AD-6/CAP-6); rifiutare i campi ignoti spetta al core (4.3).
- Forma di sezione: `{ name, version, fields, root: SectionNode, slots }`; `SectionNode { id stabile, component, props, slot?, children? }`; `SlotDef { id, allow, max? }`.
- Consumer: 2.4 un VariantContainer per contratto con `contractId()`; 2.5 valida fixture e ricetta; 2.6 instrada per `AxisType` (`option` → `cva`, `state` → `focus-visible:`/`aria-invalid:`/`disabled:`, `behavior` → `data-[state=…]:`); 3.2-3.4 campi Puck, `readOnly` e sezioni; 4.3 valida, classifica, sanitizza.
- Zod 4 (`4.4.3`): `z.looseObject`/`z.strictObject`, messaggio custom con `{ error }`, `z.toJSONSchema` nativo, niente `z.nativeEnum`. Niente `ignoreDeprecations` perché non c'è build.

## Verification

**Commands:**
- `pnpm install` -- expected: pulito (Node 22)
- `pnpm check-types`, `pnpm lint`, `pnpm test`, `pnpm build` -- expected: verdi a livello repo (`pnpm test` con `pnpm db:start`)
- `pnpm --filter @app/contracts lint` -- expected: exit 1 con `import "react"` in `src/`, verde senza
