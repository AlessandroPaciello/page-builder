---
title: 'Estrazione componenti e schema delle ricette'
type: 'feature'
ticket: 2
created: '2026-09-06'
status: 'done'
baseline_revision: '1fab32f0119fa002398d468e3c0a5d954af25e6e'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 3
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Il giudizio su varianti, headless e a11y deve essere congelato in un artefatto rivedibile invece che disperso nel codice (FR2, AD-11).

**Approach:** Estrarre un singolo componente da Penpot (Badge) in una fixture di soli fatti e scrivere una ricetta di giudizio, validata contro schema Zod e vocabolario dei token dello Stadio 1.

## Boundaries & Constraints

**Always:**
- Confine assoluto (`penpot-pipeline.md`): fixture = ciò che si legge da Penpot senza sapere cosa sia React (shape, assi/celle, hex/radius letterali, CSS raw); ricetta = ciò che richiede React e accessibilità (dominio, headless, classi comuni, elemento HTML, ARIA).
- Riusare `varSuffix`, `varName`, `TYPE_NAMESPACE` di `theme-generator.ts`, senza reimplementare la derivazione nome.
- Binding token senza `shape.tokens` solo per corrispondenza di valore esatto; un hex senza corrispondenza è uno stop esplicito che nomina shape e hex.
- `borderWidth` e `opacity` sono CSS-only (nessuna utility v4, decisione Story 2.1): uso solo via `var(--border-width-...)`/`var(--opacity-...)` inline.
- Client MCP nello stile di `penpot-reader.ts`: timeout 15s, validazione envelope che nomina il campo, `close()` che non maschera l'errore primario.
- Test offline e deterministici; il MCP live serve solo all'estrazione one-shot di Badge.

**Never:**
- Estrazione o validazione in CI, in build o in `turbo.json` (il wiring CI di `validate:recipe` è Story 2.3).
- Estrarre Input o Accordion (Story 2.3).
- Marker `@generated` su fixture/ricetta: sono artefatti committati e di giudizio.
- Toccare `packages/domain`, `packages/api`, `packages/auth`, `packages/db`, `packages/env`, `apps/web`, `packages/tokens/`, o modificare i file di Stage 1 se non per importarne gli export.
- Riorganizzare Story 2.1 secondo la Structural Seed.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Estrazione | `extract:component -- Badge`, MCP live | `src/recipes/badge.fixture.json` | componente non trovato, non variant, envelope malformato, timeout: errore esplicito |
| Hex senza binding esplicito | `shape.tokens` vuoto, hex presente nel catalogo | binding per valore esatto | hex assente: stop che nomina shape e hex |
| Valore literal | `bg-[#3b82f6]`, `p-[7px]` | validazione fallita sempre | classe nominata |
| Tipo CSS-only come classe | `border-w-mis-1`, `opacity-mis-50` | validazione fallita | classe nominata |
| Classe strutturale | `flex` in whitelist | accettata senza essere nel vocabolario | No error expected |

</frozen-after-approval>

## Code Map

- `packages/scripts/src/` -- file nuovi piatti (come Story 2.1, deviando dalla seed `scripts/{penpot,recipes,render,gates}/`): `recipe-schema.ts`, `token-vocabulary.ts`, `validate-recipe.ts`, `component-reader.ts`, `mcp-client.ts`, `extract-component.ts` e relativi `*.test.ts`
- `packages/scripts/src/recipes/` -- sola sottocartella, di dati: `badge.fixture.json`, `badge.recipe.json`
- `packages/scripts/src/theme-generator.ts` -- export `varSuffix`/`varName`/`TYPE_NAMESPACE` ("Riusata da Story 2.2/2.3"), hash `sha256(...).slice(0,12)`
- `packages/scripts/src/penpot-reader.ts` -- precedente di stile del client MCP
- `packages/scripts/src/__fixtures__/penpot-catalog.json` -- catalogo Stadio 1
- `pnpm-workspace.yaml` -- `zod: ^4.4.3` già in catalog (usato da `api`/`auth`/`db`/`env`)
- `_bmad-output/initiative-page-builder/archive-v6/epics.md` -- "Story 2.2" (AC originali) e "Story 2.3" (progressione Badge→Input→Accordion)
- `_bmad-output/initiative-page-builder/spec-page-builder/penpot-pipeline.md` -- Stadio 2, confine fixture/ricetta, gate di verifica
- `_bmad-output/initiative-page-builder/spec-page-builder/design-system.md` -- domini `ui/domains` (Badge → Data Display); senza headless scritti a mano: Table, Carousel
- `_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md` -- AD-11 (comportamento accessibile mai disegnabile in Penpot), Structural Seed
- `_bmad-output/initiative-page-builder/tickets/epic-design-system-token-e-componenti-da-penpot/tickets/story-pipeline-token-penpot-codice-plan.md` -- Review Triage Log: decisione `borderWidth`/`opacity`, defer sui test del reader
- `_bmad-output/initiative-page-builder/deferred-work.md` -- stessa voce deferred di Story 2.1

## Tasks & Acceptance

**Execution:**
- [x] `packages/scripts/src/recipe-schema.ts` -- `FixtureSchema` (`componentName`, `penpotComponentId`, `variantAxes {name, values}[]`, `cells {variantProps|null, penpotComponentId, shapeStructure, tokenBindings, rawCss}[]`) e `RecipeSchema` (`componentName`, `domain` fra `data-display|inputs|feedback|layout|navigation|overlays`, `headless {package, parts}|null`, `cva {base, variants, defaultVariants}`, `a11y {role, ariaAttributes, focusVisible, stateConveyedByTextAndColor}`, provenienza `penpotComponentId` + `fixtureHash` riusata) -- artefatti validabili
- [x] `packages/scripts/src/token-vocabulary.ts` -- `buildTokenVocabulary(catalog)` con prefissi per tipo (`color`→`bg/text/border/ring/fill/stroke`; `spacing`→`p*/m*/gap/inset`; `borderRadius`→`rounded`; `fontSizes`→`text`; `fontWeights`, `fontFamilies`→`font`; `letterSpacing`→`tracking`; `shadow`→`shadow`); `validateClassesAgainstVocabulary()` con rigetto dei valori arbitrari `/\[.+\]/` e whitelist strutturale esplicita e minimale -- gate AC 2
- [x] `packages/scripts/src/validate-recipe.ts` -- `validateRecipe()` pura: schema + classi `cva` (base e varianti) -- riuso futuro in CI
- [x] `packages/scripts/src/extract-component.ts` -- CLI `extract:component -- <Nome>` (sempre live) e `validate:recipe -- <Nome>` (offline sui file committati) -- trigger manuali
- [x] `packages/scripts/src/component-reader.ts` -- via `execute_code`: `VariantContainer` per nome (`penpotUtils.findShape`, `isVariantContainer()`), `variants.properties`, `variants.variantComponents()` (`variantProps`, `variantError`), `shapeStructure`, `penpot.generateStyle([board], {type:"css", withChildren:true})`, `fills`/`strokes`/`borderRadius`, binding per valore -- soli fatti, nessun giudizio
- [x] `packages/scripts/src/recipes/badge.fixture.json` -- estrazione live di Badge -- componente di riferimento, il più semplice
- [x] `packages/scripts/src/recipes/badge.recipe.json` -- scritta a mano: `data-display`, `headless: null`, `cva` con sole classi del vocabolario, `a11y` minimale (il lifecycle è di `LifecycleBadge`, Epic 3); `validate:recipe` verde correggendo la ricetta, non il validatore -- giudizio committato
- [x] `packages/scripts/src/{recipe-schema,token-vocabulary,validate-recipe,component-reader}.test.ts` -- casi validi/invalidi, esempi letterali dell'AC 2, ricetta Badge reale, transport mockato (envelope malformato, non trovato, container assente, timeout) -- chiude il defer di Story 2.1 per la parte component-reader
- [x] `packages/scripts/package.json` -- `zod: "catalog:"`, script `extract:component`/`validate:recipe`; non-regressione repo -- wiring
- [x] `packages/scripts/README.md`, `deferred-work.md` -- estrazione, `src/recipes/`, validazione, confine; Input/Accordion a Story 2.3; pattern hex-match finché il design non applica `shape.applyToken` -- documentazione

**Acceptance Criteria:**
- Given un componente con le sue varianti su Penpot, when ne chiedo l'estrazione (per-componente e su richiesta, mai in CI né in build), then sono prodotti e committati `<comp>.fixture.json` (shape, assi e celle, token binding, CSS raw) e `<comp>.recipe.json` (dominio, headless, modello CVA, requisiti a11y)
- Given una ricetta, when è validata contro lo schema e il vocabolario token dello Stadio 1, then una classe con valore literal (`bg-[#3b82f6]`, `p-[7px]`) fa fallire la validazione
- Given fixture e ricetta, when le confronto, then il confine è rispettato: nella fixture solo ciò che si legge da Penpot senza sapere cosa sia React, nella ricetta ciò che richiede React e accessibilità

## Implementation Notes

- Modello: `opencode-go/glm-5.3-flash` (Amelia, dev-story). MCP live (`http://127.0.0.1:4401/mcp`, container `penpot-penpot-mcp-1`) solo per estrazione e sonde.
- Sonda in creazione story: `Badge / Default` (pagina Docs), assi `Color` (Indigo/Gray/Green/Red) × `Style` (solid/soft/outline) = 11 celle + 1 Default, board con figlio `label`; `shape.tokens` vuoto, hex identici ai token (`#ba1a1a` = `color.feedback.error`, `#ffdad6` = `color.feedback.error.container`, `#006c49` = `color.mis.primary`/`accent.9`, radius `9999` = `radix.radius.full`/`mis.radius.mis.full`). Presenti anche `Input / Legacy`, `Accordion / Item`, `Accordion / Default`.
- Le board figlie non espongono `variantProps`: la mappa cella↔board passa da `variantComponents()` + `shapeStructure(board,1).componentInstance.componentId`.
- Binding per valore esatto (hex case-insensitive, radius con riferimenti `{...}` risolti), con preferenza deterministica per i token semantici (`color.mis.*`, `color.feedback.*`, `radius.mis.*`) sugli alias di scala.
- Stop-signal scattato davvero: Red/soft usava `#ffb4ab`, assente da ogni set (committato e live). Su autorizzazione di Alessandro ("fai tu le modifiche") corretto su Penpot a `#ffdad6` via `execute_code` (`penpot.openPage` + setter `shape.fills`; `applyToken` headless non persiste), editor ripristinato su "Primitive", re-estrazione 12/12 celle bindate.
- Board Default (`variantProps: null`) tenuta come riga della fixture. `variantAxes` senza `.min(1)` (componente a cella unica legittimo); asse con `values` vuota rifiutato. Assi estratti: Color [Red,Green,Gray,Indigo] × Style [outline,soft,solid].
- `export` aggiunto a `fixtureHash` e `TYPE_NAMESPACE` in `theme-generator.ts`: unica modifica allo Stage 1, richiesta dalle task.
- `borderWidth`/`opacity` → lista prefissi vuota. Regola valore-arbitrario valutata prima dell'appartenenza al set (test dedicato). Whitelist: 5 classi + `border` (larghezza fissa Tailwind), commentata.
- `extract` e `validate` condividono l'entry; `validate` controlla anche la provenienza (`componentName`/`penpotComponentId`/`fixtureHash`, mismatch = drift). `parseArgs` filtra il `--` inoltrato da pnpm. `extract` usa il catalogo committato, non live, per binding deterministico.
- `mcp-client.ts` aggiunto come modulo condiviso (`withTimeout`, validazione envelope). Primo hang del CLI su socket SSE risolto con `close()` in `finally` + exit esplicito.
- Ricetta: matrice Color×Style su un unico asse `colorStyle` (12 chiavi composte) perché lo schema non ha `compoundVariants`; Green e Indigo condividono i token in Penpot; `indigo-solid` coperta dalla Default; `a11y` con role null e zero ARIA.
- Chiusura implementazione: 74 test offline (schema 13, vocabolario 12, validator 7, reader 11); `validate:recipe -- Badge` verde; `install`/`check-types`/`lint`/`test`/`build` verdi (14 build, 9 check-types, 5 test/lint).
- `deferred-work.md`: chiusa la voce reader per component-reader; registrati Input/Accordion, hex-match, mappa cella↔board; precisata la voce "API read-only" (mutazioni shape a pagina attiva funzionano, i token no).
- File nuovi: i 10 `.ts` in `packages/scripts/src/` (moduli e test) e i due JSON in `recipes/`. Modificati: `theme-generator.ts`, `packages/scripts/package.json`, `README.md`, `pnpm-lock.yaml`, `deferred-work.md`, `archive-v6/sprint-status.yaml`, questo plan. Dalla review (Round 4): `extract-component.test.ts`, `mcp-client.test.ts`.

## Plan Change Log

- 2026-09-06 — Story creata via create-story (epics, Architecture Spine, companion, story 2.1, stato repo, sonda MCP live su Badge). Status → ready-for-dev.
- 2026-09-06 — Implementazione completa (dev-story, Task 1–8), con i due incidenti (`#ffb4ab`, hang del CLI) risolti; gate repo verdi. Status → review.

## Review Triage Log

Round 1 (2026-09-06; Blind Hunter + Edge Case Hunter + Acceptance Auditor; commit `efdea90` vs baseline `1fab32f`, 19 file, +2244/-10). Auditor: PASS su 3 AC e Task 1–8, vincoli hard rispettati, hash di provenienza ricalcolato a mano. 8 patch, 2 defer.

- [Review][Patch] Cella `matched: false` scartata in silenzio [component-reader.ts:170-205] — sempre inclusa con `variantProps: null`; test aggiunto.
- [Review][Patch] `withTimeout`: reject tardivo non gestito [mcp-client.ts:10-32] — `operation.catch(() => {})` in `finally`.
- [Review][Patch] `validate()`: TypeError grezzo su `recipe.json` null/array/primitivo [extract-component.ts:113-123] — guardia esplicita.
- [Review][Patch] `parseArgs` ignorava argomenti extra [extract-component.ts:51-63] — rifiutati.
- [Review][Patch] Codice morto nel matcher di fallback dello script Penpot [component-reader.ts:88] — rimossa la concatenazione.
- [Review][Patch] Fallback `?? facts.container.name` irraggiungibile [component-reader.ts:385] — asserzione non-null commentata (`noUncheckedIndexedAccess`).
- [Review][Patch] Stop-signal radius stampava `[object Object]` [component-reader.ts:313-319] — `JSON.stringify(value)`.
- [Review][Patch] `description` del package ferma a Stage 1 [scripts/package.json] — aggiornata a Stage 1+2.
- [Review][Defer] Nessuna verifica ricetta↔fixture su variant keys/`defaultVariants` (copertura 4×3 di `colorStyle` non testata) — fuori scope AC 2; candidato per il gate/renderer di Story 2.3.
- [Review][Defer] Nuovi import da `theme-generator.ts` ampliano la superficie del boundary-check fragile [scripts/check-boundaries.mjs] — preesistente, azione già aperta nella retro di Epic 1.

Esito R1: `test` 75/75, `check-types`, `lint`, `validate:recipe -- Badge` verdi.

Round 2 (diff non committato delle patch R1). Auditor: 7/8 corrette, 1 incompleta. Il Blind Hunter nota che il fix `matched:false` apre un percorso non testato verso `deriveBindings`. 5 patch.

- [Review][Patch] Il guard di `validate()` lasciava passare un array [extract-component.ts:107-109] — aggiunto `Array.isArray`.
- [Review][Patch] `withTimeout` perdeva la causa del reject tardivo [mcp-client.ts:10-38] — flag `timedOut`, `console.error` solo se ha vinto il timeout (niente doppio log).
- [Review][Patch] Test `matched: false` troppo debole [component-reader.test.ts] — asserisce `penpotComponentId`, `rawCss`, `tokenBindings` della Default.
- [Review][Patch] Stop-signal su board unmatched mai testato — test con colore fuori vocabolario.
- [Review][Patch] `bindColor` senza `JSON.stringify` [component-reader.ts:324] — allineato a `bindRadius`.
- [Review][False] Contraddizione AC 2 / Gate 4 nella story 2.3 — ambiguità già dichiarata nelle sue Dev Notes (poi corretta in R3).
- [Review][False] Defer duplicati fra plan e `deferred-work.md` — convenzione in uso.
- [Review][False] "Auto-certificazione" — osservazione di processo.
- [Review][False] `variantError` non-null con `matched` false — irraggiungibile per costruzione di `readComponentCode`.

Esito R2: `test` 76/76, `check-types`, `lint`, `validate:recipe -- Badge` verdi.

Round 3 (diff cumulativo R1+R2). Auditor: le 5 fix R2 corrette, nessuna regressione. 5 patch.

- [Review][Patch] `fixtureJson` senza la guardia esplicita di `recipeJson` (il messaggio non nominava il path) [extract-component.ts] — stessa guardia con `fixturePath`.
- [Review][Patch] Stringa d'uso CLI triplicata — `scriptNameFor(mode)`.
- [Review][Patch] Loop `checks` su un'unica tupla — `if`/`throw`.
- [Review][Patch] AC 2 della story 2.3 contraddetto dal suo Gate 4 [story-emitter-shadcn-deterministico-e-gate-ci-plan.md] — riformulato con la condizionalità.
- [Review][Patch] Story 2.3 e commento di `packages/ui/src/domains/index.ts` ("vuota fino alla Story 2.4") disallineati — segnalato come punto da verificare, con aggiornamento del commento nel Task 1 se confermato.
- [Review][False] `indigo-solid` "inventato" — i `tokenBindings` della Default (`color.mis.primary_light`/`primary_dark`) sono identici a `indigo-solid`/`green-solid`.
- [Review][False] Asimmetria fixtureJson/recipeJson come bug — `FixtureSchema.parse` fallisce già loud (allineata comunque, vedi sopra).
- [Review][False] Nome "unmatched" fuorviante — chiarito dal commento inline.
- [Review][False] CI verde "non provabile dal diff" — i reviewer hanno rieseguito la suite: 76/76.

Esito R3: `test` 76/76, `check-types`, `validate:recipe -- Badge` verdi; nessun decision-needed né nuovo defer.

Round 4 (commit `73402ef` + `f1e1d11`). Auditor: fix R3, AC e Task 1–8 confermati. 6 patch.

- [Review][Patch] `extract-component.ts` eseguiva `main()` al semplice import (`process.exit` nei test), mai visto perché le verifiche erano manuali — guardia `isDirectInvocation`, `parseArgs` esportata, nuovo `extract-component.test.ts` (7 casi).
- [Review][Patch] Ramo `timedOut` di `withTimeout` senza test — nuovo `mcp-client.test.ts` (4 casi).
- [Review][Patch] Più di una board `matched:false` senza test — test con 2 orfane, errore nomina entrambi gli id.
- [Review][Patch] Alternativa regex irraggiungibile nel test stop-signal R2 — semplificata.
- [Review][Patch] `sprint-status.yaml` e `epic-1-retro-2026-09-06.md` attribuivano il fix alias shadcn alla Story 2.4 — puntati alla 2.3 con nota datata.
- [Review][Patch] `baseline_commit` della story 2.3 su `efdea90` — aggiornato a `73402ef`.
- [Review][False] Log diagnostico di `withTimeout` perso con `process.exit()` — l'attach del `.catch` evita comunque `unhandledRejection`; solo commento chiarito.
- [Review][Reject] Nessun identity-check su quale board resti unmatched — limite preesistente, fuori scope della remediation.

Esito R4: `test` 88/88 (+12), `check-types`, `lint`, `validate:recipe -- Badge` (invocazione diretta invariata) verdi.

## Verification

**Commands:**
- `pnpm --filter @penpot-ds/scripts extract:component -- Badge` -- expected: `badge.fixture.json` estratta (MCP live, solo manuale)
- `pnpm --filter @penpot-ds/scripts validate:recipe -- Badge` -- expected: VALIDA, provenienza inclusa
- `pnpm install && pnpm check-types && pnpm lint && pnpm test && pnpm build` -- expected: verdi a livello repo
