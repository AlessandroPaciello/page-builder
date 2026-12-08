---
title: 'Skeleton del core di dominio esagonale'
type: 'feature'
ticket: 2
created: '2026-09-05'
status: 'done'
baseline_revision: 'e8391fb068b633e024ecd8bebddf579dcad7af4d'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md'
  - '{project-root}/_bmad-output/initiative-page-builder/tickets/epic-fondamenta-e-accesso/tickets/story-scaffolding-greenfield-del-workspace-plan.md'
  - '{project-root}/_bmad-output/initiative-page-builder/deferred-work.md'
  - '{project-root}/_bmad-output/initiative-page-builder/spec-page-builder/glossary.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Come sviluppatore voglio che la logica di dominio abbia una casa unica e resti estraibile (AD-1, AD-2).

**Approach:** Uno scheletro di `packages/domain` con port e casi d'uso, privo di dipendenze da React/HTTP.

## Boundaries & Constraints

**Always:**
- `packages/domain` è infrastruttura di dominio: nome `@app/domain` (`@penpot-ds/*` è riservato al design system).
- Port come interfacce/tipi puri; contratti minimi, perché conta la forma (core esagonale, dependency inversion, test senza framework) e non la copertura dei metodi.
- Replicare i pattern esistenti: `packages/api` per la struttura del package, `packages/ui/scripts/check-boundaries.mjs` per il lint di confine.
- Chiudere il deferred della review 1.1 (test runner, task `test`, CI); se la CI risultasse troppo ampia, dirlo esplicitamente invece di ometterla.

**Never:**
- Niente Prisma/DB (il modello dati è la Story 1.3), niente oRPC/HTTP (Story 1.5), niente adapter concreti dei port (Story 1.3, 5.4, 6.2/6.3).
- Non toccare `apps/web/**` né collegare il caso d'uso a una rotta.
- Nessuna firma definitiva anticipata per `Repository`/`CacheInvalidator`/`CommerceProvider`.
- In CI nessuno step non richiesto (deploy, coverage upload, matrix multi-OS).

</frozen-after-approval>

## Code Map

- `packages/domain/package.json`, `tsconfig.json` -- nuovo package `@app/domain`
- `packages/domain/src/index.ts` -- barrel di port e casi d'uso pubblici
- `packages/domain/src/ports/{repository,audit-writer,cache-invalidator,commerce-provider}.ts` -- port outbound
- `packages/domain/src/use-cases/create-note.ts` e `create-note.test.ts` -- caso d'uso di prova e test
- `packages/domain/scripts/check-boundaries.mjs` -- lint di confine bloccante
- `packages/ui/scripts/check-boundaries.mjs` -- precedente zero-dipendenze, già passato per due round di review adversariale (import multi-riga, `.mts`/`.cts`, path traversal)
- `packages/api/` -- riferimento per package TS puro
- `.github/workflows/ci.yml` -- nuovo (prima `.github/` aveva solo `CODEOWNERS` e `PULL_REQUEST_TEMPLATE.md`)
- `turbo.json`, `package.json` (root), `pnpm-lock.yaml`, `pnpm-workspace.yaml` -- task `test`, dipendenze e catalog

## Tasks & Acceptance

**Execution:**
- [x] `packages/domain/package.json` -- `@app/domain`, `"type": "module"`, `exports` a barrel `.`/`./*`, nessuna dipendenza da React/Next/oRPC/Prisma; già coperto dal glob `packages/*` -- casa unica del dominio
- [x] `packages/domain/tsconfig.json` -- estende `@app/config/tsconfig.base.json` come `packages/api` (`composite`, `declaration`, `declarationMap`, `sourceMap`, `outDir: "dist"`) -- nessuna seconda convenzione, anche se segnata come "cargo-cult" in deferred
- [x] `packages/domain/src/ports/repository.ts` -- port generico minimo `Repository<T, Id>` (`findById`/`save`) -- Page/PageVersion non hanno ancora uno schema
- [x] `packages/domain/src/ports/audit-writer.ts` -- `write(entry: { actor, action, entityType, entityId, timestamp, metadataDiff })`, senza blob di contenuto -- AD-8
- [x] `packages/domain/src/ports/cache-invalidator.ts` -- metodo tipo `invalidate(key: string)` -- AD-9, la Story 6.2 lo specializzerà
- [x] `packages/domain/src/ports/commerce-provider.ts` -- metodo tipo `getProduct(id): Promise<ProductRef>` con `ProductRef`/`Price { amount, currency }` -- AD-10, la Story 6.3 lo completerà
- [x] `packages/domain/src/use-cases/create-note.ts`, `src/index.ts` -- un solo caso d'uso reale (scrive via `Repository`, poi `AuditWriter`) con constructor injection -- dimostra la forma "caso d'uso + port + audit"
- [x] `packages/domain/src/use-cases/create-note.test.ts` -- test con doppi in-memory dei port, senza `react`, `next`, `@orpc/*`, `@app/db`, `@app/auth`, `@app/api` -- core testabile in isolamento
- [x] `packages/domain/package.json`, `turbo.json`, `package.json` -- `vitest` (versione corrente verificata), `"test": "vitest run"`, task turbo `test` (`dependsOn: ["^test"]`), script root `"test": "turbo run test"` -- primo test runner del repo
- [x] `.github/workflows/ci.yml` -- `pnpm install`, `check-types`, `lint`, `build`, `test` -- gate minimo
- [x] `packages/domain/scripts/check-boundaries.mjs`, `package.json` -- blocca import statici e `import()` dinamici (anche `.mts`/`.cts`) verso `apps/web` da `src/**`, per path relativo o nome pacchetto, scansionando il file senza commenti (non riga per riga); `"lint"` nel package; gate provato in rosso e in verde -- la direzione `web → domain` resta consentita

**Acceptance Criteria:**
- Given il monorepo scaffoldato (Story 1.1), when creo `packages/domain` con casi d'uso, port outbound (Repository, AuditWriter, CacheInvalidator, CommerceProvider) e un caso d'uso di prova, then il package compila e i suoi test girano senza importare React né moduli HTTP/Next
- Given la regola di lint/dipendenze, when `packages/domain` importa da `apps/web`, then il lint fallisce

## Implementation Notes

- Modello usato: Claude Sonnet 5 (bmad-dev-story).
- `pnpm test`: 1 file, 1 test, verde. `check-types`: verde su 7 package. `lint` e `build`: verdi, nessuna regressione su `web`/`@penpot-ds/ui`.
- Sorpresa: rimossi i suffissi `.ts` dagli import relativi (non consentiti da `verbatimModuleSyntax`/`moduleResolution: bundler` senza `allowImportingTsExtensions`), come in `packages/api`.
- Gate rosso/verde: import temporaneo `../../apps/web/lib/foo` in `src/ports/repository.ts` → EXIT 1; rimosso → EXIT 0.
- Versioni installate: `vitest@5.0.0`, `vite@8.2.2` (peer non opzionale di vitest, non previsto dalla story). Prima di allora `vitest` era nel lockfile solo come peer transitiva.
- CI su push a `main` e su ogni PR, con `pnpm install --frozen-lockfile`.
- Nessuna implementazione concreta dei port; `apps/web` non toccato.
- Ambiente (dalla Story 1.1): Node 22.23.1 via nvm, pnpm 10.33.0, TypeScript ~6.0.

## Plan Change Log

- 2026-09-05 — Story creata da bmad-create-story (epics.md, Architecture Spine, Story 1.1 e deferred-work.md).
- 2026-09-05 — Implementazione completa: package con port e caso d'uso, `vitest`, boundary check, CI; `install`/`check-types`/`test`/`lint`/`build` verdi. Status → review.
- 2026-09-05 — Code review adversariale (bmad-code-review: Blind Hunter, Edge Case Hunter, Acceptance Auditor): 1 decision-needed, 11 patch, 2 defer, 6 dismiss.
- 2026-09-05 — Fix da review applicati; gate rosso/verde verificato (path, `web`, `react`, desync regex, commento non chiuso, `src` assente), test/check-types/lint/build verdi. Status → done.

## Review Triage Log

Round unico: 1 decision-needed, 11 patch, 2 defer, 6 dismiss (i dismiss non sono dettagliati nel registro).

- [Review][Decision] Estendere il gate oltre `apps/web` — risolto (scelta utente): `FORBIDDEN` esteso a `web` (nome pacchetto di apps/web), `react`, `next`, `@orpc/*`, `@app/db|auth|api`.
- [Review][Patch] CI: `pnpm build` fallirebbe al primo run per env validation [.github/workflows/ci.yml:32] — `SKIP_ENV_VALIDATION: "1"` a livello job.
- [Review][Patch] Gate non copre `from "web"` [check-boundaries.mjs:37] — pattern aggiunto, verificato in rosso.
- [Review][Patch] Un regex literal desincronizza lo scanner e può nascondere import reali [check-boundaries.mjs:71] — rete secondaria quote-independent su `/apps/web` + commento di blocco non chiuso → exit 1; PoC bloccato, limiti residui documentati nell'header.
- [Review][Patch] `readdirSync` fallito salta in silenzio una directory [check-boundaries.mjs:110] — ogni errore di `readdirSync`/`realpathSync`/`statSync`/`readFile` va in `scanErrors` → exit 1.
- [Review][Patch] `metadataDiff` porta il blob di contenuto, contro AD-8 [create-note.ts:36] — `metadataDiff: { contentLength }` + test sull'assenza del blob.
- [Review][Patch] Falsi positivi su substring `apps/web` [check-boundaries.mjs:37] — richiesto confine di segmento (dopo virgoletta o slash); PoC "myapps/webhook" verde.
- [Review][Patch] Verde vacuo se `src/` è assente [check-boundaries.mjs:22] — `scannedFileCount === 0` → exit 1; verificato rinominando `src/`.
- [Review][Patch] Specifier tra backtick non coperto [check-boundaries.mjs:37] — backtick aggiunto in tutti i pattern.
- [Review][Patch] Versione pnpm duplicata tra CI e `packageManager` [ci.yml:16] — rimosso `version:` da `pnpm/action-setup`.
- [Review][Patch] CI senza `permissions` né `concurrency` — `permissions: contents: read` + `concurrency` con cancel-in-progress.
- [Review][Patch] vitest/vite pinnati ad-hoc [packages/domain/package.json:20] — aggiunti al catalog di `pnpm-workspace.yaml`, riferiti con `catalog:`.
- [Review][Defer] Save-then-audit senza atomicità [create-note.ts:29-36] — pre-existing: se l'audit fallisce resta una mutazione non tracciata e il retry duplica; da risolvere con le mutazioni vere (1.3+/5.4).
- [Review][Defer] Create senza check di id duplicato [create-note.ts:29] — pre-existing: upsert silenzioso con audit `note.created`; serve la semantica di entità della Story 1.3.

## Design Notes

La scelta di `vitest` è una decisione di stack minima, implicita nell'ecosistema Vite/Next: lo Spine non la fissa e non richiede nuova validazione architetturale. `packages/domain` è il path che lo Spine (Structural Seed) assegna al core. Non è richiesta copertura oltre il caso d'uso di prova. Fonte AC: `archive-v6/epics.md`, Story 1.2.

## Verification

**Commands:**
- `pnpm install` -- expected: nessun errore di risoluzione, `@app/domain` tra i workspace package
- `pnpm check-types` -- expected: verde su 7 package
- `pnpm test` -- expected: test del caso d'uso verde
- `pnpm lint` -- expected: verde, incluso il boundary check
- `pnpm build` -- expected: verde, nessuna regressione
- `node ./scripts/check-boundaries.mjs` (in `packages/domain`) -- expected: EXIT 1 con un import vietato, EXIT 0 senza
