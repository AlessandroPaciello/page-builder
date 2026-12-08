---
title: 'Context oRPC con Principal e policy deny-by-default'
type: 'feature'
ticket: 5
created: '2026-09-05'
status: 'done'
baseline_revision: '7fbf74199ed459ef66caec0b9101e1c289cd8a98'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'thorough'
review_source: 'auto'
lenses_ran: []
review_loop_iteration: 0
context: ['{project-root}/_bmad-output/initiative-page-builder/architecture-page-builder-2026-07-25/ARCHITECTURE-SPINE.md', '{project-root}/_bmad-output/initiative-page-builder/spec-page-builder/rbac-matrix.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** L'RBAC deve essere enforced in un solo punto su ogni via di accesso (AD-4), ma il context oRPC espone solo la sessione.

**Approach:** Ogni procedura oRPC riceve un Principal (userId + ruolo) e passa dal core per l'autorizzazione: Principal nel context, policy deny-by-default nel core, mapping errori centralizzato e gate anti-bypass.

## Boundaries & Constraints

**Always:** AD-4: Better Auth fornisce identità e ruolo grossolano, l'autorizzazione fine è dato di dominio decisa dal core, deny-by-default su read e write, nessun adapter decide da sé. `Principal` vive nel core (dipendenze `api → domain`, `auth → domain`, mai il contrario); `packages/domain` resta a zero dipendenze runtime. Deny-by-default su tre livelli: ingresso (già in 1.4: `input: false`, default CLIENTE), forma del dato (ruolo fuori tassonomia → `principal: null`, non CLIENTE), policy del core. Errori (AD-13): non autorizzato su risorsa non pubblica → 404, 403 solo per azioni note ma vietate; mapping unico dominio→`ORPCError`. AD-1: le procedure raggiungono il dominio solo via `@app/domain`. Guard CSRF prima o insieme alla prima mutation. Dipendenze condivise dal catalog pnpm (oRPC `^1.14.6`).

**Never:** nessun tocco a `packages/db` o migration; nessun cambio alla struttura della route RPC oltre il guard Origin; non toccare `apps/web/src/app/dashboard/page.tsx` (il loop login↔redirect con ruolo corrotto resta deferred), `apps/web/src/utils/orpc.ts`, Storybook/UI; nessun use case di `Page` né matrice RBAC operazionale (Epic 4/5); nessun endpoint di gestione ruoli; non rinominare né spostare `create-note.ts` (fixture della Story 1.2).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Policy grant | principal ADMIN o EDITOR | creazione consentita | No error expected |
| Policy deny | CLIENTE, ruolo fuori tassonomia, lista permessi vuota | deny | `ForbiddenError` → `FORBIDDEN` |
| Principal assente | `principal: null` nel core | deny | `UnauthorizedError` → `UNAUTHORIZED` |
| Context valido | sessione con ruolo valido | `Principal` corretto | No error expected |
| Context non valido | nessuna sessione, ruolo mancante o corrotto | `principal: null`, mai best-effort | `UNAUTHORIZED` dal middleware |
| Mutation senza Origin | POST/PUT/PATCH/DELETE senza `Origin`/`Referer` valido, o `CORS_ORIGIN` assente | negata (fail-closed) | 403 |
| Mutation legittima | `Origin` same-origin da `CORS_ORIGIN` | passa | No error expected |
| Lettura | GET senza Origin | passa | No error expected |

</frozen-after-approval>

## Code Map

- `packages/domain/src/{principal.ts,authz.ts,index.ts}` -- contratto `Principal`, policy, errori tipizzati, export
- `packages/domain/src/use-cases/{create-note.ts,create-note.test.ts}` -- caso d'uso di prova (porte `Repository`/`AuditWriter`)
- `packages/domain/tests/{principal.test.ts,authz.test.ts,factories.ts}` -- test della policy
- `packages/domain/scripts/check-boundaries.mjs` -- pattern del gate di confine da replicare (invariato)
- `packages/auth/{src/roles.ts,package.json}` -- parser del ruolo (zod), re-export della tassonomia
- `packages/api/src/{context.ts,index.ts,errors.ts,origin-guard.ts,routers/index.ts,routers/notes.ts}` -- adapter oRPC (resta in `packages/api` dallo scaffold, benché lo Spine collochi `src/orpc` sotto `apps/web`)
- `packages/api/{scripts/check-boundaries.mjs,package.json,vitest.config.ts}` -- gate anti-bypass e setup test
- `packages/api/tests/{context,procedure,origin-guard,routers.e2e,errors}.test.ts` -- test dell'adapter
- `apps/web/src/app/api/rpc/[[...rest]]/route.ts` -- `RPCHandler` + `OpenAPIHandler`: guard Origin e interceptor errori
- `_bmad-output/initiative-page-builder/deferred-work.md` -- voce CSRF (review 1-1)

## Tasks & Acceptance

**Execution:**
- [x] `packages/domain/src/principal.ts` -- `Role = "ADMIN" | "EDITOR" | "CLIENTE"`, tuple `ROLES`, `Principal { userId; role }`, guardia piana `isRole` -- contratto condiviso core-attraversante (AC 1)
- [x] `packages/auth/src/roles.ts`, `packages/auth/package.json` -- re-export di `ROLES`/`Role` da `@app/domain`, `parseRole`/`safeParseRole` restano in auth, dep `@app/domain` -- una sola definizione canonica, export invariati (AC 1)
- [x] `packages/domain/src/authz.ts` -- `assertRole(principal, allowed)` deny-by-default ed errori `UnauthorizedError`/`ForbiddenError` -- seme del mapping AD-13, niente stringhe libere (AC 1)
- [x] `packages/domain/src/use-cases/create-note.ts` + test -- `Principal` al posto di `actor: string`, creare solo ADMIN/EDITOR (rbac-matrix) -- il core applica la policy (AC 1)
- [x] `packages/api/src/context.ts` -- `principal: Principal | null` da `session.user` via `safeParseRole`, `session` ancora esposta -- deny anche sulla forma del dato (AC 1)
- [x] `packages/api/src/index.ts` -- `requirePrincipal` (guard + inject con `next({ context })`), `protectedProcedure` resta l'entry point -- contratto da "sessione presente" a "Principal presente" (AC 1)
- [x] `apps/web/src/app/api/rpc/[[...rest]]/route.ts` + helper in `packages/api` -- guard `Origin` (fallback `Referer`) contro `env.CORS_ORIGIN` sui metodi state-changing -- prerequisito CSRF della prima mutation; client programmatici senza browser negati, accettato (AC 1)
- [x] `_bmad-output/initiative-page-builder/deferred-work.md` -- chiudere la voce CSRF annotando ciò che resta (SameSite `lax` di Better Auth da verificare, non assumere) -- tracking
- [x] `packages/api/src/routers/` + `errors.ts` -- mutation di prova `notes.create` con porte in-memory e mapping errori in un unico punto -- dimostra Principal→core→authz senza Prisma (AC 1)
- [x] `packages/api/scripts/check-boundaries.mjs`, `packages/api/package.json` -- vietare `@app/db` e Prisma in `src/`, script `lint`, fallire se nessun file è scansionato, rimuovere `@app/db` se non usato -- anti-bypass del core (AC 2)
- [x] `packages/domain/tests/`, `packages/api/tests/` -- test della matrice I/O (setup vitest come `packages/auth`, `getSession` con `vi.mock`, `call()` senza server né DB) -- deny provato per omissione (AC 1)
- [x] root -- canary con import `@app/db` (non committato) e `check-types`, `test`, `lint`, `build` -- gate provato e non-regressione (AC 1, 2)

**Acceptance Criteria:**
- Given una sessione autenticata, when invoco una procedura oRPC di prova che delega a un caso d'uso del core, then il Principal è presente nel context e il core applica deny-by-default (autorizza solo se il ruolo lo consente)
- Given una procedura che tenta di accedere al dominio senza passare dal core, when eseguo i controlli, then è impedita da una convenzione/lint verificabile

## Implementation Notes

- Modello: opencode-go/glm-5.3-flash (GLM via opencode, skill bmad-dev-story). RED/GREEN per task: rossi confermati prima del GREEN (domain `principal`+`authz` 2 file; context/middleware 5 test; guard Origin; `notes.create` e2e 4 test).
- Tassonomia in domain; `DEFAULT_ROLE` e i parser zod restano in auth; nessun export rimosso da `@app/auth`.
- `assertRole`: principal null → `UnauthorizedError`; ruolo non consentito, fuori tassonomia o lista vuota → deny. `CreateNoteUseCase` riceve `principal: Principal | null`; audit `actor` = `principal.userId`.
- `protectedProcedure` a firme invariate (`privateData` compila); router `notes` additivo, input zod `{ id, content }`, `healthCheck` invariato.
- Guard puro in `packages/api/src/origin-guard.ts`, confronto per origin, invocato prima di `createContext` (una POST cross-site non costa la lookup sessione); `CORS_ORIGIN` letto da `process.env` nella route, come il gate `exposeApiReference`: config assente → mutation negate, GET operativi.
- Mapping in `packages/api/src/errors.ts` (`toORPCError`): errori ignoti rilanciati (coperti da `onError`). `ORPCError` è generico: ritorno `ORPCError<string, unknown>`; `error.defined` riguarda il `data`, non il codice.
- Gate api sul pattern di domain (regex, commenti rimossi, fail se nessun file, errori di scan segnalati): vietati `@app/db`, `prisma`, `@prisma/client`, `.prisma/client` (specifier + rete raw). Dep `@app/db` rimossa da `@app/api`.
- Canary: `import { prisma } from "@app/db"` → `pnpm lint` exit 1; rimosso → verde.
- Test del context con `vi.importActual` di `@app/auth/roles` (parser reali, niente Better Auth/Prisma); guard Origin coperto su tutti i rami (incluso `Origin: "null"`, slash finale, fail-closed config).
- Verifiche all'implementazione: `check-types` 7/7, `lint` 3/3, `test` 4/4 package (56 test: domain 13, db 8, auth 11, api 24), `build` 10/10. Unica nuova dipendenza: `@app/domain` workspace (vitest già in catalog).
- File toccati anche `pnpm-lock.yaml`.

## Plan Change Log

- 2026-09-05: story implementata (Principal nel core, `assertRole`, errori tipizzati, `requirePrincipal`, guard Origin fail-closed, `notes.create` con `toORPCError`, gate anti-bypass, rimozione dep `@app/db`); 36 nuovi test (12 domain, 24 api, di cui 4 e2e leggeri), 56 totali verdi; `check-types`/`lint`/`test`/`build` verdi.
- 2026-09-06: fix da code review (1 decision-needed risolta con l'opzione 1, 7 patch); `check-types` 7/7, `lint` 3/3, `test` 4/4 (66 totali), `build` 10/10. Status → done.

## Review Triage Log

Round 1 — 2026-09-06 (Blind Hunter + Edge Case Hunter + Acceptance Auditor), base delta non committato (esclusi lockfile e artifact sprint/story). Auditor: PASS (`check-types` 7/7, `lint` 3/3, `test` 4/4 con 56 totali, `build` 10/10, canary rosso/verde). 1 decision-needed, 7 patch, 3 defer, 8 dismiss (non dettagliati). Dopo le patch: 66 test (+8 in `errors.test.ts`), tutto verde, canary esteso rosso/verde.

- [Review][Decision] Mapping applicato con try/catch per procedura (`routers/notes.ts:52-60`): una procedura che lo dimentica trasforma `ForbiddenError` in 500; opzioni: interceptor handler-level, factory/`use()`, convenzione documentata — Alessandro sceglie l'interceptor: `mapDomainErrors` cablato una volta su RPCHandler e OpenAPIHandler, try/catch rimosso, nuova suite `errors.test.ts`; `call()` non passa dagli handler, lì il deny resta errore di dominio (per design).
- [Review][Patch] `createContext` non difende `user` assente (TypeError → 500) né `userId: ""` [context.ts:20] — truthy check su `session?.user?.id` → `principal: null`.
- [Review][Patch] `requirePrincipal` con `=== null` lascia passare `principal: undefined` [index.ts:20] — `context.session == null || context.principal == null`.
- [Review][Patch] Allow-list Origin non normalizzata (`HTTP://LocalHost:3000`, `:443`, path negano per sempre) [route.ts:31-33, origin-guard.ts:41-62] — `trustedOrigins = [new URL(process.env.CORS_ORIGIN).origin]`; valore non-URL lancia al boot (fail-loud).
- [Review][Patch] `Origin: ""` non attiva il fallback Referer [origin-guard.ts:46] — `||` al posto di `??`.
- [Review][Patch] Gate anti-bypass incompleto: import relativi verso `db` e specifier nudo `prisma` in RAW [check-boundaries.mjs:41-59] — pattern aggiunti; canary `../../db/src/index` e `"prisma"` exit 1, tree pulito verde.
- [Review][Patch] Voce CSRF chiusa senza la limitazione SSR: server-side il link di `orpc.ts:41-50` non porta `Origin`, la prima mutation da RSC/server action sarà 403 — nota corretta in `deferred-work.md` (rivalidare in Epic 4/6).
- [Review][Patch] Commento impreciso su `isRole` in `authz.test.ts`: `assertRole` non la chiama, il deny fuori tassonomia è garantito dai tipi (`as never` simula l'aggiramento) — commento corretto.
- [Review][Defer] `ForbiddenError` include `allowedRoles` e il mapping inoltra `error.message` al client [errors.ts:20-25, authz.ts:27-36] — innocuo per il fixture; decidere in Epic 4/5 quali messaggi esporre.
- [Review][Defer] Nessun test automatico di `check-boundaries.mjs` (~240 righe), idem il gemello di domain — automatizzare i canary rosso/verde per entrambi.
- [Review][Defer] Nessun test del wiring rotta (ordine 404→guard→context) [route.ts:54-89] — `apps/web` senza harness, E2E assente repo-wide.

## Design Notes

Un `Principal` definito in `packages/api` costringerebbe il core a importare dall'adapter HTTP. Si implementa il meccanismo, non l'enforcement operazionale: la procedura di prova ha una risorsa sempre nota, quindi usa `UNAUTHORIZED`/`FORBIDDEN`; la semantica 404 arriva con le risorse reali (Epic 4/5).

Fonti: Spine `#AD-1`, `#AD-4`, `#AD-13`, `#Consistency Conventions`; `rbac-matrix.md#Matrice operazioni`; plan della story 1.4 (`story-autenticazione-con-ruoli-admin-editor-cliente-plan.md`: `session.user.role` via `additionalFields`, 429 del rate limit nei test, da evitare mockando `getSession`); `deferred-work.md` (CSRF rimandata qui; assegnazione ruoli e guard `/dashboard` non testato restano aperte); orpc.dev (context, middleware, error-handling).

## Verification

**Commands:**
- `pnpm check-types` -- expected: 7/7
- `pnpm lint` -- expected: 3/3; rosso con import `@app/db` in `packages/api/src`
- `pnpm test` -- expected: 4/4 package, 66 test
- `pnpm build` -- expected: 10/10
