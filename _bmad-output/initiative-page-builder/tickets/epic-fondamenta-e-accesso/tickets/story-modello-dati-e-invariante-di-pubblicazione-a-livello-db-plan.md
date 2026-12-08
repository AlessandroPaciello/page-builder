---
title: 'Modello dati e invariante di pubblicazione a livello DB'
type: 'feature'
ticket: '3'
created: '2026-09-05'
status: 'done'
baseline_revision: '821afa227d73ee674b4f004c2414b6d10226ecb0'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 1
context: ['{project-root}/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md', '{project-root}/_bmad-output/initiative-page-builder/spec-page-builder/glossary.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Allo sviluppatore mancano le entità `Page`, `PageVersion`, `PageAssignment`, `AuditLog` con le relative migration: il dominio non ha persistenza e l'invariante ≤1 pubblicata non è garantito dal DB (AD-7).

**Approach:** Schema Prisma su PostgreSQL con migration che aggiunge in SQL esplicito l'indice univoco parziale, provato da test di integrazione su DB reale e gate in CI.

## Boundaries & Constraints

**Always:**
- AD-7: l'invariante è garantito da migration SQL esplicita, indipendente dallo stato preview del DSL ORM.
- AD-6: `payload` in colonna `Json` (jsonb), forma Puck `{content, root, zones}` con `schemaVersion`, persistita 1:1; `versionNumber` allocato dal core con `UNIQUE(page_id, version_number)`.
- AD-8: `AuditLog` canonico (`actor`, `action`, `entityType`, `entityId`, `timestamp`, `metadataDiff`), senza FK al payload né blob di contenuto.
- AD-12: ogni salvataggio è una nuova `PageVersion` DRAFT; lo garantisce il core, non il DB.
- Naming dello Spine (`PageStatus`, `PageVersionStatus`), mappe snake_case (`@@map`) come `auth.prisma`; id/date con default Prisma/Postgres.
- Il test dell'invariante gira su Postgres reale (docker in dev, service container in CI); senza `DATABASE_URL` o migration è rosso, mai skip né verde vacuo.
- Client generato rigenerato e committato; vitest via `catalog:`.

**Never:**
- Non usare il preview feature `partialIndexes` (`@@unique([...], where: ...)`).
- Nessun repository concreto: arriva con i casi d'uso (4.2 save, 5.1 publish).
- Non toccare `packages/domain`, `apps/web`, `packages/auth`, i modelli Better Auth (i ruoli sono Story 1.4), le versioni pinnate dello Spine.
- Porta host `5432` hardcoded nel docker compose: limite noto, fuori scope.
- Non progettare metadati SEO oltre il necessario (li consumerà la Story 6.1).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Prima pubblicazione | Page con due versioni DRAFT, UPDATE della prima a PUBLISHED | accettata | No error expected |
| Seconda PUBLISHED | promozione della seconda versione della stessa Page | rifiutata dal DB, la prima resta unica PUBLISHED | `P2002` |
| Numero duplicato | stesso `versionNumber` sulla stessa Page | rifiutata | `P2002` |

</frozen-after-approval>

## Code Map

- `packages/db/prisma/schema/schema.prisma` -- modelli di dominio ed enum (schema split, file del generatore)
- `packages/db/prisma/schema/auth.prisma` -- modelli Better Auth; `User` referenziato da `PageAssignment`
- `packages/db/prisma/migrations/20260905162824_page_data_model/migration.sql` -- migration iniziale con l'indice parziale
- `packages/db/prisma.config.ts` -- legge `DATABASE_URL` da `apps/web/.env` (l'env già esportata vince)
- `packages/db/prisma/generated/` -- client committato (Prisma 7.9, generator `prisma-client`, ESM, `@prisma/adapter-pg` + `pg`)
- `packages/db/tests/invariants.integration.test.ts` -- test AD-6/AD-7
- `packages/db/package.json` -- vitest, script `test`, `check-types`, guard su `db:push`
- `turbo.json`, `.github/workflows/ci.yml` -- gate
- `packages/domain` (`@app/domain`) -- port `Repository`, `AuditWriter`, `CacheInvalidator`, `CommerceProvider` come interfacce pure; `src/use-cases/create-note.test.ts` unico precedente di test
- `README.md`, `_bmad-output/initiative-page-builder/deferred-work.md` -- documentazione e debiti

## Tasks & Acceptance

**Execution:**
- [x] `packages/db/prisma/schema/schema.prisma` -- `Page` (`id`, `slug` unico, `title`, `status` default DRAFT, `createdAt/updatedAt`), enum `PageStatus` (DRAFT/PUBLISHED/ARCHIVED) e `PageVersionStatus` (DRAFT/PUBLISHED), `@@map` (`page`, `page_version`, `page_assignment`, `audit_log`, `page_status`, `page_version_status`) -- modello di dominio (AC 1)
- [x] `packages/db/prisma/schema/schema.prisma` -- `PageVersion` (`pageId` Cascade, `versionNumber Int`, `status` default DRAFT, `payload Json`, `createdAt`, `@@unique([pageId, versionNumber])`) -- AD-6
- [x] `packages/db/prisma/schema/schema.prisma` -- `PageAssignment` verso l'esistente `User` (`@@unique([pageId, userId])`, Cascade lato page, lato user `SetNull` o Cascade documentato) e `AuditLog` senza relazioni, con `@@index` su `entityType/entityId` e/o `timestamp` (Story 5.4) -- AD-8
- [x] `packages/db/prisma/migrations/` -- `pnpm db:start`, `prisma migrate dev --create-only --name page_data_model`, SQL editato a mano per l'indice `page_version_published_unique` -- AD-7 (AC 1)
- [x] `packages/db/prisma/migrations/` -- applicata con `prisma migrate dev`, verificati `prisma migrate deploy` su DB pulito e assenza di drift al run successivo -- percorso di release (Story 1.6); verifica non opzionale (AC 1)
- [x] `packages/db/package.json` -- vitest via `catalog:`, script `"test": "vitest run"`, collegato a `turbo run test` -- test del package (AC 2)
- [x] `packages/db/tests/invariants.integration.test.ts` -- rifiuto della seconda PUBLISHED e del `versionNumber` duplicato, con conflitto proveniente dal DB -- (AC 2)
- [x] `packages/db/package.json` -- `check-types` esegue `prisma generate && tsc --noEmit` -- chiude il debito `db:generate`: client stale impossibile
- [x] `_bmad-output/initiative-page-builder/deferred-work.md` -- atomicità save-then-audit (`create-note.ts`) e semantica id duplicato ri-mirate -- non lasciarle puntate vagamente a Story 1.3
- [x] `.github/workflows/ci.yml` -- service container `postgres:18`, `prisma migrate deploy` e test dell'invariante, `DATABASE_URL` sul container (`SKIP_ENV_VALIDATION` già in uso) -- AD-7 chiede il gate in CI (AC 1, 2)
- [x] Root -- `pnpm install`, `pnpm check-types`, `pnpm test`, `pnpm lint`, `pnpm build` verdi -- non-regressione

**Acceptance Criteria:**
- Given Prisma configurato su PostgreSQL, when definisco lo schema (Page/PageVersion/PageAssignment/AuditLog, payload jsonb, status enum) e aggiungo una migration SQL esplicita con indice univoco parziale `UNIQUE(page_id) WHERE status='PUBLISHED'`, then `prisma migrate deploy` applica lo schema e l'indice parziale
- Given una Page con una PageVersion PUBLISHED, when si tenta di inserirne una seconda PUBLISHED, then il DB la rifiuta

## Implementation Notes

- Agent: GLM (opencode-go/glm-5.3-flash), 2026-09-05.
- Tabelle snake_case, colonne camelCase come in `auth.prisma`. Migration iniziale `20260905162824_page_data_model`, indice in coda al SQL: `CREATE UNIQUE INDEX "page_version_published_unique" ON "page_version"("pageId") WHERE status = 'PUBLISHED'`.
- Drift verificato: secondo `prisma migrate dev` → "Already in sync, no schema change or pending migration was found". `prisma db pull --print` rappresenta l'indice come `@unique(map: "page_version_published_unique", where: raw("status = 'PUBLISHED'"))`, ma il differ non genera DROP (nessun preview feature attivo).
- Release verificata: DB vuoto `page_builder_deploy_test` (poi droppato) + `migrate deploy` → migration applicate, indice presente in `pg_indexes`.
- Rosso/verde: con `DROP INDEX` il test dell'invariante fallisce; ricreato l'indice torna verde.
- DB di dev resettato con consenso utente esplicito (Prisma 7 richiede `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`): lo storico migration parte da zero.
- `PageAssignment.user` onDelete **Cascade** (non SetNull): un assegnamento a un utente inesistente è privo di significato, lo storico compete ad `AuditLog`.
- `auth.prisma`: aggiunto solo il back-relation `assignments PageAssignment[]` su `User` (richiesto dal DSL per la relazione cross-file; nessuna colonna, Better Auth invariato).
- Test con payload `{schemaVersion: 1, content: [], root: {}, zones: {}}`; senza `DATABASE_URL` fallisce.
- `deferred-work.md`: voce `db:generate` RISOLTA; save-then-audit e id duplicato ri-mirate a Story 4.2 (primo repository concreto con transazione DB; i vincoli univoci danno la base per mappare i P2002).
- `turbo.json`: task `test` con `cache: false` + `env: [DATABASE_URL]` (la cache maschererebbe lo stato reale del DB); in review `build.dependsOn` += `^check-types`; `db:push` task invariato. Credenziali CI allineate al placeholder `DATABASE_URL` esistente.
- `apps/web/next-env.d.ts` modificato da `next build` → ripristinato con `git checkout`.
- Altri file toccati: client generato, `pnpm-lock.yaml`, `README.md` (in review: `db:migrate` al posto di `db:push`, voce script annotata), `archive-v6/sprint-status.yaml`.
- Fonti: `archive-v6/epics.md` (Story 1.3), Spine AD-6/7/8/12 e Consistency Conventions (AD-7 include le transazioni publish/rollback/archive che accoppiano `Page.status`↔`PageVersion.status`), `glossary.md`, plan della story "Skeleton del core di dominio esagonale", `deferred-work.md`.

## Plan Change Log

- 2026-09-05: Story implementata: modello dati, migration iniziale con indice parziale esplicito, test rosso/verde dell'invariante e di `versionNumber`, vitest in `@app/db`, gate in CI, `check-types` con `prisma generate`, deferred-work ri-mirato a Story 4.2.
- 2026-09-05: Code review (bmad-code-review): decision risolta e 5 patch applicate (vedi Review Triage Log); README aggiornato. `pnpm run db:push` fallisce con messaggio esplicito AD-7; `check-types`/`lint`/`build`/`test` verdi (5 test `@app/db`). Status → done.
- 2026-09-05: Re-run della review: 3 patch applicate; 6 test `@app/db` verdi su 3 run consecutivi, gate verdi. Status resta done.

## Review Triage Log

Prima passata 2026-09-05 (Blind Hunter + Edge Case Hunter + Acceptance Auditor). Base: delta non committato (`git diff HEAD` + file nuovi), esclusi generati e lockfile. 1 decision-needed, 5 patch, 3 defer, 16 smontati come falsi positivi/vincoli di spec.

- [Review][Decision] `db:push` può droppare l'indice parziale, disattivando AD-7 senza errori, anche in ambienti non-dev [packages/db/package.json] -- risolto (scelta di Alessandro: neutralizzare): guard sullo script.
- [Review][Patch] Nessuna asserzione che l'indice sia parziale (un `UNIQUE(pageId)` globale passava) [invariants.integration.test.ts] -- test su `pg_indexes` con il predicate `WHERE status = 'PUBLISHED'`.
- [Review][Patch] Percorsi legali scoperti [invariants.integration.test.ts] -- test: due Page con una PUBLISHED ciascuna; rotazione published→unpublish→publish sulla stessa Page.
- [Review][Patch] `P2002` generico matcha qualsiasi unique (anche `page_slug_key`) [invariants.integration.test.ts] -- pin del constraint (`page_version_published_unique`, `page_version_pageId_versionNumber_key`) via `meta.driverAdapterError.cause.originalMessage`, perché `meta.target` è vuoto con i driver adapter.
- [Review][Patch] Test fragile (prefisso duplicato, niente cleanup iniziale, `$disconnect` saltabile, timeout 5s) [invariants.integration.test.ts] -- costante per `"test-invariant-"`, cleanup in `beforeAll`, try/finally in `afterAll`, timeout 30s.
- [Review][Patch] `build` non dipendeva da `^check-types` (solo `["^build", "lint"]`): `turbo run build` non rigenerava il client e il debito risultava chiuso a torto [turbo.json:13-14] -- aggiunto `^check-types`.
- [Review][Defer] Nessun check drift schema↔migrations in CI [.github/workflows/ci.yml] -- pre-esistente; `prisma migrate diff --from-migrations ... --exitcode` lo fermerebbe prima del deploy.
- [Review][Defer] Nessun CHECK `versionNumber >= 1` [schema.prisma] -- non richiesto dalla forma minimale di spec (l'allocazione è del core, AD-6).
- [Review][Defer] Nessuna verifica di lockstep del client committato [packages/db/prisma/generated/] -- `check-types` rigenera in place e nasconde lo stale; `prisma generate && git diff --exit-code packages/db/prisma/generated` in CI lo verificherebbe.

Seconda passata 2026-09-05 (sul diff con patch). Auditor: PASS con verifica empirica indipendente delle 6 patch della prima passata (guard `db:push`, indice via psql, percorsi legali, pin P2002, hardening, `build.dependsOn`), AC 1/AC 2 su DB pulito con `migrate deploy`, drift assente. 0 decision-needed, 3 patch, 16 smontati (già deferred / falsi positivi, es. dotenv e PrismaPg sono dipendenze esistenti / fuori scope spec, es. cascade e forma minimale / cosmetici).

- [Review][Patch] Hook `beforeAll`/`afterAll` senza timeout [invariants.integration.test.ts] -- passato `DB_TIMEOUT`.
- [Review][Patch] Assert prefix-wide nel test due-Page conta le fixture di run paralleli [invariants.integration.test.ts] -- scope ai `pageId` creati dal test.
- [Review][Patch] Test di concorrenza assente [invariants.integration.test.ts] -- due PUBLISHED concorrenti con `Promise.allSettled`: uno vince, l'altro `P2002` sull'indice giusto, resta una sola PUBLISHED.

## Design Notes

- Prisma 7 supporta gli indici parziali solo con il preview `partialIndexes` (prisma.io/docs/orm/prisma-schema/data-model/indexes#configuring-partial-indexes-with-where); in Postgres il filtered unique è un `CREATE UNIQUE INDEX ... WHERE`, non un constraint di tabella.
- Pitfall drift: l'indice non è nel DSL, quindi `migrate dev` potrebbe tentarne la rimozione; se accade va rimossa la causa, non accettato.
- Nessun repository prima dei casi d'uso: i metodi verrebbero indovinati male (lezione della Story 1.2).

## Verification

**Commands:**
- `prisma migrate deploy` (DB pulito) -- expected: migration applicate, indice parziale presente in `pg_indexes`
- `prisma migrate dev` (run successivo) -- expected: "Already in sync"
- `pnpm run db:push` -- expected: fallisce con messaggio esplicito AD-7
- `pnpm check-types` -- expected: verde
- `pnpm test` -- expected: verde (Postgres reale)
- `pnpm lint` -- expected: verde
- `pnpm build` -- expected: verde
